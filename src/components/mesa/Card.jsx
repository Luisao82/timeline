import { forwardRef, useState } from "react";
import Icono from "../ui/Iconos";

const base = "relative flex flex-col items-center overflow-hidden rounded-xl border-2 border-yellow-800 bg-amber-200 bg-card bg-cover text-center text-stone-950 shadow-md shadow-black/50";

/*
Ilustración de la carta. Sin img, o si el archivo no carga, muestra reserva.
object-fill no la deforma: el SVG se ajusta entero al hueco y su fondo sigue por los lados.
No recibe el puntero: el arrastre lo gestiona la carta.
*/
const Ilustracion = ({ img, className = "", reserva = null }) => {
  const [fallida, setFallida] = useState(null);
  if (!img || fallida === img) {
    return reserva;
  }
  return (
    <img
      src={`${import.meta.env.BASE_URL}${img}`}
      alt=""
      draggable={false}
      decoding="async"
      onError={() => setFallida(img)}
      className={`pointer-events-none select-none object-fill ${className}`}
    />
  );
};

// En apaisado la ilustración va a la derecha del texto, y solo cabe si este no es muy largo.
const cabeAlLado = ({ img, title, description }) => Boolean(img) && title.length + description.length <= 80;

// Carta de la línea de tiempo: año, título y descripción, con la ilustración en el espacio que sobre.
export const CartaMesa = ({ carta, nueva }) => {
  const alLado = cabeAlLado(carta);
  const margen = alLado ? "apaisado:pr-[4.25rem]" : "";
  return (
    <div
      data-id={carta.id}
      className={`${base} h-44 w-32 shrink-0 p-1.5 bajo:h-[10.25rem] bajo:w-40 holgado:h-56 holgado:w-40 holgado:p-2 apaisado:h-[8.25rem] raso:h-[6.75rem] raso:w-56 raso:p-1 apaisado:w-52 alto:h-56 alto:w-44 alto:p-2 ${nueva ? "animate-aparecer ring-4 ring-amber-300" : ""}`}
    >
      <p className="w-full rounded-md bg-amber-900 px-1 font-lilita text-base leading-snug text-amber-50 holgado:text-lg alto:text-xl raso:text-sm raso:leading-tight">{carta.yearShow}</p>
      <h3 className={`mt-1 text-[0.8125rem] font-bold leading-[1.15] holgado:text-[0.9375rem] alto:mt-2 alto:text-base alto:leading-tight ${margen}`}>{carta.title}</h3>
      <p className={`mt-1 text-xs leading-[1.15] holgado:text-[0.8125rem] alto:mt-2 alto:text-sm alto:leading-snug ${margen}`}>{carta.description}</p>
      {/* Si no queda el alto mínimo, la ilustración salta a una segunda columna, que no se ve. */}
      <div className={`flex min-h-0 w-full flex-1 flex-col flex-wrap content-start overflow-hidden ${alLado ? "apaisado:absolute apaisado:bottom-1.5 apaisado:right-1.5 apaisado:top-[1.875rem] apaisado:w-16 raso:bottom-1 raso:top-[1.375rem]" : "apaisado:hidden"}`}>
        <span className="h-px w-full" />
        <Ilustracion img={carta.img} className="mt-1.5 min-h-[2.2rem] w-full flex-1 basis-0 rounded-md" />
      </div>
    </div>
  );
};

const medidasTitulo = {
  mano: "h-36 w-28 p-1.5 bajo:h-[6.5rem] holgado:h-40 holgado:w-32 apaisado:h-[5.5rem] apaisado:w-36 alto:h-40 alto:w-36 alto:p-2",
  centro: "h-44 w-36 p-2",
};

// tipo: solo en las partidas mezcladas (ver src/temas).
const Contenido = ({ carta: { title, img, tipo } }) => (
  <>
    <span className="text-[0.8125rem] font-bold leading-[1.15] alto:text-base alto:leading-tight">{title}</span>{" "}
    <span className="relative mt-1.5 flex min-h-0 w-full flex-1 items-center justify-center overflow-hidden rounded-md bg-amber-900 text-amber-300">
      <Ilustracion
        img={img}
        className="h-full w-full"
        reserva={<Icono nombre="reloj" className="h-8 max-h-full w-8 bajo:h-6 bajo:w-6 apaisado:h-5 apaisado:w-5 alto:h-12 alto:w-12" />}
      />
      {tipo && <span className="absolute inset-x-0 top-0 bg-amber-950/90 px-1 text-[0.6875rem] font-semibold leading-[1.4] text-amber-100 alto:text-xs">{tipo}</span>}
    </span>
  </>
);

// Carta de la que solo se ve el título: la del mazo o la seleccionada.
export const CartaTitulo = ({ carta }) => (
  <div className={`${base} ${medidasTitulo.centro}`}>
    <Contenido carta={carta} />
  </div>
);

// Carta de la mano: se arrastra hasta la línea de tiempo. Con teclado se marca y se desmarca.
export const CartaMano = ({ carta, seleccionada, enAire, onPointerDown, onClick }) => (
  <button
    type="button"
    aria-pressed={seleccionada}
    onPointerDown={onPointerDown}
    onClick={onClick}
    className={`carta-mano ${base} ${medidasTitulo.mano} mx-1 shrink-0 ${enAire
      ? "opacity-30"
      : `transition ${seleccionada ? "-translate-y-1.5 ring-4 ring-amber-300 apaisado:-translate-y-0.5" : "hover:-translate-y-1"}`}`}
  >
    <Contenido carta={carta} />
    {seleccionada && !enAire && (
      <span className="absolute bottom-1 right-1 flex h-6 w-6 items-center justify-center rounded-full bg-amber-300 text-amber-950">
        <Icono nombre="bien" className="h-4 w-4" />
      </span>
    )}
  </button>
);

// Copia de la carta que sigue al puntero. caja es el sitio que ocupa en la mano.
export const CartaFlotante = forwardRef(({ carta, caja }, ref) => (
  <div ref={ref} aria-hidden="true" data-flotante className="pointer-events-none fixed z-50" style={{ left: caja.left, top: caja.top }}>
    <div className={`${base} p-1.5 ring-4 ring-amber-300 alto:p-2`} style={{ width: caja.width, height: caja.height }}>
      <Contenido carta={carta} />
    </div>
  </div>
));
