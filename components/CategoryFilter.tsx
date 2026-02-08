'use client'

import Image from 'next/image'

interface CategoryFilterProps {
  selectedCategories: Set<string>
  onToggle: (category: string) => void
  scale?: number
}

// Layout: 3-3-2 balanced matrix
const CATEGORY_ROWS = [
  ['Metaphysics', 'Science & Technology', 'Health'],
  ['Water', 'Enterprise & Governance', 'Philosophy'],
  ['Supplements', 'History'],
]

// Display names with line breaks
const DISPLAY_NAMES: Record<string, string[]> = {
  'Enterprise & Governance': ['Enterprise &', 'Governance'],
}

export default function CategoryFilter({ selectedCategories, onToggle, scale = 1 }: CategoryFilterProps) {
  // Base sizes multiplied by scale
  const checkmarkSize = 16 * scale
  const fontSize = 10 * scale
  const rowGap = 2 * scale
  const itemGap = 3 * scale
  const lastRowGap = 6 * scale

  const renderCategoryName = (category: string) => {
    const displayLines = DISPLAY_NAMES[category]
    if (displayLines) {
      return (
        <span className="flex flex-col leading-tight">
          {displayLines.map((line, i) => (
            <span key={i}>{line}</span>
          ))}
        </span>
      )
    }
    return category
  }

  return (
    <div className="flex flex-col items-center px-2" style={{ gap: rowGap * 3 }}>
      {CATEGORY_ROWS.map((row, rowIndex) => (
        <div
          key={rowIndex}
          className="flex items-center justify-center"
          style={{ gap: rowIndex === 2 ? lastRowGap * scale : itemGap * scale }}
        >
          {row.map((category) => (
            <button
              key={category}
              onClick={() => onToggle(category)}
              className="flex items-center group"
              style={{ gap: itemGap }}
            >
              <Image
                src={
                  selectedCategories.has(category)
                    ? '/assets/icons/checkmark_filled.png'
                    : '/assets/icons/checkmarked_empty.png'
                }
                alt={selectedCategories.has(category) ? 'Selected' : 'Not selected'}
                width={checkmarkSize}
                height={checkmarkSize}
                className="object-contain self-start mt-0.5"
              />
              <span
                className={`font-crimson transition-colors text-left ${
                  selectedCategories.has(category)
                    ? 'text-gold'
                    : 'text-gray-300 group-hover:text-gold'
                }`}
                style={{ fontSize }}
              >
                {renderCategoryName(category)}
              </span>
            </button>
          ))}
        </div>
      ))}
    </div>
  )
}
