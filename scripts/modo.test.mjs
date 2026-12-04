import test from 'node:test';
import assert from 'node:assert/strict';
import { decidir, leerConfig } from './modo.mjs';

const cfg = { ...leerConfig(), modo: 'auto' };
const en = (fecha, boton = '', c = cfg) => decidir({ ahora: new Date(fecha), boton, cfg: c });

test('16-dic 23:59:59 sigue la oferta', () => assert.equal(en('2026-12-16T23:59:59-06:00'), 'navidad'));
test('17-dic 00:00 se quita la oferta', () => assert.equal(en('2026-12-17T00:00:00-06:00'), 'navidad-sin-oferta'));
test('25-dic 23:59:59 sigue la temporada', () => assert.equal(en('2026-12-25T23:59:59-06:00'), 'navidad-sin-oferta'));
test('26-dic 00:00 queda la página definitiva', () => assert.equal(en('2026-12-26T00:00:00-06:00'), 'normal'));
test('el reloj del servidor va en UTC y no se adelanta', () => assert.equal(en('2026-12-26T05:59:00Z'), 'navidad-sin-oferta'));
test('el botón manda sobre la fecha', () => {
  assert.equal(en('2026-12-10T12:00:00-06:00', 'normal'), 'normal');
  assert.equal(en('2027-01-05T12:00:00-06:00', 'navidad'), 'navidad');
});
test('botón en «auto» respeta lo fijado en el archivo', () =>
  assert.equal(en('2026-12-10T12:00:00-06:00', 'auto', { ...cfg, modo: 'normal' }), 'normal'));
test('un modo mal escrito detiene la publicación', () =>
  assert.throws(() => en('2026-12-10T12:00:00-06:00', 'navida')));
