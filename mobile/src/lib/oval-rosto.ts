// Achar o contorno do oval do rosto no resultado do ML Kit (TASK-44). Puro.
// No Android o tipo vem como o número da constante (FaceContour.FACE = 1, em
// texto); no iOS, como 'faceOval'. Na dúvida, o contorno com mais pontos (o
// oval tem 36, o maior de todos).

export type ContornoBruto = { type?: string | number | null; points?: { x: number; y: number }[] | null };

export function ovalDoRosto(rosto: { contours?: ContornoBruto[] | null }): { x: number; y: number }[] | null {
  const contornos = (rosto.contours ?? []).filter((c) => c.points && c.points.length > 0);
  const porTipo = contornos.find((c) => c.type === 'faceOval' || String(c.type) === '1');
  const escolhido =
    porTipo ?? [...contornos].sort((a, b) => (b.points?.length ?? 0) - (a.points?.length ?? 0))[0];
  return escolhido?.points ?? null;
}
