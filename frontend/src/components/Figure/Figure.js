import React, { useEffect } from 'react'

import { FIGURES } from '../../utils/data/figures'
import { drawFigure, drawPoints } from '../../utils/figure/drawFigure'
import useCanvas from '../../utils/figure/useCanvas'

// Room for the tallest and the widest reference figure, in body units.
const TALL = 138
const WIDE = 156
const BELOW_GROUND = 8

// A still reference figure standing on the bottom edge of its box.
export default function Figure({ poseId, lit = false, pointsOnly = false, className = '' }) {
  const draw = (ctx, width, height) => {
    const unit = Math.min(height / TALL, width / WIDE)
    const points = FIGURES[poseId].map(([x, y]) => [
      width / 2 + x * unit,
      height + (y - BELOW_GROUND) * unit
    ])
    ctx.clearRect(0, 0, width, height)
    if (pointsOnly) drawPoints(ctx, points, { unit })
    else drawFigure(ctx, points, { unit, warmth: lit ? 1 : 0 })
  }
  const canvasRef = useCanvas(draw)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (ctx && canvas.clientWidth) draw(ctx, canvas.clientWidth, canvas.clientHeight)
    // draw only depends on the props listed here.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [poseId, lit, pointsOnly])

  return <canvas ref={canvasRef} className={`figure ${className}`} aria-hidden="true" />
}
