import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { VisorCamera } from '@/components/visor-camera';
import type { VisorCameraHandle } from '@/components/visor-camera.types';
import { Display } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { fotosDoScan, iniciarScan, registrarFoto, type Pose } from '@/lib/scan';

// Sequência de poses do scan (RF04). Validação automática de pose/luz (RF05-06)
// entra com o MediaPipe na TASK-14; por ora a captura é manual.
const POSES: { id: Pose; rotulo: string; instrucao: string }[] = [
  { id: 'frontal', rotulo: 'FRONTAL', instrucao: 'Olhe direto para a câmera' },
  { id: 'meia-esq', rotulo: '45° ESQUERDA', instrucao: 'Vire levemente o rosto para a esquerda' },
  { id: 'meia-dir', rotulo: '45° DIREITA', instrucao: 'Vire levemente o rosto para a direita' },
  { id: 'perfil-esq', rotulo: 'PERFIL ESQUERDO', instrucao: 'Vire o rosto todo para a esquerda' },
  { id: 'perfil-dir', rotulo: 'PERFIL DIREITO', instrucao: 'Vire o rosto todo para a direita' },
];

export default function Captura() {
  const cores = useTheme();
  const visor = useRef<VisorCameraHandle>(null);
  const [atual, setAtual] = useState(0);
  const [fotos, setFotos] = useState<Partial<Record<Pose, string>>>({});
  const [capturando, setCapturando] = useState(false);

  useEffect(() => {
    void iniciarScan();
  }, []);

  const pose = POSES[atual];
  const ultima = atual === POSES.length - 1;

  async function capturar() {
    if (capturando) return;
    setCapturando(true);
    try {
      const uri = await visor.current?.capturar();
      if (!uri) return;
      await registrarFoto({ pose: pose.id, uri, capturadaEm: Date.now() });
      const persistida = fotosDoScan().find((f) => f.pose === pose.id)?.uri ?? uri;
      setFotos((f) => ({ ...f, [pose.id]: persistida }));
      if (ultima) {
        router.push('/analise');
      } else {
        setAtual(atual + 1);
      }
    } finally {
      setCapturando(false);
    }
  }

  function refazer(indice: number) {
    setAtual(indice);
  }

  return (
    <View style={styles.tela}>
      <View style={styles.progresso} accessibilityLabel={`Pose ${atual + 1} de ${POSES.length}`}>
        {POSES.map((p, i) => {
          const feita = Boolean(fotos[p.id]);
          return (
            <Pressable
              key={p.id}
              accessibilityRole="button"
              accessibilityLabel={feita ? `Refazer pose ${p.rotulo}` : `Pose ${p.rotulo}`}
              disabled={!feita}
              onPress={() => refazer(i)}
              style={[
                styles.marcador,
                { borderColor: cores.brass },
                (feita || i === atual) && { backgroundColor: cores.brass },
                i === atual && styles.marcadorAtual,
              ]}
            >
              {feita ? (
                <Image source={{ uri: fotos[p.id] }} style={styles.miniatura} />
              ) : null}
            </Pressable>
          );
        })}
      </View>

      <View style={[styles.visor, { borderColor: cores.frame }]}>
        <VisorCamera ref={visor} />
      </View>

      <View style={styles.legenda}>
        <Text style={[styles.rotulo, { color: cores.text }]}>{pose.rotulo}</Text>
        <Text style={[styles.instrucao, { color: cores.textSecondary }]}>{pose.instrucao}</Text>
      </View>

      <Pressable
        accessibilityRole="button"
        onPress={capturar}
        disabled={capturando}
        style={({ pressed }) => [
          styles.botao,
          { backgroundColor: pressed || capturando ? cores.brassPressed : cores.brass },
        ]}
      >
        <Text style={[styles.botaoTexto, { color: cores.brassInk }]}>
          {capturando ? 'Capturando…' : ultima ? 'Capturar e concluir' : 'Capturar'}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, padding: 24, gap: 16 },
  progresso: { flexDirection: 'row', gap: 10, justifyContent: 'center' },
  marcador: {
    width: 44,
    height: 44,
    borderRadius: 8,
    borderWidth: 1.5,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  marcadorAtual: { borderWidth: 3 },
  miniatura: { width: '100%', height: '100%' },
  visor: { flex: 1, borderRadius: 20, borderWidth: 1, overflow: 'hidden' },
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
