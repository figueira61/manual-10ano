// Texto visível ao aluno nos 18 geradores de Português (origem, processos fonológicos, étimo, funções sintáticas, orações e anáfora): sem identificadores internos, sem português
// sem acentos e sem nomes de funções («Manual.…») no enunciado, nas opções, na resolução, nas explicações e na caixa de verificação.
// Os étimos latinos (lupu-, directu-…) e as formas medievais não se verificam: não levam acento.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { carregarTudo } = require('../tools/verificar-geradores.js');

const M = carregarTudo();
require('../js/quiz.js');
require('../js/aprendizagem.js');
require('../js/painel.js');
const G = M.geradores;

const IDS = G.todos()
  .filter((d) => d.disciplina === 'port' && ['origem-portugues', 'processos-fonologicos', 'etimo-semantica', 'funcoes-sintaticas', 'oracoes', 'coesao-anafora'].includes(d.subtema))
  .map((d) => d.id);

// formas sem acento que só existem como erro (a forma correta leva acento, cedilha ou til)
const SEM_ACENTO = /\b(protese|epentese|sincope|apocope|aferese|sinerese|monotongacao|sonorizacao|palatalizacao|vocalizacao|assimilacao|dissimilacao|metatese|nasalizacao|desnasalizacao|etimo|etimos|portugues|periodo|periodos|medio|classico|africa|america|asia|mudanca|germanico|germanica|arabe|lingua|nao|ja|ate|tambem|so|sao|principe|mocambique|guine|brasilia|dili|erudita|catafora|proximo|palavra|via|ultimo|conclusao|etapa|ordenacao|descricao|alteracao|variacao|insercao|supressao|funcao|funcoes|oracao|oracoes|anafora|sintatica|sintaticas|expressao|sinonimia|hiperonimia|hiponimia|subordinacao|coordenacao|obliquo|explicacao|conexao|relacao|posicao|informacao|ligacao|atencao|conclusao)\b/i;
const FALSOS_ALARMES = /\b(palavra|via|etapa|erudita)\b/gi;
const NOMES = /Manual\.|\bnumero\b|\bpelicula\b|\bundefined\b|\bNaN\b/;

function visivel(p) {
  const t = [p.enunciado].concat(p.opcoes || []);
  for (const r of p.resolucaoDetalhada || []) t.push(r.passo, r.porque, r.calculo);
  for (const e of p.errosTipicos || []) t.push(e.explicacao);
  if (p.verificacao) t.push(p.verificacao.passo, p.verificacao.calculo);
  if (p.unidade) t.push(p.unidade);
  return t.filter(Boolean).join('\n');
}

test('os 18 geradores de Português: nenhum identificador camelCase, nome de função nem português sem acentos no texto visível (80 sementes por formato e contexto)', () => {
  assert.equal(IDS.length, 18);
  const falhas = new Map();
  for (const id of IDS) {
    const d = G.obter(id);
    for (const formato of d.formatos) for (const contexto of G.contextosDe(d)) for (let s = 1; s <= 80; s++) {
      const p = G.gerar(id, s, { formato, contexto });
      const limpo = visivel(p).replace(/\\[a-zA-Z]+/g, ' ').replace(FALSOS_ALARMES, ' ');
      for (const [re, tipo] of [[/[a-z][A-Z]/, 'camelCase'], [SEM_ACENTO, 'sem acento'], [NOMES, 'nome interno']]) {
        const m = limpo.match(re);
        if (m) falhas.set(id + ' ' + tipo + ' «' + m[0] + '»', formato + '/' + contexto + '/' + s);
      }
    }
  }
  assert.equal(falhas.size, 0, [...falhas].map(([k, v]) => k + ' (' + v + ')').join('\n'));
});

test('os 18 geradores de Português: a caixa de verificação e os passos não trazem código nem marcas de formatação estranhas', () => {
  for (const id of IDS) {
    const d = G.obter(id);
    for (const formato of d.formatos) for (const contexto of G.contextosDe(d)) for (let s = 1; s <= 40; s++) {
      const p = G.gerar(id, s, { formato, contexto });
      const t = visivel(p);
      assert.ok(!/[{}]|\$|\\\\|=>|_como_/.test(t.replace(/\\text\{[^}]*\}/g, '')), id + ' ' + formato + '/' + contexto + '/' + s + ': ' + t.slice(0, 200));
    }
  }
});
