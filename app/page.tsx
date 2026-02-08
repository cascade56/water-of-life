'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import LoadingScreen from '@/components/LoadingScreen'
import VideoBackground from '@/components/VideoBackground'
import PressableButton from '@/components/PressableButton'
import SparklingGoldenText from '@/components/SparklingGoldenText'
import GlowingButton from '@/components/GlowingButton'

// Every asset used across landing, shop, and library pages.
// Sizes in bytes from the filesystem — drives real progress tracking.
const ALL_ASSETS = [
  // === Landing page ===
  { url: '/assets/videos/landing_page_video.mp4', size: 11749096 },
  { url: '/assets/videos/landing_page_static.jpg', size: 121435 },
  { url: '/assets/icons/book.png', size: 279091 },
  { url: '/assets/logo/textandlogo5.png', size: 218460 },
  { url: '/assets/icons/Cart.png', size: 276383 },
  { url: '/assets/buttons/buy_button_2.png', size: 2962062 },
  { url: '/assets/logo/water_of_life_text.png', size: 335551 },

  // === Shop page ===
  { url: '/assets/shop/videos/3.mp4', size: 4600369 },
  { url: '/assets/shop/videos/shop_static.png', size: 1181428 },
  { url: '/assets/shop/alchemistshop.png', size: 698832 },
  { url: '/assets/shop/texture1.jpg', size: 83879 },
  { url: '/assets/shop/purplebottle.png', size: 460697 },
  { url: '/assets/shop/wateroflife.png', size: 219417 },
  { url: '/assets/shop/lunar2.png', size: 453347 },
  { url: '/assets/shop/lunarwateroflife.png', size: 310879 },
  { url: '/assets/shop/goldenbottle.png', size: 454191 },
  { url: '/assets/shop/leylineswater.png', size: 146868 },
  { url: '/assets/shop/gold_purple2.png', size: 464705 },
  { url: '/assets/shop/potentwater.png', size: 308000 },
  { url: '/assets/shop/plus1.png', size: 546850 },
  { url: '/assets/shop/minus1.png', size: 529014 },
  { url: '/assets/buttons/about.png', size: 634039 },
  { url: '/assets/buttons/order.png', size: 688451 },
  { url: '/assets/buttons/texture3.png', size: 8559562 },
  { url: '/assets/buttons/rail3.png', size: 1600402 },
  { url: '/assets/buttons/scrollorb3.png', size: 384936 },
  { url: '/assets/buttons/checkmark_filled.png', size: 176790 },
  { url: '/assets/buttons/checkmarked_empty.png', size: 166543 },
  { url: '/assets/fallbacks/parchment_fallback1.jpg', size: 645146 },

  // === Library page ===
  { url: '/assets/videos/library_video.mp4', size: 4844366 },
  { url: '/assets/videos/library_static.jpg', size: 683078 },
  { url: '/assets/icons/mail.png', size: 329047 },
  { url: '/assets/icons/arrow_left.png', size: 359189 },
  { url: '/assets/icons/search.png', size: 659260 },
  { url: '/assets/icons/arrow_right.png', size: 358929 },
  { url: '/assets/icons/topicbar.png', size: 1241709 },
  { url: '/assets/icons/texture.png', size: 1527874 },
  { url: '/assets/icons/searchbar2.png', size: 1106513 },
  { url: '/assets/icons/email55.png', size: 329288 },
  { url: '/assets/scrolls/Scroll1500x500.png', size: 210920 },
  { url: '/assets/scrolls/scroll2500x500.png', size: 214289 },
  { url: '/assets/scrolls/scroll3500x500.png', size: 212025 },
  { url: '/assets/scrolls/scroll4500x500.png', size: 212025 },
  { url: '/assets/scrolls/scroll5500x500.png', size: 214681 },
  { url: '/assets/scrolls/scroll6500x500.png', size: 207740 },
  { url: '/assets/scrolls/scroll7500x500.png', size: 212837 },
  { url: '/assets/scrolls/scroll8500x500.png', size: 217997 },
]

export default function LandingPage() {
  const [isLoading, setIsLoading] = useState(true)
  const [isClient, setIsClient] = useState(false)

  useEffect(() => {
    setIsClient(true)
  }, [])

  const handleLoadingComplete = () => {
    setIsLoading(false)
  }

  if (!isClient) {
    return null
  }

  if (isLoading) {
    return <LoadingScreen onComplete={handleLoadingComplete} assets={ALL_ASSETS} />
  }

  return (
    <div className="relative w-full h-screen overflow-hidden">
      {/* Video Background */}
      <VideoBackground
        videoSrc="/assets/videos/landing_page_video.mp4"
        fallbackImage="/assets/videos/landing_page_static.jpg"
      />

      {/* Top navigation icons */}
      <div className="absolute top-0 left-0 right-0 z-10 flex justify-between items-start p-4">
        {/* Book icon - top left */}
        <PressableButton
          imageSrc="/assets/icons/book.png"
          href="/library"
          alt="Library"
          width={60}
          height={60}
          className="mt-2"
        />

        {/* Logo - center top */}
        <div className="flex-1 flex justify-center mt-2">
          <Image
            src="/assets/logo/textandlogo5.png"
            alt="Water of Life"
            width={200}
            height={120}
            className="object-contain"
            unoptimized
          />
        </div>

        {/* Cart icon - top right */}
        <PressableButton
          imageSrc="/assets/icons/Cart.png"
          href="/shop"
          alt="Shop"
          width={60}
          height={60}
          className="mt-2"
        />
      </div>

      {/* Bottom content - Buy button and Water of Life text (swapped positions) */}
      <div className="absolute bottom-0 left-0 right-0 z-10 flex flex-col items-center pb-1 space-y-2">
        {/* Buy button - now on top, enlarged 200% */}
        <GlowingButton
          imageSrc="/assets/buttons/buy_button_2.png"
          href="/shop"
          alt="Buy Now"
          width={400}
          height={140}
          onClick={() => {
            // Initialize cart with 1x regular water
            if (typeof window !== 'undefined') {
              localStorage.setItem('cart', JSON.stringify([
                { id: 'regular-water', name: 'Water of Life', quantity: 1, variant: 'Day' }
              ]))
            }
          }}
        />

        {/* Water of Life text - now below button, lowered more */}
        <div className="mt-0">
          <SparklingGoldenText
            src="/assets/logo/water_of_life_text.png"
            alt="Water of Life"
            width={300}
            height={80}
            className="object-contain"
          />
        </div>
      </div>
    </div>
  )
}
