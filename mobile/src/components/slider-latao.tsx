import { useEffect, useRef, useState } from 'react';
import { PanResponder, StyleSheet, Text, View, type GestureResponderHandlers } from 'react-native';

import { Fonts } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

/**
 * Slider da casa: trilho creme, preenchimento em latão (única cor de estado
 * vivo) e leitura numérica viva em mono (raise do contrato de design).
 */
export function SliderLatao({
  rotulo,
  valor,
  minimo,
  maximo,
  aoMudar,
  formatar,
}: {
  rotulo: string;
  valor: number;
  minimo: number;
  maximo: number;
  aoMudar: (v: number) => void;
  formatar: (v: number) => string;
}) {
  const cores = useTheme();
  const [largura, setLargura] = useState(1);
  const larguraRef = useRef(1);
  const faixaRef = useRef({ minimo, maximo, aoMudar });
  const [panHandlers, setPanHandlers] = useState<GestureResponderHandlers | Record<string, never>>({});

  // Sempre os valores mais novos para o gesto (o responder vive além do render).
  useEffect(() => {
    faixaRef.current = { minimo, maximo, aoMudar };
  });

  // Responder montado num effect: o React Compiler não aceita closures com refs no render.
  useEffect(() => {
    const aplicar = (x: number) => {
      const { minimo: min, maximo: max, aoMudar: mudar } = faixaRef.current;
      const f = Math.min(1, Math.max(0, x / larguraRef.current));
      mudar(min + (max - min) * f);
    };
    const responder = PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (e) => aplicar(e.nativeEvent.locationX),
      onPanResponderMove: (e) => aplicar(e.nativeEvent.locationX),
    });
    setPanHandlers(responder.panHandlers);
  }, []);

  const fracao = (valor - minimo) / (maximo - minimo);

  return (
    <View style={styles.grupo}>
      <View style={styles.cabecalho}>
        <Text style={[styles.rotulo, { color: cores.textSecondary }]}>{rotulo}</Text>
        <Text style={[styles.leitura, { color: cores.brassStrong }]}>{formatar(valor)}</Text>
      </View>
      <View
        {...panHandlers}
        accessibilityRole="adjustable"
        accessibilityLabel={rotulo}
        accessibilityValue={{ min: minimo, max: maximo, now: Math.round(valor * 100) / 100 }}
        onLayout={(e) => {
          setLargura(e.nativeEvent.layout.width);
          larguraRef.current = e.nativeEvent.layout.width;
        }}
        style={[styles.trilho, { backgroundColor: cores.backgroundSelected }]}
      >
        <View style={[styles.preenchido, { width: Math.max(10, fracao * largura), backgroundColor: cores.brass }]} />
        <View
          style={[
            styles.pino,
            { left: Math.max(0, fracao * largura - 14), backgroundColor: cores.brass, borderColor: cores.brassInk },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  grupo: { gap: 8 },
  cabecalho: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  rotulo: { fontSize: 13, letterSpacing: 0.4 },
  leitura: { fontFamily: Fonts?.mono, fontSize: 14, fontWeight: '700' },
  trilho: { height: 36, borderRadius: 10, justifyContent: 'center', overflow: 'hidden' },
  preenchido: { position: 'absolute', left: 0, top: 0, bottom: 0 },
  pino: {
    position: 'absolute',
    width: 28,
    height: 28,
    borderRadius: 8,
    borderWidth: 2,
    top: 4,
  },
});
