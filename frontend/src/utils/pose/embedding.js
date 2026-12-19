import { POINTS, distance, midpoint } from '../data/keypoints'

// Centres the body on its hips and scales it to a constant size, so distance from the camera
// does not matter. This has to stay identical to normalize_pose_landmarks() in
// "classification model/training.py", because the classifier was trained on its output.
export function toEmbedding(points) {
  const hips = midpoint(points[POINTS.LEFT_HIP], points[POINTS.RIGHT_HIP])
  const shoulders = midpoint(points[POINTS.LEFT_SHOULDER], points[POINTS.RIGHT_SHOULDER])
  const offsets = points.slice(0, 17).map(([x, y]) => [x - hips[0], y - hips[1]])
  const spreadX = Math.hypot(...offsets.map(([x]) => x))
  const spreadY = Math.hypot(...offsets.map(([, y]) => y))
  const size = Math.max(distance(shoulders, hips) * 2.5, spreadX, spreadY) || 1
  return offsets.reduce((flat, [x, y]) => flat.concat(x / size, y / size), [])
}
