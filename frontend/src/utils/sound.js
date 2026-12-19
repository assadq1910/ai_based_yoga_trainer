// Quiet cues, so a hold can be followed with your head down: a bowl when the pose locks, a soft
// tick every second, a brighter bowl at the goal and a low one when the hold ends.
const SILENT = { lock() {}, tick() {}, goal() {}, release() {}, setMuted() {}, close() {} }

export function createChimes(muted = false) {
  const Context = window.AudioContext || window.webkitAudioContext
  if (!Context) return SILENT

  const context = new Context()
  const master = context.createGain()
  const VOLUME = 0.4
  master.gain.value = muted ? 0 : VOLUME
  master.connect(context.destination)

  const tone = (frequency, level, length, delay = 0) => {
    const start = context.currentTime + delay
    const oscillator = context.createOscillator()
    const envelope = context.createGain()
    oscillator.frequency.value = frequency
    envelope.gain.setValueAtTime(0.0001, start)
    envelope.gain.exponentialRampToValueAtTime(level, start + 0.02)
    envelope.gain.exponentialRampToValueAtTime(0.0001, start + length)
    oscillator.connect(envelope)
    envelope.connect(master)
    oscillator.start(start)
    oscillator.stop(start + length + 0.05)
  }

  const bowl = (frequency, delay = 0) => {
    tone(frequency, 0.5, 2.4, delay)
    tone(frequency * 2.76, 0.12, 1.3, delay)
    tone(frequency * 5.4, 0.04, 0.6, delay)
  }

  return {
    lock: () => bowl(262),
    tick: () => tone(880, 0.07, 0.09),
    goal: () => {
      bowl(392)
      bowl(523, 0.28)
    },
    release: () => bowl(165),
    setMuted: (value) => {
      master.gain.setTargetAtTime(value ? 0 : VOLUME, context.currentTime, 0.02)
    },
    close: () => {
      context.close().catch(() => {})
    }
  }
}
