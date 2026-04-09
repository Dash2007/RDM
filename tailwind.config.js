/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        slateBlue: '#4f46e5',
      },
      boxShadow: {
        glow: '0 20px 45px -25px rgba(79, 70, 229, 0.45)',
      },
    },
  },
  plugins: [],
};
