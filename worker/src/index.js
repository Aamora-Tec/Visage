// visage-ia — Cloudflare Worker que analisa as fotos do scan com a IA grátis
// da Cloudflare (Workers AI, cota diária gratuita). TASK-45.
//
//   GET  /health      -> 200 {"ok":true}
//   POST /v1/analise  -> {"fotos":[{"pose":"frontal","jpeg":"<base64>"}, ...]}
//                        200 {formato, tipoFio, densidade, linha, comprimentoAtual, fotoUtil, motivo, modelo}
//
// As fotos ficam só na memória do pedido: nada é gravado nem logado.
// Bindings: AI (Workers AI), LIMITE (rate limit por IP). Secret: VISAGE_APP_KEY.
// A conta fica no plano Free, sem cartão: passou da cota, a IA responde erro e
// o app cai na escolha manual. Não existe cobrança possível.

import { chaveConfere, lerJson, montarMensagens, normalizarResultado, SCHEMA, validarPedido } from "./analise.js";

// Escolhido no teste de 12/12/2026 (ver README): o que melhor leu o tipo de fio entre os
// modelos de visão do plano grátis. Trocável sem mexer no código: var MODELO no wrangler.toml.
const MODELO_PADRAO = "@cf/mistralai/mistral-small-3.1-24b-instruct";

function json(status, corpo) {
  return new Response(JSON.stringify(corpo), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });
}

export async function analisar(env, fotos) {
  const modelo = env.MODELO || MODELO_PADRAO;
  const saida = await env.AI.run(modelo, {
    messages: montarMensagens(fotos),
    // JSON pelo schema: a resposta já vem como objeto. lerJson ainda aceita texto, por garantia.
    response_format: { type: "json_schema", json_schema: SCHEMA },
    max_tokens: 400,
    temperature: 0.1,
  });
  const resultado = normalizarResultado(lerJson(saida?.response));
  return { ...resultado, modelo, uso: saida?.usage ?? null };
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (req.method === "GET" && url.pathname === "/health") return json(200, { ok: true });
    if (req.method !== "POST" || url.pathname !== "/v1/analise") return json(404, { erro: "rota inexistente" });

    if (!chaveConfere(req.headers.get("x-visage-chave"), env.VISAGE_APP_KEY)) {
      return json(401, { erro: "chave do app inválida" });
    }
    if (env.LIMITE) {
      const ip = req.headers.get("cf-connecting-ip") || "?";
      const { success } = await env.LIMITE.limit({ key: ip });
      if (!success) return json(429, { erro: "muitas análises seguidas; tente em um minuto" });
    }

    let corpo;
    try {
      corpo = await req.json();
    } catch {
      return json(400, { erro: "JSON inválido" });
    }
    const pedido = validarPedido(corpo);
    if (pedido.erro) return json(400, { erro: pedido.erro });

    const inicio = Date.now();
    try {
      const resultado = await analisar(env, pedido.fotos);
      console.log(JSON.stringify({ evento: "analise", fotos: pedido.fotos.length, ms: Date.now() - inicio, modelo: resultado.modelo, uso: resultado.uso }));
      return json(200, resultado);
    } catch (err) {
      const mensagem = String(err?.message ?? err);
      console.error(JSON.stringify({ evento: "erro", tipo: err?.name, mensagem: mensagem.slice(0, 300) }));
      // Cota diária grátis esgotada ou modelo ocupado: o app cai na escolha manual.
      if (/neuron|quota|limit|capacity|4006|3036/i.test(mensagem)) return json(503, { erro: "cota grátis da IA esgotada hoje" });
      if (err instanceof SyntaxError || /contrato/.test(mensagem)) return json(502, { erro: "resposta da IA fora do formato" });
      return json(502, { erro: "falha na IA" });
    }
  },
};
