// ML Kit de rosto via módulo Expo da Infinite Red (TASK-41). O pacote antigo
// (@react-native-ml-kit) é módulo legado e quebrava na camada de
// compatibilidade da arquitetura nova: "Exception in HostFunction ...
// getClass() on a null object reference" (visto no teste da v0.6.0).
//
// O nativo é UM detector com UM conjunto de opções: reconfiguramos quando o
// modo muda. Chamamos o módulo direto (e não a classe do pacote) porque a
// classe engole o erro num console.error — e o motivo precisa chegar à tela.

import type {
  RNMLKitFace,
  RNMLKitFaceDetectionResult,
  RNMLKitFaceDetectorOptions,
} from '@infinitered/react-native-mlkit-face-detection';
import ModuloNativo from '@infinitered/react-native-mlkit-face-detection/build/module/RNMLKitFaceDetectionModule';

export type ModoDeteccao = 'medir' | 'pose';

const OPCOES: Record<ModoDeteccao, RNMLKitFaceDetectorOptions> = {
  // Medição: precisão e contornos (o faceOval mede testa, maçãs e mandíbula).
  medir: {
    performanceMode: 'accurate',
    contourMode: true,
    landmarkMode: false,
    classificationMode: false,
    minFaceSize: 0.1,
    isTrackingEnabled: false,
  },
  // Pose: só os ângulos, rápido.
  pose: {
    performanceMode: 'fast',
    contourMode: false,
    landmarkMode: false,
    classificationMode: false,
    minFaceSize: 0.15,
    isTrackingEnabled: false,
  },
};

let modoConfigurado: ModoDeteccao | null = null;

export async function detectarRostos(uri: string, modo: ModoDeteccao): Promise<RNMLKitFace[]> {
  if (modoConfigurado !== modo) {
    await ModuloNativo.initialize(OPCOES[modo]);
    modoConfigurado = modo;
  }
  const resultado = (await ModuloNativo.detectFaces(uri)) as Partial<RNMLKitFaceDetectionResult> | undefined;
  if (!resultado) throw new Error('o detector não devolveu resultado');
  // No Android o resultado traz só faces e imagePath: success e error existem
  // só no iOS, apesar dos tipos do pacote. Falha só quando vier explícita.
  if (resultado.success === false) throw new Error(resultado.error ?? 'detecção falhou sem mensagem');
  return resultado.faces ?? [];
}

