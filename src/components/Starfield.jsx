import { useEffect, useRef } from 'react'
import { useReducedMotion } from '../hooks.js'

export default function Starfield() {
  const canvasRef = useRef(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas.getContext('2d')
    let frame = 0
    let width = 0
    let height = 0
    let stars = []

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      stars = Array.from({ length: Math.round((width * height) / 5500) }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 1.3 + 0.2,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.02 + 0.005,
      }))
    }

    const draw = () => {
      context.clearRect(0, 0, width, height)
      stars.forEach((star) => {
        star.phase += star.speed
        const alpha = 0.35 + 0.65 * Math.abs(Math.sin(star.phase))
        context.fillStyle = `rgba(255,240,215,${alpha.toFixed(2)})`
        context.beginPath()
        context.arc(star.x, star.y, star.radius, 0, Math.PI * 2)
        context.fill()
      })
      if (!reduced) frame = requestAnimationFrame(draw)
    }

    resize()
    draw()
    window.addEventListener('resize', resize)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
    }
  }, [reduced])

  return <canvas id="stars" ref={canvasRef} aria-hidden="true" />
}
