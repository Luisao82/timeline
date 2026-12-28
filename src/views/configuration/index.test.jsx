import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { vi } from 'vitest';
import App from '../../App';
import usePartidaStore from '../../store/partida';

const INICIAL_PARTIDA = usePartidaStore.getState();

beforeEach(() => {
  usePartidaStore.setState(INICIAL_PARTIDA, true);
  window.history.pushState({}, '', '/Configuration');
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

test('los sliders guardan numeros y las etiquetas son <label>', () => {
  render(<App />);
  const dificultad = screen.getByRole('slider', { name: 'Cartas por fallo' });
  const nCartas = screen.getByRole('slider', { name: 'Cartas iniciales' });

  fireEvent.change(nCartas, { target: { value: '7' } });
  expect(usePartidaStore.getState().nCartas).toBe(7);

  fireEvent.change(dificultad, { target: { value: '3' } });
  expect(usePartidaStore.getState().cardsSteals).toBe(3);

  expect(screen.getByText('Cartas iniciales').tagName).toBe('LABEL');
  expect(screen.getByText('Cartas por fallo').tagName).toBe('LABEL');
  expect(dificultad).toHaveAccessibleDescription(/robas/);
  expect(nCartas).toHaveAccessibleDescription(/al empezar/);
});
