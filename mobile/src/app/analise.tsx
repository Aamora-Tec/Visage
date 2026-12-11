import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

// Resultado da análise (RF09-RF14). Os valores viram saída real do MediaPipe
// na TASK-14; por enquanto é o contrato visual com dados fixos.
const ANALISE = [
  { campo: 'Formato do rosto', valor: 'Quadrado', confianca: '87%' },
  { campo: 'Tipo de fio', valor: 'Ondulado (2A)', confianca: '74%' },
  { campo: 'Densidade', valor: 'Média', confianca: '69%' },
  { campo: 'Linha do cabelo', valor: 'Entradas leves', confianca: '81%' },
];

export default function Analise() {
  return (
    <View style={styles.tela}>
      <Text style={styles.titulo}>Seu perfil capilar</Text>
      {ANALISE.map((item) => (
        <View key={item.campo} style={styles.linha}>
          <Text style={styles.campo}>{item.campo}</Text>
          <Text style={styles.valor}>
            {item.valor} <Text style={styles.confianca}>({item.confianca})</Text>
          </Text>
        </View>
      ))}
      <Text style={styles.aviso}>
        Pode corrigir qualquer item antes de ver as sugestões — isso melhora o resultado.
      </Text>
      <Link href="/recomendacoes" asChild>
        <Pressable style={styles.botao} accessibilityRole="button">
          <Text style={styles.botaoTexto}>Ver cortes sugeridos</Text>
        </Pressable>
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, padding: 24, gap: 14 },
  titulo: { fontSize: 24, fontWeight: '700' },
  linha: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#9CA3AF66',
  },
  campo: { fontSize: 15, opacity: 0.7 },
  valor: { fontSize: 15, fontWeight: '600' },
  confianca: { fontWeight: '400', opacity: 0.5 },
  aviso: { fontSize: 13, opacity: 0.6, marginTop: 4 },
  botao: {
    backgroundColor: '#208AEF',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 'auto',
  },
  botaoTexto: { color: '#fff', fontSize: 17, fontWeight: '600' },
});
