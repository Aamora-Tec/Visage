// Gera relatorio.md a partir do tap.txt do node:test (contagem + cobertura).
// Uso: node scripts/relatorio-testes.mjs [tap.txt] [relatorio.md]
import { readFileSync, writeFileSync } from 'node:fs';

const [entrada = 'tap.txt', saida = 'relatorio.md'] = process.argv.slice(2);
const tap = readFileSync(entrada, 'utf8');

function numero(chave) {
  const m = tap.match(new RegExp(`^# ${chave} (\\d+)$`, 'm'));
  return m ? Number(m[1]) : 0;
}

const total = numero('tests');
const passaram = numero('pass');
const falharam = numero('fail');

// Linhas da tabela de cobertura: "# arquivo | linha % | branch % | funcs % | não cobertas"
const linhasCobertura = tap
  .split(/\r?\n/)
  .filter((l) => l.startsWith('# ') && l.includes('|'))
  .map((l) => l.slice(2).split('|').map((c) => c.trim()))
  .filter((c) => c.length >= 4 && Number.isFinite(Number(c[1])) && c[1] !== '')
  .map(([arquivo, linha, branch, funcs]) => ({
    arquivo,
    linha: Number(linha),
    branch: Number(branch),
    funcs: Number(funcs),
  }));

const geral = linhasCobertura.find((l) => l.arquivo === 'all files');
const porArquivo = linhasCobertura.filter((l) => l.arquivo !== 'all files');

const estado = falharam === 0 ? 'Todos os testes passaram' : `${falharam} teste(s) FALHARAM`;
const md = [
  `## Relatório de testes`,
  ``,
  `**${estado}** — ${passaram} de ${total} testes.`,
  ``,
  geral
    ? `**Cobertura (módulos exercitados pelos testes):** ${geral.linha.toFixed(2)}% das linhas, ${geral.branch.toFixed(2)}% dos branches, ${geral.funcs.toFixed(2)}% das funções.`
    : `Cobertura não encontrada no TAP.`,
  ``,
  ...(porArquivo.length
    ? porArquivo.map(
        (l) =>
          `- ${l.arquivo} — linhas ${l.linha.toFixed(2)}%, branches ${l.branch.toFixed(2)}%, funções ${l.funcs.toFixed(2)}%`
      )
    : []),
  ``,
].join('\n');

writeFileSync(saida, md);
console.log(md);
if (falharam > 0) process.exitCode = 1;
