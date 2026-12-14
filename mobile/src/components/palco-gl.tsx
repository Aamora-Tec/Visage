import { GLView, type ExpoWebGLRenderingContext } from 'expo-gl';
import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import * as THREE from 'three';

import { construirCabeca, type ProporcoesCabeca } from '@/lib/cabeca3d';
import { construirCabelo, CORTE_3D_PADRAO, CORTES_3D, type TipoFio3D } from '@/lib/cabelo3d';
import { emFila, entrarEtapa, estadoGL, sairEtapa, tentarDeNovo, type EstadoGL } from '@/lib/guarda-gl';
import { construirMascaraFacial } from '@/lib/mascara-facial';
import { perfilDoScan } from '@/lib/perfil';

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
  /** Tipo de fio que dá a textura do cabelo; sem ele, o do perfil do scan. */
  fio?: TipoFio3D;
  /** Cor de fundo do palco (casa com o tema). */
  corFundo: string;
};

const NOME_ETAPA: Record<string, string> = {
  renderizador: 'ao criar o renderizador 3D',
  'primeiro-quadro': 'ao desenhar o primeiro quadro',
  textura: 'ao enviar a sua foto para o 3D',
};

/**
 * Palco 3D próprio (TASK-35): GLView do expo-gl + WebGLRenderer do three,
 * imperativo, uma implementação só para web e aparelho.
 *
 * Guarda contra crash nativo (TASK-40): cada etapa arriscada é gravada no
 * disco antes de rodar (guarda-gl), a inicialização é serializada entre
 * palcos e a foto entra por último, numa etapa própria. Se o app morreu numa
 * etapa, na abertura seguinte o palco se protege: sem foto, ou pausado com
 * aviso — nunca fecha de novo no mesmo ponto.
 */
export function PalcoGL({
  config,
  rotacao,
  autoGirar = false,
  compacto = false,
  style,
}: {
  config: ConfigCena;
  rotacao?: RotacaoRef;
  autoGirar?: boolean;
  /** Miniatura: avisos curtos, sem botão. */
  compacto?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const [erro, setErro] = useState<string | null>(null);
  const [guarda, setGuarda] = useState<EstadoGL>(() => estadoGL());
  const [geracao, setGeracao] = useState(0);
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
    let ativo = true;
    let quadroId = 0;
    const descartaveis: { dispose: () => void }[] = [];
    limpar.current = () => {
      ativo = false;
      cancelAnimationFrame(quadroId);
      for (const d of descartaveis) d.dispose();
    };
    const semTextura = estadoGL().semTextura;

    const iniciar = async () => {
      // Etapa 1: renderizador.
      await entrarEtapa('renderizador');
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
      });
      renderer.setPixelRatio(1);
      renderer.setSize(largura, altura, false);
      descartaveis.push(renderer);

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
      // Cor por mecha (vertexColors) e os dois lados: por baixo da cortina também é cabelo.
      const matCabelo = new THREE.MeshStandardMaterial({ roughness: 0.6, vertexColors: true, side: THREE.DoubleSide });
      const matMascara = new THREE.MeshStandardMaterial({
        roughness: 0.85,
        side: THREE.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: -1,
      });
      const cabeca = new THREE.Mesh(new THREE.BufferGeometry(), matCabeca);
      const cabelo = new THREE.Mesh(new THREE.BufferGeometry(), matCabelo);
      const mascara = new THREE.Mesh(new THREE.BufferGeometry(), matMascara);
      mascara.visible = false;
      grupo.add(cabeca, cabelo, mascara);
      descartaveis.push(matCabeca, matCabelo, matMascara, {
        dispose: () => [cabeca, cabelo, mascara].forEach((m) => m.geometry.dispose()),
      });

      let texturaPendente: THREE.Texture | null = null;
      let texturaAplicada: THREE.Texture | null = null;

      function reconstruir() {
        const c = configRef.current;
        renderer.setClearColor(c.corFundo, 1);
        cabeca.geometry.dispose();
        // Miniaturas usam malha mais leve: geram várias de uma vez no aparelho.
        const detalhe = compacto ? 0.5 : 1;
        cabeca.geometry = construirCabeca(c.proporcoes, detalhe);
        cabelo.geometry.dispose();
        if (c.corteId) {
          const corte = CORTES_3D[c.corteId] ?? CORTE_3D_PADRAO;
          const fio = c.fio ?? perfilDoScan().tipoFio;
          cabelo.geometry = construirCabelo(c.proporcoes, corte, c.escalaTopo ?? 1, c.escalaLateral ?? 1, fio, detalhe);
          matCabelo.color.set(c.corDoCabelo ?? corte.cor);
          cabelo.visible = true;
        } else {
          cabelo.geometry = new THREE.BufferGeometry();
          cabelo.visible = false;
        }
        mascara.geometry.dispose();
        mascara.geometry = construirMascaraFacial(c.proporcoes);
        // A foto nunca entra direto: vai para a etapa própria, marcada no disco.
        const desejada = semTextura ? null : (c.texturaRosto ?? null);
        if (desejada !== texturaAplicada) texturaPendente = desejada;
        if (!desejada) {
          mascara.visible = false;
          texturaAplicada = null;
        }
      }

      // Etapa 2: primeiro quadro (geometria + shaders), sem a foto.
      await entrarEtapa('primeiro-quadro');
      reconstruir();
      sujo.current = false;
      renderer.render(cena, camera);
      gl.endFrameEXP?.();
      await sairEtapa();

      let aplicandoTextura = false;
      let ultimo = Date.now();
      const quadro = () => {
        if (!ativo) return;
        quadroId = requestAnimationFrame(quadro);
        try {
          if (sujo.current) {
            reconstruir();
            sujo.current = false;
          }
          // Etapa 3: a foto, isolada. Marca no disco ANTES de a GPU recebê-la.
          if (texturaPendente && !aplicandoTextura) {
            aplicandoTextura = true;
            const tex = texturaPendente;
            texturaPendente = null;
            void emFila(async () => {
              await entrarEtapa('textura');
              if (!ativo) return;
              matMascara.map = tex;
              matMascara.needsUpdate = true;
              mascara.visible = true;
              texturaAplicada = tex;
              renderer.render(cena, camera);
              gl.endFrameEXP?.();
              await sairEtapa();
            }).finally(() => {
              aplicandoTextura = false;
            });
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
    };

    // Um palco de cada vez nas etapas arriscadas: a migalha no disco é uma só.
    emFila(iniciar).catch(async (e) => {
      await sairEtapa();
      setErro(String((e as Error)?.message ?? e));
    });
  }

  async function reativar() {
    setGuarda(await tentarDeNovo());
    setErro(null);
    setGeracao((g) => g + 1);
  }

  if (guarda.pausado) {
    const onde = guarda.ultimaFalha ? NOME_ETAPA[guarda.ultimaFalha] : 'no 3D';
    if (compacto) {
      return (
        <View style={[StyleSheet.absoluteFill, styles.avisoCaixa]}>
          <Text style={styles.avisoCompacto}>3D pausado neste aparelho</Text>
        </View>
      );
    }
    return (
      <View style={[StyleSheet.absoluteFill, styles.avisoCaixa]}>
        <Text style={styles.avisoTitulo}>3D PAUSADO NESTE APARELHO</Text>
        <Text selectable style={styles.avisoTexto}>
          Na última vez o app fechou {onde}. Para não fechar de novo, o 3D ficou pausado — o resto do
          app funciona normalmente.
        </Text>
        <Pressable accessibilityRole="button" onPress={reativar} style={styles.avisoBotao}>
          <Text style={styles.avisoBotaoTexto}>Tentar o 3D de novo</Text>
        </Pressable>
      </View>
    );
  }

  if (erro) {
    return (
      <View style={[StyleSheet.absoluteFill, styles.avisoCaixa]}>
        <Text selectable style={styles.erro}>
          O 3D falhou neste aparelho:{'\n\n'}
          {erro}
        </Text>
      </View>
    );
  }

  return (
    <GLView key={geracao} style={style ?? StyleSheet.absoluteFill} onContextCreate={aoCriarContexto} />
  );
}

const styles = StyleSheet.create({
  avisoCaixa: { padding: 16, justifyContent: 'center', gap: 10 },
  avisoTitulo: { fontSize: 13, fontWeight: '700', letterSpacing: 1, color: '#ECE4D2' },
  avisoTexto: { fontSize: 13, lineHeight: 19, color: '#A3B2A0' },
  avisoCompacto: { fontSize: 12, color: '#8FA694', textAlign: 'center' },
  avisoBotao: {
    alignSelf: 'flex-start',
    minHeight: 44,
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: '#A97E2F',
    justifyContent: 'center',
  },
  avisoBotaoTexto: { fontSize: 14, fontWeight: '600', color: '#221804' },
  erro: { fontSize: 11, lineHeight: 16, color: '#D9B268', fontFamily: 'monospace' },
});
