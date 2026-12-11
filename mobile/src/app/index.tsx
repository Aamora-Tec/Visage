import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export default function Home() {
  return (
    <View style={styles.tela}>
      <Text style={styles.titulo}>Encontre o corte certo para o seu rosto</Text>
      <Text style={styles.subtitulo}>
        Escaneie seu rosto e sua cabeça e receba sugestões de corte com base no seu formato de
        rosto e tipo de cabelo.
      </Text>

      <Link href="/captura" asChild>
        <Pressable style={styles.botao} accessibilityRole="button">
          <Text style={styles.botaoTexto}>Novo scan</Text>
        </Pressable>
      </Link>

      <View style={styles.vazio}>
        <Text style={styles.vazioTexto}>Seus looks salvos aparecem aqui.</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, padding: 24, gap: 16 },
  titulo: { fontSize: 28, fontWeight: '700', marginTop: 8 },
  subtitulo: { fontSize: 16, opacity: 0.7, lineHeight: 22 },
  botao: {
    backgroundColor: '#208AEF',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  botaoTexto: { color: '#fff', fontSize: 17, fontWeight: '600' },
  vazio: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  vazioTexto: { opacity: 0.5 },
});
