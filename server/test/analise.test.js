const test = require("node:test");
const assert = require("node:assert/strict");

const { SCHEMA, validarPedido, montarConteudo, normalizarResultado, criarLimite } = require("../analise.js");

const JPEG = "/9j/4AAQSkZJRgABAQAAAQABAAD";

test("aceita só a frontal e põe a frontal primeiro", () => {
  const r = validarPedido({ fotos: [{ pose: "perfil-esq", jpeg: JPEG }, { pose: "frontal", jpeg: JPEG }] });
  assert.equal(r.erro, undefined);
  assert.deepEqual(r.fotos.map((f) => f.pose), ["frontal", "perfil-esq"]);
});

test("recusa pedido sem frontal, pose repetida, pose estranha e excesso de fotos", () => {
  assert.match(validarPedido({ fotos: [{ pose: "perfil-esq", jpeg: JPEG }] }).erro, /frontal/);
  assert.match(validarPedido({ fotos: [{ pose: "frontal", jpeg: JPEG }, { pose: "frontal", jpeg: JPEG }] }).erro, /repetida/);
  assert.match(validarPedido({ fotos: [{ pose: "nuca", jpeg: JPEG }] }).erro, /desconhecida/);
  const quatro = ["frontal", "perfil-esq", "perfil-dir", "meia-esq"].map((pose) => ({ pose, jpeg: JPEG }));
  assert.match(validarPedido({ fotos: quatro }).erro, /no máximo/);
  assert.match(validarPedido(null).erro, /ausente/);
});

test("recusa o que não é JPEG em base64", () => {
  assert.match(validarPedido({ fotos: [{ pose: "frontal", jpeg: "iVBORw0KGgo" }] }).erro, /não é JPEG/);
  assert.match(validarPedido({ fotos: [{ pose: "frontal", jpeg: "data:image/jpeg;base64,/9j/" }] }).erro, /base64/);
});

test("conteúdo rotula cada imagem e termina com o pedido", () => {
  const c = montarConteudo([{ pose: "frontal", jpeg: JPEG }, { pose: "perfil-dir", jpeg: JPEG }]);
  assert.equal(c.length, 5);
  assert.equal(c[0].text, "Foto frontal:");
  assert.equal(c[1].type, "image");
  assert.equal(c[1].source.media_type, "image/jpeg");
  assert.equal(c[2].text, "Perfil direito:");
  assert.equal(c[4].type, "text");
});

const BOM = {
  fotoUtil: true,
  motivo: "maxilar marcado",
  formato: { valor: "quadrado", confianca: 81.6 },
  tipoFio: { valor: "ondulado", confianca: 140 },
  densidade: { valor: "alta", confianca: -3 },
  linha: { valor: "cheia", confianca: 70 },
  comprimentoAtual: { valor: "curto", confianca: 90 },
};

test("normaliza a resposta e limita a confiança a 0..100", () => {
  const r = normalizarResultado(BOM);
  assert.deepEqual(r.formato, { valor: "quadrado", confianca: 82 });
  assert.equal(r.tipoFio.confianca, 100);
  assert.equal(r.densidade.confianca, 0);
});

test("foto inútil zera as confianças", () => {
  const r = normalizarResultado({ ...BOM, fotoUtil: false });
  assert.equal(r.fotoUtil, false);
  assert.equal(r.formato.confianca, 0);
});

test("valor fora da lista quebra o contrato", () => {
  assert.throws(() => normalizarResultado({ ...BOM, formato: { valor: "triangulo", confianca: 50 } }), /formato/);
});

test("schema estruturado: todo objeto fecha additionalProperties e exige todos os campos", () => {
  const visitar = (no) => {
    if (no.type !== "object") return;
    assert.equal(no.additionalProperties, false);
    assert.deepEqual([...no.required].sort(), Object.keys(no.properties).sort());
    Object.values(no.properties).forEach(visitar);
  };
  visitar(SCHEMA);
});

test("limite por IP na hora e teto diário", () => {
  let t = Date.UTC(2026, 11, 11, 12);
  const permitir = criarLimite({ porIpPorHora: 2, porDia: 3, agora: () => t });
  assert.equal(permitir("a").ok, true);
  assert.equal(permitir("a").ok, true);
  assert.equal(permitir("a").ok, false);
  assert.equal(permitir("b").ok, true);
  assert.match(permitir("c").motivo, /diário/);
  t += 24 * 3600_000; // dia seguinte zera
  assert.equal(permitir("a").ok, true);
});
