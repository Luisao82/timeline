// Fondo común de las ilustraciones de las cartas (public/cartas/<id>.svg).
// Uso: node scripts/fondo-carta.mjs <id>   -> escribe las líneas del fondo, listas para pegar en el SVG.
// El fondo sigue más allá del viewBox (0 0 400 400) a propósito: con object-fill, los rayos llenan
// también los huecos que no son cuadrados, y el objeto sale entero y sin deformarse.
// La variante depende solo del id, nunca de la época de la carta.
import { pathToFileURL } from "node:url";

const VARIANTES = [
  { nombre: "verde", base: "#1f5f5b", rayos: "#7fb5a5" },
  { nombre: "teja", base: "#b5402a", rayos: "#d97706" },
  { nombre: "ambar", base: "#d97706", rayos: "#fcd34d" },
];
const CREMA = "#fdf0cf";
const RAYOS = 12;
const LARGO = 1600; // pasa de las esquinas del rectángulo de base (1414 desde el centro)

const punto = (grados) => {
  const a = (grados * Math.PI) / 180;
  return `${Math.round(200 + LARGO * Math.sin(a))} ${Math.round(200 - LARGO * Math.cos(a))}`;
};

// Un rayo centrado arriba y el resto repartidos por igual.
const rayos = Array.from({ length: RAYOS }, (_, i) => {
  const centro = (i * 360) / RAYOS;
  const medio = 90 / RAYOS;
  return `M200 200L${punto(centro - medio)}L${punto(centro + medio)}Z`;
}).join("");

export const fondo = (id) => {
  const { base, rayos: color } = VARIANTES[id % 3];
  return [
    `<path fill="${base}" d="M-800-800H1200V1200H-800Z"/>`,
    `<path fill="${color}" d="${rayos}"/>`,
    `<circle cx="200" cy="200" r="150" fill="${CREMA}"/>`,
  ].join("\n");
};

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const id = Number(process.argv[2]);
  if (!Number.isInteger(id) || id < 0) {
    console.error("Uso: node scripts/fondo-carta.mjs <id>");
    process.exit(1);
  }
  console.log(fondo(id));
}
