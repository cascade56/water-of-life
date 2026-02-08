'use client'

import Image from 'next/image'
import DropCap from './DropCap'
import type { ParsedSection, ParsedContent } from '@/lib/blogParser'
import { parseInlineContent } from '@/lib/blogParser'

interface BlogRendererProps {
  sections: ParsedSection[]
  titleColor: string
  subtitleStyle?: 'engraved' | 'beveled' | 'classic' | 'soft' | 'roman'
}

const COLOR_MAP: Record<string, string> = {
  orange: '#d4730c',
  purple: '#8b5cf6',
  green: '#22c55e',
  silver: '#a8a8a8',
  gold: '#d4af37',
  blue: '#3b82f6',
}

export default function BlogRenderer({ sections, titleColor, subtitleStyle = 'classic' }: BlogRendererProps) {
  const accentColor = COLOR_MAP[titleColor.toLowerCase()] || COLOR_MAP['gold']
  let dropCapVariant = 0
  const subtitleClassName = `subtitle-${subtitleStyle}`

  const textStyle = {
    fontFamily: "'Crimson Text', 'Garamond', 'Times New Roman', serif",
    fontSize: 'clamp(1.125rem, 2.5vw, 1.25rem)',
    fontWeight: 400,
    lineHeight: 1.75,
    letterSpacing: '0.015em',
    color: '#2a2119',
    textShadow: `-0.5px -0.5px 0 rgba(255, 252, 245, 0.8), -0.3px -0.3px 0 rgba(255, 250, 240, 0.6), 0.5px 0.5px 0 rgba(80, 60, 40, 0.25), 0.3px 0.3px 0 rgba(100, 75, 50, 0.2), 1px 1px 1.5px rgba(60, 45, 30, 0.15), 0 0 2px rgba(200, 180, 150, 0.08)`,
  }

  const renderContent = (content: ParsedContent, index: number) => {
    switch (content.type) {
      case 'text':
        return <span key={index} style={textStyle}>{content.text}</span>

      case 'bold':
        return (
          <strong key={index} style={{
            ...textStyle,
            fontWeight: 600,
            color: '#1f1711',
            textShadow: '-0.5px -0.5px 0 rgba(255, 252, 245, 0.9), 0.5px 0.5px 0 rgba(80, 60, 40, 0.3), 1px 1px 2px rgba(60, 45, 30, 0.2)',
          }}>
            {content.text}
          </strong>
        )

      case 'italic':
        return (
          <em key={index} style={{
            ...textStyle,
            fontStyle: 'italic',
            fontWeight: 300,
          }}>
            {content.text}
          </em>
        )

      case 'quote':
        return (
          <blockquote
            key={index}
            style={{
              borderColor: accentColor,
              fontStyle: 'italic',
              fontWeight: 500,
              fontSize: '1.125rem',
              color: '#33261d',
              margin: '1.5rem 0.25rem',
              padding: '1rem 0.5rem',
              borderLeft: '3px solid',
              textAlign: 'center',
              fontFamily: "'Crimson Text', 'Garamond', 'Times New Roman', serif",
              textShadow: '-0.5px -0.5px 0 rgba(255, 252, 245, 0.9), 0.5px 0.5px 0 rgba(80, 60, 40, 0.3), 1px 1px 2px rgba(60, 45, 30, 0.2)',
            }}
          >
            {content.text}
          </blockquote>
        )

      case 'hyperlink':
        return (
          <a
            key={index}
            href={content.href?.startsWith('http') ? content.href : `https://${content.href}`}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              ...textStyle,
              color: '#4a6fa5',
              textDecoration: 'none',
              borderBottom: '1px solid #4a6fa5',
            }}
          >
            {content.text}
          </a>
        )

      case 'image':
        return (
          <div key={index} className="my-6 relative">
            {/* Golden frame */}
            <div
              className="p-2 rounded"
              style={{
                background: 'linear-gradient(135deg, #d4af37, #b8860b, #d4af37)',
                boxShadow: '0 4px 12px rgba(212, 175, 55, 0.3)',
              }}
            >
              <div className="relative aspect-video bg-parchment-dark overflow-hidden">
                <Image
                  src={content.src || '/assets/icons/Searchbar.png'}
                  alt="Blog image"
                  fill
                  className="object-contain"
                />
              </div>
            </div>
          </div>
        )

      case 'bulletpoint':
        return (
          <div key={index} className="mb-2 flex items-start" style={{ paddingLeft: '2rem' }}>
            <Image
              src="/assets/blog/star.png"
              alt="bullet"
              width={16}
              height={16}
              className="flex-shrink-0"
              style={{ marginTop: '0.35rem', marginRight: '0.5rem' }}
            />
            <span style={textStyle}>
              {parseInlineContent(content.text || '').map((item, i) => renderContent(item, i))}
            </span>
          </div>
        )

      default:
        return null
    }
  }

  const renderSection = (section: ParsedSection, sectionIndex: number) => {
    const isFirstSection = sectionIndex === 0
    const firstTextContent = section.content.find(c => c.type === 'text')
    const firstLetter = firstTextContent?.text?.charAt(0) || ''
    const restOfFirstText = firstTextContent?.text?.slice(1) || ''
    const currentVariant = dropCapVariant++

    return (
      <section
        key={sectionIndex}
        id={section.type === 'subsection' ? `section-${sectionIndex}` : undefined}
        className="mb-8"
      >
        {/* Subsection title */}
        {section.type === 'subsection' && section.title && (
          <>
            {/* Divider */}
            <div
              className="flex items-center justify-center my-6"
              style={{
                marginLeft: '-0.25rem',
                marginRight: '-0.25rem',
                paddingLeft: '5px',
                paddingRight: '5px'
              }}
            >
              <Image
                src="/assets/blog/subsectiondivider.png"
                alt="Section divider"
                width={1200}
                height={120}
                className="object-contain w-full h-auto"
                style={{ maxWidth: '100%' }}
              />
            </div>

            <h2 className={`${subtitleClassName} mb-4`}>
              {section.title}
            </h2>
          </>
        )}

        {/* Subsubsection title - no TOC, no centering, just enlarged and bold */}
        {section.type === 'subsubsection' && section.title && (
          <h3
            className="mb-4 mt-6"
            style={{
              fontFamily: "'Crimson Text', 'Garamond', 'Times New Roman', serif",
              fontSize: '1.5rem',
              fontWeight: 700,
              color: '#2a2119',
              textShadow: '-0.5px -0.5px 0 rgba(255, 252, 245, 0.9), 0.5px 0.5px 0 rgba(80, 60, 40, 0.3), 1px 1px 2px rgba(60, 45, 30, 0.2)',
            }}
          >
            {section.title}
          </h3>
        )}

        {/* Content */}
        <div>
          {(() => {
            const renderedElements: JSX.Element[] = []
            let inlineGroup: ParsedContent[] = []
            let inlineGroupStartIndex = 0
            let isFirstParagraph = true

            const flushInlineGroup = (key: number) => {
              if (inlineGroup.length === 0) return

              const isDropCapParagraph = isFirstParagraph && (isFirstSection || section.type === 'subsection') && !section.noDropCap
              isFirstParagraph = false

              if (isDropCapParagraph && inlineGroup[0].type === 'text' && firstLetter) {
                renderedElements.push(
                  <p key={key} className="mb-4" style={textStyle}>
                    <DropCap letter={firstLetter} variant={currentVariant} />
                    <span style={textStyle}>{restOfFirstText}</span>
                    {inlineGroup.slice(1).map((item, i) => renderContent(item, i))}
                  </p>
                )
              } else {
                renderedElements.push(
                  <p key={key} className="mb-4" style={textStyle}>
                    {inlineGroup.map((item, i) => renderContent(item, i))}
                  </p>
                )
              }
              inlineGroup = []
            }

            section.content.forEach((content, index) => {
              // Block elements: quote, image, bulletpoint
              if (content.type === 'quote' || content.type === 'image' || content.type === 'bulletpoint' || content.type === 'break') {
                flushInlineGroup(inlineGroupStartIndex)
                const el = renderContent(content, index)
                if (el) renderedElements.push(el)
                inlineGroupStartIndex = index + 1
              } else {
                // Inline elements: text, bold, italic, hyperlink
                if (inlineGroup.length === 0) {
                  inlineGroupStartIndex = index
                }
                inlineGroup.push(content)
              }
            })

            // Flush any remaining inline group
            flushInlineGroup(inlineGroupStartIndex)

            return renderedElements
          })()}
        </div>
      </section>
    )
  }

  return <div className="px-1">{sections.map(renderSection)}</div>
}
