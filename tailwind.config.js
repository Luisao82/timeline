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
        // Móvil en horizontal con tan poca altura que la mesa no cabe a su tamaño normal.
        // También cumple apaisado: va el último para mandar sobre él.
        raso: { raw: '(orientation: landscape) and (max-height: 389px)' },
      },
      backgroundImage: {
        'card': "url('./assets/card-mesa.jpg')",
      },
      keyframes: {
        aparecer: {
          from: { opacity: '0', transform: 'scale(0.94)' },
          to: { opacity: '1', transform: 'none' },
        },
        aviso: {
          from: { opacity: '0', transform: 'scale(0.6)' },
          '60%': { opacity: '1', transform: 'scale(1.06)' },
          to: { opacity: '1', transform: 'none' },
        },
        // Cada pieza lleva su destino en --x, --y y --giro (ver Confeti)
        confeti: {
          from: { opacity: '1', transform: 'translate(0, 0) scale(0.4)', animationTimingFunction: 'cubic-bezier(0.1, 0.8, 0.3, 1)' },
          '30%': { opacity: '1', transform: 'translate(var(--x), var(--y)) rotate(calc(var(--giro) / 2))', animationTimingFunction: 'ease-in' },
          '80%': { opacity: '1' },
          to: { opacity: '0', transform: 'translate(var(--x), calc(var(--y) + 80vh)) rotate(var(--giro))' },
        },
      },
      animation: {
        aparecer: 'aparecer 200ms ease-out',
        aviso: 'aviso 320ms ease-out',
        confeti: 'confeti 2.6s both',
      },
    },
  },
  plugins: [],
}
