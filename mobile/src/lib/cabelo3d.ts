// Cortes 3D paramétricos (TASK-24): cada corte do catálogo vira uma casca
// sobre o couro cabeludo da cabeça medida, com comprimentos por região
// (topo, laterais, costas, franja). Autoral: nenhum asset externo.

import * as THREE from 'three';

import { meiaLargura, type ProporcoesCabeca } from './cabeca3d';

export type ParametrosCorte = {
  topo: number;
  lateral: number;
  costas: number;
  franja: number;
  cor: string;
};

/** Comprimentos em unidades de cabeça (1 = largura das maçãs). */
export const CORTES_3D: Record<string, ParametrosCorte> = {
  'textured-crop': { topo: 0.14, lateral: 0.05, costas: 0.06, franja: 0.12, cor: '#2E2218' },
  'mid-fade-topo-medio': { topo: 0.18, lateral: 0.03, costas: 0.04, franja: 0.1, cor: '#2E2218' },
  'franja-lateral': { topo: 0.16, lateral: 0.07, costas: 0.08, franja: 0.22, cor: '#2E2218' },
  'pompadour-curto': { topo: 0.26, lateral: 0.05, costas: 0.07, franja: 0.2, cor: '#2E2218' },
  'buzz-cut': { topo: 0.035, lateral: 0.03, costas: 0.03, franja: 0.03, cor: '#2E2218' },
  'side-part': { topo: 0.15, lateral: 0.06, costas: 0.07, franja: 0.12, cor: '#2E2218' },
  'french-crop-pesado': { topo: 0.12, lateral: 0.04, costas: 0.05, franja: 0.15, cor: '#2E2218' },
  'afro-medio': { topo: 0.2, lateral: 0.15, costas: 0.17, franja: 0.17, cor: '#1D150F' },
  'curly-top-fade': { topo: 0.26, lateral: 0.04, costas: 0.05, franja: 0.18, cor: '#1D150F' },
  'slick-back': { topo: 0.16, lateral: 0.07, costas: 0.16, franja: 0.06, cor: '#2E2218' },
  caesar: { topo: 0.1, lateral: 0.05, costas: 0.06, franja: 0.1, cor: '#2E2218' },
  'undercut-solto': { topo: 0.22, lateral: 0.025, costas: 0.04, franja: 0.16, cor: '#2E2218' },
  pixie: { topo: 0.13, lateral: 0.07, costas: 0.08, franja: 0.15, cor: '#2E2218' },
  'bob-classico': { topo: 0.1, lateral: 0.3, costas: 0.32, franja: 0.16, cor: '#2E2218' },
  'long-bob': { topo: 0.1, lateral: 0.38, costas: 0.42, franja: 0.15, cor: '#2E2218' },
  'camadas-longas': { topo: 0.12, lateral: 0.5, costas: 0.56, franja: 0.13, cor: '#2E2218' },
  'corte-reto-longo': { topo: 0.1, lateral: 0.55, costas: 0.6, franja: 0.1, cor: '#2E2218' },
  shag: { topo: 0.18, lateral: 0.3, costas: 0.35, franja: 0.2, cor: '#2E2218' },
  'wolf-cut': { topo: 0.22, lateral: 0.28, costas: 0.36, franja: 0.18, cor: '#2E2218' },
  'franja-cortina': { topo: 0.14, lateral: 0.26, costas: 0.3, franja: 0.3, cor: '#2E2218' },
  'big-chop': { topo: 0.12, lateral: 0.1, costas: 0.11, franja: 0.11, cor: '#1D150F' },
};

export const CORTE_3D_PADRAO: ParametrosCorte = { topo: 0.15, lateral: 0.05, costas: 0.06, franja: 0.12, cor: '#2E2218' };

function suave(a: number, b: number, x: number): number {
  const f = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return f * f * (3 - 2 * f);
}

/**
 * Comprimento do fio num ponto do couro cabeludo.
 * t: altura 0-1 (queixo→topo); frente: cos do ângulo com +z (1 = testa, -1 = nuca);
 * lado: |cos| do ângulo com x (1 = sobre a orelha).
 */
export function comprimentoNoPonto(p: ParametrosCorte, t: number, frente: number, lado: number): number {
  const pesoTopo = suave(0.72, 0.9, t);
  const pesoLateral = (1 - pesoTopo) * suave(0.3, 0.75, lado);
  const pesoCostas = (1 - pesoTopo) * suave(0.2, 0.8, -frente) * (1 - pesoLateral);
  const base = p.topo * pesoTopo + p.lateral * pesoLateral + p.costas * pesoCostas;
  // Franja: projeção à frente na faixa alta da testa.
  const pesoFranja = suave(0.66, 0.8, t) * suave(0.35, 0.85, frente);
  return Math.max(base, p.franja * pesoFranja * 0.9);
}

/** Fator da linha do cabelo (0 abaixo, 1 acima), com transição suave — sem serrilhado. */
function fatorLinhaDoCabelo(t: number, frente: number): number {
  // Nuca em 0.42, acima das orelhas ~0.50, testa em 0.66.
  const linha = 0.42 + (0.66 - 0.42) * suave(-0.6, 0.9, frente);
  return suave(linha - 0.07, linha + 0.04, t);
}

export function construirCabelo(
  proporcoes: ProporcoesCabeca,
  corte: ParametrosCorte,
  escalaTopo = 1,
  escalaLateral = 1
): THREE.BufferGeometry {
  // Casca: hemisfério + faixa, acompanhando a silhueta da cabeça.
  const geo = new THREE.SphereGeometry(1, 96, 64, 0, Math.PI * 2, 0, Math.PI * 0.72);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const meiaAltura = 0.55 * proporcoes.comprimento;
  const ajustado: ParametrosCorte = {
    ...corte,
    topo: corte.topo * escalaTopo,
    franja: corte.franja * escalaTopo,
    lateral: corte.lateral * escalaLateral,
    costas: corte.costas * escalaLateral,
  };
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const t = (y + 1) / 2;
    const raioHorizontal = Math.hypot(x, z);
    const mL = meiaLargura(t, proporcoes);
    let dirX = 0;
    let dirZ = 0;
    if (raioHorizontal > 1e-6) {
      dirX = x / raioHorizontal;
      dirZ = z / raioHorizontal;
    }
    const frente = dirZ;
    const lado = Math.abs(dirX);
    const fatorLinha = fatorLinhaDoCabelo(t, frente);
    const cheio = comprimentoNoPonto(ajustado, t, frente, lado);
    // Mistura suave: acima da linha o fio cresce; abaixo, a casca afunda sob a pele.
    const comprimento = -0.02 + (cheio + 0.02) * fatorLinha;
    const fatorZ = dirZ > 0 ? 0.82 : 0.95;
    // Superfície da cabeça + deslocamento para fora (normal aproximada radial).
    const raio = mL + comprimento;
    // Topo cresce para cima, puxado para a frente (pompadour) e sem bico no polo.
    const alturaExtra =
      suave(0.78, 0.98, t) *
      (1 - suave(0.985, 1, t)) *
      (0.55 + 0.45 * suave(-0.2, 0.8, frente)) *
      Math.max(0, comprimento);
    pos.setX(i, dirX * raio);
    pos.setZ(i, dirZ * raio * fatorZ);
    pos.setY(i, y * meiaAltura + alturaExtra);
  }
  geo.computeVertexNormals();
  return geo;
}
