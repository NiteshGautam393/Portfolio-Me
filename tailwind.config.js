/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // HalfPast11 design tokens
        ink:     '#16160F',  // page background, dark surfaces (almost-black, olive tint)
        bone:    '#ECE6D8',  // primary text, light surfaces (warm off-white)
        voltage: '#E4FF1A',  // THE accent — electric lime. Hover/active/CTA only.
        uv:      '#9B7DFF',  // secondary accent — violet, ambient glow only
        // supporting darks used in card gradients
        'ink-2': '#14140d',
        'ink-3': '#0c0c08',
        'ink-4': '#0b0b07',
      },
      fontFamily: {
        display: ['var(--font-display)', 'Anton', 'sans-serif'],
        body:    ['var(--font-body)', 'Archivo', 'system-ui', 'sans-serif'],
        mono:    ['var(--font-mono)', 'JetBrains Mono', 'monospace'],
        pixel:   ['var(--font-pixel)', 'JetBrains Mono', 'monospace'],
      },
      maxWidth: {
        prose: '65ch',
        container: '1400px',
        narrow: '860px',
      },
      transitionTimingFunction: {
        slide: 'cubic-bezier(.22,.61,.36,1)',
      },
      boxShadow: {
        card: '0 22px 44px rgba(0,0,0,0.45)',
        'card-hover': '0 28px 60px rgba(0,0,0,0.6), 0 0 0 1.5px rgba(228,255,26,0.4)',
        spot: '0 28px 56px rgba(0,0,0,0.5)',
        'spot-active': '0 36px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(228,255,26,0.35)',
      },
      animation: {
        'fade-in': 'fadeIn 0.6s ease-out forwards',
        blink: 'blink 1s step-end infinite',
      },
      keyframes: {
        fadeIn: {
          '0%':   { opacity: '0' },
          '100%': { opacity: '1' },
        },
        blink: {
          '0%, 100%': { opacity: '1' },
          '50%':      { opacity: '0' },
        },
      },
    },
  },
  plugins: [],
};
