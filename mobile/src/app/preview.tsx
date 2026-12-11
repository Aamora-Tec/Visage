import { useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { PanResponder, Pressable, StyleSheet, Text, View } from 'react-native';
import type * as THREE from 'three';

import { CenaCorte, type RotacaoRef } from '@/components/cena-corte';
import { Canvas } from '@/components/fiber';
import { Palco3DSeguro } from '@/components/palco-3d';
import { SliderLatao } from '@/components/slider-latao';
import { Display } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { proporcoesDeMedidas } from '@/lib/cabeca3d';
import { CORTE_3D_PADRAO, CORTES_3D } from '@/lib/cabelo3d';
import { CORES_CABELO } from '@/lib/cores-cabelo';
import { medidasDoScan } from '@/lib/perfil';
import { CATALOGO } from '@/lib/recomendacao';
import { fotosDoScan } from '@/lib/scan';
import { carregarTextura } from '@/lib/textura';

// Largura média das maçãs em cm, para a leitura dos sliders ter unidade real.
const MACAS_CM = 13;

export default function Preview() {
  const cores = useTheme();
  const { corteId } = useLocalSearchParams<{ corteId?: string }>();
  const idCorte = corteId ?? 'textured-crop';
  const nomeCorte = CATALOGO.find((c) => c.id === idCorte)?.nome ?? idCorte;

  const proporcoes = useMemo(() => proporcoesDeMedidas(medidasDoScan()), []);
  const medido = medidasDoScan() != null;

  const [escalaTopo, setEscalaTopo] = useState(1);
  const [escalaLateral, setEscalaLateral] = useState(1);
  const [corDoCabelo, setCorDoCabelo] = useState<string | undefined>(undefined);
  const [texturaRosto, setTexturaRosto] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    let ativo = true;
    const frontal = fotosDoScan().find((f) => f.pose === 'frontal');
    if (frontal) {
      carregarTextura(frontal.uri).then((t) => {
        if (ativo) setTexturaRosto(t);
        else t?.dispose?.();
      });
    }
    return () => {
      ativo = false;
    };
  }, []);
  const rotacao: RotacaoRef = useRef({ y: 0.4, x: 0.05 });
  const ultimo = useRef({ y: 0.4, x: 0.05 });

  const responder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderMove: (_e, g) => {
        rotacao.current = {
          y: ultimo.current.y + g.dx * 0.01,
          x: Math.min(0.5, Math.max(-0.5, ultimo.current.x + g.dy * 0.006)),
        };
      },
      onPanResponderRelease: () => {
        ultimo.current = { ...rotacao.current };
      },
    })
  ).current;

  const base = CORTES_3D[idCorte] ?? CORTE_3D_PADRAO;

  return (
    <View style={styles.tela}>
      <View
        {...responder.panHandlers}
        style={[styles.palco, { backgroundColor: cores.mirror, borderColor: cores.frame }]}
      >
        <Palco3DSeguro>
          <Canvas camera={{ position: [0, 0.08, 3.9], fov: 32 }}>
            <CenaCorte
              proporcoes={proporcoes}
              corteId={idCorte}
              escalaTopo={escalaTopo}
              escalaLateral={escalaLateral}
              rotacao={rotacao}
              corDoCabelo={corDoCabelo}
              texturaRosto={texturaRosto}
            />
          </Canvas>
        </Palco3DSeguro>
        <Text style={[styles.dica, { color: cores.shellInkSecondary }]}>
          Arraste para girar · {medido ? 'cabeça nas proporções medidas do seu rosto' : 'proporções padrão (faça um scan para usar as suas)'}
        </Text>
      </View>

      <Text style={[styles.nome, { color: cores.text }]}>{nomeCorte.toUpperCase()}</Text>

      <View style={styles.paleta} accessibilityLabel="Cor do cabelo">
        {CORES_CABELO.map((c) => {
          const ativa = corDoCabelo === c.hex || (!corDoCabelo && c.id === 'castanho-escuro');
          return (
            <Pressable
              key={c.id}
              accessibilityRole="button"
              accessibilityLabel={`Cor ${c.rotulo}`}
              accessibilityState={{ selected: ativa }}
              onPress={() => setCorDoCabelo(c.hex)}
              style={[
                styles.amostra,
                { backgroundColor: c.hex, borderColor: ativa ? cores.brass : cores.frame },
                ativa && styles.amostraAtiva,
              ]}
            />
          );
        })}
      </View>

      <SliderLatao
        rotulo="Comprimento do topo"
        valor={escalaTopo}
        minimo={0.4}
        maximo={1.8}
        aoMudar={setEscalaTopo}
        formatar={(v) => `${(base.topo * v * MACAS_CM).toFixed(1).replace('.', ',')} cm`}
      />
      <SliderLatao
        rotulo="Laterais e nuca"
        valor={escalaLateral}
        minimo={0.3}
        maximo={1.8}
        aoMudar={setEscalaLateral}
        formatar={(v) => `${(base.lateral * v * MACAS_CM).toFixed(1).replace('.', ',')} cm`}
      />

      <Text style={[styles.aviso, { color: cores.textSecondary }]}>
        SIMULAÇÃO ESTILIZADA — O RESULTADO DEPENDE DO SEU CABELO E DO PROFISSIONAL
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, padding: 24, gap: 16 },
  palco: { flex: 1, borderRadius: 20, borderWidth: 1, overflow: 'hidden' },
  dica: { position: 'absolute', bottom: 10, alignSelf: 'center', fontSize: 11, paddingHorizontal: 12, textAlign: 'center' },
  nome: { fontFamily: Display.family, fontSize: 20, letterSpacing: 1.2, textAlign: 'center' },
  paleta: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center' },
  amostra: { width: 34, height: 34, borderRadius: 17, borderWidth: 2 },
  amostraAtiva: { borderWidth: 3, transform: [{ scale: 1.12 }] },
  aviso: { fontSize: 10, letterSpacing: 0.8, textAlign: 'center' },
});
