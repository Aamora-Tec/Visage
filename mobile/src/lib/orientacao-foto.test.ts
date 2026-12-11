// Rotação das fotos da câmera (node --experimental-strip-types --test).
import assert from 'node:assert';
import { test } from 'node:test';

import { grausParaEmPe, LADO_MAXIMO } from './orientacao-foto.ts';

test('cada orientação do sensor vira a rotação que deixa a foto em pé', () => {
  assert.strictEqual(grausParaEmPe('portrait'), 0);
  assert.strictEqual(grausParaEmPe('landscape-left'), 90);
  assert.strictEqual(grausParaEmPe('landscape-right'), 270);
  assert.strictEqual(grausParaEmPe('portrait-upside-down'), 180);
});

test('orientação desconhecida não gira', () => {
  assert.strictEqual(grausParaEmPe(undefined), 0);
  assert.strictEqual(grausParaEmPe('qualquer'), 0);
});

test('o lado máximo cabe no menor limite de textura comum (4096)', () => {
  assert.ok(LADO_MAXIMO <= 4096);
});
