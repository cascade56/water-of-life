'use client'

import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import Image from 'next/image'

interface PressableButtonProps {
  imageSrc: string
  href: string
  alt: string
  width?: number
  height?: number
  className?: string
  onClick?: () => void
}

export default function PressableButton({
  imageSrc,
  href,
  alt,
  width,
  height,
  className = '',
  onClick
}: PressableButtonProps) {
  const router = useRouter()

  const handleClick = () => {
    if (onClick) {
      onClick()
    }
    setTimeout(() => {
      router.push(href)
    }, 100)
  }

  return (
    <motion.button
      whileTap={{ scale: 0.92, y: 2 }}
      transition={{ duration: 0.1 }}
      onClick={handleClick}
      className={`relative ${className}`}
      style={{ width, height }}
    >
      <Image
        src={imageSrc}
        alt={alt}
        width={width}
        height={height}
        className="w-full h-full object-contain"
      />
    </motion.button>
  )
}
