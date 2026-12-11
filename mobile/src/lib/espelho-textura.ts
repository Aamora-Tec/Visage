import * as THREE from 'three';

/**
 * A máscara facial mapeia a foto espelhada (convenção de selfie). Foto da
 * câmera traseira não é espelhada: desfaz o espelho na própria textura
 * (TASK-39). Sem informação de câmera, mantém o comportamento de selfie.
 */
export function orientarTextura(textura: THREE.Texture, camera?: 'front' | 'back'): THREE.Texture {
  if (camera === 'back') {
    textura.wrapS = THREE.RepeatWrapping;
    textura.repeat.x = -1;
    textura.offset.x = 1;
    textura.needsUpdate = true;
  }
  return textura;
}
