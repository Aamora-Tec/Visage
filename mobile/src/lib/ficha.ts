// Ficha do barbeiro em texto (RF30 v0): o que o profissional precisa ler.

import type { Look } from './looks';
import type { Densidade, FormatoRosto, LinhaCabelo, Manutencao, TipoFio } from './recomendacao';

export const ROTULO_FORMATO: Record<FormatoRosto, string> = {
  oval: 'Oval',
  redondo: 'Redondo',
  quadrado: 'Quadrado',
  retangular: 'Retangular',
  coracao: 'Coração',
  diamante: 'Diamante',
  triangular: 'Triangular',
};
export const ROTULO_FIO: Record<TipoFio, string> = {
  liso: 'Liso',
  ondulado: 'Ondulado',
  cacheado: 'Cacheado',
  crespo: 'Crespo',
};
export const ROTULO_DENSIDADE: Record<Densidade, string> = {
  baixa: 'Baixa',
  media: 'Média',
  alta: 'Alta',
};
export const ROTULO_LINHA: Record<LinhaCabelo, string> = {
  cheia: 'Cheia',
  'entradas-leves': 'Entradas leves',
  'entradas-marcadas': 'Entradas marcadas',
};
export const ROTULO_MANUTENCAO: Record<Manutencao, string> = {
  baixa: 'Manutenção baixa',
  media: 'Manutenção média',
  alta: 'Manutenção alta',
};

export function fichaEmTexto(look: Look): string {
  const linhas = [
    `FICHA DO CORTE — VISAGE`,
    ``,
    `Corte: ${look.nome} (compatibilidade ${look.score}/100)`,
    `${ROTULO_MANUTENCAO[look.manutencao]}`,
    ``,
    `Perfil de quem corta:`,
    `- Formato do rosto: ${ROTULO_FORMATO[look.perfil.formato]}`,
    `- Tipo de fio: ${ROTULO_FIO[look.perfil.tipoFio]}`,
    `- Densidade: ${ROTULO_DENSIDADE[look.perfil.densidade]}`,
    `- Linha do cabelo: ${ROTULO_LINHA[look.perfil.linha]}`,
    ``,
    `Por que esse corte:`,
    ...look.motivos.map((m) => `- ${m}`),
  ];
  if (look.alertas.length > 0) {
    linhas.push(``, `Atenção:`, ...look.alertas.map((a) => `- ${a}`));
  }
  linhas.push(
    ``,
    `Sugestão gerada por regras de visagismo (v${look.versaoRegras}) em ${new Date(
      look.criadoEm
    ).toLocaleDateString('pt-BR')}.`,
    `Simulação: o resultado depende do cabelo e do profissional.`
  );
  return linhas.join('\n');
}
