import FaceDetection from '@react-native-ml-kit/face-detection';

import type { LeituraDePose } from './validacao-pose';

/** Lê rosto e ângulos de Euler da foto (rápido: sem contornos). */
export async function lerPoseDaFoto(uri: string): Promise<LeituraDePose> {
  try {
    const rostos = await FaceDetection.detect(uri, {
      performanceMode: 'fast',
      contourMode: 'none',
      landmarkMode: 'none',
      classificationMode: 'none',
      minFaceSize: 0.15,
    });
    const rosto = rostos?.[0];
    if (!rosto) return { confiavel: true, temRosto: false, anguloY: 0, anguloX: 0 };
    return {
      confiavel: true,
      temRosto: true,
      anguloY: rosto.rotationY ?? 0,
      anguloX: rosto.rotationX ?? 0,
    };
  } catch (err) {
    console.warn('leitura de pose falhou:', err);
    // Falha do leitor não pode travar a captura.
    return { confiavel: false, temRosto: true, anguloY: 0, anguloX: 0 };
  }
}
