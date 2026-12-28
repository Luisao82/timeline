import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import Icono from "./Iconos";

const ENFOCABLES = 'button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])';

const formas = {
  // Hoja inferior en vertical y panel lateral en horizontal o en pantallas anchas.
  panel: {
    fondo: "items-end justify-end sm:items-stretch apaisado:items-stretch",
    caja: "max-h-[85%] w-full rounded-t-3xl border-t-4 sm:max-h-full sm:w-96 sm:rounded-l-3xl sm:rounded-tr-none sm:border-l-4 sm:border-t-0 apaisado:max-h-full apaisado:w-96 apaisado:rounded-l-3xl apaisado:rounded-tr-none apaisado:border-l-4 apaisado:border-t-0",
  },
  centro: {
    fondo: "items-center justify-center p-3",
    caja: "max-h-full w-full max-w-md rounded-3xl border-4",
  },
};

/*
Diálogo modal. Se cierra con Escape, con el botón y tocando fuera. Mantiene el foco dentro
y lo devuelve al cerrarse al elemento que lo tenía.
*/
const Modal = ({ titulo, onCerrar, forma = "centro", textoCerrar = "Cerrar", children }) => {
  const idTitulo = useId();
  const caja = useRef(null);
  const cerrar = useRef(onCerrar);

  useEffect(() => {
    cerrar.current = onCerrar;
  });

  useEffect(() => {
    const anterior = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    caja.current.focus();

    const alPulsar = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        cerrar.current();
        return;
      }
      if (e.key !== "Tab") {
        return;
      }
      const lista = [...caja.current.querySelectorAll(ENFOCABLES)];
      const primero = lista[0];
      const ultimo = lista[lista.length - 1];
      const activo = document.activeElement;
      const fuera = !lista.includes(activo);
      if (e.shiftKey && (fuera || activo === primero)) {
        e.preventDefault();
        ultimo.focus();
      } else if (!e.shiftKey && (activo === ultimo || !caja.current.contains(activo))) {
        e.preventDefault();
        primero.focus();
      }
    };
    document.addEventListener("keydown", alPulsar);

    return () => {
      document.removeEventListener("keydown", alPulsar);
      document.body.style.overflow = overflow;
      if (anterior?.isConnected) {
        anterior.focus({ preventScroll: true });
      }
    };
  }, []);

  return createPortal(
    <div
      className={`fixed inset-0 z-50 flex bg-black/70 ${formas[forma].fondo}`}
      onClick={(e) => e.target === e.currentTarget && onCerrar()}
    >
      <div
        ref={caja}
        role="dialog"
        aria-modal="true"
        aria-labelledby={idTitulo}
        tabIndex={-1}
        className={`flex animate-aparecer flex-col overflow-hidden border-amber-600 bg-gradient-to-b from-amber-900 to-stone-900 text-amber-50 shadow-2xl shadow-black focus:outline-none ${formas[forma].caja}`}
      >
        <div className="flex items-center gap-2 border-b-2 border-amber-700 py-2 pl-4 pr-2">
          <h2 id={idTitulo} className="min-w-0 flex-1 break-words font-lilita text-2xl leading-tight text-amber-300">{titulo}</h2>
          <button type="button" onClick={onCerrar} aria-label={textoCerrar} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-amber-100 hover:bg-amber-800">
            <Icono nombre="cerrar" />
          </button>
        </div>
        <div className="min-h-0 overflow-y-auto overscroll-contain p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          {children}
        </div>
      </div>
    </div>,
    document.body
  );
};

export default Modal;
