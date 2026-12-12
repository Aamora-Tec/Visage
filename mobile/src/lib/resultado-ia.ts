// Contrato com o Worker visage-ia (TASK-45) e a aplicação da resposta no perfil.
// Puro: a chamada de rede mora em analise-ia.ts.

import type { Comprimento, Densidade, FormatoRosto, LinhaCabelo, Perfil, TipoFio } from './recomendacao.ts';
import type { Pose } from './scan.ts';

type Item<T extends string> = { valor: T; confianca: number };

export type RespostaIA = {
  fotoUtil: boolean;
  motivo: string;
  formato: Item<FormatoRosto>;
  tipoFio: Item<TipoFio>;
  densidade: Item<Densidade>;
  linha: Item<LinhaCabelo>;
  comprimentoAtual: Item<Comprimento | 'raspado'>;
  modelo?: string;
};

export type CampoAnalisado = 'formato' | 'tipoFio' | 'densidade' | 'linha';
export type Confiancas = Partial<Record<CampoAnalisado, number>>;

/** Abaixo disso o palpite da IA não substitui o que já está na tela. */
export const CONFIANCA_MINIMA = 35;

/**
 * Duas fotos: a frontal e um perfil (na falta, um três quartos). Cada foto a mais
 * gasta ~50 neurônios da cota grátis diária da Cloudflare; com duas, cabem ~80 scans por dia.
 */
export function escolherPoses(disponiveis: Pose[]): Pose[] {
  if (!disponiveis.includes('frontal')) return [];
  const ordem: Pose[] = ['frontal', 'perfil-esq', 'perfil-dir', 'meia-esq', 'meia-dir'];
  return ordem.filter((p) => disponiveis.includes(p)).slice(0, 2);
}

/**
 * Aplica a resposta: cada campo com confiança suficiente entra no perfil com o
 * seu chip de confiança. O comprimento desejado continua escolha do usuário.
 */
export function aplicarRespostaIA(perfil: Perfil, r: RespostaIA): { perfil: Perfil; confiancas: Confiancas } {
  const novo: Perfil = { ...perfil };
  const confiancas: Confiancas = {};
  if (!r.fotoUtil) return { perfil: novo, confiancas };
  const campos: CampoAnalisado[] = ['formato', 'tipoFio', 'densidade', 'linha'];
  for (const campo of campos) {
    const item = r[campo];
    if (item.confianca < CONFIANCA_MINIMA) continue;
    (novo as Record<CampoAnalisado, string>)[campo] = item.valor;
    confiancas[campo] = item.confianca;
  }
  return { perfil: novo, confiancas };
}

/** Confere o JSON do servidor antes de usar (versões diferentes do app e da API). */
export function ehRespostaIA(x: unknown): x is RespostaIA {
  if (!x || typeof x !== 'object') return false;
  const o = x as Record<string, unknown>;
  const item = (v: unknown) =>
    !!v && typeof v === 'object' && typeof (v as Item<string>).valor === 'string' && typeof (v as Item<string>).confianca === 'number';
  return (
    typeof o.fotoUtil === 'boolean' &&
    item(o.formato) &&
    item(o.tipoFio) &&
    item(o.densidade) &&
    item(o.linha) &&
    item(o.comprimentoAtual)
  );
}
