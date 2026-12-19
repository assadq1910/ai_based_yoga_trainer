import { POINTS as P, midpoint } from '../data/keypoints'

// Blends between two figures by turning each bone around its joint instead of sliding points in
// straight lines, so limbs keep their length on the way.
const HIPS = 'hips'
const CHEST = 'chest'
const BONES = [
  [CHEST, HIPS],
  [P.LEFT_HIP, HIPS], [P.RIGHT_HIP, HIPS],
  [P.LEFT_KNEE, P.LEFT_HIP], [P.RIGHT_KNEE, P.RIGHT_HIP],
  [P.LEFT_ANKLE, P.LEFT_KNEE], [P.RIGHT_ANKLE, P.RIGHT_KNEE],
  [19, P.LEFT_ANKLE], [20, P.RIGHT_ANKLE],
  [P.LEFT_SHOULDER, CHEST], [P.RIGHT_SHOULDER, CHEST],
  [P.LEFT_ELBOW, P.LEFT_SHOULDER], [P.RIGHT_ELBOW, P.RIGHT_SHOULDER],
  [P.LEFT_WRIST, P.LEFT_ELBOW], [P.RIGHT_WRIST, P.RIGHT_ELBOW],
  [17, P.LEFT_WRIST], [18, P.RIGHT_WRIST],
  [P.NOSE, CHEST], [P.LEFT_EYE, CHEST], [P.RIGHT_EYE, CHEST], [P.LEFT_EAR, CHEST], [P.RIGHT_EAR, CHEST]
]

const locate = (figure, joint) => {
  if (joint === HIPS) return midpoint(figure[P.LEFT_HIP], figure[P.RIGHT_HIP])
  if (joint === CHEST) return midpoint(figure[P.LEFT_SHOULDER], figure[P.RIGHT_SHOULDER])
  return figure[joint]
}

const lerp = (a, b, t) => a + (b - a) * t

const shortestTurn = (from, to) => {
  const turn = (to - from) % (Math.PI * 2)
  if (turn > Math.PI) return turn - Math.PI * 2
  if (turn < -Math.PI) return turn + Math.PI * 2
  return turn
}

export function blendFigures(from, to, t) {
  if (t <= 0) return from
  if (t >= 1) return to
  const start = locate(from, HIPS)
  const end = locate(to, HIPS)
  const placed = { [HIPS]: [lerp(start[0], end[0], t), lerp(start[1], end[1], t)] }
  const result = []
  BONES.forEach(([joint, parent]) => {
    const a = locate(from, joint)
    const b = locate(to, joint)
    const originA = locate(from, parent)
    const originB = locate(to, parent)
    const angleA = Math.atan2(a[1] - originA[1], a[0] - originA[0])
    const angleB = Math.atan2(b[1] - originB[1], b[0] - originB[0])
    const length = lerp(
      Math.hypot(a[0] - originA[0], a[1] - originA[1]),
      Math.hypot(b[0] - originB[0], b[1] - originB[1]),
      t
    )
    const angle = angleA + shortestTurn(angleA, angleB) * t
    const origin = placed[parent]
    placed[joint] = [origin[0] + Math.cos(angle) * length, origin[1] + Math.sin(angle) * length]
    if (typeof joint === 'number') result[joint] = placed[joint]
  })
  return result
}
