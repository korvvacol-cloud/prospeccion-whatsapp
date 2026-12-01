/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/features/**/*.{js,ts,jsx,tsx,mdx}',
    './src/shared/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // DentaFlow (demo para clínicas dentales, /sistema)
        dent: {
          navy: '#0b2545',
          navy9: '#061a33',
          navy7: '#13406f',
          blue: '#1f6fd6',
          bg: '#f4f8fd',
          bg2: '#e9f2fc',
          line: '#d7e5f5',
          ink: '#0d1b2e',
          muted: '#5a6b84',
          accent: '#38bdf8',
          accent7: '#0ea5e9',
          coral: '#f0616d',
        },
        // Fondos negros
        background: {
          DEFAULT: '#0a0a0a',
          elevated: '#141414',
          card: '#1a1a1a',
        },
        // Colores vivos con alto contraste
        vivid: {
          cyan: '#00D9FF',
          magenta: '#FF006E',
          green: '#00FF88',
          yellow: '#FFD60A',
          purple: '#A855F7',
          blue: '#3B82F6',
        },
        // Texto con contraste óptimo
        text: {
          primary: '#FFFFFF',
          secondary: '#A3A3A3',
          tertiary: '#737373',
        },
        // Bordes
        border: {
          primary: '#2a2a2a',
          secondary: '#404040',
          accent: '#00D9FF',
        },
      },
      keyframes: {
        'fade-up': { '0%': { opacity: '0', transform: 'translateY(8px)' }, '100%': { opacity: '1', transform: 'none' } },
        shimmer: { '0%': { backgroundPosition: '-200% 0' }, '100%': { backgroundPosition: '200% 0' } },
        float: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-6px)' } },
      },
      animation: {
        'fade-up': 'fade-up .45s cubic-bezier(.2,.8,.2,1) both',
        shimmer: 'shimmer 2.2s linear infinite',
        float: 'float 4s ease-in-out infinite',
      },
      fontFamily: {
        display: ['var(--font-manrope)', 'Inter', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'gradient-vivid': 'linear-gradient(135deg, #00D9FF 0%, #FF006E 100%)',
        'gradient-purple': 'linear-gradient(135deg, #A855F7 0%, #3B82F6 100%)',
        'gradient-green': 'linear-gradient(135deg, #00FF88 0%, #00D9FF 100%)',
      },
    },
  },
  plugins: [],
}
