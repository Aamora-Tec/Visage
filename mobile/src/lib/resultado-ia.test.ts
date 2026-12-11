// Contrato com o visage-api (node --experimental-strip-types --test).
import assert from 'node:assert';
import { test } from 'node:test';

import type { Perfil } from './recomendacao.ts';
import { aplicarRespostaIA, CONFIANCA_MINIMA, ehRespostaIA, escolherPoses, type RespostaIA } from './resultado-ia.ts';

const PERFIL: Perfil = { formato: 'quadrado', tipoFio: 'ondulado', densidade: 'media', linha: 'entradas-leves', comprimento: 'curto' };

const RESPOSTA: RespostaIA = {
  fotoUtil: true,
  motivo: 'testa larga e queixo fino',
  formato: { valor: 'coracao', confianca: 78 },
  tipoFio: { valor: 'crespo', confianca: 92 },
  densidade: { valor: 'alta', confianca: CONFIANCA_MINIMA - 1 },
  linha: { valor: 'cheia', confianca: 60 },
  comprimentoAtual: { valor: 'medio', confianca: 80 },
};

test('poses: frontal primeiro, perfis antes dos três quartos, no máximo 3', () => {
  assert.deepStrictEqual(escolherPoses(['meia-dir', 'perfil-dir', 'frontal', 'perfil-esq', 'meia-esq']), ['frontal', 'perfil-esq', 'perfil-dir']);
  assert.deepStrictEqual(escolherPoses(['meia-esq', 'frontal']), ['frontal', 'meia-esq']);
  assert.deepStrictEqual(escolherPoses(['perfil-esq']), []);
});

test('aplica os campos confiáveis com chip e mantém o comprimento desejado', () => {
  const { perfil, confiancas } = aplicarRespostaIA(PERFIL, RESPOSTA);
  assert.strictEqual(perfil.formato, 'coracao');
  assert.strictEqual(perfil.tipoFio, 'crespo');
  assert.strictEqual(perfil.linha, 'cheia');
  assert.strictEqual(perfil.comprimento, 'curto');
  assert.deepStrictEqual(confiancas, { formato: 78, tipoFio: 92, linha: 60 });
});

test('confiança baixa não troca o que está na tela', () => {
  const { perfil, confiancas } = aplicarRespostaIA(PERFIL, RESPOSTA);
  assert.strictEqual(perfil.densidade, 'media');
  assert.strictEqual(confiancas.densidade, undefined);
});

test('foto inútil não muda nada', () => {
  const { perfil, confiancas } = aplicarRespostaIA(PERFIL, { ...RESPOSTA, fotoUtil: false });
  assert.deepStrictEqual(perfil, PERFIL);
  assert.deepStrictEqual(confiancas, {});
});

test('valida o formato do JSON do servidor', () => {
  assert.ok(ehRespostaIA(RESPOSTA));
  assert.ok(!ehRespostaIA({ ...RESPOSTA, formato: 'oval' }));
  assert.ok(!ehRespostaIA({ erro: 'limite' }));
  assert.ok(!ehRespostaIA(null));
});
