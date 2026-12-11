import { GLView, type ExpoWebGLRenderingContext } from 'expo-gl';
import { useEffect, useRef, useState } from 'react';
import { Platform, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import * as THREE from 'three';

import { construirCabeca, type ProporcoesCabeca } from '@/lib/cabeca3d';
import { construirCabelo, CORTE_3D_PADRAO, CORTES_3D } from '@/lib/cabelo3d';
import { construirMascaraFacial } from '@/lib/mascara-facial';

/** Material neutro de estúdio (manequim), sem supor tom de pele (RNF24). */
export const COR_MANEQUIM = '#A3988A';

export type RotacaoRef = React.MutableRefObject<{ y: number; x: number }>;

export type ConfigCena = {
  proporcoes: ProporcoesCabeca;
  /** Sem corte: só o modelo (tela de confirmação). */
  corteId?: string;
  escalaTopo?: number;
  escalaLateral?: number;
  /** Sobrepõe a cor padrão do corte (RF25). */
  corDoCabelo?: string;
  /** Foto frontal projetada no rosto (TASK-31); null = manequim. */
  texturaRosto?: THREE.Texture | null;
  /** Cor de fundo do palco (casa com o tema). */
  corFundo: string;
};

/**
 * Palco 3D próprio (TASK-35): GLView do expo-gl + WebGLRenderer do three,
 * imperativo, uma implementação só para web e aparelho. Substitui o
 * react-three-fiber, cujos polyfills nativos quebram no Hermes do SDK 58
 * ("undefined is not a function" no require). Qualquer falha do GL vira
 * mensagem legível — nunca fecha o app.
 */
export function PalcoGL({
  config,
  rotacao,
  autoGirar = false,
  style,
}: {
  config: ConfigCena;
  rotacao?: RotacaoRef;
  autoGirar?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const [erro, setErro] = useState<string | null>(null);
  const configRef = useRef(config);
  const sujo = useRef(true);
  const limpar = useRef<(() => void) | null>(null);

  // Sempre a config mais nova para o laço de quadros; reconstrução só quando um campo muda.
  useEffect(() => {
    configRef.current = config;
  });
  useEffect(() => {
    sujo.current = true;
  }, [
    config.proporcoes,
    config.corteId,
    config.escalaTopo,
    config.escalaLateral,
    config.corDoCabelo,
    config.texturaRosto,
    config.corFundo,
  ]);

  useEffect(() => () => limpar.current?.(), []);

  function aoCriarContexto(gl: ExpoWebGLRenderingContext) {
    try {
      const largura = gl.drawingBufferWidth;
      const altura = gl.drawingBufferHeight;

      // No aparelho não há DOM: o three recebe um canvas mínimo e o contexto do expo-gl.
      const canvas =
        Platform.OS === 'web'
          ? (gl as unknown as { canvas: HTMLCanvasElement }).canvas
          : ({
              width: largura,
              height: altura,
              clientWidth: largura,
              clientHeight: altura,
              style: {},
              addEventListener: () => {},
              removeEventListener: () => {},
              getContext: () => gl,
            } as unknown as HTMLCanvasElement);

      const renderer = new THREE.WebGLRenderer({
        canvas,
        context: gl as unknown as WebGL2RenderingContext,
        antialias: true,
      });
      renderer.setPixelRatio(1);
      renderer.setSize(largura, altura, false);

      const cena = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(32, largura / altura, 0.1, 100);
      camera.position.set(0, 0.08, 3.9);

      cena.add(new THREE.AmbientLight(0xffffff, 0.9));
      const chave = new THREE.DirectionalLight(0xffffff, 1.4);
      chave.position.set(2, 3, 4);
      const preenchimento = new THREE.DirectionalLight(0xffffff, 0.5);
      preenchimento.position.set(-3, 1, -2);
      // Luz de recorte: separa o cabelo escuro do fundo escuro do palco.
      const recorte = new THREE.DirectionalLight(0xd9c9a5, 2.2);
      recorte.position.set(0, 2.5, -4);
      cena.add(chave, preenchimento, recorte);

      const grupo = new THREE.Group();
      grupo.rotation.set(0.05, 0.4, 0);
      cena.add(grupo);

      const matCabeca = new THREE.MeshStandardMaterial({ color: COR_MANEQUIM, roughness: 0.75 });
      const matCabelo = new THREE.MeshStandardMaterial({ roughness: 0.55 });
      const matMascara = new THREE.MeshStandardMaterial({
        roughness: 0.85,
        side: THREE.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: -1,
      });
      const cabeca = new THREE.Mesh(new THREE.BufferGeometry(), matCabeca);
      const cabelo = new THREE.Mesh(new THREE.BufferGeometry(), matCabelo);
      const mascara = new THREE.Mesh(new THREE.BufferGeometry(), matMascara);
      grupo.add(cabeca, cabelo, mascara);

      function reconstruir() {
        const c = configRef.current;
        renderer.setClearColor(c.corFundo, 1);

        cabeca.geometry.dispose();
        cabeca.geometry = construirCabeca(c.proporcoes);

        cabelo.geometry.dispose();
        if (c.corteId) {
          const corte = CORTES_3D[c.corteId] ?? CORTE_3D_PADRAO;
          cabelo.geometry = construirCabelo(c.proporcoes, corte, c.escalaTopo ?? 1, c.escalaLateral ?? 1);
          matCabelo.color.set(c.corDoCabelo ?? corte.cor);
          cabelo.visible = true;
        } else {
          cabelo.geometry = new THREE.BufferGeometry();
          cabelo.visible = false;
        }

        mascara.geometry.dispose();
        if (c.texturaRosto) {
          mascara.geometry = construirMascaraFacial(c.proporcoes);
          if (matMascara.map !== c.texturaRosto) {
            matMascara.map = c.texturaRosto;
            matMascara.needsUpdate = true;
          }
          mascara.visible = true;
        } else {
          mascara.geometry = new THREE.BufferGeometry();
          mascara.visible = false;
        }
      }

      let ultimo = Date.now();
      let quadroId = 0;
      let ativo = true;
      const quadro = () => {
        if (!ativo) return;
        quadroId = requestAnimationFrame(quadro);
        try {
          if (sujo.current) {
            reconstruir();
            sujo.current = false;
          }
          const agora = Date.now();
          const dt = Math.min(0.1, (agora - ultimo) / 1000);
          ultimo = agora;
          if (rotacao) {
            grupo.rotation.y = rotacao.current.y;
            grupo.rotation.x = rotacao.current.x;
          } else if (autoGirar) {
            grupo.rotation.y += dt * 0.6;
          }
          renderer.render(cena, camera);
          gl.endFrameEXP?.();
        } catch (e) {
          ativo = false;
          setErro(String((e as Error)?.message ?? e));
        }
      };
      quadro();

      limpar.current = () => {
        ativo = false;
        cancelAnimationFrame(quadroId);
        for (const m of [cabeca, cabelo, mascara]) m.geometry.dispose();
        matCabeca.dispose();
        matCabelo.dispose();
        matMascara.dispose();
        renderer.dispose();
      };
    } catch (e) {
      setErro(String((e as Error)?.message ?? e));
    }
  }

  if (erro) {
    return (
      <View style={[StyleSheet.absoluteFill, styles.erroCaixa]}>
        <Text selectable style={styles.erro}>
          O 3D falhou neste aparelho:{'\n\n'}
          {erro}
        </Text>
      </View>
    );
  }

  return <GLView style={style ?? StyleSheet.absoluteFill} onContextCreate={aoCriarContexto} />;
}

const styles = StyleSheet.create({
  erroCaixa: { padding: 16, justifyContent: 'center' },
  erro: { fontSize: 11, lineHeight: 16, color: '#D9B268', fontFamily: 'monospace' },
});
