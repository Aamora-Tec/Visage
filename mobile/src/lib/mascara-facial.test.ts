// Invariantes da máscara facial (node --experimental-strip-types --test).
import assert from 'node:assert';
import { test } from 'node:test';

import { pontoCabeca, PROPORCOES_PADRAO, yDeT } from './cabeca3d.ts';
import { AFASTAMENTO, construirMascaraFacial, REGIAO_ROSTO } from './mascara-facial.ts';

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

test('a máscara fica colada na pele da cabeça (um fio à frente, com nariz e lábios)', () => {
  const p = PROPORCOES_PADRAO;
  const passos = 12;
  const geo = construirMascaraFacial(p, passos);
  const pos = geo.getAttribute('position');
  for (let linha = 0; linha <= passos; linha++) {
    const t = REGIAO_ROSTO.tMin + ((REGIAO_ROSTO.tMax - REGIAO_ROSTO.tMin) * linha) / passos;
    for (let col = 0; col <= passos; col++) {
      const angulo = ((col / passos) * 2 - 1) * REGIAO_ROSTO.anguloMax;
      const k = linha * (passos + 1) + col;
      const [x, y, z] = pontoCabeca(p, t, angulo);
      const d = Math.hypot(pos.getX(k) - x, pos.getY(k) - y, pos.getZ(k) - z);
      assert.ok(Math.abs(d - AFASTAMENTO) < 1e-4, `t=${t.toFixed(2)} distância da pele ${d.toFixed(4)}`);
    }
  }
});

test('a máscara fica toda à frente da cabeça (z positivo) e dentro da região', () => {
  const p = PROPORCOES_PADRAO;
  const geo = construirMascaraFacial(p, 12);
  const pos = geo.getAttribute('position');
  const folga = 0.01;
  for (let i = 0; i < pos.count; i++) {
    assert.ok(pos.getZ(i) > 0, 'vértice atrás da cabeça');
    assert.ok(pos.getY(i) >= yDeT(REGIAO_ROSTO.tMin, p) - folga && pos.getY(i) <= yDeT(REGIAO_ROSTO.tMax, p) + folga);
  }
});

test('as faces olham para a câmera (normal média com z positivo)', () => {
  const geo = construirMascaraFacial(PROPORCOES_PADRAO, 8);
  const normal = geo.getAttribute('normal');
  let somaZ = 0;
  for (let i = 0; i < normal.count; i++) somaZ += normal.getZ(i);
  assert.ok(somaZ / normal.count > 0.5, `normal média z = ${(somaZ / normal.count).toFixed(2)}`);
});
