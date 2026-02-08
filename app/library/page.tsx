'use client'

import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Image from 'next/image'
import VideoBackground from '@/components/VideoBackground'
import PressableButton from '@/components/PressableButton'
import ScrollCard from '@/components/ScrollCard'
import { SAMPLE_BLOGS } from '@/lib/blogParser'

const CATEGORIES = [
  'All',
  'Metaphysics',
  'Water',
  'Health',
  'Philosophy',
  'History',
  'Governance',
  'Business',
  'Science',
  'Technology',
]

export default function LibraryPage() {
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [searchTerm, setSearchTerm] = useState('')
  const [currentPage, setCurrentPage] = useState(0)
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const [showCopyMessage, setShowCopyMessage] = useState(false)
  const [isEmailVisible, setIsEmailVisible] = useState(false)

  // Accessibility mode (2x2 larger view)
  const [isLargeView, setIsLargeView] = useState(false)
  const SCROLLS_PER_PAGE = isLargeView ? 4 : 9

  // Filter blogs based on selected category and search term
  const filteredBlogs = useMemo(() => {
    let blogs = SAMPLE_BLOGS

    // Filter by category if not "All"
    if (selectedCategory !== 'All') {
      blogs = blogs.filter((blog) => blog.topics.includes(selectedCategory))
    }

    // Filter by search term
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase()
      blogs = blogs.filter(
        (blog) =>
          blog.title.toLowerCase().includes(term) ||
          blog.submainTitle.toLowerCase().includes(term) ||
          blog.topics.some(topic => topic.toLowerCase().includes(term))
      )
    }

    return blogs
  }, [selectedCategory, searchTerm])

  // Pagination
  const totalPages = Math.ceil(filteredBlogs.length / SCROLLS_PER_PAGE)
  const paginatedBlogs = filteredBlogs.slice(
    currentPage * SCROLLS_PER_PAGE,
    (currentPage + 1) * SCROLLS_PER_PAGE
  )

  const handleCategorySelect = (category: string) => {
    setSelectedCategory(category)
    setIsDropdownOpen(false)
    setCurrentPage(0)
  }

  const handlePageChange = (direction: 'left' | 'right') => {
    if (direction === 'left' && currentPage > 0) {
      setCurrentPage((prev) => prev - 1)
    } else if (direction === 'right' && currentPage < totalPages - 1) {
      setCurrentPage((prev) => prev + 1)
    }
  }

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value)
    setCurrentPage(0)
  }

  const toggleLargeView = () => {
    setIsLargeView(!isLargeView)
    setCurrentPage(0)
  }

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText('inochwyss@proton.me')
      setShowCopyMessage(true)
      setTimeout(() => {
        setShowCopyMessage(false)
      }, 2000)
    } catch (err) {
      console.error('Failed to copy email:', err)
    }
  }

  const handleEmailToggle = () => {
    if (!isEmailVisible) {
      handleCopyEmail()
    }
    setIsEmailVisible(!isEmailVisible)
  }

  return (
    <div className="relative w-full h-screen overflow-hidden">
      {/* Video Background */}
      <VideoBackground
        videoSrc="/assets/videos/library_video.mp4"
        fallbackImage="/assets/videos/library_static.jpg"
      />

      {/* Copy Email Popup */}
      <AnimatePresence>
        {showCopyMessage && (
          <div className="fixed inset-0 z-[9999] flex items-center justify-center pointer-events-none">
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="border-4 border-gold rounded-lg px-10 py-6 shadow-2xl pointer-events-auto"
              style={{
                backgroundImage: 'url(/assets/fallbacks/parchment_fallback1.jpg)',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              }}
            >
              <p className="font-cinzel text-2xl font-bold text-center whitespace-nowrap" style={{
                color: '#2d1810',
                textShadow: '1px 1px 2px rgba(255, 255, 255, 0.3), -1px -1px 2px rgba(255, 255, 255, 0.3)'
              }}>
                e-mail copied to clipboard
              </p>
            </motion.div>
          </div>
        )}
      </AnimatePresence>


      {/* Scrolls display area - 3x4 matrix with better spacing */}
      <motion.div
        className="absolute left-0 right-0 bottom-[280px] z-10 flex items-center justify-center px-6"
        style={{ top: '74px' }}
        animate={{ y: isEmailVisible ? 0 : 42 }}
        initial={{ y: 42 }}
        transition={{ duration: 0.4, ease: 'easeInOut' }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPage}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.3 }}
            className={`grid ${isLargeView ? 'grid-cols-2 gap-x-12 gap-y-8' : 'grid-cols-3 gap-x-8 gap-y-4'} max-w-full`}
          >
            {paginatedBlogs.map((blog, index) => (
              <ScrollCard
                key={blog.slug}
                slug={blog.slug}
                title={blog.title}
                topic={blog.topic}
                titleColor={blog.titleColor}
                index={index}
                isLargeView={isLargeView}
              />
            ))}

            {/* Empty state */}
            {paginatedBlogs.length === 0 && (
              <div className={`${isLargeView ? 'col-span-2' : 'col-span-3'} text-center py-12`}>
                <p className="text-gold font-medieval text-lg">No scrolls found</p>
                <p className="text-gray-400 text-sm mt-2">
                  Try adjusting your filters or search
                </p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </motion.div>

      {/* Bottom navigation section */}
      <motion.div
        className="absolute left-0 right-0 z-10 pb-1"
        style={{ bottom: '-14px' }}
        animate={{ y: isEmailVisible ? 0 : 50 }}
        initial={{ y: 50 }}
        transition={{ duration: 0.4, ease: 'easeInOut' }}
      >
        {/* Navigation: mail, arrow_left, arrow_right, cart - all aligned */}
        <div className="flex items-center justify-center gap-4 mb-3 px-2">
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={handleEmailToggle}
            className="opacity-100"
          >
            <Image
              src="/assets/icons/mail.png"
              alt="Copy Email"
              width={50}
              height={50}
              className="object-contain"
            />
          </motion.button>

          <div className="flex items-center gap-2">
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => handlePageChange('left')}
              disabled={currentPage === 0}
              className={`${currentPage === 0 ? 'opacity-30' : 'opacity-100'}`}
            >
              <Image
                src="/assets/icons/arrow_left.png"
                alt="Previous"
                width={60}
                height={60}
                className="object-contain"
              />
            </motion.button>

            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={toggleLargeView}
              className="opacity-100"
            >
              <Image
                src="/assets/icons/search.png"
                alt="Toggle Large View"
                width={60}
                height={60}
                className="object-contain"
              />
            </motion.button>

            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => handlePageChange('right')}
              disabled={currentPage >= totalPages - 1}
              className={`${currentPage >= totalPages - 1 ? 'opacity-30' : 'opacity-100'}`}
            >
              <Image
                src="/assets/icons/arrow_right.png"
                alt="Next"
                width={60}
                height={60}
                className="object-contain"
              />
            </motion.button>
          </div>

          <PressableButton
            imageSrc="/assets/icons/Cart.png"
            href="/shop"
            alt="Shop"
            width={50}
            height={50}
          />
        </div>

        {/* Topicbar and Searchbar side by side */}
        <div className="flex items-center justify-between px-1 gap-1 mb-3">
          {/* Topic bar with dropdown - shows blank topicbar with text overlay */}
          <div className="relative flex-1">
            <button
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="relative w-full"
            >
              <Image
                src="/assets/icons/topicbar.png"
                alt="Topic bar"
                width={200}
                height={50}
                className="w-full h-auto object-contain"
              />
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <span className="topic-bar-text">{selectedCategory}</span>
              </div>
            </button>

            {/* Dropdown menu */}
            <AnimatePresence>
              {isDropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="absolute bottom-full left-0 w-full mb-1 border-2 border-gold/50 rounded-lg shadow-xl z-50"
                  style={{
                    backgroundImage: 'url(/assets/icons/texture.png)',
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                  }}
                >
                  {CATEGORIES.map((category) => (
                    <button
                      key={category}
                      onClick={() => handleCategorySelect(category)}
                      className={`w-full px-3 py-2 text-left text-sm font-crimson font-bold text-white hover:bg-gold/20 transition-colors ${
                        selectedCategory === category ? 'bg-gold/30' : ''
                      }`}
                    >
                      {category}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Search bar with input */}
          <div className="relative flex-1" style={{ transform: 'translateY(-3px)' }}>
            <Image
              src="/assets/icons/searchbar2.png"
              alt="Search bar"
              width={200}
              height={50}
              className="w-full h-auto object-contain"
            />
            <input
              type="text"
              value={searchTerm}
              onChange={handleSearchChange}
              placeholder="Search..."
              className="absolute bg-transparent text-gold focus:outline-none font-crimson placeholder:text-gold/60"
              style={{
                top: '50%',
                left: '35%',
                transform: 'translateY(-50%)',
                width: '55%',
                height: '60%',
                fontSize: '18px',
              }}
            />
          </div>
        </div>

        {/* Email at bottom */}
        <div className="flex justify-center" style={{ transform: 'translateY(-12px)' }}>
          <Image
            src="/assets/icons/email55.png"
            alt="Contact"
            width={378}
            height={84}
            className="object-contain"
            style={{
              filter:
                'drop-shadow(1px 1px 0 rgba(0,0,0,0.8)) drop-shadow(-1px -1px 0 rgba(0,0,0,0.8)) drop-shadow(1px -1px 0 rgba(0,0,0,0.8)) drop-shadow(-1px 1px 0 rgba(0,0,0,0.8)) drop-shadow(0 0 4px rgba(255,255,255,0.3))',
            }}
          />
        </div>
      </motion.div>
    </div>
  )
}
