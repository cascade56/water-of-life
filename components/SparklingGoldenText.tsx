'use client'

import { useEffect, useRef } from 'react'
import Image from 'next/image'

interface SparklingGoldenTextProps {
  src: string
  alt: string
  width: number
  height: number
  className?: string
}

// ## Glow parameters (for rebuilding dev controls later):
// glowCount: 5        | range 1–12, step 1
// glowDensity: 3      | range 1–5, step 1
// glowSpeed: 2.6      | range 0.5–8, step 0.1
// glowSize: 65        | range 10–200, step 5
// glowSizeVariation: 30 | range 0–80, step 5
// glowOpacity: 0.15   | range 0.05–1, step 0.05
// glowSpreadX: 0.25   | range 0.05–0.8, step 0.05
// glowSpreadY: 0.3    | range 0.05–0.8, step 0.05
// pulseSpeed: 4.5     | range 1–20, step 0.5
// sizeBreathSpeed: 12.5 | range 1–15, step 0.5
// shimmerSpeed: 1.0   | range 0.5–10, step 0.1
// shimmerSize: 95     | range 20–200, step 5
// shimmerOpacity: 0.1 | range 0.05–0.8, step 0.05
// canvasBlur: 6       | range 0–30, step 1

const PARAMS = {
  glowCount: 5,
  glowDensity: 3,
  glowSpeed: 2.6,
  glowSize: 65,
  glowSizeVariation: 30,
  glowOpacity: 0.15,
  glowSpreadX: 0.25,
  glowSpreadY: 0.3,
  pulseSpeed: 4.5,
  sizeBreathSpeed: 12.5,
  shimmerSpeed: 1.0,
  shimmerSize: 95,
  shimmerOpacity: 0.1,
  canvasBlur: 6,
}

export default function SparklingGoldenText({ src, alt, width, height, className = '' }: SparklingGoldenTextProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) return

    const dpr = window.devicePixelRatio || 2
    canvas.width = width * dpr
    canvas.height = height * dpr
    canvas.style.width = `${width}px`
    canvas.style.height = `${height}px`
    ctx.scale(dpr, dpr)

    let animationId: number
    let lastTime = performance.now()
    let time = 0

    const animate = (currentTime: number) => {
      const deltaTime = (currentTime - lastTime) / 1000
      lastTime = currentTime
      const dt = Math.min(deltaTime, 0.1)
      time += dt

      const p = PARAMS

      ctx.clearRect(0, 0, width, height)

      // Glow spots — density multiplier adds overlapping layers
      const totalGlows = Math.round(p.glowCount * p.glowDensity)
      for (let i = 0; i < totalGlows; i++) {
        const baseIndex = i % p.glowCount
        const layerOffset = Math.floor(i / p.glowCount) * 0.37

        const phase = (time * p.glowSpeed + baseIndex * (Math.PI * 2 / p.glowCount) + layerOffset)

        const xOffset = Math.sin(phase) * width * p.glowSpreadX
        const yOffset = Math.cos(phase * 0.7) * height * p.glowSpreadY

        const x = width / 2 + xOffset
        const y = height / 2 + yOffset

        const pulse = Math.sin(time * p.pulseSpeed + i * 1.2) * 0.3 + 0.6
        const opacity = p.glowOpacity * pulse / p.glowDensity

        const size = p.glowSize + Math.sin(time * p.sizeBreathSpeed + i) * p.glowSizeVariation
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, size)
        gradient.addColorStop(0, `rgba(255, 235, 180, ${opacity})`)
        gradient.addColorStop(0.3, `rgba(255, 225, 155, ${opacity * 0.7})`)
        gradient.addColorStop(0.5, `rgba(255, 215, 130, ${opacity * 0.5})`)
        gradient.addColorStop(0.7, `rgba(255, 195, 80, ${opacity * 0.25})`)
        gradient.addColorStop(0.85, `rgba(255, 185, 70, ${opacity * 0.1})`)
        gradient.addColorStop(1, 'rgba(255, 180, 60, 0)')

        ctx.fillStyle = gradient
        ctx.beginPath()
        ctx.arc(x, y, size, 0, Math.PI * 2)
        ctx.fill()
      }

      // Shimmer wave
      const waveX = (Math.sin(time * p.shimmerSpeed) * 0.5 + 0.5) * width
      const waveOpacity = p.shimmerOpacity + Math.sin(time * (p.shimmerSpeed * 1.25)) * 0.1

      const waveGradient = ctx.createRadialGradient(waveX, height / 2, 0, waveX, height / 2, p.shimmerSize)
      waveGradient.addColorStop(0, `rgba(255, 250, 220, ${waveOpacity})`)
      waveGradient.addColorStop(0.35, `rgba(255, 240, 190, ${waveOpacity * 0.6})`)
      waveGradient.addColorStop(0.6, `rgba(255, 230, 170, ${waveOpacity * 0.35})`)
      waveGradient.addColorStop(1, 'rgba(255, 210, 120, 0)')

      ctx.fillStyle = waveGradient
      ctx.beginPath()
      ctx.arc(waveX, height / 2, p.shimmerSize, 0, Math.PI * 2)
      ctx.fill()

      animationId = requestAnimationFrame(animate)
    }

    requestAnimationFrame(animate)

    return () => {
      if (animationId) {
        cancelAnimationFrame(animationId)
      }
    }
  }, [width, height])

  return (
    <div className={`relative ${className}`} style={{ width, height }}>
      {/* Animated glow canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 pointer-events-none z-10"
        style={{ filter: `blur(${PARAMS.canvasBlur}px)` }}
      />

      {/* Main text image with golden glow */}
      <div className="relative">
        <Image
          src={src}
          alt={alt}
          width={width}
          height={height}
          className="object-contain"
          style={{
            filter: 'drop-shadow(0 2px 4px rgba(212, 175, 55, 0.4)) drop-shadow(0 0 8px rgba(255, 215, 100, 0.3))',
          }}
        />
      </div>
    </div>
  )
}
