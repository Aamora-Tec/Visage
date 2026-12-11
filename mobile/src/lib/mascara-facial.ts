// Máscara facial (TASK-31): uma casca fina sobre a região do rosto da cabeça
// medida, com UVs próprios para receber a foto frontal como textura. Geometria
// pura e testável; quem carrega a textura é a lib de textura.

import * as THREE from 'three';

// Extensão explícita: este módulo também roda nos testes do node (ESM).
import { meiaLargura, type ProporcoesCabeca } from './cabeca3d.ts';

/** Região do rosto: altura t (0 queixo → 1 topo) e ângulo a partir do +z. */
export const REGIAO_ROSTO = {
  tMin: 0.16,
  tMax: 0.74,
  anguloMax: (55 * Math.PI) / 180,
};

/**
 * Constrói a casca do rosto acompanhando a mesma silhueta da cabeça
 * (ligeiramente à frente para não brigar com a pele), com UV 0-1 mapeando a
 * foto: u da esquerda para a direita do rosto, v do queixo para a testa.
 */
export function construirMascaraFacial(p: ProporcoesCabeca, passos = 36): THREE.BufferGeometry {
  const meiaAltura = 0.55 * p.comprimento;
  const posicoes: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let linha = 0; linha <= passos; linha++) {
    const v = linha / passos;
    const t = REGIAO_ROSTO.tMin + (REGIAO_ROSTO.tMax - REGIAO_ROSTO.tMin) * v;
    const y = (t * 2 - 1) * meiaAltura;
    const mL = meiaLargura(t, p);
    for (let col = 0; col <= passos; col++) {
      const u = col / passos;
      const angulo = (u * 2 - 1) * REGIAO_ROSTO.anguloMax;
      const dirX = Math.sin(angulo);
      const dirZ = Math.cos(angulo);
      const fatorZ = 0.82; // mesmo achatamento frontal da cabeça
      // 1.004: um fio à frente da pele, sem flutuar.
      posicoes.push(dirX * mL * 1.004, y, dirZ * mL * fatorZ * 1.004);
      // Foto frontal é espelho do usuário: u invertido para bater esquerda/direita.
      uvs.push(1 - u, v);
    }
  }

  const porLinha = passos + 1;
  for (let linha = 0; linha < passos; linha++) {
    for (let col = 0; col < passos; col++) {
      const a = linha * porLinha + col;
      const b = a + 1;
      const c = a + porLinha;
      const d = c + 1;
      // Anti-horário visto de +z (frente): faces viradas para a câmera.
      indices.push(a, b, d, a, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(posicoes, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}
