import usePartidaStore from "../../store/partida";
import usePlayersStore from "../../store/players";

/*
Juega la carta seleccionada en el hueco index (-1 antes de la primera carta, y k después de mesa[k]).
Avisa a onJugada de lo que ha pasado { acierto, carta, nick, robadas, sinCartas, gana }.
*/
const jugarEnHueco = (index, onJugada) => {
  const { jugarCarta, cardSelected, turnoPlayer, ganador, partidaTerminada } = usePartidaStore.getState();
  const antes = usePlayersStore.getState().players[turnoPlayer];
  jugarCarta(index);

  if (partidaTerminada || cardSelected.id === undefined) {
    return;
  }
  // El store no dice cuantas cartas se han robado: se deduce comparando la mano.
  const despues = usePlayersStore.getState().players[turnoPlayer];
  const acierto = usePartidaStore.getState().msn.type === 1;
  onJugada?.({
    acierto,
    carta: cardSelected,
    nick: antes.nick,
    robadas: despues.cards.length - antes.cards.length + 1,
    sinCartas: despues.cards.length === 0,
    gana: ganador === null && usePartidaStore.getState().ganador !== null,
  });
};

export default jugarEnHueco;
