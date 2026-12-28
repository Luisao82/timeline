import { existsSync } from 'node:fs';
import TEMAS, { TEMA_INICIAL, buscarTema } from '.';

const todas = TEMAS.flatMap((t) => t.cartas);

test('las cartas de todos los temas tienen id unico', () => {
  expect(new Set(todas.map((c) => c.id)).size).toBe(todas.length);
});

test.each(TEMAS.map((t) => [t.nombre, t]))('%s: cartas suficientes, completas, sin repetir y con ilustracion', (_, tema) => {
  expect(tema.cartas.length).toBeGreaterThanOrEqual(45);
  expect(new Set(tema.cartas.map((c) => c.title.toLowerCase())).size).toBe(tema.cartas.length);
  tema.cartas.forEach((c) => {
    const anio = Number(c.year);
    expect(Number.isInteger(anio), c.title).toBe(true);
    expect(c.yearShow, c.title).toBe(anio < 0 ? `${-anio} a.C.` : String(anio));
    expect(c.description, c.title).not.toBe('');
    expect(c.img, c.title).toBe(`cartas/${c.id}.svg`);
    expect(existsSync(`public/${c.img}`), c.img).toBe(true);
  });
  expect(existsSync(`public/${tema.portada}`)).toBe(true);
});

test('un tema desconocido usa el inicial', () => {
  expect(buscarTema('no-existe').id).toBe(TEMA_INICIAL);
});
