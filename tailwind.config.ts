import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        gold: '#d4af37',
        'gold-dark': '#b8860b',
        'blue-glow': '#4a9eff',
        'blue-glow-light': '#60a5fa',
        parchment: '#f4e4bc',
        'parchment-dark': '#e8d5a3',
        'dark-bg': '#0a0f1a',
        'dark-bg-alt': '#0d1117',
        'ink': '#2c1810',
        orange: '#d4730c',
        purple: '#8b5cf6',
        green: '#22c55e',
        silver: '#a8a8a8',
        blue: '#3b82f6',
      },
      fontFamily: {
        cinzel: ['Cinzel Decorative', 'serif'],
        crimson: ['Crimson Text', 'serif'],
        cormorant: ['Cormorant Garamond', 'serif'],
        medieval: ['MedievalSharp', 'serif'],
      },
    },
  },
  plugins: [],
}
export default config
