import inventos from "../assets/cartas.json";
import cine from "../assets/cine.json";
import videojuegos from "../assets/videojuegos.json";

/*
Temas del juego. Para añadir uno: crea su JSON en src/assets con el mismo formato, con ids que no
use ningún otro tema (los inventos llegan al 71, el cine va del 101 al 157 y los videojuegos del 201 al 300), y añade aquí su ficha.
Con 4 jugadores y 8 cartas se reparten 33: hacen falta bastantes más para poder robar.
  fecha: qué significa el año de las cartas.
  regla: aclaración sobre ese año, si hace falta.
  acierto: frase al colocar bien una carta (el año llega ya escrito, por ejemplo "3500 a.C.").
*/
const TEMAS = [
  {
    id: "inventos",
    nombre: "Inventos y descubrimientos",
    descripcion: "De la rueda al teléfono móvil.",
    fecha: "Año del invento",
    regla: "",
    acierto: (titulo, anio) => `«${titulo}» es de ${anio}`,
    portada: "cartas/21.svg",
    cartas: inventos.cartas,
  },
  {
    id: "cine",
    nombre: "Cine",
    descripcion: "Películas y su año de estreno original.",
    fecha: "Año de estreno original",
    regla: "Cuenta el primer estreno de la película en cualquier país. A España pudo llegar más tarde.",
    acierto: (titulo, anio) => `«${titulo}» se estrenó en ${anio}`,
    portada: "cartas/137.svg",
    cartas: cine.cartas,
  },
  {
    id: "videojuegos",
    nombre: "Videojuegos",
    descripcion: "De las recreativas y el Spectrum a hoy.",
    fecha: "Año del primer lanzamiento",
    regla: "Cuenta la primera versión que salió, en cualquier país y máquina. A otras consolas u ordenadores, o a España, pudo llegar más tarde.",
    acierto: (titulo, anio) => `«${titulo}» salió en ${anio}`,
    portada: "cartas/204.svg",
    cartas: videojuegos.cartas,
  },
];

export const TEMA_INICIAL = TEMAS[0].id;

// Ficha del tema, o la del inicial si no existe.
export const buscarTema = (id) => TEMAS.find((tema) => tema.id === id) ?? TEMAS[0];

export default TEMAS;
