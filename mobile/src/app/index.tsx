import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Display } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { obterConsentimento } from '@/lib/consentimento';

export default function Home() {
  const cores = useTheme();

  // RN01: sem consentimento registrado, a câmera não abre.
  async function comecarScan() {
    const consentimento = await obterConsentimento();
    router.push(consentimento ? '/captura' : '/consentimento');
  }

  return (
    <ScrollView contentContainerStyle={styles.tela}>
      <View style={styles.abertura}>
        <Text style={[styles.titulo, { color: cores.text }]}>
          O corte certo para o seu rosto
        </Text>
        <Text style={[styles.subtitulo, { color: cores.textSecondary }]}>
          Escaneie seu rosto e sua cabeça e receba sugestões com base no seu formato e no seu
          cabelo — com o porquê de cada uma.
        </Text>
      </View>

      {/* Empurra o cartão do scan para o terço inferior, na zona do polegar. */}
      <View style={styles.respiro} />

      <View style={[styles.molduraExterna, { borderColor: cores.frame }]}>
        <View style={[styles.molduraInterna, { borderColor: cores.frame, backgroundColor: cores.backgroundElement }]}>
          <Text style={[styles.cartaoRotulo, { color: cores.brassStrong }]}>NOVO SCAN</Text>
          <Text style={[styles.cartaoTexto, { color: cores.textSecondary }]}>
            Cinco poses guiadas, dois minutos. Suas fotos ficam no aparelho até você decidir.
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={comecarScan}
            style={({ pressed }) => [
              styles.botao,
              { backgroundColor: pressed ? cores.brassPressed : cores.brass },
            ]}
          >
            <Text style={[styles.botaoTexto, { color: cores.brassInk }]}>Começar o scan</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.looks}>
        <Text style={[styles.secao, { color: cores.text }]}>SEUS LOOKS</Text>
        <View style={[styles.vazio, { borderColor: cores.frame }]}>
          <Text style={[styles.vazioTexto, { color: cores.textSecondary }]}>
            Nenhum look salvo ainda. O primeiro scan preenche esta parede.
          </Text>
        </View>
      </View>

      <Pressable
        accessibilityRole="button"
        onPress={() => router.push('/consentimento')}
        style={styles.privacidade}
      >
        <Text style={[styles.privacidadeTexto, { color: cores.textSecondary }]}>
          Privacidade e consentimento
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  tela: { flexGrow: 1, padding: 24 },
  abertura: { gap: 10, marginTop: 16 },
  titulo: { fontSize: 32, lineHeight: 38, fontFamily: Display.family },
  subtitulo: { fontSize: 16, lineHeight: 23 },
  respiro: { flexGrow: 1, minHeight: 32 },
  molduraExterna: { borderWidth: 1, borderRadius: 18, padding: 5 },
  molduraInterna: { borderWidth: 1, borderRadius: 14, padding: 20, gap: 12 },
  cartaoRotulo: { fontFamily: Display.family, fontSize: 15, letterSpacing: 2 },
  cartaoTexto: { fontSize: 14, lineHeight: 20 },
  botao: {
    minHeight: 52,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  botaoTexto: { fontSize: 17, fontFamily: Display.familySemi },
  looks: { marginTop: 28, gap: 12 },
  secao: { fontFamily: Display.family, fontSize: 21, letterSpacing: 1.6 },
  vazio: {
    minHeight: 96,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  vazioTexto: { fontSize: 14, lineHeight: 20, textAlign: 'center' },
  privacidade: { minHeight: 44, alignItems: 'center', justifyContent: 'center', marginTop: 4 },
  privacidadeTexto: { fontSize: 13, textDecorationLine: 'underline' },
});
