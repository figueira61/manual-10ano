const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { carregar } = require('./ajuda.js');

const RAIZ = path.join(__dirname, '..');
const existeFicheiro = (c) => fs.existsSync(path.join(RAIZ, c));

// Índice forçado (o índice publicado ainda tem port indisponível até à Task 8): tema «gramatica» só com os 3 subtemas da Task 4.
const SUBTEMAS = [
  { id: 'origem-portugues', titulo: 'Origem e evolução do português', palavras: ['latim vulgar', 'substrato', 'superstrato', 'galego-português', 'CPLP', 'crioulo'] },
  { id: 'processos-fonologicos', titulo: 'Processos fonológicos', palavras: ['prótese', 'epêntese', 'aférese', 'síncope', 'apócope', 'sonorização', 'palatalização'] },
  { id: 'etimo-semantica', titulo: 'Étimo e valores semânticos', palavras: ['étimo', 'divergentes', 'convergentes', 'via popular', 'via erudita', 'alargamento'] },
];
const FRASES_AE = [
  'Conhecer a origem, a evolução e a distribuição geográfica do Português no mundo.',
  'Reconhecer processos fonológicos que ocorrem no português (na evolução e no uso).',
  'Analisar com segurança frases simples e complexas (identificação de constituintes e das respetivas funções sintáticas, incluindo complemento do nome e do adjetivo, divisão e classificação de orações, incluindo orações subordinadas substantivas relativas).',
  'Reconhecer valores semânticos de palavras considerando o respetivo étimo.',
  'Reconhecer a anáfora como mecanismo de coesão e de progressão do texto.',
];

function carregarTudo() {
  const Manual = carregar('js/nucleo.js', 'conteudos/indice.js', 'esquemas/port/calculo-portugues.js', 'esquemas/port/calculo-portugues-frases.js',
    'conteudos/port/gramatica.js', 'conteudos/port/ae.js', 'js/painel.js');
  const tema = Manual.obterTema('port', 'gramatica');
  return { Manual, tema, P: Manual.portugues };
}
const subtemas = () => carregarTudo().tema.subtemas;
const porId = () => Object.fromEntries(subtemas().map((s) => [s.id, s]));
const escolhas = () => subtemas().flatMap((s) => s.quiz).filter((p) => p.tipo === 'escolha');
const tudo = (s) => JSON.stringify([s.essencial, s.resumo, s.quiz]);
const norm = (t) => t.replace(/\s+/g, ' ');
// quadros de um subtema: lista de { cabecalho, linhas }
const quadros = (id) => porId()[id].essencial.filter((b) => b.tipo === 'quadro');
const semNegrito = (t) => t.replace(/\*\*/g, '');

test('Manual.ae.port: as 5 frases da spec §2, pela ordem oficial, e cada uma aparece no texto oficial', () => {
  const { Manual } = carregarTudo();
  assert.deepEqual(Manual.ae.port, FRASES_AE);
  assert.equal(Manual.aePortGramatica, undefined);
  const linhas = fs.readFileSync(path.join(RAIZ, 'docs/referencias/ae-port-10-2018.txt'), 'utf8').replace(/\r/g, '').split('\n').slice(508, 530);
  const oficial = norm(linhas.join(' '));
  for (const f of FRASES_AE) assert.ok(oficial.includes(norm(f)), 'não está no texto oficial: ' + f);
});

test('o validador não dá erros com o índice forçado e as frases 1, 2 e 4 (R1: 3 e 5 ficam para as Tasks 5)', () => {
  const { Manual, tema } = carregarTudo();
  delete require.cache[require.resolve('../tools/validar-conteudos.js')];
  const { validar } = require('../tools/validar-conteudos.js');
  const disc = { id: 'port', nome: 'Português', disponivel: true, porFazer: [], temas: [{ id: 'gramatica', titulo: 'Gramática', subtemas: SUBTEMAS }] };
  const f = Manual.ae.port;
  assert.deepEqual(validar({ indice: [disc], temas: { port: [tema] }, ae: { port: [f[0], f[1], f[3]] }, existeFicheiro }), []);
  // com as 5 frases faltam só as da Task 5
  const erros = validar({ indice: [disc], temas: { port: [tema] }, ae: { port: f }, existeFicheiro });
  assert.equal(erros.length, 2, erros.join('\n'));
  assert.ok(erros[0].includes('Analisar com segurança') && erros[1].includes('anáfora'));
  assert.deepEqual(tema.subtemas.map((s) => [s.id, s.titulo]), SUBTEMAS.map((s) => [s.id, s.titulo]));
});

test('o índice publicado continua com port indisponível e sem temas', () => {
  const { Manual } = carregarTudo();
  const d = Manual.indice.find((x) => x.id === 'port');
  assert.equal(d.disponivel, false);
  assert.deepEqual(d.temas, []);
});

test('cada subtema tem minutos, essencial, resumo, quadro-síntese, 4–6 perguntas e a sua frase AE (1, 2 e 4)', () => {
  const { Manual } = carregarTudo();
  const f = Manual.ae.port;
  const s = porId();
  assert.deepEqual(s['origem-portugues'].ae, [f[0]]);
  assert.deepEqual(s['processos-fonologicos'].ae, [f[1]]);
  assert.deepEqual(s['etimo-semantica'].ae, [f[3]]);
  for (const x of subtemas()) {
    assert.ok(x.minutos > 0 && x.essencial.length >= 5 && x.resumo.length >= 4, x.id);
    assert.ok(x.essencial.some((b) => b.tipo === 'quadro'), x.id + ': sem quadro');
    assert.ok(x.quiz.length >= 4 && x.quiz.length <= 6, x.id + ': ' + x.quiz.length + ' perguntas');
    assert.ok(x.essencial.every((b) => b.tipo !== 'esquema'), x.id + ': sem figuras nem esquemas na gramática');
  }
});

test('os nomes e as definições dos processos são os de PROCESSOS; nenhum processo sem exemplo é resposta', () => {
  const { P } = carregarTudo();
  const linhas = quadros('processos-fonologicos').flatMap((q) => q.linhas);
  assert.equal(linhas.length, P.PROCESSOS.length);
  P.PROCESSOS.forEach((p) => {
    const l = linhas.find((x) => semNegrito(x[0]) === p.nome);
    assert.ok(l, 'falta o processo ' + p.nome);
    assert.equal(l[1], p.definicao);
  });
  // grupos pela ordem inserção, supressão, alteração
  assert.deepEqual(quadros('processos-fonologicos').map((q) => q.linhas.length), [3, 3, 13]);
  const sem = ['paragoge', 'ditongação', 'redução vocálica'];
  for (const nome of sem) {
    const l = linhas.find((x) => semNegrito(x[0]) === nome);
    assert.equal(l[2], '—');
    const q = JSON.stringify(porId()['processos-fonologicos'].quiz);
    assert.ok(!q.includes(nome[0].toUpperCase() + nome.slice(1)), nome + ' não entra no mini-quiz');
  }
});

// «etimo > palavra» do texto: existe como cadeia completa ou como passo, no corpus de evolução ou no uso (sem hífen final)
const sh = (t) => t.replace(/-$/, '');
function existeNoCorpus(P, a, b) {
  return P.fonologia.some((e) => (!e.uso && sh(e.etimo) === sh(a) && e.palavra === b) || (e.uso && e.padrao === a && e.fala === b)
    || e.cadeia.some((p) => sh(p.de) === sh(a) && sh(p.para) === sh(b)));
}

test('todo exemplo «a > b» das páginas existe nos corpora (cadeia, passo ou uso); os processos dos exemplos estão na cadeia', () => {
  const { P } = carregarTudo();
  const alvo = JSON.stringify(subtemas().map((s) => [s.essencial, s.resumo]));
  const pares = [...alvo.matchAll(/([\p{L}ũẽãõ-]+) > ([\p{L}ũẽãõ-]+)/gu)].map((m) => [m[1].replace(/^\*+/, ''), m[2]]);
  assert.ok(pares.length >= 30, 'poucos exemplos: ' + pares.length);
  for (const [a, b] of pares.filter(([a]) => a.length >= 3)) assert.ok(existeNoCorpus(P, a.replace(/^\*+/, ''), b.replace(/\*+$/, '')), 'sem corpus: ' + a + ' > ' + b);
  // quadro de processos: cada exemplo de cada linha tem o processo da linha na sua cadeia
  for (const l of quadros('processos-fonologicos').flatMap((q) => q.linhas)) {
    const nome = semNegrito(l[0]);
    if (l[2] === '—') continue;
    for (const ex of l[2].split(';')) {
      const m = ex.trim().replace(/^na fala: /, '').match(/^()(\S+) > (\S+)$/);
      assert.ok(m, 'formato do exemplo: ' + ex);
      const a = m[2], b = m[3];
      const e = P.fonologia.find((x) => (x.uso ? x.padrao === a && x.fala === b : sh(x.etimo) === sh(a) && x.palavra === b));
      assert.ok(e, 'sem entrada: ' + ex);
      assert.ok(P.temProcesso(e.id, nome), nome + ' não está na cadeia de ' + e.id);
    }
  }
});

test('exemplos resolvidos de luna- > lua e factu- > feito dão os processos da cadeia, por ordem', () => {
  const { P } = carregarTudo();
  assert.deepEqual(P.processosDe('lua'), ['nasalização', 'síncope', 'desnasalização']);
  assert.deepEqual(P.processosDe('feito'), ['vocalização', 'assimilação']);
  const ex = porId()['processos-fonologicos'].essencial.filter((b) => b.tipo === 'exemplo');
  assert.equal(ex.length, 2);
  const txt = (b) => b.resolucao.join(' ');
  P.processosDe('lua').forEach((p) => assert.ok(txt(ex[0]).includes(p)));
  P.processosDe('feito').forEach((p) => assert.ok(txt(ex[1]).includes(p)));
  const o = (b) => P.processosDe(b === ex[0] ? 'lua' : 'feito').map((p) => txt(b).indexOf(p));
  for (const b of ex) assert.deepEqual(o(b), [...o(b)].sort((x, y) => x - y));
});

test('origem: palavras por língua e estrato, períodos e países vêm do corpus', () => {
  const { P } = carregarTudo();
  const [q1, q2, q3] = quadros('origem-portugues');
  const palavras = P.origem.filter((o) => o.tipo === 'palavra');
  for (const l of q1.linhas) {
    const negritos = [...l[2].matchAll(/\*\*([^*]+)\*\*/g)].map((m) => m[1]);
    assert.ok(negritos.length >= 3);
    for (const w of negritos) {
      const o = palavras.find((x) => x.palavra === w);
      assert.ok(o, 'palavra fora do corpus: ' + w);
      assert.equal(o.lingua, l[0], w);
      assert.ok(l[1].startsWith(o.estrato), w + ': ' + o.estrato + ' / ' + l[1]);
    }
  }
  const periodos = P.origem.filter((o) => o.tipo === 'periodo');
  assert.equal(q2.linhas.length, periodos.length);
  for (const per of periodos) {
    const l = q2.linhas.find((x) => semNegrito(x[0]) === per.nome);
    assert.ok(l, per.nome);
    for (const m of per.marcos) assert.ok(l[2].includes(m.replace(/ em 218 a\. C\./, '').replace(/^chegada dos romanos à Península Ibérica$/, 'chegada dos romanos à Península Ibérica')), per.nome + ': ' + m);
    assert.ok(per.datasAConfirmar);
    assert.ok(/séc\.|a\. C\./.test(l[1]));
  }
  const paises = P.origem.filter((o) => o.tipo === 'pais');
  assert.equal(q3.linhas.length, paises.length);
  for (const p of paises) {
    const l = q3.linhas.find((x) => semNegrito(x[0]) === p.nome);
    assert.deepEqual([l[1], l[2], l[3]], [p.capital, p.continente, String(p.cplp)], p.nome);
  }
  const t = JSON.stringify(porId()['origem-portugues'].essencial);
  for (const p of paises.filter((x) => x.crioulo)) assert.ok(t.includes(p.crioulo.replace(/^crioulos? (de |da )?/, '').replace(/^cabo-verdiano$/, 'cabo-verdiano')) || t.includes(p.nome), p.nome);
  assert.ok(t.includes('218 a. C.') && t.includes('1996') && t.includes('nove países'));
});

test('étimo: pares divergentes, convergentes e mudanças de sentido vêm do corpus', () => {
  const { P } = carregarTudo();
  const [qd, qc, qs] = quadros('etimo-semantica');
  for (const l of qd.linhas) {
    const et = semNegrito(l[0]);
    const par = P.pares.find((p) => p.tipo === 'divergentes' && p.etimos[0] === et);
    assert.ok(par, 'par fora do corpus: ' + et);
    const pop = par.palavras.find((x) => x.via === 'popular'), eru = par.palavras.find((x) => x.via === 'erudita');
    assert.equal(semNegrito(l[1]), pop.palavra + ' (' + pop.sentido + ')');
    assert.equal(semNegrito(l[2]), eru.palavra + ' (' + eru.sentido + ')');
  }
  for (const l of qc.linhas) {
    const par = P.pares.find((p) => p.tipo === 'convergentes' && p.palavras[0].palavra === semNegrito(l[0]));
    assert.ok(par, l[0]);
    assert.equal(l[1], par.palavras.map((x) => x.etimo + ' (' + x.sentido + ')').join('; '));
  }
  for (const l of qs.linhas) {
    const e = P.semantica.find((x) => x.palavra === semNegrito(l[0]));
    assert.ok(e, l[0]);
    assert.equal(l[1], e.etimo + ' (' + e.sentidoEtimo + ')');
    assert.equal(l[2], e.sentidoAtual);
    assert.equal(l[3], e.mudanca);
  }
  // a restrição só tem um exemplo no corpus e nunca é a resposta certa
  assert.equal(P.semantica.filter((x) => x.mudanca === 'restrição').length, 1);
  for (const p of porId()['etimo-semantica'].quiz) if (p.tipo === 'escolha') assert.ok(!/^Restrição/.test(p.opcoes[p.correta]), p.id);
});

test('cuidados do corpus: nenhum item distingue galego-português de português antigo por datas; cheio sem ditongação; sem «consultado em»', () => {
  const t = tudo(porId()['origem-portugues']);
  for (const p of porId()['origem-portugues'].quiz) {
    const j = JSON.stringify(p);
    assert.ok(!/galego-português/i.test(j), p.id + ': galego-português no mini-quiz');
  }
  for (const s of subtemas()) {
    assert.ok(!/consultado em/i.test(tudo(s)), s.id);
    assert.ok(!/ditongação/.test(JSON.stringify(s.quiz)), s.id + ': ditongação no mini-quiz');
    assert.ok(!/\$/.test(tudo(s)), s.id + ': cifrão');
  }
  assert.ok(/a confirmar com o manual/.test(t));
  assert.ok(!/cheio/.test(JSON.stringify(porId()['processos-fonologicos'].quiz)));
});

test('cada pergunta de escolha tem uma só opção certa e uma só opção por erro com o seu código, e a explicação repete a opção', () => {
  const { Manual } = carregarTudo();
  for (const s of subtemas()) {
    assert.ok(s.quiz.filter((p) => p.tipo === 'escolha').length >= 3, s.id);
    for (const p of s.quiz) {
      assert.match(p.id, new RegExp('^' + s.id + '-q0[1-6]$'));
      assert.ok(p.explicacao && p.explicacao.length > 20, p.id);
      const erros = p.errosTipicos || [];
      if (p.tipo === 'escolha') {
        assert.ok(p.opcoes.length >= 3 && new Set(p.opcoes).size === p.opcoes.length, p.id);
        const ops = erros.map((e) => e.opcao);
        assert.equal(new Set(ops).size, ops.length, p.id + ': duas explicações para a mesma opção');
        p.opcoes.forEach((o, i) => { if (i !== p.correta) assert.ok(ops.includes(i), p.id + ': opção sem erro: ' + o); });
        for (const e of erros) assert.ok(e.explicacao.includes(p.opcoes[e.opcao]), p.id + ': explicação sem a opção');
      } else {
        assert.equal(p.tipo, 'vf');
        assert.ok(erros.length >= 1 && typeof p.correta === 'boolean');
      }
      for (const e of erros) assert.ok(e.codigo in Manual.painel.EXCECOES, p.id + ': ' + e.codigo + ' sem texto em EXCECOES');
    }
  }
  const codigos = subtemas().flatMap((s) => s.quiz.flatMap((p) => (p.errosTipicos || []).map((e) => e.codigo)));
  assert.equal(new Set(codigos).size, codigos.length, 'código repetido');
  assert.ok(codigos.every((c) => /^[a-z0-9_]+$/.test(c)));
  // não repetem códigos de outras páginas
  const fora = fs.readdirSync(path.join(RAIZ, 'conteudos', 'bg')).map((f) => fs.readFileSync(path.join(RAIZ, 'conteudos', 'bg', f), 'utf8')).join('\n');
  for (const c of codigos) assert.ok(!fora.includes("codigo: '" + c + "'"), c);
});

test('as opções certas dos itens de processos têm o processo na cadeia da palavra e os distratores não', () => {
  const { P } = carregarTudo();
  const caso = (id, de, para, certa) => {
    const q = porId()['processos-fonologicos'].quiz.find((p) => p.id === id);
    assert.equal(q.opcoes[q.correta], certa);
    assert.ok(q.enunciado.includes(de) && q.enunciado.includes(para), id);
    const e = P.fonologia.find((x) => (x.uso ? x.padrao === de.replace(/^\*+/, '') : sh(x.etimo) === sh(de)) && (x.uso ? x.fala : x.palavra) === para);
    assert.ok(e, id + ': sem entrada');
    assert.ok(P.temProcesso(e.id, certa.toLowerCase()), id + ': ' + certa + ' não está na cadeia');
    for (const o of q.opcoes) if (o !== certa) assert.ok(!P.temProcesso(e.id, o.toLowerCase()), id + ': distrator na cadeia: ' + o);
  };
  caso('processos-fonologicos-q01', 'filiu-', 'filho', 'Palatalização');
  caso('processos-fonologicos-q02', 'está', 'tá', 'Aférese');
  caso('processos-fonologicos-q03', 'nocte-', 'noite', 'Vocalização');
  caso('processos-fonologicos-q04', 'peregrinu-', 'pelegrino', 'Dissimilação');
  // q05 e q06 batem com a cadeia
  assert.deepEqual(P.processosDe('lua'), ['nasalização', 'síncope', 'desnasalização']);
  assert.ok(P.temProcesso('mar', 'apócope') && !P.temProcesso('mar', 'síncope'));
  // palavras do mini-quiz de origem e de étimo
  const po = P.origem.filter((o) => o.tipo === 'palavra');
  assert.equal(po.find((x) => x.palavra === 'arroz').lingua, 'árabe');
  assert.equal(po.find((x) => x.palavra === 'guerra').lingua, 'germânico');
  assert.ok(po.find((x) => x.palavra === 'cerveja').lingua.startsWith('pré-romano'));
  assert.ok(P.fonologia.some((e) => e.palavra === 'amigo' && e.etimo === 'amicu-'));
  const po2 = P.origem.filter((o) => o.tipo === 'palavra');
  assert.equal(po2.find((x) => x.palavra === 'roubar').lingua, 'germânico');
  assert.ok(po2.find((x) => x.palavra === 'carro').lingua.startsWith('pré-romano'));
  assert.equal(P.origem.find((o) => o.id === 'timor-leste').cplp, 2002);
  for (const id of ['mocambique', 'cabo-verde', 'guine-bissau']) assert.equal(P.origem.find((o) => o.id === id).cplp, 1996);
  const m = P.origem.find((o) => o.id === 'port-medio');
  assert.ok(m.marcos.some((x) => x.includes('Fernão Lopes')));
  const via = (w) => P.pares.flatMap((p) => p.palavras).find((x) => x.palavra === w).via;
  assert.equal(via('estrito'), 'erudita');
  for (const w of ['inteiro', 'cadeira', 'estreito']) assert.equal(via(w), 'popular');
  assert.equal(P.semantica.find((x) => x.id === 'passaro').mudanca, 'alargamento');
  assert.equal(P.semantica.find((x) => x.id === 'livro').mudanca, 'mudança');
});

// ---------- as perguntas não se adivinham ----------
test('as perguntas de escolha não se adivinham pela forma das opções (≤ 0,35)', () => {
  const ps = escolhas();
  assert.ok(ps.length >= 10, 'poucas perguntas de escolha: ' + ps.length);
  const argmax = (xs) => xs.indexOf(Math.max(...xs));
  const argmin = (xs) => xs.indexOf(Math.min(...xs));
  const contem = (p) => p.opcoes.findIndex((o, i) => p.opcoes.some((x, j) => j !== i && o.includes(x.replace(/[.…]$/, ''))));
  const porComprimento = (p) => p.opcoes.map((o, i) => i).sort((a, b) => p.opcoes[a].length - p.opcoes[b].length || a - b);
  const palavras = (t) => new Set(t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').match(/[a-z0-9]{3,}/g) || []);
  const partilhadas = (p) => {
    const w = p.opcoes.map(palavras);
    return argmax(w.map((a, i) => w.reduce((n, x, j) => n + (j === i ? 0 : [...a].filter((k) => x.has(k)).length), 0)));
  };
  const desvio = (p) => {
    const L = p.opcoes.map((o) => o.length);
    return argmax(L.map((x, i) => { const r = L.filter((y, j) => j !== i); return Math.abs(x - r.reduce((a, b) => a + b, 0) / r.length); }));
  };
  const adivinhos = {
    'mais longa': (p) => argmax(p.opcoes.map((o) => o.length)),
    'mais curta': (p) => argmin(p.opcoes.map((o) => o.length)),
    '2.ª por comprimento': (p) => porComprimento(p)[1],
    '3.ª por comprimento': (p) => porComprimento(p)[2],
    'comprimento mais afastado da média das outras': desvio,
    'sem a fora do padrão, a mais curta': (p) => porComprimento(p).filter((i) => i !== desvio(p))[0],
    'sem a fora do padrão, a mais longa': (p) => porComprimento(p).filter((i) => i !== desvio(p)).pop(),
    'a que contém outra': contem,
    'mais palavras partilhadas com as outras': partilhadas,
    primeira: () => 0,
    'segunda': () => 1,
    'terceira': () => 2,
    'última': (p) => p.opcoes.length - 1,
  };
  for (const [nome, f] of Object.entries(adivinhos)) {
    const taxa = ps.filter((p) => f(p) === p.correta).length / ps.length;
    assert.ok(taxa <= 0.35, nome + ': ' + taxa.toFixed(2));
  }
  const jaccard = (a, b) => { const i = [...a].filter((k) => b.has(k)).length; const u = new Set([...a, ...b]).size; return u ? i / u : 0; };
  const acerto = (sc, certa) => { const m = Math.max(...sc); const topo = sc.map((v, i) => i).filter((i) => sc[i] > m - 1e-9); return topo.includes(certa) ? 1 / topo.length : 0; };
  const medoide = ps.reduce((n, p) => { const W = p.opcoes.map(palavras); return n + acerto(W.map((w, i) => W.reduce((s, x, j) => s + (j === i ? 0 : jaccard(w, x)), 0)), p.correta); }, 0) / ps.length;
  assert.ok(medoide <= 0.35, 'medoide por palavras (Jaccard): ' + medoide.toFixed(3));
});

test('as perguntas de escolha não se adivinham pelo eco do enunciado nem por qualificadores de um só lado (≤ 0,35)', () => {
  const ps = escolhas();
  const palavras = (t) => new Set(t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').match(/[a-z0-9]{3,}/g) || []);
  const VAZIAS = new Set(('que com dos das por para uma uns umas num numa nos nas aos sem mais muito pouco cada este esta esse essa isto '
    + 'qual quais como onde quando seu sua seus suas ele ela eles elas ser sao foi era ter tem tinha sobre entre ate desde pela pelo pelas '
    + 'pelos ainda tambem nao sim').split(' '));
  const conteudo = (t) => new Set([...palavras(t)].filter((w) => !VAZIAS.has(w)).map((w) => w.slice(0, 5)));
  const jaccard = (a, b) => { const i = [...a].filter((k) => b.has(k)).length; const u = new Set([...a, ...b]).size; return u ? i / u : 0; };
  const comuns = (a, b) => [...a].filter((k) => b.has(k)).length;
  const acerto = (sc, certa) => { const m = Math.max(...sc); const topo = sc.map((v, i) => i).filter((i) => sc[i] > m - 1e-9); return topo.includes(certa) ? 1 / topo.length : 0; };
  const variantes = {
    'contagem, todas as palavras': [palavras, comuns], 'contagem, palavras de conteúdo': [conteudo, comuns],
    'Jaccard, todas as palavras': [palavras, jaccard], 'Jaccard, palavras de conteúdo': [conteudo, jaccard],
  };
  for (const [nome, [w, f]] of Object.entries(variantes)) {
    const taxa = ps.reduce((n, p) => { const E = w(p.enunciado); return n + acerto(p.opcoes.map((o) => f(w(o), E)), p.correta); }, 0) / ps.length;
    assert.ok(taxa <= 0.35, 'eco do enunciado (' + nome + '): ' + taxa.toFixed(3));
  }
  const QUAL = /(?<!\p{L})(só|apenas|também|todos|nenhum|mas)(?!\p{L})/iu;
  const taxaQ = ps.reduce((n, p) => {
    const com = p.opcoes.map((o, i) => i).filter((i) => QUAL.test(p.opcoes[i]));
    return n + (com.length && com.length < p.opcoes.length && com.includes(p.correta) ? 1 / com.length : 0);
  }, 0) / ps.length;
  assert.ok(taxaQ <= 0.35, 'qualificadores de um só lado: ' + taxaQ.toFixed(3));
  for (const p of ps) {
    const E = conteudo(p.enunciado);
    const com = p.opcoes.map((o, i) => i).filter((i) => [...conteudo(p.opcoes[i])].some((k) => E.has(k)));
    assert.ok(!(com.length === 1 && com[0] === p.correta), p.id + ': só a opção certa repete o enunciado');
  }
});

test('nenhuma opção se destaca pelo comprimento (0,8 a 1,25 da média das outras) e nenhuma contém outra', () => {
  for (const p of escolhas()) {
    const L = p.opcoes.map((o) => o.length);
    L.forEach((x, i) => {
      const outras = L.filter((y, j) => j !== i);
      const razao = x / (outras.reduce((a, b) => a + b, 0) / outras.length);
      assert.ok(razao >= 0.8 && razao <= 1.25, p.id + ' opção ' + i + ': ' + razao.toFixed(2) + ' (' + L.join(' ') + ')');
    });
    p.opcoes.forEach((o, i) => p.opcoes.forEach((x, j) => {
      if (i !== j) assert.ok(!o.includes(x.replace(/[.…]$/, '')), p.id + ': a opção ' + i + ' contém a ' + j);
    }));
  }
});

test('as V/F não se adivinham respondendo sempre o mesmo (≤ 0,6)', () => {
  const vf = subtemas().flatMap((s) => s.quiz).filter((p) => p.tipo === 'vf');
  assert.ok(vf.length >= 4);
  assert.ok(vf.filter((p) => p.correta === false).length / vf.length <= 0.6);
  assert.ok(vf.filter((p) => p.correta === true).length / vf.length <= 0.6);
});

test('texto visível: sem identificadores internos nem palavras sem acento; sem «sem aspas» no destaque', () => {
  for (const s of subtemas()) {
    const t = JSON.stringify([s.titulo, s.essencial, s.resumo, s.quiz.map((p) => [p.enunciado, p.opcoes, p.explicacao, (p.errosTipicos || []).map((e) => e.explicacao)])]);
    assert.ok(!/Manual\.|[a-z][A-Z][a-z]|[a-z]_[a-z]/.test(t.replace(/"codigo":"[^"]*"/g, '')), s.id + ': identificador interno');
    const sem = t.match(/(?<![\p{L}-])(sao|nao|ate|tambem|ja|voce|ordem?s? foneticas?|sincope|epentese|aferese|apocope|assimilacao|dissimilacao|metatese|sonorizacao|palatalizacao|vocalizacao|nasalizacao|portugues|etimos?|semantic[ao]s?|geografica|lingua|origem romanica|romanica)(?![\p{L}])/giu);
    assert.deepEqual(sem, null, s.id + ': ' + sem);
  }
});

test('terminologia: processos e termos fixos do subtema', () => {
  const p = tudo(porId()['processos-fonologicos']);
  for (const n of ['desnasalização', 'prótese', 'epêntese', 'aférese', 'síncope', 'apócope']) assert.ok(p.includes(n), n);
  const e = tudo(porId()['etimo-semantica']);
  for (const n of ['via popular', 'via erudita', 'divergentes', 'convergentes', 'alargamento', 'restrição', 'étimo']) assert.ok(e.includes(n), n);
  const o = tudo(porId()['origem-portugues']);
  for (const n of ['substrato', 'superstrato', 'latim vulgar', 'CPLP', 'galego-português']) assert.ok(o.includes(n), n);
  // os destaques com aspas: «**…**» uma só vez no enunciado
  for (const q of subtemas().flatMap((s) => s.quiz)) {
    for (const m of q.enunciado.matchAll(/«\*\*([^*]+)\*\*»/g)) assert.equal([...q.enunciado.matchAll(new RegExp('(?<!\\p{L})' + m[1] + '(?!\\p{L})', 'gu'))].length, 1, q.id + ': destaque repetido');
  }
});
