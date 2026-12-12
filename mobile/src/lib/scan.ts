// Scan com persistência e retenção (RF32 / TASK-33): as fotos saem do cache
// volátil da câmera para o diretório do app, o índice (com medidas e perfil)
// vai para o AsyncStorage, e vale a retenção de UM scan — começar um novo
// apaga o anterior, e revogar o consentimento apaga tudo.

import AsyncStorage from '@react-native-async-storage/async-storage';

import type { Medidas } from './analise-rosto';
import type { Perfil } from './recomendacao';
import type { RespostaIA } from './resultado-ia';

export type Pose = 'frontal' | 'meia-esq' | 'meia-dir' | 'perfil-esq' | 'perfil-dir';

export type FotoDoScan = {
  pose: Pose;
  uri: string;
  capturadaEm: number;
  /** Câmera usada: a frontal sai espelhada (selfie), a traseira não. */
  camera?: 'front' | 'back';
};

export type ScanSalvo = {
  criadoEm: string;
  fotos: FotoDoScan[];
  medidas?: Medidas | null;
  perfil?: Perfil;
  /** Resposta do Worker de análise: guardada para reabrir o scan sem pagar outra análise. */
  analiseIA?: RespostaIA | null;
};

export const CHAVE_SCAN = 'visage.scan';

let fotos: FotoDoScan[] = [];

// O expo-file-system é nativo; na web (verificação visual) tudo degrada para memória.
type ArquivosApi = {
  dirScans: () => { create: (o?: { idempotent?: boolean }) => void; delete: () => void; exists: boolean };
  copiarParaScans: (uriOrigem: string, nome: string) => Promise<string>;
};

function arquivos(): ArquivosApi | null {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { Paths, File, Directory } = require('expo-file-system');
    const dir = () => new Directory(Paths.document, 'scans');
    return {
      dirScans: dir,
      async copiarParaScans(uriOrigem: string, nome: string) {
        const pasta = dir();
        pasta.create({ idempotent: true, intermediates: true });
        const destino = new File(pasta, nome);
        await new File(uriOrigem).copy(destino);
        return destino.uri as string;
      },
    };
  } catch {
    return null;
  }
}

async function apagarArquivosDoScan() {
  try {
    const api = arquivos();
    if (!api) return;
    const pasta = api.dirScans();
    if (pasta.exists) pasta.delete();
  } catch (err) {
    console.warn('não deu para apagar a pasta de scans:', err);
  }
}

async function persistirIndice(parcial?: Partial<ScanSalvo>) {
  try {
    const atual = await carregarScanSalvo();
    const novo: ScanSalvo = {
      criadoEm: atual?.criadoEm ?? new Date().toISOString(),
      fotos,
      medidas: parcial?.medidas !== undefined ? parcial.medidas : atual?.medidas,
      perfil: parcial?.perfil ?? atual?.perfil,
      analiseIA: parcial?.analiseIA !== undefined ? parcial.analiseIA : atual?.analiseIA,
    };
    await AsyncStorage.setItem(CHAVE_SCAN, JSON.stringify(novo));
  } catch (err) {
    console.warn('não deu para persistir o scan:', err);
  }
}

/** Novo scan: apaga o anterior (retenção de um) e zera a memória. */
export async function iniciarScan() {
  fotos = [];
  await apagarScanSalvo();
}

export async function registrarFoto(foto: FotoDoScan) {
  let uriFinal = foto.uri;
  const api = arquivos();
  if (api && foto.uri.startsWith('file:')) {
    try {
      uriFinal = await api.copiarParaScans(foto.uri, `${foto.pose}-${foto.capturadaEm}.jpg`);
    } catch (err) {
      console.warn('cópia da foto falhou, mantendo o cache da câmera:', err);
    }
  }
  fotos = [...fotos.filter((f) => f.pose !== foto.pose), { ...foto, uri: uriFinal }];
  // Foto nova invalida a análise da IA feita com as fotos anteriores.
  await persistirIndice({ analiseIA: null });
}

export function fotosDoScan(): readonly FotoDoScan[] {
  return fotos;
}

/** Guarda medidas e perfil junto do scan (chamado quando a análise confirma). */
export async function salvarContextoDoScan(contexto: { medidas: Medidas | null; perfil: Perfil }) {
  await persistirIndice(contexto);
}

export async function salvarAnaliseIA(analiseIA: RespostaIA) {
  await persistirIndice({ analiseIA });
}

export async function carregarScanSalvo(): Promise<ScanSalvo | null> {
  try {
    const bruto = await AsyncStorage.getItem(CHAVE_SCAN);
    return bruto ? (JSON.parse(bruto) as ScanSalvo) : null;
  } catch {
    return null;
  }
}

/** Repõe o scan salvo na memória (retomar sessão). Devolve o índice ou null. */
export async function retomarScanSalvo(): Promise<ScanSalvo | null> {
  const salvo = await carregarScanSalvo();
  if (salvo) fotos = salvo.fotos;
  return salvo;
}

export async function apagarScanSalvo() {
  await apagarArquivosDoScan();
  try {
    await AsyncStorage.removeItem(CHAVE_SCAN);
  } catch {
    // sem storage (web anônima), nada a apagar
  }
}
