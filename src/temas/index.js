import inventos from "../assets/cartas.json";
import cine from "../assets/cine.json";
import videojuegos from "../assets/videojuegos.json";
import batallas from "../assets/batallas.json";
import clasicos from "../assets/clasicos.json";
import cofradias from "../assets/cofradias.json";
import series from "../assets/series.json";
import juegos from "../assets/juegos.json";

/*
Temas del juego. Para añadir uno: crea su JSON en src/assets con el mismo formato, con ids que no
use ningún otro tema (los inventos llegan al 71, el cine va del 101 al 157 y del 901 al 1056 y los videojuegos del 201 al 400 y las batallas del 401 al 485 y los clásicos del 501 al 600, las cofradías del 601 al 645, las series del 701 al 800 y los juegos de mesa del 801 al 878), y añade aquí su ficha.
Con 4 jugadores y 8 cartas se reparten 33: hacen falta bastantes más para poder robar.
  tipo: qué es cada carta, en singular. Se ve en las partidas mezcladas; sin tipo, el tema no se puede mezclar.
  fecha: qué significa el año de las cartas.
  regla: aclaración sobre ese año, si hace falta.
  porOrden: true si year es el puesto en la historia y no un año; yearShow lleva entonces el año que se ve.
  acierto: frase al colocar bien una carta (el año llega ya escrito, por ejemplo "3500 a.C.").
*/
const TEMAS = [
  {
    id: "inventos",
    tipo: "Invento",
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
    tipo: "Película",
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
    tipo: "Videojuego",
    nombre: "Videojuegos",
    descripcion: "De las recreativas y el Spectrum a hoy.",
    fecha: "Año del primer lanzamiento",
    regla: "Cuenta la primera versión que salió, en cualquier país y máquina. A otras consolas u ordenadores, o a España, pudo llegar más tarde.",
    acierto: (titulo, anio) => `«${titulo}» salió en ${anio}`,
    portada: "cartas/204.svg",
    cartas: videojuegos.cartas,
  },
  {
    id: "batallas",
    nombre: "Batallas de Dragon Ball",
    descripcion: "Los combates de todas las sagas, en orden.",
    fecha: "Orden en la historia",
    regla: "Cuenta el momento de la historia, no el estreno: dos batallas del mismo año también tienen su orden. Las películas van donde las sitúan las guías, con fecha aproximada.",
    porOrden: true,
    acierto: (titulo, anio) => `«${titulo}» es del ${anio.toLowerCase()}`,
    portada: "cartas/406.svg",
    cartas: batallas.cartas,
  },
  {
    id: "clasicos",
    tipo: "Libro",
    nombre: "Monstruos y aventuras",
    descripcion: "Los grandes clásicos, de Don Quijote a Cthulhu.",
    fecha: "Año de publicación",
    regla: "Cuenta el año en que se publicó la obra. Si salió antes por capítulos, vale el del libro o el más conocido.",
    acierto: (titulo, anio) => `«${titulo}» se publicó en ${anio}`,
    portada: "cartas/547.svg",
    cartas: clasicos.cartas,
  },
  {
    id: "cofradias",
    tipo: "Cofradía",
    nombre: "Cofradías de Sevilla",
    descripcion: "Los nazarenos de cada hermandad, con sus colores.",
    fecha: "Año de fundación",
    regla: "Cuenta el año de fundación que da la propia hermandad, aunque después se refundara. Las que empezaron como grupo parroquial cuentan desde que son hermandad.",
    acierto: (titulo, anio) => `«${titulo}» se fundó en ${anio}`,
    portada: "cartas/617.svg",
    cartas: cofradias.cartas,
  },
  {
    id: "series",
    tipo: "Serie",
    nombre: "Series y dibujos",
    descripcion: "De Bonanza y Los Picapiedra a Miércoles.",
    fecha: "Año de estreno original",
    regla: "Cuenta el primer estreno en su país de origen. A España pudo llegar años más tarde.",
    acierto: (titulo, anio) => `«${titulo}» se estrenó en ${anio}`,
    portada: "cartas/701.svg",
    cartas: series.cartas,
  },
  {
    id: "juegos",
    tipo: "Juego de mesa",
    nombre: "Juegos de mesa",
    descripcion: "Del antiguo Egipto a los juegos de hoy.",
    fecha: "Año de la primera edición",
    regla: "Cuenta la primera edición en cualquier país: a España pudo llegar más tarde. En los antiguos vale el testimonio más antiguo que se conoce, con fecha aproximada.",
    acierto: (titulo, anio) => `«${titulo}» es de ${anio}`,
    portada: "cartas/849.svg",
    cartas: juegos.cartas,
  },
];

export const TEMA_INICIAL = TEMAS[0].id;

/*
Mezcla de varios temas en una partida. Su id lleva dentro los temas: "mezcla:cine,series".
Los temas porOrden quedan fuera: su year no es un año y no se puede comparar con los demás.
*/
const PREFIJO = "mezcla:";
export const MINIMO_MEZCLA = 2;
export const TEMAS_MEZCLABLES = TEMAS.filter((tema) => tema.tipo && !tema.porOrden);

export const idMezcla = (ids) => PREFIJO + ids.join(",");

// Ids de los temas de una mezcla, sin los que no valgan. Vacío si no es una mezcla.
export const temasDeMezcla = (id) => {
  if (!id?.startsWith(PREFIJO)) return [];
  const ids = id.slice(PREFIJO.length).split(",");
  return TEMAS_MEZCLABLES.map((tema) => tema.id).filter((t) => ids.includes(t));
};

// Cartas que pone cada tema en una mezcla: tantas como tenga el más pequeño, para que ninguno domine.
export const cartasPorTema = (ids) =>
  Math.min(...TEMAS_MEZCLABLES.filter((tema) => ids.includes(tema.id)).map((tema) => tema.cartas.length));

const crearMezcla = (ids) => {
  const temas = TEMAS_MEZCLABLES.filter((tema) => ids.includes(tema.id));
  const temaDeCarta = new Map(temas.flatMap((tema) => tema.cartas.map((carta) => [carta.id, tema])));
  return {
    id: idMezcla(ids),
    nombre: "Mezcla",
    fecha: "Año de cada carta",
    regla: `Qué año cuenta en cada una: ${temas.map((tema) => `${tema.nombre}, ${tema.fecha.toLowerCase()}`).join("; ")}.`,
    acierto: (titulo, anio, carta) => temaDeCarta.get(carta.id).acierto(titulo, anio),
    // Cada carta dice qué es: hay títulos que podrían ser de varios temas.
    // En cada partida salen porTema cartas de cada grupo, al azar (ver cartasDePartida en store/partida).
    grupos: temas.map((tema) => tema.cartas.map((carta) => ({ ...carta, tipo: tema.tipo }))),
    porTema: cartasPorTema(ids),
  };
};

let ultimaMezcla = null; // Se consulta en cada render: así no se rehace la lista de cartas.

// Ficha del tema o de la mezcla, o la del tema inicial si no existe.
export const buscarTema = (id) => {
  const ids = temasDeMezcla(id);
  if (ids.length >= MINIMO_MEZCLA) {
    if (ultimaMezcla?.id !== idMezcla(ids)) ultimaMezcla = crearMezcla(ids);
    return ultimaMezcla;
  }
  return TEMAS.find((tema) => tema.id === id) ?? TEMAS[0];
};

export default TEMAS;
