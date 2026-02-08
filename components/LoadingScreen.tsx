'use client'

import { useEffect, useRef, useState, useCallback } from 'react'

interface Particle {
  x: number
  y: number
  baseX: number
  baseY: number
  size: number
  speed: number
  opacity: number
  phase: number
  color: 'gold' | 'blue'
}

interface AssetToPreload {
  url: string
  size: number // expected size in bytes
}

interface LoadingScreenProps {
  onComplete?: () => void
  assets?: AssetToPreload[]
}

export default function LoadingScreen({ onComplete, assets = [] }: LoadingScreenProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [progress, setProgress] = useState(0)
  const particlesRef = useRef<Particle[]>([])
  const animationFrameRef = useRef<number>()
  const loadingStartedRef = useRef(false)

  // Asset loading with real progress tracking
  const loadAssets = useCallback(async () => {
    if (assets.length === 0) {
      setProgress(100)
      setTimeout(() => onComplete?.(), 500)
      return
    }

    const totalBytes = assets.reduce((sum, a) => sum + a.size, 0)
    // Track bytes loaded per asset
    const loadedPerAsset: number[] = new Array(assets.length).fill(0)

    const updateProgress = () => {
      const totalLoaded = loadedPerAsset.reduce((sum, n) => sum + n, 0)
      const pct = Math.min(99, Math.round((totalLoaded / totalBytes) * 100))
      setProgress(pct)
    }

    const fetchAsset = async (asset: AssetToPreload, index: number) => {
      try {
        const response = await fetch(asset.url)
        if (!response.ok) {
          // If fetch fails, count it as loaded (don't block)
          loadedPerAsset[index] = asset.size
          updateProgress()
          return
        }

        const reader = response.body?.getReader()
        if (!reader) {
          // ReadableStream not supported, fall back to just awaiting
          await response.blob()
          loadedPerAsset[index] = asset.size
          updateProgress()
          return
        }

        // Read body with progress
        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          loadedPerAsset[index] += value.length
          updateProgress()
        }

        // Ensure we count the full size even if Content-Length differed from estimate
        loadedPerAsset[index] = Math.max(loadedPerAsset[index], asset.size)
        updateProgress()
      } catch {
        // Network error — count as loaded so we don't block forever
        loadedPerAsset[index] = asset.size
        updateProgress()
      }
    }

    // Start all fetches in parallel
    await Promise.all(assets.map((asset, i) => fetchAsset(asset, i)))

    // All done
    setProgress(100)
    setTimeout(() => onComplete?.(), 500)
  }, [assets, onComplete])

  // Particle animation (unchanged)
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Set canvas size
    const setCanvasSize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    setCanvasSize()
    window.addEventListener('resize', setCanvasSize)

    // Initialize particles - more of them!
    const particleCount = 80
    particlesRef.current = Array.from({ length: particleCount }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      baseX: Math.random() * canvas.width,
      baseY: Math.random() * canvas.height,
      size: Math.random() * 4 + 1.5,
      speed: Math.random() * 0.8 + 0.2,
      opacity: Math.random() * 0.6 + 0.3,
      phase: Math.random() * Math.PI * 2,
      color: Math.random() > 0.3 ? 'gold' : 'blue',
    }))

    // Animation loop
    const animate = () => {
      if (!canvas || !ctx) return

      // Create trailing effect instead of clearing completely
      ctx.fillStyle = 'rgba(10, 15, 26, 0.15)'
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      const time = Date.now() / 1000

      // Wave parameters
      const wavePeriod = 2.5
      const waveProgress = (time % wavePeriod) / wavePeriod

      // Multiple wave layers for more complexity
      const wave1X = waveProgress * canvas.width
      const wave1Y = canvas.height - waveProgress * canvas.height

      const wave2Progress = ((time + wavePeriod / 2) % wavePeriod) / wavePeriod
      const wave2X = wave2Progress * canvas.width
      const wave2Y = canvas.height - wave2Progress * canvas.height

      // Global pulsing effect
      const globalPulse = Math.sin(time * 1.5) * 0.3 + 0.7

      // Draw connection lines between nearby particles
      ctx.strokeStyle = `rgba(212, 175, 55, ${0.1 * globalPulse})`
      ctx.lineWidth = 1
      for (let i = 0; i < particlesRef.current.length; i++) {
        const p1 = particlesRef.current[i]
        for (let j = i + 1; j < particlesRef.current.length; j++) {
          const p2 = particlesRef.current[j]
          const dx = p1.x - p2.x
          const dy = p1.y - p2.y
          const distance = Math.sqrt(dx * dx + dy * dy)

          if (distance < 100) {
            ctx.beginPath()
            ctx.moveTo(p1.x, p1.y)
            ctx.lineTo(p2.x, p2.y)
            ctx.globalAlpha = (1 - distance / 100) * 0.2
            ctx.stroke()
            ctx.globalAlpha = 1
          }
        }
      }

      // Draw particles with enhanced effects
      particlesRef.current.forEach((particle, index) => {
        // Complex floating animation with multiple sine waves
        const floatX = Math.sin(time * particle.speed + particle.phase) * 20
        const floatY = Math.cos(time * particle.speed * 0.7 + particle.phase) * 25
        particle.x = particle.baseX + floatX
        particle.y = particle.baseY + floatY

        // Calculate distance from both waves
        const dx1 = particle.x - wave1X
        const dy1 = particle.y - wave1Y
        const distance1 = Math.sqrt(dx1 * dx1 + dy1 * dy1)

        const dx2 = particle.x - wave2X
        const dy2 = particle.y - wave2Y
        const distance2 = Math.sqrt(dx2 * dx2 + dy2 * dy2)

        // Wave influence
        const waveWidth = 180
        const scale1 = distance1 < waveWidth
          ? 1 + (1 - distance1 / waveWidth) * 1.2
          : 1
        const scale2 = distance2 < waveWidth
          ? 1 + (1 - distance2 / waveWidth) * 0.8
          : 1

        const finalScale = Math.max(scale1, scale2) * globalPulse

        // Pulsing opacity
        const pulseOpacity = particle.opacity * (0.7 + Math.sin(time * 2 + index * 0.1) * 0.3)

        const finalSize = particle.size * finalScale

        // Color based on particle type
        const isGold = particle.color === 'gold'
        const primaryColor = isGold
          ? `rgba(212, 175, 55, ${pulseOpacity})`
          : `rgba(74, 158, 255, ${pulseOpacity})`
        const glowColor = isGold
          ? `rgba(212, 175, 55, ${pulseOpacity * 0.4})`
          : `rgba(74, 158, 255, ${pulseOpacity * 0.3})`

        // Multi-layer glow effect
        for (let layer = 3; layer >= 0; layer--) {
          const layerSize = finalSize * (1 + layer * 0.8)
          const layerOpacity = pulseOpacity * (0.3 / (layer + 1))

          const gradient = ctx.createRadialGradient(
            particle.x, particle.y, 0,
            particle.x, particle.y, layerSize * 2
          )
          gradient.addColorStop(0, isGold
            ? `rgba(212, 175, 55, ${layerOpacity})`
            : `rgba(74, 158, 255, ${layerOpacity})`)
          gradient.addColorStop(0.5, isGold
            ? `rgba(255, 215, 100, ${layerOpacity * 0.5})`
            : `rgba(100, 180, 255, ${layerOpacity * 0.5})`)
          gradient.addColorStop(1, 'rgba(0, 0, 0, 0)')

          ctx.fillStyle = gradient
          ctx.beginPath()
          ctx.arc(particle.x, particle.y, layerSize * 2, 0, Math.PI * 2)
          ctx.fill()
        }

        // Core particle with bright center
        const coreGradient = ctx.createRadialGradient(
          particle.x, particle.y, 0,
          particle.x, particle.y, finalSize
        )
        coreGradient.addColorStop(0, isGold
          ? `rgba(255, 255, 200, ${pulseOpacity})`
          : `rgba(200, 230, 255, ${pulseOpacity})`)
        coreGradient.addColorStop(0.6, primaryColor)
        coreGradient.addColorStop(1, glowColor)

        ctx.fillStyle = coreGradient
        ctx.beginPath()
        ctx.arc(particle.x, particle.y, finalSize, 0, Math.PI * 2)
        ctx.fill()

        // Star flare effect on scaled particles
        if (finalScale > 1.5) {
          ctx.save()
          ctx.translate(particle.x, particle.y)
          ctx.rotate(time * 2)
          ctx.strokeStyle = primaryColor
          ctx.lineWidth = 1
          ctx.globalAlpha = (finalScale - 1) * 0.4

          for (let i = 0; i < 4; i++) {
            ctx.rotate(Math.PI / 4)
            ctx.beginPath()
            ctx.moveTo(0, 0)
            ctx.lineTo(0, finalSize * 2)
            ctx.stroke()
          }
          ctx.globalAlpha = 1
          ctx.restore()
        }

        // Update particle drift
        particle.baseX += Math.sin(time * 0.1 + particle.phase) * 0.2
        particle.baseY += particle.speed * 0.15

        // Wrap particles
        if (particle.baseY > canvas.height + 100) {
          particle.baseY = -100
          particle.baseX = Math.random() * canvas.width
        }
        if (particle.baseX < -100) particle.baseX = canvas.width + 100
        if (particle.baseX > canvas.width + 100) particle.baseX = -100
      })

      animationFrameRef.current = requestAnimationFrame(animate)
    }

    animate()

    return () => {
      window.removeEventListener('resize', setCanvasSize)
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }
    }
  }, [])

  // Start asset loading once on mount
  useEffect(() => {
    if (loadingStartedRef.current) return
    loadingStartedRef.current = true
    loadAssets()
  }, [loadAssets])

  // Progress circle calculations
  const radius = 70
  const strokeWidth = 6
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - (progress / 100) * circumference

  // Pulsing animation for progress circle
  const pulseScale = 1 + Math.sin(Date.now() / 500) * 0.05

  return (
    <div className="fixed inset-0 bg-dark-bg z-50 flex items-center justify-center">
      <canvas
        ref={canvasRef}
        className="absolute inset-0"
        style={{ background: '#0a0f1a' }}
      />

      {/* Progress circle with enhanced styling */}
      <div className="relative z-10" style={{ transform: `scale(${pulseScale})` }}>
        <svg width="200" height="200" className="transform -rotate-90">
          {/* Outer glow ring */}
          <circle
            cx="100"
            cy="100"
            r={radius + 15}
            fill="none"
            stroke="rgba(212, 175, 55, 0.1)"
            strokeWidth="2"
            style={{
              filter: 'blur(8px)',
            }}
          />

          {/* Background circle with gradient */}
          <defs>
            <linearGradient id="bgGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="rgba(74, 158, 255, 0.15)" />
              <stop offset="100%" stopColor="rgba(74, 158, 255, 0.05)" />
            </linearGradient>
            <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#d4af37" />
              <stop offset="50%" stopColor="#ffd700" />
              <stop offset="100%" stopColor="#d4af37" />
            </linearGradient>
            <filter id="glow">
              <feGaussianBlur stdDeviation="4" result="coloredBlur"/>
              <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>

          <circle
            cx="100"
            cy="100"
            r={radius}
            fill="none"
            stroke="url(#bgGradient)"
            strokeWidth={strokeWidth}
          />

          {/* Progress circle with glow */}
          <circle
            cx="100"
            cy="100"
            r={radius}
            fill="none"
            stroke="url(#progressGradient)"
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            style={{
              transition: 'stroke-dashoffset 0.3s ease',
              filter: 'url(#glow) drop-shadow(0 0 12px rgba(212, 175, 55, 0.8))',
            }}
          />

          {/* Inner decorative ring */}
          <circle
            cx="100"
            cy="100"
            r={radius - strokeWidth - 5}
            fill="none"
            stroke="rgba(212, 175, 55, 0.2)"
            strokeWidth="1"
            strokeDasharray="4 4"
            style={{
              animation: 'spin 20s linear infinite',
            }}
          />
        </svg>

        {/* Percentage text with enhanced styling */}
        <div className="absolute inset-0 flex items-center justify-center flex-col">
          <span className="text-5xl font-cinzel font-bold text-gold mb-2" style={{
            textShadow: '0 0 30px rgba(212, 175, 55, 1), 0 0 60px rgba(212, 175, 55, 0.5), 0 0 90px rgba(74, 158, 255, 0.3)',
            animation: 'pulse 2s ease-in-out infinite',
          }}>
            {Math.round(progress)}%
          </span>
          <span className="text-sm font-crimson text-blue-glow uppercase tracking-wider" style={{
            textShadow: '0 0 10px rgba(74, 158, 255, 0.8)',
          }}>
            Loading
          </span>
        </div>

        {/* Rotating ornamental elements */}
        <div className="absolute inset-0 flex items-center justify-center" style={{
          animation: 'spin 15s linear infinite',
        }}>
          {[0, 60, 120, 180, 240, 300].map((angle) => (
            <div
              key={angle}
              className="absolute w-2 h-2 bg-gold rounded-full"
              style={{
                transform: `rotate(${angle}deg) translateY(-${radius + 25}px)`,
                boxShadow: '0 0 10px rgba(212, 175, 55, 0.8)',
              }}
            />
          ))}
        </div>
      </div>

      <style jsx>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.7; }
        }
      `}</style>
    </div>
  )
}
