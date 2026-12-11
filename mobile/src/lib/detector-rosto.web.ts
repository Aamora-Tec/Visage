import type { AnaliseDaFoto } from './detector-rosto';

/** Fora do aparelho não há ML Kit: a tela cai na correção manual (RF14). */
export async function analisarFotoFrontal(_uri: string): Promise<AnaliseDaFoto> {
  return { resultado: null, motivo: 'medição automática só no aparelho' };
}
