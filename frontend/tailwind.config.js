/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'npb-blue': '#1976D2',
        'npb-orange': '#FFA726',
      }
    },
  },
  plugins: [],
}
