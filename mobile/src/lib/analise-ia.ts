// Envia as fotos do scan ao Worker visage-ia, na IA grátis da Cloudflare (TASK-45),
// e devolve a classificação. As fotos vão reduzidas (lado maior 1024 px) e nada fica guardado.

import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

import { ehRespostaIA, escolherPoses, type RespostaIA } from './resultado-ia';
import type { FotoDoScan } from './scan';

export const URL_API = 'https://visage-ia.visage-ia.workers.dev/v1/analise';
// Entra no bundle no build do APK (secret VISAGE_APP_KEY do repositório).
const CHAVE_APP = process.env.EXPO_PUBLIC_VISAGE_APP_KEY ?? '';
const LADO_ENVIO = 1024;
const ESPERA_MAXIMA_MS = 75_000;

export type AnaliseIA = { resposta: RespostaIA | null; motivo?: string };

async function emBase64(uri: string): Promise<string> {
  const imagem = await ImageManipulator.manipulate(uri).resize({ width: LADO_ENVIO }).renderAsync();
  // Foto em pé (retrato): limitar a largura a 1024 deixa a altura em ~1365; reduz mais se passar.
  const final =
    imagem.height > imagem.width * 1.5
      ? await ImageManipulator.manipulate(uri).resize({ height: LADO_ENVIO }).renderAsync()
      : imagem;
  const salvo = await final.saveAsync({ format: SaveFormat.JPEG, compress: 0.8, base64: true });
  if (!salvo.base64) throw new Error('sem base64 da foto');
  return salvo.base64;
}

export async function analisarNaNuvem(fotos: FotoDoScan[]): Promise<AnaliseIA> {
  if (!CHAVE_APP) return { resposta: null, motivo: 'análise por IA não configurada neste build' };
  const poses = escolherPoses(fotos.map((f) => f.pose));
  if (!poses.length) return { resposta: null, motivo: 'scan sem foto frontal' };

  const controle = new AbortController();
  const relogio = setTimeout(() => controle.abort(), ESPERA_MAXIMA_MS);
  try {
    const corpo = {
      fotos: await Promise.all(
        poses.map(async (pose) => ({ pose, jpeg: await emBase64(fotos.find((f) => f.pose === pose)!.uri) }))
      ),
    };
    const resp = await fetch(URL_API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-visage-chave': CHAVE_APP },
      body: JSON.stringify(corpo),
      signal: controle.signal,
    });
    const json: unknown = await resp.json().catch(() => null);
    if (!resp.ok) {
      const erro = (json as { erro?: string } | null)?.erro;
      return { resposta: null, motivo: `IA indisponível (${resp.status}${erro ? `: ${erro}` : ''})` };
    }
    if (!ehRespostaIA(json)) return { resposta: null, motivo: 'resposta da IA em formato inesperado' };
    return { resposta: json };
  } catch (err) {
    const abortou = (err as Error)?.name === 'AbortError';
    return { resposta: null, motivo: abortou ? 'a IA demorou demais' : `sem conexão com a IA (${String((err as Error)?.message ?? err)})` };
  } finally {
    clearTimeout(relogio);
  }
}
