import fs from 'fs'
import path from 'path'

import * as tf from '@tensorflow/tfjs'

import { FIGURES } from './figures'
import { POSES } from './poses'
import { LOCK_AT } from '../pose/holdTimer'
import { toEmbedding } from '../pose/embedding'

const MODEL = path.join(process.cwd(), 'public', 'models', 'pose-classifier')

// Reads the model the app ships, straight from disk.
const loadClassifier = () => {
  const { modelTopology, weightsManifest } = JSON.parse(
    fs.readFileSync(path.join(MODEL, 'model.json'), 'utf8')
  )
  const bytes = fs.readFileSync(path.join(MODEL, weightsManifest[0].paths[0]))
  const weightData = new Uint8Array(bytes).buffer
  return tf.loadLayersModel({
    load: async () => ({ modelTopology, weightSpecs: weightsManifest[0].weights, weightData })
  })
}

// The same pose done on the other side: flipped, with every left joint now a right one.
const otherSide = (figure) => {
  const flipped = figure.slice(0, 17).map(([x, y]) => [-x, y])
  return flipped.map((point, i) => (i === 0 ? point : flipped[i % 2 ? i + 1 : i - 1]))
}

describe('reference figures', () => {
  let classifier

  beforeAll(async () => {
    await tf.setBackend('cpu')
    classifier = await loadClassifier()
  })

  test('there is one for every pose', () => {
    expect(Object.keys(FIGURES).sort()).toEqual(POSES.map(({ id }) => id).sort())
    Object.values(FIGURES).forEach((figure) => expect(figure).toHaveLength(21))
  })

  // Nobody should be asked to copy a shape the app itself would reject.
  test.each(POSES)('$id is accepted by the classifier', ({ id, classIndex }) => {
    const scores = classifier.predict(tf.tensor2d([toEmbedding(FIGURES[id])])).dataSync()
    expect(scores[classIndex]).toBeGreaterThan(LOCK_AT)
  })

  test.each(POSES)('$id is also accepted on the other side', ({ id, classIndex }) => {
    const scores = classifier.predict(tf.tensor2d([toEmbedding(otherSide(FIGURES[id]))])).dataSync()
    expect(scores[classIndex]).toBeGreaterThan(LOCK_AT)
  })
})
