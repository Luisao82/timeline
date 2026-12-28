import { vi } from 'vitest';
import usePartidaStore from './partida';
import usePlayersStore from './players';
import datos from '../assets/cartas.json';

const TOTAL = 57;
const MAX_PASOS = 5000;
const IDS_TODAS = datos.cartas.map((c) => c.id).sort((a, b) => a - b);
const INICIAL_PARTIDA = usePartidaStore.getState();
const INICIAL_PLAYERS = usePlayersStore.getState();

// Generador deterministico (mulberry32) para que cada semilla sea reproducible.
function generador(semilla) {
  let a = semilla;
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Oraculo independiente: una lista esta ordenada si los anos no decrecen.
const ordenada = (lista) => lista.every((c, i) => i === 0 || Number(lista[i - 1].year) <= Number(c.year));
// Hueco k: colocar la carta justo despues de mesa[k] (k = -1 es antes de la primera).
const huecoValido = (mesa, hueco, carta) =>
  ordenada([...mesa.slice(0, hueco + 1), carta, ...mesa.slice(hueco + 1)]);

const todasLasCartas = () => {
  const s = usePartidaStore.getState();
  return [...s.mazo, ...s.mesa, ...usePlayersStore.getState().players.flatMap((j) => j.cards)];
};

function comprobarInvariante() {
  const cartas = todasLasCartas();
  expect(cartas.every((c) => c && typeof c === 'object')).toBe(true);
  expect(cartas).toHaveLength(TOTAL);
  expect(cartas.map((c) => c.id).sort((a, b) => a - b)).toEqual(IDS_TODAS);
  expect(ordenada(usePartidaStore.getState().mesa)).toBe(true);
}

function jugarPartidaCompleta({ jugadores, nCartas, cardsSteals, semilla, probAcierto }) {
  vi.spyOn(Math, 'random').mockImplementation(generador(semilla + 7));
  const aleatorio = generador(semilla);

  usePartidaStore.getState().setNCards(nCartas);
  usePartidaStore.getState().setCardsSteal(cardsSteals);
  usePartidaStore.getState().iniciarPartida(Array.from({ length: jugadores }, (_, i) => `J${i + 1}`));

  expect(usePlayersStore.getState().players).toHaveLength(jugadores);
  expect(usePartidaStore.getState().mesa).toHaveLength(1);
  expect(usePartidaStore.getState().mazo).toHaveLength(TOTAL - jugadores * nCartas - 1);
  comprobarInvariante();

  const informe = { aciertos: 0, fallos: 0, mazoAgotado: false, pasos: 0 };
  let primeroSinCartas = null;

  for (let paso = 0; !usePartidaStore.getState().partidaTerminada; paso++) {
    if (paso >= MAX_PASOS) throw new Error(`La partida no termina tras ${MAX_PASOS} pasos`);
    informe.pasos++;

    const antes = usePartidaStore.getState();
    const indiceActual = antes.turnoPlayer;
    const jugadorActual = usePlayersStore.getState().players[indiceActual];
    expect(jugadorActual.cards.length).toBeGreaterThan(0);

    const carta = jugadorActual.cards[Math.floor(aleatorio() * jugadorActual.cards.length)];
    antes.selectionCard(carta);

    const validos = [];
    const invalidos = [];
    for (let h = -1; h < antes.mesa.length; h++) {
      (huecoValido(antes.mesa, h, carta) ? validos : invalidos).push(h);
    }
    const p = typeof probAcierto === 'function' ? probAcierto(antes.mazo.length) : probAcierto;
    const acertar = validos.length > 0 && (invalidos.length === 0 || aleatorio() < p);
    const lista = acertar ? validos : invalidos;
    const hueco = lista[Math.floor(aleatorio() * lista.length)];

    const mazoAntes = antes.mazo.length;
    const manoAntes = jugadorActual.cards.length;
    const mesaAntes = antes.mesa.length;

    antes.jugarCarta(hueco);

    const despues = usePartidaStore.getState();
    const jugadorTras = usePlayersStore.getState().players[indiceActual];
    comprobarInvariante();

    if (acertar) {
      informe.aciertos++;
      expect(despues.msn.type).toBe(1);
      expect(despues.mesa).toHaveLength(mesaAntes + 1);
      expect(despues.mazo).toHaveLength(mazoAntes);
      expect(jugadorTras.cards).toHaveLength(manoAntes - 1);
      expect(despues.mesa.some((c) => c.id === carta.id)).toBe(true);
    } else {
      informe.fallos++;
      const robadas = Math.min(cardsSteals, mazoAntes);
      // El mazo se agota durante el robo: quedan menos cartas que cardsSteals.
      if (robadas < cardsSteals) informe.mazoAgotado = true;
      expect(despues.msn.type).toBe(0);
      expect(despues.mesa).toHaveLength(mesaAntes);
      expect(jugadorTras.cards).toHaveLength(manoAntes - 1 + robadas);
      expect(despues.mazo).toHaveLength(mazoAntes - robadas + 1);
      expect(despues.mazo[despues.mazo.length - 1].id).toBe(carta.id);
    }

    if (jugadorTras.cards.length === 0 && primeroSinCartas === null) {
      primeroSinCartas = jugadorTras.id;
    }

    const manos = usePlayersStore.getState().players;
    if (!despues.partidaTerminada) {
      // Siguiente jugador en orden con cartas, saltando a los terminados.
      let esperado = null;
      for (let i = 1; i <= manos.length; i++) {
        const c = (indiceActual + i) % manos.length;
        if (manos[c].cards.length > 0) {
          esperado = c;
          break;
        }
      }
      expect(despues.turnoPlayer).toBe(esperado);
      expect(despues.cardSelected).toEqual({});
    } else {
      expect(manos.every((j) => j.cards.length === 0)).toBe(true);
    }
  }

  const final = usePartidaStore.getState();
  expect(usePlayersStore.getState().players.every((j) => j.cards.length === 0)).toBe(true);
  expect(final.ganador).not.toBeNull();
  expect(final.ganador.id).toBe(primeroSinCartas);

  // Una vez terminada, las jugadas no cambian nada.
  const mesaFinal = final.mesa.length;
  final.jugarCarta(0);
  final.jugarCarta(-1);
  expect(usePartidaStore.getState().mesa).toHaveLength(mesaFinal);
  comprobarInvariante();

  return informe;
}

beforeEach(() => {
  usePartidaStore.setState(INICIAL_PARTIDA, true);
  usePlayersStore.setState(INICIAL_PLAYERS, true);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe.each([1, 2, 3, 4])('partidas completas con %i jugador(es)', (jugadores) => {
  test.each([1, 2, 3])('semilla %i: invariante, terminacion y ganador', (semilla) => {
    const informe = jugarPartidaCompleta({
      jugadores,
      nCartas: 5 + (semilla % 4),
      cardsSteals: 1 + (semilla % 3),
      semilla: semilla * 1000 + jugadores,
      probAcierto: 0.7,
    });
    expect(informe.aciertos).toBeGreaterThan(0);
    expect(informe.pasos).toBe(informe.aciertos + informe.fallos);
  });
});

describe('mazo agotado', () => {
  // Tras un fallo la carta fallada vuelve al mazo, asi que el mazo nunca queda vacio al
  // terminar una jugada; solo se vacia durante un robo. Fallar siempre con 1 carta en el mazo
  // no termina, por eso la estrategia pasa a acertar cuando quedan menos de 2 cartas.
  test('con fallos el mazo se agota durante un robo y la partida sigue siendo coherente y termina', () => {
    const informe = jugarPartidaCompleta({
      jugadores: 4,
      nCartas: 8,
      cardsSteals: 3,
      semilla: 42,
      probAcierto: (mazo) => (mazo >= 2 ? 0 : 1),
    });
    expect(informe.mazoAgotado).toBe(true);
    expect(informe.fallos).toBeGreaterThan(0);
  });

  test('con aciertos y fallos mezclados el mazo se agota y la partida termina con ganador', () => {
    const informe = jugarPartidaCompleta({
      jugadores: 2,
      nCartas: 8,
      cardsSteals: 3,
      semilla: 99,
      probAcierto: (mazo) => (mazo >= 2 ? 0.1 : 0.9),
    });
    expect(informe.mazoAgotado).toBe(true);
    expect(informe.aciertos).toBeGreaterThan(0);
  });
});
