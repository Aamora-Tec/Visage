import * as THREE from 'three';

/** Na web, o TextureLoader do próprio three resolve. Falha vira null. */
export async function carregarTextura(uri: string): Promise<THREE.Texture | null> {
  try {
    const textura = await new THREE.TextureLoader().loadAsync(uri);
    textura.colorSpace = THREE.SRGBColorSpace;
    return textura;
  } catch (err) {
    console.warn('textura do rosto falhou na web:', err);
    return null;
  }
}
