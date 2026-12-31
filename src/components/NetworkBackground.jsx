import { useEffect, useRef } from 'react'
import './NetworkBackground.css'

export default function NetworkBackground({ hero = false }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas.getContext('2d')
    if (!context) return

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let points = []
    let width = 0
    let height = 0
    let frame = null
    let last = 0

    function draw() {
      context.clearRect(0, 0, width, height)
      const reach = width < 650 ? 150 : 200
      for (let i = 0; i < points.length; i++) {
        const a = points[i]
        for (let j = i + 1; j < points.length; j++) {
          const b = points[j]
          const distance = Math.hypot(a.x - b.x, a.y - b.y)
          if (distance >= reach) continue
          context.strokeStyle = `rgba(91, 147, 218, ${(hero ? 0.55 : 0.4) * (1 - distance / reach)})`
          context.lineWidth = 0.85
          context.beginPath()
          context.moveTo(a.x, a.y)
          context.lineTo(b.x, b.y)
          context.stroke()
        }
        context.fillStyle = hero ? 'rgba(91, 147, 218, .72)' : 'rgba(91, 147, 218, .58)'
        context.beginPath()
        context.arc(a.x, a.y, a.radius, 0, Math.PI * 2)
        context.fill()
      }
    }

    function resize() {
      width = canvas.clientWidth
      height = canvas.clientHeight
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas.width = Math.max(1, Math.round(width * ratio))
      canvas.height = Math.max(1, Math.round(height * ratio))
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      const count = Math.max(14, Math.min(64, Math.round(width * height / (hero ? 17500 : 27000))))
      points = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 13,
        vy: (Math.random() - 0.5) * 13,
        radius: 1.3 + Math.random() * 1.5,
      }))
      draw()
    }

    function tick(now) {
      // Cap painting at approximately 25–30 fps and prevent jumps on resume.
      if (now - last >= 33) {
        const dt = last ? Math.min((now - last) / 1000, 0.08) : 0
        last = now
        for (const point of points) {
          point.x += point.vx * dt
          point.y += point.vy * dt
          if (point.x < 0 || point.x > width) {
            point.x = Math.max(0, Math.min(width, point.x))
            point.vx *= -1
          }
          if (point.y < 0 || point.y > height) {
            point.y = Math.max(0, Math.min(height, point.y))
            point.vy *= -1
          }
        }
        draw()
      }
      frame = window.requestAnimationFrame(tick)
    }

    function syncMotion() {
      if (frame !== null) window.cancelAnimationFrame(frame)
      frame = null
      last = 0
      if (!motion.matches && !document.hidden) {
        frame = window.requestAnimationFrame(tick)
      } else {
        draw()
      }
    }

    const observer = hero && typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null
    observer?.observe(canvas)
    resize()
    syncMotion()
    window.addEventListener('resize', resize, { passive: true })
    document.addEventListener('visibilitychange', syncMotion)
    motion.addEventListener('change', syncMotion)

    return () => {
      observer?.disconnect()
      if (frame !== null) window.cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', syncMotion)
      motion.removeEventListener('change', syncMotion)
    }
  }, [hero])

  return <canvas ref={canvasRef} className={hero ? "basmat-network-background basmat-network-hero" : "basmat-network-background"} aria-hidden="true" />
}
