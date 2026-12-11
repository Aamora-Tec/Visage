import type { Medidas } from './analise-rosto';
import type { Perfil } from './recomendacao';

/** Perfil exibido na análise v0; vira saída real do MediaPipe na TASK-14. */
export const PERFIL_DEMO: Perfil = {
  formato: 'quadrado',
  tipoFio: 'ondulado',
  densidade: 'media',
  linha: 'entradas-leves',
  comprimento: 'qualquer',
};

let perfil: Perfil = PERFIL_DEMO;

export function definirPerfil(novo: Perfil) {
  perfil = novo;
}

export function perfilDoScan(): Perfil {
  return perfil;
}

let medidas: Medidas | null = null;

export function definirMedidas(novas: Medidas | null) {
  medidas = novas;
}

export function medidasDoScan(): Medidas | null {
  return medidas;
}
