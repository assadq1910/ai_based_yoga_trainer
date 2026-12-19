import { GRACE, LOCK_AFTER, createHold, createSettler, updateHold } from './holdTimer'

// Plays [time, match] frames through the timer and returns the state after each one.
const play = (frames, hold = createHold()) =>
  frames.reduce((states, [time, match]) => {
    const previous = states.length ? states[states.length - 1] : hold
    return states.concat(updateHold(previous, match, time))
  }, [])

const steady = (from, to, match = 0.95, every = 50) => {
  const frames = []
  for (let time = from; time <= to; time += every) frames.push([time, match])
  return frames
}

const last = (states) => states[states.length - 1]

describe('updateHold', () => {
  test('locks once the match has been high for a moment, and counts from the start of it', () => {
    const states = play(steady(1000, 2000))
    expect(states.find((state) => state.holding).current).toBe(LOCK_AFTER)
    expect(last(states)).toMatchObject({ holding: true, current: 1000, longest: 1000 })
  })

  test('ignores a single lucky frame', () => {
    const states = play([[0, 0.1], [50, 0.99], [100, 0.1], [500, 0.99], [550, 0.1]])
    expect(states.some((state) => state.holding)).toBe(false)
    expect(last(states).longest).toBe(0)
  })

  test('does not lock below the threshold', () => {
    expect(play(steady(0, 3000, 0.89)).some((state) => state.holding)).toBe(false)
  })

  test('keeps the hold through a short drop', () => {
    const states = play([...steady(0, 2000), [2100, 0], [2400, 0.2], ...steady(2500, 3000)])
    expect(last(states)).toMatchObject({ holding: true, current: 3000 })
  })

  test('keeps the hold while the match sits between the release and lock levels', () => {
    const states = play([...steady(0, 1000), ...steady(1050, 4000, 0.75)])
    expect(last(states)).toMatchObject({ holding: true, current: 4000 })
  })

  test('ends the hold after the grace period and does not count the time spent out of the pose', () => {
    const states = play([...steady(0, 2000), ...steady(2050, 2000 + GRACE + 100, 0)])
    expect(last(states)).toMatchObject({ holding: false, current: 2000, longest: 2000, total: 2000 })
  })

  test('treats a long gap between frames as letting go', () => {
    const states = play([...steady(0, 2000), [60000, 0.99]])
    expect(last(states)).toMatchObject({ holding: false, longest: 2000 })
  })

  test('starts a fresh hold afterwards and remembers the longest', () => {
    const states = play([...steady(0, 3000), ...steady(3050, 5000, 0), ...steady(6000, 7000)])
    expect(last(states)).toMatchObject({ holding: true, current: 1000, longest: 3000, total: 3000 })
  })
})

describe('createSettler', () => {
  test('waits until a new message is stable', () => {
    const settle = createSettler(400)
    expect(settle('a', 0)).toBe('a')
    expect(settle('b', 100)).toBe('a')
    expect(settle('a', 200)).toBe('a')
    expect(settle('b', 300)).toBe('a')
    expect(settle('b', 699)).toBe('a')
    expect(settle('b', 700)).toBe('b')
  })

  test('switches at once when told to', () => {
    const settle = createSettler(400)
    settle('a', 0)
    expect(settle('hold', 10, true)).toBe('hold')
  })
})
