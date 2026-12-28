import { StrictMode } from 'react';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { vi } from 'vitest';
import App from './App';
import usePartidaStore from './store/partida';
import usePlayersStore from './store/players';

const INICIAL_PARTIDA = usePartidaStore.getState();
const INICIAL_PLAYERS = usePlayersStore.getState();

const irA = (ruta) => window.history.pushState({}, '', ruta);
const elegirJugadores = (n) => fireEvent.click(screen.getByRole('button', { name: String(n) }));
const escribirNick = (i, texto) => fireEvent.change(screen.getAllByRole('textbox')[i - 1], { target: { value: texto } });
const pulsarPlay = () => fireEvent.click(screen.getByRole('button', { name: 'Play' }));

// Comprueba que mazo + mesa + manos son las 57 cartas de id unico.
const comprobarTodasLasCartas = () => {
  const s = usePartidaStore.getState();
  const cartas = [...s.mazo, ...s.mesa, ...usePlayersStore.getState().players.flatMap((j) => j.cards)];
  expect(cartas).toHaveLength(57);
  expect(new Set(cartas.map((c) => c.id)).size).toBe(57);
};

beforeEach(() => {
  usePartidaStore.setState(INICIAL_PARTIDA, true);
  usePlayersStore.setState(INICIAL_PLAYERS, true);
  irA('/');
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

test('entrar directamente en /Partida redirige a la pantalla de inicio', () => {
  irA('/Partida');
  render(<App />);
  expect(window.location.pathname).toBe('/');
  expect(screen.getByText('Number of players')).toBeInTheDocument();
});

test('una partida se inicia desde la pantalla de inicio con nicks sin espacios', () => {
  render(<App />);
  elegirJugadores(2);
  escribirNick(1, ' Ana ');
  escribirNick(2, 'Luis');
  pulsarPlay();

  expect(window.location.pathname).toBe('/Partida');
  expect(screen.getByText('BOARD CARDS')).toBeInTheDocument();
  const jugadores = usePlayersStore.getState().players;
  expect(jugadores.map((j) => j.nick)).toEqual(['Ana', 'Luis']);
  expect(jugadores.map((j) => j.cards.length)).toEqual([5, 5]);
  expect(usePlayersStore.getState().nPlayers).toBe(2);
  expect(usePartidaStore.getState().mesa).toHaveLength(1);
  comprobarTodasLasCartas();
});

test('con StrictMode (efectos dobles) la partida no duplica el mazo ni queda a medias', () => {
  render(<StrictMode><App /></StrictMode>);
  elegirJugadores(2);
  escribirNick(1, 'Ana');
  escribirNick(2, 'Luis');
  pulsarPlay();
  expect(window.location.pathname).toBe('/Partida');
  expect(usePlayersStore.getState().players).toHaveLength(2);
  expect(usePartidaStore.getState().mesa).toHaveLength(1);
  comprobarTodasLasCartas();
});

test('volver a / y empezar otra partida no acumula jugadores ni cartas', () => {
  const { unmount } = render(<App />);
  elegirJugadores(2);
  escribirNick(1, 'Ana');
  escribirNick(2, 'Luis');
  pulsarPlay();
  expect(window.location.pathname).toBe('/Partida');
  unmount();

  irA('/');
  render(<App />);
  elegirJugadores(3);
  escribirNick(1, 'Ana');
  escribirNick(2, 'Luis');
  escribirNick(3, 'Eva');
  pulsarPlay();

  expect(usePlayersStore.getState().players).toHaveLength(3);
  expect(usePlayersStore.getState().players.map((j) => j.cards.length)).toEqual([5, 5, 5]);
  comprobarTodasLasCartas();
});

test('no se inicia con un nick vacio o solo con espacios', () => {
  const alerta = vi.spyOn(window, 'alert').mockImplementation(() => {});
  render(<App />);
  elegirJugadores(2);
  escribirNick(1, 'Ana');
  escribirNick(2, '   ');
  pulsarPlay();
  expect(alerta).toHaveBeenCalledTimes(1);
  expect(window.location.pathname).toBe('/');
});

test('no se inicia sin escribir ningun nick', () => {
  const alerta = vi.spyOn(window, 'alert').mockImplementation(() => {});
  render(<App />);
  elegirJugadores(1);
  pulsarPlay();
  expect(alerta).toHaveBeenCalledTimes(1);
  expect(window.location.pathname).toBe('/');
});
