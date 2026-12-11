import FaceDetection from '@react-native-ml-kit/face-detection';

import { classificarFormato, medirProporcoes, type ResultadoFormato } from './analise-rosto';

export type AnaliseDaFoto = { resultado: ResultadoFormato | null; motivo?: string };

/**
 * Analisa a foto frontal no aparelho (ML Kit, offline — RNF12: nada sai do
 * telefone). Sem resultado, devolve o MOTIVO — a tela de análise mostra, para
 * o teste de aparelho saber por que não mediu (TASK-37). Cai na correção
 * manual (RF14) em qualquer caso.
 */
export async function analisarFotoFrontal(uri: string): Promise<AnaliseDaFoto> {
  try {
    const rostos = await FaceDetection.detect(uri, {
      performanceMode: 'accurate',
      contourMode: 'all',
      landmarkMode: 'none',
      classificationMode: 'none',
    });
    if (!rostos?.length) return { resultado: null, motivo: 'nenhum rosto encontrado na foto frontal' };
    const contorno = rostos[0]?.contours?.face?.points;
    if (!contorno || contorno.length < 8) {
      return { resultado: null, motivo: `rosto achado, mas sem contorno (${contorno?.length ?? 0} pontos)` };
    }
    const medidas = medirProporcoes(contorno);
    if (!medidas) return { resultado: null, motivo: 'contorno sem medidas válidas' };
    return { resultado: classificarFormato(medidas) };
  } catch (err) {
    return { resultado: null, motivo: `erro do ML Kit: ${String((err as Error)?.message ?? err)}` };
  }
}
