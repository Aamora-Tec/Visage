// Regra de proteção do guarda do GL (node --experimental-strip-types --test).
import assert from 'node:assert';
import { test } from 'node:test';

import { decidirProtecao, ESTADO_INICIAL } from './protecao-gl.ts';

test('sem etapa pendente, nada muda', () => {
  assert.deepStrictEqual(decidirProtecao(null, ESTADO_INICIAL), ESTADO_INICIAL);
});

test('morreu no envio da textura: 3D segue, só sem a foto', () => {
  const r = decidirProtecao('textura', ESTADO_INICIAL);
  assert.strictEqual(r.semTextura, true);
  assert.strictEqual(r.pausado, false);
  assert.strictEqual(r.ultimaFalha, 'textura');
});

test('morreu na base do GL: 3D pausado com a etapa registrada', () => {
  for (const etapa of ['renderizador', 'primeiro-quadro'] as const) {
    const r = decidirProtecao(etapa, ESTADO_INICIAL);
    assert.strictEqual(r.pausado, true);
    assert.strictEqual(r.ultimaFalha, etapa);
  }
});

test('proteções anteriores não se perdem numa falha nova', () => {
  const r = decidirProtecao('primeiro-quadro', { ...ESTADO_INICIAL, semTextura: true });
  assert.strictEqual(r.semTextura, true);
  assert.strictEqual(r.pausado, true);
});
