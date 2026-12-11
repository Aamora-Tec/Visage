import { detectarRostos } from './mlkit-rosto';
import type { LeituraDePose } from './validacao-pose';

/** Lê rosto e ângulos de Euler da foto (modo rápido, sem contornos). */
export async function lerPoseDaFoto(uri: string): Promise<LeituraDePose> {
  try {
    const rostos = await detectarRostos(uri, 'pose');
    const rosto = rostos[0];
    if (!rosto) return { confiavel: true, temRosto: false, anguloY: 0, anguloX: 0 };
    return {
      confiavel: true,
      temRosto: true,
      anguloY: rosto.headEulerAngleY ?? 0,
      anguloX: rosto.headEulerAngleX ?? 0,
    };
  } catch (err) {
    console.warn('leitura de pose falhou:', err);
    // Falha do leitor não pode travar a captura.
    return { confiavel: false, temRosto: true, anguloY: 0, anguloX: 0 };
  }
}
