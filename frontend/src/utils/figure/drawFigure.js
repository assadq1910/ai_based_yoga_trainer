import { POINTS as P, distance, midpoint } from '../data/keypoints'

// Draws a body as a stack of light rings built from the 17 tracked keypoints, the way a laser
// scan would slice it. The same routine draws the reference figures and the live camera overlay.

const COOL = { top: [214, 236, 255], bottom: [122, 178, 232], glow: [143, 208, 255] }
const WARM = { top: [255, 240, 205], bottom: [255, 176, 64], glow: [255, 194, 75] }

// Limb thickness at the start, middle and end, in body units (see data/figures.js).
const UPPER_ARM = [3.3, 3.2, 2.5]
const FOREARM = [2.5, 2.6, 1.6]
const THIGH = [5.6, 5.2, 3.7]
const SHIN = [3.6, 3.9, 2]
const HAND = [1.6, 1.9, 0.8]
const FOOT = [2, 2.2, 1.1]
const NECK = [3.4, 2.8, 2.8]

const MIN_CONFIDENCE = 0.2

const lerp = (a, b, t) => a + (b - a) * t
const mix = (a, b, t) => a.map((value, i) => Math.round(lerp(value, b[i], t)))
const rgba = ([r, g, b], alpha) => `rgba(${r}, ${g}, ${b}, ${alpha})`
const along = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)]
const thickness = ([start, middle, end], t) =>
  t < 0.5 ? lerp(start, middle, t * 2) : lerp(middle, end, t * 2 - 1)

// Pixels per body unit. Takes the largest estimate, because a limb or torso that points at the
// camera looks shorter than it is.
export function measureUnit(points) {
  const torso = distance(
    midpoint(points[P.LEFT_SHOULDER], points[P.RIGHT_SHOULDER]),
    midpoint(points[P.LEFT_HIP], points[P.RIGHT_HIP])
  )
  const leg = (hip, knee, ankle) =>
    distance(points[hip], points[knee]) + distance(points[knee], points[ankle])
  const legs = Math.max(
    leg(P.LEFT_HIP, P.LEFT_KNEE, P.LEFT_ANKLE),
    leg(P.RIGHT_HIP, P.RIGHT_KNEE, P.RIGHT_ANKLE)
  )
  return Math.max((torso + legs) / 100, torso / 36, legs / 66)
}

function headShape(points, unit) {
  // The ears sit near the middle of the skull. The nose and eyes would pull it toward the face.
  const centre = along(midpoint(points[P.LEFT_EAR], points[P.RIGHT_EAR]), points[P.NOSE], 0.15)
  const shoulders = midpoint(points[P.LEFT_SHOULDER], points[P.RIGHT_SHOULDER])
  const reach = distance(centre, shoulders) || 1
  const axis = [(centre[0] - shoulders[0]) / reach, (centre[1] - shoulders[1]) / reach]
  return { centre, shoulders, axis, long: 8.4 * unit, wide: 6 * unit }
}

// Half the torso's width at a few heights: 0 is the shoulder line, 1 is the hip line. Seen from
// the side the shoulders nearly overlap, so each width has a minimum that stands for its depth.
function torsoProfile(points, axis, unit) {
  const across = [-axis[1], axis[0]]
  const spread = (a, b) =>
    Math.abs((a[0] - b[0]) * across[0] + (a[1] - b[1]) * across[1]) / 2
  const shoulders = Math.max(spread(points[P.LEFT_SHOULDER], points[P.RIGHT_SHOULDER]), 5.4 * unit)
  const hips = Math.max(spread(points[P.LEFT_HIP], points[P.RIGHT_HIP]) + unit * 4.6, 6.4 * unit)
  const chest = Math.max(shoulders * 0.86, 7 * unit)
  const waist = Math.max(Math.min(chest, hips) * 0.86, 5.6 * unit)
  return [
    [-0.13, shoulders * 0.42],
    [0, shoulders],
    [0.3, chest],
    [0.66, waist],
    [1, hips],
    [1.13, hips * 0.62]
  ]
}

function widthAt(profile, t) {
  const next = Math.max(1, profile.findIndex(([at]) => at >= t))
  const [fromAt, from] = profile[next - 1]
  const [toAt, to] = profile[next]
  const share = (t - fromAt) / (toAt - fromAt)
  return lerp(from, to, share * share * (3 - 2 * share))
}

// Rings are ellipses seen slightly from above: the near half is drawn brighter than the far half.
function addRing(near, far, centre, axis, radius, squash) {
  const down = axis[1] >= 0 ? axis : [-axis[0], -axis[1]]
  const rotation = Math.atan2(-down[0], down[1])
  near.moveTo(centre[0] + Math.cos(rotation) * radius, centre[1] + Math.sin(rotation) * radius)
  near.ellipse(centre[0], centre[1], radius, radius * squash, rotation, 0, Math.PI)
  far.moveTo(centre[0] - Math.cos(rotation) * radius, centre[1] - Math.sin(rotation) * radius)
  far.ellipse(centre[0], centre[1], radius, radius * squash, rotation, Math.PI, Math.PI * 2)
}

function addOutline(path, sections, roundEnds = true) {
  // Every outline has to wind the same way, or overlapping limbs would cut holes in the body.
  const left = sections.map(({ centre, axis, radius }) => [centre[0] - axis[1] * radius, centre[1] + axis[0] * radius])
  const right = sections.map(({ centre, axis, radius }) => [centre[0] + axis[1] * radius, centre[1] - axis[0] * radius])
  const outline = left.concat(right.reverse())
  const area = outline.reduce((sum, [x, y], i) => {
    const [nextX, nextY] = outline[(i + 1) % outline.length]
    return sum + x * nextY - nextX * y
  }, 0)
  if (area < 0) outline.reverse()
  outline.forEach(([x, y], i) => (i ? path.lineTo(x, y) : path.moveTo(x, y)))
  path.closePath()
  if (!roundEnds) return
  ;[sections[0], sections[sections.length - 1]].forEach(({ centre, radius }) => {
    path.moveTo(centre[0] + radius, centre[1])
    path.arc(centre[0], centre[1], radius, 0, Math.PI * 2)
  })
}

/**
 * points      17 keypoints in pixels, optionally followed by hand and foot tips
 * warmth      0 = searching (blue), 1 = holding (gold)
 * fill        opacity of the dark body behind the rings
 * scan        0-1 position of a bright band sweeping up the body, or null
 * confidence  per-keypoint scores; parts the camera cannot see are left out
 */
export function drawFigure(ctx, points, options = {}) {
  const { warmth = 0, fill = 0.82, scan = null, confidence = null, alpha = 1 } = options
  const unit = options.unit || measureUnit(points)
  if (!(unit > 0)) return

  const seen = (...indices) => !confidence || indices.every((i) => confidence[i] >= MIN_CONFIDENCE)
  const gap = Math.max(1.85 * unit, 3.2)
  const body = new Path2D()
  const near = new Path2D()
  const far = new Path2D()

  const addLimb = (a, b, profile) => {
    const length = distance(a, b)
    if (length < unit) return
    const axis = [(b[0] - a[0]) / length, (b[1] - a[1]) / length]
    const section = (t) => ({ centre: along(a, b, t), axis, radius: thickness(profile, t) * unit })
    addOutline(body, [0, 0.25, 0.5, 0.75, 1].map(section))
    const count = Math.max(2, Math.round(length / gap))
    for (let i = 0; i < count; i++) {
      const { centre, radius } = section((i + 0.5) / count)
      addRing(near, far, centre, axis, radius, 0.3)
    }
    // Carry the rings over the rounded joint, or it shows up as a bare dark disc.
    const cap = profile[0] * unit
    for (let back = gap / 2; back < cap; back += gap) {
      const centre = [a[0] - axis[0] * back, a[1] - axis[1] * back]
      addRing(near, far, centre, axis, Math.sqrt(cap * cap - back * back), 0.3)
    }
  }

  const chain = (shoulder, elbow, wrist, profileA, profileB) => {
    if (seen(shoulder, elbow)) addLimb(points[shoulder], points[elbow], profileA)
    if (seen(elbow, wrist)) addLimb(points[elbow], points[wrist], profileB)
  }
  chain(P.LEFT_HIP, P.LEFT_KNEE, P.LEFT_ANKLE, THIGH, SHIN)
  chain(P.RIGHT_HIP, P.RIGHT_KNEE, P.RIGHT_ANKLE, THIGH, SHIN)
  chain(P.LEFT_SHOULDER, P.LEFT_ELBOW, P.LEFT_WRIST, UPPER_ARM, FOREARM)
  chain(P.RIGHT_SHOULDER, P.RIGHT_ELBOW, P.RIGHT_WRIST, UPPER_ARM, FOREARM)
  if (points.length > 17) {
    addLimb(points[P.LEFT_WRIST], points[17], HAND)
    addLimb(points[P.RIGHT_WRIST], points[18], HAND)
    addLimb(points[P.LEFT_ANKLE], points[19], FOOT)
    addLimb(points[P.RIGHT_ANKLE], points[20], FOOT)
  }

  if (seen(P.LEFT_SHOULDER, P.RIGHT_SHOULDER, P.LEFT_HIP, P.RIGHT_HIP)) {
    const top = midpoint(points[P.LEFT_SHOULDER], points[P.RIGHT_SHOULDER])
    const base = midpoint(points[P.LEFT_HIP], points[P.RIGHT_HIP])
    const length = distance(top, base) || 1
    const axis = [(base[0] - top[0]) / length, (base[1] - top[1]) / length]
    const profile = torsoProfile(points, axis, unit)
    const first = profile[0][0]
    const last = profile[profile.length - 1][0]
    const section = (t) => ({ centre: along(top, base, t), axis, radius: widthAt(profile, t) })
    const steps = 16
    addOutline(body, Array.from({ length: steps + 1 }, (_, i) => section(lerp(first, last, i / steps))), false)
    const count = Math.max(4, Math.round((length * (last - first)) / gap))
    for (let i = 0; i < count; i++) {
      const { centre, radius } = section(lerp(first, last, (i + 0.5) / count))
      addRing(near, far, centre, axis, radius, 0.2)
    }
  }

  if (seen(P.NOSE)) {
    const { centre, shoulders, axis, long, wide } = headShape(points, unit)
    const chin = [centre[0] - axis[0] * long * 0.8, centre[1] - axis[1] * long * 0.8]
    if (seen(P.LEFT_SHOULDER, P.RIGHT_SHOULDER)) addLimb(shoulders, chin, NECK)
    const rotation = Math.atan2(-axis[0], axis[1])
    body.moveTo(centre[0] + Math.cos(rotation) * wide, centre[1] + Math.sin(rotation) * wide)
    body.ellipse(centre[0], centre[1], wide, long, rotation, 0, Math.PI * 2)
    const count = Math.max(4, Math.round((long * 2) / gap))
    for (let i = 0; i < count; i++) {
      const t = ((i + 0.5) / count) * 2 - 1
      const ring = [centre[0] + axis[0] * long * t, centre[1] + axis[1] * long * t]
      addRing(near, far, ring, axis, wide * Math.sqrt(1 - t * t), 0.28)
    }
  }

  const ys = points.map(([, y]) => y)
  const highest = Math.min(...ys) - 10 * unit
  const lowest = Math.max(...ys) + 4 * unit
  const upper = mix(COOL.top, WARM.top, warmth)
  const lower = mix(COOL.bottom, WARM.bottom, warmth)
  const light = (strength) => {
    const gradient = ctx.createLinearGradient(0, highest, 0, lowest)
    const stops = [0, 0.25, 0.5, 0.75, 1].map((at) => [at, 0])
    if (scan !== null) {
      const band = 1 - scan
      ;[[band - 0.09, 0], [band, 1], [band + 0.09, 0]].forEach((stop) => {
        if (stop[0] >= 0 && stop[0] <= 1) stops.push(stop)
      })
    }
    stops.sort((a, b) => a[0] - b[0]).forEach(([at, boost]) => {
      const colour = mix(mix(upper, lower, at), [255, 255, 255], boost * 0.8)
      gradient.addColorStop(at, rgba(colour, Math.min(1, strength + boost * 0.4)))
    })
    return gradient
  }

  ctx.save()
  ctx.globalAlpha = alpha
  ctx.lineCap = 'round'
  if (fill > 0) {
    ctx.fillStyle = `rgba(5, 12, 24, ${fill})`
    ctx.fill(body)
  }
  const line = Math.max(0.8, unit * 0.3)
  ctx.lineWidth = line
  ctx.strokeStyle = light(0.2)
  ctx.stroke(far)
  ctx.strokeStyle = light(0.85)
  ctx.stroke(near)

  const glow = mix(COOL.glow, WARM.glow, warmth)
  for (let i = P.LEFT_SHOULDER; i <= P.RIGHT_ANKLE; i++) {
    if (seen(i)) {
      const [x, y] = points[i]
      ctx.fillStyle = rgba(glow, 0.22)
      ctx.beginPath()
      ctx.arc(x, y, Math.max(2.4, unit * 2.2), 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = rgba(mix(glow, [255, 255, 255], 0.7), 1)
      ctx.beginPath()
      ctx.arc(x, y, Math.max(1, unit * 0.85), 0, Math.PI * 2)
      ctx.fill()
    }
  }
  ctx.restore()
}

// Only the tracked points, as the pose model sees them.
export function drawPoints(ctx, points, options = {}) {
  const { unit = measureUnit(points), warmth = 0 } = options
  const glow = mix(COOL.glow, WARM.glow, warmth)
  points.slice(0, 17).forEach(([x, y]) => {
    ctx.fillStyle = rgba(glow, 0.2)
    ctx.beginPath()
    ctx.arc(x, y, unit * 3.6, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = rgba(mix(glow, [255, 255, 255], 0.7), 1)
    ctx.beginPath()
    ctx.arc(x, y, unit * 1.3, 0, Math.PI * 2)
    ctx.fill()
  })
}
