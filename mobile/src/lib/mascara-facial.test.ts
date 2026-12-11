// Invariantes da máscara facial (node --experimental-strip-types --test).
import assert from 'node:assert';
import { test } from 'node:test';

import { meiaLargura, PROPORCOES_PADRAO } from './cabeca3d.ts';
import { construirMascaraFacial, REGIAO_ROSTO } from './mascara-facial.ts';

test('UVs cobrem exatamente 0-1 nos dois eixos', () => {
  const geo = construirMascaraFacial(PROPORCOES_PADRAO, 12);
  const uv = geo.getAttribute('uv');
  let minU = 1, maxU = 0, minV = 1, maxV = 0;
  for (let i = 0; i < uv.count; i++) {
    minU = Math.min(minU, uv.getX(i)); maxU = Math.max(maxU, uv.getX(i));
    minV = Math.min(minV, uv.getY(i)); maxV = Math.max(maxV, uv.getY(i));
  }
  assert.deepStrictEqual([minU, maxU, minV, maxV], [0, 1, 0, 1]);
});

test('a máscara fica colada na silhueta da cabeça (um fio à frente)', () => {
  const p = PROPORCOES_PADRAO;
  const geo = construirMascaraFacial(p, 12);
  const pos = geo.getAttribute('position');
  const meiaAltura = 0.55 * p.comprimento;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const t = (y / meiaAltura + 1) / 2;
    const raio = Math.hypot(pos.getX(i), pos.getZ(i) / 0.82);
    const esperado = meiaLargura(t, p) * 1.004;
    assert.ok(Math.abs(raio - esperado) < 0.02, `t=${t.toFixed(2)} raio ${raio.toFixed(3)} vs ${esperado.toFixed(3)}`);
  }
});

test('a máscara fica toda à frente da cabeça (z positivo) e dentro da região', () => {
  const geo = construirMascaraFacial(PROPORCOES_PADRAO, 12);
  const pos = geo.getAttribute('position');
  const meiaAltura = 0.55 * PROPORCOES_PADRAO.comprimento;
  for (let i = 0; i < pos.count; i++) {
    assert.ok(pos.getZ(i) > 0, 'vértice atrás da cabeça');
    const t = (pos.getY(i) / meiaAltura + 1) / 2;
    assert.ok(t >= REGIAO_ROSTO.tMin - 1e-6 && t <= REGIAO_ROSTO.tMax + 1e-6);
  }
});

test('as faces olham para a câmera (normal média com z positivo)', () => {
  const geo = construirMascaraFacial(PROPORCOES_PADRAO, 8);
  const normal = geo.getAttribute('normal');
  let somaZ = 0;
  for (let i = 0; i < normal.count; i++) somaZ += normal.getZ(i);
  assert.ok(somaZ / normal.count > 0.5, `normal média z = ${(somaZ / normal.count).toFixed(2)}`);
});
