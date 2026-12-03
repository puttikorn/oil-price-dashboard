/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        aevo: {
          bg: '#f4f7fe',
          sidebar: '#1e293b',
          blue: '#2563eb',
          green: '#10b981',
          red: '#f43f5e',
          amber: '#f59e0b',
        }
      }
    },
  },
  plugins: [],
}
