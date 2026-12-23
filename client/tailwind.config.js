/** @type {import('tailwindcss').Config} */
export default {
  // Отключает залипание :hover на сенсорных экранах (mobile-native)
  future: {
    hoverOnlyWhenSupported: true,
  },
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Raleway', 'Inter', 'system-ui', 'sans-serif'],
        serif: ['"Source Serif 4"', '"Source Serif Pro"', 'Georgia', 'serif'],
      },
      colors: {
        canvas: '#0D0D0D',
        surface: '#0D0D0D',
        overlay: '#0D0D0D',
        paper: '#F4F4F2',
        ink: '#0D0D0D',
        muted: '#9A9AA0',
        accent: '#E5484D',
        hairline: 'rgba(255, 255, 255, 0.14)',
      },
      letterSpacing: {
        hud: '0.18em',
        series: '0.26em',
      },
    },
  },
  plugins: [],
}
