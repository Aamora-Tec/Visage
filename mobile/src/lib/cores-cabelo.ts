// Paleta de cores de cabelo do preview (RF25 v0 / TASK-34). Tons reais de
// fio, do preto azulado ao platinado, mais fantasia discreta no fim.

export type CorDeCabelo = {
  id: string;
  rotulo: string;
  hex: string;
};

export const CORES_CABELO: CorDeCabelo[] = [
  { id: 'preto', rotulo: 'Preto', hex: '#15100C' },
  { id: 'castanho-escuro', rotulo: 'Castanho escuro', hex: '#2E2218' },
  { id: 'castanho', rotulo: 'Castanho', hex: '#4A3421' },
  { id: 'castanho-claro', rotulo: 'Castanho claro', hex: '#6B4E2E' },
  { id: 'ruivo', rotulo: 'Ruivo', hex: '#8C3B1E' },
  { id: 'loiro-escuro', rotulo: 'Loiro escuro', hex: '#9C7A42' },
  { id: 'loiro', rotulo: 'Loiro', hex: '#C9A55C' },
  { id: 'platinado', rotulo: 'Platinado', hex: '#D8CDB8' },
  { id: 'grisalho', rotulo: 'Grisalho', hex: '#8D8A84' },
  { id: 'cinza-fantasia', rotulo: 'Cinza fantasia', hex: '#5E6670' },
];
