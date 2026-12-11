import { useLocalSearchParams } from 'expo-router';
import { useMemo, useRef, useState } from 'react';
import { PanResponder, StyleSheet, Text, View } from 'react-native';
import type * as THREE from 'three';

import { Canvas, useFrame } from '@/components/fiber';
import { SliderLatao } from '@/components/slider-latao';
import { Display } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { construirCabeca, proporcoesDeMedidas, type ProporcoesCabeca } from '@/lib/cabeca3d';
import { construirCabelo, CORTE_3D_PADRAO, CORTES_3D } from '@/lib/cabelo3d';
import { medidasDoScan } from '@/lib/perfil';
import { CATALOGO } from '@/lib/recomendacao';

// Largura média das maçãs em cm, para a leitura dos sliders ter unidade real.
const MACAS_CM = 13;

/** Material neutro de estúdio (manequim), sem supor tom de pele (RNF24). */
const COR_MANEQUIM = '#A3988A';

function CenaCorte({
  proporcoes,
  corteId,
  escalaTopo,
  escalaLateral,
  rotacao,
}: {
  proporcoes: ProporcoesCabeca;
  corteId: string;
  escalaTopo: number;
  escalaLateral: number;
  rotacao: React.MutableRefObject<{ y: number; x: number }>;
}) {
  const grupo = useRef<THREE.Group>(null);
  const corte = CORTES_3D[corteId] ?? CORTE_3D_PADRAO;

  const geoCabeca = useMemo(() => construirCabeca(proporcoes), [proporcoes]);
  const geoCabelo = useMemo(
    () => construirCabelo(proporcoes, corte, escalaTopo, escalaLateral),
    [proporcoes, corte, escalaTopo, escalaLateral]
  );

  useFrame(() => {
    if (!grupo.current) return;
    grupo.current.rotation.y = rotacao.current.y;
    grupo.current.rotation.x = rotacao.current.x;
  });

  return (
    <>
      <ambientLight intensity={0.9} />
      <directionalLight position={[2, 3, 4]} intensity={1.4} />
      <directionalLight position={[-3, 1, -2]} intensity={0.5} />
      {/* Luz de recorte: separa o cabelo escuro do fundo escuro do palco. */}
      <directionalLight position={[0, 2.5, -4]} intensity={2.2} color="#D9C9A5" />
      <group ref={grupo}>
        <mesh geometry={geoCabeca}>
          <meshStandardMaterial color={COR_MANEQUIM} roughness={0.75} />
        </mesh>
        <mesh geometry={geoCabelo}>
          <meshStandardMaterial color={corte.cor} roughness={0.55} />
        </mesh>
      </group>
    </>
  );
}

export default function Preview() {
  const cores = useTheme();
  const { corteId } = useLocalSearchParams<{ corteId?: string }>();
  const idCorte = corteId ?? 'textured-crop';
  const nomeCorte = CATALOGO.find((c) => c.id === idCorte)?.nome ?? idCorte;

  const proporcoes = useMemo(() => proporcoesDeMedidas(medidasDoScan()), []);
  const medido = medidasDoScan() != null;

  const [escalaTopo, setEscalaTopo] = useState(1);
  const [escalaLateral, setEscalaLateral] = useState(1);
  const rotacao = useRef({ y: 0.4, x: 0.05 });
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
        <Canvas camera={{ position: [0, 0.08, 3.9], fov: 32 }}>
          <CenaCorte
            proporcoes={proporcoes}
            corteId={idCorte}
            escalaTopo={escalaTopo}
            escalaLateral={escalaLateral}
            rotacao={rotacao}
          />
        </Canvas>
        <Text style={[styles.dica, { color: cores.shellInkSecondary }]}>
          Arraste para girar · {medido ? 'cabeça nas proporções medidas do seu rosto' : 'proporções padrão (faça um scan para usar as suas)'}
        </Text>
      </View>

      <Text style={[styles.nome, { color: cores.text }]}>{nomeCorte.toUpperCase()}</Text>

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
  aviso: { fontSize: 10, letterSpacing: 0.8, textAlign: 'center' },
});
