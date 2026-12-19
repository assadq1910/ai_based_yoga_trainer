import { toEmbedding } from './embedding'

const MOVENET_URL = `${process.env.PUBLIC_URL}/models/movenet-thunder/model.json`
const CLASSIFIER_URL = `${process.env.PUBLIC_URL}/models/pose-classifier/model.json`

let pending = null

// Both models are loaded once and shared, so a second session starts straight away.
export function loadModels() {
  if (!pending) {
    pending = createModels().catch((error) => {
      pending = null
      throw error
    })
  }
  return pending
}

async function createModels() {
  // TensorFlow.js is large, so it is only fetched when a session is about to start.
  const [tf, poseDetection] = await Promise.all([
    import('@tensorflow/tfjs'),
    import('@tensorflow-models/pose-detection')
  ])
  await tf.ready()

  const [detector, classifier] = await Promise.all([
    poseDetection.createDetector(poseDetection.SupportedModels.MoveNet, {
      modelType: poseDetection.movenet.modelType.SINGLEPOSE_THUNDER,
      modelUrl: MOVENET_URL,
      enableSmoothing: true
    }),
    tf.loadLayersModel(CLASSIFIER_URL)
  ])

  const classify = async (embedding) => {
    const output = tf.tidy(() => classifier.predict(tf.tensor2d([embedding])))
    const scores = await output.data()
    output.dispose()
    return Array.from(scores)
  }

  // The first run compiles about 200 GPU programs. Do it now rather than mid-pose.
  const blank = document.createElement('canvas')
  blank.width = 256
  blank.height = 256
  blank.getContext('2d').fillRect(0, 0, 256, 256)
  const rehearse = async () => {
    await detector.estimatePoses(blank)
    await classify(new Array(34).fill(0))
    detector.reset()
  }
  const backend = tf.backend()
  if (backend.checkCompileCompletionAsync) {
    // One after another they can freeze the page for several seconds. This rehearsal only hands
    // them over, so the browser can compile them side by side in the background.
    tf.env().set('ENGINE_COMPILE_ONLY', true)
    try {
      await rehearse()
    } finally {
      tf.env().set('ENGINE_COMPILE_ONLY', false)
    }
    await backend.checkCompileCompletionAsync()
    backend.getUniformLocations()
  }
  await rehearse()

  return {
    // Resolves to null when nobody is in view.
    async read(video) {
      const [pose] = await detector.estimatePoses(video)
      if (!pose) return null
      const points = pose.keypoints.map(({ x, y }) => [x, y])
      const confidence = pose.keypoints.map(({ score }) => score)
      return { points, confidence, scores: await classify(toEmbedding(points)) }
    },
    reset: () => detector.reset()
  }
}
