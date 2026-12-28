import { createPortal } from "react-dom";
import usePlayersStore from "../../store/players";
import usePartidaStore from "../../store/partida";
import FilaDesplazable from "../ui/FilaDesplazable";
import { CartaFlotante, CartaMano } from "./Card";
import useArrastre from "./useArrastre";

const Player = ({ onJugada }) => {
  const turnoPlayer = usePartidaStore((state) => state.turnoPlayer);
  const cardSelected = usePartidaStore((state) => state.cardSelected);
  const selectionCard = usePartidaStore((state) => state.selectionCard);
  const setMsn = usePartidaStore((state) => state.setMsn);
  const { enAire, flotante, iniciar, fueArrastre } = useArrastre(onJugada);

  // Jugador de turno, leido directamente del store para no mostrar datos anteriores
  const player = usePlayersStore((state) => state.players[turnoPlayer]) ?? { nick: "", cards: [] };

  // Con raton o dedo se arrastra. Elegir con un clic queda para el teclado y los lectores de
  // pantalla, que no pueden arrastrar: sus clics llegan con detail 0.
  const pulsar = (e, carta, seleccionada) => {
    if (e.detail === 0) {
      selectionCard(seleccionada ? {} : carta);
    } else if (!fueArrastre()) {
      setMsn("Arrastra la carta", 2);
    }
  };

  return (
    <>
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
              enAire={carta.id === enAire?.carta.id}
              onPointerDown={(e) => iniciar(e, carta)}
              onClick={(e) => pulsar(e, carta, seleccionada)}
            />
          );
        })}
      </FilaDesplazable>
      {enAire && createPortal(<CartaFlotante ref={flotante} carta={enAire.carta} caja={enAire.caja} />, document.body)}
    </>
  )
}

export default Player
