// Geometria da análise facial (RF09-RF10): mede proporções no contorno do rosto
// e classifica o formato com confiança. Puro e determinístico (RNF10); o
// detector nativo (ML Kit) só entrega os pontos.

import type { FormatoRosto } from './recomendacao';

export type Ponto = { x: number; y: number };

export type Medidas = {
  comprimento: number;
  testa: number;
  macas: number;
  mandibula: number;
};

export type ResultadoFormato = {
  formato: FormatoRosto;
  /** 0-100; distância relativa ao segundo colocado. */
  confianca: number;
  medidas: Medidas;
};

/** Largura do contorno na altura y (fração 0-1 do topo à base). */
function larguraNaAltura(pontos: Ponto[], fracao: number): number {
  const ys = pontos.map((p) => p.y);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const alvo = minY + (maxY - minY) * fracao;
  const faixa = (maxY - minY) * 0.06;
  const naFaixa = pontos.filter((p) => Math.abs(p.y - alvo) <= faixa);
  if (naFaixa.length < 2) return 0;
  const xs = naFaixa.map((p) => p.x);
  return Math.max(...xs) - Math.min(...xs);
}

export function medirProporcoes(contornoRosto: Ponto[]): Medidas | null {
  if (contornoRosto.length < 8) return null;
  const ys = contornoRosto.map((p) => p.y);
  const comprimento = Math.max(...ys) - Math.min(...ys);
  const testa = larguraNaAltura(contornoRosto, 0.22);
  const macas = Math.max(
    larguraNaAltura(contornoRosto, 0.42),
    larguraNaAltura(contornoRosto, 0.5),
    larguraNaAltura(contornoRosto, 0.58)
  );
  const mandibula = larguraNaAltura(contornoRosto, 0.78);
  if (comprimento <= 0 || testa <= 0 || macas <= 0 || mandibula <= 0) return null;
  return { comprimento, testa, macas, mandibula };
}

// Protótipos de proporção por formato: [comprimento/maçãs, testa/maçãs, mandíbula/maçãs].
const PROTOTIPOS: Record<FormatoRosto, [number, number, number]> = {
  oval: [1.35, 0.9, 0.78],
  redondo: [1.08, 0.88, 0.85],
  quadrado: [1.12, 0.94, 0.96],
  retangular: [1.55, 0.93, 0.93],
  coracao: [1.3, 1.0, 0.7],
  diamante: [1.4, 0.8, 0.75],
  triangular: [1.2, 0.78, 1.0],
};

export function classificarFormato(medidas: Medidas): ResultadoFormato {
  const r: [number, number, number] = [
    medidas.comprimento / medidas.macas,
    medidas.testa / medidas.macas,
    medidas.mandibula / medidas.macas,
  ];

  const distancias = (Object.entries(PROTOTIPOS) as [FormatoRosto, [number, number, number]][])
    .map(([formato, p]) => {
      const d = Math.hypot((r[0] - p[0]) / 0.25, (r[1] - p[1]) / 0.1, (r[2] - p[2]) / 0.12);
      return { formato, d };
    })
    .sort((a, b) => a.d - b.d);

  const [melhor, segundo] = distancias;
  // Confiança pela separação relativa: colado no protótipo e longe do vice = alta.
  const separacao = segundo.d > 0 ? (segundo.d - melhor.d) / segundo.d : 0;
  const proximidade = 1 / (1 + melhor.d);
  const confianca = Math.round(100 * Math.min(0.97, 0.35 + 0.4 * separacao + 0.4 * proximidade));

  return { formato: melhor.formato, confianca, medidas };
}

/** Gera um contorno oval sintético (para testes e calibração). */
export function contornoSintetico(
  comprimento: number,
  testa: number,
  macas: number,
  mandibula: number,
  passos = 36
): Ponto[] {
  const pontos: Ponto[] = [];
  for (let i = 0; i <= passos; i++) {
    const f = i / passos;
    const y = f * comprimento;
    let meiaLargura: number;
    if (f <= 0.22) {
      meiaLargura = (testa / 2) * (0.6 + (0.4 * f) / 0.22);
    } else if (f <= 0.5) {
      const t = (f - 0.22) / 0.28;
      meiaLargura = testa / 2 + (macas / 2 - testa / 2) * t;
    } else if (f <= 0.78) {
      const t = (f - 0.5) / 0.28;
      meiaLargura = macas / 2 + (mandibula / 2 - macas / 2) * t;
    } else {
      const t = (f - 0.78) / 0.22;
      meiaLargura = (mandibula / 2) * (1 - 0.85 * t);
    }
    pontos.push({ x: 100 - meiaLargura, y }, { x: 100 + meiaLargura, y });
  }
  return pontos;
}
