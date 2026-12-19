import React, { useEffect, useRef } from 'react'

import './DawnScene.css'

import { FIGURES } from '../../utils/data/figures'
import { drawFigure } from '../../utils/figure/drawFigure'
import { blendFigures } from '../../utils/figure/morph'
import useCanvas from '../../utils/figure/useCanvas'
import useReducedMotion from '../../utils/useReducedMotion'

const MORPH_TIME = 1200
const WARM_TIME = 500
const SCAN_TIME = 5200
const GROUND = 0.84 // where the figure stands, as a share of the canvas height
const TALL = 136
const WIDE = 152

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

/**
 * The app's main picture: a figure on the shoreline with the sun behind it.
 * rise  0-1, how far the sun has climbed
 * lit   true while the pose is being held
 */
export default function DawnScene({ poseId, rise = 0, lit = false, riseTime = '0.35s', className = '', children }) {
  const reducedMotion = useReducedMotion()
  const target = useRef({ poseId, lit })
  target.current = { poseId, lit }
  const body = useRef({ poseId, from: FIGURES[poseId], to: FIGURES[poseId], startedAt: -Infinity, warmth: lit ? 1 : 0 })

  const draw = (ctx, width, height) => {
    const now = performance.now()
    const state = body.current
    const progress = Math.min(1, (now - state.startedAt) / MORPH_TIME)
    const figure = blendFigures(state.from, state.to, ease(progress))
    const unit = Math.min((height * GROUND) / TALL, width / WIDE)
    const ground = height * GROUND
    const points = figure.map(([x, y]) => [width / 2 + x * unit, ground + y * unit])
    const scan = reducedMotion ? null : (now % SCAN_TIME) / SCAN_TIME * 1.6 - 0.3

    ctx.clearRect(0, 0, width, height)
    ctx.save()
    ctx.translate(0, ground + unit * 6)
    ctx.scale(1, -0.42)
    ctx.translate(0, -(ground + unit * 6))
    drawFigure(ctx, points, { unit, warmth: state.warmth, alpha: 0.2 })
    ctx.restore()
    drawFigure(ctx, points, { unit, warmth: state.warmth, scan })
    return figure
  }
  const canvasRef = useCanvas(draw)
  const drawRef = useRef(draw)
  drawRef.current = draw

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return undefined

    const paint = () => drawRef.current(ctx, canvas.clientWidth, canvas.clientHeight)
    let frame = 0
    let last = performance.now()
    let visible = true

    const step = (now) => {
      const state = body.current
      const wanted = target.current
      const goal = wanted.lit ? 1 : 0
      const change = (now - last) / WARM_TIME
      last = now
      state.warmth += Math.max(-change, Math.min(change, goal - state.warmth))
      if (wanted.poseId !== state.poseId) {
        const progress = Math.min(1, (now - state.startedAt) / MORPH_TIME)
        state.from = blendFigures(state.from, state.to, ease(progress))
        state.to = FIGURES[wanted.poseId]
        state.poseId = wanted.poseId
        state.startedAt = now
      }
      paint()
      frame = visible ? requestAnimationFrame(step) : 0
    }

    if (reducedMotion) {
      body.current = {
        poseId,
        from: FIGURES[poseId],
        to: FIGURES[poseId],
        startedAt: -Infinity,
        warmth: lit ? 1 : 0
      }
      paint()
      return undefined
    }

    frame = requestAnimationFrame(step)
    if (!window.IntersectionObserver) return () => cancelAnimationFrame(frame)
    const observer = new window.IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible && !frame) {
        last = performance.now()
        frame = requestAnimationFrame(step)
      }
    })
    observer.observe(canvas)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
    // With motion on, the running loop reads the pose from the ref instead of restarting.
  }, [canvasRef, reducedMotion, reducedMotion && poseId, reducedMotion && lit]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div
      className={`dawn ${lit ? 'is-lit' : ''} ${className}`}
      style={{ '--rise': rise, '--rise-time': riseTime }}
    >
      <div className="dawn-layer dawn-stars" />
      <div className="dawn-layer dawn-day" />
      <div className="dawn-layer dawn-glow" />
      <div className="dawn-sun" />
      <div className="dawn-water">
        <div className="dawn-layer dawn-shine" />
      </div>
      <canvas ref={canvasRef} className="dawn-figure" aria-hidden="true" />
      {children}
    </div>
  )
}
