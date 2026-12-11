/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        charcoal: '#151515',
        obsidian: '#0B0B0B',
        flame: {
          DEFAULT: '#E87532',
          hover: '#F28646',
          dark: '#C95C1F',
          soft: 'rgba(232, 117, 50, 0.14)',
        },
        cream: '#F5F0E8',
        muted: '#A5A5A5',
        surface: {
          1: '#1A1A1A',
          2: '#202020',
          3: '#2A2A2A',
        },
      },
      fontFamily: {
        display: ['"Barlow Condensed"', '"Oswald"', 'system-ui', 'sans-serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        card: '0 14px 38px -12px rgba(0, 0, 0, 0.65)',
        glow: '0 0 40px -10px rgba(232, 117, 50, 0.4)',
        admin: '0 4px 20px -4px rgba(0, 0, 0, 0.25)',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(18px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        pop: {
          '0%': { transform: 'scale(0.92)' },
          '60%': { transform: 'scale(1.06)' },
          '100%': { transform: 'scale(1)' },
        },
      },
      animation: {
        'fade-up': 'fadeUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'fade-in': 'fadeIn 0.35s ease-out forwards',
        pop: 'pop 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
      },
    },
  },
  plugins: [],
};
