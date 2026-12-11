// Texto visível ao aluno nos 27 geradores de Biologia 5–6 (energia e distribuição de matéria): sem identificadores internos,
// sem português sem acentos e sem nomes de funções («Manual.…») no enunciado, nas opções, na resolução, nas explicações e na caixa de verificação.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { carregarTudo } = require('../tools/verificar-geradores.js');

const M = carregarTudo();
require('../js/quiz.js');
require('../js/aprendizagem.js');
require('../js/painel.js');
const G = M.geradores;

const IDS = G.todos()
  .filter((d) => d.disciplina === 'bg' && ((d.tema === 'energia' && ['respiracao-fermentacao', 'trocas-plantas', 'trocas-animais'].includes(d.subtema)) || (d.tema === 'distribuicao-materia' && ['tecidos-condutores', 'transporte-plantas', 'transporte-animais'].includes(d.subtema))))
  .map((d) => d.id);

// formas sem acento que só existem como erro (a forma correta leva acento ou til)
const SEM_ACENTO = /\b(coracao|coracoes|pulmoes|pulmao|respiracao|aerobia|aerobio|nao|glicolise|fermentacao|alcoolica|alcoolico|latica|lactica|acido|agua|eletroes|eritrocitos|leucocitos|coagulacao|circulacao|ventilacao|branquias|alveolos|arteria|arterias|anfibio|mamifero|xilemica|xilemico|floemica|floemico|nucleo|sustentacao|monocotiledonea|pressao|tensao|coesao|adesao|transpiracao|humido|humidos|sitios|turgidas|flacidas|mitocondria|celula|celulas|vascularizacao|difusao|oxigenio|dioxido|pagina|so|ate|ja|tambem)\b/i;
const NOMES = /Manual\.|\bnumero\b|\bpelicula\b/;

function visivel(p) {
  const t = [p.enunciado].concat(p.opcoes || []);
  for (const r of p.resolucaoDetalhada || []) t.push(r.passo, r.porque, r.calculo);
  for (const e of p.errosTipicos || []) t.push(e.explicacao);
  if (p.verificacao) t.push(p.verificacao.passo, p.verificacao.calculo);
  if (p.unidade) t.push(p.unidade);
  return t.filter(Boolean).join('\n');
}

test('os 27 geradores: nenhum identificador camelCase, nome de função nem português sem acentos no texto visível (80 sementes por formato e contexto)', () => {
  assert.equal(IDS.length, 27);
  const falhas = new Map();
  for (const id of IDS) {
    const d = G.obter(id);
    for (const formato of d.formatos) for (const contexto of G.contextosDe(d)) for (let s = 1; s <= 80; s++) {
      const p = G.gerar(id, s, { formato, contexto });
      const limpo = visivel(p).replace(/\\[a-zA-Z]+/g, ' ').replace(/\b(pH|mL|mmHg)\b|CoA/g, ' ');
      for (const [re, tipo] of [[/[a-z][A-Z]/, 'camelCase'], [SEM_ACENTO, 'sem acento'], [NOMES, 'nome interno']]) {
        const m = limpo.match(re);
        if (m) falhas.set(id + ' ' + tipo + ' «' + m[0] + '»', formato + '/' + contexto + '/' + s);
      }
    }
  }
  assert.equal(falhas.size, 0, [...falhas].map(([k, v]) => k + ' (' + v + ')').join('\n'));
});
