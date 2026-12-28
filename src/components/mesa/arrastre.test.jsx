import { render, screen, fireEvent, cleanup, act } from '@testing-library/react';
import Mesa from '../../views/mesa';
import { MemoryRouter } from 'react-router-dom';
import { buscarHueco } from './useArrastre';
import useArrastreStore from '../../store/arrastre';
import usePartidaStore from '../../store/partida';
import usePlayersStore from '../../store/players';
import datos from '../../assets/cartas.json';

const INICIAL_PARTIDA = usePartidaStore.getState();
const INICIAL_PLAYERS = usePlayersStore.getState();
const carta = (id) => ({ ...datos.cartas.find((c) => c.id === id) });
const caja = (left, top, width, height) => ({ left, top, width, height, right: left + width, bottom: top + height, x: left, y: top });

// jsdom no maqueta: linea de tiempo en y 0-200 con huecos en x 0-50 y 200-250; mano en y 400-500.
const medidas = function () {
  if (this.hasAttribute('data-hueco')) {
    return caja([...document.querySelectorAll('[data-hueco]')].indexOf(this) * 200, 50, 50, 100);
  }
  if (this.matches('section') && this.querySelector('[data-hueco]')) return caja(0, 0, 600, 200);
  return caja(0, 400, 100, 100);
};

const mano = (id) => screen.getByRole('button', { name: carta(id).title });
const puntero = (tipo, el, x, y, extra = {}) =>
  fireEvent(el, Object.assign(new MouseEvent(tipo, { bubbles: true, cancelable: true, button: 0, clientX: x, clientY: y }), { pointerId: 1, isPrimary: true, pointerType: 'mouse', ...extra }));
const coger = (id, x, y, extra) => {
  puntero('pointerdown', mano(id), 50, 450, extra);
  puntero('pointermove', window, x, y, extra);
};
const ids = () => ({
  mesa: usePartidaStore.getState().mesa.map((c) => c.id),
  mano: usePlayersStore.getState().players[0].cards.map((c) => c.id),
  turno: usePartidaStore.getState().turnoPlayer,
});
const INTACTA = { mesa: [9], mano: [1, 2], turno: 0 };

beforeEach(() => {
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(medidas);
  usePartidaStore.setState({ ...INICIAL_PARTIDA, mesa: [carta(9)], mazo: [carta(3), carta(4), carta(5)] }, true);
  usePlayersStore.setState({
    ...INICIAL_PLAYERS,
    players: [{ id: 1, nick: 'Ana', cards: [carta(1), carta(2)] }, { id: 2, nick: 'Luis', cards: [carta(11)] }],
  }, true);
  render(<MemoryRouter><Mesa /></MemoryRouter>);
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

test('buscarHueco da el hueco mas cercano a su alcance y null fuera de la linea', () => {
  const linea = caja(0, 0, 900, 200);
  const huecos = [caja(0, 50, 50, 100), caja(200, 50, 50, 100)];
  expect(buscarHueco(10, 100, linea, huecos)).toBe(-1);
  expect(buscarHueco(120, 100, linea, huecos)).toBe(-1);
  expect(buscarHueco(130, 100, linea, huecos)).toBe(0);
  expect(buscarHueco(700, 100, linea, huecos)).toBeNull(); // dentro, pero lejos de todos
  expect(buscarHueco(10, 201, linea, huecos)).toBeNull();
  expect(buscarHueco(-1, 100, linea, huecos)).toBeNull();
});

test('soltar en el hueco correcto coloca la carta y pasa el turno', () => {
  coger(1, 20, 100);
  expect(screen.getByRole('status')).toHaveTextContent(`Suéltala en un hueco + para colocar «${carta(1).title}»`);
  expect(document.querySelector('[data-flotante]')).toHaveTextContent(carta(1).title);
  expect(document.querySelectorAll('[data-destino]')).toHaveLength(1);
  expect(screen.getByRole('button', { name: /^Colocar antes de/ })).toHaveAttribute('data-destino');
  puntero('pointerup', window, 20, 100);
  expect(ids()).toEqual({ mesa: [1, 9], mano: [2], turno: 1 });
  expect(screen.getByRole('status')).toHaveTextContent('¡Correcto!');
  expect(document.querySelector('[data-flotante]')).toBeNull();
  expect(useArrastreStore.getState()).toEqual({ arrastrando: false, destino: null });
});

test('soltar en un hueco equivocado cuenta como fallo', () => {
  coger(1, 220, 100);
  puntero('pointerup', window, 220, 100);
  expect(ids()).toEqual({ mesa: [9], mano: [2, 3, 4], turno: 1 });
  expect(screen.getByRole('status')).toHaveTextContent('Ana roba 2 cartas.');
});

test.each([
  ['soltar fuera de la linea de tiempo', () => puntero('pointerup', window, 300, 300)],
  ['soltar dentro pero lejos de los huecos', () => puntero('pointerup', window, 500, 100)],
  ['cancelar el gesto', () => puntero('pointercancel', window, 20, 100)],
  ['pulsar Escape', () => fireEvent.keyDown(window, { key: 'Escape' })],
])('%s devuelve la carta a la mano sin perder el turno', (_, acabar) => {
  coger(1, 20, 100);
  acabar();
  expect(ids()).toEqual(INTACTA);
  expect(usePartidaStore.getState().cardSelected).toEqual({});
  expect(document.querySelector('[data-flotante]')).toBeNull();
  expect(document.querySelector('[data-destino]')).toBeNull();
  // Ya no hay gesto: soltar despues no juega nada
  puntero('pointerup', window, 20, 100);
  expect(ids()).toEqual(INTACTA);
});

test('un toque sin arrastrar no elige la carta y explica que hay que arrastrarla', () => {
  puntero('pointerdown', mano(1), 50, 450);
  puntero('pointerup', window, 52, 451);
  fireEvent.click(mano(1), { detail: 1 });
  expect(mano(1)).toHaveAttribute('aria-pressed', 'false');
  expect(screen.getByRole('status')).toHaveTextContent('Arrastra la carta');
});

test('el clic que sigue a un arrastre no cambia el aviso', () => {
  coger(1, 300, 300);
  puntero('pointerup', window, 300, 300);
  fireEvent.click(mano(1), { detail: 1 });
  expect(screen.getByRole('status')).toHaveTextContent('Elige una carta');
});

test('con el dedo, un gesto horizontal en una mano que no cabe la desplaza en vez de coger la carta', () => {
  const fila = mano(1).closest('[data-fila]');
  Object.defineProperty(fila, 'scrollWidth', { value: 900, configurable: true });
  coger(1, 90, 445, { pointerType: 'touch' });
  expect(useArrastreStore.getState().arrastrando).toBe(false);
  puntero('pointercancel', window, 90, 445, { pointerType: 'touch' });
  coger(1, 55, 400, { pointerType: 'touch' });
  expect(useArrastreStore.getState().arrastrando).toBe(true);
});

test('un segundo dedo no interfiere con el arrastre', () => {
  coger(1, 20, 100);
  puntero('pointerdown', mano(2), 50, 450, { pointerId: 2, isPrimary: false });
  puntero('pointerup', window, 300, 300, { pointerId: 2, isPrimary: false });
  expect(useArrastreStore.getState().arrastrando).toBe(true);
  puntero('pointerup', window, 20, 100);
  expect(ids().mesa).toEqual([1, 9]);
});

test('si la mesa se cierra durante el arrastre no queda nada pendiente', () => {
  coger(1, 20, 100);
  act(() => cleanup());
  expect(useArrastreStore.getState()).toEqual({ arrastrando: false, destino: null });
  puntero('pointerup', window, 20, 100);
  expect(ids()).toEqual(INTACTA);
});
