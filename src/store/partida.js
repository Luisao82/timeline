import { create } from "zustand";
import { TEMA_INICIAL, buscarTema } from "../temas";
import usePlayersStore from "./players";

/*
Barajar con Fisher-Yates sobre una copia. No modifica la lista recibida.
random se puede sustituir en los tests.
*/
export const barajar = (lista, random = Math.random) => {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
};

/*
Comprueba si una carta con ese año puede ir en el hueco que sigue a mesa[index].
index -1 es el hueco antes de la primera carta. Los años iguales son válidos.
*/
export const esPosicionValida = (mesa, index, year) => {
  const anio = Number(year);
  const izquierda = index >= 0 ? Number(mesa[index].year) : -Infinity;
  const derecha = index + 1 < mesa.length ? Number(mesa[index + 1].year) : Infinity;
  return izquierda <= anio && anio <= derecha;
};

// Copias de las cartas de una partida: todas las del tema o, en una mezcla, las mismas de cada uno, al azar.
const cartasDePartida = (id) => {
  const { cartas, grupos, porTema } = buscarTema(id);
  const elegidas = grupos ? grupos.flatMap((grupo) => barajar(grupo).slice(0, porTema)) : cartas;
  return elegidas.map((carta) => ({ ...carta }));
};
const esCartaVacia = (carta) => carta === undefined || carta === null;

const usePartidaStore = create((set, get) => ({

  tema: TEMA_INICIAL, /* id del tema elegido (ver src/temas) */
  mazo: [], /* 	Array con todos las cartas barajadas.	*/
  mesa: [], /*	Array que tendrá las cartas que estan en la mesa	*/
  cardSelected: {}, /*	Carta seleccionada por el jugador 	*/
  turnoPlayer: 0, /* Variable que contiene el index del jugador que tiene su turno */
  nCartas: 5, /* Numero de cartas con las que comienza un jugador*/
  cardsSteals: 2, /* Numero de cartas a robar */
  msn: {}, /* Variable que contiene el mensaje a mostrar */
  ganador: null, /* Jugador que se quedo primero sin cartas (copia), o null */
  partidaTerminada: false, /* true cuando ningun jugador tiene cartas */


  /*
  Metodo en configuración para asignar el numero de cartas a comenzar
  */
  setNCards: (nCards) => set({ nCartas: Number(nCards) }),

  /*
  Metodo en configuracion para cambiar el numero de cartas a robar
   */
  setCardsSteal: (nCards) => set({ cardsSteals: Number(nCards) }),

  /*
  Llena el mazo con las cartas de la partida, barajadas. Crea copias: no toca el JSON importado.
  Si se llama de nuevo, sustituye el mazo (no lo duplica).
  */
  getCards: () => set({ mazo: barajar(cartasDePartida(get().tema)) }),

  /*
  Barajar las cartas del mazo (nueva copia)
  */
  shuffleCards: () => set({ mazo: barajar(get().mazo) }),


  /*
  Saca la primera carta del mazo. Devuelve null si el mazo esta vacio.
  */
  getCard: () => {
    const [primera, ...resto] = get().mazo;
    if (esCartaVacia(primera)) {
      return null;
    }
    set({ mazo: resto });
    return primera;
  },

  initMesa: () => {
    const carta = get().getCard();
    if (esCartaVacia(carta)) {
      return;
    }
    set({ mesa: [...get().mesa, carta] });
    get().orderMesa();
  },

  /*
  Metodo que ordena las cartas que están en mesa de más antiguo a más actual
   */
  orderMesa: () => set({ mesa: [...get().mesa].sort((a, b) => Number(a.year) - Number(b.year)) }),

  addCardMesa: (objCard) => {
    if (esCartaVacia(objCard)) {
      return;
    }
    set({ mesa: [...get().mesa, objCard] });
    get().orderMesa();
  },

  /*
  Funcion para recoger la carta seleccionada por el usuario
   */
  selectionCard: (Obj) => set({ cardSelected: Obj ?? {} }),

  /*
  Pasa el turno al siguiente jugador que tenga cartas. Usa los jugadores actuales del store.
  Si el jugador que acaba de jugar se ha quedado sin cartas y aun no hay ganador, es el ganador.
  Si nadie tiene cartas, la partida termina.
  */
  cambiarTurno: () => {
    const players = usePlayersStore.getState().players;
    const actual = get().turnoPlayer;
    const n = players.length;

    let ganador = get().ganador;
    const jugadorActual = players[actual];
    if (jugadorActual && jugadorActual.cards.length === 0 && ganador === null) {
      ganador = { ...jugadorActual };
    }

    let siguiente = -1;
    for (let i = 1; i <= n; i++) {
      const candidato = (actual + i) % n;
      if (players[candidato].cards.length > 0) {
        siguiente = candidato;
        break;
      }
    }

    const terminada = siguiente === -1;
    set({
      turnoPlayer: terminada ? actual : siguiente,
      cardSelected: {},
      ganador,
      partidaTerminada: terminada,
    });
  },


  /*
  Juega la carta seleccionada en el hueco index (-1 = antes de la primera).
  Acierto: la carta entra en la mesa. Fallo: se roba cardsSteals cartas y la carta vuelve al final del mazo.
  En los dos casos sale de la mano y pasa el turno.
  */
  jugarCarta: (index) => {
    const { partidaTerminada, cardSelected, mesa, turnoPlayer, cardsSteals } = get();
    if (partidaTerminada) {
      return;
    }
    if (!cardSelected || Object.keys(cardSelected).length === 0) {
      get().setMsn("Elige primero una carta", 2);
      return;
    }

    if (esPosicionValida(mesa, index, cardSelected.year)) {
      get().addCardMesa(cardSelected);
      get().setMsn("¡Acierto!", 1);
    } else {
      get().setMsn("¡Fallo!", 0);
      for (let i = 1; i <= cardsSteals; i++) {
        usePlayersStore.getState().stealCard(turnoPlayer, get().getCard());
      }
      get().backCard(cardSelected);
    }
    usePlayersStore.getState().pushCardPlayer(turnoPlayer, cardSelected.id);
    get().cambiarTurno();
  },

  /*
  Vuelve a poner una carta al final del mazo
  */
  backCard: (card) => {
    if (esCartaVacia(card)) {
      return;
    }
    set({ mazo: [...get().mazo, card] });
  },


  setMsn: (texto, tipo) => {
    const objMsn = {
      text: texto,
      type: tipo,
    }
    set({ msn: objMsn })
  },

  /*
  Prepara una partida nueva con los nicks dados (uno por jugador, ya validados) y el tema indicado,
  o el mismo de antes si no se indica:
  reinicia el estado, reparte nCartas a cada jugador y pone la primera carta en la mesa.
  */
  iniciarPartida: (nicks, tema = get().tema) => {
    const nCartas = get().nCartas;
    set({ tema: buscarTema(tema).id });
    get().reiniciarPartida();
    nicks.forEach((nick, indice) => {
      const cards = [];
      for (let i = 1; i <= nCartas; i++) {
        const carta = get().getCard();
        if (!esCartaVacia(carta)) {
          cards.push(carta);
        }
      }
      usePlayersStore.getState().createPlayer(indice + 1, nick, cards);
    });
    usePlayersStore.setState({ nPlayers: nicks.length });
    get().initMesa();
  },

  /*
  Deja la partida como nueva: sin jugadores, mesa, ganador ni mensajes, y con el mazo completo
  barajado. Conserva la configuracion (nCartas, cardsSteals) y el tema.
  */
  reiniciarPartida: () => {
    usePlayersStore.setState({ players: [], nPlayers: 0 });
    set({
      mazo: [],
      mesa: [],
      cardSelected: {},
      turnoPlayer: 0,
      msn: {},
      ganador: null,
      partidaTerminada: false,
    });
    get().getCards();
  },

  /**
   * Metodo que devuelve, sin eliminar, la siguiente carta del mazo
   * Se usa para mostrar la proxima carta que se robará
   */
  nextCardMazo: () => get().mazo[0] ?? null

}))

export default usePartidaStore;
