const test = require("node:test");
const assert = require("node:assert/strict");

process.env.VISAGE_APP_KEY = "chave-de-teste";
process.env.ANTHROPIC_API_KEY = "sk-ant-teste";
const { servidor } = require("../server.js");

async function comServidor(fn) {
  await new Promise((r) => servidor.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${servidor.address().port}`;
  try {
    await fn(base);
  } finally {
    await new Promise((r) => servidor.close(r));
  }
}

test("health, chave e validação respondem sem chamar a IA", async () => {
  await comServidor(async (base) => {
    assert.equal((await fetch(`${base}/health`)).status, 200);

    const semChave = await fetch(`${base}/v1/analise`, { method: "POST", body: "{}" });
    assert.equal(semChave.status, 401);

    const cab = { "x-visage-chave": "chave-de-teste", "content-type": "application/json" };
    const quebrado = await fetch(`${base}/v1/analise`, { method: "POST", headers: cab, body: "{" });
    assert.equal(quebrado.status, 400);

    const semFrontal = await fetch(`${base}/v1/analise`, {
      method: "POST",
      headers: cab,
      body: JSON.stringify({ fotos: [{ pose: "perfil-esq", jpeg: "/9j/AAAA" }] }),
    });
    assert.equal(semFrontal.status, 400);
    assert.match((await semFrontal.json()).erro, /frontal/);

    assert.equal((await fetch(`${base}/nada`)).status, 404);
  });
});
