// Partes puras do Worker de análise: validação do pedido, prompt, schema da
// resposta, leitura do JSON do modelo e normalização. Sem rede, para os testes.

export const FORMATOS = ["oval", "redondo", "quadrado", "retangular", "coracao", "diamante", "triangular"];
export const FIOS = ["liso", "ondulado", "cacheado", "crespo"];
export const DENSIDADES = ["baixa", "media", "alta"];
export const LINHAS = ["cheia", "entradas-leves", "entradas-marcadas"];
export const COMPRIMENTOS = ["raspado", "curto", "medio", "longo"];

const POSES = ["frontal", "perfil-esq", "perfil-dir", "meia-esq", "meia-dir"];
export const MAX_FOTOS = 3;
// A foto chega já reduzida pelo app (lado maior 1024 px, ~150 KB). 3 MB por foto sobra.
const MAX_BYTES_FOTO = 3 * 1024 * 1024;

function campo(valores) {
  return {
    type: "object",
    properties: { valor: { type: "string", enum: valores }, confianca: { type: "integer" } },
    required: ["valor", "confianca"],
    additionalProperties: false,
  };
}

export const SCHEMA = {
  type: "object",
  properties: {
    fotoUtil: { type: "boolean" },
    motivo: { type: "string" },
    formato: campo(FORMATOS),
    tipoFio: campo(FIOS),
    densidade: campo(DENSIDADES),
    linha: campo(LINHAS),
    comprimentoAtual: campo(COMPRIMENTOS),
  },
  required: ["fotoUtil", "motivo", "formato", "tipoFio", "densidade", "linha", "comprimentoAtual"],
  additionalProperties: false,
};

export const SISTEMA = `Você é visagista. Recebe fotos de UMA pessoa (frontal e, às vezes, perfis) tiradas no celular para um app que sugere cortes de cabelo, e classifica o rosto e o cabelo dela. A pessoa pediu essa análise e consentiu com o envio das fotos.

Classifique:
- formato do rosto pela proporção entre testa, maçãs e maxilar e pela relação altura/largura: oval (mais longo que largo, maxilar suave), redondo (largura e altura parecidas, contorno curvo), quadrado (testa e maxilar largos, ângulo marcado), retangular (longo com laterais retas), coracao (testa larga, queixo fino), diamante (maçãs mais largas, testa e queixo estreitos), triangular (maxilar mais largo que a testa).
- tipoFio: liso, ondulado (S aberto), cacheado (cachos definidos) ou crespo (espiral fechada, zigue-zague).
- densidade: quanto couro cabeludo aparece através do cabelo (baixa, media, alta).
- linha: cheia, entradas-leves ou entradas-marcadas (recuo nas têmporas).
- comprimentoAtual: raspado, curto, medio ou longo.

Para cada item dê a confiança de 0 a 100: baixa quando a foto não mostra bem aquele ponto (boné, cabelo preso, cabelo cobrindo a testa, luz ruim). Cabeça raspada: tipoFio e densidade com confiança baixa.
fotoUtil = false só quando não há rosto humano visível ou a foto é inutilizável; nesse caso explique em motivo. Com foto útil, motivo é uma frase curta em português sobre o que mais pesou.

Responda SOMENTE com um objeto JSON neste formato, sem texto antes ou depois:
{"fotoUtil":true,"motivo":"...","formato":{"valor":"oval","confianca":70},"tipoFio":{"valor":"liso","confianca":80},"densidade":{"valor":"media","confianca":60},"linha":{"valor":"cheia","confianca":75},"comprimentoAtual":{"valor":"curto","confianca":85}}`;

/** Valida o corpo do POST /v1/analise. Devolve { fotos } ou { erro }. */
export function validarPedido(corpo) {
  if (!corpo || typeof corpo !== "object") return { erro: "corpo JSON ausente" };
  const fotos = corpo.fotos;
  if (!Array.isArray(fotos) || fotos.length === 0) return { erro: "envie ao menos a foto frontal em fotos[]" };
  if (fotos.length > MAX_FOTOS) return { erro: `no máximo ${MAX_FOTOS} fotos` };
  const vistas = new Set();
  const limpas = [];
  for (const f of fotos) {
    if (!f || typeof f !== "object") return { erro: "foto inválida" };
    if (!POSES.includes(f.pose)) return { erro: `pose desconhecida: ${String(f.pose).slice(0, 20)}` };
    if (vistas.has(f.pose)) return { erro: `pose repetida: ${f.pose}` };
    vistas.add(f.pose);
    if (typeof f.jpeg !== "string" || !/^[A-Za-z0-9+/]+={0,2}$/.test(f.jpeg)) {
      return { erro: `foto ${f.pose}: jpeg precisa ser base64` };
    }
    if (Math.floor((f.jpeg.length * 3) / 4) > MAX_BYTES_FOTO) return { erro: `foto ${f.pose} grande demais` };
    // Assinatura do JPEG (FF D8 FF) em base64 começa com "/9j/".
    if (!f.jpeg.startsWith("/9j/")) return { erro: `foto ${f.pose} não é JPEG` };
    limpas.push({ pose: f.pose, jpeg: f.jpeg });
  }
  if (!vistas.has("frontal")) return { erro: "falta a foto frontal" };
  // Frontal primeiro: é a que mais pesa no formato do rosto.
  limpas.sort((a, b) => (a.pose === "frontal" ? -1 : b.pose === "frontal" ? 1 : 0));
  return { fotos: limpas };
}

const ROTULO_POSE = {
  frontal: "Foto frontal",
  "perfil-esq": "Perfil esquerdo",
  "perfil-dir": "Perfil direito",
  "meia-esq": "Três quartos, esquerda",
  "meia-dir": "Três quartos, direita",
};

/** Mensagens no formato de chat com imagem (data URI), aceito pelos modelos de visão da Cloudflare. */
export function montarMensagens(fotos) {
  const conteudo = [];
  for (const f of fotos) {
    conteudo.push({ type: "text", text: ROTULO_POSE[f.pose] + ":" });
    conteudo.push({ type: "image_url", image_url: { url: `data:image/jpeg;base64,${f.jpeg}` } });
  }
  conteudo.push({ type: "text", text: "Classifique o rosto e o cabelo desta pessoa. Responda só com o JSON." });
  return [
    { role: "system", content: SISTEMA },
    { role: "user", content: conteudo },
  ];
}

/** O modelo devolve objeto (modo JSON) ou texto; no texto, pega o primeiro objeto {...}. */
export function lerJson(resposta) {
  if (resposta && typeof resposta === "object") return resposta;
  const texto = String(resposta ?? "");
  const inicio = texto.indexOf("{");
  const fim = texto.lastIndexOf("}");
  if (inicio < 0 || fim <= inicio) throw new SyntaxError("resposta sem JSON");
  return JSON.parse(texto.slice(inicio, fim + 1));
}

function limitar(n) {
  const v = Math.round(Number(n));
  if (!Number.isFinite(v)) return 0;
  return Math.max(0, Math.min(100, v));
}

/** Confere o JSON do modelo contra as listas e limita as confianças. Lança se vier fora do contrato. */
export function normalizarResultado(bruto) {
  const listas = { formato: FORMATOS, tipoFio: FIOS, densidade: DENSIDADES, linha: LINHAS, comprimentoAtual: COMPRIMENTOS };
  const saida = { fotoUtil: bruto?.fotoUtil === true, motivo: String(bruto?.motivo ?? "").slice(0, 300) };
  for (const [chave, valores] of Object.entries(listas)) {
    const item = bruto?.[chave];
    // Modelos pequenos às vezes devolvem só o valor, sem o objeto; aceita com confiança média.
    const valor = typeof item === "string" ? item : item?.valor;
    const normal = String(valor ?? "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, "-");
    if (!valores.includes(normal)) throw new Error(`resposta fora do contrato em ${chave}`);
    const confianca = typeof item === "object" ? item.confianca : 50;
    saida[chave] = { valor: normal, confianca: saida.fotoUtil ? limitar(confianca) : 0 };
  }
  return saida;
}

export function chaveConfere(recebida, esperada) {
  if (!esperada || typeof recebida !== "string" || recebida.length !== esperada.length) return false;
  let dif = 0;
  for (let i = 0; i < esperada.length; i++) dif |= recebida.charCodeAt(i) ^ esperada.charCodeAt(i);
  return dif === 0;
}
