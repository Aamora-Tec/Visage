import { Image } from 'react-native';
import * as THREE from 'three';

/**
 * Textura da foto no aparelho sem expo-three (TASK-35): o expo-gl aceita
 * `{ localUri }` como dado do texImage2D, então a foto sobe direto do arquivo
 * para a GPU. Qualquer falha devolve null e o modelo segue manequim.
 */
export async function carregarTextura(uri: string): Promise<THREE.Texture | null> {
  try {
    const { width, height } = await new Promise<{ width: number; height: number }>((ok, falha) =>
      Image.getSize(uri, (w, h) => ok({ width: w, height: h }), falha)
    );
    const textura = new THREE.Texture();
    // Caminho de DataTexture do three: entrega image.data ao texImage2D do expo-gl.
    textura.image = { data: { localUri: uri }, width, height } as unknown as HTMLImageElement;
    (textura as unknown as { isDataTexture: boolean }).isDataTexture = true;
    textura.generateMipmaps = false;
    textura.minFilter = THREE.LinearFilter;
    textura.magFilter = THREE.LinearFilter;
    textura.needsUpdate = true;
    return textura;
  } catch (err) {
    console.warn('textura do rosto falhou no aparelho:', err);
    return null;
  }
}
