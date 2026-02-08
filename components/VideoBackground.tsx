'use client'

import { useRef, useState, useEffect } from 'react'
import Image from 'next/image'

interface VideoBackgroundProps {
  videoSrc: string
  fallbackImage: string
  className?: string
}

export default function VideoBackground({ videoSrc, fallbackImage, className = '' }: VideoBackgroundProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [useFallback, setUseFallback] = useState(false)
  const [isVideoLoaded, setIsVideoLoaded] = useState(false)

  // Seamless loop handler
  const handleTimeUpdate = () => {
    const video = videoRef.current
    if (!video) return

    // Reset video slightly before the end for seamless loop
    if (video.currentTime > video.duration - 0.1) {
      video.currentTime = 0
    }
  }

  const handleError = () => {
    console.log('Video failed to load, using fallback image')
    setUseFallback(true)
  }

  const handleLoadedData = () => {
    setIsVideoLoaded(true)
  }

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    // Attempt to play video
    const playPromise = video.play()
    if (playPromise !== undefined) {
      playPromise.catch((error) => {
        console.log('Autoplay failed, using fallback:', error)
        setUseFallback(true)
      })
    }
  }, [])

  if (useFallback) {
    return (
      <div className={`fixed inset-0 ${className}`}>
        <Image
          src={fallbackImage}
          alt="Background"
          fill
          className="object-cover"
          priority
        />
      </div>
    )
  }

  return (
    <div className={`fixed inset-0 ${className}`}>
      <video
        ref={videoRef}
        muted
        autoPlay
        playsInline
        loop
        className={`w-full h-full object-cover transition-opacity duration-500 ${isVideoLoaded ? 'opacity-100' : 'opacity-0'}`}
        onTimeUpdate={handleTimeUpdate}
        onError={handleError}
        onLoadedData={handleLoadedData}
      >
        <source src={videoSrc} type="video/mp4" />
      </video>
      {/* Show fallback image while video loads */}
      {!isVideoLoaded && (
        <Image
          src={fallbackImage}
          alt="Background"
          fill
          className="object-cover absolute inset-0"
          priority
        />
      )}
    </div>
  )
}
