import { useEffect, useRef, useState } from 'react';
import { PanResponder, type GestureResponderHandlers } from 'react-native';

import type { RotacaoRef } from '@/components/palco-gl';

/**
 * Giro do modelo 3D por arrasto. O responder nasce num effect (não no render)
 * para o React Compiler: closures que tocam refs não podem ser montadas
 * durante a renderização. O palco lê `rotacao` a cada quadro.
 */
export function useGiroPorArrasto(inicial = { y: 0.4, x: 0.05 }): {
  rotacao: RotacaoRef;
  panHandlers: GestureResponderHandlers | Record<string, never>;
} {
  const rotacao: RotacaoRef = useRef({ ...inicial });
  const ultimo = useRef({ ...inicial });
  const [panHandlers, setPanHandlers] = useState<GestureResponderHandlers | Record<string, never>>({});

  useEffect(() => {
    const responder = PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderMove: (_e, g) => {
        rotacao.current = {
          y: ultimo.current.y + g.dx * 0.01,
          x: Math.min(0.5, Math.max(-0.5, ultimo.current.x + g.dy * 0.006)),
        };
      },
      onPanResponderRelease: () => {
        ultimo.current = { ...rotacao.current };
      },
    });
    setPanHandlers(responder.panHandlers);
  }, []);

  return { rotacao, panHandlers };
}
