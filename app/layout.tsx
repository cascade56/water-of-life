import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Water of Life',
  description: 'Arcane Technologies - Water of Life',
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        {/* Desktop warning */}
        <div className="desktop-warning hidden fixed inset-0 bg-dark-bg z-[9999] flex-col items-center justify-center p-8 text-center">
          <div className="max-w-md">
            <h1 className="text-3xl font-cinzel text-gold mb-4">Mobile Only</h1>
            <p className="text-xl text-blue-glow">
              This website is only accessible via mobile devices.
            </p>
            <p className="mt-4 text-gray-400">
              Please visit on your smartphone or tablet.
            </p>
          </div>
        </div>

        {/* Landscape warning */}
        <div className="landscape-warning hidden fixed inset-0 bg-dark-bg z-[9998] flex-col items-center justify-center p-8 text-center">
          <div className="max-w-md">
            <h1 className="text-2xl font-cinzel text-gold mb-4">Portrait Mode Required</h1>
            <p className="text-lg text-blue-glow">
              Turn your phone to portrait mode
            </p>
            <p className="mt-4 text-gray-400">
              Website unavailable in landscape mode
            </p>
          </div>
        </div>

        {/* Main content - only shown on mobile portrait */}
        <div className="mobile-content portrait-content">
          {children}
        </div>
      </body>
    </html>
  )
}
