import test from "node:test";
import assert from "node:assert/strict";

import { chaveConfere, lerJson, montarMensagens, normalizarResultado, SCHEMA, validarPedido } from "../src/analise.js";
import worker from "../src/index.js";

const JPEG = "/9j/4AAQSkZJRgABAQAAAQABAAD";

test("aceita só a frontal e põe a frontal primeiro", () => {
  const r = validarPedido({ fotos: [{ pose: "perfil-esq", jpeg: JPEG }, { pose: "frontal", jpeg: JPEG }] });
  assert.equal(r.erro, undefined);
  assert.deepEqual(r.fotos.map((f) => f.pose), ["frontal", "perfil-esq"]);
});

test("recusa pedido sem frontal, pose repetida, pose estranha, excesso e não JPEG", () => {
  assert.match(validarPedido({ fotos: [{ pose: "perfil-esq", jpeg: JPEG }] }).erro, /frontal/);
  assert.match(validarPedido({ fotos: [{ pose: "frontal", jpeg: JPEG }, { pose: "frontal", jpeg: JPEG }] }).erro, /repetida/);
  assert.match(validarPedido({ fotos: [{ pose: "nuca", jpeg: JPEG }] }).erro, /desconhecida/);
  const quatro = ["frontal", "perfil-esq", "perfil-dir", "meia-esq"].map((pose) => ({ pose, jpeg: JPEG }));
  assert.match(validarPedido({ fotos: quatro }).erro, /no máximo/);
  assert.match(validarPedido({ fotos: [{ pose: "frontal", jpeg: "iVBORw0KGgo" }] }).erro, /não é JPEG/);
  assert.match(validarPedido(null).erro, /ausente/);
});

test("mensagens: sistema, depois cada foto como data URI rotulada", () => {
  const [sistema, usuario] = montarMensagens([{ pose: "frontal", jpeg: JPEG }, { pose: "perfil-dir", jpeg: JPEG }]);
  assert.equal(sistema.role, "system");
  assert.equal(usuario.content[0].text, "Foto frontal:");
  assert.equal(usuario.content[1].image_url.url, `data:image/jpeg;base64,${JPEG}`);
  assert.equal(usuario.content[2].text, "Perfil direito:");
});

test("lê JSON como objeto ou no meio de texto", () => {
  assert.deepEqual(lerJson({ a: 1 }), { a: 1 });
  assert.deepEqual(lerJson('Aqui está:\n```json\n{"a":1}\n```'), { a: 1 });
  assert.throws(() => lerJson("sem json"), SyntaxError);
});

const BOM = {
  fotoUtil: true,
  motivo: "maxilar marcado",
  formato: { valor: "Quadrado", confianca: 81.6 },
  tipoFio: { valor: "ondulado", confianca: 140 },
  densidade: { valor: "média", confianca: -3 },
  linha: "entradas leves",
  comprimentoAtual: { valor: "curto", confianca: 90 },
};

test("normaliza acento, caixa, espaço, valor solto e limita a confiança", () => {
  const r = normalizarResultado(BOM);
  assert.deepEqual(r.formato, { valor: "quadrado", confianca: 82 });
  assert.equal(r.tipoFio.confianca, 100);
  assert.deepEqual(r.densidade, { valor: "media", confianca: 0 });
  assert.deepEqual(r.linha, { valor: "entradas-leves", confianca: 50 });
});

test("foto inútil zera as confianças; valor fora da lista quebra o contrato", () => {
  assert.equal(normalizarResultado({ ...BOM, fotoUtil: false }).formato.confianca, 0);
  assert.throws(() => normalizarResultado({ ...BOM, formato: { valor: "triangulo", confianca: 50 } }), /formato/);
});

test("schema: todo objeto fecha additionalProperties e exige todos os campos", () => {
  const visitar = (no) => {
    if (no.type !== "object") return;
    assert.equal(no.additionalProperties, false);
    assert.deepEqual([...no.required].sort(), Object.keys(no.properties).sort());
    Object.values(no.properties).forEach(visitar);
  };
  visitar(SCHEMA);
});

test("chave do app em tempo constante", () => {
  assert.ok(chaveConfere("abc", "abc"));
  assert.ok(!chaveConfere("abd", "abc"));
  assert.ok(!chaveConfere("abc", ""));
  assert.ok(!chaveConfere(undefined, "abc"));
});

const RESPOSTA_IA = JSON.stringify({ ...BOM, linha: { valor: "cheia", confianca: 70 }, densidade: { valor: "alta", confianca: 60 } });

function env(over = {}) {
  return {
    VISAGE_APP_KEY: "k",
    AI: { run: async (modelo, entrada) => ({ response: RESPOSTA_IA, usage: { prompt_tokens: 10 }, entrada }) },
    ...over,
  };
}
const post = (corpo, chave = "k") =>
  new Request("https://x/v1/analise", { method: "POST", headers: { "x-visage-chave": chave }, body: typeof corpo === "string" ? corpo : JSON.stringify(corpo) });

test("rotas: health, 404, 401, 400, 200 e cota esgotada vira 503", async () => {
  assert.equal((await worker.fetch(new Request("https://x/health"), env())).status, 200);
  assert.equal((await worker.fetch(new Request("https://x/nada"), env())).status, 404);
  assert.equal((await worker.fetch(post({}, "errada"), env())).status, 401);
  assert.equal((await worker.fetch(post("{"), env())).status, 400);

  const ok = await worker.fetch(post({ fotos: [{ pose: "frontal", jpeg: JPEG }] }), env());
  assert.equal(ok.status, 200);
  const corpo = await ok.json();
  assert.equal(corpo.formato.valor, "quadrado");
  assert.equal(corpo.linha.valor, "cheia");

  const semCota = env({ AI: { run: async () => { throw new Error("4006: you have used up your daily free allocation of 10,000 neurons"); } } });
  assert.equal((await worker.fetch(post({ fotos: [{ pose: "frontal", jpeg: JPEG }] }), semCota)).status, 503);
});

test("limite por IP devolve 429", async () => {
  const limitado = env({ LIMITE: { limit: async () => ({ success: false }) } });
  assert.equal((await worker.fetch(post({ fotos: [{ pose: "frontal", jpeg: JPEG }] }), limitado)).status, 429);
});
