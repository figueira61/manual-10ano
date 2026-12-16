const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { carregar } = require('./ajuda.js');

const RAIZ = path.join(__dirname, '..');
const existeFicheiro = (c) => fs.existsSync(path.join(RAIZ, c));

// Subtemas esperados do tema «gramatica» (o índice real é verificado contra esta lista de ids e títulos).
const SUBTEMAS = [
  { id: 'origem-portugues', titulo: 'Origem e evolução do português', palavras: ['latim vulgar', 'substrato', 'superstrato', 'galego-português', 'CPLP', 'crioulo'] },
  { id: 'processos-fonologicos', titulo: 'Processos fonológicos', palavras: ['prótese', 'epêntese', 'aférese', 'síncope', 'apócope', 'sonorização', 'palatalização'] },
  { id: 'etimo-semantica', titulo: 'Étimo e valores semânticos', palavras: ['étimo', 'divergentes', 'convergentes', 'via popular', 'via erudita', 'alargamento'] },
  { id: 'funcoes-sintaticas', titulo: 'Funções sintáticas', palavras: ['sujeito', 'predicado', 'complemento direto', 'complemento indireto', 'complemento oblíquo', 'modificador do grupo verbal'] },
  { id: 'oracoes', titulo: 'Divisão e classificação de orações', palavras: ['oração', 'subordinante', 'coordenada', 'subordinada', 'completiva', 'relativa'] },
  { id: 'coesao-anafora', titulo: 'Anáfora e coesão', palavras: ['anáfora', 'antecedente', 'coesão', 'catáfora', 'elipse', 'hiperonímia'] },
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

test('o validador não dá erros com o índice real e as 5 frases AE todas cobertas', () => {
  const { Manual, tema } = carregarTudo();
  delete require.cache[require.resolve('../tools/validar-conteudos.js')];
  const { validar } = require('../tools/validar-conteudos.js');
  const disc = Manual.indice.find((x) => x.id === 'port');
  assert.deepEqual(validar({ indice: [disc], temas: { port: [tema] }, ae: { port: Manual.ae.port }, existeFicheiro }), []);
  assert.deepEqual(tema.subtemas.map((s) => [s.id, s.titulo]), SUBTEMAS.map((s) => [s.id, s.titulo]));
  // sem as frases 3 e 5 (por exemplo, sem os subtemas da Task 5) o validador queixava-se
  const sem5 = { ...tema, subtemas: tema.subtemas.slice(0, 3) };
  const erros = validar({ indice: [{ ...disc, temas: [{ ...disc.temas[0], subtemas: SUBTEMAS.slice(0, 3) }] }], temas: { port: [sem5] }, ae: { port: Manual.ae.port }, existeFicheiro });
  assert.equal(erros.length, 2, erros.join(' | '));
});

test('o índice publicado tem port disponível, com o tema gramatica e os 6 subtemas pela ordem da spec', () => {
  const { Manual } = carregarTudo();
  const d = Manual.indice.find((x) => x.id === 'port');
  assert.equal(d.disponivel, true);
  assert.deepEqual(d.porFazer, ['Poesia trovadoresca', 'Fernão Lopes, Crónica de D. João I', 'Escrita']);
  assert.deepEqual(d.temas.map((t) => [t.id, t.titulo]), [['gramatica', 'Gramática']]);
  assert.deepEqual(d.temas[0].subtemas.map((s) => [s.id, s.titulo]), SUBTEMAS.map((s) => [s.id, s.titulo]));
});

test('as palavras do índice encontram sujeito, complemento direto, síncope, oração relativa e anáfora', () => {
  const { Manual } = carregarTudo();
  const subs = Manual.indice.find((x) => x.id === 'port').temas[0].subtemas;
  assert.ok(subs.every((s) => Array.isArray(s.palavras) && s.palavras.length));
  const tem = (txt) => subs.some((s) => s.palavras.some((p) => p.toLowerCase() === txt));
  for (const w of ['sujeito', 'complemento direto', 'síncope', 'oração relativa', 'anáfora']) assert.ok(tem(w), w);
});

test('a pesquisa (Manual.pesquisa.procurar) encontra os termos que a aluna procura, no subtema certo', () => {
  const M = carregar('js/nucleo.js', 'js/router.js', 'js/pesquisa.js', 'conteudos/indice.js');
  const esperado = {
    adversativa: 'oracoes', copulativa: 'oracoes', conclusiva: 'oracoes', disjuntiva: 'oracoes', conector: 'oracoes',
    apositivo: 'funcoes-sintaticas', restritivo: 'funcoes-sintaticas', 'redução vocálica': 'processos-fonologicos',
  };
  for (const [termo, sub] of Object.entries(esperado)) {
    const r = M.pesquisa.procurar(M.indice, termo);
    assert.ok(JSON.stringify(r).includes('"' + sub + '"') || JSON.stringify(r).includes(sub), termo + ' não encontra o subtema ' + sub + ': ' + JSON.stringify(r).slice(0, 200));
  }
});

test('cada subtema tem minutos, essencial, resumo, quadro-síntese, 4–6 perguntas e a sua frase AE (as 5 ficam cobertas)', () => {
  const { Manual } = carregarTudo();
  const f = Manual.ae.port;
  const s = porId();
  assert.deepEqual(s['origem-portugues'].ae, [f[0]]);
  assert.deepEqual(s['processos-fonologicos'].ae, [f[1]]);
  assert.deepEqual(s['etimo-semantica'].ae, [f[3]]);
  assert.deepEqual(s['funcoes-sintaticas'].ae, [f[2]]);
  assert.deepEqual(s.oracoes.ae, [f[2]]);
  assert.deepEqual(s['coesao-anafora'].ae, [f[4]]);
  assert.deepEqual([...new Set(subtemas().flatMap((x) => x.ae))].sort(), [...f].sort());
  for (const x of subtemas()) {
    assert.ok(x.minutos > 0 && x.essencial.length >= 5 && x.resumo.length >= 4, x.id);
    assert.ok(x.essencial.some((b) => b.tipo === 'quadro'), x.id + ': sem quadro');
    assert.ok(x.quiz.length >= 4 && x.quiz.length <= 6, x.id + ': ' + x.quiz.length + ' perguntas');
    // sem figuras na gramática; o único esquema é o quadro de funções, na página das funções sintáticas
    const esq = x.essencial.filter((b) => b.tipo === 'esquema');
    if (x.id === 'funcoes-sintaticas') {
      assert.equal(esq.length, 1);
      assert.equal(esq[0].id, 'pt-funcoes');
      assert.ok(existeFicheiro('esquemas/port/pt-funcoes.js'));
      assert.ok(esq[0].legenda.length > 40);
    } else assert.equal(esq.length, 0, x.id + ': sem figuras nem esquemas');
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
  assert.ok(vf.length >= 7);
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
  const fs5 = tudo(porId()['funcoes-sintaticas']);
  for (const n of ['sujeito', 'predicado', 'vocativo', 'modificador de frase', 'complemento direto', 'complemento indireto', 'complemento oblíquo', 'complemento agente da passiva', 'predicativo do sujeito', 'predicativo do complemento direto', 'modificador do grupo verbal', 'complemento do nome', 'complemento do adjetivo', 'modificador do nome restritivo', 'modificador do nome apositivo', 'nulo subentendido', 'nulo indeterminado', 'nulo expletivo', 'grupo adjetival']) assert.ok(fs5.includes(n), n);
  const or5 = tudo(porId().oracoes);
  for (const n of ['subordinante', 'copulativa', 'adversativa', 'disjuntiva', 'conclusiva', 'explicativa', 'completiva', 'relativa', 'restritiva', 'causal', 'final', 'temporal', 'concessiva', 'condicional', 'consecutiva', 'comparativa', 'tão', 'tanto', 'tal', 'infinitivo', 'gerúndio', 'particípio']) assert.ok(or5.includes(n), n);
  const an5 = tudo(porId()['coesao-anafora']);
  for (const n of ['anáfora', 'antecedente', 'coesão', 'progressão', 'catáfora', 'pronominal', 'repetição', 'sinonímia', 'hiperonímia', 'hiponímia', 'expressão nominal', 'elipse']) assert.ok(an5.includes(n), n);
  // os destaques com aspas: «**…**» uma só vez no enunciado
  for (const q of subtemas().flatMap((s) => s.quiz)) {
    for (const m of q.enunciado.matchAll(/«\*\*([^*]+)\*\*»/g)) assert.equal([...q.enunciado.matchAll(new RegExp('(?<!\\p{L})' + m[1] + '(?!\\p{L})', 'gu'))].length, 1, q.id + ': destaque repetido');
  }
});

// ---------- Task 5: funções sintáticas, orações e anáfora (tudo verificado contra os corpora) ----------
const semPont = (t) => t.replace(/[,.;:!?]+$/, '');
const textosDoCorpus = (P) => [...P.frases.map((f) => f.texto), ...P.complexas.map((c) => c.texto), ...P.anaforas.map((a) => a.texto)];
const achaFraseTexto = (P, texto) => P.frases.find((f) => f.texto === texto) || P.complexas.find((c) => c.texto === texto) || null;
// todas as cadeias de texto de um subtema (essencial, resumo e quiz)
function cadeias(s) {
  const out = [];
  const visita = (v) => { if (typeof v === 'string') out.push(v); else if (Array.isArray(v)) v.forEach(visita); else if (v && typeof v === 'object') Object.values(v).forEach(visita); };
  visita([s.essencial, s.resumo, s.quiz]);
  return out;
}
const PERMITIDOS = ['O Pedro ofereceu-o à Rita', 'O Pedro ofereceu-lhe um livro', 'Ele quer sair', 'para eles estudarem', 'o qual', 'a qual', 'o quê', 'falta de sujeito', 'A Ana é-o', 'O Pedro ofereceu à Rita'];

test('Task 5: todo texto entre «» das 3 páginas novas é uma frase do corpus (com pontuação final) ou um fragmento do corpus', () => {
  const { P } = carregarTudo();
  const corpus = textosDoCorpus(P);
  const minus = corpus.map((t) => t.toLowerCase());
  let nFrases = 0;
  // as definições e os testes de FUNCOES (copiados para os quadros) já têm teste próprio
  const deFuncoes = new Set(P.FUNCOES.flatMap((x) => [x.definicao, x.teste]));
  // as opções dos itens aparecem entre «» nas explicações dos erros
  const opcoesDoQuiz = new Set(subtemas().flatMap((s) => s.quiz).flatMap((q) => q.opcoes || []));
  for (const id of ['funcoes-sintaticas', 'oracoes', 'coesao-anafora']) {
    for (const c of cadeias(porId()[id])) {
      if (deFuncoes.has(c)) continue;
      for (const m of semNegrito([...opcoesDoQuiz].reduce((acc, o) => acc.split("«" + o + "»").join(""), c)).matchAll(/«([^»]+)»/g)) {
        const x = m[1].trim();
        if (x.includes('…') || /^\S+$/.test(x) || P.FUNCOES.some((f) => f.nome === x) || opcoesDoQuiz.has(x) || x.startsWith('subordinada ') || x.startsWith('coordenada ')) continue;
        const palavras = x.split(/\s+/).length;
        if (/[.!?]$/.test(x) && palavras >= 3) {
          assert.ok(corpus.includes(x), id + ': frase fora do corpus: ' + x);
          nFrases++;
        } else if (palavras >= 2 && !/[?]$/.test(x)) {
          assert.ok(PERMITIDOS.includes(x) || minus.some((t) => t.includes(x.toLowerCase())), id + ': fragmento fora do corpus: ' + x);
        }
      }
    }
  }
  assert.ok(nFrases >= 25, 'poucas frases do corpus: ' + nFrases);
});

test('funções: os quadros usam as definições e os testes de FUNCOES, uma linha por função, por nível', () => {
  const { P } = carregarTudo();
  const qs = quadros('funcoes-sintaticas');
  const porNivel = { frase: [], 'grupo verbal': [], 'grupo nominal': [] };
  for (const q of qs) {
    if (q.cabecalho[0] !== 'Função') continue;
    for (const l of q.linhas) {
      const f = P.FUNCOES.find((x) => x.nome === semNegrito(l[0]));
      assert.ok(f, 'função fora de FUNCOES: ' + l[0]);
      assert.equal(l[1], f.definicao);
      assert.equal(l[2], f.teste);
      porNivel[f.nivel].push(f.nome);
    }
  }
  assert.deepEqual(porNivel.frase, P.FUNCOES.filter((f) => f.nivel === 'frase').map((f) => f.nome));
  assert.deepEqual(porNivel['grupo verbal'], P.FUNCOES.filter((f) => f.nivel === 'grupo verbal').map((f) => f.nome));
  assert.deepEqual(porNivel['grupo nominal'], P.FUNCOES.filter((f) => f.nivel === 'grupo nominal').map((f) => f.nome));
  assert.equal(P.FUNCOES.length, 15);
});

test('funções: os tipos de sujeito têm exemplos do corpus com a análise certa', () => {
  const { P } = carregarTudo();
  const q = quadros('funcoes-sintaticas').find((x) => x.cabecalho[0] === 'Tipo de sujeito');
  const nulo = { simples: null, composto: null, 'nulo subentendido': 'subentendido', 'nulo indeterminado': 'indeterminado', 'nulo expletivo': 'expletivo' };
  assert.deepEqual(q.linhas.map((l) => semNegrito(l[0])), Object.keys(nulo));
  for (const l of q.linhas) {
    const tipo = semNegrito(l[0]);
    const txt = l[2].replace(/^«|»$/g, '');
    const fr = achaFraseTexto(P, semNegrito(txt));
    assert.ok(fr && P.frases.includes(fr), 'frase fora do corpus: ' + txt);
    assert.equal(fr.sujeitoNulo, nulo[tipo], tipo);
    const dest = txt.match(/\*\*([^*]+)\*\*/);
    if (nulo[tipo] === null) {
      assert.equal(P.funcaoDe(fr.id, dest[1]), 'sujeito', tipo);
      assert.equal(/\se\s/.test(dest[1]), tipo === 'composto', tipo);
    } else assert.equal(dest, null);
  }
});

test('funções: os exemplos resolvidos dão as funções do corpus (por outro caminho: funcaoDe)', () => {
  const { P } = carregarTudo();
  const nomes = P.FUNCOES.map((f) => f.nome);
  const ex = porId()['funcoes-sintaticas'].essencial.filter((b) => b.tipo === 'exemplo');
  assert.equal(ex.length, 2);
  for (const b of ex) {
    const texto = b.enunciado.match(/«([^»]+)»/)[1];
    const fr = achaFraseTexto(P, texto);
    assert.ok(fr, texto);
    let n = 0;
    for (const l of b.resolucao) for (const m of l.matchAll(/\*\*([^*]+)\*\* \(([^)]+)\)/g)) {
      if (!nomes.includes(m[2])) continue;
      assert.equal(P.funcaoDe(fr.id, m[1]), m[2], texto + ': ' + m[1]);
      n++;
    }
    assert.ok(n >= 3, texto);
    assert.ok(b.resolucao[b.resolucao.length - 1].startsWith('Resposta:'));
  }
});

test('funções: os itens destacam um constituinte do corpus, a opção certa é a sua função e os distratores nunca a podem ser', () => {
  const { P } = carregarTudo();
  const qs = porId()['funcoes-sintaticas'].quiz;
  assert.equal(qs.length, 6);
  const alvos = new Set();
  for (const q of qs) {
    const frase = q.enunciado.match(/«([^»]+)»/)[1];
    const bold = [...frase.matchAll(/\*\*([^*]+)\*\*/g)].map((m) => m[1]);
    assert.equal(bold.length, 1, q.id);
    const limpa = semNegrito(frase);
    const fr = P.frases.find((f) => f.texto === limpa);
    assert.ok(fr, q.id + ': frase fora do corpus');
    assert.equal(limpa.split(bold[0]).length - 1, 1, q.id + ': destaque repetido na frase');
    const funcoes = (opcao) => opcao.split(' (')[0].toLowerCase();
    assert.equal(funcoes(q.opcoes[q.correta]), P.funcaoDe(fr.id, bold[0]), q.id);
    const k = fr.constituintes.find((c) => semPont(c.t) === bold[0]) || fr.constituintes.flatMap((c) => c.internos || []).find((c) => semPont(c.t) === bold[0]);
    assert.ok(k && !k.ambiguo, q.id + ': constituinte ambíguo ou inexistente');
    q.opcoes.forEach((o, i) => {
      if (i === q.correta) return;
      assert.ok(P.FUNCOES.some((f) => f.nome === funcoes(o)), q.id + ': distrator que não é função: ' + o);
      assert.notEqual(funcoes(o), P.funcaoDe(fr.id, bold[0]));
      assert.ok(!(k.alternativas || []).includes(funcoes(o)), q.id + ': distrator é alternativa');
    });
    alvos.add(P.funcaoDe(fr.id, bold[0]));
  }
  // cobrem os erros típicos da spec: CI/CD, oblíquo/modificador, predicativo, apositivo/restritivo, MF/MGV, complemento do adjetivo
  for (const n of ['complemento direto', 'predicativo do sujeito', 'complemento oblíquo', 'modificador do nome apositivo', 'modificador de frase', 'complemento do adjetivo']) assert.ok(alvos.has(n), n);
});

test('funções: o critério do modificador de frase, o grupo adjetival e as divergências estão na página', () => {
  const t = semNegrito(tudo(porId()['funcoes-sintaticas']));
  assert.ok(t.includes('não responde a «Quando?», «Onde?», «Como?»; comenta a frase toda'));
  assert.ok(/complemento do adjetivo[^.]*grupo adjetival|grupo adjetival[^.]*complemento do adjetivo/.test(t));
  assert.ok(t.includes('os manuais divergem') && t.includes('Estes casos não entram nos exercícios'));
  assert.ok(t.includes('Os alunos viajaram para Paris.'));
  const { P } = carregarTudo();
  assert.ok(P.frases.find((f) => f.texto === 'Os alunos viajaram para Paris.').constituintes.some((c) => c.ambiguo));
  for (const s of ['substituição pronominal', 'passiva', 'pergunta', 'deslocação', 'eliminação']) assert.ok(t.toLowerCase().includes(s), s);
});

// ---------- orações ----------
const TIPO_LINHA = {
  copulativa: 'coordenada copulativa', adversativa: 'coordenada adversativa', disjuntiva: 'coordenada disjuntiva', conclusiva: 'coordenada conclusiva',
  explicativa: 'coordenada explicativa', completiva: 'subordinada substantiva completiva', relativa: 'subordinada substantiva relativa',
  causal: 'subordinada adverbial causal', final: 'subordinada adverbial final', temporal: 'subordinada adverbial temporal',
  concessiva: 'subordinada adverbial concessiva', condicional: 'subordinada adverbial condicional', consecutiva: 'subordinada adverbial consecutiva',
  comparativa: 'subordinada adverbial comparativa',
};

test('orações: cada tipo tem os conectores do corpus e um exemplo cuja oração destacada tem esse tipo no corpus', () => {
  const { P } = carregarTudo();
  const qs = quadros('oracoes').filter((q) => q.cabecalho[0] === 'Tipo');
  assert.equal(qs.length, 4);
  const [coord, subst, adj, adv] = qs;
  assert.deepEqual(coord.linhas.map((l) => semNegrito(l[0])), ['copulativa', 'adversativa', 'disjuntiva', 'conclusiva', 'explicativa']);
  assert.deepEqual(subst.linhas.map((l) => semNegrito(l[0]).replace(/ \(.*\)$/, '')), ['completiva', 'relativa']);
  assert.deepEqual(adj.linhas.map((l) => semNegrito(l[0])), ['restritiva', 'explicativa']);
  assert.deepEqual(adv.linhas.map((l) => semNegrito(l[0])), ['causal', 'final', 'temporal', 'concessiva', 'condicional', 'consecutiva', 'comparativa']);
  const completo = (nome, grupo) => (grupo === adj ? 'subordinada adjetiva relativa ' + nome : TIPO_LINHA[nome]);
  for (const [grupo, linhas] of [[coord, coord.linhas], [subst, subst.linhas], [adj, adj.linhas], [adv, adv.linhas]]) {
    for (const l of linhas) {
      const nome = semNegrito(l[0]).replace(/ \(.*\)$/, '');
      const tipo = completo(nome, grupo);
      const dest = l[2].match(/\*\*([^*]+)\*\*/)[1];
      const frase = l[2].replace(/^«/, '').replace(/».*$/, '');
      const cx = achaFraseTexto(P, semNegrito(frase));
      assert.ok(cx && P.complexas.includes(cx), 'frase fora do corpus: ' + frase);
      assert.equal(P.classeDe(cx.id, dest), tipo, nome + ': ' + dest);
      // conectores da linha: os do corpus para esse tipo estão todos na célula
      const dosCorpus = new Set(P.complexas.flatMap((c) => c.oracoes.filter((o) => o.tipo === tipo).map((o) => o.conector)));
      for (const k of dosCorpus) assert.ok(l[1].includes(k), nome + ': falta o conector ' + k);
      const antec = l[2].match(/antecedente: ([^)]+)\)/);
      if (antec) assert.equal(cx.oracoes.find((o) => semPont(o.t) === dest).antecedente, antec[1]);
    }
  }
  // as relativas substantivas não têm antecedente e as adjetivas têm
  for (const c of P.complexas) for (const o of c.oracoes) assert.equal(Boolean(o.antecedente), o.tipo.startsWith('subordinada adjetiva'), c.id);
});

test('orações: exemplo resolvido, contagem e orações não finitas', () => {
  const { P } = carregarTudo();
  const b = porId().oracoes.essencial.find((x) => x.tipo === 'exemplo');
  const cx = achaFraseTexto(P, b.enunciado.match(/«([^»]+)»/)[1]);
  assert.ok(cx && cx.id);
  assert.equal(P.contarOracoes(cx.id), 2);
  assert.ok(b.resolucao[0].includes('duas orações'));
  for (const l of b.resolucao) for (const m of l.matchAll(/\*\*([^*]+)\*\* \(([^)]+)\)/g)) {
    const o = cx.oracoes.find((x) => semPont(x.t) === m[1]);
    assert.ok(o, m[1]);
    assert.equal(o.tipo, m[2]);
  }
  const t = semNegrito(tudo(porId().oracoes));
  assert.equal(P.contarOracoes(P.frases.find((f) => f.texto === 'O Pedro tem estudado muito.').id), 1);
  assert.ok(t.includes('O Pedro tem estudado muito.') && t.includes('Quando chegou, jantou.'));
  assert.equal(P.contarOracoes(P.complexas.find((c) => c.texto === 'Quando chegou, jantou.').id), 2);
  // não finitas: explicadas, nunca em itens de contagem; infinitivo flexionado nunca como infinitivo simples
  assert.ok(/orações não finitas/i.test(t) && t.includes('infinitivo') && t.includes('gerúndio') && t.includes('particípio'));
  assert.ok(t.includes('nenhum exercício de contar ou de dividir orações depende delas'));
  assert.ok(!/estudares/.test(t));
  assert.ok(/infinitivo flexionado/.test(t));
  assert.ok(!/infinitivo (simples|impessoal)/.test(t));
  // consecutivas com o correlativo; «coordenada» neutra
  for (const k of ['tão', 'tanto', 'tal']) assert.ok(t.includes(k), k);
  assert.ok(t.includes('tão … que') && t.includes('tanto … que') && t.includes('tal … que'));
  assert.ok(t.includes('nome a confirmar com o manual'));
  // explicativa vs causal: o critério está explicado
  assert.ok(/justifica o que acabaste de dizer/.test(t) && /não passa para o início/.test(t) && /pode vir antes/.test(t));
});

test('orações: os itens batem com o corpus (contagem, classificação e V/F) e nenhum é uma frase só com orações não finitas', () => {
  const { P } = carregarTudo();
  const qs = porId().oracoes.quiz;
  const NUM = { Uma: 1, Duas: 2, 'Três': 3 };
  const q1 = qs[0];
  const f1 = q1.enunciado.match(/«([^»]+)»/)[1];
  const fr1 = achaFraseTexto(P, f1);
  assert.ok(fr1);
  assert.equal(NUM[q1.opcoes[q1.correta].split(' ')[0]], P.contarOracoes(fr1.id));
  const alvos = [];
  for (const q of qs.filter((x) => x.tipo === 'escolha' && x.id !== 'oracoes-q01')) {
    const frase = q.enunciado.match(/«([^»]+)»/)[1];
    const bold = frase.match(/\*\*([^*]+)\*\*/)[1];
    const cx = achaFraseTexto(P, semNegrito(frase));
    assert.ok(cx && P.complexas.includes(cx), q.id);
    assert.equal(semNegrito(frase).split(bold).length - 1, 1, q.id + ': destaque repetido');
    const tipo = P.classeDe(cx.id, bold);
    assert.equal(q.opcoes[q.correta].toLowerCase(), tipo, q.id);
    for (const o of q.opcoes) if (o !== q.opcoes[q.correta]) assert.notEqual(o.toLowerCase(), tipo);
    alvos.push(tipo);
  }
  // as opções erradas são classificações reais do corpus
  const tipos = new Set(P.complexas.flatMap((c) => c.oracoes.map((o) => o.tipo)));
  for (const q of qs.filter((x) => x.tipo === 'escolha' && x.id !== 'oracoes-q01')) for (const o of q.opcoes) assert.ok(tipos.has(o.toLowerCase()), o);
  for (const k of ['subordinada adjetiva relativa restritiva', 'subordinada adverbial consecutiva', 'coordenada conclusiva', 'subordinada substantiva completiva']) assert.ok(alvos.includes(k), k);
  // V/F: Quem estuda
  const vf = qs.find((q) => q.tipo === 'vf');
  assert.equal(vf.correta, true);
  assert.equal(P.classeDe('c40', 'Quem estuda'), 'subordinada substantiva relativa');
  assert.equal(P.complexas.find((c) => c.id === 'c40').oracoes[0].antecedente, undefined);
  assert.ok(vf.enunciado.includes(P.complexas.find((c) => c.id === 'c40').texto));
});

// ---------- anáfora ----------
test('anáfora: cada exemplo do quadro é um texto do corpus, com a mesma expressão, antecedente e tipo; sete tipos', () => {
  const { P } = carregarTudo();
  const q = quadros('coesao-anafora')[0];
  assert.deepEqual(q.linhas.map((l) => semNegrito(l[0])), ['pronominal', 'repetição', 'sinonímia', 'hiperonímia', 'hiponímia', 'expressão nominal', 'elipse']);
  for (const l of q.linhas) {
    const frase = l[2].replace(/^«|»$/g, '');
    const a = P.anaforas.find((x) => x.texto === semNegrito(frase));
    assert.ok(a, 'texto fora do corpus: ' + frase);
    assert.equal(a.expressao, frase.match(/\*\*([^*]+)\*\*/)[1]);
    assert.equal(a.antecedente, l[3]);
    assert.equal(a.tipo, semNegrito(l[0]));
    assert.equal(a.catafora, false);
  }
  const cat = P.anaforas.find((a) => a.catafora && a.texto === 'Quando ele chegou a casa, o Rui estava cansado.');
  assert.ok(cat && cat.expressao === 'ele' && cat.antecedente === 'o Rui');
  assert.ok(semNegrito(tudo(porId()['coesao-anafora'])).includes(cat.texto));
});

test('anáfora: o exemplo resolvido e os itens batem com o corpus', () => {
  const { P } = carregarTudo();
  const s = porId()['coesao-anafora'];
  const b = s.essencial.find((x) => x.tipo === 'exemplo');
  const a = P.anaforas.find((x) => x.id === 'an-nom-2');
  assert.ok(b.enunciado.includes(a.texto));
  assert.ok(b.resolucao.join(' ').includes('**' + a.expressao + '**') && b.resolucao.join(' ').includes('**' + a.antecedente + '**'));
  assert.ok(b.resolucao[b.resolucao.length - 1].includes('expressão nominal'));
  const info = (q) => {
    const frase = q.enunciado.match(/«([^»]+)»/)[1];
    const bold = frase.match(/\*\*([^*]+)\*\*/)[1];
    const texto = semNegrito(frase);
    assert.equal(texto.split(bold).length - 1, 1, q.id + ': destaque repetido');
    const an = P.anaforas.find((x) => x.texto === texto && x.expressao === bold);
    assert.ok(an, q.id + ': fora do corpus');
    return an;
  };
  const q = Object.fromEntries(s.quiz.map((x) => [x.id.slice(-3), x]));
  const certa = (x) => x.opcoes[x.correta].toLowerCase();
  assert.ok(certa(q.q01).startsWith(info(q.q01).antecedente.toLowerCase() + ' ('));
  for (const o of q.q01.opcoes) if (o !== q.q01.opcoes[q.q01.correta]) assert.ok(!o.toLowerCase().startsWith(info(q.q01).antecedente.toLowerCase() + ' ('), o);
  for (const k of ['q02', 'q03', 'q04']) {
    const an = info(q[k]);
    assert.equal(certa(q[k]), 'anáfora por ' + an.tipo, k);
    for (const o of q[k].opcoes) if (o !== q[k].opcoes[q[k].correta]) assert.ok(!o.toLowerCase().endsWith(an.tipo), o);
  }
  const an6 = info(q.q06);
  assert.equal(an6.tipo, 'expressão nominal');
  // o antecedente é a primeira frase toda (e não só um dos seus nomes)
  assert.equal(an6.antecedente + '.', an6.texto.split('. ')[0] + '.');
  assert.ok(certa(q.q06).startsWith('toda a primeira frase'));
  const an5 = info(q.q05);
  assert.equal(an5.catafora, true);
  assert.equal(q.q05.correta, true);
  // os tipos pedidos nos itens: sinonímia, hiponímia, elipse
  assert.deepEqual(['q02', 'q03', 'q04'].map((k) => info(q[k]).tipo), ['sinonímia', 'hiponímia', 'elipse']);
});

// A ordem e o comprimento das opções dos itens da Task 5 estão calibrados: os adivinhos de forma e de posição valem ≤ 0,35 também só
// nestes itens (e não apenas no conjunto do tema). Mexer nas opções obriga a reverificar.
test('Task 5: os adivinhos de forma e de posição, só nos itens das 3 páginas novas, ≤ 0,35', () => {
  const ps = subtemas().filter((s) => ['funcoes-sintaticas', 'oracoes', 'coesao-anafora'].includes(s.id)).flatMap((s) => s.quiz).filter((p) => p.tipo === 'escolha');
  assert.equal(ps.length, 16);
  const argmax = (xs) => xs.indexOf(Math.max(...xs));
  const por = (p) => p.opcoes.map((o, i) => i).sort((a, b) => p.opcoes[a].length - p.opcoes[b].length || a - b);
  const desvio = (p) => {
    const L = p.opcoes.map((o) => o.length);
    return argmax(L.map((x, i) => { const r = L.filter((y, j) => j !== i); return Math.abs(x - r.reduce((a, b) => a + b, 0) / r.length); }));
  };
  const adivinhos = {
    'mais longa': (p) => argmax(p.opcoes.map((o) => o.length)),
    'mais curta': (p) => p.opcoes.map((o) => o.length).indexOf(Math.min(...p.opcoes.map((o) => o.length))),
    '2.ª por comprimento': (p) => por(p)[1],
    '3.ª por comprimento': (p) => por(p)[2],
    'afastada da média': desvio,
    'sem a fora do padrão, a mais curta': (p) => por(p).filter((i) => i !== desvio(p))[0],
    'sem a fora do padrão, a mais longa': (p) => por(p).filter((i) => i !== desvio(p)).pop(),
    primeira: () => 0,
    segunda: () => 1,
    terceira: () => 2,
    'última': (p) => p.opcoes.length - 1,
  };
  for (const [nome, f] of Object.entries(adivinhos)) {
    const taxa = ps.filter((p) => f(p) === p.correta).length / ps.length;
    assert.ok(taxa <= 0.35, nome + ': ' + taxa.toFixed(3));
  }
});

test('Task 5: as opções dos itens de funções têm glosas paralelas (todas com glosa entre parênteses) e a explicação do predicativo diz «o» invariável', () => {
  const qs = porId()['funcoes-sintaticas'].quiz;
  for (const q of qs) for (const o of q.opcoes) assert.match(o, /^[A-ZÁ][^()]+ \([^()]+\)$/, q.id + ': ' + o);
  const q2 = qs[1];
  assert.ok(/«o» invariável/.test(q2.explicacao) && /A Ana é-o/.test(q2.explicacao));
  assert.ok(!/não se substitui por «o» nem por «a»/.test(tudo(porId()['funcoes-sintaticas'])));
  // a elipse não é definida no enunciado
  const e = porId()['coesao-anafora'].quiz.find((q) => q.id === 'coesao-anafora-q04').enunciado;
  assert.ok(!/não está escrito|sujeito/.test(e));
});
