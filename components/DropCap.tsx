'use client'

import Image from 'next/image'

interface DropCapProps {
  letter: string
  variant?: number
}

// Map letters to available dropcap images
// All letters A-Z have dropcaps in /assets/blog/dropcaps/
const AVAILABLE_DROPCAPS: Record<string, string[]> = {
  A: ['/assets/blog/dropcaps/A.png'],
  B: ['/assets/blog/dropcaps/B.png'],
  C: ['/assets/blog/dropcaps/C.png'],
  D: ['/assets/blog/dropcaps/D.png'],
  E: ['/assets/blog/dropcaps/E.png'],
  F: ['/assets/blog/dropcaps/F.png'],
  G: ['/assets/blog/dropcaps/G.png'],
  H: ['/assets/blog/dropcaps/H.png'],
  I: ['/assets/blog/dropcaps/I.png'],
  J: ['/assets/blog/dropcaps/J.png'],
  K: ['/assets/blog/dropcaps/K.png'],
  L: ['/assets/blog/dropcaps/L.png'],
  M: ['/assets/blog/dropcaps/M.png'],
  N: ['/assets/blog/dropcaps/N.png'],
  O: ['/assets/blog/dropcaps/O.png'],
  P: ['/assets/blog/dropcaps/P.png'],
  R: ['/assets/blog/dropcaps/R.png'],
  S: ['/assets/blog/dropcaps/S.png'],
  T: ['/assets/blog/dropcaps/T.png'],
  U: ['/assets/blog/dropcaps/U.png'],
  V: ['/assets/blog/dropcaps/V.png'],
  W: ['/assets/blog/dropcaps/W.png'],
  X: ['/assets/blog/dropcaps/X.png'],
  Y: ['/assets/blog/dropcaps/Y.png'],
  Z: ['/assets/blog/dropcaps/Z.png'],
}

export default function DropCap({ letter, variant = 0 }: DropCapProps) {
  const upperLetter = letter.toUpperCase()
  const dropcaps = AVAILABLE_DROPCAPS[upperLetter]

  // If we have a dropcap image for this letter, use it
  if (dropcaps && dropcaps.length > 0) {
    const imageIndex = variant % dropcaps.length
    return (
      <span className="float-left mr-1 mb-1">
        <Image
          src={dropcaps[imageIndex]}
          alt={upperLetter}
          width={120}
          height={120}
          className="object-contain"
        />
      </span>
    )
  }

  // Fallback: styled letter using Cinzel Decorative
  return (
    <span
      className="float-left mr-1 mb-1 font-cinzel text-gold leading-none"
      style={{
        fontSize: '3.5rem',
        lineHeight: 0.8,
        textShadow: '0 0 10px rgba(212, 175, 55, 0.5)',
      }}
    >
      {upperLetter}
    </span>
  )
}
