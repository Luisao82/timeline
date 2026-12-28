import { render, fireEvent } from '@testing-library/react';
import { vi } from 'vitest';
import CartasMesa from './CartasMesa';
import usePartidaStore from '../../store/partida';
import usePlayersStore from '../../store/players';
import datos from '../../assets/cartas.json';

const CARTAS = datos.cartas.map((c) => ({ ...c }));
const carta = (id) => ({ ...CARTAS.find((c) => c.id === id) });
const INICIAL_PARTIDA = usePartidaStore.getState();
const INICIAL_PLAYERS = usePlayersStore.getState();

// Los huecos son los elementos con borde discontinuo: uno antes de cada carta y uno despues.
const huecos = (container) => [...container.querySelectorAll('.border-dashed')];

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
  const { container } = render(<CartasMesa />);
  expect(huecos(container)).toHaveLength(2);
  fireEvent.click(huecos(container)[1]); // hueco justo despues de la carta 9
  expect(usePartidaStore.getState().msn.text).toBe('¡¡ CORRECT !!');
  expect(usePartidaStore.getState().mesa.map((c) => c.id)).toEqual([9, 10]);
});

test('al fallar no escribe nada en consola', () => {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {});
  usePlayersStore.setState({ players: [{ id: 1, nick: 'A', cards: [carta(11), carta(2)] }] });
  usePartidaStore.setState({ mesa: [carta(9)], mazo: [carta(3), carta(4)], turnoPlayer: 0, cardSelected: carta(11) });
  const { container } = render(<CartasMesa />);
  fireEvent.click(huecos(container)[0]); // antes de la 9 (-100): 1000 d.C. no cabe
  expect(usePartidaStore.getState().msn.text).toBe('ERROR :(');
  expect(log).not.toHaveBeenCalled();
});

test('con el mazo vacio un fallo no da error ni mete null en el mazo', () => {
  usePlayersStore.setState({ players: [{ id: 1, nick: 'A', cards: [carta(11), carta(2)] }] });
  usePartidaStore.setState({ mesa: [carta(9)], mazo: [], turnoPlayer: 0, cardSelected: carta(11) });
  const { container } = render(<CartasMesa />);
  expect(() => fireEvent.click(huecos(container)[0])).not.toThrow();
  expect(usePartidaStore.getState().mazo.map((c) => c.id)).toEqual([11]);
  expect(usePlayersStore.getState().players[0].cards.map((c) => c.id)).toEqual([2]);
});

test('una partida terminada no acepta jugadas', () => {
  usePlayersStore.setState({ players: [{ id: 1, nick: 'A', cards: [carta(11)] }] });
  usePartidaStore.setState({ mesa: [carta(9)], turnoPlayer: 0, cardSelected: carta(11), partidaTerminada: true });
  const { container } = render(<CartasMesa />);
  fireEvent.click(huecos(container)[1]); // despues de la 9: 1000 d.C. si cabria
  expect(usePartidaStore.getState().mesa).toHaveLength(1);
  expect(usePlayersStore.getState().players[0].cards).toHaveLength(1);
});
