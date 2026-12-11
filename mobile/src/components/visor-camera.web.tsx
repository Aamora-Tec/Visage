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
        // Retrato sintético (placeholder rotulado): exercita a textura do rosto
        // no fluxo web sem inventar foto de pessoa real.
        try {
          const canvas = document.createElement('canvas');
          canvas.width = 256;
          canvas.height = 320;
          const ctx = canvas.getContext('2d');
          if (!ctx) return `simulada://${Date.now()}`;
          const grad = ctx.createLinearGradient(0, 0, 0, 320);
          grad.addColorStop(0, '#C9AE8C');
          grad.addColorStop(1, '#A98B66');
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, 256, 320);
          ctx.fillStyle = '#4A3421';
          ctx.beginPath();
          ctx.ellipse(88, 128, 14, 8, 0, 0, Math.PI * 2);
          ctx.ellipse(168, 128, 14, 8, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#6B4A33';
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.moveTo(128, 150);
          ctx.lineTo(128, 196);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(128, 234, 30, 0.15 * Math.PI, 0.85 * Math.PI);
          ctx.stroke();
          ctx.fillStyle = 'rgba(0,0,0,0.35)';
          ctx.font = '14px sans-serif';
          ctx.fillText('simulado', 92, 304);
          return canvas.toDataURL('image/png');
        } catch {
          return `simulada://${Date.now()}`;
        }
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
