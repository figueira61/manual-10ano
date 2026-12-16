// Fase 3A, tarefa 1: Teste e Treino com mais de uma disciplina (DOM falso).
const { test, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const { carregar } = require('./ajuda.js');
const { criarDocumento } = require('./dom-minimo.js');

const BASE = [
  'js/nucleo.js', 'js/aleatorio.js', 'js/aprendizagem.js', 'js/selecao.js', 'js/fila.js',
  'esquemas/mat-a/calculo-cidadania.js', 'esquemas/mat-a/calculo-estatistica.js', 'esquemas/mat-a/calculo-geometria.js',
  'esquemas/mat-a/calculo-funcoes.js', 'esquemas/mat-a/formatar.js',
  'js/geradores/registo.js', 'js/geradores/ajudas.js',
  'js/geradores/mat-a/cidadania.js', 'js/geradores/mat-a/estatistica.js', 'js/geradores/mat-a/geometria-sintetica.js',
  'js/geradores/mat-a/funcoes.js', 'js/geradores/mat-a/geometria-analitica.js',
  'js/miniquiz.js', 'js/treino.js', 'js/teste.js', 'js/router.js', 'js/texto.js', 'js/quiz.js', 'js/render.js',
  'conteudos/indice.js', 'js/vistas-estudo.js',
];

let Manual;
beforeEach(() => {
  globalThis.document = criarDocumento();
  document.addEventListener = () => {};
  document.removeEventListener = () => {};
  globalThis.katex = { render(v, el) { el.textContent = '<' + v + '>'; } };
  Manual = carregar(...BASE);
  Manual.conta = { guardarTentativa: () => Promise.resolve(), registaTentativas: () => true };
  Manual.motor = { historico: () => [], estadoDe: () => null, registar: () => {}, aoMudar: () => () => {} };
});
afterEach(() => { delete globalThis.document; delete globalThis.katex; });

function escolherDisciplina(principal, id) {
  const radio = Array.from(principal.querySelectorAll('input')).find((i) => i.type === 'radio' && i.value === id);
  radio.checked = true;
  radio.dispatch('change');
}

// fqa já está disponível no índice; regista-se um gerador falso (o BASE só carrega os de mat-a).
function juntarFqa() {
  const fqa = Manual.indice.find((d) => d.id === 'fqa');
  assert.equal(fqa.disponivel, true);
  Manual.geradores.registar({
    id: 'fqa-teste', disciplina: 'fqa', tema: 'elementos', subtema: 'atomo', tipo: 'teste', nome: 'Falso',
    formatos: ['numerica'], gerar: () => ({}), verificarIndependente: () => true, limites: () => true,
  });
  return fqa;
}

test('teste: com uma só disciplina disponível, vem escolhida e com os 5 temas à vista; fqa (forçada indisponível) não é oferecida', () => {
  Manual.indice.find((d) => d.id === 'fqa').disponivel = false;
  const principal = document.createElement('main');
  const v = Manual.vistasEstudo.teste(principal);
  const radios = Array.from(principal.querySelectorAll('input')).filter((i) => i.type === 'radio' && i.name === 'teste-disciplina');
  assert.deepEqual(radios.map((r) => r.value), ['mat-a']);
  assert.match(principal.textContent, /Disciplina/);
  assert.equal(radios[0].checked, true);
  const temas = Array.from(principal.querySelectorAll('input')).filter((i) => i.type === 'checkbox' && /teste-tema/.test(i.id));
  assert.equal(temas.length, 5);
  assert.ok(temas.every((t) => t.checked));
  assert.doesNotMatch(principal.textContent, /Física e Química/);
  const ir = Array.from(principal.querySelectorAll('button')).find((b) => /Começar o teste/.test(b.textContent));
  assert.equal(ir.disabled, false);
  v.destruir();
});

test('teste: com duas disciplinas, trocar de disciplina troca os temas', () => {
  juntarFqa();
  const principal = document.createElement('main');
  const v = Manual.vistasEstudo.teste(principal);
  const radios = Array.from(principal.querySelectorAll('input')).filter((i) => i.type === 'radio' && i.name === 'teste-disciplina');
  assert.deepEqual(radios.map((r) => r.value), ['mat-a', 'fqa']);
  assert.equal(radios.some((r) => r.checked), false, 'com duas disciplinas não há nenhuma escolhida');
  assert.equal(Array.from(principal.querySelectorAll('input')).filter((i) => i.type === 'checkbox' && /teste-tema/.test(i.id)).length, 0);
  assert.equal(Array.from(principal.querySelectorAll('button')).find((b) => /Começar o teste/.test(b.textContent)).disabled, true);
  escolherDisciplina(principal, 'fqa');
  const rotulos = () => Array.from(principal.querySelectorAll('input')).filter((i) => i.type === 'checkbox' && /teste-tema/.test(i.id)).map((i) => i.id);
  assert.deepEqual(rotulos(), ['teste-tema-fqa-elementos']);
  escolherDisciplina(principal, 'mat-a');
  assert.equal(rotulos().length, 5);
  v.destruir();
});

test('treino: a escolha livre agrupa por disciplina, com o título por cima dos temas', () => {
  juntarFqa();
  const principal = document.createElement('main');
  const v = Manual.vistasEstudo.treino(principal, {});
  const titulos = Array.from(principal.querySelectorAll('h3')).map((h) => h.textContent);
  assert.deepEqual(titulos, ['Matemática A', 'Física e Química A']);
  const legendas = Array.from(principal.querySelectorAll('legend')).map((l) => l.textContent);
  assert.ok(legendas.indexOf('Elementos químicos e sua organização') > legendas.indexOf('Funções'));
  v.destruir();
});

test('treino: o esquema do feedback usa a disciplina da chave de cada pergunta', () => {
  const usadas = [];
  Manual.render.esquemaExercicio = (pai, esquema, disciplina) => { usadas.push(esquema.id + '@' + disciplina); return { destruir() {} }; };
  const perguntas = [
    { tipo: 'numerica', enunciado: 'a', resposta: 1, tolerancia: 0, resolucao: ['x'], chave: 'fqa/elementos/atomo', esquema: { id: 'e1' } },
    { tipo: 'numerica', enunciado: 'b', resposta: 1, tolerancia: 0, resolucao: ['x'], chave: 'mat-a/funcoes/afim', esquema: { id: 'e2' } },
  ];
  Manual.treino.montarTreino = () => perguntas;
  const principal = document.createElement('main');
  const v = Manual.vistasEstudo.treino(principal, { subtema: 'mat-a/funcoes/afim' });
  for (let i = 0; i < 2; i++) {
    principal.querySelector('input.campo-numero').value = '1';
    Array.from(principal.querySelectorAll('button')).find((b) => b.textContent === 'Verificar').click();
    const seg = Array.from(principal.querySelectorAll('button')).find((b) => /Seguinte|Ver resultado/.test(b.textContent));
    seg.click();
  }
  assert.deepEqual(usadas, ['e1@fqa', 'e2@mat-a']);
  v.destruir();
});

// Carrega o js/app.js a sério (documento e janela falsos) com o hash dado; devolve o <main>.
function abrirApp(hash, fqaDisponivel = true) {
  const path = require('node:path');
  const principal = document.createElement('main');
  const el = {};
  globalThis.window = { location: { hash }, addEventListener() {}, scrollTo() {}, localStorage: null };
  globalThis.location = { protocol: 'file:', hash };
  globalThis.history = { replaceState() {} };
  globalThis.navigator = {};
  document.getElementById = (id) => (id === 'principal' ? principal : (el[id] = el[id] || document.createElement('div')));
  document.body = document.createElement('body');
  Object.assign(Object.getPrototypeOf(document.createElement('div')), { insertBefore(n) { this.appendChild(n); return n; } });
  document.createElementNS = (ns, tag) => document.createElement(tag);
  Object.assign(Manual, {
    conta: { iniciar: () => Promise.resolve(), aoMudar() {}, registaTentativas: () => true },
    criarMotor: () => ({ carregar() {}, aoMudar: () => () => {}, historico: () => [], estadoDe: () => null }),
    vistasConta: { montarTopo() {}, montar() { return null; } },
    tema: { ligar() {} },
  });
  Manual.carregarScript = () => Promise.reject(new Error('sem rede'));
  const f = path.join(__dirname, '..', 'js', 'app.js');
  const extra = ['js/icones.js', 'js/progresso.js', 'js/pesquisa.js'];
  for (const e of extra) { const abs = path.join(__dirname, '..', e); delete require.cache[abs]; require(abs); }
  Manual.indice.find((d) => d.id === 'fqa').disponivel = fqaDisponivel;
  delete require.cache[f];
  require(f);
  return principal;
}

test('app: a página da disciplina fqa (disponível, sem porFazer) mostra os temas e não mostra a nota "em breve"', () => {
  const principal = abrirApp('#/fqa');
  assert.match(principal.textContent, /Física e Química A/);
  assert.match(principal.textContent, /Elementos químicos e sua organização/);
  assert.doesNotMatch(principal.textContent, /em breve/);
  assert.equal(Array.from(principal.querySelectorAll('li')).filter((li) => li.textContent === 'Física — em breve').length, 0);
});

test('app: com porFazer forçado no índice, a página da disciplina mostra "Física — em breve" sem ligação', () => {
  const fqa = Manual.indice.find((d) => d.id === 'fqa');
  const antes = fqa.porFazer;
  fqa.porFazer = ['Física'];
  try {
    const principal = abrirApp('#/fqa');
    const itens = Array.from(principal.querySelectorAll('li')).filter((li) => li.textContent === 'Física — em breve');
    assert.equal(itens.length, 1);
    assert.equal(itens[0].querySelectorAll('a').length, 0);
  } finally {
    if (antes === undefined) delete fqa.porFazer; else fqa.porFazer = antes;
  }
});

test('app: com fqa forçada indisponível, o tema e o subtema dão "Página não encontrada"; a disciplina diz "Em breve"', () => {
  for (const hash of ['#/fqa/elementos', '#/fqa/elementos/atomo']) {
    const principal = abrirApp(hash, false);
    assert.match(principal.textContent, /Página não encontrada/, hash);
    assert.doesNotMatch(principal.textContent, /Constituição do átomo|A carregar/, hash);
  }
  assert.doesNotMatch(abrirApp('#/fqa', false).textContent, /Física — em breve/);
});

test('app: com fqa disponível, a página do tema lista os subtemas', () => {
  const principal = abrirApp('#/fqa/elementos');
  assert.match(principal.textContent, /Constituição do átomo/);
});

test('índice: fqa com 5 temas e 20 subtemas, disponível', () => {
  const fqa = Manual.indice.find((d) => d.id === 'fqa');
  assert.equal(fqa.disponivel, true);
  assert.deepEqual(fqa.temas.map((t) => [t.id, t.subtemas.length]), [['elementos', 5], ['materia', 7], ['movimentos', 3], ['eletricidade', 2], ['termica', 3]]);
  assert.deepEqual(fqa.temas.flatMap((t) => t.subtemas.map((s) => s.id)), [
    'atomo', 'mole', 'espectros', 'configuracao', 'tabela-periodica', 'ligacao', 'geometria', 'carbono', 'gases', 'solucoes',
    'entalpia', 'fotoquimica', 'sistema-mecanico', 'trabalho', 'energia-mecanica',
    'circuitos', 'gerador', 'transferencias', 'balancos', 'rendimento']);
  assert.ok(fqa.temas.every((t) => t.subtemas.every((s) => s.titulo && Array.isArray(s.palavras) && s.palavras.length)));
});

test('app: disciplina desconhecida (#/xyz/a/b, #/xyz/a) dá "Página não encontrada" sem lançar', () => {
  for (const hash of ['#/xyz/a/b', '#/xyz/a']) {
    const principal = abrirApp(hash, false);
    assert.match(principal.textContent, /Página não encontrada/, hash);
  }
});

// Fase 4C, tarefa 10: Biologia e Geologia com os 6 temas (Domínios 1–6), nada por fazer.
function juntarBg() {
  const bg = Manual.indice.find((d) => d.id === 'bg');
  assert.equal(bg.disponivel, true);
  for (const t of bg.temas) {
    for (const s of t.subtemas) {
      Manual.geradores.registar({
        id: 'bg-teste-' + s.id, disciplina: 'bg', tema: t.id, subtema: s.id, tipo: 'teste', nome: 'Falso',
        formatos: ['numerica'], gerar: () => ({}), verificarIndependente: () => true, limites: () => true,
      });
    }
  }
  return bg;
}

test('bg: índice disponível, com 6 temas, 20 subtemas e nada por fazer', () => {
  const bg = Manual.indice.find((d) => d.id === 'bg');
  assert.equal(bg.disponivel, true);
  assert.deepEqual(bg.porFazer, []);
  assert.deepEqual(bg.temas.map((t) => [t.id, t.subtemas.length]),
    [['geologia-metodos', 4], ['geosfera', 3], ['biodiversidade', 4], ['obtencao-materia', 3], ['distribuicao-materia', 3], ['energia', 3]]);
});

test('bg: as palavras dos subtemas novos encontram xilema, estoma, fermentação e brânquias', () => {
  const bg = Manual.indice.find((d) => d.id === 'bg');
  const novos = bg.temas.slice(4).flatMap((t) => t.subtemas);
  assert.equal(novos.length, 6);
  const tem = (txt) => novos.some((s) => s.palavras.some((p) => p.toLowerCase().includes(txt)));
  for (const w of ['xilema', 'estoma', 'fermentação', 'brânquias']) assert.ok(tem(w), w);
});

test('app: a página da disciplina bg mostra os 6 temas e nenhuma nota "em breve"', () => {
  const principal = abrirApp('#/bg');
  assert.match(principal.textContent, /Biologia e Geologia/);
  for (const t of ['Geologia e métodos', 'Estrutura e dinâmica da geosfera', 'Biodiversidade', 'Obtenção de matéria', 'Distribuição de matéria', 'Transformação e utilização de energia pelos seres vivos']) assert.match(principal.textContent, new RegExp(t));
  assert.doesNotMatch(principal.textContent, /em breve/);
});

test('teste: com a disciplina bg escolhida, aparecem os 6 temas', () => {
  juntarBg();
  const principal = document.createElement('main');
  const v = Manual.vistasEstudo.teste(principal);
  const radios = Array.from(principal.querySelectorAll('input')).filter((i) => i.type === 'radio' && i.name === 'teste-disciplina');
  assert.ok(radios.some((r) => r.value === 'bg'));
  escolherDisciplina(principal, 'bg');
  const ids = Array.from(principal.querySelectorAll('input')).filter((i) => i.type === 'checkbox' && /teste-tema/.test(i.id)).map((i) => i.id);
  assert.deepEqual(ids, ['teste-tema-bg-geologia-metodos', 'teste-tema-bg-geosfera', 'teste-tema-bg-biodiversidade', 'teste-tema-bg-obtencao-materia', 'teste-tema-bg-distribuicao-materia', 'teste-tema-bg-energia']);
  assert.doesNotMatch(principal.textContent, /Biologia — em breve/);
  v.destruir();
});

test('treino: a escolha livre agrupa bg com os 20 subtemas', () => {
  juntarBg();
  const principal = document.createElement('main');
  const v = Manual.vistasEstudo.treino(principal, {});
  const titulos = Array.from(principal.querySelectorAll('h3')).map((h) => h.textContent);
  assert.ok(titulos.includes('Biologia e Geologia'), titulos.join('|'));
  const caixas = Array.from(principal.querySelectorAll('input')).filter((i) => i.type === 'checkbox' && /^treino-bg-/.test(i.id || ''));
  assert.equal(caixas.length, 20);
  v.destruir();
});

// Fase 5A, tarefa 8: Português com o tema Gramática (6 subtemas) e 3 itens «em breve».
const SUBTEMAS_PORT = ['origem-portugues', 'processos-fonologicos', 'etimo-semantica', 'funcoes-sintaticas', 'oracoes', 'coesao-anafora'];
function juntarPort() {
  const port = Manual.indice.find((d) => d.id === 'port');
  assert.equal(port.disponivel, true);
  for (const t of port.temas) {
    for (const s of t.subtemas) {
      Manual.geradores.registar({
        id: 'port-teste-' + s.id, disciplina: 'port', tema: t.id, subtema: s.id, tipo: 'teste', nome: 'Falso',
        formatos: ['numerica'], gerar: () => ({}), verificarIndependente: () => true, limites: () => true,
      });
    }
  }
  return port;
}

test('port: índice disponível, com o tema gramatica, 6 subtemas e 3 itens por fazer', () => {
  const port = Manual.indice.find((d) => d.id === 'port');
  assert.equal(port.disponivel, true);
  assert.deepEqual(port.porFazer, ['Poesia trovadoresca', 'Fernão Lopes, Crónica de D. João I', 'Escrita']);
  assert.deepEqual(port.temas.map((t) => t.id), ['gramatica']);
  assert.deepEqual(port.temas[0].subtemas.map((s) => s.id), SUBTEMAS_PORT);
});

test('app: a página da disciplina port mostra Gramática com os 6 subtemas e as 3 notas "— em breve"', () => {
  const principal = abrirApp('#/port');
  assert.match(principal.textContent, /Português/);
  assert.match(principal.textContent, /Gramática/);
  for (const t of ['Origem e evolução do português', 'Processos fonológicos', 'Étimo e valores semânticos', 'Funções sintáticas', 'Divisão e classificação de orações', 'Anáfora e coesão']) assert.match(principal.textContent, new RegExp(t));
  for (const n of ['Poesia trovadoresca', 'Fernão Lopes, Crónica de D. João I', 'Escrita']) {
    const itens = Array.from(principal.querySelectorAll('li')).filter((li) => li.textContent === n + ' — em breve');
    assert.equal(itens.length, 1, n);
  }
});

test('teste: com a disciplina port escolhida, aparece o tema Gramática', () => {
  juntarPort();
  const principal = document.createElement('main');
  const v = Manual.vistasEstudo.teste(principal);
  const radios = Array.from(principal.querySelectorAll('input')).filter((i) => i.type === 'radio' && i.name === 'teste-disciplina');
  assert.ok(radios.some((r) => r.value === 'port'));
  escolherDisciplina(principal, 'port');
  const ids = Array.from(principal.querySelectorAll('input')).filter((i) => i.type === 'checkbox' && /teste-tema/.test(i.id)).map((i) => i.id);
  assert.deepEqual(ids, ['teste-tema-port-gramatica']);
  v.destruir();
});

test('treino: a escolha livre agrupa port com os 6 subtemas', () => {
  juntarPort();
  const principal = document.createElement('main');
  const v = Manual.vistasEstudo.treino(principal, {});
  const titulos = Array.from(principal.querySelectorAll('h3')).map((h) => h.textContent);
  assert.ok(titulos.includes('Português'), titulos.join('|'));
  const caixas = Array.from(principal.querySelectorAll('input')).filter((i) => i.type === 'checkbox' && /^treino-port-/.test(i.id || ''));
  assert.equal(caixas.length, 6);
  v.destruir();
});
