'use client'

import { motion } from 'framer-motion'
import Image from 'next/image'
import { useRouter } from 'next/navigation'

interface ScrollCardProps {
  slug: string
  title: string
  topic: string
  titleColor: string
  index: number
  isLargeView?: boolean
}

const TOPIC_TO_SCROLL: Record<string, string> = {
  'Metaphysics': '/assets/scrolls/Scroll1500x500.png',
  'Water': '/assets/scrolls/scroll2500x500.png',
  'Health': '/assets/scrolls/scroll3500x500.png',
  'Philosophy': '/assets/scrolls/scroll4500x500.png',
  'History': '/assets/scrolls/scroll5500x500.png',
  'Governance': '/assets/scrolls/scroll6500x500.png',
  'Business': '/assets/scrolls/scroll7500x500.png',
  'Science': '/assets/scrolls/scroll8500x500.png',
  'Technology': '/assets/scrolls/scroll8500x500.png',
}

const COLOR_MAP: Record<string, string> = {
  orange: '#d4730c',
  purple: '#8b5cf6',
  green: '#22c55e',
  silver: '#a8a8a8',
  gold: '#d4af37',
  blue: '#3b82f6',
}

export default function ScrollCard({
  slug,
  title,
  topic,
  titleColor,
  index,
  isLargeView = false
}: ScrollCardProps) {
  const router = useRouter()
  const scrollImage = TOPIC_TO_SCROLL[topic] || TOPIC_TO_SCROLL['Metaphysics']
  const color = COLOR_MAP[titleColor.toLowerCase()] || COLOR_MAP['gold']

  // Staggered levitation animation
  const levitateDelay = index * 0.3
  const levitationDuration = 2.5 + (index % 3) * 0.3

  const handleClick = () => {
    router.push(`/library/${slug}`)
  }

  // Hardcoded title effects - ALL effects enabled
  const webkitStroke = '0.3px white' // White stroke

  // Black stroke effect (0.8px) - creates outer outline
  const blackOutline = `0.8px 0.8px 0 rgba(0,0,0,0.9), -0.8px -0.8px 0 rgba(0,0,0,0.9), 0.8px -0.8px 0 rgba(0,0,0,0.9), -0.8px 0.8px 0 rgba(0,0,0,0.9), 0.8px 0 0 rgba(0,0,0,0.9), -0.8px 0 0 rgba(0,0,0,0.9), 0 0.8px 0 rgba(0,0,0,0.9), 0 -0.8px 0 rgba(0,0,0,0.9)`

  // Strong glow effect
  const strongGlow = `0 0 12px ${color}, 0 0 24px ${color}80, 0 0 36px ${color}40`

  // Drop shadow effect
  const dropShadow = `0 4px 8px rgba(0,0,0,0.9), 0 8px 16px rgba(0,0,0,0.7)`

  // Combine all effects
  const textShadow = `${blackOutline}, ${strongGlow}, ${dropShadow}`

  // Determine column position for horizontal offset
  const cols = isLargeView ? 2 : 3
  const isLeftColumn = index % cols === 0
  const isRightColumn = index % cols === (cols - 1)

  // Size adjustments for large view (accessibility - 2x2 layout)
  const scrollWidth = isLargeView ? 240 : 143  // 68% larger
  const scrollHeight = isLargeView ? 120 : 72  // 67% larger
  const titleSize = isLargeView ? 36 : 28      // 29% larger
  const maxWidth = isLargeView ? 280 : 160     // adjust container width
  const titleMarginTop = isLargeView ? '2px' : '-12px'  // position right below scroll at lowest point

  return (
    <motion.div
      className="flex flex-col items-center cursor-pointer"
      onClick={handleClick}
      whileTap={{ scale: 0.95 }}
      transition={{ duration: 0.1 }}
      style={{
        transform: isLeftColumn ? 'translateX(-3px)' : isRightColumn ? 'translateX(3px)' : undefined,
        gap: 0,
      }}
    >
      {/* Levitating scroll - increased by 43% (30% + 10%) */}
      <motion.div
        animate={{
          y: [0, -8, 0],
        }}
        transition={{
          duration: levitationDuration,
          repeat: Infinity,
          ease: 'easeInOut',
          delay: levitateDelay,
        }}
        className="relative"
        style={{ marginBottom: 0 }}
      >
        <Image
          src={scrollImage}
          alt={title}
          width={scrollWidth}
          height={scrollHeight}
          className="object-contain drop-shadow-lg"
        />
      </motion.div>

      {/* Title below scroll - hardcoded effects with MedievalSharp font */}
      <p
        className="text-center leading-tight font-bold font-medieval"
        style={{
          color: color,
          fontSize: `${titleSize}px`,
          fontWeight: 700,
          textShadow: textShadow,
          WebkitTextStroke: webkitStroke,
          maxWidth: `${maxWidth}px`,
          marginTop: titleMarginTop,
        }}
      >
        {title}
      </p>
    </motion.div>
  )
}
