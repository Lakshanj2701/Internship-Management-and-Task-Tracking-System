/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Space Grotesk"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        ink: {
          DEFAULT: '#151312',
          50: '#f6f5f4',
          100: '#e7e4e1',
          200: '#cfc9c4',
          300: '#a9a09a',
          400: '#7d746d',
          500: '#5e564f',
          600: '#463f3a',
          700: '#332d29',
          800: '#221d1a',
          900: '#151312',
        },
        brand: {
          50: '#fff3ed',
          100: '#ffe4d5',
          200: '#ffc4aa',
          300: '#ff9c74',
          400: '#ff6f3c',
          500: '#fb4e18',
          600: '#ec350c',
          700: '#c4260c',
          800: '#9c2011',
          900: '#7e1e12',
        },
        cream: {
          50: '#fffdfa',
          100: '#fdf6ee',
          200: '#faebd9',
        },
      },
      boxShadow: {
        soft: '0 2px 8px 0 rgb(21 19 18 / 0.06), 0 1px 2px 0 rgb(21 19 18 / 0.04)',
        card: '0 8px 24px -8px rgb(21 19 18 / 0.12)',
      },
      borderRadius: {
        xl2: '1.25rem',
      },
    },
  },
  plugins: [],
}
