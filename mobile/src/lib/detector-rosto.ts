import FaceDetection from '@react-native-ml-kit/face-detection';

import { classificarFormato, medirProporcoes, type ResultadoFormato } from './analise-rosto';

/**
 * Analisa a foto frontal no aparelho (ML Kit, offline — RNF12: nada sai do
 * telefone). Devolve null quando não há rosto ou contorno utilizável; a tela
 * cai na correção manual (RF14).
 */
export async function analisarFotoFrontal(uri: string): Promise<ResultadoFormato | null> {
  try {
    const rostos = await FaceDetection.detect(uri, {
      performanceMode: 'accurate',
      contourMode: 'all',
      landmarkMode: 'none',
      classificationMode: 'none',
    });
    const rosto = rostos?.[0];
    const contorno = rosto?.contours?.face?.points;
    if (!contorno || contorno.length < 8) return null;
    const medidas = medirProporcoes(contorno);
    if (!medidas) return null;
    return classificarFormato(medidas);
  } catch (err) {
    console.warn('análise facial falhou:', err);
    return null;
  }
}
