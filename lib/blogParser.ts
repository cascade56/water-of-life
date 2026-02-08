export interface BlogMetadata {
  slug: string
  title: string
  submainTitle: string
  topic: string
  topics: string[]
  titleColor: string
  headerVariant: number
}

export interface ParsedSection {
  type: 'intro' | 'subsection' | 'subsubsection'
  title?: string
  content: ParsedContent[]
  noDropCap?: boolean
}

export interface ParsedContent {
  type: 'text' | 'bold' | 'italic' | 'quote' | 'hyperlink' | 'image' | 'bulletpoint' | 'break'
  text?: string
  href?: string
  src?: string
}

export interface ParsedBlog {
  metadata: BlogMetadata
  sections: ParsedSection[]
}

export function parseBlogContent(rawContent: string, slug: string): ParsedBlog {
  const lines = rawContent.split('\n')

  let titleColor = 'gold'
  let topic = 'Metaphysics'
  let topics: string[] = ['Metaphysics']
  let mainTitle = ''
  let submainTitle = ''
  let headerVariant = 1

  const sections: ParsedSection[] = []
  let currentSection: ParsedSection | null = null
  let currentParagraph = ''

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim()

    // Parse metadata
    if (line.startsWith('<blog_text_title_color>')) {
      titleColor = line.replace('<blog_text_title_color>', '').trim()
      continue
    }

    if (line.startsWith('<topic>')) {
      const topicLine = line.replace('<topic>', '').trim()
      // Split by comma and trim each topic
      topics = topicLine.split(',').map(t => t.trim())
      topic = topics[0] || 'Metaphysics' // First topic as primary
      continue
    }

    // Parse header variant
    const headerMatch = line.match(/<header>(.*?)<\/header>/)
    if (headerMatch) {
      headerVariant = parseInt(headerMatch[1].trim()) || 1
      continue
    }

    // Parse main title
    const mainTitleMatch = line.match(/<main title>(.*?)<\/main title>/)
    if (mainTitleMatch) {
      mainTitle = mainTitleMatch[1].trim()
      continue
    }

    // Parse submain title
    const submainTitleMatch = line.match(/<submain title>(.*?)<\/submain title>/)
    if (submainTitleMatch) {
      submainTitle = submainTitleMatch[1].trim()
      continue
    }

    // Parse subsectionND (no drop cap)
    if (line.startsWith('<subsectionND>')) {
      if (currentSection) {
        if (currentParagraph.trim()) {
          currentSection.content.push(...parseInlineContent(currentParagraph.trim()))
          currentParagraph = ''
        }
        sections.push(currentSection)
      }

      const sectionTitle = line.replace('<subsectionND>', '').trim()
      currentSection = {
        type: 'subsection',
        title: sectionTitle,
        content: [],
        noDropCap: true,
      }
      continue
    }

    // Parse subsection
    if (line.startsWith('<subsection>')) {
      // Save current section if exists
      if (currentSection) {
        if (currentParagraph.trim()) {
          currentSection.content.push(...parseInlineContent(currentParagraph.trim()))
          currentParagraph = ''
        }
        sections.push(currentSection)
      }

      const sectionTitle = line.replace('<subsection>', '').trim()
      currentSection = {
        type: 'subsection',
        title: sectionTitle,
        content: [],
      }
      continue
    }

    // Parse subsubsection
    const subsubsectionMatch = line.match(/<subsubsection>(.*?)(?:<\/subsubsection>)?$/)
    if (subsubsectionMatch) {
      // Save current paragraph if exists
      if (currentParagraph.trim()) {
        if (!currentSection) {
          currentSection = { type: 'intro', content: [] }
        }
        currentSection.content.push(...parseInlineContent(currentParagraph.trim()))
        currentParagraph = ''
      }
      if (!currentSection) {
        currentSection = { type: 'intro', content: [] }
      }
      // Add subsubsection as a special section (not added to TOC)
      sections.push(currentSection)
      currentSection = {
        type: 'subsubsection',
        title: subsubsectionMatch[1].trim(),
        content: [],
      }
      continue
    }

    // Parse image
    const imageMatch = line.match(/<image>(.*?)<\/image>/)
    if (imageMatch) {
      if (currentParagraph.trim()) {
        if (!currentSection) {
          currentSection = { type: 'intro', content: [] }
        }
        currentSection.content.push(...parseInlineContent(currentParagraph.trim()))
        currentParagraph = ''
      }
      if (!currentSection) {
        currentSection = { type: 'intro', content: [] }
      }
      // Convert Windows path to web path
      let imagePath = imageMatch[1].trim()
      if (imagePath.includes('\\')) {
        // Extract just the filename or relative path
        const parts = imagePath.split('\\')
        const assetsIndex = parts.findIndex(p => p === 'assets')
        if (assetsIndex !== -1) {
          imagePath = '/' + parts.slice(assetsIndex).join('/')
        }
      }
      currentSection.content.push({ type: 'image', src: imagePath })
      continue
    }

    // Parse bullet points
    if (line.trim().startsWith('•') || line.trim().startsWith('*')) {
      // Save current paragraph if exists
      if (currentParagraph.trim()) {
        if (!currentSection) {
          currentSection = { type: 'intro', content: [] }
        }
        currentSection.content.push(...parseInlineContent(currentParagraph.trim()))
        currentParagraph = ''
      }
      if (!currentSection) {
        currentSection = { type: 'intro', content: [] }
      }
      // Add bullet point as a special type that contains parsed content
      const bulletText = line.trim().replace(/^[•*]\s*/, '')
      // Store the bullet point with a special marker
      currentSection.content.push({
        type: 'bulletpoint',
        text: bulletText, // Store raw text that will be parsed during rendering
      })
      continue
    }

    // Parse <nl> — force a paragraph break
    if (line === '<nl>' || line === '<nl/>') {
      if (currentParagraph.trim()) {
        if (!currentSection) {
          currentSection = { type: 'intro', content: [] }
        }
        currentSection.content.push(...parseInlineContent(currentParagraph.trim()))
        currentParagraph = ''
      }
      if (!currentSection) {
        currentSection = { type: 'intro', content: [] }
      }
      currentSection.content.push({ type: 'break' })
      continue
    }

    // Regular text or empty line
    if (line === '') {
      if (currentParagraph.trim()) {
        if (!currentSection) {
          currentSection = { type: 'intro', content: [] }
        }
        currentSection.content.push(...parseInlineContent(currentParagraph.trim()))
        currentParagraph = ''
      }
    } else {
      currentParagraph += (currentParagraph ? ' ' : '') + line
    }
  }

  // Don't forget the last section
  if (currentSection) {
    if (currentParagraph.trim()) {
      currentSection.content.push(...parseInlineContent(currentParagraph.trim()))
    }
    sections.push(currentSection)
  }

  return {
    metadata: {
      slug,
      title: mainTitle,
      submainTitle,
      topic,
      topics,
      titleColor,
      headerVariant,
    },
    sections,
  }
}

export function parseInlineContent(text: string): ParsedContent[] {
  const result: ParsedContent[] = []
  let remaining = text

  while (remaining.length > 0) {
    // Find the next tag
    const boldMatch = remaining.match(/<bold>(.*?)<\/bold>/)
    const italicMatch = remaining.match(/<italic>(.*?)<\/italic>/)
    const quoteMatch = remaining.match(/<quote>(.*?)<\/quote>/)
    // Updated to support new format: <hyperlink>(text);link</hyperlink>
    const hyperlinkMatch = remaining.match(/<hyperlink>(.*?);(.*?)<\/hyperlink>/)

    // Find which comes first
    const matches = [
      { match: boldMatch, type: 'bold' as const },
      { match: italicMatch, type: 'italic' as const },
      { match: quoteMatch, type: 'quote' as const },
      { match: hyperlinkMatch, type: 'hyperlink' as const },
    ].filter(m => m.match !== null)

    if (matches.length === 0) {
      // No more tags, add remaining as text
      if (remaining.trim()) {
        result.push({ type: 'text', text: remaining })
      }
      break
    }

    // Sort by index to find the first match
    matches.sort((a, b) => (a.match!.index || 0) - (b.match!.index || 0))
    const first = matches[0]
    const match = first.match!
    const index = match.index || 0

    // Add text before the match
    if (index > 0) {
      result.push({ type: 'text', text: remaining.slice(0, index) })
    }

    // Add the matched content
    if (first.type === 'hyperlink') {
      result.push({
        type: 'hyperlink',
        text: match[1],
        href: match[2],
      })
    } else {
      result.push({
        type: first.type,
        text: match[1],
      })
    }

    // Continue with remaining text
    remaining = remaining.slice(index + match[0].length)
  }

  return result
}

// Real blog data
export const SAMPLE_BLOGS: BlogMetadata[] = [
  {
    slug: 'water-technology',
    title: 'Water Technology',
    submainTitle: 'All-In-One Thesis Report & Prospectus',
    topic: 'Science',
    topics: ['Science', 'Technology', 'Water'],
    titleColor: 'blue',
    headerVariant: 3,
  },
  {
    slug: 'testimonials-how-to',
    title: 'Community Testimonials',
    submainTitle: 'Continually Updated',
    topic: 'Science',
    topics: ['Science', 'Technology', 'Water'],
    titleColor: 'green',
    headerVariant: 4,
  },
]
