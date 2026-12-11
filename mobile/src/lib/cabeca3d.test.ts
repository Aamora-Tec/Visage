// Invariantes da geometria da cabeça 3D (node --experimental-strip-types --test).
import assert from 'node:assert';
import { test } from 'node:test';

import {
  construirCabeca,
  meiaLargura,
  proporcoesDeMedidas,
  PROPORCOES_PADRAO,
} from './cabeca3d.ts';

test('o perfil de largura tem o pico nas maçãs', () => {
  const p = PROPORCOES_PADRAO;
  const pico = meiaLargura(0.42, p);
  for (const t of [0, 0.1, 0.2, 0.62, 0.75, 0.9, 1]) {
    assert.ok(meiaLargura(t, p) <= pico + 1e-9, `largura em t=${t} passou do pico das maçãs`);
  }
});

test('o perfil é contínuo (sem degraus entre âncoras)', () => {
  const p = PROPORCOES_PADRAO;
  let anterior = meiaLargura(0, p);
  for (let t = 0.002; t <= 1; t += 0.002) {
    const atual = meiaLargura(t, p);
    assert.ok(Math.abs(atual - anterior) < 0.01, `salto de largura em t=${t.toFixed(3)}`);
    anterior = atual;
  }
});

test('mandíbula mais larga muda o perfil na altura da mandíbula, não nas maçãs', () => {
  const estreita = meiaLargura(0.18, { ...PROPORCOES_PADRAO, mandibula: 0.7 });
  const larga = meiaLargura(0.18, { ...PROPORCOES_PADRAO, mandibula: 1.0 });
  assert.ok(larga > estreita);
  const macasA = meiaLargura(0.42, { ...PROPORCOES_PADRAO, mandibula: 0.7 });
  const macasB = meiaLargura(0.42, { ...PROPORCOES_PADRAO, mandibula: 1.0 });
  assert.ok(Math.abs(macasA - macasB) < 1e-9);
});

function caixa(geo: ReturnType<typeof construirCabeca>) {
  const pos = geo.attributes.position;
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
  const picoZPorFaixa: Record<string, number> = {};
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    minX = Math.min(minX, x); maxX = Math.max(maxX, x);
    minY = Math.min(minY, y); maxY = Math.max(maxY, y);
    minZ = Math.min(minZ, z); maxZ = Math.max(maxZ, z);
  }
  return { minX, maxX, minY, maxY, minZ, maxZ };
}

test('a cabeça tem as proporções pedidas (altura e largura)', () => {
  const p = PROPORCOES_PADRAO;
  const c = caixa(construirCabeca(p));
  // Altura total = 2 * 0.55 * comprimento; largura máxima = 2 * pico do perfil.
  assert.ok(Math.abs(c.maxY - c.minY - 1.1 * p.comprimento) < 0.02, `altura ${c.maxY - c.minY}`);
  assert.ok(Math.abs(c.maxX - c.minX - 1.0) < 0.05, `largura ${c.maxX - c.minX}`);
});

test('o rosto é mais raso que a nuca e o nariz é o ponto mais à frente', () => {
  const geo = construirCabeca(PROPORCOES_PADRAO);
  const pos = geo.attributes.position;
  let maxZ = -Infinity, yDoMaxZ = 0, minY = Infinity, maxY = -Infinity, minZ = Infinity;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i), z = pos.getZ(i);
    minY = Math.min(minY, y); maxY = Math.max(maxY, y); minZ = Math.min(minZ, z);
    if (z > maxZ) { maxZ = z; yDoMaxZ = y; }
  }
  // O ponto mais à frente da cabeça inteira tem que ser o nariz, no meio do rosto.
  const t = (yDoMaxZ - minY) / (maxY - minY);
  assert.ok(t > 0.35 && t < 0.62, `ponto mais à frente (nariz) em t=${t.toFixed(2)}`);

  // Fora da banda do nariz, a frente é mais rasa que a nuca (rosto achatado).
  let maxZSemNariz = -Infinity;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i), z = pos.getZ(i), x = pos.getX(i);
    const tt = (y - minY) / (maxY - minY);
    const naBandaDoNariz = tt > 0.38 && tt < 0.6 && Math.abs(x) < 0.2;
    if (!naBandaDoNariz) maxZSemNariz = Math.max(maxZSemNariz, z);
  }
  assert.ok(maxZSemNariz < Math.abs(minZ), 'fora do nariz, a frente deveria ser mais rasa que a nuca');
});

test('cabeça comprida medida vira cabeça comprida no 3D', () => {
  const curta = caixa(construirCabeca(proporcoesDeMedidas({ comprimento: 110, testa: 90, macas: 100, mandibula: 85 })));
  const comprida = caixa(construirCabeca(proporcoesDeMedidas({ comprimento: 155, testa: 90, macas: 100, mandibula: 85 })));
  assert.ok(comprida.maxY - comprida.minY > (curta.maxY - curta.minY) * 1.3);
});

test('sem medidas, usa as proporções padrão', () => {
  assert.deepStrictEqual(proporcoesDeMedidas(null), PROPORCOES_PADRAO);
});
