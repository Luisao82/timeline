import { useState } from "react";

const COLORES = ["#fcd34d", "#d97706", "#b5402a", "#7fb5a5", "#fdf0cf", "#1f5f5b"];
const entre = (min, max) => min + Math.random() * (max - min);

const crearPiezas = (n) => Array.from({ length: n }, (_, i) => ({
  width: entre(7, 13),
  height: entre(8, 18),
  borderRadius: i % 4 === 0 ? "50%" : "2px",
  backgroundColor: COLORES[i % COLORES.length],
  animationDuration: `${entre(2.2, 3)}s`,
  animationDelay: `${entre(0, 0.15)}s`,
  "--x": `${entre(-48, 48)}vw`,
  "--y": `${entre(-45, 12)}vh`,
  "--giro": `${entre(-900, 900)}deg`,
}));

/* Explosión de confeti desde el centro de la pantalla. Adorno: no sale si se pide menos movimiento. */
const Confeti = ({ piezas = 80 }) => {
  const [estilos] = useState(() => crearPiezas(piezas));
  return (
    <div aria-hidden="true" data-confeti className="pointer-events-none absolute inset-0 overflow-hidden motion-reduce:hidden">
      {estilos.map((estilo, i) => (
        <span key={i} style={estilo} className="absolute left-1/2 top-1/2 animate-confeti opacity-0" />
      ))}
    </div>
  );
};

export default Confeti;
