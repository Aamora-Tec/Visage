// Regra pura do guarda do GL (TASK-40): dada a etapa em que o app morreu,
// como se proteger. Separada do storage para ser testável no node.

export type EtapaGL = 'renderizador' | 'primeiro-quadro' | 'textura';

export type EstadoGL = {
  /** Desligar a foto no modelo (o crash foi no envio da textura). */
  semTextura: boolean;
  /** Pausar o 3D inteiro (o crash foi na base do GL). */
  pausado: boolean;
  /** Etapa em que o app morreu na última vez, para mostrar e reportar. */
  ultimaFalha: EtapaGL | null;
};

export const ESTADO_INICIAL: EstadoGL = { semTextura: false, pausado: false, ultimaFalha: null };

export function decidirProtecao(etapaPendente: EtapaGL | null, atual: EstadoGL): EstadoGL {
  if (!etapaPendente) return atual;
  if (etapaPendente === 'textura') return { ...atual, semTextura: true, ultimaFalha: etapaPendente };
  return { ...atual, pausado: true, ultimaFalha: etapaPendente };
}
