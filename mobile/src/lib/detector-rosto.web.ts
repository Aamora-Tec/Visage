import type { ResultadoFormato } from './analise-rosto';

/** Fora do aparelho não há ML Kit: a tela cai na correção manual (RF14). */
export async function analisarFotoFrontal(_uri: string): Promise<ResultadoFormato | null> {
  return null;
}
