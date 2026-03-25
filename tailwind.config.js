/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          50: '#fff8e7',
          100: '#fce9bc',
          200: '#f6d57c',
          300: '#efbf4b',
          400: '#e9a91d',
          500: '#d38f07',
          600: '#ad7304',
          700: '#845503',
          800: '#5d3b02',
          900: '#3f2801',
        },
        field: {
          50: '#eefbf4',
          100: '#d5f6e1',
          200: '#aeecc7',
          300: '#79d6a4',
          400: '#3dbb7c',
          500: '#1f9460',
          600: '#18764d',
          700: '#11583a',
          800: '#0c3d29',
          900: '#06261a',
        },
        night: {
          900: '#0a1320',
          950: '#04070d',
        },
      },
    },
  },
  plugins: [],
}
