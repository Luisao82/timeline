import useArrastreStore from "../../store/arrastre"
import usePartidaStore from "../../store/partida"
import usePlayersStore from "../../store/players"
import { buscarTema } from "../../temas";
import Icono from "../ui/Iconos";
import { textoJugada } from "./textosJugada";

const estilos = {
  guia: { icono: "mano", caja: "border-amber-600 bg-stone-950/70 text-amber-50", titulo: "text-amber-300" },
  0: { icono: "cerrar", caja: "border-red-300 bg-red-900 text-white", titulo: "text-white" },
  1: { icono: "bien", caja: "border-amber-700 bg-amber-300 text-amber-950", titulo: "text-amber-950" },
  2: { icono: "mano", caja: "border-white bg-stone-950/80 text-white", titulo: "text-white" },
};

/*
Aviso y guia de la partida. Con una carta elegida explica el siguiente paso; si no, mantiene
el resultado de la ultima jugada hasta que el jugador siguiente elija carta.
*/
const Msn = ({ jugada = null }) => {
  const msn = usePartidaStore((state) => state.msn);
  const cardSelected = usePartidaStore((state) => state.cardSelected);
  const arrastrando = useArrastreStore((state) => state.arrastrando);
  const terminada = usePartidaStore((state) => state.partidaTerminada);
  const tema = buscarTema(usePartidaStore((state) => state.tema));
  const turnoPlayer = usePartidaStore((state) => state.turnoPlayer);
  const nick = usePlayersStore((state) => state.players[turnoPlayer]?.nick);

  let tipo = "guia";
  let titulo = "Elige una carta";
  const deQuien = ` de la mano de ${nick}`; // No se ve si falta altura: la cabecera ya dice quién juega.
  let detalle = `Arrastra una carta${deQuien} a la línea de tiempo.`;
  if (cardSelected.id !== undefined) {
    titulo = "¿Dónde va?";
    detalle = `${arrastrando ? "Suéltala en" : "Elige"} un hueco + para colocar «${cardSelected.title}».`;
  } else if (msn.type !== undefined) {
    tipo = msn.type;
    titulo = msn.text;
    if (tipo !== 2) {
      detalle = jugada ? textoJugada(jugada, terminada, tema) : "";
    }
  }
  const estilo = estilos[tipo];
  const [inicio, fin] = detalle.split(deQuien);

  return (
    <div role="status" className="flex min-w-0 flex-1 alto:justify-center">
      <div key={`${titulo}${detalle}`} className={`flex min-h-[4.25rem] bajo:min-h-[3.75rem] bajo:py-1 w-full animate-aparecer items-center gap-3 rounded-2xl border-2 px-3 py-1.5 apaisado:min-h-11 apaisado:py-0.5 raso:min-h-8 raso:gap-2 alto:max-w-lg alto:self-center alto:p-5 ${estilo.caja}`}>
        <Icono nombre={estilo.icono} className="h-7 w-7 bajo:h-6 bajo:w-6 alto:h-12 alto:w-12 raso:h-5 raso:w-5" />
        <div className="min-w-0 break-words bajo:text-[0.8125rem] bajo:leading-tight apaisado:text-sm apaisado:leading-tight">
          <p className={`font-lilita text-lg leading-tight bajo:inline bajo:text-base bajo:leading-tight apaisado:inline apaisado:text-base apaisado:leading-tight alto:text-4xl ${estilo.titulo}`}>{titulo}</p>{" "}
          <p className="text-sm leading-tight bajo:inline bajo:text-[0.8125rem] apaisado:inline alto:mt-1 alto:text-lg">{inicio}{fin && <><span className="raso:hidden">{deQuien}</span>{fin}</>}</p>
        </div>
      </div>
    </div>
  );
}

export default Msn;
