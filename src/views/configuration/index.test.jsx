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
  const [dificultad, nCartas] = screen.getAllByRole('slider');

  fireEvent.change(nCartas, { target: { value: '7' } });
  expect(usePartidaStore.getState().nCartas).toBe(7);

  fireEvent.change(dificultad, { target: { value: '3' } });
  expect(usePartidaStore.getState().cardsSteals).toBe(3);

  expect(screen.getByText('Nº Cards').tagName).toBe('LABEL');
  expect(screen.getByText('Dificult').tagName).toBe('LABEL');
});
