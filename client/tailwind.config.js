/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        serif: ['Playfair Display', 'Georgia', 'serif'],
      },
      colors: {
        // Настроишь под палитру Milan позже
        brand: {
          50: '#f8f7f4',
          100: '#ede9e0',
          200: '#d6cdb8',
          300: '#baaa8e',
          400: '#a08b6c',
          500: '#8b7355',
          600: '#7a6249',
          700: '#65503d',
          800: '#544336',
          900: '#46382f',
        },
      },
    },
  },
  plugins: [],
}
