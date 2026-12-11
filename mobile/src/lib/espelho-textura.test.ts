// Regra do espelho da textura do rosto (node --experimental-strip-types --test).
import assert from 'node:assert';
import { test } from 'node:test';
import * as THREE from 'three';

import { orientarTextura } from './espelho-textura.ts';

test('foto da câmera traseira desfaz o espelho da máscara', () => {
  const t = orientarTextura(new THREE.Texture(), 'back');
  assert.strictEqual(t.repeat.x, -1);
  assert.strictEqual(t.offset.x, 1);
  assert.strictEqual(t.wrapS, THREE.RepeatWrapping);
});

test('selfie (frontal) e foto sem câmera registrada ficam como estão', () => {
  for (const camera of ['front', undefined] as const) {
    const t = orientarTextura(new THREE.Texture(), camera);
    assert.strictEqual(t.repeat.x, 1);
    assert.strictEqual(t.offset.x, 0);
  }
});
