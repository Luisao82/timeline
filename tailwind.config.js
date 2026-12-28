/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    fontFamily: {
      lilita: ['"Lilita One"', '"Arial Rounded MT Bold"', '"Trebuchet MS"', 'system-ui', 'sans-serif'], // font-lilita
    },
    extend: {
      screens: {
        // Movil en horizontal: muy poca altura
        apaisado: { raw: '(orientation: landscape) and (max-height: 620px)' },
        // Movil en vertical con poca altura, o con las barras del navegador visibles
        bajo: { raw: '(orientation: portrait) and (max-height: 700px)' },
        // Movil en vertical con altura de sobra, y pantallas anchas de altura media (portatiles)
        holgado: { raw: '(orientation: portrait) and (min-height: 800px) and (max-width: 767px), (min-width: 768px) and (min-height: 760px) and (max-height: 879px)' },
        // Tablet y escritorio con altura para cartas grandes
        alto: { raw: '(min-width: 768px) and (min-height: 880px)' },
      },
      backgroundImage: {
        'card': "url('./assets/card-mesa.jpg')",
      },
      keyframes: {
        aparecer: {
          from: { opacity: '0', transform: 'scale(0.94)' },
          to: { opacity: '1', transform: 'none' },
        },
      },
      animation: {
        aparecer: 'aparecer 200ms ease-out',
      },
    },
  },
  plugins: [],
}
