export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        teal: { 950: '#082f2b', 900: '#0b3f39', 800: '#0f4f47', 700: '#12645a', 600: '#167a6d', 500: '#1f9584' },
        saffron: { 50: '#fff7ed', 100: '#ffedd5', 200: '#fed7aa', 400: '#fb923c', 500: '#f97316', 600: '#ea580c', 700: '#c2410c' },
        cream: '#fdf6ee'
      },
      fontFamily: { sans: ['"Plus Jakarta Sans"', 'Inter', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'sans-serif'] },
      boxShadow: { glass: '0 10px 40px -12px rgba(120,60,10,.18), inset 0 1px 0 rgba(255,255,255,.8)', soft: '0 6px 24px -10px rgba(15,79,71,.25)' }
    }
  }
}
