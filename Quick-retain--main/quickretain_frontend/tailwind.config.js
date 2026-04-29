/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          light: '#A78BFA', // Lavender
          dark: '#7C3AED',  // Purple
        },
        accent: {
          green: '#22C55E', // Mint Green
          red: '#F87171',   // Soft Coral Red
        },
        surface: {
          DEFAULT: '#FFFFFF',
          bg: '#F8FAFF', // Light pastel background
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        heading: ['Poppins', 'sans-serif'],
      },
      boxShadow: {
        'soft': '0 4px 20px rgba(124, 58, 237, 0.08)',
        'soft-hover': '0 12px 32px rgba(124, 58, 237, 0.15)',
      }
    },
  },
  plugins: [],
}
