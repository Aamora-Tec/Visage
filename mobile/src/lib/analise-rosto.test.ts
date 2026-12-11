// Testes da geometria facial (node --experimental-strip-types --test).
import assert from 'node:assert';
import { test } from 'node:test';

import { classificarFormato, contornoSintetico, medirProporcoes } from './analise-rosto.ts';

function classificarSintetico(c: number, t: number, m: number, j: number) {
  const medidas = medirProporcoes(contornoSintetico(c, t, m, j));
  assert.ok(medidas, 'medidas não podem ser nulas');
  return classificarFormato(medidas);
}

test('rosto comprido e estreito classifica como retangular', () => {
  const r = classificarSintetico(155, 93, 100, 93);
  assert.strictEqual(r.formato, 'retangular');
});

test('rosto curto com mandíbula larga classifica como quadrado', () => {
  const r = classificarSintetico(112, 94, 100, 96);
  assert.strictEqual(r.formato, 'quadrado');
});

test('testa larga com queixo fino classifica como coração', () => {
  const r = classificarSintetico(130, 100, 100, 70);
  assert.strictEqual(r.formato, 'coracao');
});

test('maçãs dominantes com testa e queixo estreitos classifica como diamante', () => {
  const r = classificarSintetico(140, 80, 100, 75);
  assert.strictEqual(r.formato, 'diamante');
});

test('rosto curto e arredondado classifica como redondo', () => {
  const r = classificarSintetico(108, 88, 100, 85);
  assert.strictEqual(r.formato, 'redondo');
});

test('proporções equilibradas classificam como oval', () => {
  const r = classificarSintetico(135, 90, 100, 78);
  assert.strictEqual(r.formato, 'oval');
});

test('mandíbula mais larga que a testa classifica como triangular', () => {
  const r = classificarSintetico(120, 78, 100, 100);
  assert.strictEqual(r.formato, 'triangular');
});

test('confiança fica entre 0 e 100 e cai em casos ambíguos', () => {
  const claro = classificarSintetico(155, 93, 100, 93);
  const ambiguo = classificarSintetico(122, 90, 100, 88);
  assert.ok(claro.confianca > 0 && claro.confianca <= 100);
  assert.ok(ambiguo.confianca > 0 && ambiguo.confianca <= 100);
  assert.ok(claro.confianca > ambiguo.confianca, `claro ${claro.confianca} <= ambíguo ${ambiguo.confianca}`);
});

test('mesma entrada, mesma saída (RNF10: determinístico)', () => {
  const a = classificarSintetico(135, 90, 100, 78);
  const b = classificarSintetico(135, 90, 100, 78);
  assert.deepStrictEqual(a, b);
});

test('contorno insuficiente devolve null em vez de inventar medida', () => {
  assert.strictEqual(medirProporcoes([{ x: 0, y: 0 }, { x: 1, y: 1 }]), null);
});
