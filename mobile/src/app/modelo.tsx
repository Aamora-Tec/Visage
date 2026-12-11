import { router } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { PanResponder, Pressable, StyleSheet, Text, View } from 'react-native';
import type * as THREE from 'three';

import { CenaCorte, type RotacaoRef } from '@/components/cena-corte';
import { Canvas } from '@/components/fiber';
import { Palco3DSeguro } from '@/components/palco-3d';
import { Display } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { proporcoesDeMedidas } from '@/lib/cabeca3d';
import { medidasDoScan } from '@/lib/perfil';
import { fotosDoScan } from '@/lib/scan';
import { carregarTextura } from '@/lib/textura';

/**
 * Confirmação do modelo (fluxo do MVP): depois do scan e da análise, o app
 * monta a cabeça 3D nas medidas da pessoa e ela confirma antes dos cortes.
 */
export default function Modelo() {
  const cores = useTheme();
  const medidas = medidasDoScan();
  const proporcoes = useMemo(() => proporcoesDeMedidas(medidas), [medidas]);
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

  return (
    <View style={styles.tela}>
      <View
        {...responder.panHandlers}
        style={[styles.palco, { backgroundColor: cores.mirror, borderColor: cores.frame }]}
      >
        <Palco3DSeguro>
          <Canvas camera={{ position: [0, 0.08, 3.9], fov: 32 }}>
            <CenaCorte proporcoes={proporcoes} rotacao={rotacao} texturaRosto={texturaRosto} />
          </Canvas>
        </Palco3DSeguro>
        <Text style={[styles.dica, { color: cores.shellInkSecondary }]}>
          Arraste para girar o seu modelo
        </Text>
      </View>

      <Text style={[styles.titulo, { color: cores.text }]}>SEU MODELO 3D</Text>
      <Text style={[styles.texto, { color: cores.textSecondary }]}>
        {medidas
          ? texturaRosto
            ? 'Suas proporções medidas e a sua foto frontal projetada no modelo. É uma base estilizada — os cortes vestem este modelo.'
            : 'Montado com as proporções medidas na sua foto frontal: comprimento do rosto, testa, maçãs e mandíbula. É uma base estilizada — os cortes vestem este modelo.'
          : 'Sem medidas desta sessão, o modelo usa proporções padrão. Refaça o scan para ver o seu.'}
      </Text>

      <View style={styles.respiro} />

      <Pressable
        accessibilityRole="button"
        onPress={() => router.push('/recomendacoes')}
        style={({ pressed }) => [
          styles.botao,
          { backgroundColor: pressed ? cores.brassPressed : cores.brass },
        ]}
      >
        <Text style={[styles.botaoTexto, { color: cores.brassInk }]}>
          Confirmar modelo e ver cortes
        </Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        onPress={() => router.replace('/captura')}
        style={styles.botaoQuieto}
      >
        <Text style={[styles.botaoQuietoTexto, { color: cores.textSecondary }]}>
          Não parece comigo — refazer o scan
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, padding: 24, gap: 14 },
  palco: { flex: 1, borderRadius: 20, borderWidth: 1, overflow: 'hidden' },
  dica: { position: 'absolute', bottom: 10, alignSelf: 'center', fontSize: 11 },
  titulo: { fontFamily: Display.family, fontSize: 21, letterSpacing: 1.6, textAlign: 'center' },
  texto: { fontSize: 13, lineHeight: 19, textAlign: 'center' },
  respiro: { minHeight: 2 },
  botao: { minHeight: 52, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  botaoTexto: { fontSize: 17, fontFamily: Display.familySemi },
  botaoQuieto: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  botaoQuietoTexto: { fontSize: 13 },
});
