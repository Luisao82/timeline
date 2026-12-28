import usePlayersStore from "../../store/players";
import usePartidaStore from "../../store/partida";
import FilaDesplazable from "../ui/FilaDesplazable";
import { CartaMano } from "./Card";

const Player = () => {
  const turnoPlayer = usePartidaStore((state) => state.turnoPlayer);
  const cardSelected = usePartidaStore((state) => state.cardSelected);
  const selectionCard = usePartidaStore((state) => state.selectionCard);

  // Jugador de turno, leido directamente del store para no mostrar datos anteriores
  const player = usePlayersStore((state) => state.players[turnoPlayer]) ?? { nick: "", cards: [] };

  return (
    <FilaDesplazable
      nombre={`Mano de ${player.nick}`}
      titulo={`Mano de ${player.nick} · ${player.cards.length}`}
      claveInicio={turnoPlayer}
      className="rounded-2xl border-2 border-amber-700/70 bg-stone-950/50"
    >
      {player.cards.map((carta) => {
        const seleccionada = carta.id === cardSelected.id;
        return (
          <CartaMano
            key={carta.id}
            carta={carta}
            seleccionada={seleccionada}
            onSeleccionar={() => selectionCard(seleccionada ? {} : carta)}
          />
        );
      })}
    </FilaDesplazable>
  )
}

export default Player
