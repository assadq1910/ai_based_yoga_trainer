import { FIGURES } from '../data/figures'
import { getPose } from '../data/poses'
import { blendFigures } from '../figure/morph'
import { toEmbedding } from './embedding'
import { describe as describeReading, isBodyVisible, judge } from './feedback'

const tree = getPose('tree')
const chair = getPose('chair')

const reading = (scores, confidence = new Array(17).fill(0.8)) => ({
  points: FIGURES.tree.slice(0, 17),
  confidence,
  scores: Object.assign(new Array(8).fill(0), scores)
})

describe('toEmbedding', () => {
  test('returns 34 numbers centred on the hips', () => {
    const embedding = toEmbedding(FIGURES.tree)
    expect(embedding).toHaveLength(34)
    // x of the left and right hip, then y
    expect(embedding[22] + embedding[24]).toBeCloseTo(0)
    expect(embedding[23] + embedding[25]).toBeCloseTo(0)
  })

  test('does not depend on where you stand or how far away you are', () => {
    const moved = FIGURES.dog.map(([x, y]) => [x * 3.7 + 420, y * 3.7 + 510])
    const original = toEmbedding(FIGURES.dog)
    toEmbedding(moved).forEach((value, i) => expect(value).toBeCloseTo(original[i]))
  })

  test('survives a body collapsed to one point', () => {
    const embedding = toEmbedding(new Array(17).fill([5, 5]))
    expect(embedding.every((value) => value === 0)).toBe(true)
  })
})

describe('judge and describe', () => {
  const searching = { holding: false, goalReached: false }

  test('nobody in view', () => {
    const verdict = judge(null, tree)
    expect(verdict.match).toBe(0)
    expect(describeReading(verdict, tree, searching)).toBe('Step into view.')
  })

  test('legs out of view never count as a match', () => {
    const confidence = new Array(17).fill(0.9).fill(0.05, 13)
    expect(isBodyVisible(confidence)).toBe(false)
    const verdict = judge(reading({ [tree.classIndex]: 1 }, confidence), tree)
    expect(verdict.match).toBe(0)
    expect(describeReading(verdict, tree, searching)).toBe('Step back until your whole body is in view.')
  })

  test('a hidden face does not matter', () => {
    const confidence = new Array(17).fill(0.9).fill(0, 0, 5)
    expect(isBodyVisible(confidence)).toBe(true)
  })

  test('names the pose it sees when it is a different one', () => {
    const verdict = judge(reading({ [chair.classIndex]: 0.97, [tree.classIndex]: 0.02 }), tree)
    expect(verdict.match).toBeCloseTo(0.02)
    expect(describeReading(verdict, tree, searching)).toBe('That reads as Chair pose. Move into Tree pose.')
  })

  test('"no pose" is not presented as a pose', () => {
    const verdict = judge(reading({ 3: 0.99 }), tree)
    expect(describeReading(verdict, tree, searching)).toBe('Move into Tree pose.')
  })

  test('encourages a near match and confirms a hold', () => {
    const verdict = judge(reading({ [tree.classIndex]: 0.8 }), tree)
    expect(describeReading(verdict, tree, searching)).toBe('Close. Keep adjusting.')
    expect(describeReading(verdict, tree, { holding: true, goalReached: false })).toBe('Hold it there.')
    expect(describeReading(verdict, tree, { holding: true, goalReached: true })).toMatch(/^Goal reached/)
  })
})

describe('blendFigures', () => {
  test('starts and ends exactly on the two figures', () => {
    expect(blendFigures(FIGURES.tree, FIGURES.dog, 0)).toBe(FIGURES.tree)
    expect(blendFigures(FIGURES.tree, FIGURES.dog, 1)).toBe(FIGURES.dog)
  })

  test('meets both ends smoothly', () => {
    const closeTo = (figure, target) =>
      figure.forEach(([x, y], i) => {
        expect(Math.abs(x - target[i][0])).toBeLessThan(0.5)
        expect(Math.abs(y - target[i][1])).toBeLessThan(0.5)
      })
    closeTo(blendFigures(FIGURES.tree, FIGURES.warrior, 0.001), FIGURES.tree)
    closeTo(blendFigures(FIGURES.tree, FIGURES.warrior, 0.999), FIGURES.warrior)
  })

  test('keeps limbs at a believable length on the way', () => {
    const shin = (figure) => Math.hypot(figure[16][0] - figure[14][0], figure[16][1] - figure[14][1])
    const halfway = shin(blendFigures(FIGURES.tree, FIGURES.warrior, 0.5))
    expect(halfway).toBeCloseTo((shin(FIGURES.tree) + shin(FIGURES.warrior)) / 2)
  })
})
