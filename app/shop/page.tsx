'use client'

import { useState, useMemo, useEffect, useCallback, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { motion, AnimatePresence } from 'framer-motion'
import TitleLetters from '@/components/TitleLetters'
import VideoBackground from '@/components/VideoBackground'

type FilterType = 'all' | 'available' | 'preorder'

interface Product {
  id: string
  name: string
  icon: string
  nameImage: string
  price: number
  variants: string[]
  isPreorder: boolean
}

const PRODUCTS: Product[] = [
  {
    id: 'water-of-life',
    name: 'Water of Life',
    icon: 'purplebottle',
    nameImage: 'wateroflife',
    price: 50,
    variants: [],
    isPreorder: false,
  },
  {
    id: 'lunar-water',
    name: 'Lunar Water of Life',
    icon: 'lunar2',
    nameImage: 'lunarwateroflife',
    price: 150,
    variants: ['Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces', 'Aries', 'Taurus', 'Gemini', 'Cancer'],
    isPreorder: true,
  },
  {
    id: 'istrian-ley',
    name: 'Istrian Ley Lines Water of Life',
    icon: 'goldenbottle',
    nameImage: 'leylineswater',
    price: 500,
    variants: ['Equinox', 'Solstice'],
    isPreorder: true,
  },
  {
    id: 'ultra-potent',
    name: 'Ultra Potent Water of Life',
    icon: 'gold_purple2',
    nameImage: 'potentwater',
    price: 100,
    variants: [],
    isPreorder: true,
  },
]

export default function ShopPage() {
  const router = useRouter()
  const [filter, setFilter] = useState<FilterType>('all')

  // Hardcoded shop visual settings
  const videoVariant = 3
  const textureVariant = 1
  const plusMinusVariant = 1
  const strokeWidth = 2
  const strokeColor = '#d4af37'
  const borderRadius = 40
  const titleStroke = 0

  const [productQuantities, setProductQuantities] = useState<Record<string, number>>({
    'water-of-life': 0,
    'lunar-water': 0,
    'istrian-ley': 0,
    'ultra-potent': 0,
  })

  const [productVariants, setProductVariants] = useState<Record<string, number>>({
    'water-of-life': 0,
    'lunar-water': 0,
    'istrian-ley': 0,
    'ultra-potent': 0,
  })

  // Disclaimer modal state
  const [showDisclaimer, setShowDisclaimer] = useState(false)
  const [disclaimerCountdown, setDisclaimerCountdown] = useState(15)
  const [disclaimerChecked, setDisclaimerChecked] = useState(false)
  const [showOrderMessage, setShowOrderMessage] = useState(false)
  const disclaimerTexture = 3
  const scrollOrbVariant = 'scrollorb3'
  const railVariant = 'rail3'
  const [scrollProgress, setScrollProgress] = useState(0)
  const disclaimerScrollRef = useRef<HTMLDivElement>(null)

  // Countdown timer for disclaimer
  useEffect(() => {
    if (!showDisclaimer || disclaimerCountdown <= 0) return
    const timer = setInterval(() => {
      setDisclaimerCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer)
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [showDisclaimer, disclaimerCountdown])

  const handleOpenDisclaimer = useCallback(() => {
    setDisclaimerCountdown(15)
    setDisclaimerChecked(false)
    setShowDisclaimer(true)
  }, [])

  const handleDisclaimerCheck = useCallback(() => {
    if (disclaimerCountdown > 0 || disclaimerChecked) return
    setDisclaimerChecked(true)
    setTimeout(() => {
      setShowDisclaimer(false)
      setShowOrderMessage(true)
      setTimeout(() => {
        setShowOrderMessage(false)
      }, 4000)
    }, 2000)
  }, [disclaimerCountdown, disclaimerChecked])

  const handleDisclaimerScroll = useCallback(() => {
    const el = disclaimerScrollRef.current
    if (!el) return
    const progress = el.scrollTop / (el.scrollHeight - el.clientHeight)
    setScrollProgress(Math.min(1, Math.max(0, progress)))
  }, [])

  const filteredProducts = PRODUCTS.filter((product) => {
    if (filter === 'all') return true
    if (filter === 'available') return !product.isPreorder
    if (filter === 'preorder') return product.isPreorder
    return true
  })

  const updateQuantity = (productId: string, delta: number) => {
    setProductQuantities((prev) => ({
      ...prev,
      [productId]: Math.max(0, prev[productId] + delta),
    }))
  }

  const setQuantity = (productId: string, value: number) => {
    setProductQuantities((prev) => ({
      ...prev,
      [productId]: Math.max(0, value),
    }))
  }

  const totalPrice = useMemo(() => {
    return PRODUCTS.reduce((sum, product) => {
      return sum + product.price * (productQuantities[product.id] || 0)
    }, 0)
  }, [productQuantities])

  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Remove number input arrows */}
      <style>{`
        input[type='number']::-webkit-inner-spin-button,
        input[type='number']::-webkit-outer-spin-button {
          -webkit-appearance: none;
          -moz-appearance: none;
          appearance: none;
          margin: 0;
          display: none;
        }
        input[type='number'] {
          -moz-appearance: textfield;
          appearance: textfield;
        }
        .variant-select option {
          background-color: white;
          color: black;
        }
        .variant-select option:checked,
        .variant-select option:hover {
          background-color: #d4af37;
          color: black;
        }
      `}</style>

      {/* Background video */}
      <VideoBackground
        videoSrc={`/assets/shop/videos/${videoVariant}.mp4`}
        fallbackImage="/assets/shop/videos/shop_static.png"
      />

      {/* Content */}
      <div className="relative z-10 min-h-screen py-8 px-4">
        {/* Title */}
        <div className="flex justify-center mb-8">
          <div style={{
            filter: titleStroke > 0 ? `drop-shadow(0 0 ${titleStroke}px black) drop-shadow(0 0 ${titleStroke}px black) drop-shadow(0 0 ${titleStroke}px black)` : 'none'
          }}>
            <Image
              src="/assets/shop/alchemistshop.png"
              alt="Alchemist Shop"
              width={400}
              height={80}
              className="object-contain"
            />
          </div>
        </div>

        {/* Filter options */}
        <div className="flex justify-center gap-8 mb-2">
          {[
            { value: 'all', label: 'All' },
            { value: 'available', label: 'Available' },
            { value: 'preorder', label: 'Preorder' },
          ].map((option) => (
            <motion.button
              key={option.value}
              whileTap={{ scale: 0.95 }}
              onClick={() => setFilter(option.value as FilterType)}
              className="flex items-center gap-3"
            >
              <div
                className="w-6 h-6 rounded-full flex items-center justify-center"
                style={{
                  border: '2px solid #d4af37',
                  backgroundColor: 'transparent',
                }}
              >
                {filter === option.value && (
                  <div className="w-3 h-3 rounded-full bg-gold" />
                )}
              </div>
              <span className="text-gold font-cinzel text-lg">{option.label}</span>
            </motion.button>
          ))}
        </div>

        {/* Products list - scrollable to avoid overlapping bottom buttons */}
        <div className="space-y-3 overflow-y-auto" style={{ maxHeight: 'calc(100vh - 210px)', paddingBottom: '70px', marginLeft: '-5px', marginRight: '-5px' }}>
          {filteredProducts.map((product) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="relative px-4 py-4"
              style={{
                border: `${strokeWidth}px solid ${strokeColor}`,
                backgroundImage: `url(/assets/shop/texture${textureVariant}.${textureVariant === 1 ? 'jpg' : 'png'})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                borderRadius: `${borderRadius}px`,
              }}
            >
              <div className="flex items-center gap-4">
                {/* Product icon */}
                <div className="flex-shrink-0">
                  <Image
                    src={`/assets/shop/${product.icon}.png`}
                    alt={product.name}
                    width={60}
                    height={60}
                    className="object-contain"
                  />
                </div>

                {/* Product name, price, and variants */}
                <div className="flex-1 flex flex-col gap-2">
                  {/* Product name */}
                  <div style={{
                    maxWidth: product.id === 'lunar-water' ? '200px' :
                              (product.id === 'istrian-ley' || product.id === 'ultra-potent') ? '242px' :
                              '200px'
                  }}>
                    <Image
                      src={`/assets/shop/${product.nameImage}.png`}
                      alt={product.name}
                      width={
                        product.id === 'lunar-water' ? 200 :
                        (product.id === 'istrian-ley' || product.id === 'ultra-potent') ? 242 :
                        200
                      }
                      height={
                        product.id === 'lunar-water' ? 44 :
                        (product.id === 'istrian-ley' || product.id === 'ultra-potent') ? 48 :
                        40
                      }
                      className="object-contain"
                      style={{ width: '100%', height: 'auto' }}
                    />
                  </div>

                  {/* Price and variant selection */}
                  <div className="flex items-center gap-4">
                    <span className="text-gold font-cinzel whitespace-nowrap" style={{ fontSize: '18px' }}>
                      {product.price} EUR
                    </span>

                    {/* Variant selection - only show if variants exist */}
                    {product.variants.length > 0 && (
                      <select
                        value={productVariants[product.id]}
                        onChange={(e) =>
                          setProductVariants((prev) => ({ ...prev, [product.id]: Number(e.target.value) }))
                        }
                        className="variant-select px-2 py-0.5 rounded-full font-cinzel text-xs text-gold border border-gold"
                        style={{
                          backgroundImage: `url(/assets/shop/texture${textureVariant}.${textureVariant === 1 ? 'jpg' : 'png'})`,
                          backgroundSize: 'cover',
                          backgroundPosition: 'center',
                          width: 'auto',
                          minWidth: 'fit-content',
                        }}
                      >
                        {product.variants.map((variant, index) => (
                          <option key={variant} value={index}>
                            {variant}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                </div>

                {/* Quantity controls - vertical: plus, number, minus */}
                <div className="flex flex-col items-center justify-center gap-1 flex-shrink-0">
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={() => updateQuantity(product.id, 1)}
                  >
                    <Image
                      src={`/assets/shop/plus${plusMinusVariant}.png`}
                      alt="Increase"
                      width={30}
                      height={30}
                      className="object-contain"
                    />
                  </motion.button>

                  <input
                    type="number"
                    value={productQuantities[product.id]}
                    onFocus={(e) => {
                      if (productQuantities[product.id] === 0) {
                        e.target.select()
                      }
                    }}
                    onChange={(e) => setQuantity(product.id, parseInt(e.target.value) || 0)}
                    className="w-12 h-8 text-center bg-dark-bg/50 text-gold border border-gold rounded-full font-cinzel text-sm"
                    min="0"
                  />

                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={() => updateQuantity(product.id, -1)}
                  >
                    <Image
                      src={`/assets/shop/minus${plusMinusVariant}.png`}
                      alt="Decrease"
                      width={30}
                      height={30}
                      className="object-contain"
                    />
                  </motion.button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

      </div>

      {/* About and Order buttons - fixed at bottom */}
      <div className="fixed left-0 right-0 z-20 flex justify-between items-center px-4" style={{ bottom: '6px' }}>
        <motion.button whileTap={{ scale: 0.95 }} style={{ marginLeft: '-5px' }} onClick={() => router.push('/library/testimonials-how-to')}>
          <Image
            src="/assets/buttons/about.png"
            alt="About"
            width={120}
            height={50}
            className="object-contain"
          />
        </motion.button>

        {/* Total display - centered between buttons */}
        <div className="flex flex-col items-center justify-center" style={{ height: '50px' }}>
          <span
            className="font-cinzel font-bold"
            style={{
              fontSize: '38px',
              letterSpacing: '0.15em',
              color: '#d4af37',
              textShadow: '0 0 8px rgba(212,175,55,0.4), 0 0 16px rgba(212,175,55,0.2), 1px 0 0 rgba(0,0,0,0.8), -1px 0 0 rgba(0,0,0,0.8), 0 1px 0 rgba(0,0,0,0.8), 0 -1px 0 rgba(0,0,0,0.8), 1px 1px 0 rgba(0,0,0,0.8), -1px -1px 0 rgba(0,0,0,0.8), 1px -1px 0 rgba(0,0,0,0.8), -1px 1px 0 rgba(0,0,0,0.8)',
              lineHeight: '1.1',
            }}
          >
            Total
          </span>
          <span
            className="font-cinzel font-bold"
            style={{
              fontSize: '30px',
              letterSpacing: '0.05em',
              color: '#f0d060',
              textShadow: '0 0 10px rgba(212,175,55,0.5), 0 0 20px rgba(212,175,55,0.25), 0.5px 0.5px 0 rgba(0,0,0,0.6)',
              lineHeight: '1.1',
            }}
          >
            {totalPrice}€
          </span>
        </div>

        <motion.button whileTap={{ scale: 0.95 }} onClick={handleOpenDisclaimer} style={{ marginRight: '-5px' }}>
          <Image
            src="/assets/buttons/order.png"
            alt="Order"
            width={120}
            height={50}
            className="object-contain"
          />
        </motion.button>
      </div>

      {/* Disclaimer Modal */}
      <AnimatePresence>
        {showDisclaimer && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9999] flex items-center justify-center"
            style={{ backgroundColor: 'rgba(0,0,0,0.85)' }}
          >
            <style>{`
              .disclaimer-hide-scrollbar::-webkit-scrollbar { display: none; }
              .disclaimer-hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
            `}</style>
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="relative mx-4 border-2 border-gold rounded-lg overflow-hidden"
              style={{
                backgroundImage: `url(/assets/buttons/texture${disclaimerTexture}.png)`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                maxWidth: '420px',
                maxHeight: '85vh',
                width: '100%',
              }}
            >
              {/* Rail scrollbar on right edge */}
              <div className="absolute right-0 top-0 bottom-0 z-10" style={{ width: '40px', pointerEvents: 'none' }}>
                {/* Rail background - natural aspect ratio */}
                <img
                  src={`/assets/buttons/${railVariant}.png`}
                  alt="Rail"
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: '50%',
                    transform: 'translateX(-50%)',
                    height: '100%',
                    width: 'auto',
                  }}
                />
                {/* Scroll orb - constrained within rail: 10px padding top/bottom, 36px orb
                     top ranges from 10px (scroll=0) to calc(100% - 46px) (scroll=1)
                     Using clamped percentage: scrollProgress maps to [10px .. 100%-46px] */}
                <img
                  src={`/assets/buttons/${scrollOrbVariant}.png`}
                  alt="Scroll position"
                  style={{
                    position: 'absolute',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    width: '36px',
                    height: '36px',
                    objectFit: 'contain',
                    top: `clamp(10px, calc(${scrollProgress * 100}% - ${scrollProgress * 56 - 10}px), calc(100% - 46px))`,
                    transition: 'top 0.1s ease-out',
                  }}
                />
              </div>

              {/* Title - using TitleLetters like blog main titles */}
              <div className="px-6 pt-5 pb-2 pr-10">
                <TitleLetters title="Disclaimer" accentColor="#d4af37" />
              </div>

              {/* Scrollable text - styled like blog subtitle */}
              <div
                ref={disclaimerScrollRef}
                onScroll={handleDisclaimerScroll}
                className="disclaimer-hide-scrollbar px-6 pr-10 overflow-y-auto"
                style={{ maxHeight: 'calc(85vh - 180px)' }}
              >
                {[
                  'For all intents and purposes, you are buying distilled water!',
                  'It has been energetically processed, however, no effects are guaranteed.',
                  'If no effects are felt contact inochwyss@proton.me.',
                  'Shelf life is a few months, and transit circumstances can affect potency.',
                  'Degradation slowed by cold temperature, should not be frozen, preferably store in the fridge.',
                  'Avoid contact with conductive objects such as metal or ground, use glass pippetes or pour directly from the bottle. The poured water can touch metals like buttons, that is not the issue, the problem is conductive surfaces leech energy from the water in the bottle over time.',
                  "Don\u2019t leave the bottle open for extended periods of times.",
                  'In case of cold headaches put on a hat.',
                  'In cases of extreme side effects drink very acidic liquid such as Coca Cola, or alcohol, walk at a fast pace in fresh air and hug a tree with as much as skin contact with the tree. Walk barefoot on ground if possible.',
                  "Regular dose, a few drops. Don\u2019t ingest, rub on skin. Dose once every few hours maximally.",
                  'If ingested contrary to advice, note that it will neutralize the acid in your stomach, avoid ingesting the water before or after a meal.',
                  'Read more about possible side effects, and other relevant information by clicking the \u201CAbout\u201D button.',
                  'No Refunds!',
                  'A significant portion of Arcane Technologies profits will be donated to independent underfunded reseachers & innovators, artists, animal shelters, and orphans.',
                ].map((text, i) => (
                  <p
                    key={i}
                    className="font-cormorant italic"
                    style={{
                      color: '#d4af37cc',
                      fontSize: '25px',
                      textShadow: '0 0 20px #d4af3740, 0 0 40px #d4af3720, 0.5px 0.5px 0 rgba(0,0,0,0.3), -0.5px -0.5px 0 rgba(0,0,0,0.3), 0.5px -0.5px 0 rgba(0,0,0,0.3), -0.5px 0.5px 0 rgba(0,0,0,0.3)',
                      marginTop: i === 0 ? '0' : '12px',
                      paddingBottom: i === 13 ? '16px' : '0',
                    }}
                  >
                    {text}
                  </p>
                ))}
              </div>

              {/* I understand + checkbox/timer - styled like blog subtitle */}
              <div className="px-6 py-4 pr-10 flex items-center justify-center gap-4">
                <span
                  className="font-cormorant italic"
                  style={{
                    color: '#d4af37cc',
                    fontSize: '26px',
                    textShadow: '0 0 20px #d4af3740, 0 0 40px #d4af3720, 0.5px 0.5px 0 rgba(0,0,0,0.3), -0.5px -0.5px 0 rgba(0,0,0,0.3), 0.5px -0.5px 0 rgba(0,0,0,0.3), -0.5px 0.5px 0 rgba(0,0,0,0.3)',
                  }}
                >
                  I understand
                </span>

                {disclaimerCountdown > 0 ? (
                  <div className="relative flex items-center justify-center" style={{ width: '40px', height: '40px' }}>
                    <svg width="40" height="40" viewBox="0 0 40 40" className="absolute">
                      <circle cx="20" cy="20" r="17" fill="none" stroke="rgba(0,0,0,0.15)" strokeWidth="3" />
                      <circle
                        cx="20"
                        cy="20"
                        r="17"
                        fill="none"
                        stroke="#d4af37"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeDasharray={`${2 * Math.PI * 17}`}
                        strokeDashoffset={`${2 * Math.PI * 17 * (disclaimerCountdown / 15)}`}
                        style={{
                          transform: 'rotate(-90deg)',
                          transformOrigin: '50% 50%',
                          transition: 'stroke-dashoffset 1s linear',
                        }}
                      />
                    </svg>
                    <span className="font-cinzel font-bold text-sm" style={{ color: '#d4af37' }}>
                      {disclaimerCountdown}
                    </span>
                  </div>
                ) : (
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={handleDisclaimerCheck}
                  >
                    <Image
                      src={disclaimerChecked ? '/assets/buttons/checkmark_filled.png' : '/assets/buttons/checkmarked_empty.png'}
                      alt={disclaimerChecked ? 'Checked' : 'Unchecked'}
                      width={40}
                      height={40}
                      className="object-contain"
                    />
                  </motion.button>
                )}
              </div>
            </motion.div>

          </motion.div>
        )}
      </AnimatePresence>

      {/* Order availability message */}
      <AnimatePresence>
        {showOrderMessage && (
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
              <p className="font-cinzel text-2xl font-bold text-center" style={{
                color: '#2d1810',
                textShadow: '1px 1px 2px rgba(255, 255, 255, 0.3), -1px -1px 2px rgba(255, 255, 255, 0.3)',
                maxWidth: '300px',
              }}>
                Ordering will be possible around the twentieth of February and onward
              </p>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  )
}
