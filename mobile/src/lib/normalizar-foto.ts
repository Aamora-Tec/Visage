import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

import { detectarRostos } from './mlkit-rosto';
import { grausParaEmPe, LADO_MAXIMO } from './orientacao-foto';

/**
 * Deixa a foto da câmera em pé e com no máximo LADO_MAXIMO px (TASK-42).
 * A foto bruta sai de lado (referencial do sensor) e com ~12 MP: deitada,
 * atrapalha a medição; enorme, estoura a textura da GPU no modelo 3D.
 *
 * Autocorreção do sentido: gira pelo que a câmera informou e, se o ML Kit não
 * achar rosto, tenta 180° a mais — o erro possível do mapa é sempre meia volta.
 */
export async function normalizarFoto(uri: string, orientacao?: string): Promise<string> {
  const reduzir = { maxWidth: LADO_MAXIMO, maxHeight: LADO_MAXIMO };
  const graus = grausParaEmPe(orientacao);

  const renderizar = async (rotacao: number) => {
    const contexto = ImageManipulator.manipulate(uri, reduzir);
    if (rotacao % 360 !== 0) contexto.rotate(rotacao % 360);
    const imagem = await contexto.renderAsync();
    const salvo = await imagem.saveAsync({ format: SaveFormat.JPEG, compress: 0.9 });
    return salvo.uri;
  };

  const primeira = await renderizar(graus);
  if (graus === 0) return primeira;
  try {
    const rostos = await detectarRostos(primeira, 'pose');
    if (rostos.length > 0) return primeira;
    const meiaVolta = await renderizar(graus + 180);
    const rostosMeiaVolta = await detectarRostos(meiaVolta, 'pose');
    return rostosMeiaVolta.length > 0 ? meiaVolta : primeira;
  } catch {
    // Sem detector, fica com a rotação informada pela câmera.
    return primeira;
  }
}
