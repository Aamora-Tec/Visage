// Estado do scan em andamento (em memória). As fotos ficam no aparelho (RF/LGPD);
// persistência e envio ao backend entram com a reconstrução 3D (E5).

export type Pose = 'frontal' | 'meia-esq' | 'meia-dir' | 'perfil-esq' | 'perfil-dir';

export type FotoDoScan = {
  pose: Pose;
  uri: string;
  capturadaEm: number;
};

let fotos: FotoDoScan[] = [];

export function iniciarScan() {
  fotos = [];
}

export function registrarFoto(foto: FotoDoScan) {
  fotos = [...fotos.filter((f) => f.pose !== foto.pose), foto];
}

export function fotosDoScan(): readonly FotoDoScan[] {
  return fotos;
}
