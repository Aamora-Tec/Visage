import type { LeituraDePose } from './validacao-pose';

/** Na web (captura simulada) não há ML Kit: a leitura não é confiável e tudo passa. */
export async function lerPoseDaFoto(_uri: string): Promise<LeituraDePose> {
  return { confiavel: false, temRosto: true, anguloY: 0, anguloX: 0 };
}
