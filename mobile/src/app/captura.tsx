import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

// Sequência de poses do scan (RF04). A câmera com validação em tempo real
// entra na TASK-13; por enquanto o fluxo navega com capturas simuladas.
const POSES = [
  { id: 'frontal', rotulo: 'Frontal', instrucao: 'Olhe direto para a câmera' },
  { id: 'meia-esq', rotulo: '45° esquerda', instrucao: 'Vire levemente o rosto para a esquerda' },
  { id: 'meia-dir', rotulo: '45° direita', instrucao: 'Vire levemente o rosto para a direita' },
  { id: 'perfil-esq', rotulo: 'Perfil esquerdo', instrucao: 'Vire o rosto todo para a esquerda' },
  { id: 'perfil-dir', rotulo: 'Perfil direito', instrucao: 'Vire o rosto todo para a direita' },
] as const;

export default function Captura() {
  const [atual, setAtual] = useState(0);
  const pose = POSES[atual];
  const ultima = atual === POSES.length - 1;

  function capturar() {
    if (ultima) {
      router.push('/analise');
    } else {
      setAtual(atual + 1);
    }
  }

  return (
    <View style={styles.tela}>
      <View style={styles.progresso}>
        {POSES.map((p, i) => (
          <View key={p.id} style={[styles.ponto, i <= atual && styles.pontoAtivo]} />
        ))}
      </View>

      <View style={styles.visor}>
        <Text style={styles.visorTexto}>câmera aqui (TASK-13)</Text>
      </View>

      <Text style={styles.rotulo}>
        {atual + 1} de {POSES.length} — {pose.rotulo}
      </Text>
      <Text style={styles.instrucao}>{pose.instrucao}</Text>

      <Pressable style={styles.botao} onPress={capturar} accessibilityRole="button">
        <Text style={styles.botaoTexto}>{ultima ? 'Concluir capturas' : 'Capturar'}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, padding: 24, gap: 12 },
  progresso: { flexDirection: 'row', gap: 8, justifyContent: 'center' },
  ponto: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#9CA3AF55' },
  pontoAtivo: { backgroundColor: '#208AEF' },
  visor: {
    flex: 1,
    borderRadius: 20,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#9CA3AF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  visorTexto: { opacity: 0.5 },
  rotulo: { fontSize: 20, fontWeight: '700', textAlign: 'center' },
  instrucao: { fontSize: 15, opacity: 0.7, textAlign: 'center' },
  botao: {
    backgroundColor: '#208AEF',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
  },
  botaoTexto: { color: '#fff', fontSize: 17, fontWeight: '600' },
});
