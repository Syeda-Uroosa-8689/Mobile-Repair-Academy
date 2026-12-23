/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: { 950: '#050d1a', 900: '#071426', 800: '#0b1d35', 700: '#102a4c', 600: '#163a66' },
        electric: { 300: '#7cc0ff', 400: '#4aa3ff', 500: '#2f8cff', 600: '#1673e6' },
        orange: { 400: '#ffa14d', 500: '#ff8a2b', 600: '#e56a0c' }
      },
      fontFamily: {
        display: ['Sora', 'system-ui', 'sans-serif'],
        sans: ['Manrope', 'system-ui', 'sans-serif']
      },
      boxShadow: {
        glow: '0 0 40px rgba(47, 140, 255, 0.25)',
        card: '0 20px 60px rgba(2, 10, 24, 0.45)'
      }
    }
  },
  plugins: []
};
