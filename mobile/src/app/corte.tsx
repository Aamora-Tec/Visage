import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';

import { Display } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import {
  fichaEmTexto,
  ROTULO_DENSIDADE,
  ROTULO_FIO,
  ROTULO_FORMATO,
  ROTULO_LINHA,
  ROTULO_MANUTENCAO,
} from '@/lib/ficha';
import { listarLooks, removerLook, salvarLook, type Look } from '@/lib/looks';
import { perfilDoScan } from '@/lib/perfil';
import { recomendar } from '@/lib/recomendacao';

/**
 * Ficha do corte: aberta de uma placa das recomendações (param corteId) ou de
 * um look salvo na home (param lookId). Salvar e compartilhar vivem aqui.
 */
export default function Corte() {
  const cores = useTheme();
  const { corteId, lookId } = useLocalSearchParams<{ corteId?: string; lookId?: string }>();
  const [look, setLook] = useState<Look | null>(null);
  const [salvo, setSalvo] = useState(false);

  useEffect(() => {
    let ativo = true;
    (async () => {
      if (lookId) {
        const salvos = await listarLooks();
        const achado = salvos.find((l) => l.id === lookId) ?? null;
        if (ativo && achado) {
          setLook(achado);
          setSalvo(true);
        }
        return;
      }
      const perfil = perfilDoScan();
      const rec = recomendar(perfil, 20).find((r) => r.corteId === corteId);
      if (ativo && rec) {
        setLook({
          id: `previa-${rec.corteId}`,
          corteId: rec.corteId,
          nome: rec.nome,
          score: rec.score,
          motivos: rec.motivos,
          alertas: rec.alertas,
          manutencao: rec.manutencao,
          comprimento: rec.comprimento,
          versaoRegras: rec.versaoRegras,
          perfil,
          criadoEm: new Date().toISOString(),
        });
      }
    })();
    return () => {
      ativo = false;
    };
  }, [corteId, lookId]);

  if (!look) {
    return (
      <View style={styles.vazioTela}>
        <Text style={{ color: cores.textSecondary }}>Corte não encontrado.</Text>
      </View>
    );
  }

  async function salvar() {
    if (!look || salvo) return;
    const gravado = await salvarLook(look, look.perfil);
    setLook(gravado);
    setSalvo(true);
  }

  async function compartilhar() {
    if (!look) return;
    await Share.share({ message: fichaEmTexto(look) });
  }

  function remover() {
    if (!look) return;
    removerLook(look.id).then(() => router.back());
  }

  const perfilLinhas = [
    ['Formato do rosto', ROTULO_FORMATO[look.perfil.formato]],
    ['Tipo de fio', ROTULO_FIO[look.perfil.tipoFio]],
    ['Densidade', ROTULO_DENSIDADE[look.perfil.densidade]],
    ['Linha do cabelo', ROTULO_LINHA[look.perfil.linha]],
  ] as const;

  return (
    <ScrollView contentContainerStyle={styles.tela}>
      <View style={[styles.molduraExterna, { borderColor: cores.brass }]}>
        <View style={[styles.prancheta, { backgroundColor: cores.backgroundElement, borderColor: cores.frame }]}>
          <View style={styles.cabecalho}>
            <Text style={[styles.nome, { color: cores.text }]}>{look.nome.toUpperCase()}</Text>
            <View style={[styles.etiqueta, { backgroundColor: cores.brass }]}>
              <Text style={[styles.etiquetaTexto, { color: cores.brassInk }]}>{look.score}</Text>
            </View>
          </View>
          <Text style={[styles.manutencao, { color: cores.textSecondary }]}>
            {ROTULO_MANUTENCAO[look.manutencao]}
          </Text>

          <Text style={[styles.subtitulo, { color: cores.brassStrong }]}>POR QUE ESSE CORTE</Text>
          {look.motivos.map((m) => (
            <Text key={m} style={[styles.motivo, { color: cores.text }]}>
              — {m}
            </Text>
          ))}
          {look.alertas.map((a) => (
            <Text key={a} style={[styles.alerta, { color: cores.brassStrong }]}>
              Atenção: {a}
            </Text>
          ))}

          <Text style={[styles.subtitulo, { color: cores.brassStrong }]}>PERFIL DE QUEM CORTA</Text>
          {perfilLinhas.map(([campo, valor]) => (
            <View key={campo} style={styles.linhaPerfil}>
              <Text style={[styles.campoPerfil, { color: cores.textSecondary }]}>{campo}</Text>
              <Text style={[styles.valorPerfil, { color: cores.text }]}>{valor}</Text>
            </View>
          ))}
        </View>
      </View>

      <Text style={[styles.aviso, { color: cores.textSecondary }]}>
        Mostre esta ficha ao seu barbeiro. Simulação: o resultado depende do seu cabelo e do
        profissional.
      </Text>

      <View style={styles.respiro} />

      <Pressable
        accessibilityRole="button"
        onPress={() => router.push({ pathname: '/preview', params: { corteId: look.corteId } })}
        style={({ pressed }) => [
          styles.botao,
          { backgroundColor: pressed ? cores.brassPressed : cores.brass },
        ]}
      >
        <Text style={[styles.botaoTexto, { color: cores.brassInk }]}>Ver em 3D e ajustar</Text>
      </Pressable>

      {!salvo && (
        <Pressable
          accessibilityRole="button"
          onPress={salvar}
          style={({ pressed }) => [
            styles.botao,
            { backgroundColor: pressed ? cores.brassPressed : cores.brass },
          ]}
        >
          <Text style={[styles.botaoTexto, { color: cores.brassInk }]}>Salvar look</Text>
        </Pressable>
      )}
      <Pressable
        accessibilityRole="button"
        onPress={compartilhar}
        style={({ pressed }) => [
          salvo ? styles.botao : styles.botaoSecundario,
          salvo
            ? { backgroundColor: pressed ? cores.brassPressed : cores.brass }
            : { borderColor: cores.brass, backgroundColor: pressed ? cores.backgroundSelected : 'transparent' },
        ]}
      >
        <Text style={[styles.botaoTexto, { color: salvo ? cores.brassInk : cores.brassStrong }]}>
          Compartilhar ficha
        </Text>
      </Pressable>
      {salvo && !look.id.startsWith('previa-') && (
        <Pressable accessibilityRole="button" onPress={remover} style={styles.botaoQuieto}>
          <Text style={[styles.botaoQuietoTexto, { color: cores.textSecondary }]}>Excluir este look</Text>
        </Pressable>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  tela: { flexGrow: 1, padding: 24, gap: 16 },
  vazioTela: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  molduraExterna: { borderWidth: 1.5, borderRadius: 18, padding: 4 },
  prancheta: { borderWidth: 1, borderRadius: 14, padding: 18, gap: 8 },
  cabecalho: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 },
  nome: { fontFamily: Display.family, fontSize: 24, letterSpacing: 1, lineHeight: 30, flex: 1 },
  etiqueta: { minWidth: 54, height: 34, borderRadius: 8, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
  etiquetaTexto: { fontFamily: Display.familyBold, fontSize: 17 },
  manutencao: { fontSize: 12, letterSpacing: 0.4 },
  subtitulo: { fontFamily: Display.family, fontSize: 13, letterSpacing: 1.2, marginTop: 10 },
  motivo: { fontSize: 14, lineHeight: 20 },
  alerta: { fontSize: 13, lineHeight: 19 },
  linhaPerfil: { flexDirection: 'row', justifyContent: 'space-between' },
  campoPerfil: { fontSize: 13 },
  valorPerfil: { fontSize: 13, fontFamily: Display.familySemi },
  aviso: { fontSize: 12, lineHeight: 18 },
  respiro: { flexGrow: 1, minHeight: 8 },
  botao: { minHeight: 52, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  botaoSecundario: { minHeight: 52, borderRadius: 12, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  botaoTexto: { fontSize: 17, fontFamily: Display.familySemi },
  botaoQuieto: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  botaoQuietoTexto: { fontSize: 13 },
});
