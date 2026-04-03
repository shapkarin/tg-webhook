/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#0d1117',
        surface: '#161b22',
        surface2: '#21262d',
        border: '#30363d',
        text: '#e6edf3',
        muted: '#8b949e',
        primary: '#58a6ff',
        'primary-focus': '#1f6feb',
        green: '#1a5f2a',
        'green-bright': '#238636',
        red: '#f85149',
        yellow: '#f0ad4e'
      }
    },
  },
  plugins: [],
}
