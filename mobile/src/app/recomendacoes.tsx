import { FlatList, StyleSheet, Text, View } from 'react-native';

// Recomendações para rosto quadrado (RN03: todo score traz motivos legíveis).
// Na TASK-15 esta tabela sai daqui e vira o motor de regras por formato.
const CORTES = [
  {
    id: 'textured-crop',
    nome: 'Textured crop',
    score: 94,
    motivos: ['Volume no topo alonga o rosto quadrado', 'Baixa manutenção para fio ondulado'],
  },
  {
    id: 'mid-fade-topo',
    nome: 'Mid fade com topo médio',
    score: 90,
    motivos: ['Laterais curtas afinam a mandíbula marcada', 'Combina com densidade média'],
  },
  {
    id: 'franja-lateral',
    nome: 'Franja lateral',
    score: 85,
    motivos: ['Quebra a simetria e suaviza os ângulos', 'Disfarça entradas leves'],
  },
  {
    id: 'pompadour-curto',
    nome: 'Pompadour curto',
    score: 82,
    motivos: ['Altura no topo equilibra a largura da testa', 'Exige finalizador no dia a dia'],
  },
  {
    id: 'buzz-cut',
    nome: 'Buzz cut',
    score: 76,
    motivos: ['Valoriza o formato do crânio', 'Expõe mais os ângulos do rosto'],
  },
];

export default function Recomendacoes() {
  return (
    <FlatList
      contentContainerStyle={styles.lista}
      data={CORTES}
      keyExtractor={(c) => c.id}
      ListHeaderComponent={
        <Text style={styles.aviso}>
          Simulação: o resultado real depende do seu cabelo e do profissional.
        </Text>
      }
      renderItem={({ item }) => (
        <View style={styles.cartao}>
          <View style={styles.cabecalho}>
            <Text style={styles.nome}>{item.nome}</Text>
            <Text style={styles.score}>{item.score}</Text>
          </View>
          {item.motivos.map((m) => (
            <Text key={m} style={styles.motivo}>
              • {m}
            </Text>
          ))}
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  lista: { padding: 24, gap: 14 },
  aviso: { fontSize: 13, opacity: 0.6, marginBottom: 4 },
  cartao: {
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#9CA3AF88',
    padding: 16,
    gap: 6,
  },
  cabecalho: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  nome: { fontSize: 17, fontWeight: '700' },
  score: { fontSize: 15, fontWeight: '700', color: '#208AEF' },
  motivo: { fontSize: 14, opacity: 0.75, lineHeight: 20 },
});
