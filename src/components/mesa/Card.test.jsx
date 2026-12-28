import { render, fireEvent } from '@testing-library/react';
import { CartaFlotante, CartaMano, CartaMesa, CartaTitulo } from './Card';

const carta = { id: 21, year: '1783', yearShow: '1783', title: 'Globo Aerostático', description: 'Descripción del globo', img: 'cartas/21.svg' };
const caja = { left: 0, top: 0, width: 112, height: 144 };

const VISTAS = [
  ['mano', (c) => <CartaMano carta={c} />],
  ['mazo y elegida', (c) => <CartaTitulo carta={c} />],
  ['flotante', (c) => <CartaFlotante carta={c} caja={caja} />],
];
const imagen = (container) => container.querySelector('img');
const reloj = (container) => container.querySelector('svg');

test.each([...VISTAS, ['línea de tiempo', (c) => <CartaMesa carta={c} />]])('%s: muestra la ilustración como adorno', (_, vista) => {
  const { container } = render(vista(carta));
  expect(imagen(container)).toHaveAttribute('src', `${import.meta.env.BASE_URL}cartas/21.svg`);
  expect(imagen(container)).toHaveAttribute('alt', '');
  expect(imagen(container)).toHaveAttribute('draggable', 'false');
  expect(imagen(container)).toHaveAttribute('decoding', 'async');
  expect(reloj(container)).toBeNull();
});

test.each(VISTAS)('%s: sin ilustración deja el reloj', (_, vista) => {
  const { container } = render(vista({ ...carta, img: '' }));
  expect(imagen(container)).toBeNull();
  expect(reloj(container)).toBeInTheDocument();
});

test.each(VISTAS)('%s: si la ilustración no carga vuelve al reloj', (_, vista) => {
  const { container } = render(vista(carta));
  fireEvent.error(imagen(container));
  expect(imagen(container)).toBeNull();
  expect(reloj(container)).toBeInTheDocument();
});

test('una ilustración que falla no impide mostrar la de la carta siguiente', () => {
  const { container, rerender } = render(<CartaTitulo carta={carta} />);
  fireEvent.error(imagen(container));
  rerender(<CartaTitulo carta={{ ...carta, id: 1, img: 'cartas/1.svg' }} />);
  expect(imagen(container)).toHaveAttribute('src', `${import.meta.env.BASE_URL}cartas/1.svg`);
});

test('línea de tiempo: sin ilustración, o si no carga, quedan solo los textos', () => {
  const { container, rerender } = render(<CartaMesa carta={{ ...carta, img: '' }} />);
  expect(imagen(container)).toBeNull();
  rerender(<CartaMesa carta={carta} />);
  fireEvent.error(imagen(container));
  expect(imagen(container)).toBeNull();
  expect(container).toHaveTextContent('1783Globo AerostáticoDescripción del globo');
});
