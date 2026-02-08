'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Image from 'next/image'

interface SearchBarProps {
  searchTerm: string
  onSearchChange: (term: string) => void
  onPageChange: (direction: 'left' | 'right') => void
  currentPage: number
  totalPages: number
  scale?: number
}

export default function SearchBar({
  searchTerm,
  onSearchChange,
  onPageChange,
  currentPage,
  totalPages,
  scale = 1,
}: SearchBarProps) {
  const [isSearchOpen, setIsSearchOpen] = useState(false)

  const toggleSearch = () => {
    setIsSearchOpen(!isSearchOpen)
    if (isSearchOpen) {
      onSearchChange('')
    }
  }

  // Base sizes multiplied by scale
  const searchBarWidth = 280 * scale
  const searchBarHeight = 40 * scale
  const arrowSize = 30 * scale
  const searchIconSize = 39 * scale
  const gap = 4 * scale

  return (
    <div className="flex flex-col items-center" style={{ gap: gap * 2 }}>
      {/* Search bar input - appears above when open */}
      <AnimatePresence>
        {isSearchOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="relative"
            style={{ width: searchBarWidth }}
          >
            <Image
              src="/assets/icons/Searchbar.png"
              alt="Search bar"
              width={searchBarWidth}
              height={searchBarHeight}
              className="object-contain"
            />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search..."
              className="absolute inset-0 bg-transparent text-ink focus:outline-none font-crimson"
              style={{
                top: '50%',
                transform: 'translateY(-50%)',
                height: '60%',
                width: '80%',
                left: '10%',
                fontSize: 14 * scale,
                paddingLeft: 8 * scale,
                paddingRight: 8 * scale,
              }}
              autoFocus
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Navigation row: arrows and search icon */}
      <div className="flex items-center justify-center" style={{ gap: gap * 4 }}>
        {/* Left arrow */}
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => onPageChange('left')}
          disabled={currentPage === 0}
          className={`${currentPage === 0 ? 'opacity-30' : 'opacity-100'}`}
        >
          <Image
            src="/assets/icons/arrow_left.png"
            alt="Previous"
            width={arrowSize}
            height={arrowSize}
            className="object-contain"
          />
        </motion.button>

        {/* Search icon (30% larger than arrows) */}
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={toggleSearch}
          className="relative"
        >
          <Image
            src="/assets/icons/search.png"
            alt="Search"
            width={searchIconSize}
            height={searchIconSize}
            className="object-contain"
          />
        </motion.button>

        {/* Right arrow */}
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => onPageChange('right')}
          disabled={currentPage >= totalPages - 1}
          className={`${currentPage >= totalPages - 1 ? 'opacity-30' : 'opacity-100'}`}
        >
          <Image
            src="/assets/icons/arrow_right.png"
            alt="Next"
            width={arrowSize}
            height={arrowSize}
            className="object-contain"
          />
        </motion.button>
      </div>
    </div>
  )
}
