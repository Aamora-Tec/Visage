// Validação de pose na foto capturada (RF05 v0 / TASK-30): sem frame
// processor ainda — o ML Kit roda na foto e os ângulos de Euler dizem se a
// pose pedida foi cumprida. Regras puras separadas do detector para teste.

import type { Pose } from './scan';

export type LeituraDePose = {
  /** false quando não houve leitor de verdade (web ou falha): a validação não opina. */
  confiavel: boolean;
  temRosto: boolean;
  /** Guinada (yaw) em graus; sinal varia por plataforma, as regras usam módulo. */
  anguloY: number;
  /** Inclinação (pitch) em graus. */
  anguloX: number;
};

export type ResultadoValidacao = {
  ok: boolean;
  problema?: string;
};

/** Faixas de |yaw| por pose. A v0 valida magnitude (sinal de yaw varia por aparelho). */
const FAIXAS: Record<Pose, { min: number; max: number; nome: string }> = {
  frontal: { min: 0, max: 14, nome: 'de frente' },
  'meia-esq': { min: 15, max: 50, nome: 'meio virada' },
  'meia-dir': { min: 15, max: 50, nome: 'meio virada' },
  'perfil-esq': { min: 50, max: 95, nome: 'de perfil' },
  'perfil-dir': { min: 50, max: 95, nome: 'de perfil' },
};

export function validarLeitura(pose: Pose, leitura: LeituraDePose): ResultadoValidacao {
  if (!leitura.confiavel) return { ok: true };
  if (!leitura.temRosto) {
    return { ok: false, problema: 'Não achei um rosto na foto — centralize e tente de novo.' };
  }
  if (Math.abs(leitura.anguloX) > 25) {
    return { ok: false, problema: 'Cabeça muito inclinada — olhe na altura da câmera.' };
  }
  const faixa = FAIXAS[pose];
  const giro = Math.abs(leitura.anguloY);
  if (giro < faixa.min) {
    return { ok: false, problema: `Vire um pouco mais — esta pose é ${faixa.nome}.` };
  }
  if (giro > faixa.max) {
    return { ok: false, problema: `Virou demais — volte um pouco (pose ${faixa.nome}).` };
  }
  return { ok: true };
}
