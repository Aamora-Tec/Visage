// Looks salvos no aparelho (RF29). A chave é a mesma que a revogação de
// consentimento apaga (RF32): revogou, os looks vão junto.

import AsyncStorage from '@react-native-async-storage/async-storage';

import { CHAVE_LOOKS } from './consentimento';
import type { Perfil, Recomendacao } from './recomendacao';

export type Look = {
  id: string;
  corteId: string;
  nome: string;
  score: number;
  motivos: string[];
  alertas: string[];
  manutencao: Recomendacao['manutencao'];
  comprimento?: Recomendacao['comprimento'];
  versaoRegras: number;
  perfil: Perfil;
  criadoEm: string;
};

export async function listarLooks(): Promise<Look[]> {
  try {
    const bruto = await AsyncStorage.getItem(CHAVE_LOOKS);
    return bruto ? (JSON.parse(bruto) as Look[]) : [];
  } catch {
    return [];
  }
}

export async function salvarLook(
  recomendacao: Omit<Look, 'id' | 'perfil' | 'criadoEm'>,
  perfil: Perfil
): Promise<Look> {
  const look: Look = {
    id: `${recomendacao.corteId}-${Date.now()}`,
    corteId: recomendacao.corteId,
    nome: recomendacao.nome,
    score: recomendacao.score,
    motivos: recomendacao.motivos,
    alertas: recomendacao.alertas,
    manutencao: recomendacao.manutencao,
    comprimento: recomendacao.comprimento,
    versaoRegras: recomendacao.versaoRegras,
    perfil,
    criadoEm: new Date().toISOString(),
  };
  const atuais = await listarLooks();
  await AsyncStorage.setItem(CHAVE_LOOKS, JSON.stringify([look, ...atuais]));
  return look;
}

export async function removerLook(id: string): Promise<void> {
  const atuais = await listarLooks();
  await AsyncStorage.setItem(CHAVE_LOOKS, JSON.stringify(atuais.filter((l) => l.id !== id)));
}
