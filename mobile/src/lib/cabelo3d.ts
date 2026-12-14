// Cortes 3D paramétricos (TASK-24, refeito na TASK-46): cada corte do catálogo
// vira uma camada de cabelo sobre a mesma superfície (t, θ) da cabeça: acima da
// linha do cabelo ela acompanha o couro cabeludo pela normal; abaixo, nos cortes
// compridos, cai como cortina (não infla como balão). O tipo de fio da pessoa dá
// a textura: liso em mechas no sentido do fio, cacheado e crespo em cachos com
// volume. Pontas irregulares e cor variando por mecha. Autoral: nenhum asset externo.

import * as THREE from 'three';

import {
  alturaTotal,
  ESCALA,
  interpolar,
  malhaGrade,
  normalCabeca,
  pontoCabeca,
  thetaDaColuna,
  type ProporcoesCabeca,
} from './cabeca3d.ts';

export type TipoFio3D = 'liso' | 'ondulado' | 'cacheado' | 'crespo';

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
 * t: altura (0 queixo → 1 topo); frente: cos do ângulo com +z (1 = testa, -1 = nuca);
 * lado: |sen| do ângulo (1 = sobre a orelha).
 */
export function comprimentoNoPonto(p: ParametrosCorte, t: number, frente: number, lado: number): number {
  const pesoTopo = suave(0.8, 0.95, t);
  const resto = 1 - pesoTopo;
  const pesoLateral = resto * suave(0.3, 0.75, lado);
  const pesoCostas = resto * suave(0.2, 0.8, -frente) * (1 - suave(0.3, 0.75, lado));
  const pesoFrente = resto * suave(0.2, 0.8, frente) * (1 - suave(0.3, 0.75, lado));
  const pesoMeio = Math.max(0, resto - pesoLateral - pesoCostas - pesoFrente);
  return (
    p.topo * (pesoTopo + pesoMeio) +
    p.lateral * pesoLateral +
    p.costas * pesoCostas +
    Math.max(p.topo * 0.8, p.franja * 0.6) * pesoFrente
  );
}

/** Linha do cabelo (t) em volta da cabeça: testa ~0,79, têmporas, acima da orelha, nuca. */
export function linhaDoCabelo(frente: number): number {
  return interpolar(
    [
      [-1, 0.2],
      [-0.5, 0.3],
      [-0.1, 0.5],
      [0.25, 0.6],
      [0.6, 0.72],
      [1, 0.79],
    ],
    frente
  );
}

type Fio = { volume: number; queda: number; amplitude: number; frequencia: readonly [number, number] };

/** Quanto o fio "deita" (espessura sobre o couro), quanto encolhe ao cair e a textura, por tipo. */
const FIO: Record<TipoFio3D, Fio> = {
  // frequencia: [em volta da cabeça, ao longo do fio]
  liso: { volume: 0.1, queda: 1, amplitude: 0.22, frequencia: [150, 3] },
  ondulado: { volume: 0.25, queda: 0.85, amplitude: 0.4, frequencia: [60, 9] },
  cacheado: { volume: 0.6, queda: 0.6, amplitude: 0.6, frequencia: [30, 22] },
  crespo: { volume: 1, queda: 0.35, amplitude: 0.5, frequencia: [46, 40] },
};

/** Espessura da camada sobre o couro para um comprimento de fio. */
export function espessura(comprimento: number, fio: TipoFio3D): number {
  // Fio curto fica em pé (espessura ~ comprimento); o comprido deita e o resto vira queda.
  if (comprimento <= 0.12) return comprimento * 0.9;
  return 0.108 + (comprimento - 0.12) * FIO[fio].volume;
}

/**
 * Quanto o cabelo desce abaixo da linha do cabelo (cortina), em larguras de maçã.
 * Calibrado pelo catálogo: bob (lateral 0,3) termina no maxilar; liso longo (0,55) no pescoço.
 */
export function queda(comprimento: number, fio: TipoFio3D): number {
  return Math.max(0, comprimento - 0.1) * 2.4 * FIO[fio].queda;
}

// Ruído de valor 2D determinístico (sem Math.random: a mesma cabeça sai igual sempre).
function hash(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

export function ruido(x: number, y: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const fx = x - xi;
  const fy = y - yi;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash(xi, yi);
  const b = hash(xi + 1, yi);
  const c = hash(xi, yi + 1);
  const d = hash(xi + 1, yi + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

const LINHAS_BASE = 110;
const COLUNAS_BASE = 160;

export function construirCabelo(
  proporcoes: ProporcoesCabeca,
  corte: ParametrosCorte,
  escalaTopo = 1,
  escalaLateral = 1,
  fio: TipoFio3D = 'liso',
  /** detalhe < 1 deixa a malha mais leve (miniaturas). */
  detalhe = 1
): THREE.BufferGeometry {
  const LINHAS = Math.max(24, Math.round(LINHAS_BASE * detalhe));
  const COLUNAS = Math.max(40, Math.round(COLUNAS_BASE * detalhe));
  const ajustado: ParametrosCorte = {
    ...corte,
    topo: corte.topo * escalaTopo,
    franja: corte.franja * escalaTopo,
    lateral: corte.lateral * escalaLateral,
    costas: corte.costas * escalaLateral,
  };
  const tipo = FIO[fio];
  const altura = alturaTotal(proporcoes);

  // Por coluna: linha do cabelo, comprimento na linha e onde a cortina termina.
  const colunas = Array.from({ length: COLUNAS + 1 }, (_, j) => {
    const theta = thetaDaColuna(j, COLUNAS);
    const frente = Math.cos(theta);
    const lado = Math.abs(Math.sin(theta));
    const tLinha = linhaDoCabelo(frente);
    const compLinha = comprimentoNoPonto(ajustado, tLinha, frente, lado);
    // Na frente a "cortina" é a franja: cai sobre a testa, curta e rente.
    const pesoRosto = suave(0.35, 0.8, frente);
    const quedaLado = queda(compLinha, fio);
    const quedaFranja = Math.max(0, ajustado.franja - 0.08) * 0.7;
    // Pontas irregulares: a cortina termina em alturas levemente diferentes por mecha.
    // A costura (coluna 0 e última) usa o mesmo valor para não abrir fenda na nuca.
    const irregular = 1 + 0.18 * (ruido((j % COLUNAS) * 0.35, 3.1) - 0.5);
    // A franja cai só no meio da testa; nas têmporas ela virava uma aba quadrada.
    const pesoFranja = suave(0.75, 0.95, frente);
    const quedaTotal = (quedaLado * (1 - pesoRosto) + quedaFranja * pesoFranja) * irregular;
    // Sem queda, a camada afunda sob a pele numa faixa curta abaixo da linha (borda limpa).
    const tBase = tLinha - 0.05 - quedaTotal / altura;
    const [lx, , lz] = pontoCabeca(proporcoes, tLinha, theta);
    const [lnx, , lnz] = normalCabeca(proporcoes, tLinha, theta);
    const espL = espessura(compLinha, fio) * ESCALA;
    const raioLinha = Math.hypot(lx + lnx * espL, lz + lnz * espL);
    const cortina = Math.min(1, (quedaLado * (1 - pesoRosto)) / 0.08);
    return { theta, frente, lado, tLinha, compLinha, quedaTotal, tBase, pesoRosto, raioLinha, cortina };
  });

  const ruidoEm = (j: number, t: number) => {
    const [fa, fb] = tipo.frequencia;
    // j % COLUNAS: a costura repete o mesmo ruído dos dois lados.
    return ruido(((j % COLUNAS) / COLUNAS) * fa, t * fb);
  };

  const ponto = (i: number, j: number): [number, number, number] => {
    const c = colunas[j];
    const t = c.tBase + (1 - c.tBase) * (i / LINHAS);
    const comp = comprimentoNoPonto(ajustado, Math.max(t, c.tLinha), c.frente, c.lado);
    let esp: number;
    if (t >= c.tLinha) {
      // Na linha do cabelo o fio nasce rente: a camada engrossa conforme sobe (sem aba de capacete).
      // Com cortina, o cabelo que vem de cima já cobre a linha: espessura cheia.
      const cortina = Math.min(1, c.quedaTotal / 0.08);
      const crescer = 0.03 + 0.97 * suave(c.tLinha - 0.02, c.tLinha + 0.2, t);
      esp = espessura(comp, fio) * (crescer + (1 - crescer) * cortina * (1 - c.pesoRosto));
    } else {
      // Abaixo da linha: com queda vira cortina (mantém a espessura); sem queda, afunda.
      const espLinha = espessura(c.compLinha, fio);
      const cortina = Math.min(1, c.quedaTotal / 0.08);
      const rampa = suave(c.tLinha - 0.05, c.tLinha, t);
      // Franja fica rente à testa; laterais e nuca ganham folga da pele.
      const rente = c.pesoRosto * (1 - rampa);
      const naLinha = 0.03 + 0.97 * cortina * (1 - c.pesoRosto);
      esp = -0.012 + (espLinha * naLinha + 0.012) * Math.max(rampa, cortina) * (1 - 0.75 * rente);
    }
    // Mechas/cachos: relevo sobre a camada, proporcional à espessura.
    // Some perto do topo: lá todas as colunas convergem e o relevo viraria espinho.
    const pertoDoTopo = 1 - suave(0.9, 0.99, t);
    // Na passagem do lado para o rosto (costeleta) o relevo some: lá ele virava um calombo na bochecha.
    // E nos cortes que caem, perto da linha do cabelo (altura da orelha), onde virava volume.
    const pertoDaLinha = c.cortina * (1 - suave(0.04, 0.12, Math.abs(t - c.tLinha)));
    const transicao = (1 - 4 * c.pesoRosto * (1 - c.pesoRosto) * (t < c.tLinha ? 1 : 0)) * (1 - 0.85 * pertoDaLinha);
    const relevo = (ruidoEm(j, t) - 0.5) * tipo.amplitude * Math.min(Math.max(esp, 0), 0.12) * pertoDoTopo * transicao;
    const off = Math.max(-0.012, esp + relevo) * ESCALA;
    const tPele = Math.max(t, -0.28);
    const [px, py, pz] = pontoCabeca(proporcoes, tPele, c.theta);
    const [nx, ny, nz] = normalCabeca(proporcoes, tPele, c.theta);
    let x = px + nx * off;
    let y = py + ny * off;
    let z = pz + nz * off;
    if (t < c.tLinha && c.quedaTotal > 0.02) {
      // A cortina cai reta do ponto mais largo e abre de leve para baixo; nunca entra
      // para dentro logo abaixo da linha (era o vinco na altura da orelha).
      const desce = 1 - c.pesoRosto;
      const baixo = c.tLinha - t;
      const alvoCortina = c.raioLinha * (1 + 0.05 * Math.min(1, baixo / 0.3));
      const peso = suave(0, 0.05, baixo) * desce;
      const r = Math.hypot(x, z);
      if (r > 1e-6 && r < alvoCortina && peso > 0) {
        const alvo = r + (alvoCortina - r) * peso;
        x *= alvo / r;
        z *= alvo / r;
      }
      y = py;
    }
    return [x, y, z];
  };

  // Cor por mecha: mais clara no relevo, mais escura nas reentrâncias.
  const cores = (i: number, j: number): [number, number, number] => {
    const c = colunas[j];
    const t = c.tBase + (1 - c.tBase) * (i / LINHAS);
    const pertoDoTopo = 1 - suave(0.9, 0.99, t);
    // Fios: listras finas no sentido do fio sobre as mechas.
    const fios = ruido(((j % COLUNAS) / COLUNAS) * 260, t * 2) - 0.5;
    const v = 0.8 + (0.3 * (ruidoEm(j, t) - 0.5) + 0.35 * fios) * pertoDoTopo;
    return [v, v, v];
  };

  const geo = malhaGrade(LINHAS, COLUNAS, ponto, { cores });
  // Perto do topo as colunas convergem e a normal da malha fica irregular (manchas de luz):
  // lá, a normal vira a da pele, que é lisa.
  const normais = geo.attributes.normal as THREE.BufferAttribute;
  for (let i = 0; i <= LINHAS; i++) {
    for (let j = 0; j <= COLUNAS; j++) {
      const c = colunas[j];
      const t = c.tBase + (1 - c.tBase) * (i / LINHAS);
      const w = suave(0.86, 0.97, t);
      if (w <= 0) continue;
      const k = i * (COLUNAS + 1) + j;
      const [hx, hy, hz] = normalCabeca(proporcoes, Math.min(t, 0.999), c.theta);
      const nx = normais.getX(k) * (1 - w) + hx * w;
      const ny = normais.getY(k) * (1 - w) + hy * w;
      const nz = normais.getZ(k) * (1 - w) + hz * w;
      const len = Math.hypot(nx, ny, nz) || 1;
      normais.setXYZ(k, nx / len, ny / len, nz / len);
    }
  }
  return geo;
}
