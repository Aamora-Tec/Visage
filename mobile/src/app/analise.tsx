import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Display } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

// Resultado da análise (RF09-RF14). Os valores viram saída real do MediaPipe
// na TASK-14; por enquanto é o contrato visual com dados fixos.
const ANALISE = [
  { campo: 'Formato do rosto', valor: 'Quadrado', confianca: 87 },
  { campo: 'Tipo de fio', valor: 'Ondulado (2A)', confianca: 74 },
  { campo: 'Densidade', valor: 'Média', confianca: 69 },
  { campo: 'Linha do cabelo', valor: 'Entradas leves', confianca: 81 },
];

/** Lei única da confiança: sempre o mesmo chip com preenchimento parcial em latão. */
function ChipConfianca({ valor }: { valor: number }) {
  const cores = useTheme();
  return (
    <View
      accessibilityLabel={`Confiança ${valor} por cento`}
      style={[styles.chip, { backgroundColor: cores.backgroundSelected }]}
    >
      <View style={[styles.chipPreenchido, { width: `${valor}%`, backgroundColor: cores.brass }]} />
      <Text style={[styles.chipTexto, { color: cores.text }]}>{valor}%</Text>
    </View>
  );
}

export default function Analise() {
  const cores = useTheme();

  return (
    <View style={styles.tela}>
      <Text style={[styles.secao, { color: cores.text }]}>SEU PERFIL CAPILAR</Text>

      <View style={[styles.quadro, { backgroundColor: cores.backgroundElement, borderColor: cores.frame }]}>
        {ANALISE.map((item, i) => (
          <View
            key={item.campo}
            style={[styles.linha, i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: cores.frame }]}
          >
            <View style={styles.linhaTextos}>
              <Text style={[styles.campo, { color: cores.textSecondary }]}>{item.campo}</Text>
              <Text style={[styles.valor, { color: cores.text }]}>{item.valor}</Text>
            </View>
            <ChipConfianca valor={item.confianca} />
          </View>
        ))}
      </View>

      <Text style={[styles.aviso, { color: cores.textSecondary }]}>
        Algo não bate? Você vai poder corrigir cada item — isso melhora as sugestões.
      </Text>

      <Pressable
        accessibilityRole="button"
        onPress={() => router.push('/recomendacoes')}
        style={({ pressed }) => [
          styles.botao,
          { backgroundColor: pressed ? cores.brassPressed : cores.brass },
        ]}
      >
        <Text style={[styles.botaoTexto, { color: cores.brassInk }]}>Ver cortes sugeridos</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, padding: 24, gap: 18 },
  secao: { fontFamily: Display.family, fontSize: 20, letterSpacing: 1.6, marginTop: 8 },
  quadro: { borderWidth: 1, borderRadius: 14 },
  linha: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  linhaTextos: { gap: 2, flexShrink: 1 },
  campo: { fontSize: 13 },
  valor: { fontSize: 16, fontFamily: Display.familySemi },
  chip: {
    width: 86,
    height: 28,
    borderRadius: 8,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  chipPreenchido: { position: 'absolute', top: 0, bottom: 0, left: 0 },
  chipTexto: { fontSize: 13, fontFamily: Display.familyBold },
  aviso: { fontSize: 13, lineHeight: 19 },
  botao: {
    minHeight: 52,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 'auto',
  },
  botaoTexto: { fontSize: 17, fontFamily: Display.familySemi },
});
