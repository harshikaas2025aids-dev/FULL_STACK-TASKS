/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#203E63',
          dark: '#182F4C',
          light: '#315B88',
        },
        surface: '#F4F6FA',
        ink: '#243447',
        success: '#27865F',
        warning: '#B98227',
        danger: '#A83232',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 3px rgba(32, 62, 99, 0.08), 0 1px 2px rgba(32, 62, 99, 0.04)',
        elevated: '0 8px 24px rgba(32, 62, 99, 0.10)',
      },
    },
  },
  plugins: [],
};
