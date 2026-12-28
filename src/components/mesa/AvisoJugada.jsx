import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import usePartidaStore from "../../store/partida";
import { buscarTema } from "../../temas";
import Confeti from "../ui/Confeti";
import Icono from "../ui/Iconos";
import { textoJugada } from "./textosJugada";

const DURACION = { acierto: 3000, fallo: 4000 };

/*
Resultado de la jugada en grande, en el centro. Se quita solo, al tocar la pantalla o con cualquier tecla.
Los lectores de pantalla ya lo reciben por Msn (role="status"), así que aquí se oculta.
*/
const AvisoJugada = ({ jugada, onCerrar }) => {
  const terminada = usePartidaStore((state) => state.partidaTerminada);
  const tema = buscarTema(usePartidaStore((state) => state.tema));
  const [tocado, setTocado] = useState(false);
  const espera = useRef(null);
  const { acierto } = jugada;

  useEffect(() => {
    const alPulsar = (e) => !e.repeat && onCerrar();
    const reloj = setTimeout(onCerrar, acierto ? DURACION.acierto : DURACION.fallo);
    window.addEventListener("keydown", alPulsar);
    return () => {
      clearTimeout(reloj);
      clearTimeout(espera.current);
      window.removeEventListener("keydown", alPulsar);
    };
  }, [acierto, onCerrar]);

  // Desaparece nada más tocar, pero la capa sigue hasta soltar el dedo: si no, el toque pulsaría lo de debajo.
  const alSoltar = () => {
    clearTimeout(espera.current);
    espera.current = setTimeout(onCerrar, 80);
  };

  return createPortal(
    <div
      aria-hidden="true"
      data-aviso={acierto ? "acierto" : "fallo"}
      onPointerDown={() => setTocado(true)}
      onPointerUp={alSoltar}
      onPointerCancel={alSoltar}
      onClick={onCerrar}
      className={`fixed inset-0 z-40 flex cursor-pointer touch-none select-none items-center justify-center bg-black/60 p-4 ${tocado ? "opacity-0" : ""}`}
    >
      {acierto && <Confeti />}
      <div className={`relative flex w-full max-w-md animate-aviso flex-col items-center gap-2 rounded-3xl border-4 px-4 py-7 text-center shadow-2xl shadow-black apaisado:gap-1 apaisado:py-4 alto:max-w-2xl alto:py-12 ${acierto ? "border-amber-700 bg-amber-300 text-amber-950" : "border-red-300 bg-red-900 text-white"}`}>
        <span className={`flex h-20 w-20 items-center justify-center rounded-full border-4 apaisado:h-14 apaisado:w-14 alto:h-28 alto:w-28 ${acierto ? "border-amber-950 bg-amber-950 text-amber-300" : "border-white bg-white text-red-900"}`}>
          <Icono nombre={acierto ? "bien" : "cerrar"} className="h-12 w-12 apaisado:h-9 apaisado:w-9 alto:h-20 alto:w-20" />
        </span>
        <p className="font-lilita text-[clamp(2.5rem,13vw,3.5rem)] leading-none apaisado:text-5xl alto:text-7xl">{acierto ? "¡¡¡Acierto!!!" : "¡¡¡Fallo!!!"}</p>
        <p className="w-full break-words text-xl font-semibold leading-snug apaisado:text-lg alto:text-3xl">{textoJugada(jugada, terminada, tema)}</p>
      </div>
    </div>,
    document.body
  );
};

export default AvisoJugada;
