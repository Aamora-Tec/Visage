// Testes das regras de validação de pose (node --experimental-strip-types --test).
import assert from 'node:assert';
import { test } from 'node:test';

import { validarLeitura, type LeituraDePose } from './validacao-pose.ts';

const leitura = (parcial: Partial<LeituraDePose>): LeituraDePose => ({
  confiavel: true,
  temRosto: true,
  anguloY: 0,
  anguloX: 0,
  ...parcial,
});

test('frontal de frente passa; frontal virada reprova com instrução', () => {
  assert.ok(validarLeitura('frontal', leitura({ anguloY: 5 })).ok);
  const r = validarLeitura('frontal', leitura({ anguloY: 30 }));
  assert.ok(!r.ok);
  assert.match(r.problema ?? '', /Virou demais/);
});

test('meia volta exige giro na faixa, para os dois lados', () => {
  assert.ok(validarLeitura('meia-esq', leitura({ anguloY: 30 })).ok);
  assert.ok(validarLeitura('meia-dir', leitura({ anguloY: -30 })).ok);
  assert.ok(!validarLeitura('meia-esq', leitura({ anguloY: 5 })).ok);
  assert.ok(!validarLeitura('meia-esq', leitura({ anguloY: 70 })).ok);
});

test('perfil exige giro grande', () => {
  assert.ok(validarLeitura('perfil-dir', leitura({ anguloY: -70 })).ok);
  const r = validarLeitura('perfil-esq', leitura({ anguloY: 30 }));
  assert.ok(!r.ok);
  assert.match(r.problema ?? '', /Vire um pouco mais/);
});

test('sem rosto reprova com mensagem própria', () => {
  const r = validarLeitura('frontal', leitura({ temRosto: false }));
  assert.ok(!r.ok);
  assert.match(r.problema ?? '', /Não achei um rosto/);
});

test('cabeça muito inclinada reprova em qualquer pose', () => {
  const r = validarLeitura('meia-esq', leitura({ anguloY: 30, anguloX: 40 }));
  assert.ok(!r.ok);
  assert.match(r.problema ?? '', /inclinada/);
});

test('leitura não confiável nunca bloqueia (web e falha do leitor)', () => {
  assert.ok(validarLeitura('perfil-esq', leitura({ confiavel: false, anguloY: 0 })).ok);
});
