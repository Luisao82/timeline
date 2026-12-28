import usePartidaStore from "../../store/partida"
import usePlayersStore from "../../store/players"
import Icono from "../ui/Iconos";

const ListPlayers = () => {
  const players = usePlayersStore((state) => state.players);
  const turnoPlayer = usePartidaStore((state) => state.turnoPlayer);
  const ganador = usePartidaStore((state) => state.ganador);
  const terminada = usePartidaStore((state) => state.partidaTerminada);

  return (
    <ul className="flex flex-col gap-3">
      {players.map((player, index) => {
        const enTurno = turnoPlayer === index && !terminada;
        return (
          <li key={player.id} aria-current={enTurno || undefined} className={`rounded-2xl border-2 p-3 ${enTurno ? "border-amber-300 bg-amber-950" : "border-amber-800 bg-stone-950/50"}`}>
            <div className="flex items-baseline gap-2 font-lilita text-lg leading-tight text-white">
              <p className="min-w-0 flex-1 break-words">{player.nick}</p>
              {enTurno && <span className="shrink-0 rounded-full bg-amber-300 px-2 text-sm text-amber-950">Turno</span>}
              <p className="shrink-0 text-base text-amber-200">{player.cards.length} {player.cards.length === 1 ? "carta" : "cartas"}</p>
            </div>
            {ganador?.id === player.id && (
              <p className="mt-1 flex items-center gap-1 font-lilita text-amber-300"><Icono nombre="trofeo" className="h-5 w-5" /> Ganador</p>
            )}
            {player.cards.length > 0 ? (
              <ul className="mt-2 flex flex-wrap gap-1">
                {player.cards.map((card) => (
                  <li key={card.id} className="rounded-md bg-amber-200 px-2 py-0.5 text-xs font-semibold text-stone-950">{card.title}</li>
                ))}
              </ul>
            ) : (
              <p className="mt-1 text-sm text-amber-100">Ha terminado: no le quedan cartas.</p>
            )}
          </li>
        )
      })}
    </ul>
  )
}

export default ListPlayers;
