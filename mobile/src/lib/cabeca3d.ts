// Cabeça 3D v1 (TASK-46): manequim de barbearia gerado das proporções medidas.
// Sem modelo licenciado: a superfície é um "loft" de seções horizontais em
// superelipse (mais quadradas no maxilar, redondas no crânio), com perfis de
// largura, frente e nuca tirados de proporções humanas médias, relevos do rosto
// (nariz, órbitas, sobrancelha, lábios, maçãs, queixo), orelhas e pescoço.
// Estilizada por desenho — e honesta sobre isso (RN05).
//
// Parâmetros da superfície: t = altura (0 = queixo, 1 = topo do crânio; negativo
// é pescoço) e θ = ângulo em volta do eixo vertical (0 = frente, +π/2 = lado +x).
// O cabelo e a máscara do rosto usam o mesmo (t, θ), então colam na pele.

import * as THREE from 'three';

import type { Medidas } from './analise-rosto';

export type ProporcoesCabeca = {
  /** Larguras relativas à das maçãs (= 1). */
  testa: number;
  mandibula: number;
  /** Comprimento do rosto (queixo à linha do cabelo) relativo à largura das maçãs. */
  comprimento: number;
};

export const PROPORCOES_PADRAO: ProporcoesCabeca = { testa: 0.9, mandibula: 0.82, comprimento: 1.3 };

export function proporcoesDeMedidas(medidas: Medidas | null): ProporcoesCabeca {
  if (!medidas) return PROPORCOES_PADRAO;
  return {
    testa: medidas.testa / medidas.macas,
    mandibula: medidas.mandibula / medidas.macas,
    comprimento: medidas.comprimento / medidas.macas,
  };
}

/** Escala da cena: largura das maçãs = ESCALA. Mantém a cabeça no enquadramento do palco. */
export const ESCALA = 0.88;
/** Altura queixo→topo em larguras de maçã, por unidade de comprimento do rosto (média humana ~1,27). */
export const ALTURA_POR_ROSTO = 1.27;
export const T_PESCOCO = -0.3;
/** Acima desta altura o crânio fecha em domo elíptico (topo redondo, nunca em bico). */
const T_DOMO = 0.8;
/** Altura das orelhas (centro). */
export const T_ORELHA = 0.47;

type Ancora = readonly [number, number];

/**
 * Interpolação cúbica monótona (Fritsch-Carlson): passa pelas âncoras sem
 * ondular nem passar do ponto entre elas — é o que evita "degraus" e "bicos".
 */
export function interpolar(ancoras: readonly Ancora[], t: number): number {
  const n = ancoras.length;
  if (t <= ancoras[0][0]) return ancoras[0][1];
  if (t >= ancoras[n - 1][0]) return ancoras[n - 1][1];
  let i = 0;
  while (t > ancoras[i + 1][0]) i++;
  const inclinacao = (k: number) => {
    if (k <= 0 || k >= n - 1) {
      const a = Math.max(0, Math.min(n - 2, k === 0 ? 0 : n - 2));
      return (ancoras[a + 1][1] - ancoras[a][1]) / (ancoras[a + 1][0] - ancoras[a][0]);
    }
    const d0 = (ancoras[k][1] - ancoras[k - 1][1]) / (ancoras[k][0] - ancoras[k - 1][0]);
    const d1 = (ancoras[k + 1][1] - ancoras[k][1]) / (ancoras[k + 1][0] - ancoras[k][0]);
    if (d0 * d1 <= 0) return 0;
    return (2 * d0 * d1) / (d0 + d1);
  };
  const [x0, y0] = ancoras[i];
  const [x1, y1] = ancoras[i + 1];
  const h = x1 - x0;
  const s = (t - x0) / h;
  const m0 = inclinacao(i) * h;
  const m1 = inclinacao(i + 1) * h;
  const s2 = s * s;
  const s3 = s2 * s;
  return (2 * s3 - 3 * s2 + 1) * y0 + (s3 - 2 * s2 + s) * m0 + (-2 * s3 + 3 * s2) * y1 + (s3 - s2) * m1;
}

/** Fecha o perfil em domo elíptico acima de T_DOMO. */
function comDomo(perfil: (t: number) => number, t: number): number {
  if (t <= T_DOMO) return perfil(t);
  const f = Math.min(1, (t - T_DOMO) / (1 - T_DOMO));
  return perfil(T_DOMO) * Math.sqrt(Math.max(0, 1 - f * f));
}

/** Meia-largura (x) da cabeça na altura t, em larguras de maçã (maçãs = 0,5). */
export function meiaLargura(t: number, p: ProporcoesCabeca): number {
  const craneo = 0.53 * Math.max(p.testa, 0.94);
  return comDomo(
    (tt) =>
      interpolar(
        [
          [T_PESCOCO, 0.3],
          [-0.04, 0.3],
          [0.05, 0.33],
          [0.12, 0.42 * p.mandibula],
          [0.22, 0.5 * p.mandibula],
          [0.42, 0.5],
          [0.6, 0.5 * p.testa],
          [T_DOMO, craneo],
        ],
        tt
      ),
    t
  );
}

/** Profundidade da frente (rosto) no eixo central, sem os relevos. */
export function profundidadeFrente(t: number): number {
  return comDomo(
    (tt) =>
      interpolar(
        [
          [T_PESCOCO, 0.2],
          [-0.08, 0.22],
          [0, 0.42],
          [0.07, 0.6],
          [0.22, 0.62],
          [0.45, 0.6],
          [0.54, 0.65],
          [0.66, 0.62],
          [T_DOMO, 0.5],
        ],
        tt
      ),
    t
  );
}

/** Profundidade da nuca (para trás do eixo das orelhas). */
export function profundidadeNuca(t: number): number {
  return comDomo(
    (tt) =>
      interpolar(
        [
          [T_PESCOCO, 0.36],
          [0, 0.36],
          [0.15, 0.42],
          [0.3, 0.54],
          [0.45, 0.66],
          [0.6, 0.73],
          [T_DOMO, 0.66],
        ],
        tt
      ),
    t
  );
}

/** Expoente da superelipse: maior = seção mais quadrada (maxilar quadrado). */
function expoente(t: number, frente: boolean, p: ProporcoesCabeca): number {
  const quadrado = Math.max(0, Math.min(1, (p.mandibula - 0.75) / 0.25));
  const base = interpolar(
    [
      [T_PESCOCO, 2],
      [0.2, 2.3 + 0.7 * quadrado],
      [0.42, 2.3],
      [0.7, 2.1],
      [1, 2],
    ],
    t
  );
  // O rosto é mais "chapado" que a nuca.
  return frente ? base + 0.35 * Math.max(0, Math.min(1, (0.75 - Math.abs(t - 0.4)) / 0.3)) : base;
}

function gauss(v: number, centro: number, sigma: number): number {
  const d = (v - centro) / sigma;
  return Math.exp(-0.5 * d * d);
}

/** Relevo frontal (em z) do rosto: nariz, órbitas, sobrancelha, lábios, maçãs, queixo. */
export function relevoRosto(t: number, x: number): number {
  const ax = Math.abs(x);
  const nariz =
    interpolar(
      [
        [0.29, 0],
        [0.33, 0.1],
        [0.36, 0.15],
        [0.42, 0.11],
        [0.5, 0.05],
        [0.56, 0.015],
        [0.6, 0],
      ],
      t
    ) * gauss(x, 0, 0.045 + 0.05 * gauss(t, 0.33, 0.025));
  const asas = 0.05 * gauss(ax, 0.075, 0.035) * gauss(t, 0.325, 0.02);
  const labioSup = 0.03 * gauss(t, 0.255, 0.018) * gauss(x, 0, 0.11);
  const labioInf = 0.028 * gauss(t, 0.2, 0.02) * gauss(x, 0, 0.1);
  const boca = -0.012 * gauss(t, 0.228, 0.006) * gauss(x, 0, 0.12);
  const orbita = -0.055 * gauss(ax, 0.17, 0.075) * gauss(t, 0.47, 0.04);
  const olho = 0.022 * gauss(ax, 0.17, 0.04) * gauss(t, 0.465, 0.02);
  const sobrancelha = 0.025 * gauss(t, 0.535, 0.025) * gauss(ax, 0.17, 0.12);
  const queixo = 0.02 * gauss(t, 0.07, 0.035) * gauss(x, 0, 0.09);
  const macas = 0.025 * gauss(ax, 0.33, 0.08) * gauss(t, 0.43, 0.05);
  return nariz + asas + labioSup + labioInf + boca + orbita + olho + sobrancelha + queixo + macas;
}

export function alturaTotal(p: ProporcoesCabeca): number {
  return ALTURA_POR_ROSTO * p.comprimento;
}

/** y da altura t, com a cabeça (queixo→topo) centrada em 0. Já na escala da cena. */
export function yDeT(t: number, p: ProporcoesCabeca): number {
  return (t - 0.5) * alturaTotal(p) * ESCALA;
}

/** Ponto da pele em (t, θ), na escala da cena. */
export function pontoCabeca(p: ProporcoesCabeca, t: number, theta: number): [number, number, number] {
  const s = Math.sin(theta);
  const c = Math.cos(theta);
  const frente = c >= 0;
  const n = expoente(t, frente, p);
  const w = meiaLargura(t, p);
  const x = w * Math.sign(s) * Math.pow(Math.abs(s), 2 / n);
  let z = (frente ? profundidadeFrente(t) : -profundidadeNuca(t)) * Math.pow(Math.abs(c), 2 / n);
  if (frente && t > 0 && t < 0.62) {
    // Relevos só de frente; somem suavemente para os lados.
    const pesoFrente = Math.min(1, Math.max(0, (c - 0.3) / 0.4));
    z += relevoRosto(t, x) * pesoFrente;
  }
  return [x * ESCALA, yDeT(t, p), z * ESCALA];
}

/** Normal da pele em (t, θ), por diferenças finitas. */
export function normalCabeca(p: ProporcoesCabeca, t: number, theta: number): [number, number, number] {
  const e = 1e-3;
  const a = pontoCabeca(p, Math.min(1, t + e), theta);
  const b = pontoCabeca(p, Math.max(T_PESCOCO, t - e), theta);
  const c = pontoCabeca(p, t, theta + e);
  const d = pontoCabeca(p, t, theta - e);
  const dt = [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const dθ = [c[0] - d[0], c[1] - d[1], c[2] - d[2]];
  // θ cresce para +x a partir da frente: dθ × dt aponta para fora.
  let nx = dθ[1] * dt[2] - dθ[2] * dt[1];
  let ny = dθ[2] * dt[0] - dθ[0] * dt[2];
  let nz = dθ[0] * dt[1] - dθ[1] * dt[0];
  const len = Math.hypot(nx, ny, nz);
  if (len < 1e-9) return [0, 1, 0];
  nx /= len;
  ny /= len;
  nz /= len;
  return [nx, ny, nz];
}

/**
 * Malha de grade (t × θ) com a costura atrás da cabeça (θ = π), onde o cabelo
 * esconde — nunca no meio do rosto. As normais da costura são unificadas.
 */
export function malhaGrade(
  linhas: number,
  colunas: number,
  ponto: (linha: number, coluna: number) => [number, number, number],
  extras?: { cores?: (linha: number, coluna: number) => [number, number, number] }
): THREE.BufferGeometry {
  const posicoes = new Float32Array((linhas + 1) * (colunas + 1) * 3);
  const cores = extras?.cores ? new Float32Array((linhas + 1) * (colunas + 1) * 3) : null;
  for (let i = 0; i <= linhas; i++) {
    for (let j = 0; j <= colunas; j++) {
      const k = (i * (colunas + 1) + j) * 3;
      const [x, y, z] = ponto(i, j);
      posicoes[k] = x;
      posicoes[k + 1] = y;
      posicoes[k + 2] = z;
      if (cores) {
        const [r, g, b] = extras!.cores!(i, j);
        cores[k] = r;
        cores[k + 1] = g;
        cores[k + 2] = b;
      }
    }
  }
  const indices: number[] = [];
  for (let i = 0; i < linhas; i++) {
    for (let j = 0; j < colunas; j++) {
      const a = i * (colunas + 1) + j;
      const b = a + 1;
      const c = a + colunas + 1;
      const d = c + 1;
      // Linha i cresce para cima, coluna j cresce no sentido de θ: (a, b, c) fica anti-horário visto de fora.
      indices.push(a, b, c, b, d, c);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(posicoes, 3));
  if (cores) geo.setAttribute('color', new THREE.BufferAttribute(cores, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  // Costura: coluna 0 e coluna final são o mesmo ponto; normal média nas duas.
  const normais = geo.attributes.normal as THREE.BufferAttribute;
  for (let i = 0; i <= linhas; i++) {
    const a = i * (colunas + 1);
    const b = a + colunas;
    const nx = normais.getX(a) + normais.getX(b);
    const ny = normais.getY(a) + normais.getY(b);
    const nz = normais.getZ(a) + normais.getZ(b);
    const len = Math.hypot(nx, ny, nz) || 1;
    normais.setXYZ(a, nx / len, ny / len, nz / len);
    normais.setXYZ(b, nx / len, ny / len, nz / len);
  }
  return geo;
}

/** θ da coluna j: começa atrás (π) e dá a volta, para a costura ficar na nuca. */
export function thetaDaColuna(j: number, colunas: number): number {
  return Math.PI + (2 * Math.PI * j) / colunas;
}

/** Junta geometrias indexadas com posição e normal numa só. */
export function juntarGeometrias(geos: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const posicoes: number[] = [];
  const normais: number[] = [];
  const indices: number[] = [];
  let base = 0;
  for (const g of geos) {
    const pos = g.attributes.position as THREE.BufferAttribute;
    const nor = g.attributes.normal as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      posicoes.push(pos.getX(i), pos.getY(i), pos.getZ(i));
      normais.push(nor.getX(i), nor.getY(i), nor.getZ(i));
    }
    const idx = g.getIndex();
    if (idx) for (let i = 0; i < idx.count; i++) indices.push(idx.getX(i) + base);
    else for (let i = 0; i < pos.count; i++) indices.push(i + base);
    base += pos.count;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(posicoes, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normais, 3));
  geo.setIndex(indices);
  return geo;
}

/** Orelha estilizada: elipsoide achatado com a concha levemente côncava, inclinada para trás. */
function construirOrelha(p: ProporcoesCabeca, lado: 1 | -1): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(1, 20, 16);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const altura = 0.12 * ESCALA * Math.min(1.15, p.comprimento / 1.3);
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    // Concha: o lado de fora afunda no meio, a borda (hélice) fica.
    if (x > 0) x *= 1 - 0.55 * Math.exp(-((y * y + z * z) / 0.35));
    pos.setXYZ(i, x * 0.03 * ESCALA, y * altura, z * 0.075 * ESCALA);
  }
  geo.rotateX(-0.22);
  if (lado < 0) {
    geo.scale(-1, 1, 1);
    // Espelhar inverte a ordem dos triângulos: desfaz para a face continuar para fora.
    const idx = geo.getIndex()!;
    for (let i = 0; i < idx.count; i += 3) {
      const a = idx.getX(i + 1);
      idx.setX(i + 1, idx.getX(i + 2));
      idx.setX(i + 2, a);
    }
  }
  const [xBorda, y] = pontoCabeca(p, T_ORELHA, (lado * Math.PI) / 2);
  geo.translate(xBorda + lado * 0.012 * ESCALA, y, -0.04 * ESCALA);
  geo.computeVertexNormals();
  return geo;
}

/** Fecha o pescoço embaixo com um disco. */
function construirBasePescoco(p: ProporcoesCabeca, colunas: number): THREE.BufferGeometry {
  const posicoes: number[] = [];
  const indices: number[] = [];
  const [, y] = pontoCabeca(p, T_PESCOCO, 0);
  posicoes.push(0, y, (0.2 - 0.36) * 0.5 * ESCALA);
  for (let j = 0; j <= colunas; j++) {
    const [x, , z] = pontoCabeca(p, T_PESCOCO, thetaDaColuna(j, colunas));
    posicoes.push(x, y, z);
  }
  for (let j = 1; j <= colunas; j++) indices.push(0, j + 1, j);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(posicoes, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

const LINHAS_CABECA = 120;
const COLUNAS_CABECA = 128;

/** t da linha i da malha da cabeça: mais linhas no rosto, onde há detalhe. */
export function tDaLinha(i: number, linhas: number): number {
  const s = i / linhas;
  return T_PESCOCO + (1 - T_PESCOCO) * s;
}

/** detalhe < 1 deixa a malha mais leve (miniaturas). */
export function construirCabeca(p: ProporcoesCabeca, detalhe = 1): THREE.BufferGeometry {
  const linhas = Math.max(24, Math.round(LINHAS_CABECA * detalhe));
  const colunas = Math.max(32, Math.round(COLUNAS_CABECA * detalhe));
  const pele = malhaGrade(linhas, colunas, (i, j) => pontoCabeca(p, tDaLinha(i, linhas), thetaDaColuna(j, colunas)));
  return juntarGeometrias([
    pele,
    construirOrelha(p, 1),
    construirOrelha(p, -1),
    construirBasePescoco(p, colunas),
  ]);
}
