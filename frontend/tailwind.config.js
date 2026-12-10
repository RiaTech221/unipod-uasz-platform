/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Outfit"', '"Inter"', 'system-ui', 'sans-serif'],
      },
      colors: {
        unipod: {
          navy: '#0F2537',
          emerald: '#0D9468',
          teal: '#0F766E',
          orange: '#E06D1B',
          mint: '#ECFDF5',
        },
      },
    },
  },
  plugins: [],
};
