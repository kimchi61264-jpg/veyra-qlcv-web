/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          blue: '#1E40AF',
          green: '#15803D',
          red: '#DC2626',
          surface: '#F8FAFC'
        }
      }
    }
  },
  plugins: []
};
