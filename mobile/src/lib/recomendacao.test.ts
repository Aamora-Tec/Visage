// Testes do motor de regras (node --experimental-strip-types --test).
import assert from 'node:assert';
import { test } from 'node:test';

import { CATALOGO, recomendar, VERSAO_REGRAS, type Perfil } from './recomendacao.ts';

const QUADRADO_ONDULADO: Perfil = {
  formato: 'quadrado',
  tipoFio: 'ondulado',
  densidade: 'media',
  linha: 'entradas-leves',
};

test('rosto quadrado + fio ondulado: textured crop lidera com motivos', () => {
  const r = recomendar(QUADRADO_ONDULADO);
  assert.strictEqual(r[0].corteId, 'textured-crop');
  assert.ok(r[0].score > r[1].score);
  assert.ok(r[0].motivos.some((m) => m.includes('quadrado')));
});

test('RN03: toda recomendação sai com pelo menos dois motivos', () => {
  const perfis: Perfil[] = [
    QUADRADO_ONDULADO,
    { formato: 'redondo', tipoFio: 'liso', densidade: 'alta', linha: 'cheia' },
    { formato: 'retangular', tipoFio: 'cacheado', densidade: 'baixa', linha: 'entradas-marcadas' },
    { formato: 'diamante', tipoFio: 'crespo', densidade: 'alta', linha: 'cheia' },
    { formato: 'coracao', tipoFio: 'liso', densidade: 'media', linha: 'entradas-leves' },
  ];
  for (const p of perfis) {
    for (const rec of recomendar(p)) {
      assert.ok(rec.motivos.length >= 2, `${rec.corteId} para ${p.formato}/${p.tipoFio} tem ${rec.motivos.length} motivo(s)`);
    }
  }
});

test('RN04: corte incompatível com o fio não aparece (franja lateral x crespo)', () => {
  const r = recomendar({ formato: 'coracao', tipoFio: 'crespo', densidade: 'media', linha: 'cheia' }, 20);
  assert.ok(!r.some((x) => x.corteId === 'franja-lateral'));
  assert.ok(!r.some((x) => x.corteId === 'slick-back'));
});

test('RN04: afinidade negativa vira alerta legível, não some calado', () => {
  const r = recomendar({ formato: 'redondo', tipoFio: 'cacheado', densidade: 'alta', linha: 'cheia' }, 20);
  const pompadour = r.find((x) => x.corteId === 'pompadour-curto');
  if (pompadour) {
    assert.ok(pompadour.alertas.length > 0, 'pompadour em cacheado precisa carregar alerta');
  }
});

test('RN07: a saída carrega a versão das regras', () => {
  for (const rec of recomendar(QUADRADO_ONDULADO)) {
    assert.strictEqual(rec.versaoRegras, VERSAO_REGRAS);
  }
});

test('fio crespo recebe cortes desenhados para ele no topo da lista', () => {
  const r = recomendar({ formato: 'oval', tipoFio: 'crespo', densidade: 'alta', linha: 'cheia' });
  assert.ok(['big-chop', 'afro-medio', 'curly-top-fade', 'mid-fade-topo-medio', 'buzz-cut'].includes(r[0].corteId));
});

test('todo formato e fio têm pelo menos 3 recomendações válidas', () => {
  const formatos: Perfil['formato'][] = ['oval', 'redondo', 'quadrado', 'retangular', 'coracao', 'diamante', 'triangular'];
  const fios: Perfil['tipoFio'][] = ['liso', 'ondulado', 'cacheado', 'crespo'];
  for (const formato of formatos) {
    for (const tipoFio of fios) {
      const r = recomendar({ formato, tipoFio, densidade: 'media', linha: 'cheia' });
      assert.ok(r.length >= 3, `${formato}/${tipoFio} devolveu só ${r.length}`);
    }
  }
});

test('scores ficam no intervalo 0-100 e ordenados', () => {
  const r = recomendar(QUADRADO_ONDULADO, 20);
  for (let i = 0; i < r.length; i++) {
    assert.ok(r[i].score >= 0 && r[i].score <= 100);
    if (i > 0) assert.ok(r[i - 1].score >= r[i].score);
  }
});

test('catálogo não tem id duplicado', () => {
  const ids = CATALOGO.map((c) => c.id);
  assert.strictEqual(new Set(ids).size, ids.length);
});

test('preferência de comprimento curto devolve só cortes curtos', () => {
  const r = recomendar({ ...QUADRADO_ONDULADO, comprimento: 'curto' }, 20);
  assert.ok(r.length >= 3);
  for (const rec of r) assert.strictEqual(rec.comprimento, 'curto');
});

test('comprimento longo alarga para médios sem deixar a lista rala', () => {
  const r = recomendar({ ...QUADRADO_ONDULADO, comprimento: 'longo' }, 20);
  assert.ok(r.length >= 3, `só ${r.length} com alvo longo`);
  assert.ok(r.some((rec) => rec.comprimento === 'longo'));
});

test('multi-gênero: crespo curto tem o big chop no topo', () => {
  const r = recomendar(
    { formato: 'oval', tipoFio: 'crespo', densidade: 'alta', linha: 'cheia', comprimento: 'curto' },
    20
  );
  assert.strictEqual(r[0].corteId, 'big-chop');
});

test('bob clássico em rosto quadrado carrega o aviso dos ângulos', () => {
  const r = recomendar({ formato: 'quadrado', tipoFio: 'liso', densidade: 'media', linha: 'cheia', comprimento: 'medio' }, 20);
  const bob = r.find((x) => x.corteId === 'bob-classico');
  if (bob) assert.ok(bob.alertas.length > 0);
});

test('todo corte do catálogo tem parâmetros 3D', async () => {
  const { readFile } = await import('node:fs/promises');
  const fonte = await readFile(new URL('./cabelo3d.ts', import.meta.url), 'utf8');
  for (const corte of CATALOGO) {
    const declarado = new RegExp(`['"]?${corte.id}['"]?\\s*:\\s*\\{`).test(fonte);
    assert.ok(declarado, `${corte.id} sem parâmetros 3D em cabelo3d.ts`);
  }
});
