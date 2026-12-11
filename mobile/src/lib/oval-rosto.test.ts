// Oval do rosto no formato real do ML Kit (node --experimental-strip-types --test).
import assert from 'node:assert';
import { test } from 'node:test';

import { ovalDoRosto } from './oval-rosto.ts';

const pontos = (n: number) => Array.from({ length: n }, (_, i) => ({ x: i, y: i }));

test('Android: o oval vem com o tipo numérico 1 (FaceContour.FACE)', () => {
  const oval = ovalDoRosto({ contours: [{ type: '2', points: pontos(5) }, { type: '1', points: pontos(36) }] });
  assert.strictEqual(oval?.length, 36);
});

test('iOS: o oval vem como faceOval', () => {
  const oval = ovalDoRosto({ contours: [{ type: 'leftEye', points: pontos(16) }, { type: 'faceOval', points: pontos(36) }] });
  assert.strictEqual(oval?.length, 36);
});

test('tipo desconhecido: fica o contorno com mais pontos', () => {
  const oval = ovalDoRosto({ contours: [{ type: 'x', points: pontos(9) }, { type: 'y', points: pontos(36) }] });
  assert.strictEqual(oval?.length, 36);
});

test('sem contornos: null, sem inventar', () => {
  assert.strictEqual(ovalDoRosto({ contours: [] }), null);
  assert.strictEqual(ovalDoRosto({}), null);
});
