import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { Camera, useCameraDevice, useCameraPermission } from 'react-native-vision-camera';

import { useTheme } from '@/hooks/use-theme';
import { normalizarFoto } from '@/lib/normalizar-foto';

import type { VisorCameraHandle, VisorCameraProps } from './visor-camera.types';

/** Visor com a câmera real (vision-camera), frontal ou traseira. Só roda em development build. */
export const VisorCamera = forwardRef<VisorCameraHandle, VisorCameraProps>(
  function VisorCamera({ posicao = 'front' }, ref) {
    const cores = useTheme();
    const camera = useRef<Camera>(null);
    const device = useCameraDevice(posicao);
    const { hasPermission, requestPermission } = useCameraPermission();

    useEffect(() => {
      if (!hasPermission) requestPermission();
    }, [hasPermission, requestPermission]);

    useImperativeHandle(ref, () => ({
      async capturar() {
        if (!camera.current) return null;
        try {
          const foto = await camera.current.takePhoto({ flash: 'off' });
          const bruta = `file://${foto.path}`;
          // Em pé e reduzida antes de qualquer uso (medição, miniatura, textura).
          try {
            return await normalizarFoto(bruta, foto.orientation);
          } catch (err) {
            console.warn('normalização da foto falhou, usando a bruta:', err);
            return bruta;
          }
        } catch (err) {
          console.warn('captura falhou:', err);
          return null;
        }
      },
    }));

    if (!hasPermission) {
      return (
        <View style={[styles.aviso, { backgroundColor: cores.mirror }]}>
          <Text style={[styles.avisoTexto, { color: cores.shellInk }]}>
            O scan precisa da câmera. Suas fotos ficam no aparelho até você decidir.
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => Linking.openSettings()}
            style={({ pressed }) => [
              styles.avisoBotao,
              { backgroundColor: pressed ? cores.brassPressed : cores.brass },
            ]}
          >
            <Text style={[styles.avisoBotaoTexto, { color: cores.brassInk }]}>
              Permitir nos ajustes
            </Text>
          </Pressable>
        </View>
      );
    }

    if (!device) {
      return (
        <View style={[styles.aviso, { backgroundColor: cores.mirror }]}>
          <Text style={[styles.avisoTexto, { color: cores.shellInk }]}>
            {posicao === 'front' ? 'Nenhuma câmera frontal' : 'Nenhuma câmera traseira'} encontrada neste aparelho.
          </Text>
        </View>
      );
    }

    return (
      <Camera
        ref={camera}
        style={StyleSheet.absoluteFill}
        device={device}
        isActive
        photo
        photoQualityBalance="quality"
      />
    );
  }
);

const styles = StyleSheet.create({
  aviso: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 24 },
  avisoTexto: { fontSize: 15, lineHeight: 22, textAlign: 'center' },
  avisoBotao: {
    minHeight: 48,
    borderRadius: 12,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avisoBotaoTexto: { fontSize: 15, fontWeight: '600' },
});
