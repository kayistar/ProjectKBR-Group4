import { useEffect, useRef, type MutableRefObject } from 'react'

interface Orb {
  bx: number
  by: number
  r: number
  speed: number
  phase: number
  hue: 'cobalt' | 'cyan' | 'indigo'
}

interface Props {
  progressRef: MutableRefObject<number>
}

export default function HeroFluidCanvas({ progressRef }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let width = 1000
    let height = 560
    const dpr = Math.min(window.devicePixelRatio || 1, 2)

    const resize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect()
      width = rect && rect.width > 0 ? rect.width : window.innerWidth
      height = rect && rect.height > 0 ? rect.height : 560
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()

    const pointer = { nx: 0.65, ny: 0.42, tx: 0.65, ty: 0.42 }
    const orbs: Orb[] = [
      { bx: 0.68, by: 0.38, r: 180, speed: 0.8, phase: 0.2, hue: 'cobalt' },
      { bx: 0.82, by: 0.62, r: 140, speed: 1.1, phase: 1.8, hue: 'cyan' },
      { bx: 0.54, by: 0.68, r: 120, speed: 0.7, phase: 3.1, hue: 'indigo' },
      { bx: 0.36, by: 0.28, r: 95, speed: 0.95, phase: 4.4, hue: 'cyan' },
    ]

    const onMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      pointer.tx = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width))
      pointer.ty = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height))
    }

    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', onMove, { passive: true })

    let rafId = 0
    let t = 0
    let smoothProgress = progressRef.current

    const draw = () => {
      if (!reduced) t += 0.015
      pointer.nx += (pointer.tx - pointer.nx) * 0.06
      pointer.ny += (pointer.ty - pointer.ny) * 0.06
      smoothProgress += (progressRef.current - smoothProgress) * 0.12

      const p = smoothProgress

      // Base deep midnight indigo gradient shifts deeper during scroll transition
      const bg = ctx.createLinearGradient(0, 0, width, height)
      bg.addColorStop(0, p > 0.35 ? '#06153c' : '#07173f')
      bg.addColorStop(0.55, '#0b2566')
      bg.addColorStop(1, '#093c8a')
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, width, height)

      // Floating luminous liquid orbs reacting to pointer AND scroll progress
      for (const orb of orbs) {
        const pxShift = (pointer.nx - 0.5) * 85
        const pyShift = (pointer.ny - 0.5) * 65 - p * 90
        const cx = orb.bx * width + Math.cos(t * orb.speed + orb.phase) * 28 + pxShift
        const cy = orb.by * height + Math.sin(t * orb.speed + orb.phase) * 24 + pyShift
        const radius = orb.r * (1 + p * 0.18)
        const grad = ctx.createRadialGradient(cx - radius * 0.25, cy - radius * 0.25, radius * 0.08, cx, cy, radius)

        if (orb.hue === 'cobalt') {
          grad.addColorStop(0, 'rgba(116, 179, 255, 0.85)')
          grad.addColorStop(0.45, 'rgba(14, 107, 255, 0.5)')
          grad.addColorStop(1, 'rgba(14, 107, 255, 0)')
        } else if (orb.hue === 'cyan') {
          grad.addColorStop(0, 'rgba(130, 240, 255, 0.72)')
          grad.addColorStop(0.5, 'rgba(6, 182, 212, 0.38)')
          grad.addColorStop(1, 'rgba(6, 182, 212, 0)')
        } else {
          grad.addColorStop(0, 'rgba(155, 175, 255, 0.65)')
          grad.addColorStop(0.5, 'rgba(56, 97, 224, 0.35)')
          grad.addColorStop(1, 'rgba(8, 27, 75, 0)')
        }
        ctx.fillStyle = grad
        ctx.beginPath()
        ctx.arc(cx, cy, radius, 0, Math.PI * 2)
        ctx.fill()
      }

      // Translucent floating softgel capsule fades & drifts upward as wave surges
      const capAlpha = Math.max(0, 1 - p * 2.1)
      if (capAlpha > 0.02) {
        const capX = width * 0.72 + (pointer.nx - 0.5) * 28
        const capY = height * 0.44 + Math.sin(t * 0.9) * 10 + (pointer.ny - 0.5) * 20 - p * 120
        ctx.save()
        ctx.globalAlpha = capAlpha
        ctx.translate(capX, capY)
        ctx.rotate(-0.34 + (pointer.nx - 0.5) * 0.12 - p * 0.45)
        const capGrad = ctx.createLinearGradient(-75, -32, 75, 32)
        capGrad.addColorStop(0, 'rgba(255, 255, 255, 0.34)')
        capGrad.addColorStop(0.5, 'rgba(84, 180, 255, 0.28)')
        capGrad.addColorStop(1, 'rgba(6, 182, 212, 0.44)')
        ctx.fillStyle = capGrad
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.48)'
        ctx.lineWidth = 1.4
        ctx.beginPath()
        ctx.roundRect(-78, -32, 156, 64, 32)
        ctx.fill()
        ctx.stroke()

        ctx.fillStyle = 'rgba(255, 255, 255, 0.4)'
        ctx.beginPath()
        ctx.roundRect(-58, -19, 86, 11, 6)
        ctx.fill()
        ctx.restore()
      }

      // Scroll-driven surging electric-blue waves rising from bottom with glowing ridge
      const surge = Math.min(1, p * 1.45)
      const waveLayers = [
        { amp: 28 + surge * 18, freq: 0.0038, speed: 1.0, base: 0.72 - surge * 0.92, color: 'rgba(14, 107, 255, 0.56)', glow: true },
        { amp: 22 + surge * 14, freq: 0.0052, speed: 1.35, base: 0.8 - surge * 0.82, color: 'rgba(6, 182, 212, 0.34)', glow: false },
        { amp: 16 + surge * 10, freq: 0.0066, speed: 1.7, base: 0.88 - surge * 0.65, color: 'rgba(6, 30, 110, 0.78)', glow: false },
      ]

      for (const layer of waveLayers) {
        ctx.beginPath()
        ctx.moveTo(0, height)
        const points: Array<[number, number]> = []
        for (let x = 0; x <= width + 14; x += 14) {
          const distToPointer = Math.abs(x / width - pointer.nx)
          const rippleBoost = Math.max(0, 1 - distToPointer * 3.0) * (pointer.ny - 0.5) * 44
          const y =
            layer.base * height +
            Math.sin(x * layer.freq + t * layer.speed + p * 3.2) * layer.amp +
            Math.cos(x * layer.freq * 0.6 - t * 0.8) * (layer.amp * 0.5) +
            rippleBoost
          points.push([x, y])
          ctx.lineTo(x, y)
        }
        ctx.lineTo(width, height)
        ctx.closePath()
        ctx.fillStyle = layer.color
        ctx.fill()

        if (layer.glow && points.length > 1) {
          ctx.save()
          ctx.beginPath()
          ctx.moveTo(points[0][0], points[0][1])
          for (let i = 1; i < points.length; i += 1) {
            ctx.lineTo(points[i][0], points[i][1])
          }
          ctx.shadowColor = '#38bdf8'
          ctx.shadowBlur = 22
          ctx.strokeStyle = 'rgba(190, 236, 255, 0.88)'
          ctx.lineWidth = 2.4
          ctx.stroke()
          ctx.restore()
        }
      }

      // Exit white wave crest sweeping up seamlessly into the pure #ffffff section below
      if (p > 0.62) {
        const exitP = Math.min(1, (p - 0.62) / 0.38)
        const easedExit = 1 - Math.pow(1 - exitP, 2)

        // Soft translucent mist wave leading the white transition
        const mistBase = 1.08 - easedExit * 1.02
        ctx.beginPath()
        ctx.moveTo(0, height)
        for (let x = 0; x <= width + 14; x += 14) {
          const y =
            mistBase * height +
            Math.sin(x * 0.0046 + t * 1.2 + exitP * 2.2) * 26 +
            Math.cos(x * 0.0028 - t * 0.9) * 12
          ctx.lineTo(x, y)
        }
        ctx.lineTo(width, height)
        ctx.closePath()
        ctx.fillStyle = `rgba(255, 255, 255, ${0.38 * easedExit})`
        ctx.fill()

        // Solid #ffffff wave sweeping across stage to blend into pure white section below
        const solidBase = 1.12 - easedExit * 0.96
        ctx.beginPath()
        ctx.moveTo(0, height)
        for (let x = 0; x <= width + 14; x += 14) {
          const y =
            solidBase * height +
            Math.sin(x * 0.0052 + t * 1.4 + exitP * 2.8) * 22 +
            Math.cos(x * 0.0032 - t) * 10
          ctx.lineTo(x, y)
        }
        ctx.lineTo(width, height)
        ctx.closePath()
        ctx.fillStyle = '#ffffff'
        ctx.fill()
      }

      rafId = window.requestAnimationFrame(draw)
    }

    draw()

    return () => {
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
    }
  }, [progressRef])

  return <canvas ref={canvasRef} className="nv-hero-canvas" aria-hidden="true" />
}
