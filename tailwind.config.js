/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#FAF8F5',
        surface: '#FFFFFF',
        alabaster: '#F3EFE9',
        ink: '#121212',
        muted: '#57534E',
        border: '#E5E0D8',
        orange: {
          50: '#FFF4EE',
          100: '#FFE5D6',
          200: '#FFC7AA',
          300: '#FFA074',
          400: '#FF763C',
          500: '#FF5A1F',
          600: '#E0440C',
          700: '#B93108',
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        serif: ['"Instrument Serif"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        editorial: '0 24px 64px -20px rgba(18, 18, 18, 0.12)',
        ember: '0 20px 50px -12px rgba(255, 90, 31, 0.28)',
      },
    },
  },
  plugins: [],
};
