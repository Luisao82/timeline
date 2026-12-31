import { useCallback, useEffect, useRef, useState } from "react";
import Icono from "./Iconos";

const sinMovimiento = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

/*
Fila con scroll horizontal propio. Se centra si cabe y, si no, empieza por la izquierda para que
todo sea alcanzable. Avisa con un degradado de que hay más y, en pantallas medianas, con flechas.
idVisible: al cambiar, lleva a la vista el elemento con ese data-id.
*/
const FilaDesplazable = ({ titulo, nombre, idVisible = null, claveInicio, className = "", children }) => {
  const fila = useRef(null);
  const [hay, setHay] = useState({ antes: false, despues: false });

  const medir = useCallback(() => {
    const el = fila.current;
    const antes = el.scrollLeft > 4;
    const despues = el.scrollLeft + el.clientWidth < el.scrollWidth - 4;
    setHay((h) => (h.antes === antes && h.despues === despues ? h : { antes, despues }));
  }, []);

  const mover = (left) =>
    fila.current.scrollTo?.({ left, behavior: sinMovimiento() ? "auto" : "smooth" });

  // El contenido puede cambiar en cualquier render.
  useEffect(medir);

  useEffect(() => {
    window.addEventListener("resize", medir);
    return () => window.removeEventListener("resize", medir);
  }, [medir]);

  useEffect(() => {
    fila.current.scrollLeft = 0;
  }, [claveInicio]);

  useEffect(() => {
    if (idVisible === null) {
      return;
    }
    const el = fila.current.querySelector(`[data-id="${idVisible}"]`);
    if (el) {
      mover(el.offsetLeft - (fila.current.clientWidth - el.offsetWidth) / 2);
    }
  }, [idVisible]);

  const flecha = "hidden h-11 w-11 items-center justify-center rounded-xl border-2 border-amber-600 bg-amber-950 text-amber-200 hover:bg-amber-900 disabled:opacity-40 md:flex apaisado:hidden";

  return (
    <section aria-label={nombre} className={`flex min-w-0 flex-col ${className}`}>
      <div className="flex items-center gap-2 rounded-t-[0.875rem] border-b-2 border-amber-600/50 bg-black/35 px-3 py-1 bajo:py-0.5 apaisado:sr-only">
        <h2 className="min-w-0 flex-1 truncate font-lilita text-base text-amber-300 bajo:text-sm alto:text-2xl">{titulo}</h2>
        {(hay.antes || hay.despues) && (
          <>
            <button type="button" className={flecha} disabled={!hay.antes} aria-label={`${nombre}: ver anteriores`} onClick={() => mover(fila.current.scrollLeft - fila.current.clientWidth * 0.8)}>
              <Icono nombre="izquierda" />
            </button>
            <button type="button" className={flecha} disabled={!hay.despues} aria-label={`${nombre}: ver siguientes`} onClick={() => mover(fila.current.scrollLeft + fila.current.clientWidth * 0.8)}>
              <Icono nombre="derecha" />
            </button>
          </>
        )}
      </div>
      <div className="relative flex min-h-0 flex-1 items-center">
        <div ref={fila} onScroll={medir} data-fila data-desborda={hay.antes || hay.despues || undefined} className="fila relative w-full overflow-x-auto overscroll-x-contain">
          <div className="mx-auto flex w-max items-stretch px-2 pb-2 pt-3 bajo:pb-1.5 bajo:pt-2.5 apaisado:pb-1.5 apaisado:pt-2 raso:pb-1 raso:pt-1.5">{children}</div>
        </div>
        {hay.antes && <div className="pointer-events-none absolute inset-y-0 left-0 w-5 rounded-bl-[0.875rem] apaisado:rounded-tl-[0.875rem] bg-gradient-to-r from-black/70 to-transparent" />}
        {hay.despues && <div className="pointer-events-none absolute inset-y-0 right-0 w-5 rounded-br-[0.875rem] apaisado:rounded-tr-[0.875rem] bg-gradient-to-l from-black/70 to-transparent" />}
      </div>
    </section>
  );
};

export default FilaDesplazable;
