import { useRef, useState } from "react";
import usePartidaStore from "../../store/partida";
import TEMAS, { temasDeMezcla } from "../../temas";
import Boton from "../ui/Boton";
import Pantalla from "../ui/Pantalla";
import MezclarTemas from "./MezclarTemas";

const POR_PAGINA = 4;
const PAGINAS = Array.from({ length: Math.ceil(TEMAS.length / POR_PAGINA) }, (_, i) =>
  TEMAS.slice(i * POR_PAGINA, (i + 1) * POR_PAGINA)
);

const Flecha = ({ sentido, ...props }) => (
  <Boton className="w-12 !px-0" {...props}>
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="h-6 w-6">
      <path d={sentido === "atras" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} />
    </svg>
  </Boton>
);

/* onElegir recibe el id del tema, o el de una mezcla de varios, y empieza la partida.
   En el móvil los temas van en páginas que se pasan con el dedo; en pantallas grandes se ven todos. */
const ElegirTema = ({ onElegir, onVolver }) => {
  const tira = useRef(null);
  const [pagina, setPagina] = useState(0);
  const [mezclando, setMezclando] = useState(false);
  // Si se acaba de jugar a una mezcla, sus temas salen ya marcados.
  const [mezcla, setMezcla] = useState(() => temasDeMezcla(usePartidaStore.getState().tema));

  const alDesplazar = ({ currentTarget: t }) => {
    if (t.clientWidth) setPagina(Math.round(t.scrollLeft / t.clientWidth));
  };

  const irA = (n) => {
    const suave = !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    tira.current.scrollTo?.({ left: n * tira.current.clientWidth, behavior: suave ? "smooth" : "auto" });
  };

  if (mezclando) {
    return (
      <MezclarTemas
        elegidos={mezcla}
        onCambiar={setMezcla}
        onJugar={onElegir}
        onVolver={() => {
          setPagina(0);
          setMezclando(false);
        }}
      />
    );
  }

  return (
    <Pantalla titulo="¿A qué jugamos?" amplia>
      <div
        ref={tira}
        onScroll={alDesplazar}
        className="sin-barra flex w-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain md:flex-wrap md:overflow-visible apaisado:flex-nowrap apaisado:overflow-x-auto"
      >
        {PAGINAS.map((temas, i) => (
          <ul
            key={temas[0].id}
            aria-label={`Temas, página ${i + 1} de ${PAGINAS.length}`}
            className="grid w-full shrink-0 snap-center snap-always auto-rows-fr grid-cols-2 gap-3 p-1.5 bajo:gap-2 md:grid-cols-4 md:gap-4 md:p-2 apaisado:grid-cols-4 apaisado:gap-3 apaisado:p-1.5"
          >
            {temas.map((tema) => (
              <li key={tema.id}>
                <button
                  type="button"
                  onClick={() => onElegir(tema.id)}
                  className="flex h-full w-full flex-col rounded-2xl border-2 border-b-4 border-amber-700 bg-amber-400 p-1.5 text-center text-amber-950 shadow-md shadow-black/40 transition hover:-translate-y-0.5 hover:bg-amber-300 active:translate-y-0.5"
                >
                  <img
                    src={`${import.meta.env.BASE_URL}${tema.portada}`}
                    alt=""
                    width="400"
                    height="400"
                    className="h-auto w-full rounded-xl border-2 border-amber-950"
                  />
                  <span className="flex w-full grow flex-col items-center justify-center py-1">
                    <span className="block font-lilita text-lg leading-tight bajo:text-base bajo:leading-none apaisado:text-base apaisado:leading-none alto:text-xl">{tema.nombre}</span>{" "}
                    <span className="mt-0.5 block text-xs leading-tight bajo:hidden apaisado:hidden alto:text-sm alto:leading-tight">{tema.descripcion}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ))}
      </div>
      <div className="flex w-full flex-wrap items-center justify-between gap-3 px-1.5 bajo:gap-1.5 md:justify-center apaisado:flex-nowrap apaisado:justify-between">
        <Boton onClick={() => setMezclando(true)} aria-label="Mezclar varios temas" className="w-full bajo:order-1 bajo:w-auto bajo:!px-3 md:order-1 md:w-auto apaisado:order-1 apaisado:w-auto">
          <span>Mezclar<span className="bajo:hidden"> varios temas</span></span>
        </Boton>
        <Boton variante="secundario" onClick={onVolver} className="bajo:!px-3">Atrás</Boton>
        {PAGINAS.length > 1 && (
          <div className="flex items-center gap-3 bajo:order-2 bajo:gap-1.5 md:hidden apaisado:order-2 apaisado:flex">
            <Flecha sentido="atras" aria-label="Temas anteriores" disabled={pagina === 0} onClick={() => irA(pagina - 1)} />
            <span role="img" aria-label={`Página ${pagina + 1} de ${PAGINAS.length}`} className="flex gap-2">
              {PAGINAS.map((temas, i) => (
                <span key={temas[0].id} className={`h-3 rounded-full transition-all ${i === pagina ? "w-7 bg-amber-400" : "w-3 bg-amber-100/50"}`} />
              ))}
            </span>
            <Flecha sentido="siguiente" aria-label="Más temas" disabled={pagina === PAGINAS.length - 1} onClick={() => irA(pagina + 1)} />
          </div>
        )}
      </div>
    </Pantalla>
  );
};

export default ElegirTema;
