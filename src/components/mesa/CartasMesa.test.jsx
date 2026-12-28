import { render, screen, fireEvent } from '@testing-library/react';
import { vi } from 'vitest';
import CartasMesa from './CartasMesa';
import usePartidaStore from '../../store/partida';
import usePlayersStore from '../../store/players';
import datos from '../../assets/cartas.json';

const CARTAS = datos.cartas.map((c) => ({ ...c }));
const carta = (id) => ({ ...CARTAS.find((c) => c.id === id) });
const INICIAL_PARTIDA = usePartidaStore.getState();
const INICIAL_PLAYERS = usePlayersStore.getState();

// Los huecos son botones: uno antes de la primera carta y uno despues de cada una.
const huecos = () => screen.getAllByRole('button', { name: /^Colocar / });

beforeEach(() => {
  usePartidaStore.setState(INICIAL_PARTIDA, true);
  usePlayersStore.setState(INICIAL_PLAYERS, true);
});

afterEach(() => {
  vi.restoreAllMocks();
});

test('acepta una carta del mismo ano junto a su igual (9 y 10, ambas -100)', () => {
  usePlayersStore.setState({ players: [{ id: 1, nick: 'A', cards: [carta(10), carta(2)] }] });
  usePartidaStore.setState({ mesa: [carta(9)], mazo: [carta(3)], turnoPlayer: 0, cardSelected: carta(10) });
  render(<CartasMesa />);
  expect(huecos()).toHaveLength(2);
  fireEvent.click(huecos()[1]); // hueco justo despues de la carta 9
  expect(usePartidaStore.getState().msn.text).toBe('¡Correcto!');
  expect(usePartidaStore.getState().mesa.map((c) => c.id)).toEqual([9, 10]);
});

test('al fallar no escribe nada en consola', () => {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {});
  usePlayersStore.setState({ players: [{ id: 1, nick: 'A', cards: [carta(11), carta(2)] }] });
  usePartidaStore.setState({ mesa: [carta(9)], mazo: [carta(3), carta(4)], turnoPlayer: 0, cardSelected: carta(11) });
  render(<CartasMesa />);
  fireEvent.click(huecos()[0]); // antes de la 9 (-100): 1000 d.C. no cabe
  expect(usePartidaStore.getState().msn.text).toBe('¡Fallo!');
  expect(log).not.toHaveBeenCalled();
});

test('con el mazo vacio un fallo no da error ni mete null en el mazo', () => {
  usePlayersStore.setState({ players: [{ id: 1, nick: 'A', cards: [carta(11), carta(2)] }] });
  usePartidaStore.setState({ mesa: [carta(9)], mazo: [], turnoPlayer: 0, cardSelected: carta(11) });
  render(<CartasMesa />);
  expect(() => fireEvent.click(huecos()[0])).not.toThrow();
  expect(usePartidaStore.getState().mazo.map((c) => c.id)).toEqual([11]);
  expect(usePlayersStore.getState().players[0].cards.map((c) => c.id)).toEqual([2]);
});

test('una partida terminada no acepta jugadas', () => {
  usePlayersStore.setState({ players: [{ id: 1, nick: 'A', cards: [carta(11)] }] });
  usePartidaStore.setState({ mesa: [carta(9)], turnoPlayer: 0, cardSelected: carta(11), partidaTerminada: true });
  render(<CartasMesa />);
  fireEvent.click(huecos()[1]); // despues de la 9: 1000 d.C. si cabria
  expect(usePartidaStore.getState().mesa).toHaveLength(1);
  expect(usePlayersStore.getState().players[0].cards).toHaveLength(1);
});

test('cada hueco dice entre que cartas esta', () => {
  usePartidaStore.setState({ mesa: [carta(1), carta(9)] });
  render(<CartasMesa />);
  expect(huecos().map((h) => h.getAttribute('aria-label'))).toEqual([
    `Colocar antes de ${carta(1).title}, ${carta(1).yearShow}`,
    `Colocar entre ${carta(1).title}, ${carta(1).yearShow}, y ${carta(9).title}, ${carta(9).yearShow}`,
    `Colocar después de ${carta(9).title}, ${carta(9).yearShow}`,
  ]);
});

test.each([
  [0, 0],
  [1, 1],
  [3, 2],
])('tras un fallo con %i cartas en el mazo informa de %i robadas', (enMazo, robadas) => {
  usePlayersStore.setState({ players: [{ id: 1, nick: 'A', cards: [carta(11), carta(2)] }] });
  usePartidaStore.setState({
    mesa: [carta(9)], mazo: [carta(3), carta(4), carta(5)].slice(0, enMazo), turnoPlayer: 0, cardSelected: carta(11), cardsSteals: 2,
  });
  const onJugada = vi.fn();
  render(<CartasMesa onJugada={onJugada} />);
  fireEvent.click(huecos()[0]);
  expect(onJugada).toHaveBeenCalledWith(expect.objectContaining({ acierto: false, nick: 'A', robadas, sinCartas: false }));
});
