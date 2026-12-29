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
    if (tema.porOrden) expect(c.yearShow, c.title).toMatch(/^Año \d+$/);
    else expect(c.yearShow, c.title).toBe(anio < 0 ? `${-anio} a.C.` : String(anio));
    expect(c.description, c.title).not.toBe('');
    expect(c.img, c.title).toBe(`cartas/${c.id}.svg`);
    expect(existsSync(`public/${c.img}`), c.img).toBe(true);
  });
  expect(existsSync(`public/${tema.portada}`)).toBe(true);
});

test('un tema desconocido usa el inicial', () => {
  expect(buscarTema('no-existe').id).toBe(TEMA_INICIAL);
});

test('en las batallas, el orden de la historia nunca contradice al año', () => {
  const { cartas } = buscarTema('batallas');
  const enOrden = [...cartas].sort((a, b) => Number(a.year) - Number(b.year)).map((c) => Number(c.yearShow.slice(4)));
  expect(enOrden).toEqual([...enOrden].sort((a, b) => a - b));
});

test('las batallas solo comparten puesto cuando no hay un orden claro', () => {
  const { cartas } = buscarTema('batallas');
  const repetidas = cartas.filter((c) => cartas.some((o) => o !== c && o.year === c.year)).map((c) => c.id);
  expect(repetidas).toEqual([447, 448]); // Metal Cooler y Broly
});
