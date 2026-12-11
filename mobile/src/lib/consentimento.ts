// Consentimento biométrico (RN01/RF02): específico, registrado com data e
// versão do termo, revogável. As fotos ficam no aparelho; até 3 delas vão, só
// no momento da análise, ao visage-api e à IA (TASK-45). Revogar apaga o que existe.

import AsyncStorage from '@react-native-async-storage/async-storage';

import { apagarScanSalvo } from './scan';

// .2: entrou o envio das fotos para a análise por IA — aceite antigo não vale.
export const VERSAO_TERMO = '2026-12-11.2';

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

/** Revogar apaga o consentimento E os dados que ele autorizou (looks e fotos do scan). */
export async function revogarEApagar(): Promise<void> {
  await AsyncStorage.removeItem(CHAVE_CONSENTIMENTO);
  await AsyncStorage.removeItem(CHAVE_LOOKS);
  await apagarScanSalvo();
}
