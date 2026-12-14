// Invariantes da geometria da cabeça 3D (node --experimental-strip-types --test).
import assert from 'node:assert';
import { test } from 'node:test';

import {
  ALTURA_POR_ROSTO,
  construirCabeca,
  ESCALA,
  interpolar,
  meiaLargura,
  normalCabeca,
  pontoCabeca,
  proporcoesDeMedidas,
  PROPORCOES_PADRAO,
} from './cabeca3d.ts';

test('interpolação monótona passa pelas âncoras e não ondula entre elas', () => {
  const ancoras = [[0, 0], [1, 1], [2, 1], [3, 0]] as const;
  for (const [x, y] of ancoras) assert.ok(Math.abs(interpolar(ancoras, x) - y) < 1e-9);
  for (let x = 1; x <= 2; x += 0.05) assert.ok(interpolar(ancoras, x) <= 1 + 1e-9, `passou do platô em ${x}`);
});

test('maçãs mais largas que a mandíbula, e a mandíbula mais larga que o queixo', () => {
  const p = PROPORCOES_PADRAO;
  assert.ok(meiaLargura(0.42, p) > meiaLargura(0.22, p));
  assert.ok(meiaLargura(0.22, p) > meiaLargura(0.08, p));
});

test('o perfil é contínuo (sem degraus entre âncoras)', () => {
  const p = PROPORCOES_PADRAO;
  let anterior = meiaLargura(-0.3, p);
  // Até 0,97: no fechamento do domo a tangente fica vertical de propósito (topo redondo).
  for (let t = -0.298; t <= 0.97; t += 0.002) {
    const atual = meiaLargura(t, p);
    assert.ok(Math.abs(atual - anterior) < 0.012, `salto de largura em t=${t.toFixed(3)}`);
    anterior = atual;
  }
});

test('o topo do crânio é redondo, não um cone', () => {
  const p = PROPORCOES_PADRAO;
  // Num domo, a 3/4 do caminho até o topo ainda sobram 2/3 da largura; num cone, só 1/4.
  assert.ok(meiaLargura(0.95, p) / meiaLargura(0.8, p) > 0.6);
  assert.ok(meiaLargura(0.99, p) > 0.1);
});

test('mandíbula mais larga muda o perfil na altura da mandíbula, não nas maçãs', () => {
  const estreita = meiaLargura(0.2, { ...PROPORCOES_PADRAO, mandibula: 0.7 });
  const larga = meiaLargura(0.2, { ...PROPORCOES_PADRAO, mandibula: 1.0 });
  assert.ok(larga > estreita);
  const macasA = meiaLargura(0.42, { ...PROPORCOES_PADRAO, mandibula: 0.7 });
  const macasB = meiaLargura(0.42, { ...PROPORCOES_PADRAO, mandibula: 1.0 });
  assert.ok(Math.abs(macasA - macasB) < 1e-9);
});

test('altura queixo→topo e largura das maçãs nas proporções pedidas', () => {
  const p = PROPORCOES_PADRAO;
  const queixo = pontoCabeca(p, 0, 0)[1];
  const topo = pontoCabeca(p, 1, 0)[1];
  assert.ok(Math.abs(topo - queixo - ALTURA_POR_ROSTO * p.comprimento * ESCALA) < 1e-6);
  const lado = pontoCabeca(p, 0.42, Math.PI / 2)[0];
  assert.ok(Math.abs(lado * 2 - ESCALA) < 1e-6, `largura das maçãs ${lado * 2}`);
});

test('o nariz é o ponto mais à frente do rosto, na altura certa', () => {
  const p = PROPORCOES_PADRAO;
  let maxZ = -Infinity;
  let tDoMax = 0;
  for (let t = 0; t <= 1; t += 0.005) {
    const z = pontoCabeca(p, t, 0)[2];
    if (z > maxZ) {
      maxZ = z;
      tDoMax = t;
    }
  }
  assert.ok(tDoMax > 0.3 && tDoMax < 0.42, `ponta do nariz em t=${tDoMax.toFixed(2)}`);
  // Fora do eixo do nariz, o rosto é mais raso que a nuca.
  const bochecha = pontoCabeca(p, 0.4, 0.5)[2];
  const nuca = -pontoCabeca(p, 0.6, Math.PI)[2];
  assert.ok(bochecha < nuca);
});

test('a malha inteira tem normais para fora (nada virado do avesso)', () => {
  const p = PROPORCOES_PADRAO;
  for (let t = 0.05; t < 0.98; t += 0.07) {
    for (let th = 0; th < Math.PI * 2; th += 0.4) {
      const [x, , z] = pontoCabeca(p, t, th);
      const [nx, , nz] = normalCabeca(p, t, th);
      assert.ok(nx * x + nz * z > 0, `normal para dentro em t=${t.toFixed(2)} θ=${th.toFixed(1)}`);
    }
  }
  const geo = construirCabeca(p, 0.3);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) assert.ok(Number.isFinite(pos.getX(i) + pos.getY(i) + pos.getZ(i)));
});

test('cabeça comprida medida vira cabeça comprida no 3D', () => {
  const curta = proporcoesDeMedidas({ comprimento: 110, testa: 90, macas: 100, mandibula: 85 });
  const comprida = proporcoesDeMedidas({ comprimento: 155, testa: 90, macas: 100, mandibula: 85 });
  const altura = (p: typeof curta) => pontoCabeca(p, 1, 0)[1] - pontoCabeca(p, 0, 0)[1];
  assert.ok(altura(comprida) > altura(curta) * 1.3);
});

test('sem medidas, usa as proporções padrão', () => {
  assert.deepStrictEqual(proporcoesDeMedidas(null), PROPORCOES_PADRAO);
});
