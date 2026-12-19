import { getPoseByClass } from '../data/poses'
import { POINTS } from '../data/keypoints'
import { LOCK_AT } from './holdTimer'

// Shoulders to ankles. The face is left out: it is often hidden in cobra and downward dog.
const FIRST_BODY_POINT = POINTS.LEFT_SHOULDER
const BODY_POINTS_NEEDED = 10
const VISIBLE_AT = 0.2

export const isBodyVisible = (confidence) =>
  confidence.slice(FIRST_BODY_POINT).filter((score) => score > VISIBLE_AT).length >= BODY_POINTS_NEEDED

// What the camera reading means for the pose the person is trying to do.
export function judge(reading, pose) {
  if (!reading) return { state: 'away', match: 0 }
  if (!isBodyVisible(reading.confidence)) return { state: 'partial', match: 0 }
  const match = reading.scores[pose.classIndex]
  const strongest = reading.scores.indexOf(Math.max(...reading.scores))
  const other = strongest !== pose.classIndex && reading.scores[strongest] >= LOCK_AT
    ? getPoseByClass(strongest)
    : undefined
  if (other) return { state: 'other', match, other }
  return { state: match >= 0.5 ? 'close' : 'moving', match }
}

export function describe({ state, other }, pose, { holding, goalReached }) {
  if (holding) return goalReached ? 'Goal reached. Come down slowly when you are ready.' : 'Hold it there.'
  if (state === 'away') return 'Step into view.'
  if (state === 'partial') return 'Step back until your whole body is in view.'
  if (state === 'other') return `That reads as ${other.name}. Move into ${pose.name}.`
  if (state === 'close') return 'Close. Keep adjusting.'
  return `Move into ${pose.name}.`
}
