import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Display } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { obterConsentimento } from '@/lib/consentimento';
import { listarLooks, type Look } from '@/lib/looks';
import { definirMedidas, definirPerfil } from '@/lib/perfil';
import { carregarScanSalvo, retomarScanSalvo, type ScanSalvo } from '@/lib/scan';

export default function Home() {
  const cores = useTheme();
  const [looks, setLooks] = useState<Look[]>([]);
  const [scanSalvo, setScanSalvo] = useState<ScanSalvo | null>(null);

  // Recarrega ao voltar para a home: salvar ou revogar em outra tela reflete aqui.
  useFocusEffect(
    useCallback(() => {
      let ativo = true;
      listarLooks().then((l) => ativo && setLooks(l));
      carregarScanSalvo().then((s) => ativo && setScanSalvo(s));
      return () => {
        ativo = false;
      };
    }, [])
  );

  async function retomar() {
    const salvo = await retomarScanSalvo();
    if (!salvo) return;
    definirMedidas(salvo.medidas ?? null);
    if (salvo.perfil) definirPerfil(salvo.perfil);
    router.push(salvo.perfil ? '/modelo' : '/analise');
  }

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
          {scanSalvo && (
            <Pressable accessibilityRole="button" onPress={retomar} style={styles.retomar}>
              <Text style={[styles.retomarTexto, { color: cores.brassStrong }]}>
                Retomar scan de {new Date(scanSalvo.criadoEm).toLocaleDateString('pt-BR')}
              </Text>
            </Pressable>
          )}
        </View>
      </View>

      <View style={styles.looks}>
        <Text style={[styles.secao, { color: cores.text }]}>SEUS LOOKS</Text>
        {looks.length === 0 ? (
          <View style={[styles.vazio, { borderColor: cores.frame }]}>
            <Text style={[styles.vazioTexto, { color: cores.textSecondary }]}>
              Nenhum look salvo ainda. O primeiro scan preenche esta parede.
            </Text>
          </View>
        ) : (
          <View style={[styles.quadroLooks, { borderColor: cores.frame }]}>
            {looks.map((look, i) => (
              <Pressable
                key={look.id}
                accessibilityRole="button"
                onPress={() => router.push({ pathname: '/corte', params: { lookId: look.id } })}
                style={({ pressed }) => [
                  styles.linhaLook,
                  i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: cores.frame },
                  pressed && { backgroundColor: cores.backgroundSelected },
                ]}
              >
                <View style={styles.lookTextos}>
                  <Text style={[styles.lookNome, { color: cores.text }]}>{look.nome.toUpperCase()}</Text>
                  <Text style={[styles.lookData, { color: cores.textSecondary }]}>
                    {new Date(look.criadoEm).toLocaleDateString('pt-BR')}
                  </Text>
                </View>
                <Text style={[styles.lookScore, { color: cores.brassStrong }]}>{look.score}</Text>
              </Pressable>
            ))}
          </View>
        )}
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
  retomar: { minHeight: 40, alignItems: 'center', justifyContent: 'center' },
  retomarTexto: { fontSize: 13, textDecorationLine: 'underline' },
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
  quadroLooks: { borderWidth: 1, borderRadius: 14, overflow: 'hidden' },
  linhaLook: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 13,
  },
  lookTextos: { flex: 1, gap: 2 },
  lookNome: { fontFamily: Display.familySemi, fontSize: 14 },
  lookData: { fontSize: 12 },
  lookScore: { fontFamily: Display.familyBold, fontSize: 14 },
  privacidade: { minHeight: 44, alignItems: 'center', justifyContent: 'center', marginTop: 4 },
  privacidadeTexto: { fontSize: 13, textDecorationLine: 'underline' },
});
