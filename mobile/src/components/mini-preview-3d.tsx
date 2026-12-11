import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { CenaCorte } from '@/components/cena-corte';
import { Canvas } from '@/components/fiber';
import { Palco3DSeguro } from '@/components/palco-3d';
import { useTheme } from '@/hooks/use-theme';
import { proporcoesDeMedidas } from '@/lib/cabeca3d';
import { medidasDoScan } from '@/lib/perfil';

/**
 * Miniatura 3D do corte na cabeça medida, girando sozinha. Sem gestos
 * (pointerEvents none) para não brigar com o scroll da lista de placas.
 */
export function MiniPreview3D({ corteId, altura = 150 }: { corteId: string; altura?: number }) {
  const cores = useTheme();
  const proporcoes = useMemo(() => proporcoesDeMedidas(medidasDoScan()), []);

  return (
    <View
      pointerEvents="none"
      style={[styles.palco, { height: altura, backgroundColor: cores.mirror }]}
    >
      <Palco3DSeguro compacto>
        <Canvas camera={{ position: [0, 0.08, 3.9], fov: 32 }}>
          <CenaCorte proporcoes={proporcoes} corteId={corteId} autoGirar />
        </Canvas>
      </Palco3DSeguro>
    </View>
  );
}

const styles = StyleSheet.create({
  palco: { borderRadius: 10, overflow: 'hidden' },
});
