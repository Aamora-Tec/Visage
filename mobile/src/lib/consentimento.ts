// Consentimento biométrico (RN01/RF02): específico, registrado com data e
// versão do termo, revogável. Nesta versão tudo é local — as fotos e os dados
// nunca saem do aparelho, e revogar apaga o que existe.

import AsyncStorage from '@react-native-async-storage/async-storage';

export const VERSAO_TERMO = '2026-12-11.1';

const CHAVE_CONSENTIMENTO = 'visage.consentimento';
export const CHAVE_LOOKS = 'visage.looks';

export type Consentimento = {
  versaoTermo: string;
  aceitoEm: string;
};

export async function obterConsentimento(): Promise<Consentimento | null> {
  try {
    const bruto = await AsyncStorage.getItem(CHAVE_CONSENTIMENTO);
    if (!bruto) return null;
    const c = JSON.parse(bruto) as Consentimento;
    // Termo mudou de versão: o aceite antigo não vale para o termo novo.
    return c.versaoTermo === VERSAO_TERMO ? c : null;
  } catch {
    return null;
  }
}

export async function registrarAceite(): Promise<Consentimento> {
  const c: Consentimento = { versaoTermo: VERSAO_TERMO, aceitoEm: new Date().toISOString() };
  await AsyncStorage.setItem(CHAVE_CONSENTIMENTO, JSON.stringify(c));
  return c;
}

import { apagarScanSalvo } from './scan';

/** Revogar apaga o consentimento E os dados que ele autorizou (looks e fotos do scan). */
export async function revogarEApagar(): Promise<void> {
  await AsyncStorage.removeItem(CHAVE_CONSENTIMENTO);
  await AsyncStorage.removeItem(CHAVE_LOOKS);
  await apagarScanSalvo();
}
