import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Display } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { perfilDoScan } from '@/lib/perfil';
import { recomendar, type Manutencao } from '@/lib/recomendacao';

const MANUTENCAO: Record<Manutencao, string> = {
  baixa: 'Manutenção baixa',
  media: 'Manutenção média',
  alta: 'Manutenção alta',
};

/** Score como etiqueta de latão — a única cor de estado vivo da casa. */
function EtiquetaScore({ valor, grande }: { valor: number; grande?: boolean }) {
  const cores = useTheme();
  return (
    <View style={[styles.etiqueta, grande && styles.etiquetaGrande, { backgroundColor: cores.brass }]}>
      <Text style={[styles.etiquetaTexto, grande && styles.etiquetaTextoGrande, { color: cores.brassInk }]}>
        {valor}
      </Text>
    </View>
  );
}

export default function Recomendacoes() {
  const cores = useTheme();
  const cortes = recomendar(perfilDoScan());
  const [primeiro, ...resto] = cortes;
  const medios = resto.slice(0, 2);
  const compactos = resto.slice(2);

  return (
    <ScrollView contentContainerStyle={styles.lista}>
      {/* RN05: linha impressa, parte do produto */}
      <View style={styles.avisoBloco}>
        <View style={[styles.fio, { backgroundColor: cores.frame }]} />
        <Text style={[styles.aviso, { color: cores.textSecondary }]}>
          SIMULAÇÃO — O RESULTADO DEPENDE DO SEU CABELO E DO PROFISSIONAL
        </Text>
        <View style={[styles.fio, { backgroundColor: cores.frame }]} />
      </View>

      {/* Nº 1: prancheta completa — o ranking distribui aparato */}
      <Pressable
        accessibilityRole="button"
        onPress={() => router.push({ pathname: '/corte', params: { corteId: primeiro.corteId } })}
        style={({ pressed }) => [styles.molduraExterna, { borderColor: cores.brass, opacity: pressed ? 0.85 : 1 }]}
      >
        <View style={[styles.prancheta, { backgroundColor: cores.backgroundElement, borderColor: cores.frame }]}>
          <View style={styles.pranchetaCabecalho}>
            <Text style={[styles.numeroGrande, { color: cores.brassStrong }]}>Nº 1</Text>
            <EtiquetaScore valor={primeiro.score} grande />
          </View>
          <Text style={[styles.nomeGrande, { color: cores.text }]}>{primeiro.nome.toUpperCase()}</Text>
          <View style={[styles.retrato, { backgroundColor: cores.mirror }]}>
            <Text style={[styles.retratoTexto, { color: cores.shellInkSecondary }]}>
              Imagem do corte (ilustrativa) — entra com o catálogo
            </Text>
          </View>
          <View style={styles.motivos}>
            {primeiro.motivos.map((m) => (
              <Text key={m} style={[styles.motivo, { color: cores.text }]}>
                — {m}
              </Text>
            ))}
            {primeiro.alertas.map((a) => (
              <Text key={a} style={[styles.alerta, { color: cores.brassStrong }]}>
                Atenção: {a}
              </Text>
            ))}
          </View>
          <Text style={[styles.manutencao, { color: cores.textSecondary }]}>
            {MANUTENCAO[primeiro.manutencao]}
          </Text>
        </View>
      </Pressable>

      {/* Nº 2 e 3: placas médias */}
      {medios.map((corte, i) => (
        <Pressable
          key={corte.corteId}
          accessibilityRole="button"
          onPress={() => router.push({ pathname: '/corte', params: { corteId: corte.corteId } })}
          style={({ pressed }) => [
            styles.placa,
            { backgroundColor: pressed ? cores.backgroundSelected : cores.backgroundElement, borderColor: cores.frame },
          ]}
        >
          <View style={styles.placaCabecalho}>
            <Text style={[styles.numero, { color: cores.brassStrong }]}>Nº {i + 2}</Text>
            <Text style={[styles.nome, { color: cores.text }]}>{corte.nome.toUpperCase()}</Text>
            <EtiquetaScore valor={corte.score} />
          </View>
          <Text style={[styles.motivo, { color: cores.textSecondary }]}>— {corte.motivos[0]}</Text>
          {corte.alertas.length > 0 && (
            <Text style={[styles.alerta, { color: cores.brassStrong }]}>
              Atenção: {corte.alertas[0]}
            </Text>
          )}
        </Pressable>
      ))}

      {/* Demais: linhas compactas */}
      {compactos.length > 0 && (
        <View style={[styles.quadroCompacto, { borderColor: cores.frame }]}>
          {compactos.map((corte, i) => (
            <Pressable
              key={corte.corteId}
              accessibilityRole="button"
              onPress={() => router.push({ pathname: '/corte', params: { corteId: corte.corteId } })}
              style={({ pressed }) => [
                styles.linhaCompacta,
                i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: cores.frame },
                pressed && { backgroundColor: cores.backgroundSelected },
              ]}
            >
              <Text style={[styles.numero, { color: cores.brassStrong }]}>Nº {i + 4}</Text>
              <Text style={[styles.nomeCompacto, { color: cores.text }]}>{corte.nome.toUpperCase()}</Text>
              <Text style={[styles.scoreCompacto, { color: cores.brassStrong }]}>{corte.score}</Text>
            </Pressable>
          ))}
        </View>
      )}

      <View style={styles.avisoBloco}>
        <View style={[styles.fio, { backgroundColor: cores.frame }]} />
        <Text style={[styles.aviso, { color: cores.textSecondary }]}>
          TOQUE NUMA PLACA PARA VER A FICHA E SALVAR O LOOK — O EDITOR 3D CHEGA COM O CATÁLOGO
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  lista: { padding: 24, gap: 16 },
  avisoBloco: { gap: 6 },
  fio: { height: StyleSheet.hairlineWidth },
  aviso: { fontSize: 11, letterSpacing: 1, textAlign: 'center' },
  molduraExterna: { borderWidth: 1.5, borderRadius: 18, padding: 4 },
  prancheta: { borderWidth: 1, borderRadius: 14, padding: 18, gap: 10 },
  pranchetaCabecalho: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  numeroGrande: { fontFamily: Display.family, fontSize: 18, letterSpacing: 1.4 },
  nomeGrande: { fontFamily: Display.family, fontSize: 24, letterSpacing: 1, lineHeight: 30 },
  retrato: {
    height: 150,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  retratoTexto: { fontSize: 12, textAlign: 'center' },
  motivos: { gap: 4 },
  motivo: { fontSize: 14, lineHeight: 20 },
  alerta: { fontSize: 13, lineHeight: 19 },
  manutencao: { fontSize: 12, letterSpacing: 0.4 },
  etiqueta: {
    minWidth: 44,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  etiquetaGrande: { height: 34, minWidth: 54 },
  etiquetaTexto: { fontFamily: Display.familyBold, fontSize: 14 },
  etiquetaTextoGrande: { fontSize: 17 },
  placa: { borderWidth: 1, borderRadius: 14, padding: 16, gap: 8 },
  placaCabecalho: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  numero: { fontFamily: Display.family, fontSize: 13, letterSpacing: 1 },
  nome: { fontFamily: Display.family, fontSize: 15, letterSpacing: 0.6, flex: 1 },
  quadroCompacto: { borderWidth: 1, borderRadius: 14 },
  linhaCompacta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 13,
  },
  nomeCompacto: { fontFamily: Display.familySemi, fontSize: 14, flex: 1 },
  scoreCompacto: { fontFamily: Display.familyBold, fontSize: 14 },
});
