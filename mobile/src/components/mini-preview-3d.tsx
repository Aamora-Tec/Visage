import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { Palco3DSeguro } from '@/components/palco-3d';
import { PalcoGL, type ConfigCena } from '@/components/palco-gl';
import { useTheme } from '@/hooks/use-theme';
import { proporcoesDeMedidas } from '@/lib/cabeca3d';
import { medidasDoScan } from '@/lib/perfil';

/**
 * Miniatura 3D do corte na cabeça medida, girando sozinha. Sem gestos
 * (pointerEvents none) para não brigar com o scroll da lista de placas.
 */
export function MiniPreview3D({ corteId, altura = 150 }: { corteId: string; altura?: number }) {
  const cores = useTheme();
  const config = useMemo<ConfigCena>(
    () => ({ proporcoes: proporcoesDeMedidas(medidasDoScan()), corteId, corFundo: cores.mirror }),
    [corteId, cores.mirror]
  );

  return (
    <View pointerEvents="none" style={[styles.palco, { height: altura, backgroundColor: cores.mirror }]}>
      <Palco3DSeguro compacto>
        <PalcoGL config={config} autoGirar compacto />
      </Palco3DSeguro>
    </View>
  );
}

const styles = StyleSheet.create({
  palco: { borderRadius: 10, overflow: 'hidden' },
});
