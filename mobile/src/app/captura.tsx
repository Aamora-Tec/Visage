import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Display } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

// Sequência de poses do scan (RF04). A câmera com validação em tempo real
// entra na TASK-13; por enquanto o fluxo navega com capturas simuladas.
const POSES = [
  { id: 'frontal', rotulo: 'FRONTAL', instrucao: 'Olhe direto para a câmera' },
  { id: 'meia-esq', rotulo: '45° ESQUERDA', instrucao: 'Vire levemente o rosto para a esquerda' },
  { id: 'meia-dir', rotulo: '45° DIREITA', instrucao: 'Vire levemente o rosto para a direita' },
  { id: 'perfil-esq', rotulo: 'PERFIL ESQUERDO', instrucao: 'Vire o rosto todo para a esquerda' },
  { id: 'perfil-dir', rotulo: 'PERFIL DIREITO', instrucao: 'Vire o rosto todo para a direita' },
] as const;

export default function Captura() {
  const cores = useTheme();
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
      <View style={styles.progresso} accessibilityLabel={`Pose ${atual + 1} de ${POSES.length}`}>
        {POSES.map((p, i) => (
          <View
            key={p.id}
            style={[
              styles.marcador,
              { borderColor: cores.brass },
              i <= atual && { backgroundColor: cores.brass },
            ]}
          />
        ))}
      </View>

      <View style={[styles.visor, { backgroundColor: cores.mirror, borderColor: cores.frame }]}>
        <Text style={[styles.visorTexto, { color: cores.shellInkSecondary }]}>
          A câmera guiada entra aqui (TASK-13)
        </Text>
      </View>

      <View style={styles.legenda}>
        <Text style={[styles.rotulo, { color: cores.text }]}>{pose.rotulo}</Text>
        <Text style={[styles.instrucao, { color: cores.textSecondary }]}>{pose.instrucao}</Text>
      </View>

      <Pressable
        accessibilityRole="button"
        onPress={capturar}
        style={({ pressed }) => [
          styles.botao,
          { backgroundColor: pressed ? cores.brassPressed : cores.brass },
        ]}
      >
        <Text style={[styles.botaoTexto, { color: cores.brassInk }]}>
          {ultima ? 'Concluir capturas' : 'Capturar'}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, padding: 24, gap: 16 },
  progresso: { flexDirection: 'row', gap: 10, justifyContent: 'center' },
  marcador: { width: 26, height: 8, borderRadius: 4, borderWidth: 1.5 },
  visor: {
    flex: 1,
    borderRadius: 20,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  visorTexto: { fontSize: 14, textAlign: 'center' },
  legenda: { gap: 4, alignItems: 'center' },
  rotulo: { fontFamily: Display.family, fontSize: 22, letterSpacing: 1.6 },
  instrucao: { fontSize: 15, textAlign: 'center' },
  botao: {
    minHeight: 52,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  botaoTexto: { fontSize: 17, fontFamily: Display.familySemi },
});
