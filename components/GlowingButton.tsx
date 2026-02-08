'use client'

import { useEffect, useRef } from 'react'
import PressableButton from './PressableButton'

interface GlowingButtonProps {
  imageSrc: string
  href: string
  alt: string
  width: number
  height: number
  onClick?: () => void
}

// The exact border path extracted from the button via Inkscape
const BORDER_PATH_D = "m 841.91993,542.53704 c -1.3394,-2.16719 -16.95572,-12.01391 -30.23568,-19.06481 -28.25969,-15.0043 -52.57708,-21.89511 -93.01755,-26.35838 -9.76984,-1.07826 -85.10693,-1.79441 -249.33334,-2.37013 l -235.33335,-0.825 -13.56458,-2.97404 c -34.2183,-7.50236 -61.42866,-24.83795 -79.09233,-50.38935 -3.81941,-5.52497 -11.13193,-18.86014 -16.25004,-29.6337 C 97.494237,352.82647 89.381212,338.25439 75.585824,322 67.694219,312.70173 58.187339,303.5781 53.104488,300.42495 c -1.9592,-1.21538 -4.32651,-3.63796 -5.260689,-5.38348 -1.613311,-3.01451 -1.087174,-3.7415 10.489317,-14.49362 25.220967,-23.42498 41.017046,-48.07787 60.935754,-95.10226 9.27632,-21.89968 12.9861,-29.3119 19.40867,-38.77892 10.49257,-15.46632 22.29246,-26.37621 39.98914,-36.97298 12.70646,-7.60864 21.35835,-10.917503 38.59396,-14.760035 l 15.40604,-3.434646 238.00001,-0.833636 c 254.80254,-0.892489 242.33616,-0.562863 278.66668,-7.368281 30.56724,-5.725843 57.42472,-16.565201 81.8944,-33.051601 7.27525,-4.901687 13.62904,-8.912158 14.11954,-8.912158 0.4905,0 6.83802,3.941441 14.1056,8.758757 31.41068,20.820552 62.54793,31.532412 109.2138,37.571817 13.70869,1.774152 50.27419,2.194533 255.33339,2.935484 l 239.3333,0.864795 12,3.122778 c 14.1062,3.670877 35.0278,11.974106 42.3043,16.789466 7.3504,4.86425 24.3936,21.34105 31.1417,30.10669 6.6446,8.63121 13.3779,21.31158 21.8689,41.18413 10.2709,24.03813 26.4426,54.80057 35.747,67.99942 4.9111,6.96666 15.3813,19.03103 23.267,26.80971 7.8858,7.77868 14.3378,14.55795 14.3378,15.06504 0,0.5071 -7.0987,7.94273 -15.7748,16.52362 -23.0421,22.78911 -32.9148,38.98944 -60.0047,98.46287 -5.0592,11.10702 -12.1285,24.5679 -15.7095,29.91308 -17.7847,26.54593 -44.5043,44.75988 -77.6358,52.9221 l -14.2086,3.50041 -237.3333,0.82019 c -211.3653,0.73045 -239.27683,1.06586 -255.09568,3.06542 -36.42122,4.60379 -57.31061,10.63334 -86.23768,24.8918 -10.26666,5.06055 -22.25486,11.93657 -26.64043,15.28005 -7.96964,6.07589 -11.73762,7.37007 -13.43968,4.61608 z"

// Original SVG dimensions
const SVG_WIDTH = 1690.6667
const SVG_HEIGHT = 588

// Scale factor for SVG path size
const SIZE_SCALE = 0.75

export default function GlowingButton({ imageSrc, href, alt, width, height, onClick }: GlowingButtonProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const pathRef = useRef<SVGPathElement>(null)
  const animationRef = useRef<number | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const path = pathRef.current
    if (!canvas || !path) return

    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) return

    // High DPI support
    const dpr = window.devicePixelRatio || 2
    canvas.width = width * dpr
    canvas.height = height * dpr
    canvas.style.width = `${width}px`
    canvas.style.height = `${height}px`
    ctx.scale(dpr, dpr)

    // Scale factors - reduced by 40% and centered
    const baseScaleX = width / SVG_WIDTH
    const baseScaleY = height / SVG_HEIGHT
    const scaleX = baseScaleX * SIZE_SCALE
    const scaleY = baseScaleY * SIZE_SCALE

    // Offset to center the scaled path
    const offsetX = (width - (SVG_WIDTH * scaleX)) / 2
    const offsetY = (height - (SVG_HEIGHT * scaleY)) / 2

    const L = path.getTotalLength()

    // Helper: get point on path, scaled and centered
    const getScaledPoint = (s: number): { x: number; y: number } => {
      const pt = path.getPointAtLength(s)
      return {
        x: pt.x * scaleX + offsetX,
        y: pt.y * scaleY + offsetY
      }
    }

    // Helper: get outward normal
    const getOutwardNormal = (s: number): { nx: number; ny: number } => {
      const epsilon = 2
      const s1 = Math.max(0, s - epsilon)
      const s2 = Math.min(L, s + epsilon)

      const p1 = getScaledPoint(s1)
      const p2 = getScaledPoint(s2)

      const tx = p2.x - p1.x
      const ty = p2.y - p1.y
      const tLen = Math.sqrt(tx * tx + ty * ty) || 1

      let nx = ty / tLen
      let ny = -tx / tLen

      const pt = getScaledPoint(s)
      const centerX = width / 2
      const centerY = height / 2
      const toCenterX = centerX - pt.x
      const toCenterY = centerY - pt.y

      if (nx * toCenterX + ny * toCenterY > 0) {
        nx = -nx
        ny = -ny
      }

      return { nx, ny }
    }

    // Pre-calculate sparkle positions along the path
    const NUM_SPARKLES = 120
    const sparkles: { s: number; phase: number; size: number; hue: number; speed: number }[] = []

    for (let i = 0; i < NUM_SPARKLES; i++) {
      sparkles.push({
        s: (i / NUM_SPARKLES) * L,
        phase: Math.random() * Math.PI * 2,
        size: 3 + Math.random() * 4,
        hue: 30 + Math.random() * 25,
        speed: 0.5 + Math.random() * 1.5
      })
    }

    let time = 0

    const animate = () => {
      time += 0.02
      ctx.clearRect(0, 0, width, height)

      // Draw sparkles along the edge
      sparkles.forEach((sparkle, i) => {
        // Move sparkles along the path
        sparkle.s = (sparkle.s + sparkle.speed) % L

        const pt = getScaledPoint(sparkle.s)
        const normal = getOutwardNormal(sparkle.s)

        // More intense twinkling
        const twinkle = Math.sin(time * 5 + sparkle.phase) * 0.5 + 0.5
        const pulse = Math.sin(time * 4 + sparkle.phase * 0.7) * 0.4 + 0.6
        const flicker = Math.sin(time * 8 + i) * 0.3 + 0.7

        // More dynamic distance from edge
        const dist = 3 + twinkle * 6 + Math.sin(time * 3 + sparkle.phase) * 2
        const x = pt.x + normal.nx * dist
        const y = pt.y + normal.ny * dist

        const opacity = (0.6 + twinkle * 0.4) * flicker
        const size = sparkle.size * pulse

        // Larger, brighter outer glow
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, size * 5)
        gradient.addColorStop(0, `hsla(${sparkle.hue}, 90%, 90%, ${opacity})`)
        gradient.addColorStop(0.2, `hsla(${sparkle.hue}, 85%, 75%, ${opacity * 0.7})`)
        gradient.addColorStop(0.5, `hsla(${sparkle.hue}, 80%, 60%, ${opacity * 0.3})`)
        gradient.addColorStop(1, `hsla(${sparkle.hue}, 70%, 45%, 0)`)

        ctx.fillStyle = gradient
        ctx.beginPath()
        ctx.arc(x, y, size * 5, 0, Math.PI * 2)
        ctx.fill()

        // Brighter core
        ctx.fillStyle = `hsla(${sparkle.hue + 15}, 60%, 98%, ${opacity})`
        ctx.beginPath()
        ctx.arc(x, y, size * 0.7, 0, Math.PI * 2)
        ctx.fill()
      })

      // More intense continuous glow along edge
      const glowSegments = 100
      for (let i = 0; i < glowSegments; i++) {
        const s = (i / glowSegments) * L
        const pt = getScaledPoint(s)
        const normal = getOutwardNormal(s)

        const wave = Math.sin(time * 4 + i * 0.15) * 0.4 + 0.6
        const pulse = Math.sin(time * 6 + i * 0.3) * 0.3 + 0.7
        const glowOpacity = 0.25 * wave * pulse

        const dist = 2 + Math.sin(time * 3 + i * 0.2) * 2
        const x = pt.x + normal.nx * dist
        const y = pt.y + normal.ny * dist

        const glowGradient = ctx.createRadialGradient(x, y, 0, x, y, 10)
        glowGradient.addColorStop(0, `rgba(255, 230, 170, ${glowOpacity})`)
        glowGradient.addColorStop(0.5, `rgba(255, 210, 130, ${glowOpacity * 0.5})`)
        glowGradient.addColorStop(1, 'rgba(255, 190, 100, 0)')

        ctx.fillStyle = glowGradient
        ctx.beginPath()
        ctx.arc(x, y, 10, 0, Math.PI * 2)
        ctx.fill()
      }

      // Add traveling light waves
      for (let w = 0; w < 3; w++) {
        const wavePos = ((time * 80 + w * (L / 3)) % L)
        const waveWidth = L * 0.08

        for (let i = 0; i < 20; i++) {
          const offset = (i - 10) * (waveWidth / 20)
          const s = (wavePos + offset + L) % L
          const pt = getScaledPoint(s)
          const normal = getOutwardNormal(s)

          const intensity = 1 - Math.abs(i - 10) / 10
          const waveOpacity = 0.5 * intensity * intensity

          const x = pt.x + normal.nx * 5
          const y = pt.y + normal.ny * 5

          const waveGradient = ctx.createRadialGradient(x, y, 0, x, y, 8)
          waveGradient.addColorStop(0, `rgba(255, 250, 220, ${waveOpacity})`)
          waveGradient.addColorStop(0.5, `rgba(255, 230, 180, ${waveOpacity * 0.5})`)
          waveGradient.addColorStop(1, 'rgba(255, 210, 150, 0)')

          ctx.fillStyle = waveGradient
          ctx.beginPath()
          ctx.arc(x, y, 8, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      animationRef.current = requestAnimationFrame(animate)
    }

    animate()

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [width, height])

  return (
    <div ref={containerRef} className="relative" style={{ width, height }}>
      {/* Hidden SVG for path calculations */}
      <svg
        ref={svgRef}
        width={SVG_WIDTH}
        height={SVG_HEIGHT}
        viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
        style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden' }}
      >
        <path
          ref={pathRef}
          id="borderPath"
          d={BORDER_PATH_D}
          fill="none"
          stroke="none"
        />
      </svg>

      {/* Animated glow canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 pointer-events-none z-0"
        style={{ filter: 'blur(1px)' }}
      />

      {/* Button on top */}
      <div className="relative z-10">
        <PressableButton
          imageSrc={imageSrc}
          href={href}
          alt={alt}
          width={width}
          height={height}
          onClick={onClick}
        />
      </div>
    </div>
  )
}
