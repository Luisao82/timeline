import usePartidaStore from "../../store/partida";
import usePlayersStore from "../../store/players";
import Icono from "../ui/Iconos";
import logo from "../../assets/Logo.png";

const boton = "flex h-12 raso:h-11 min-w-12 shrink-0 items-center justify-center gap-2 rounded-xl border-2 border-amber-500 bg-amber-950 px-2 font-lilita text-amber-100 hover:bg-amber-900";

const Cabecera = ({ onJugadores, onMenu }) => {
  const turnoPlayer = usePartidaStore((state) => state.turnoPlayer);
  const ganador = usePartidaStore((state) => state.ganador);
  const terminada = usePartidaStore((state) => state.partidaTerminada);
  const player = usePlayersStore((state) => state.players[turnoPlayer]);
  const n = player.cards.length;

  return (
    <header className="sticky top-0 z-20 flex items-center gap-2 rounded-xl bg-[#1b3a1f]">
      <img src={logo} alt="Timeline" width="1536" height="544" className="hidden h-12 w-auto sm:block alto:h-20 raso:h-9" />
      <div className="min-w-0 flex-1 sm:text-center raso:flex raso:flex-wrap raso:items-baseline raso:justify-center raso:gap-x-2">
        <h1 key={turnoPlayer} className={`animate-aparecer break-words font-lilita leading-none text-white sm:text-2xl sm:leading-tight ${!terminada && player.nick.length > 12 ? "text-lg alto:text-3xl raso:text-base raso:leading-tight" : "text-xl alto:text-4xl"}`}>
          {terminada ? "Partida terminada" : <><span className="block text-sm leading-none text-amber-200 sm:inline sm:text-lg alto:text-2xl raso:text-sm">Turno de</span>{" "}{player.nick}</>}
        </h1>
        <p className="flex flex-wrap items-center gap-x-1.5 text-xs leading-tight text-amber-50 sm:justify-center sm:text-sm alto:text-base">
          {!terminada && <span><span className="raso:hidden">{n === 1 ? "Le queda" : "Le quedan"} </span>{n === 1 ? "1 carta" : `${n} cartas`}</span>}
          {ganador && (
            <span className="flex items-center gap-1 font-semibold text-amber-300">
              <Icono nombre="trofeo" className="h-3.5 w-3.5" />
              <span>Ganó {ganador.nick}</span>
            </span>
          )}
        </p>
      </div>
      <button type="button" onClick={onJugadores} aria-label="Jugadores" aria-haspopup="dialog" className={`${boton} lg:hidden`}>
        <Icono nombre="jugadores" /><span className="hidden sm:inline">Jugadores</span>
      </button>
      <button type="button" onClick={onMenu} aria-label="Menú" aria-haspopup="dialog" className={boton}>
        <Icono nombre="menu" /><span className="hidden sm:inline">Menú</span>
      </button>
    </header>
  );
};

export default Cabecera;
