/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        body: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        ink: '#0a0a0a',
        paper: '#ffffff',
        bone: '#f7f5f0',
        sand: '#e8e4da',
        slate: '#6b6860',
        gold: '#c5a058',
        'gold-dark': '#a8843e',
      },
      borderRadius: {
        none: '0',
        sm: '2px',
      },
      boxShadow: {
        soft: '0 10px 30px -10px rgba(10, 10, 10, 0.10)',
      },
    },
  },
  plugins: [],
};
