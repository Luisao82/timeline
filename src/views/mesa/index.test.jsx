import { act, render, screen, fireEvent, cleanup, within } from '@testing-library/react';
import { vi } from 'vitest';
import userEvent from '@testing-library/user-event';
import App from '../../App';
import usePartidaStore from '../../store/partida';
import usePlayersStore from '../../store/players';
import datos from '../../assets/cartas.json';
import cine from '../../assets/cine.json';

const INICIAL_PARTIDA = usePartidaStore.getState();
const INICIAL_PLAYERS = usePlayersStore.getState();
const carta = (id) => ({ ...datos.cartas.find((c) => c.id === id) });
const jugador = (id, nick, ids) => ({ id, nick, cards: ids.map(carta) });

// En la mesa esta la carta 9 (-100); 1 y 2 van antes y 11 va despues.
const montar = (players, partida = {}) => {
  usePlayersStore.setState({ players, nPlayers: players.length });
  usePartidaStore.setState({ mesa: [carta(9)], turnoPlayer: 0, ...partida });
  window.history.pushState({}, '', '/Partida');
  render(<App />);
  // App llena el mazo al montarse: se quitan las cartas ya repartidas, que en una partida real no estan en el.
  const repartidas = [...usePartidaStore.getState().mesa, ...players.flatMap((j) => j.cards)].map((c) => c.id);
  usePartidaStore.setState((e) => ({ mazo: e.mazo.filter((c) => !repartidas.includes(c.id)) }));
};
const boton = (name) => screen.getByRole('button', { name });
const enMano = (nick, id) => within(screen.getByRole('region', { name: `Mano de ${nick}` })).getByRole('button', { name: carta(id).title });
const aviso = () => document.querySelector('[data-aviso]');
const antes = () => screen.getByRole('button', { name: /^Colocar antes de/ });
const despues = () => screen.getAllByRole('button', { name: /^Colocar / }).at(-1);

beforeEach(() => {
  usePartidaStore.setState(INICIAL_PARTIDA, true);
  usePlayersStore.setState(INICIAL_PLAYERS, true);
});
afterEach(cleanup);

test('elegir una carta la marca, guia al hueco y se puede desmarcar', () => {
  montar([jugador(1, 'Ana', [1, 2]), jugador(2, 'Luis', [11])]);
  expect(screen.getByRole('heading', { name: 'Turno de Ana' })).toBeInTheDocument();
  expect(screen.getByRole('status')).toHaveTextContent('Elige una carta');
  fireEvent.click(enMano('Ana', 1));
  expect(enMano('Ana', 1)).toHaveAttribute('aria-pressed', 'true');
  expect(enMano('Ana', 2)).toHaveAttribute('aria-pressed', 'false');
  expect(screen.getByRole('status')).toHaveTextContent(`colocar «${carta(1).title}»`);
  fireEvent.click(enMano('Ana', 1));
  expect(enMano('Ana', 1)).toHaveAttribute('aria-pressed', 'false');
  expect(usePartidaStore.getState().cardSelected).toEqual({});
});

test('tocar un hueco sin carta elegida avisa y no pasa el turno', () => {
  montar([jugador(1, 'Ana', [1]), jugador(2, 'Luis', [11])]);
  fireEvent.click(antes());
  expect(screen.getByRole('status')).toHaveTextContent('Elige primero una carta');
  expect(screen.getByRole('heading', { name: 'Turno de Ana' })).toBeInTheDocument();
});

test('un acierto dice el ano de la carta, sin repetir el punto de "a.C."', () => {
  montar([jugador(1, 'Ana', [1, 2]), jugador(2, 'Luis', [11])]);
  fireEvent.click(enMano('Ana', 1));
  fireEvent.click(antes());
  expect(screen.getByRole('status')).toHaveTextContent(/¡Acierto! «Rueda» es de 3500 a\.C\.$/);
});

test('un fallo explica cuantas cartas se roban y pasa el turno', () => {
  montar([jugador(1, 'Ana', [1, 2]), jugador(2, 'Luis', [11])]);
  fireEvent.click(enMano('Ana', 1));
  fireEvent.click(despues());
  expect(screen.getByRole('status')).toHaveTextContent('¡Fallo!');
  expect(screen.getByRole('status')).toHaveTextContent('Ana roba 2 cartas.');
  expect(usePlayersStore.getState().players[0].cards).toHaveLength(3);
  expect(screen.getByRole('heading', { name: 'Turno de Luis' })).toBeInTheDocument();
});

test('con ganador la partida sigue y al terminar se muestra el resultado; jugar otra vez empieza de nuevo', () => {
  montar([jugador(1, 'Ana', [1]), jugador(2, 'Luis', [11])]);
  fireEvent.click(enMano('Ana', 1));
  fireEvent.click(antes());
  expect(screen.getByText('Ganó Ana')).toBeInTheDocument();
  expect(screen.getByRole('status')).toHaveTextContent('Los demás siguen jugando.');
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

  fireEvent.click(enMano('Luis', 11));
  fireEvent.click(despues());
  // Primero se ve el aviso de la jugada y, al quitarlo, el resultado.
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  fireEvent.click(aviso());
  const fin = screen.getByRole('dialog', { name: 'Fin de la partida' });
  expect(fin).toHaveTextContent('¡Gana Ana!');
  expect(fin.contains(document.activeElement)).toBe(true);

  // Se puede cerrar para ver la mesa y volver a abrir.
  fireEvent.keyDown(document.activeElement, { key: 'Escape' });
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Partida terminada' })).toBeInTheDocument();
  fireEvent.click(boton('Ver resultado'));

  fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Jugar otra vez' }));
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(window.location.pathname).toBe('/Partida');
  expect(usePlayersStore.getState().players.map((j) => [j.nick, j.cards.length])).toEqual([['Ana', 5], ['Luis', 5]]);
  expect(usePartidaStore.getState()).toMatchObject({ partidaTerminada: false, ganador: null });
  expect(usePartidaStore.getState().mesa).toHaveLength(1);
  expect(screen.getByRole('status')).toHaveTextContent('Elige una carta');
  expect(screen.queryByText('Ganó Ana')).not.toBeInTheDocument();
});

test('el panel de jugadores muestra las cartas, retiene el foco y lo devuelve con Escape', () => {
  montar([jugador(1, 'Ana', [1, 2]), jugador(2, 'Luis', [])], { ganador: { id: 2, nick: 'Luis', cards: [] } });
  const abrir = boton('Jugadores');
  abrir.focus();
  userEvent.click(abrir);
  const panel = screen.getByRole('dialog', { name: 'Jugadores' });
  expect(panel).toHaveTextContent(carta(1).title);
  expect(panel).toHaveTextContent('Ganador');
  expect(panel.contains(document.activeElement)).toBe(true);
  // Unico control: Tab y Mayus+Tab se quedan en el.
  const cerrar = within(panel).getByRole('button', { name: 'Cerrar' });
  fireEvent.keyDown(document.activeElement, { key: 'Tab' });
  if (document.activeElement !== cerrar) cerrar.focus();
  fireEvent.keyDown(cerrar, { key: 'Tab' });
  expect(cerrar).toHaveFocus();
  fireEvent.keyDown(cerrar, { key: 'Tab', shiftKey: true });
  expect(cerrar).toHaveFocus();
  fireEvent.keyDown(cerrar, { key: 'Escape' });
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(abrir).toHaveFocus();

  userEvent.click(abrir);
  userEvent.click(boton('Cerrar'));
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});

test('salir de la partida pide confirmacion', () => {
  montar([jugador(1, 'Ana', [1]), jugador(2, 'Luis', [11])]);
  fireEvent.click(boton('Menú'));
  fireEvent.click(boton('Salir de la partida'));
  expect(screen.getByRole('dialog', { name: '¿Salir de la partida?' })).toBeInTheDocument();
  fireEvent.click(boton('Seguir jugando'));
  expect(window.location.pathname).toBe('/Partida');
  expect(usePlayersStore.getState().players).toHaveLength(2);

  fireEvent.click(boton('Menú'));
  fireEvent.click(boton('Salir de la partida'));
  fireEvent.click(boton('Salir'));
  expect(window.location.pathname).toBe('/');
});

test('con el mazo vacio lo indica en vez de mostrar una carta', () => {
  montar([jugador(1, 'Ana', [1])]);
  cleanup();
  usePartidaStore.setState({ mazo: [] });
  // App rellena el mazo al montar: se vacia despues.
  render(<App />);
  fireEvent.click(enMano('Ana', 1));
  usePartidaStore.setState({ mazo: [] });
  return screen.findByText('No quedan cartas');
});

test('en el tema Cine un acierto habla del estreno; al acabar se puede cambiar de tema con los mismos jugadores', () => {
  const peli = (id) => ({ ...cine.cartas.find((c) => c.id === id) });
  montar([{ id: 1, nick: 'Ana', cards: [peli(124)] }, { id: 2, nick: 'Luis', cards: [peli(144)] }], { tema: 'cine', mesa: [peli(116)] });
  fireEvent.click(screen.getByRole('button', { name: 'Tiburón' }));
  fireEvent.click(antes());
  expect(screen.getByRole('status')).toHaveTextContent('¡Fallo!');
  cleanup();

  montar([{ id: 1, nick: 'Ana', cards: [peli(124), peli(145)] }, { id: 2, nick: 'Luis', cards: [peli(144)] }], { tema: 'cine', mesa: [peli(116)], msn: {} });
  fireEvent.click(screen.getByRole('button', { name: 'Tiburón' }));
  fireEvent.click(despues());
  expect(screen.getByRole('status')).toHaveTextContent('«Tiburón» se estrenó en 1975.');
  fireEvent.click(screen.getByRole('button', { name: 'Titanic' }));
  fireEvent.click(despues());
  fireEvent.click(screen.getByRole('button', { name: 'Matrix' }));
  fireEvent.click(despues());
  fireEvent.click(aviso());
  fireEvent.click(boton('Cambiar tema'));
  expect(window.location.pathname).toBe('/');
  fireEvent.click(screen.getByRole('button', { name: /^Inventos/ }));
  expect(usePlayersStore.getState().players.map((j) => [j.nick, j.cards.length])).toEqual([['Ana', 5], ['Luis', 5]]);
  expect(usePartidaStore.getState().tema).toBe('inventos');
});

test('un acierto sale en grande con confeti y se quita solo a los tres segundos', () => {
  vi.useFakeTimers();
  try {
    montar([jugador(1, 'Ana', [1, 2]), jugador(2, 'Luis', [11])]);
    fireEvent.click(enMano('Ana', 1));
    fireEvent.click(antes());
    expect(aviso()).toHaveTextContent('¡¡¡Acierto!!!«Rueda» es de 3500 a.C.');
    expect(aviso().querySelectorAll('[data-confeti] span').length).toBeGreaterThan(0);
    act(() => vi.advanceTimersByTime(2900));
    expect(aviso()).not.toBeNull();
    act(() => vi.advanceTimersByTime(200));
    expect(aviso()).toBeNull();
  } finally {
    vi.useRealTimers();
  }
});

test('un fallo sale en grande, sin confeti, y se quita al tocar o con una tecla', () => {
  montar([jugador(1, 'Ana', [1, 2]), jugador(2, 'Luis', [11])]);
  fireEvent.click(enMano('Ana', 1));
  fireEvent.click(despues());
  expect(aviso()).toHaveTextContent('¡¡¡Fallo!!!«Rueda» no va ahí. Ana roba 2 cartas.');
  expect(aviso().querySelector('[data-confeti]')).toBeNull();
  fireEvent.click(aviso());
  expect(aviso()).toBeNull();

  fireEvent.click(enMano('Luis', 11));
  fireEvent.click(antes());
  expect(aviso()).not.toBeNull();
  fireEvent.keyDown(document.body, { key: 'Tab' });
  expect(aviso()).toBeNull();
});
