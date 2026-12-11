// Orientação das fotos da câmera (TASK-42). A vision-camera devolve a foto no
// referencial do sensor (paisagem) e informa a orientação de exibição; a
// rotação no sentido horário que deixa a foto em pé sai daqui. Pura e testável.

export type OrientacaoFoto = 'portrait' | 'portrait-upside-down' | 'landscape-left' | 'landscape-right';

/** Graus (horário) para deixar a foto em pé. */
export function grausParaEmPe(orientacao: OrientacaoFoto | string | undefined): number {
  switch (orientacao) {
    case 'landscape-left':
      return 90;
    case 'landscape-right':
      return 270;
    case 'portrait-upside-down':
      return 180;
    default:
      return 0;
  }
}

/** Lado máximo da foto normalizada: cabe em qualquer textura de GPU e na memória. */
export const LADO_MAXIMO = 1600;
