export type VisorCameraHandle = {
  /** Tira a foto e devolve a URI do arquivo no aparelho, ou null se não deu. */
  capturar: () => Promise<string | null>;
};

export type VisorCameraProps = {
  /** Instrução curta exibida quando a câmera não está disponível. */
  avisoIndisponivel?: string;
};
