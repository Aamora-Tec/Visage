import { classificarFormato, medirProporcoes, type ResultadoFormato } from './analise-rosto';
import { detectarRostos } from './mlkit-rosto';
import { ovalDoRosto } from './oval-rosto';

export type AnaliseDaFoto = { resultado: ResultadoFormato | null; motivo?: string };

/**
 * Mede a foto frontal no aparelho (ML Kit, offline). As medidas alimentam o 3D e,
 * se a IA (analise-ia.ts) falhar, o formato vem daqui. Sem resultado, devolve o
 * MOTIVO, que a tela de análise mostra
 * (TASK-37). Cai na correção manual (RF14) em qualquer caso.
 */
export async function analisarFotoFrontal(uri: string): Promise<AnaliseDaFoto> {
  try {
    const rostos = await detectarRostos(uri, 'medir');
    if (!rostos.length) return { resultado: null, motivo: 'nenhum rosto encontrado na foto frontal' };
    const oval = ovalDoRosto(rostos[0]);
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
