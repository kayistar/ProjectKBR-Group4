import { useEffect, useRef } from 'react'

interface NodePoint {
  x: number
  y: number
  vx: number
  vy: number
}

interface Ripple {
  x: number
  y: number
  radius: number
  alpha: number
}

const NODE_COUNT = 10

export default function FluidCursor() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (media.matches) return

    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = window.innerWidth
    let height = window.innerHeight
    const dpr = Math.min(window.devicePixelRatio || 1, 2)

    const resize = () => {
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()

    const pointer = { x: width * 0.52, y: height * 0.38, active: false, hoveringInteractive: false }
    const nodes: NodePoint[] = Array.from({ length: NODE_COUNT }, (_, i) => ({
      x: pointer.x - i * 6,
      y: pointer.y,
      vx: 0,
      vy: 0,
    }))
    const ripples: Ripple[] = []

    const onMove = (event: PointerEvent) => {
      pointer.x = event.clientX
      pointer.y = event.clientY
      pointer.active = true
      const target = event.target as HTMLElement | null
      pointer.hoveringInteractive = Boolean(target?.closest('button, a, input, select, label, summary, [role="button"], [role="tab"]'))
    }

    const onDown = (event: PointerEvent) => {
      ripples.push({ x: event.clientX, y: event.clientY, radius: 8, alpha: 0.48 })
    }

    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onDown, { passive: true })

    let rafId = 0
    let tick = 0
    let ringScale = 1

    const render = () => {
      tick += 0.016
      ctx.clearRect(0, 0, width, height)

      const targetX = pointer.active ? pointer.x : width * 0.56 + Math.cos(tick * 0.85) * 95
      const targetY = pointer.active ? pointer.y : height * 0.36 + Math.sin(tick * 1.1) * 60

      let leadX = targetX
      let leadY = targetY
      for (let i = 0; i < nodes.length; i += 1) {
        const node = nodes[i]
        const stiffness = i === 0 ? 0.2 : 0.3
        const damping = 0.71
        node.vx = (node.vx + (leadX - node.x) * stiffness) * damping
        node.vy = (node.vy + (leadY - node.y) * stiffness) * damping
        node.x += node.vx
        node.y += node.vy
        leadX = node.x
        leadY = node.y
      }

      // Soft cobalt + cyan liquid aura trail
      for (let i = nodes.length - 1; i >= 0; i -= 1) {
        const node = nodes[i]
        const ratio = 1 - i / nodes.length
        const speed = Math.hypot(node.vx, node.vy)
        const radius = 48 + ratio * 74 + Math.min(speed * 1.5, 36)
        const grad = ctx.createRadialGradient(node.x, node.y, 0, node.x, node.y, radius)

        if (i % 2 === 0) {
          grad.addColorStop(0, `rgba(14, 107, 255, ${0.12 * ratio + 0.02})`)
          grad.addColorStop(0.55, `rgba(6, 182, 212, ${0.05 * ratio})`)
        } else {
          grad.addColorStop(0, `rgba(6, 182, 212, ${0.1 * ratio + 0.02})`)
          grad.addColorStop(0.55, `rgba(14, 107, 255, ${0.04 * ratio})`)
        }
        grad.addColorStop(1, 'rgba(255, 255, 255, 0)')

        ctx.fillStyle = grad
        ctx.beginPath()
        ctx.arc(node.x, node.y, radius, 0, Math.PI * 2)
        ctx.fill()
      }

      // Precision fluid follower ring
      if (pointer.active) {
        const targetScale = pointer.hoveringInteractive ? 1.55 : 1
        ringScale += (targetScale - ringScale) * 0.16
        const ringRadius = 14 * ringScale

        ctx.strokeStyle = pointer.hoveringInteractive
          ? 'rgba(14, 107, 255, 0.55)'
          : 'rgba(8, 27, 75, 0.28)'
        ctx.lineWidth = 1.4
        ctx.beginPath()
        ctx.arc(nodes[0].x, nodes[0].y, ringRadius, 0, Math.PI * 2)
        ctx.stroke()

        ctx.fillStyle = 'rgba(14, 107, 255, 0.85)'
        ctx.beginPath()
        ctx.arc(pointer.x, pointer.y, 3, 0, Math.PI * 2)
        ctx.fill()
      }

      // Expanding click ripples
      for (let i = ripples.length - 1; i >= 0; i -= 1) {
        const r = ripples[i]
        r.radius += 4.5
        r.alpha *= 0.92
        if (r.alpha < 0.015) {
          ripples.splice(i, 1)
          continue
        }
        ctx.strokeStyle = `rgba(14, 107, 255, ${r.alpha})`
        ctx.lineWidth = 1.5
        ctx.beginPath()
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2)
        ctx.stroke()
      }

      rafId = window.requestAnimationFrame(render)
    }

    rafId = window.requestAnimationFrame(render)

    return () => {
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
    }
  }, [])

  return <canvas ref={canvasRef} className="fluid-canvas" aria-hidden="true" />
}
