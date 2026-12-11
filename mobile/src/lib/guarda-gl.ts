// Guarda contra crash NATIVO do 3D (TASK-40). Exceção de JavaScript a blindagem
// do palco pega; crash dentro do expo-gl mata o processo sem aviso. Então,
// antes de cada etapa arriscada, gravamos a etapa e ESPERAMOS a gravação. Se o
// app morrer, na próxima abertura a etapa pendente diz onde foi — e o app se
// protege: sem a foto, se foi o envio da textura; 3D pausado, se foi a base.

import AsyncStorage from '@react-native-async-storage/async-storage';

import { decidirProtecao, ESTADO_INICIAL, type EstadoGL, type EtapaGL } from './protecao-gl';

export { ESTADO_INICIAL, type EstadoGL, type EtapaGL };

const CHAVE_ETAPA = 'visage.gl.etapa';
const CHAVE_ESTADO = 'visage.gl.estado';

let estado: EstadoGL = ESTADO_INICIAL;
let fila: Promise<unknown> = Promise.resolve();

/**
 * Serializa as etapas arriscadas entre palcos: a migalha no disco é uma só, e
 * três miniaturas inicializando juntas apagariam a etapa umas das outras.
 */
export function emFila<T>(tarefa: () => Promise<T>): Promise<T> {
  const resultado = fila.then(tarefa, tarefa);
  fila = resultado.catch(() => undefined);
  return resultado;
}

/**
 * Chamar UMA vez na abertura do app, antes de qualquer palco 3D. Lê a etapa
 * que ficou pendente (o app morreu nela) e grava a proteção decidida.
 */
export async function verificarFalhaAnterior(): Promise<EstadoGL> {
  try {
    const [pendente, salvo] = await Promise.all([
      AsyncStorage.getItem(CHAVE_ETAPA),
      AsyncStorage.getItem(CHAVE_ESTADO),
    ]);
    const anterior: EstadoGL = salvo ? { ...ESTADO_INICIAL, ...JSON.parse(salvo) } : ESTADO_INICIAL;
    estado = decidirProtecao(pendente as EtapaGL | null, anterior);
    await AsyncStorage.setItem(CHAVE_ESTADO, JSON.stringify(estado));
    await AsyncStorage.removeItem(CHAVE_ETAPA);
  } catch {
    // Sem storage não há como lembrar; segue com o estado em memória.
  }
  return estado;
}

export function estadoGL(): EstadoGL {
  return estado;
}

/** Grava a etapa ANTES de executá-la e só devolve depois que está no disco. */
export async function entrarEtapa(etapa: EtapaGL): Promise<void> {
  try {
    await AsyncStorage.setItem(CHAVE_ETAPA, etapa);
  } catch {
    // Melhor seguir sem migalha do que travar o 3D.
  }
}

/** A etapa passou: limpa a migalha. */
export async function sairEtapa(): Promise<void> {
  try {
    await AsyncStorage.removeItem(CHAVE_ETAPA);
  } catch {
    // idem
  }
}

/** O usuário pediu para tentar o 3D de novo: zera as proteções. */
export async function tentarDeNovo(): Promise<EstadoGL> {
  estado = ESTADO_INICIAL;
  try {
    await AsyncStorage.setItem(CHAVE_ESTADO, JSON.stringify(estado));
  } catch {
    // idem
  }
  return estado;
}
