// Cabeça 3D v0 (TASK-23): malha paramétrica gerada das proporções medidas na
// foto frontal. Sem modelo licenciado (FLAME fica para o E5 completo): a
// geometria nasce de um elipsoide esculpido pelo perfil de larguras do rosto.
// Estilizada por desenho — e honesta sobre isso (RN05).

import * as THREE from 'three';

import type { Medidas } from './analise-rosto';

export type ProporcoesCabeca = {
  /** Larguras relativas à das maçãs (= 1). */
  testa: number;
  mandibula: number;
  /** Comprimento do rosto relativo à largura das maçãs. */
  comprimento: number;
};

export const PROPORCOES_PADRAO: ProporcoesCabeca = { testa: 0.9, mandibula: 0.82, comprimento: 1.3 };

export function proporcoesDeMedidas(medidas: Medidas | null): ProporcoesCabeca {
  if (!medidas) return PROPORCOES_PADRAO;
  return {
    testa: medidas.testa / medidas.macas,
    mandibula: medidas.mandibula / medidas.macas,
    comprimento: medidas.comprimento / medidas.macas,
  };
}

/** Perfil de meia-largura por altura t (0 = queixo, 1 = topo do crânio). */
export function meiaLargura(t: number, p: ProporcoesCabeca): number {
  // Âncoras: queixo, mandíbula (t=.18), maçãs (t=.42), testa (t=.62), crânio (t=.85), topo.
  const ancoras: [number, number][] = [
    [0, 0.42 * p.mandibula],
    [0.18, 0.5 * p.mandibula],
    [0.42, 0.5],
    [0.62, 0.5 * p.testa],
    [0.85, 0.46 * Math.max(p.testa, 0.95)],
    [1, 0.26],
  ];
  for (let i = 1; i < ancoras.length; i++) {
    const [t0, w0] = ancoras[i - 1];
    const [t1, w1] = ancoras[i];
    if (t <= t1) {
      const f = (t - t0) / (t1 - t0);
      // Suaviza com cosseno para não marcar arestas nas âncoras.
      const s = (1 - Math.cos(Math.PI * f)) / 2;
      return w0 + (w1 - w0) * s;
    }
  }
  return ancoras[ancoras.length - 1][1];
}

/** Janela suave em forma de sino entre a e b. */
function sino(t: number, a: number, b: number): number {
  if (t <= a || t >= b) return 0;
  const f = (t - a) / (b - a);
  return Math.sin(Math.PI * f);
}

/**
 * Esculpe o elipsoide: para cada vértice, a largura (x) e a profundidade (z)
 * seguem o perfil medido; o rosto (z > 0) é levemente achatado como um rosto é.
 */
export function construirCabeca(p: ProporcoesCabeca): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(1, 72, 56);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const meiaAltura = 0.55 * p.comprimento;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const t = (y + 1) / 2;
    const raioHorizontal = Math.hypot(x, z);
    const mL = meiaLargura(t, p);
    if (raioHorizontal > 1e-6) {
      const dirX = x / raioHorizontal;
      const dirZ = z / raioHorizontal;
      // Achatamento frontal suave: o rosto não é tão profundo quanto a nuca.
      const fatorZ = dirZ > 0 ? 0.82 : 0.95;
      // Nariz: um relevo discreto no centro do rosto para a cabeça ler como cabeça.
      const nariz =
        0.1 *
        sino(t, 0.42, 0.56) *
        Math.max(0, (dirZ - 0.75) / 0.25) *
        (1 - Math.min(1, Math.abs(dirX) / 0.25));
      pos.setX(i, dirX * mL);
      pos.setZ(i, dirZ * mL * fatorZ + nariz);
    }
    pos.setY(i, y * meiaAltura);
  }
  geo.computeVertexNormals();
  return geo;
}
