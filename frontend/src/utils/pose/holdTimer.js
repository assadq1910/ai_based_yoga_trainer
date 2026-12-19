// Turns a noisy stream of match scores into steady holds. Times are in milliseconds.
//
// The thresholds come from running the classifier on the project's test set: at 0.9 it accepts
// 93-100% of correct frames per pose with no false matches. Releasing lower, and only after a
// short grace period, stops one blurred frame from ending a good hold.
export const LOCK_AT = 0.9
export const RELEASE_BELOW = 0.7
export const LOCK_AFTER = 300
export const GRACE = 700

export const createHold = () => ({
  holding: false,
  candidateSince: null,
  startedAt: null,
  lastGoodAt: null,
  current: 0,
  longest: 0,
  total: 0
})

export function updateHold(hold, match, now) {
  if (hold.holding) {
    // A long gap between frames (a hidden tab, a stalled camera) counts as letting go too.
    const lostFor = now - hold.lastGoodAt
    if (lostFor > GRACE) {
      return { ...hold, holding: false, candidateSince: null, total: hold.total + hold.current }
    }
    if (match < RELEASE_BELOW) return hold
    const current = now - hold.startedAt
    return { ...hold, lastGoodAt: now, current, longest: Math.max(hold.longest, current) }
  }

  if (match < LOCK_AT) {
    return hold.candidateSince === null ? hold : { ...hold, candidateSince: null }
  }
  const since = hold.candidateSince === null ? now : hold.candidateSince
  if (now - since < LOCK_AFTER) return { ...hold, candidateSince: since }
  const current = now - since
  return {
    ...hold,
    holding: true,
    candidateSince: null,
    startedAt: since,
    lastGoodAt: now,
    current,
    longest: Math.max(hold.longest, current)
  }
}

// Reports a new value only once it has been stable for a moment, so messages do not flicker.
export function createSettler(delay = 450) {
  let shown = null
  let candidate = null
  let since = 0
  return (value, now, immediately = false) => {
    if (shown === null || immediately) {
      shown = value
      candidate = null
    } else if (value === shown) {
      candidate = null
    } else if (value !== candidate) {
      candidate = value
      since = now
    } else if (now - since >= delay) {
      shown = value
      candidate = null
    }
    return shown
  }
}
