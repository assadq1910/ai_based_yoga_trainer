const PREFIX = 'ai-yoga-trainer:'

// Storage can be blocked (private windows, strict settings). The app works without it.
export function readSetting(key, fallback) {
  try {
    const raw = window.localStorage.getItem(PREFIX + key)
    return raw === null ? fallback : JSON.parse(raw)
  } catch (error) {
    return fallback
  }
}

export function writeSetting(key, value) {
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value))
  } catch (error) {
    // Nothing to do: the value simply will not be remembered.
  }
}

const isTime = (value) => typeof value === 'number' && Number.isFinite(value) && value > 0

// Personal bests in milliseconds, keyed by pose id.
export function readBests() {
  const stored = readSetting('bests', {})
  if (!stored || typeof stored !== 'object') return {}
  return Object.keys(stored).reduce(
    (bests, id) => (isTime(stored[id]) ? { ...bests, [id]: stored[id] } : bests),
    {}
  )
}

// Keeps the time only if it beats the stored one.
export function saveBest(poseId, time) {
  const bests = readBests()
  if (isTime(time) && time > (bests[poseId] || 0)) writeSetting('bests', { ...bests, [poseId]: time })
}
