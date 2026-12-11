import { forwardRef, useImperativeHandle } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

import type { VisorCameraHandle, VisorCameraProps } from './visor-camera.types';

/** Fallback do visor fora do aparelho (web/preview): simula a captura. */
export const VisorCamera = forwardRef<VisorCameraHandle, VisorCameraProps>(
  function VisorCamera({ avisoIndisponivel }, ref) {
    const cores = useTheme();

    useImperativeHandle(ref, () => ({
      async capturar() {
        return `simulada://${Date.now()}`;
      },
    }));

    return (
      <View style={[styles.visor, { backgroundColor: cores.mirror }]}>
        <Text style={[styles.texto, { color: cores.shellInkSecondary }]}>
          {avisoIndisponivel ?? 'A câmera real roda no aparelho (development build). Aqui a captura é simulada.'}
        </Text>
      </View>
    );
  }
);

const styles = StyleSheet.create({
  visor: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  texto: { fontSize: 14, lineHeight: 20, textAlign: 'center' },
});
