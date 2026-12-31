import { StrictMode } from 'react';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { vi } from 'vitest';
import App from './App';
import usePartidaStore from './store/partida';
import usePlayersStore from './store/players';
import cine from './assets/cine.json';
import videojuegos from './assets/videojuegos.json';

const INICIAL_PARTIDA = usePartidaStore.getState();
const INICIAL_PLAYERS = usePlayersStore.getState();

const irA = (ruta) => window.history.pushState({}, '', ruta);
const elegirJugadores = (n) => fireEvent.click(screen.getByRole('button', { name: n === 1 ? '1 jugador' : `${n} jugadores` }));
const escribirNick = (i, texto) => fireEvent.change(screen.getAllByRole('textbox')[i - 1], { target: { value: texto } });
const pulsarSeguir = () => fireEvent.click(screen.getByRole('button', { name: 'Elegir tema' }));
const elegirTema = (nombre = /^Inventos/) => fireEvent.click(screen.getByRole('button', { name: nombre }));
const pulsarJugar = () => {
  pulsarSeguir();
  elegirTema();
};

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
  expect(screen.getByRole('heading', { name: '¿Cuántos jugadores?' })).toBeInTheDocument();
});

test('una partida se inicia desde la pantalla de inicio con nicks sin espacios', () => {
  render(<App />);
  elegirJugadores(2);
  escribirNick(1, ' Ana ');
  escribirNick(2, 'Luis');
  pulsarJugar();

  expect(window.location.pathname).toBe('/Partida');
  expect(screen.getByRole('region', { name: 'Línea de tiempo' })).toBeInTheDocument();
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
  pulsarJugar();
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
  pulsarJugar();
  expect(window.location.pathname).toBe('/Partida');
  unmount();

  irA('/');
  render(<App />);
  elegirJugadores(3);
  escribirNick(1, 'Ana');
  escribirNick(2, 'Luis');
  escribirNick(3, 'Eva');
  pulsarJugar();

  expect(usePlayersStore.getState().players).toHaveLength(3);
  expect(usePlayersStore.getState().players.map((j) => j.cards.length)).toEqual([5, 5, 5]);
  comprobarTodasLasCartas();
});

test('no se inicia con un nick vacio o solo con espacios, y dice cual falta', () => {
  const alerta = vi.spyOn(window, 'alert').mockImplementation(() => {});
  render(<App />);
  elegirJugadores(2);
  escribirNick(1, 'Ana');
  escribirNick(2, '   ');
  pulsarSeguir();
  expect(window.location.pathname).toBe('/');
  expect(usePlayersStore.getState().players).toHaveLength(0);
  expect(screen.getByRole('alert')).toHaveTextContent('Faltan nombres: jugador 2.');
  const campo = screen.getByLabelText('Jugador 2');
  expect(campo).toHaveAccessibleDescription('Falta el nombre del jugador 2.');
  expect(campo).toBeInvalid();
  expect(campo).toHaveFocus();
  expect(screen.getByLabelText('Jugador 1')).toBeValid();
  expect(alerta).not.toHaveBeenCalled();

  escribirNick(2, 'Luis');
  pulsarJugar();
  expect(window.location.pathname).toBe('/Partida');
});

test('no se inicia sin escribir ningun nick', () => {
  const alerta = vi.spyOn(window, 'alert').mockImplementation(() => {});
  render(<App />);
  elegirJugadores(1);
  pulsarSeguir();
  expect(screen.getByText('Falta el nombre del jugador 1.')).toBeInTheDocument();
  expect(window.location.pathname).toBe('/');
  expect(alerta).not.toHaveBeenCalled();
});

test('Atrás vuelve a elegir el numero de jugadores', () => {
  render(<App />);
  elegirJugadores(3);
  fireEvent.click(screen.getByRole('button', { name: 'Atrás' }));
  expect(screen.getByRole('heading', { name: '¿Cuántos jugadores?' })).toBeInTheDocument();
});

test('se puede jugar al tema Cine: solo reparte peliculas y explica que cuenta el estreno original', () => {
  render(<App />);
  elegirJugadores(2);
  escribirNick(1, 'Ana');
  escribirNick(2, 'Luis');
  pulsarSeguir();
  expect(screen.getByRole('heading', { name: '¿A qué jugamos?' })).toBeInTheDocument();
  elegirTema(/^Cine/);

  expect(window.location.pathname).toBe('/Partida');
  const s = usePartidaStore.getState();
  const cartas = [...s.mazo, ...s.mesa, ...usePlayersStore.getState().players.flatMap((j) => j.cards)];
  expect(cartas.map((c) => c.id).sort((a, b) => a - b)).toEqual(cine.cartas.map((c) => c.id));
  expect(screen.getByRole('heading', { name: /Año de estreno original/ })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Menú' }));
  expect(screen.getByRole('dialog')).toHaveTextContent('primer estreno de la película en cualquier país');
});

test('volver atras desde el tema conserva los nombres', () => {
  render(<App />);
  elegirJugadores(2);
  escribirNick(1, 'Ana');
  escribirNick(2, 'Luis');
  pulsarSeguir();
  fireEvent.click(screen.getByRole('button', { name: 'Atrás' }));
  expect(screen.getAllByRole('textbox').map((c) => c.value)).toEqual(['Ana', 'Luis']);
});

test('el tema Videojuegos reparte solo juegos y explica que cuenta la primera version', () => {
  render(<App />);
  elegirJugadores(1);
  escribirNick(1, 'Ana');
  pulsarSeguir();
  elegirTema(/^Videojuegos/);
  const s = usePartidaStore.getState();
  const cartas = [...s.mazo, ...s.mesa, ...usePlayersStore.getState().players.flatMap((j) => j.cards)];
  expect(cartas.map((c) => c.id).sort((a, b) => a - b)).toEqual(videojuegos.cartas.map((c) => c.id));
  expect(screen.getByRole('heading', { name: /Año del primer lanzamiento/ })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Menú' }));
  expect(screen.getByRole('dialog')).toHaveTextContent('primera versión que salió');
});

test('se pueden mezclar varios temas, y al volver a elegir siguen marcados', () => {
  const { unmount } = render(<App />);
  elegirJugadores(1);
  escribirNick(1, 'Ana');
  pulsarSeguir();
  fireEvent.click(screen.getByRole('button', { name: 'Mezclar varios temas' }));
  expect(screen.queryByRole('checkbox', { name: /Batallas/ })).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('checkbox', { name: /^Cine/ }));
  expect(screen.getByRole('button', { name: 'Marca al menos 2 temas' })).toBeDisabled();
  fireEvent.click(screen.getByRole('checkbox', { name: /^Videojuegos/ }));
  // Los dos temas ponen tantas cartas como tenga el más pequeño.
  const porTema = Math.min(cine.cartas.length, videojuegos.cartas.length);
  const [mayor, tipoMayor] = cine.cartas.length > videojuegos.cartas.length ? [cine, 'Película'] : [videojuegos, 'Videojuego'];
  fireEvent.click(screen.getByRole('button', { name: `Jugar con ${porTema * 2} cartas` }));

  expect(window.location.pathname).toBe('/Partida');
  const s = usePartidaStore.getState();
  const mano = usePlayersStore.getState().players[0].cards;
  const cartas = [...s.mazo, ...s.mesa, ...mano];
  const deTema = (tema) => cartas.filter((c) => tema.cartas.some((t) => t.id === c.id));
  expect(new Set(cartas.map((c) => c.id)).size).toBe(porTema * 2);
  expect(deTema(cine)).toHaveLength(porTema);
  expect(deTema(videojuegos)).toHaveLength(porTema);
  // Otra partida saca otras cartas del tema mayor (que coincidan todas es imposible en la práctica).
  const antes = deTema(mayor).map((c) => c.id);
  s.getCards();
  expect(usePartidaStore.getState().mazo).toHaveLength(porTema * 2);
  expect(usePartidaStore.getState().mazo.filter((c) => c.tipo === tipoMayor).every((c) => antes.includes(c.id))).toBe(false);
  expect(screen.getByRole('button', { name: `${mano[0].title} ${mano[0].tipo}` })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Menú' }));
  expect(screen.getByRole('dialog')).toHaveTextContent('Cine, año de estreno original; Videojuegos, año del primer lanzamiento.');
  unmount();

  irA('/');
  render(<App />);
  elegirJugadores(1);
  escribirNick(1, 'Ana');
  pulsarSeguir();
  fireEvent.click(screen.getByRole('button', { name: 'Mezclar varios temas' }));
  expect(screen.getAllByRole('checkbox', { checked: true })).toHaveLength(2);
});
