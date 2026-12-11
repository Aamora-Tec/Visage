// Entrada nativa do react-three-fiber (expo-gl), com carregamento blindado:
// em release, exceção não tratada fecha o app — se o módulo GL falhar ao
// carregar, exportamos um palco-stub que MOSTRA o erro em vez de derrubar.
// A versão web está em fiber.web.ts.
import { createElement, type ReactNode } from 'react';
import { ScrollView, Text } from 'react-native';

type CanvasComp = (props: { children?: ReactNode; camera?: unknown; style?: unknown }) => ReactNode;
type UseFrameHook = (cb: (estado: unknown, delta: number) => void) => void;

let CanvasReal: CanvasComp | null = null;
let useFrameReal: UseFrameHook | null = null;
let erroDeCarga: Error | null = null;

try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const fiber = require('@react-three/fiber/native');
  CanvasReal = fiber.Canvas;
  useFrameReal = fiber.useFrame;
} catch (erro) {
  erroDeCarga = erro as Error;
  console.warn('fiber nativo falhou ao carregar:', erro);
}

function CanvasStub(): ReactNode {
  return createElement(
    ScrollView,
    { contentContainerStyle: { padding: 16 } },
    createElement(
      Text,
      { selectable: true, style: { fontSize: 11, lineHeight: 16, color: '#D9B268', fontFamily: 'monospace' } },
      'O módulo 3D não carregou neste aparelho. Erro:\n\n' +
        String(erroDeCarga?.message || erroDeCarga) +
        '\n\n' +
        String(erroDeCarga?.stack || '').slice(0, 500)
    )
  );
}

export const Canvas: CanvasComp = CanvasReal ?? CanvasStub;
export const useFrame: UseFrameHook = useFrameReal ?? (() => {});
