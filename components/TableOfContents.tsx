'use client'

import { motion } from 'framer-motion'
import Image from 'next/image'

interface TableOfContentsProps {
  sections: { title: string; id: string }[]
  onSectionClick: (id: string) => void
}

export default function TableOfContents({ sections, onSectionClick }: TableOfContentsProps) {
  return (
    <div className="my-6 py-4 border-y border-gold/30">
      <h3 className="font-cinzel text-gold mb-3 text-center" style={{ fontSize: '56px', WebkitTextStroke: '0.15px black' }}>Table of Contents</h3>
      <ul className="space-y-2 px-8">
        {sections.map((section, index) => (
          <motion.li
            key={section.id}
            whileTap={{ scale: 0.98 }}
            className="cursor-pointer"
          >
            <button
              onClick={() => onSectionClick(section.id)}
              className="text-ink/80 hover:text-gold font-cormorant font-bold text-left w-full transition-colors flex items-center"
              style={{ fontSize: '20px' }}
            >
              <Image
                src="/assets/blog/star.png"
                alt="star"
                width={16}
                height={16}
                className="mr-2 object-contain"
              />
              {section.title}
            </button>
          </motion.li>
        ))}
      </ul>
    </div>
  )
}
