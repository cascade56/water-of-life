'use client'

import { useState, useEffect, useMemo } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import Image from 'next/image'
import BlogRenderer from '@/components/BlogRenderer'
import TableOfContents from '@/components/TableOfContents'
import SideDrawer from '@/components/SideDrawer'
import PressableButton from '@/components/PressableButton'
import TitleLetters from '@/components/TitleLetters'
import { parseBlogContent, SAMPLE_BLOGS } from '@/lib/blogParser'

// Function to load blog content from file
async function loadBlogContent(slug: string): Promise<string> {
  try {
    const response = await fetch(`/api/blog/${slug}`)
    if (!response.ok) {
      throw new Error('Blog not found')
    }
    return await response.text()
  } catch (error) {
    console.error('Error loading blog:', error)
    return ''
  }
}

const COLOR_MAP: Record<string, string> = {
  orange: '#d4730c',
  purple: '#8b5cf6',
  green: '#22c55e',
  silver: '#a8a8a8',
  gold: '#d4af37',
  blue: '#3b82f6',
}

export default function BlogPage() {
  const params = useParams()
  const router = useRouter()
  const slug = params.slug as string
  const parchmentVariant = 2 // Hardcoded to parchment 2
  const subtitleStyle = 'soft' // Hardcoded to soft style

  const [blogContent, setBlogContent] = useState<string>('')
  const [isLoading, setIsLoading] = useState(true)

  // Load blog content
  useEffect(() => {
    async function loadContent() {
      setIsLoading(true)
      const content = await loadBlogContent(slug)
      setBlogContent(content)
      setIsLoading(false)
    }
    loadContent()
  }, [slug])

  // Parse blog content
  const parsedBlog = useMemo(() => {
    if (!blogContent) return null
    return parseBlogContent(blogContent, slug)
  }, [blogContent, slug])

  // Generate sections for TOC - must be called before any conditional returns
  const tocSections = useMemo(() => {
    if (!parsedBlog) return []
    return parsedBlog.sections
      .filter((s) => s.type === 'subsection' && s.title)
      .map((s, i) => ({
        title: s.title!,
        id: `section-${parsedBlog.sections.indexOf(s)}`,
      }))
  }, [parsedBlog])

  // Compute these values with defaults for loading state
  const headerVariant = parsedBlog?.metadata.headerVariant || 1
  const accentColor = parsedBlog
    ? (COLOR_MAP[parsedBlog.metadata.titleColor.toLowerCase()] || COLOR_MAP['gold'])
    : COLOR_MAP['gold']

  if (isLoading || !parsedBlog) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-gold font-medieval text-xl">Loading...</p>
      </div>
    )
  }

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id)
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  const handleBack = () => {
    router.push('/library')
  }

  return (
    <div className="relative min-h-screen">
      {/* Parchment background - scrolls with content */}
      <div className="absolute inset-0 z-0" style={{ minHeight: '100%' }}>
        <Image
          src="/assets/fallbacks/parchment_fallback2.jpg"
          alt="Parchment"
          fill
          className="object-cover"
          style={{ position: 'absolute' }}
        />
      </div>

      {/* Side drawer for TOC */}
      <SideDrawer sections={tocSections} onSectionClick={scrollToSection} />

      {/* Content */}
      <div className="relative z-10">
        {/* Golden header ornament */}
        <div className="w-full">
          <Image
            src={`/assets/blog/headers/${headerVariant}.png`}
            alt="Header ornament"
            width={400}
            height={60}
            className="w-full h-auto object-contain"
          />
        </div>

        {/* Main content area */}
        <div className="px-1 py-6">
          {/* Main title */}
          <div className="mb-2">
            <TitleLetters title={parsedBlog.metadata.title} accentColor={accentColor} />
          </div>

          {/* Submain title */}
          <p
            className="font-cormorant text-center mb-6 italic"
            style={{
              color: '#d4af37cc',
              fontSize: '23px',
              textShadow: '0 0 20px #d4af3740, 0 0 40px #d4af3720, 0.5px 0.5px 0 rgba(0,0,0,0.3), -0.5px -0.5px 0 rgba(0,0,0,0.3), 0.5px -0.5px 0 rgba(0,0,0,0.3), -0.5px 0.5px 0 rgba(0,0,0,0.3)',
            }}
          >
            {parsedBlog.metadata.submainTitle}
          </p>

          {/* Table of contents */}
          <TableOfContents sections={tocSections} onSectionClick={scrollToSection} />

          {/* Blog content */}
          <BlogRenderer
            sections={parsedBlog.sections}
            titleColor={parsedBlog.metadata.titleColor}
            subtitleStyle={subtitleStyle}
          />

          {/* Bottom section: back button and signature */}
          <div className="flex justify-between items-center mt-12 mb-6 px-1">
            {/* Back button */}
            <PressableButton
              imageSrc="/assets/icons/back.png"
              href="/library"
              alt="Back to Library"
              width={60}
              height={40}
            />

            {/* Signature */}
            <Image
              src="/assets/signature/signature_png.png"
              alt="Signature"
              width={312}
              height={156}
              className="object-contain"
            />
          </div>
        </div>
      </div>
    </div>
  )
}
