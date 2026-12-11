import { useMemo, useRef } from 'react';
import type * as THREE from 'three';
import { DoubleSide } from 'three';

import { useFrame } from '@/components/fiber';
import { construirCabeca, type ProporcoesCabeca } from '@/lib/cabeca3d';
import { construirCabelo, CORTE_3D_PADRAO, CORTES_3D } from '@/lib/cabelo3d';
import { construirMascaraFacial } from '@/lib/mascara-facial';

/** Material neutro de estúdio (manequim), sem supor tom de pele (RNF24). */
export const COR_MANEQUIM = '#A3988A';

export type RotacaoRef = React.MutableRefObject<{ y: number; x: number }>;

/**
 * Cena compartilhada: cabeça nas proporções medidas + corte paramétrico.
 * Sem corteId renderiza só o modelo (tela de confirmação). Com `rotacao`
 * segue o gesto; com `autoGirar` roda sozinha (miniaturas das placas).
 */
export function CenaCorte({
  proporcoes,
  corteId,
  escalaTopo = 1,
  escalaLateral = 1,
  rotacao,
  autoGirar = false,
  corDoCabelo,
  texturaRosto,
}: {
  proporcoes: ProporcoesCabeca;
  corteId?: string;
  escalaTopo?: number;
  escalaLateral?: number;
  rotacao?: RotacaoRef;
  autoGirar?: boolean;
  /** Sobrepõe a cor padrão do corte (RF25). */
  corDoCabelo?: string;
  /** Foto frontal projetada na região do rosto (TASK-31); null/undefined = manequim. */
  texturaRosto?: THREE.Texture | null;
}) {
  const grupo = useRef<THREE.Group>(null);
  const corte = corteId ? (CORTES_3D[corteId] ?? CORTE_3D_PADRAO) : null;

  const geoCabeca = useMemo(() => construirCabeca(proporcoes), [proporcoes]);
  const geoMascara = useMemo(
    () => (texturaRosto ? construirMascaraFacial(proporcoes) : null),
    [proporcoes, texturaRosto]
  );
  const geoCabelo = useMemo(
    () => (corte ? construirCabelo(proporcoes, corte, escalaTopo, escalaLateral) : null),
    [proporcoes, corte, escalaTopo, escalaLateral]
  );

  useFrame((_estado, delta) => {
    if (!grupo.current) return;
    if (rotacao) {
      grupo.current.rotation.y = rotacao.current.y;
      grupo.current.rotation.x = rotacao.current.x;
    } else if (autoGirar) {
      grupo.current.rotation.y += delta * 0.6;
    }
  });

  return (
    <>
      <ambientLight intensity={0.9} />
      <directionalLight position={[2, 3, 4]} intensity={1.4} />
      <directionalLight position={[-3, 1, -2]} intensity={0.5} />
      {/* Luz de recorte: separa o cabelo escuro do fundo escuro do palco. */}
      <directionalLight position={[0, 2.5, -4]} intensity={2.2} color="#D9C9A5" />
      <group ref={grupo} rotation={autoGirar ? [0.05, 0.4, 0] : undefined}>
        <mesh geometry={geoCabeca}>
          <meshStandardMaterial color={COR_MANEQUIM} roughness={0.75} />
        </mesh>
        {geoMascara && texturaRosto ? (
          <mesh geometry={geoMascara}>
            <meshStandardMaterial
              map={texturaRosto}
              roughness={0.85}
              side={DoubleSide}
              polygonOffset
              polygonOffsetFactor={-1}
            />
          </mesh>
        ) : null}
        {geoCabelo && corte ? (
          <mesh geometry={geoCabelo}>
            <meshStandardMaterial color={corDoCabelo ?? corte.cor} roughness={0.55} />
          </mesh>
        ) : null}
      </group>
    </>
  );
}
