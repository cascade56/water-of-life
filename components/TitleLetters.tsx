'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'

interface TitleLettersProps {
  title: string
  accentColor: string
}

// Optical weight adjustments for wider/complex letters
// These letters need to be slightly taller to appear the same size
const OPTICAL_ADJUSTMENTS: Record<string, number> = {
  W: 1.04, // 4% taller
  M: 1.03, // 3% taller
  O: 1.02, // 2% taller
  Q: 1.02,
  C: 1.02,
  G: 1.02,
  V: 1.02,
}

export default function TitleLetters({ title, accentColor }: TitleLettersProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)

  useEffect(() => {
    const checkAndAdjustSize = () => {
      if (!containerRef.current) return

      const container = containerRef.current
      const containerWidth = container.offsetWidth

      // Wait for next frame to measure with scale = 1
      requestAnimationFrame(() => {
        const words = container.querySelectorAll('.word-wrapper')
        let maxWordWidth = 0

        words.forEach((word) => {
          const wordWidth = word.scrollWidth
          if (wordWidth > maxWordWidth) {
            maxWordWidth = wordWidth
          }
        })

        // Only scale down if any word is wider than container
        if (maxWordWidth > containerWidth) {
          const newScale = (containerWidth * 0.95) / maxWordWidth // 95% of container for padding
          setScale(Math.max(newScale, 0.3)) // Min scale of 0.3
        } else {
          setScale(1) // Keep original size if everything fits
        }
      })
    }

    checkAndAdjustSize()
    window.addEventListener('resize', checkAndAdjustSize)

    return () => window.removeEventListener('resize', checkAndAdjustSize)
  }, [title])

  const renderCharacter = (char: string, index: number, currentScale: number) => {
    const lowerChar = char.toLowerCase()
    const hasLetterImage = /[a-z]/.test(lowerChar)

    // If it's a letter, render the image
    if (hasLetterImage) {
      const opticalScale = OPTICAL_ADJUSTMENTS[char.toUpperCase()] || 1.0
      const baseHeight = 46 * currentScale // Base height scaled (35 * 1.3 = 45.5, rounded to 46)

      return (
        <span key={index} className="inline-block" style={{ height: `${baseHeight}px` }}>
          <Image
            src={`/assets/blog/letters/${lowerChar}.png`}
            alt={char}
            width={baseHeight}
            height={baseHeight * opticalScale}
            className="object-contain"
            style={{
              height: `${baseHeight * opticalScale}px`,
              width: 'auto',
              display: 'inline-block',
              verticalAlign: 'middle',
              filter: `drop-shadow(0 0 30px #d4af3760) drop-shadow(0 0 60px #d4af3730)`,
            }}
          />
        </span>
      )
    }

    // For non-letter characters (numbers, punctuation), render as text
    return (
      <span
        key={index}
        className="inline-block font-cinzel"
        style={{
          fontSize: `${31 * currentScale}px`,
          color: accentColor,
          textShadow: `0 0 30px #d4af3760, 0 0 60px #d4af3730`,
          verticalAlign: 'middle',
        }}
      >
        {char}
      </span>
    )
  }

  const renderWord = (word: string, wordIndex: number) => {
    return (
      <span key={wordIndex} className="word-wrapper inline-flex items-center" style={{ whiteSpace: 'nowrap' }}>
        {word.split('').map((char, charIndex) => renderCharacter(char, `${wordIndex}-${charIndex}` as any, scale))}
      </span>
    )
  }

  const words = title.split(' ')

  return (
    <div ref={containerRef} className="flex items-center justify-center flex-wrap gap-2 px-1">
      {words.map((word, index) => renderWord(word, index))}
    </div>
  )
}
