// visage-api — análise das fotos do scan por IA (TASK-45).
//
//   GET  /health      -> 200 {"ok":true}
//   POST /v1/analise  -> {"fotos":[{"pose":"frontal","jpeg":"<base64>"}, ...]}
//                        200 {formato, tipoFio, densidade, linha, comprimentoAtual, fotoUtil, motivo, modelo}
//
// As fotos ficam só na memória do pedido: nada é gravado em disco nem logado.
//
// Env: ANTHROPIC_API_KEY, VISAGE_APP_KEY (chave que o APK manda em x-visage-chave),
//      MODELO_IA (claude-haiku-5-5), PORT (8080), LIMITE_POR_IP_HORA (20), LIMITE_POR_DIA (500)

const http = require("node:http");
const crypto = require("node:crypto");
const Anthropic = require("@anthropic-ai/sdk");

const { SCHEMA, SISTEMA, validarPedido, montarConteudo, normalizarResultado, criarLimite } = require("./analise.js");

const PORT = Number(process.env.PORT || 8080);
const CHAVE_APP = process.env.VISAGE_APP_KEY || "";
// Haiku por custo (menos de R$ 0,01 por scan). Para mais precisão, MODELO_IA=claude-opus-5-5
// no docker-compose, sem mexer no código.
const MODELO = process.env.MODELO_IA || "claude-haiku-5-5";
// O Haiku não tem reserva automática quando recusa; Opus e Sonnet têm.
const COM_RESERVA = !MODELO.startsWith("claude-haiku");
const MAX_CORPO = 10 * 1024 * 1024;

const permitir = criarLimite({
  porIpPorHora: Number(process.env.LIMITE_POR_IP_HORA || 20),
  porDia: Number(process.env.LIMITE_POR_DIA || 500),
});

// Lê ANTHROPIC_API_KEY do ambiente. Uma retentativa só: o app espera na tela.
const claude = new Anthropic({ timeout: 90_000, maxRetries: 1 });

function responder(res, status, corpo) {
  const json = JSON.stringify(corpo);
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  res.end(json);
}

function chaveConfere(recebida) {
  if (!CHAVE_APP || typeof recebida !== "string") return false;
  const a = Buffer.from(recebida);
  const b = Buffer.from(CHAVE_APP);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function lerCorpo(req) {
  return new Promise((resolve, reject) => {
    let tamanho = 0;
    const partes = [];
    req.on("data", (p) => {
      tamanho += p.length;
      if (tamanho > MAX_CORPO) {
        reject(Object.assign(new Error("corpo grande demais"), { status: 413 }));
        req.destroy();
        return;
      }
      partes.push(p);
    });
    req.on("end", () => resolve(Buffer.concat(partes).toString("utf8")));
    req.on("error", reject);
  });
}

async function analisar(fotos) {
  const resposta = await claude.beta.messages.create({
    model: MODELO,
    max_tokens: 16000,
    // Se o classificador de segurança recusar, a API refaz no modelo de reserva recomendado.
    ...(COM_RESERVA ? { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" } : {}),
    system: SISTEMA,
    messages: [{ role: "user", content: montarConteudo(fotos) }],
    output_config: {
      effort: "medium",
      format: { type: "json_schema", schema: SCHEMA },
    },
  });

  if (resposta.stop_reason === "refusal") {
    throw Object.assign(new Error("a IA recusou analisar estas fotos"), { status: 422 });
  }
  if (resposta.stop_reason === "max_tokens") {
    throw Object.assign(new Error("resposta da IA cortada"), { status: 502 });
  }
  const texto = resposta.content.find((b) => b.type === "text");
  if (!texto) throw Object.assign(new Error("IA sem resposta de texto"), { status: 502 });
  const resultado = normalizarResultado(JSON.parse(texto.text));
  return { ...resultado, modelo: resposta.model, uso: { entrada: resposta.usage.input_tokens, saida: resposta.usage.output_tokens } };
}

function statusDoErro(err) {
  if (err instanceof Anthropic.RateLimitError) return [503, "IA ocupada, tente de novo em instantes"];
  if (err instanceof Anthropic.AuthenticationError) return [500, "serviço de IA mal configurado"];
  if (err instanceof Anthropic.BadRequestError) return [422, "a IA não aceitou as fotos"];
  if (err instanceof Anthropic.APIConnectionError) return [504, "IA não respondeu a tempo"];
  if (err instanceof Anthropic.APIError) return [502, "falha no serviço de IA"];
  if (err instanceof SyntaxError) return [502, "resposta da IA ilegível"];
  return [err.status || 500, err.status ? err.message : "erro interno"];
}

const servidor = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://local");
  try {
    if (req.method === "GET" && url.pathname === "/health") return responder(res, 200, { ok: true });

    if (req.method === "POST" && url.pathname === "/v1/analise") {
      if (!chaveConfere(req.headers["x-visage-chave"])) return responder(res, 401, { erro: "chave do app inválida" });
      // O Nginx do host põe o IP real (CF-Connecting-IP) em X-Forwarded-For.
      const ip = String(req.headers["x-forwarded-for"] || req.socket.remoteAddress || "?").split(",")[0].trim();
      const corpoTexto = await lerCorpo(req);
      let corpo;
      try {
        corpo = JSON.parse(corpoTexto);
      } catch {
        return responder(res, 400, { erro: "JSON inválido" });
      }
      const pedido = validarPedido(corpo);
      if (pedido.erro) return responder(res, 400, { erro: pedido.erro });
      const vez = permitir(ip);
      if (!vez.ok) return responder(res, 429, { erro: vez.motivo });

      const inicio = Date.now();
      const resultado = await analisar(pedido.fotos);
      // Log sem imagem e sem IP: só o que serve para custo e diagnóstico.
      console.log(
        JSON.stringify({ evento: "analise", fotos: pedido.fotos.length, ms: Date.now() - inicio, modelo: resultado.modelo, ...resultado.uso })
      );
      return responder(res, 200, resultado);
    }

    return responder(res, 404, { erro: "rota inexistente" });
  } catch (err) {
    const [status, mensagem] = statusDoErro(err);
    console.error(JSON.stringify({ evento: "erro", status, tipo: err?.constructor?.name, mensagem: String(err?.message ?? err).slice(0, 300) }));
    if (!res.headersSent) responder(res, status, { erro: mensagem });
  }
});

if (require.main === module) {
  if (!CHAVE_APP) console.warn("VISAGE_APP_KEY vazio: todo POST /v1/analise vai dar 401");
  servidor.listen(PORT, () => console.log(`visage-api na porta ${PORT}`));
}

module.exports = { servidor, chaveConfere };
