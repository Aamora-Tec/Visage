import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Display } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import {
  obterConsentimento,
  registrarAceite,
  revogarEApagar,
  VERSAO_TERMO,
  type Consentimento,
} from '@/lib/consentimento';
import { apagarScanSalvo, carregarScanSalvo, type ScanSalvo } from '@/lib/scan';

const PONTOS = [
  {
    titulo: 'O que o Visage usa',
    texto: 'Fotos do seu rosto e da sua cabeça, tiradas por você no scan guiado. Isso é dado biométrico.',
  },
  {
    titulo: 'Para quê',
    texto: 'Identificar o formato do seu rosto e o tipo, a densidade e a linha do seu cabelo, e sugerir cortes. Só isso.',
  },
  {
    titulo: 'Onde fica',
    texto: 'As fotos ficam guardadas só no seu aparelho. Um único scan fica salvo: começar outro apaga o anterior.',
  },
  {
    titulo: 'Análise por IA',
    texto:
      'Para preencher sua análise, até 3 fotos do scan, reduzidas, são enviadas com conexão segura ao serviço do Visage, que as repassa à IA da Anthropic (Claude) para classificar rosto e cabelo. Nem o Visage nem a Anthropic usam as fotos para outro fim ou para treinar modelos; o serviço do Visage não grava as fotos e só guarda a contagem de uso. A Anthropic pode reter os dados por um período limitado, para segurança, conforme a política dela.',
  },
  {
    titulo: 'Seu controle',
    texto: 'Você pode revogar este consentimento aqui a qualquer momento — isso apaga seus looks salvos e o registro de aceite.',
  },
];

export default function ConsentimentoTela() {
  const cores = useTheme();
  const [consentimento, setConsentimento] = useState<Consentimento | null>(null);
  const [scanSalvo, setScanSalvo] = useState<ScanSalvo | null>(null);
  const [carregado, setCarregado] = useState(false);

  useEffect(() => {
    obterConsentimento().then((c) => {
      setConsentimento(c);
      setCarregado(true);
    });
    carregarScanSalvo().then(setScanSalvo);
  }, []);

  function apagarScan() {
    Alert.alert('Apagar o último scan', 'As fotos e as medidas deste scan serão apagadas do aparelho.', [
      { text: 'Manter', style: 'cancel' },
      {
        text: 'Apagar',
        style: 'destructive',
        onPress: async () => {
          await apagarScanSalvo();
          setScanSalvo(null);
        },
      },
    ]);
  }

  async function aceitar() {
    const c = await registrarAceite();
    setConsentimento(c);
    router.replace('/captura');
  }

  function revogar() {
    Alert.alert(
      'Revogar consentimento',
      'Isso apaga seus looks salvos e o registro de aceite. Para usar o scan de novo, será preciso aceitar de novo.',
      [
        { text: 'Manter', style: 'cancel' },
        {
          text: 'Revogar e apagar',
          style: 'destructive',
          onPress: async () => {
            await revogarEApagar();
            setConsentimento(null);
          },
        },
      ]
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.tela}>
      <Text style={[styles.secao, { color: cores.text }]}>SUAS FOTOS, SUAS REGRAS</Text>

      <View style={[styles.quadro, { backgroundColor: cores.backgroundElement, borderColor: cores.frame }]}>
        {PONTOS.map((p, i) => (
          <View
            key={p.titulo}
            style={[styles.ponto, i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: cores.frame }]}
          >
            <Text style={[styles.pontoTitulo, { color: cores.brassStrong }]}>{p.titulo.toUpperCase()}</Text>
            <Text style={[styles.pontoTexto, { color: cores.text }]}>{p.texto}</Text>
          </View>
        ))}
      </View>

      <Text style={[styles.versao, { color: cores.textSecondary }]}>
        Termo {VERSAO_TERMO}
        {consentimento
          ? ` — aceito em ${new Date(consentimento.aceitoEm).toLocaleDateString('pt-BR')}`
          : ' — ainda não aceito'}
      </Text>

      <View style={styles.respiro} />

      {carregado && !consentimento && (
        <>
          <Pressable
            accessibilityRole="button"
            onPress={aceitar}
            style={({ pressed }) => [
              styles.botao,
              { backgroundColor: pressed ? cores.brassPressed : cores.brass },
            ]}
          >
            <Text style={[styles.botaoTexto, { color: cores.brassInk }]}>Aceitar e começar o scan</Text>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={() => router.back()} style={styles.botaoQuieto}>
            <Text style={[styles.botaoQuietoTexto, { color: cores.textSecondary }]}>Agora não</Text>
          </Pressable>
        </>
      )}

      {carregado && consentimento && (
        <>
          {scanSalvo && (
            <Pressable
              accessibilityRole="button"
              onPress={apagarScan}
              style={[styles.botaoRevogar, { borderColor: cores.frame }]}
            >
              <Text style={[styles.botaoQuietoTexto, { color: cores.textSecondary }]}>
                Apagar o scan de {new Date(scanSalvo.criadoEm).toLocaleDateString('pt-BR')} (
                {scanSalvo.fotos.length} fotos)
              </Text>
            </Pressable>
          )}
          <Pressable accessibilityRole="button" onPress={revogar} style={[styles.botaoRevogar, { borderColor: cores.frame }]}>
            <Text style={[styles.botaoQuietoTexto, { color: cores.textSecondary }]}>
              Revogar consentimento e apagar meus dados
            </Text>
          </Pressable>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  tela: { flexGrow: 1, padding: 24, gap: 18 },
  secao: { fontFamily: Display.family, fontSize: 21, letterSpacing: 1.6, marginTop: 8 },
  quadro: { borderWidth: 1, borderRadius: 14 },
  ponto: { padding: 16, gap: 4 },
  pontoTitulo: { fontFamily: Display.family, fontSize: 13, letterSpacing: 1.2 },
  pontoTexto: { fontSize: 14, lineHeight: 20 },
  versao: { fontSize: 12 },
  respiro: { flexGrow: 1, minHeight: 8 },
  botao: { minHeight: 52, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  botaoTexto: { fontSize: 17, fontFamily: Display.familySemi },
  botaoQuieto: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  botaoQuietoTexto: { fontSize: 14 },
  botaoRevogar: {
    minHeight: 48,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
