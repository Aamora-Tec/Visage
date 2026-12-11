import { classificarFormato, medirProporcoes, type ResultadoFormato } from './analise-rosto';
import { detectarRostos } from './mlkit-rosto';

export type AnaliseDaFoto = { resultado: ResultadoFormato | null; motivo?: string };

/**
 * Analisa a foto frontal no aparelho (ML Kit, offline — RNF12: nada sai do
 * telefone). Sem resultado, devolve o MOTIVO, que a tela de análise mostra
 * (TASK-37). Cai na correção manual (RF14) em qualquer caso.
 */
export async function analisarFotoFrontal(uri: string): Promise<AnaliseDaFoto> {
  try {
    const rostos = await detectarRostos(uri, 'medir');
    if (!rostos.length) return { resultado: null, motivo: 'nenhum rosto encontrado na foto frontal' };
    const oval = rostos[0].contours?.find((c) => c.type === 'faceOval')?.points ?? null;
    if (!oval || oval.length < 8) {
      return { resultado: null, motivo: `rosto achado, mas sem contorno (${oval?.length ?? 0} pontos)` };
    }
    const medidas = medirProporcoes(oval);
    if (!medidas) return { resultado: null, motivo: 'contorno sem medidas válidas' };
    return { resultado: classificarFormato(medidas) };
  } catch (err) {
    return { resultado: null, motivo: `erro do ML Kit: ${String((err as Error)?.message ?? err)}` };
  }
}
