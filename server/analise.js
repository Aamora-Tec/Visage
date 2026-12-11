// Partes puras do visage-api: validação do pedido, prompt, schema da resposta,
// normalização e limite de uso. Sem rede e sem SDK, para os testes rodarem soltos.

const FORMATOS = ["oval", "redondo", "quadrado", "retangular", "coracao", "diamante", "triangular"];
const FIOS = ["liso", "ondulado", "cacheado", "crespo"];
const DENSIDADES = ["baixa", "media", "alta"];
const LINHAS = ["cheia", "entradas-leves", "entradas-marcadas"];
const COMPRIMENTOS = ["raspado", "curto", "medio", "longo"];

const POSES = ["frontal", "perfil-esq", "perfil-dir", "meia-esq", "meia-dir"];
const MAX_FOTOS = 3;
// A foto chega já reduzida pelo app (lado maior 1024 px, ~150 KB). 3 MB por foto sobra.
const MAX_BYTES_FOTO = 3 * 1024 * 1024;

function campo(valores) {
  return {
    type: "object",
    properties: {
      valor: { type: "string", enum: valores },
      // 0 a 100; o schema estruturado não aceita minimum/maximum, então o servidor limita.
      confianca: { type: "integer" },
    },
    required: ["valor", "confianca"],
    additionalProperties: false,
  };
}

const SCHEMA = {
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

const SISTEMA = `Você é visagista. Recebe fotos de UMA pessoa (frontal e, às vezes, perfis) tiradas no celular para um app que sugere cortes de cabelo, e classifica o rosto e o cabelo dela. A pessoa pediu essa análise e consentiu com o envio das fotos.

Classifique:
- formato do rosto pela proporção entre testa, maçãs e maxilar e pela relação altura/largura: oval (mais longo que largo, maxilar suave), redondo (largura e altura parecidas, contorno curvo), quadrado (testa e maxilar largos, ângulo marcado), retangular (longo com laterais retas), coracao (testa larga, queixo fino), diamante (maçãs mais largas, testa e queixo estreitos), triangular (maxilar mais largo que a testa).
- tipoFio: liso, ondulado (S aberto), cacheado (cachos definidos) ou crespo (espiral fechada, zigue-zague).
- densidade: quanto couro cabeludo aparece através do cabelo (baixa, media, alta).
- linha do cabelo: cheia, entradas-leves ou entradas-marcadas (recuo nas têmporas).
- comprimentoAtual: raspado, curto, medio ou longo.

Para cada item dê a confiança de 0 a 100: baixa quando a foto não mostra bem aquele ponto (boné, cabelo preso, cabelo cobrindo a testa, luz ruim). Cabeça raspada: tipoFio e densidade com confiança baixa.
fotoUtil = false só quando não há rosto humano visível ou a foto é inutilizável; nesse caso preencha os campos com o melhor palpite, confiança 0, e explique em motivo. Com foto útil, motivo é uma frase curta em português sobre o que mais pesou na classificação.`;

/** Valida o corpo do POST /v1/analise. Devolve { fotos } ou { erro }. */
function validarPedido(corpo) {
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
    const bytes = Math.floor((f.jpeg.length * 3) / 4);
    if (bytes > MAX_BYTES_FOTO) return { erro: `foto ${f.pose} grande demais` };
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

/** Conteúdo da mensagem do usuário: cada imagem precedida do rótulo da pose. */
function montarConteudo(fotos) {
  const conteudo = [];
  for (const f of fotos) {
    conteudo.push({ type: "text", text: ROTULO_POSE[f.pose] + ":" });
    conteudo.push({ type: "image", source: { type: "base64", media_type: "image/jpeg", data: f.jpeg } });
  }
  conteudo.push({ type: "text", text: "Classifique o rosto e o cabelo desta pessoa." });
  return conteudo;
}

function limitar(n) {
  const v = Math.round(Number(n));
  if (!Number.isFinite(v)) return 0;
  return Math.max(0, Math.min(100, v));
}

/** Confere o JSON do modelo contra as listas e limita as confianças. Lança se vier fora do contrato. */
function normalizarResultado(bruto) {
  const listas = { formato: FORMATOS, tipoFio: FIOS, densidade: DENSIDADES, linha: LINHAS, comprimentoAtual: COMPRIMENTOS };
  const saida = { fotoUtil: bruto?.fotoUtil === true, motivo: String(bruto?.motivo ?? "").slice(0, 300) };
  for (const [chave, valores] of Object.entries(listas)) {
    const item = bruto?.[chave];
    if (!item || !valores.includes(item.valor)) throw new Error(`resposta fora do contrato em ${chave}`);
    saida[chave] = { valor: item.valor, confianca: saida.fotoUtil ? limitar(item.confianca) : 0 };
  }
  return saida;
}

/**
 * Limite de uso em memória: por IP numa janela deslizante e um teto diário global
 * (protege a conta da Anthropic se a chave do app vazar do APK).
 */
function criarLimite({ porIpPorHora, porDia, agora = () => Date.now() }) {
  const porIp = new Map();
  let dia = "";
  let usadosHoje = 0;
  return function permitir(ip) {
    const t = agora();
    const hoje = new Date(t).toISOString().slice(0, 10);
    if (hoje !== dia) {
      dia = hoje;
      usadosHoje = 0;
      porIp.clear();
    }
    if (usadosHoje >= porDia) return { ok: false, motivo: "limite diário do serviço atingido" };
    const janela = (porIp.get(ip) ?? []).filter((x) => t - x < 3600_000);
    if (janela.length >= porIpPorHora) return { ok: false, motivo: "muitas análises seguidas; tente em alguns minutos" };
    janela.push(t);
    porIp.set(ip, janela);
    usadosHoje++;
    return { ok: true };
  };
}

module.exports = {
  SCHEMA,
  SISTEMA,
  FORMATOS,
  FIOS,
  DENSIDADES,
  LINHAS,
  COMPRIMENTOS,
  validarPedido,
  montarConteudo,
  normalizarResultado,
  criarLimite,
};
