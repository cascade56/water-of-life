'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence, useScroll } from 'framer-motion'

interface SideDrawerProps {
  sections: { title: string; id: string }[]
  onSectionClick: (id: string) => void
}

export default function SideDrawer({ sections, onSectionClick }: SideDrawerProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [showIndicator, setShowIndicator] = useState(false)
  const { scrollY } = useScroll()

  // Show indicator after scrolling down 200px
  useEffect(() => {
    return scrollY.on('change', (y) => {
      setShowIndicator(y > 200)
    })
  }, [scrollY])

  const handleSectionClick = (id: string) => {
    onSectionClick(id)
    setIsOpen(false)
  }

  return (
    <>
      {/* Left edge indicator - thin glowing line */}
      <AnimatePresence>
        {showIndicator && !isOpen && (
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.3 }}
            className="fixed left-0 top-1/3 h-1/3 w-1 z-40 cursor-pointer"
            onClick={() => setIsOpen(true)}
            style={{
              background: 'linear-gradient(to bottom, transparent, #d4af37, transparent)',
              boxShadow: '0 0 10px #d4af37, 0 0 20px #d4af3780',
            }}
          />
        )}
      </AnimatePresence>

      {/* Drawer backdrop */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-40"
            onClick={() => setIsOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Drawer content */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed left-0 top-0 h-full w-3/4 max-w-[280px] bg-parchment z-50 shadow-2xl"
          >
            {/* Drawer header */}
            <div className="p-4 border-b border-gold/30">
              <h3 className="font-cinzel text-gold text-lg">Contents</h3>
            </div>

            {/* Sections list */}
            <div className="p-4 overflow-y-auto max-h-[calc(100%-60px)]">
              <ul className="space-y-3">
                {sections.map((section, index) => (
                  <motion.li
                    key={section.id}
                    whileTap={{ scale: 0.98 }}
                  >
                    <button
                      onClick={() => handleSectionClick(section.id)}
                      className="text-ink hover:text-gold text-sm font-crimson text-left w-full transition-colors py-1"
                    >
                      <span className="text-gold mr-2">{index + 1}.</span>
                      {section.title}
                    </button>
                  </motion.li>
                ))}
              </ul>
            </div>

            {/* Close button */}
            <button
              onClick={() => setIsOpen(false)}
              className="absolute top-4 right-4 text-ink hover:text-gold transition-colors"
            >
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
