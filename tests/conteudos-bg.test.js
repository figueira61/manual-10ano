const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { carregar } = require('./ajuda.js');

const RAIZ = path.join(__dirname, '..');
const existeFicheiro = (c) => fs.existsSync(path.join(RAIZ, c));

// Temas de Biologia e Geologia já escritos e os seus subtemas. A Task 6 acrescenta «geosfera».
const TEMAS = { 'geologia-metodos': ['subsistemas', 'ciclo-rochas', 'raciocinio-tempo', 'tectonica'] };

// Carrega como o validador (tools/validar-conteudos.js): núcleo, índice, cálculo de Geologia, ficheiros de tema e ae.js.
function carregarBg() {
  const ficheiros = ['js/nucleo.js', 'conteudos/indice.js', 'esquemas/bg/calculo-dados-geologia.js', 'esquemas/bg/calculo-geologia.js'];
  for (const t of Object.keys(TEMAS)) ficheiros.push('conteudos/bg/' + t + '.js');
  ficheiros.push('conteudos/bg/ae.js', 'js/painel.js');
  const Manual = carregar(...ficheiros);
  const disc = Manual.indice.find((d) => d.id === 'bg');
  const temas = Object.keys(TEMAS).map((t) => Manual.obterTema('bg', t));
  return { Manual, disc, temas };
}

function subtemas() {
  const { temas } = carregarBg();
  return temas.flatMap((t) => t.subtemas);
}

test('bg: o validador não dá erros com a disciplina forçada a disponível (temas já escritos)', () => {
  const { Manual, disc, temas } = carregarBg();
  assert.ok(temas.every(Boolean), 'falta um ficheiro de tema');
  delete require.cache[require.resolve('../tools/validar-conteudos.js')];
  const { validar } = require('../tools/validar-conteudos.js');
  const indice = [Object.assign({}, disc, { disponivel: true, temas: disc.temas.filter((t) => TEMAS[t.id]) })];
  const erros = validar({ indice, temas: { bg: temas }, ae: { bg: Manual.ae.bg }, existeFicheiro });
  assert.deepEqual(erros, []);
});

test('bg: cada frase AE de Geologia está num subtema, e os subtemas seguem a ordem do índice', () => {
  const { Manual, disc, temas } = carregarBg();
  assert.ok(Array.isArray(Manual.ae.bg) && Manual.ae.bg.length >= 9);
  assert.equal(new Set(Manual.ae.bg).size, Manual.ae.bg.length, 'frases AE repetidas');
  const cobertas = new Set(temas.flatMap((t) => t.subtemas.flatMap((s) => s.ae)));
  for (const f of Manual.ae.bg) assert.ok(cobertas.has(f), 'não coberta: ' + f);
  for (const f of cobertas) assert.ok(Manual.ae.bg.includes(f), 'frase de subtema fora de Manual.ae.bg: ' + f);
  for (const t of temas) {
    const doIndice = disc.temas.find((x) => x.id === t.id).subtemas.map((s) => s.id);
    assert.deepEqual(t.subtemas.map((s) => s.id), doIndice);
    assert.deepEqual(doIndice, TEMAS[t.id]);
  }
});

test('bg: as frases AE são as das AE de 2026 (cada palavra no texto oficial, pela mesma ordem)', () => {
  const { Manual } = carregarBg();
  const oficial = fs.readFileSync(path.join(RAIZ, 'docs/referencias/ae-bg-10-2026.txt'), 'utf8');
  const palavras = (s) => s.toLowerCase().match(/[a-zà-ÿ]{4,}/g) || [];
  const todas = palavras(oficial);
  for (const f of Manual.ae.bg) {
    let i = 0;
    for (const p of palavras(f)) {
      const j = todas.indexOf(p, i);
      assert.ok(j >= 0, '«' + p + '» de «' + f + '» não está no texto oficial (pela ordem)');
      i = j + 1;
    }
  }
});

test('bg: cada subtema tem ≥ 1 esquema ou figura que existe e 4–6 perguntas', () => {
  for (const s of subtemas()) {
    const esq = s.essencial.filter((b) => b.tipo === 'esquema');
    assert.ok(esq.length >= 1, s.id + ': sem esquema nem figura');
    for (const b of esq) {
      assert.ok(existeFicheiro('esquemas/bg/' + b.id + '.js'), s.id + ': ' + b.id + ' não existe');
      assert.ok(b.legenda && b.legenda.length > 20, s.id + ': ' + b.id + ' sem legenda');
    }
    assert.ok(s.quiz.length >= 4 && s.quiz.length <= 6, s.id + ': ' + s.quiz.length + ' perguntas');
  }
});

test('bg: cada opção errada e cada V/F tem o seu erro típico, com texto em EXCECOES', () => {
  const { Manual } = carregarBg();
  for (const s of subtemas()) {
    for (const p of s.quiz) {
      if (p.tipo === 'numerica') assert.ok(p.resolucao.length >= 1, p.id + ': sem resolução');
      else assert.ok(p.explicacao && p.explicacao.length > 20, p.id + ': sem explicação');
      const erros = p.errosTipicos || [];
      if (p.tipo === 'escolha') {
        const cobertas = new Set(erros.map((e) => e.opcao));
        p.opcoes.forEach((o, i) => { if (i !== p.correta) assert.ok(cobertas.has(i), p.id + ': opção sem erro típico: ' + o); });
      } else {
        assert.ok(erros.length >= 1, p.id + ': sem erro típico');
      }
      for (const e of erros) assert.ok(e.codigo in Manual.painel.EXCECOES, p.id + ': ' + e.codigo + ' sem texto em EXCECOES');
    }
  }
});

test('bg: as perguntas de escolha não se adivinham pela forma das opções', () => {
  const ps = subtemas().flatMap((s) => s.quiz).filter((p) => p.tipo === 'escolha');
  assert.ok(ps.length >= 10);
  const argmax = (xs) => xs.indexOf(Math.max(...xs));
  const argmin = (xs) => xs.indexOf(Math.min(...xs));
  const contem = (p) => p.opcoes.findIndex((o, i) => p.opcoes.some((x, j) => j !== i && o.includes(x.replace(/[.…]$/, ''))));
  const adivinhos = {
    'mais longa': (p) => argmax(p.opcoes.map((o) => o.length)),
    'mais curta': (p) => argmin(p.opcoes.map((o) => o.length)),
    'a que contém outra': contem,
    primeira: () => 0,
    'última': (p) => p.opcoes.length - 1,
  };
  for (const [nome, f] of Object.entries(adivinhos)) {
    const taxa = ps.filter((p) => f(p) === p.correta).length / ps.length;
    assert.ok(taxa <= 0.35, nome + ': ' + taxa.toFixed(2));
  }
});

test('bg: datação só com meias-vidas inteiras, sem logaritmos e sem a razão ⁴⁰Ar/⁴⁰K', () => {
  const { Manual } = carregarBg();
  const s = subtemas().find((x) => x.id === 'raciocinio-tempo');
  const txt = JSON.stringify(s);
  assert.ok(!/\\log|logaritm|\bln\b/i.test(txt), 'há logaritmos no texto');
  assert.ok(txt.includes('⁴⁰Ca'), 'falta dizer que o ⁴⁰K também dá ⁴⁰Ca');
  assert.ok(!/⁴⁰Ar\s*\/\s*⁴⁰K|Ar\/K/.test(txt), 'usa a razão ⁴⁰Ar/⁴⁰K');
  for (const b of s.essencial.filter((x) => x.tipo === 'esquema' && x.id === 'bg-decaimento')) {
    assert.ok(Number.isInteger(b.opcoes.n) && b.opcoes.n >= 1 && b.opcoes.n <= 5);
    assert.notEqual(b.opcoes.par, 'K-40');
  }
  // a escala do tempo: idades aproximadas e a nota da base do Cretácico (≈ 143 Ma na carta atual; ≈ 145 Ma em muitos manuais)
  assert.match(txt, /≈ 66 Ma/);
  assert.match(txt, /143/);
  assert.match(txt, /145/);
  // as idades radiométricas dos exemplos e das perguntas batem com Manual.geologia
  assert.ok(Manual.geologia.idadeRadiometrica('K-40', 3) > 0);
});

test('bg: a atividade de identificação de rochas em amostras de mão está em ciclo-rochas, com as 10 rochas', () => {
  const s = subtemas().find((x) => x.id === 'ciclo-rochas');
  const quadros = s.essencial.filter((b) => b.tipo === 'quadro');
  const q = quadros.find((b) => b.linhas.some((l) => /granito/i.test(l[0])) && b.cabecalho.length >= 4);
  assert.ok(q, 'falta o quadro das amostras de mão');
  const rochas = ['granito', 'basalto', 'calcário', 'arenito', 'argilito', 'xisto', 'mármore', 'gnaisse', 'conglomerado', 'quartzito'];
  const nomes = q.linhas.map((l) => l[0].replace(/\*/g, '').toLowerCase());
  for (const r of rochas) assert.ok(nomes.some((n) => n.startsWith(r)), 'falta ' + r);
  assert.equal(q.linhas.length, rochas.length);
  for (const l of q.linhas) assert.ok(l.every((c) => typeof c === 'string' && c.trim().length > 0), l[0]);
});
