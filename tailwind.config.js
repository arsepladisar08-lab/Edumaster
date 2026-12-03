/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-sans)'],
        display: ['var(--font-display)'],
        script: ['var(--font-script)'],
        mono: ['var(--font-mono)']
      }
    }
  },
  plugins: []
};
