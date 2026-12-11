import type * as THREE from 'three';

/**
 * Carrega a foto como textura no aparelho (expo-three sobre expo-gl).
 * Qualquer falha devolve null e o modelo segue manequim — nunca derruba.
 */
export async function carregarTextura(uri: string): Promise<THREE.Texture | null> {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { TextureLoader } = require('expo-three');
    const textura = await new TextureLoader().loadAsync(uri);
    return textura as THREE.Texture;
  } catch (err) {
    console.warn('textura do rosto falhou no nativo:', err);
    return null;
  }
}
