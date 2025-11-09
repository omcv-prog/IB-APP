/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx,ts,tsx}',
    './components/**/*.{js,jsx,ts,tsx}',
    './lib/**/*.{js,jsx,ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#264653',
          light: '#2a9d8f',
          dark: '#1b2a33',
        },
        accent: {
          DEFAULT: '#e9c46a',
          light: '#f4a261',
          dark: '#e76f51',
        },
        surface: '#f7f7f7',
        ink: '#1f2933',
      },
      fontFamily: {
        display: ['System'],
        body: ['System'],
      },
      borderRadius: {
        '3xl': '1.5rem',
      },
      boxShadow: {
        card: '0 10px 30px rgba(15, 23, 42, 0.08)',
      },
    },
  },
  plugins: [],
};
