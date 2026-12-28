import { vi } from 'vitest';
import usePartidaStore, { barajar, esPosicionValida } from './partida';
import usePlayersStore from './players';
import datos from '../assets/cartas.json';

// Copia tomada al cargar el modulo, antes de que cualquier test toque el JSON.
const CARTAS = datos.cartas.map((c) => ({ ...c }));
const IDS_TODAS = CARTAS.map((c) => c.id).sort((a, b) => a - b);
const INICIAL_PARTIDA = usePartidaStore.getState();
const INICIAL_PLAYERS = usePlayersStore.getState();

const carta = (id) => ({ ...CARTAS.find((c) => c.id === id) });
const jugador = (id, nick, cards) => ({ id, nick, cards });

beforeEach(() => {
  usePartidaStore.setState(INICIAL_PARTIDA, true);
  usePlayersStore.setState(INICIAL_PLAYERS, true);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('mazo y cartas', () => {
  test('getCards deja las 57 cartas de id unico', () => {
    usePartidaStore.getState().getCards();
    const ids = usePartidaStore.getState().mazo.map((c) => c.id).sort((a, b) => a - b);
    expect(ids).toEqual(IDS_TODAS);
  });

  test('getCards no altera el JSON importado tras repartir cartas', () => {
    const s = usePartidaStore.getState();
    s.getCards();
    for (let i = 0; i < 10; i++) s.getCard();
    usePartidaStore.getState().getCards();
    expect(usePartidaStore.getState().mazo).toHaveLength(57);
    expect(datos.cartas).toHaveLength(57);
  });

  test('getCard no muta el array del mazo anterior', () => {
    usePartidaStore.getState().getCards();
    const referencia = usePartidaStore.getState().mazo;
    usePartidaStore.getState().getCard();
    expect(referencia).toHaveLength(57);
  });

  test('getCard con mazo vacio devuelve null y deja el mazo vacio', () => {
    usePartidaStore.setState({ mazo: [] });
    expect(usePartidaStore.getState().getCard()).toBeNull();
    expect(usePartidaStore.getState().mazo).toEqual([]);
  });

  test('initMesa con mazo vacio no mete undefined en la mesa', () => {
    usePartidaStore.setState({ mazo: [], mesa: [] });
    usePartidaStore.getState().initMesa();
    expect(usePartidaStore.getState().mesa).toEqual([]);
  });

  test('backCard y addCardMesa ignoran null o undefined', () => {
    usePartidaStore.setState({ mazo: [carta(1)], mesa: [carta(2)] });
    usePartidaStore.getState().backCard(null);
    usePartidaStore.getState().addCardMesa(undefined);
    expect(usePartidaStore.getState().mazo.map((c) => c.id)).toEqual([1]);
    expect(usePartidaStore.getState().mesa.map((c) => c.id)).toEqual([2]);
  });

  test('shuffleCards devuelve un array nuevo con las mismas cartas', () => {
    usePartidaStore.getState().getCards();
    const referencia = usePartidaStore.getState().mazo;
    usePartidaStore.getState().shuffleCards();
    expect(usePartidaStore.getState().mazo).not.toBe(referencia);
    expect(usePartidaStore.getState().mazo.map((c) => c.id).sort((a, b) => a - b)).toEqual(IDS_TODAS);
  });

  test('barajar aplica Fisher-Yates sobre una copia (random constante)', () => {
    const entrada = [1, 2, 3];
    // Con random() = 0: i=2 intercambia con 0 -> [3,2,1]; i=1 intercambia con 0 -> [2,3,1]
    expect(barajar(entrada, () => 0)).toEqual([2, 3, 1]);
    expect(entrada).toEqual([1, 2, 3]);
  });
});

describe('posicion valida en la mesa', () => {
  test('acepta un ano igual junto a su igual (cartas 9 y 10, -100)', () => {
    const mesa = [carta(9), carta(10)];
    expect(esPosicionValida(mesa, -1, '-100')).toBe(true);
    expect(esPosicionValida(mesa, 0, '-100')).toBe(true);
    expect(esPosicionValida(mesa, 1, '-100')).toBe(true);
  });

  test('rechaza un ano fuera del hueco', () => {
    const mesa = [carta(9), carta(10)];
    expect(esPosicionValida(mesa, 0, '-200')).toBe(false);
    expect(esPosicionValida(mesa, 0, '-3000')).toBe(false);
    expect(esPosicionValida(mesa, -1, '-200')).toBe(true);
    expect(esPosicionValida(mesa, 1, '-50')).toBe(true);
  });
});

describe('cambiarTurno y fin de partida', () => {
  test('cambiarTurno sin argumentos salta a los jugadores sin cartas', () => {
    usePlayersStore.setState({ players: [jugador(1, 'A', [carta(1)]), jugador(2, 'B', []), jugador(3, 'C', [carta(2)])] });
    usePartidaStore.setState({ turnoPlayer: 0 });
    usePartidaStore.getState().cambiarTurno();
    expect(usePartidaStore.getState().turnoPlayer).toBe(2);
    expect(usePartidaStore.getState().partidaTerminada).toBe(false);
  });

  test('con un solo jugador con cartas el turno se queda en el', () => {
    usePlayersStore.setState({ players: [jugador(1, 'A', [carta(1)])] });
    usePartidaStore.setState({ turnoPlayer: 0 });
    usePartidaStore.getState().cambiarTurno();
    expect(usePartidaStore.getState().turnoPlayer).toBe(0);
    expect(usePartidaStore.getState().partidaTerminada).toBe(false);
  });

  test('el primero que se queda sin cartas es el ganador y la partida termina cuando nadie tiene cartas', () => {
    usePlayersStore.setState({ players: [jugador(1, 'A', []), jugador(2, 'B', [carta(1)])] });
    usePartidaStore.setState({ turnoPlayer: 0 });
    usePartidaStore.getState().cambiarTurno();
    expect(usePartidaStore.getState().ganador).toMatchObject({ id: 1, nick: 'A' });
    expect(usePartidaStore.getState().partidaTerminada).toBe(false);
    expect(usePartidaStore.getState().turnoPlayer).toBe(1);

    usePlayersStore.setState({ players: [jugador(1, 'A', []), jugador(2, 'B', [])] });
    usePartidaStore.getState().cambiarTurno();
    expect(usePartidaStore.getState().partidaTerminada).toBe(true);
    expect(usePartidaStore.getState().ganador).toMatchObject({ id: 1 });
  });

  test('un solo jugador que se queda sin cartas termina la partida', () => {
    usePlayersStore.setState({ players: [jugador(1, 'A', [])] });
    usePartidaStore.setState({ turnoPlayer: 0 });
    usePartidaStore.getState().cambiarTurno();
    expect(usePartidaStore.getState().partidaTerminada).toBe(true);
    expect(usePartidaStore.getState().ganador).toMatchObject({ id: 1, nick: 'A' });
  });

  test('cambiarTurno limpia la carta seleccionada', () => {
    usePlayersStore.setState({ players: [jugador(1, 'A', [carta(1)]), jugador(2, 'B', [carta(2)])] });
    usePartidaStore.setState({ turnoPlayer: 0 });
    usePartidaStore.getState().selectionCard(carta(1));
    usePartidaStore.getState().cambiarTurno();
    expect(usePartidaStore.getState().cardSelected).toEqual({});
  });
});

describe('jugarCarta', () => {
  test('sin carta seleccionada avisa y no cambia la mesa', () => {
    usePlayersStore.setState({ players: [jugador(1, 'A', [carta(10)])] });
    usePartidaStore.setState({ mesa: [carta(9)], turnoPlayer: 0 });
    usePartidaStore.getState().jugarCarta(0);
    expect(usePartidaStore.getState().mesa).toHaveLength(1);
    expect(usePartidaStore.getState().msn.text).toBe('Elige primero una carta');
  });

  test('acierto con ano igual (9 y 10) añade la carta a la mesa', () => {
    usePlayersStore.setState({ players: [jugador(1, 'A', [carta(10), carta(2)])] });
    usePartidaStore.setState({ mesa: [carta(9)], mazo: [carta(3)], turnoPlayer: 0, cardSelected: carta(10) });
    usePartidaStore.getState().jugarCarta(0);
    expect(usePartidaStore.getState().mesa.map((c) => c.id)).toEqual([9, 10]);
    expect(usePartidaStore.getState().msn.text).toBe('¡Correcto!');
  });

  test('una partida terminada no acepta jugadas', () => {
    usePlayersStore.setState({ players: [jugador(1, 'A', [carta(11)])] });
    usePartidaStore.setState({ mesa: [carta(9)], turnoPlayer: 0, cardSelected: carta(11), partidaTerminada: true });
    usePartidaStore.getState().jugarCarta(1); // 1000 d.C. despues de la 9 seria valida
    expect(usePartidaStore.getState().mesa).toHaveLength(1);
    expect(usePlayersStore.getState().players[0].cards).toHaveLength(1);
  });
});

describe('reiniciarPartida y configuracion', () => {
  test('reiniciarPartida limpia la partida y conserva la configuracion', () => {
    usePlayersStore.setState({ players: [jugador(1, 'A', [carta(1)])], nPlayers: 2 });
    usePartidaStore.setState({
      mesa: [carta(9)],
      mazo: [],
      turnoPlayer: 1,
      cardSelected: carta(2),
      msn: { text: 'x', type: 1 },
      ganador: { id: 1, nick: 'A' },
      partidaTerminada: true,
      nCartas: 7,
      cardsSteals: 3,
    });
    usePartidaStore.getState().reiniciarPartida();
    const s = usePartidaStore.getState();
    expect(usePlayersStore.getState().players).toEqual([]);
    expect(usePlayersStore.getState().nPlayers).toBe(0);
    expect(s.mesa).toEqual([]);
    expect(s.mazo.map((c) => c.id).sort((a, b) => a - b)).toEqual(IDS_TODAS);
    expect(s.turnoPlayer).toBe(0);
    expect(s.cardSelected).toEqual({});
    expect(s.msn).toEqual({});
    expect(s.ganador).toBeNull();
    expect(s.partidaTerminada).toBe(false);
    expect(s.nCartas).toBe(7);
    expect(s.cardsSteals).toBe(3);
  });

  test('setNCards y setCardsSteal guardan numeros aunque lleguen strings', () => {
    usePartidaStore.getState().setNCards('7');
    usePartidaStore.getState().setCardsSteal('3');
    expect(usePartidaStore.getState().nCartas).toBe(7);
    expect(usePartidaStore.getState().cardsSteals).toBe(3);
  });
});
