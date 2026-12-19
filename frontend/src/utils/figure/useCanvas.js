import { useEffect, useRef } from 'react'

const MAX_DENSITY = 2

// Keeps a canvas sharp at any size and calls draw(ctx, width, height) whenever it changes.
export default function useCanvas(draw) {
  const canvasRef = useRef(null)
  const drawRef = useRef(draw)
  drawRef.current = draw

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return undefined
    const resize = () => {
      const width = canvas.clientWidth
      const height = canvas.clientHeight
      if (!width || !height) return
      const density = Math.min(window.devicePixelRatio || 1, MAX_DENSITY)
      canvas.width = Math.round(width * density)
      canvas.height = Math.round(height * density)
      ctx.setTransform(density, 0, 0, density, 0, 0)
      drawRef.current(ctx, width, height)
    }
    resize()
    if (!window.ResizeObserver) {
      window.addEventListener('resize', resize)
      return () => window.removeEventListener('resize', resize)
    }
    const observer = new window.ResizeObserver(resize)
    observer.observe(canvas)
    return () => observer.disconnect()
  }, [])

  return canvasRef
}
