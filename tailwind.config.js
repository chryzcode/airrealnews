/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        arn: {
          gold: '#c28b24',
          goldLight: '#e5a93c',
          goldDark: '#936615',
          navy: '#0c1322',
          navyLight: '#162238',
          navyDark: '#070b14',
          charcoal: '#1a1e24',
          red: '#c02626',
          redDark: '#991b1b',
          sand: '#f8f6f0',
          sandDark: '#eeebd9',
        },
        // Washington Post-inspired editorial palette
        wapo: {
          blue: '#1f6feb',
          blueDark: '#1557b0',
          blueLight: '#7ab4ff',
          ink: '#111111',
          gray: '#6b6b6b',
          rule: '#e2e2e2',
          cream: '#f9f8f6',
          night: '#111111',
          nightSurface: '#181818',
          nightRule: '#303030',
        }
      },
      fontFamily: {
        serif: ['"Merriweather"', '"Georgia"', 'serif'],
        sans: ['"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
        headline: ['"Playfair Display"', '"Merriweather"', 'Georgia', 'serif'],
        masthead: ['"UnifrakturCook"', '"Old English Text MT"', 'serif'],
      }
    },
  },
  plugins: [],
}
