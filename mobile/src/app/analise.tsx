import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Display } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { analisarNaNuvem } from '@/lib/analise-ia';
import { analisarFotoFrontal } from '@/lib/detector-rosto';
import { definirMedidas, definirPerfil, medidasDoScan, PERFIL_DEMO } from '@/lib/perfil';
import type { Densidade, FormatoRosto, LinhaCabelo, Perfil, TipoFio } from '@/lib/recomendacao';
import { aplicarRespostaIA, type CampoAnalisado, type Confiancas, type RespostaIA } from '@/lib/resultado-ia';
import { carregarScanSalvo, fotosDoScan, salvarAnaliseIA, salvarContextoDoScan } from '@/lib/scan';

type ComprimentoAlvo = NonNullable<Perfil['comprimento']>;

const FORMATOS: { valor: FormatoRosto; rotulo: string }[] = [
  { valor: 'oval', rotulo: 'Oval' },
  { valor: 'redondo', rotulo: 'Redondo' },
  { valor: 'quadrado', rotulo: 'Quadrado' },
  { valor: 'retangular', rotulo: 'Retangular' },
  { valor: 'coracao', rotulo: 'Coração' },
  { valor: 'diamante', rotulo: 'Diamante' },
  { valor: 'triangular', rotulo: 'Triangular' },
];
const FIOS: { valor: TipoFio; rotulo: string }[] = [
  { valor: 'liso', rotulo: 'Liso' },
  { valor: 'ondulado', rotulo: 'Ondulado' },
  { valor: 'cacheado', rotulo: 'Cacheado' },
  { valor: 'crespo', rotulo: 'Crespo' },
];
const DENSIDADES: { valor: Densidade; rotulo: string }[] = [
  { valor: 'baixa', rotulo: 'Baixa' },
  { valor: 'media', rotulo: 'Média' },
  { valor: 'alta', rotulo: 'Alta' },
];
const LINHAS: { valor: LinhaCabelo; rotulo: string }[] = [
  { valor: 'cheia', rotulo: 'Cheia' },
  { valor: 'entradas-leves', rotulo: 'Entradas leves' },
  { valor: 'entradas-marcadas', rotulo: 'Entradas marcadas' },
];
const COMPRIMENTOS: { valor: ComprimentoAlvo; rotulo: string }[] = [
  { valor: 'qualquer', rotulo: 'Tanto faz' },
  { valor: 'curto', rotulo: 'Curto' },
  { valor: 'medio', rotulo: 'Médio' },
  { valor: 'longo', rotulo: 'Longo' },
];

const CHIP_LARGURA = 86;

/** Lei única da confiança: o mesmo chip com preenchimento parcial em latão. */
function ChipConfianca({ valor }: { valor: number }) {
  const cores = useTheme();
  const [largura] = useState(() => new Animated.Value(0));

  useEffect(() => {
    let ativo = true;
    AccessibilityInfo.isReduceMotionEnabled().then((reduzido) => {
      if (!ativo) return;
      if (reduzido) {
        largura.setValue(valor);
      } else {
        Animated.timing(largura, {
          toValue: valor,
          duration: 700,
          easing: Easing.out(Easing.exp),
          useNativeDriver: false,
        }).start();
      }
    });
    return () => {
      ativo = false;
    };
  }, [largura, valor]);

  const larguraPct = largura.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] });

  return (
    <View
      accessibilityLabel={`Confiança ${valor} por cento`}
      style={[styles.chip, { backgroundColor: cores.backgroundSelected }]}
    >
      <Text style={[styles.chipTexto, { color: cores.text }]}>{valor}%</Text>
      <Animated.View style={[styles.chipPreenchido, { width: larguraPct, backgroundColor: cores.brass }]}>
        <View style={styles.chipJanela}>
          <Text style={[styles.chipTexto, { color: cores.brassInk }]}>{valor}%</Text>
        </View>
      </Animated.View>
    </View>
  );
}

function Seletor<T extends string>({
  titulo,
  opcoes,
  valor,
  aoMudar,
  extra,
}: {
  titulo: string;
  opcoes: { valor: T; rotulo: string }[];
  valor: T;
  aoMudar: (v: T) => void;
  extra?: React.ReactNode;
}) {
  const cores = useTheme();
  return (
    <View style={styles.grupo}>
      <View style={styles.grupoCabecalho}>
        <Text style={[styles.grupoTitulo, { color: cores.textSecondary }]}>{titulo}</Text>
        {extra}
      </View>
      <View style={styles.opcoes}>
        {opcoes.map((o) => {
          const ativa = o.valor === valor;
          return (
            <Pressable
              key={o.valor}
              accessibilityRole="button"
              accessibilityState={{ selected: ativa }}
              onPress={() => aoMudar(o.valor)}
              style={({ pressed }) => [
                styles.opcao,
                { borderColor: cores.frame, backgroundColor: cores.backgroundElement },
                ativa && { backgroundColor: cores.brass, borderColor: cores.brass },
                pressed && !ativa && { backgroundColor: cores.backgroundSelected },
              ]}
            >
              <Text
                style={[
                  styles.opcaoTexto,
                  { color: ativa ? cores.brassInk : cores.text },
                  ativa && { fontFamily: Display.familySemi },
                ]}
              >
                {o.rotulo}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

/** Análise salva com o scan; sem ela, pede ao Worker de análise (uma vez por scan). */
async function respostaDaIA(): Promise<{ resposta: RespostaIA | null; motivo?: string }> {
  const salvo = await carregarScanSalvo();
  if (salvo?.analiseIA) return { resposta: salvo.analiseIA };
  const nova = await analisarNaNuvem([...fotosDoScan()]);
  if (nova.resposta) void salvarAnaliseIA(nova.resposta);
  return nova;
}

export default function Analise() {
  const cores = useTheme();
  const [perfil, setPerfil] = useState<Perfil>(PERFIL_DEMO);
  const [confiancas, setConfiancas] = useState<Confiancas>({});
  const [estado, setEstado] = useState<'analisando' | 'ia' | 'automatica' | 'manual'>('analisando');
  const [motivo, setMotivo] = useState<string | null>(null);
  const [leitura, setLeitura] = useState<string | null>(null);

  useEffect(() => {
    let ativo = true;
    (async () => {
      const frontal = fotosDoScan().find((f) => f.pose === 'frontal');
      // ML Kit (no aparelho) mede as proporções que o 3D usa; a IA classifica tudo.
      const [local, nuvem] = await Promise.all([
        frontal ? analisarFotoFrontal(frontal.uri) : Promise.resolve({ resultado: null, motivo: 'scan sem foto frontal' }),
        respostaDaIA(),
      ]);
      if (!ativo) return;
      definirMedidas(local.resultado?.medidas ?? null);

      if (nuvem.resposta?.fotoUtil) {
        const aplicado = aplicarRespostaIA(PERFIL_DEMO, nuvem.resposta);
        setPerfil(aplicado.perfil);
        setConfiancas(aplicado.confiancas);
        setLeitura(nuvem.resposta.motivo || null);
        setEstado('ia');
        return;
      }
      const motivoIA = nuvem.resposta ? `a IA não aproveitou as fotos (${nuvem.resposta.motivo})` : nuvem.motivo;
      if (local.resultado) {
        const r = local.resultado;
        setPerfil((p) => ({ ...p, formato: r.formato }));
        setConfiancas({ formato: r.confianca });
        setMotivo(motivoIA ?? null);
        setEstado('automatica');
      } else {
        setMotivo([motivoIA, local.motivo].filter(Boolean).join('; ') || null);
        setEstado('manual');
      }
    })();
    return () => {
      ativo = false;
    };
  }, []);

  function mudar<K extends keyof Perfil>(campo: K, valor: Perfil[K]) {
    setPerfil((p) => ({ ...p, [campo]: valor }));
    // Correção manual assume (RF14): o chip daquele item sai.
    setConfiancas((c) => {
      if (!(campo in c)) return c;
      const resto = { ...c };
      delete resto[campo as CampoAnalisado];
      return resto;
    });
  }

  function montarModelo() {
    definirPerfil(perfil);
    void salvarContextoDoScan({ medidas: medidasDoScan(), perfil });
    router.push('/modelo');
  }

  const chip = (campo: CampoAnalisado) =>
    confiancas[campo] != null ? <ChipConfianca valor={confiancas[campo]!} /> : undefined;

  return (
    <ScrollView contentContainerStyle={styles.tela}>
      <Text style={[styles.secao, { color: cores.text }]}>SEU PERFIL CAPILAR</Text>
      <Text style={[styles.subtitulo, { color: cores.textSecondary }]}>
        {estado === 'analisando' && 'Analisando suas fotos…'}
        {estado === 'ia' &&
          'Preenchido pela análise das suas fotos. Corrija qualquer item — isso melhora as sugestões.'}
        {estado === 'automatica' &&
          'Formato medido na sua foto frontal, aqui no aparelho. Confira os outros itens — eles guiam as sugestões.'}
        {estado === 'manual' &&
          'Não deu para analisar as fotos agora — selecione cada item. Suas escolhas guiam as sugestões.'}
      </Text>
      {estado === 'ia' && leitura ? (
        <Text style={[styles.motivo, { color: cores.textSecondary }]}>{leitura}</Text>
      ) : null}
      {(estado === 'manual' || estado === 'automatica') && motivo ? (
        <Text selectable style={[styles.motivo, { color: cores.textSecondary }]}>
          Motivo: {motivo}
        </Text>
      ) : null}

      <Seletor
        titulo="Formato do rosto"
        opcoes={FORMATOS}
        valor={perfil.formato}
        aoMudar={(v) => mudar('formato', v)}
        extra={chip('formato')}
      />
      <Seletor
        titulo="Tipo de fio"
        opcoes={FIOS}
        valor={perfil.tipoFio}
        aoMudar={(v) => mudar('tipoFio', v)}
        extra={chip('tipoFio')}
      />
      <Seletor
        titulo="Densidade"
        opcoes={DENSIDADES}
        valor={perfil.densidade}
        aoMudar={(v) => mudar('densidade', v)}
        extra={chip('densidade')}
      />
      <Seletor
        titulo="Linha do cabelo"
        opcoes={LINHAS}
        valor={perfil.linha}
        aoMudar={(v) => mudar('linha', v)}
        extra={chip('linha')}
      />
      <Seletor
        titulo="Comprimento desejado"
        opcoes={COMPRIMENTOS}
        valor={perfil.comprimento ?? 'qualquer'}
        aoMudar={(v) => mudar('comprimento', v)}
      />

      <View style={styles.respiro} />

      <Pressable
        accessibilityRole="button"
        onPress={montarModelo}
        style={({ pressed }) => [
          styles.botao,
          { backgroundColor: pressed ? cores.brassPressed : cores.brass },
        ]}
      >
        <Text style={[styles.botaoTexto, { color: cores.brassInk }]}>Montar meu modelo 3D</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  tela: { flexGrow: 1, padding: 24, gap: 18 },
  secao: { fontFamily: Display.family, fontSize: 21, letterSpacing: 1.6, marginTop: 8 },
  subtitulo: { fontSize: 14, lineHeight: 20 },
  motivo: { fontSize: 12, lineHeight: 17, marginTop: -10 },
  grupo: { gap: 10 },
  grupoCabecalho: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  grupoTitulo: { fontSize: 13, letterSpacing: 0.4 },
  opcoes: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  opcao: {
    minHeight: 44,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  opcaoTexto: { fontSize: 14 },
  chip: {
    width: CHIP_LARGURA,
    height: 28,
    borderRadius: 8,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  chipPreenchido: { position: 'absolute', top: 0, bottom: 0, left: 0, overflow: 'hidden' },
  chipJanela: { width: CHIP_LARGURA, height: '100%', justifyContent: 'center', alignItems: 'center' },
  chipTexto: { fontSize: 13, fontFamily: Display.familyBold },
  respiro: { flexGrow: 1, minHeight: 8 },
  botao: { minHeight: 52, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  botaoTexto: { fontSize: 17, fontFamily: Display.familySemi },
});
