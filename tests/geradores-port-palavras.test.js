// Geradores de Português — tema «Gramática», subtemas origem-portugues, processos-fonologicos e etimo-semantica (js/geradores/port/gramatica-palavras.js).
// Modelo: tests/geradores-bg-distribuicao.test.js (regra 18: adivinhos pela forma, memorizador de conjuntos de opções, palavras com DEFINICAO,
// atributos com DEFATR, V/F).
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { carregarTudo, verificar } = require('../tools/verificar-geradores.js');

const M = carregarTudo();
require('../js/quiz.js');
require('../js/aprendizagem.js');
require('../js/painel.js');
const G = M.geradores;
const P = M.portugues;

const IDS = [
  'origem-portugues-periodo', 'origem-portugues-palavra', 'origem-portugues-pais',
  'processos-fonologicos-evolucao', 'processos-fonologicos-conjunto', 'processos-fonologicos-uso',
  'etimo-semantica-classe', 'etimo-semantica-via', 'etimo-semantica-valor',
];
const SUBTEMAS = ['origem-portugues', 'processos-fonologicos', 'etimo-semantica'];
const FICHEIRO = path.join(__dirname, '..', 'js', 'geradores', 'port', 'gramatica-palavras.js');
const PAGINA = path.join(__dirname, '..', 'conteudos', 'port', 'gramatica.js');
const defs = () => G.todos().filter((d) => d.disciplina === 'port' && SUBTEMAS.includes(d.subtema));

function* itens(id, sementes, formatos, inicio = 1) {
  const d = G.obter(id);
  for (const formato of d.formatos) {
    if (formatos && !formatos.includes(formato)) continue;
    for (const contexto of G.contextosDe(d)) for (let s = inicio; s < inicio + sementes; s++) yield G.gerar(id, s, { formato, contexto });
  }
}
const lista = (id, n, f, inicio) => [...itens(id, n, f, inicio)];
const escolhas = () => IDS.filter((id) => G.obter(id).formatos.includes('escolha'));
const vfs = () => IDS.filter((id) => G.obter(id).formatos.includes('vf'));
const corpusDe = (id, contexto) => {
  const c = G.obter(id).corpus;
  return Array.isArray(c) ? c : c[contexto];
};
const chaveDados = (d) => JSON.stringify(Object.keys(d).sort().map((k) => [k, d[k]]));
const entradaDe = (p) => {
  const { contexto, afirma, ...resto } = p.dados;
  return corpusDe(p.gerador, contexto).find((e) => chaveDados(e.dados) === chaveDados(resto));
};
const nomeProc = (o) => o.replace('O processo que ocorre é a ', '').replace(/\.$/, '');
const PROC_IDS = ['processos-fonologicos-evolucao', 'processos-fonologicos-conjunto', 'processos-fonologicos-uso'];
const norm = (t) => t.replace(/\s+/g, ' ');

// ------------------------------------------------------------------------------------------------ registo

test('regista os 9 geradores de Português (origem, processos e étimo), ≥ 3 por subtema, cada um com ≥ 2 formatos ou contextos', () => {
  assert.deepEqual(defs().map((d) => d.id), IDS);
  for (const s of SUBTEMAS) assert.ok(defs().filter((d) => d.subtema === s).length >= 3, s);
  for (const d of defs()) {
    assert.equal(d.id, d.subtema + '-' + d.tipo);
    assert.equal(d.disciplina, 'port');
    assert.equal(d.tema, 'gramatica');
    assert.ok(d.formatos.length >= 2 || G.contextosDe(d).length >= 2, d.id);
  }
});

for (const id of IDS) {
  test('gerador ' + id + ' passa a verificação (200 sementes)', () => {
    assert.deepEqual(verificar(G.obter(id), { sementes: 200 }), []);
  });
}

// ------------------------------------------------------------------------------------------------ fonte de verdade

// Fontes de verdade independentes (escritas aqui, a partir dos corpora de Manual.portugues e da anotação do item).
const PER = ['port-antigo', 'port-medio', 'port-classico', 'port-moderno'].map((id) => P.origem.find((x) => x.id === id));
const DERIVA = {
  'origem-portugues-periodo': (p) => {
    return PER.find((x) => x.marcos.includes(p.dados.marco)).nome;
  },
  'origem-portugues-palavra': (p) => {
    if (p.dados.tipo === 'fonologia') return 'latim';
    const o = P.origem.find((x) => x.id === p.dados.id);
    return o.lingua === 'árabe' ? 'arabe' : 'germanico';
  },
  'origem-portugues-pais': (p) => { const o = P.origem.find((x) => x.id === p.dados.id); return p.contexto === 'capital' ? o.capital : o.continente; },
  'processos-fonologicos-evolucao': (p) => P.fonologia.find((x) => x.id === p.dados.id).cadeia[p.dados.passo].processo,
  'processos-fonologicos-conjunto': (p) => {
    const c = P.fonologia.find((x) => x.id === p.dados.id).cadeia.map((s) => s.processo);
    return c[p.dados.k];
  },
  'processos-fonologicos-uso': (p) => P.fonologia.find((x) => x.id === p.dados.id).cadeia[0].processo,
  'etimo-semantica-classe': (p) => {
    if (p.contexto === 'classe') return P.pares.find((x) => x.id === p.dados.id).tipo;
    return P.semantica.find((x) => x.id === p.dados.id).mudanca;
  },
  'etimo-semantica-via': (p) => P.pares.find((x) => x.id === p.dados.id).palavras.find((w) => w.palavra === (p.dados.palavra || p.dados.primeira)).via,
  'etimo-semantica-valor': (p) => P.semantica.find((x) => x.id === p.dados.id).sentidoAtual,
};

test('em 500 sementes, a resposta de cada gerador (escolha e V/F) é a das funções e dos corpora de Manual.portugues', () => {
  assert.deepEqual(Object.keys(DERIVA).sort(), IDS.slice().sort());
  for (const id of IDS) {
    const d = G.obter(id);
    for (const p of itens(id, 500)) {
      const certo = DERIVA[id](p);
      if (p.formato === 'vf') assert.equal(p.correta, p.dados.afirma === certo, id + ' ' + p.contexto + ' ' + p.semente);
      else assert.equal(p.opcoes[p.correta], d.texto(p.contexto, certo), id + ' ' + p.contexto + ' ' + p.semente);
      // a verificação independente (que não lê o campo certo da entrada) concorda
      assert.equal(d.verificarIndependente(p), true, id + ' ' + p.semente);
      const m = structuredClone(p);
      if (p.formato === 'vf') m.correta = !p.correta; else m.correta = (p.correta + 1) % p.opcoes.length;
      assert.equal(d.verificarIndependente(m), false, id + ' ' + p.semente + ' (mutação)');
    }
  }
});

test('o valor certo de cada entrada de corpus é o das funções de Manual.portugues sobre a sua anotação', () => {
  for (const id of IDS) for (const ctx of G.contextosDe(G.obter(id))) {
    for (const e of corpusDe(id, ctx)) {
      const p = { gerador: id, contexto: ctx, dados: Object.assign({ contexto: ctx }, e.dados) };
      assert.equal(DERIVA[id](p), e.certo, id + ' ' + ctx + ' ' + JSON.stringify(e.dados));
      assert.ok(!e.elig.includes(e.certo), id + ' ' + JSON.stringify(e.dados));
      assert.equal(new Set(e.elig).size, e.elig.length);
    }
  }
});

test('as entradas usadas cobrem todo o corpus (3000 sementes por formato)', () => {
  for (const id of IDS) {
    const d = G.obter(id);
    for (const contexto of G.contextosDe(d)) {
      const usadas = new Set();
      for (const formato of d.formatos) for (let s = 1; s <= 3000; s++) {
        const p = G.gerar(id, s, { formato, contexto });
        usadas.add(chaveDados(entradaDe(p).dados));
      }
      const c = corpusDe(id, contexto);
      // entradas que nenhum enunciado consegue usar (o destaque repetir-se-ia) não contam
      const alcancaveis = c.filter((e) => (d.formatos.includes('escolha') && !e.soVf && !e.escInv && e.elig.length >= d.nOpcoes - 1) || (d.formatos.includes('vf') && !e.soEscolha && !e.vfInv.has(e.certo)));
      assert.ok(usadas.size >= alcancaveis.length * 0.9, id + ' ' + contexto + ': ' + usadas.size + ' de ' + alcancaveis.length);
    }
  }
});

// ------------------------------------------------------------------------------------------------ cautelas da revisão linguística

test('processos: nenhum distrator de processo está na cadeia da palavra (nem na afirmação falsa); paragoge, ditongação e redução vocálica nunca são resposta certa', () => {
  const NUNCA_CERTA = ['paragoge', 'ditongação', 'redução vocálica'];
  const NOMES = P.PROCESSOS.map((x) => x.nome);
  const certos = {};
  for (const id of PROC_IDS) for (const p of itens(id, 600)) {
    const cadeia = P.processosDe(p.dados.id);
    if (p.formato === 'escolha') {
      p.opcoes.forEach((o, i) => {
        const n = nomeProc(o);
        assert.ok(NOMES.includes(n), n);
        if (i === p.correta) { certos[n] = (certos[n] || 0) + 1; assert.ok(!NUNCA_CERTA.includes(n), id + ': ' + n); }
        else assert.ok(!cadeia.includes(n) && !P.temProcesso(p.dados.id, n), id + ' ' + p.semente + ': o distrator «' + n + '» está na cadeia ' + cadeia);
      });
    } else {
      assert.ok(!NUNCA_CERTA.includes(p.dados.afirma) || !p.correta);
      if (p.correta) certos[p.dados.afirma] = (certos[p.dados.afirma] || 0) + 1;
      // no contexto «ordem» a afirmação falsa troca dois processos da própria cadeia; nos outros, o processo falso não está nela
      if (!p.correta) assert.ok(!cadeia.includes(p.dados.afirma), id + ' ' + p.semente + ': afirmação falsa com um processo da cadeia');
      if (p.correta) assert.ok(cadeia.includes(p.dados.afirma));
    }
  }
  // os 13 processos com exemplo na evolução e os 7 do uso aparecem como resposta certa
  for (const n of ['prótese', 'epêntese', 'síncope', 'apócope', 'assimilação', 'dissimilação', 'metátese', 'sonorização', 'palatalização', 'vocalização', 'nasalização', 'desnasalização', 'crase', 'aférese', 'sinérese', 'monotongação']) assert.ok(certos[n] > 0, n);
  for (const n of NUNCA_CERTA) assert.equal(certos[n], undefined, n);
});

test('a ditongação e a redução vocálica não aparecem em lado nenhum (podiam ser alternativa certa em «cheio», «noite» ou «mão»); a paragoge não aparece nas opções', () => {
  for (const id of PROC_IDS) for (const p of itens(id, 400)) {
    const t = JSON.stringify([p.enunciado, p.opcoes, p.errosTipicos, p.resolucaoDetalhada]);
    assert.ok(!/ditonga|redução vocálica|paragoge/.test(t), id + ' ' + p.semente);
  }
  for (const id of PROC_IDS) for (const ctx of G.contextosDe(G.obter(id))) for (const e of corpusDe(id, ctx)) {
    for (const x of e.elig.concat([e.certo])) assert.ok(!['ditongação', 'redução vocálica', 'paragoge'].includes(x), id + ' ' + x);
  }
});

test('«cheio»: há itens e nenhum mexe em processos fora da cadeia nem na ditongação', () => {
  let n = 0;
  for (const id of PROC_IDS) for (const p of itens(id, 600)) {
    if (p.dados.id !== 'cheio') continue;
    n++;
    assert.ok(!/ditonga/.test(JSON.stringify(p)), id + ' ' + p.semente);
  }
  assert.ok(n > 10, 'itens sobre «cheio»: ' + n);
});

test('«restrição» nunca é a resposta certa nem aparece como afirmação ou opção; «homem» nunca é alvo', () => {
  for (const id of IDS) for (const ctx of G.contextosDe(G.obter(id))) for (const e of corpusDe(id, ctx)) {
    assert.notEqual(e.certo, 'restrição', id);
    assert.ok(!e.elig.includes('restrição'), id);
    assert.ok(!(e.dados && e.dados.id === 'homem'), id);
  }
  for (const id of IDS) for (const p of itens(id, 300)) {
    assert.ok(!/homem/.test(p.enunciado), id + ' ' + p.semente + ': ' + p.enunciado);
    assert.notEqual(p.dados.afirma, 'restrição');
    if (p.opcoes) assert.ok(!p.opcoes.some((o) => /restri/.test(o)), id);
  }
});

test('galego-português, cantigas, cerveja, carro e bico nunca aparecem nos itens; as datas dos períodos são sempre «a confirmar com o manual»', () => {
  for (const id of IDS) for (const p of itens(id, 400)) {
    const t = JSON.stringify([p.enunciado, p.opcoes, p.errosTipicos, p.resolucaoDetalhada]);
    assert.ok(!/galego|cantiga|cerveja|\bcarro\b|\bbico\b|substrato/i.test(t), id + ' ' + p.semente + ': ' + t.slice(0, 200));
    if (/séc\./.test(t)) assert.match(t, /datas a confirmar com o manual/, id + ' ' + p.semente);
  }
});

test('o destaque (negrito e aspas) aparece uma só vez no enunciado e o seu texto também; nenhum «$»', () => {
  for (const id of IDS) for (const p of itens(id, 400)) {
    const m = [...p.enunciado.matchAll(/«\*\*([^*]+)\*\*»/g)];
    assert.equal(m.length, 1, id + ': ' + p.enunciado);
    const alvo = m[0][1];
    assert.equal(p.enunciado.split(alvo).length - 1, 1, id + ': o alvo repete-se: ' + p.enunciado);
    assert.ok(!p.enunciado.includes('$'), id);
  }
});

test('nenhum enunciado dá a resposta: o enunciado não contém a opção certa nem o valor afirmado de uma afirmação falsa… e o alvo não é o próprio valor', () => {
  for (const id of escolhas()) for (const p of itens(id, 200, ['escolha'])) {
    const certa = p.opcoes[p.correta].replace(/\.$/, '');
    assert.ok(!p.enunciado.includes(certa), id + ': ' + p.enunciado);
  }
});

// ------------------------------------------------------------------------------------------------ erros típicos e explicações

test('os erros típicos da spec §7 aparecem quando os dados os produzem', () => {
  const codigos = (id) => { const s = new Set(); for (const p of itens(id, 2500)) p.errosTipicos.forEach((e) => s.add(e.codigo)); return s; };
  const ev = codigos('processos-fonologicos-evolucao');
  for (const c of ['sincope_como_apocope', 'apocope_como_sincope', 'sonorizacao_como_palatalizacao', 'palatalizacao_como_sonorizacao']) assert.ok(ev.has(c), c);
  const us = codigos('processos-fonologicos-uso');
  for (const c of ['aferese_como_sincope', 'aferese_como_apocope', 'sincope_como_aferese']) assert.ok(us.has(c), c);
  const cl = codigos('etimo-semantica-classe');
  for (const c of ['divergentes_como_convergentes', 'convergentes_como_divergentes', 'alargamento_como_mudanca', 'mudanca_como_alargamento']) assert.ok(cl.has(c), c);
});

test('escolha: cada explicação de erro repete o texto exato da sua opção', () => {
  for (const id of escolhas()) for (const p of itens(id, 200, ['escolha'])) {
    assert.equal(p.errosTipicos.length, p.opcoes.length - 1, id);
    for (const e of p.errosTipicos) assert.ok(e.explicacao.startsWith('Escolheste «' + p.opcoes[e.opcao].replace(/\.$/, '') + '»'), id + ' ' + e.codigo + ': «' + p.opcoes[e.opcao] + '» :: ' + e.explicacao);
  }
});

test('V/F: cada afirmação (verdadeira ou falsa) traz um erro típico de quem responde ao contrário', () => {
  for (const id of vfs()) for (const p of itens(id, 200, ['vf'])) {
    assert.equal(p.errosTipicos.length, 1, id + ' ' + p.semente);
    if (p.correta) assert.match(p.errosTipicos[0].explicacao, /^Respondeste falso/, id);
    else assert.ok(!/^Respondeste falso/.test(p.errosTipicos[0].explicacao), id);
  }
});

test('textos: sem NaN nem undefined, sem identificadores internos e sem frases vazias', () => {
  for (const id of IDS) for (const p of itens(id, 150)) {
    const ts = [p.enunciado].concat(p.opcoes || [], p.resolucaoDetalhada.map((r) => r.passo + ' ' + r.porque), p.errosTipicos.map((e) => e.explicacao));
    for (const t of ts) {
      assert.ok(!/NaN|Infinity|undefined|null|\[object/.test(String(t)), id + ': ' + t);
      assert.ok(!/ {2}|\.\.|, ,|\(\)/.test(String(t)), id + ': ' + t);
    }
  }
});

// ------------------------------------------------------------------------------------------------ critério copiado da página

test('o critério (1.º passo) copia, palavra por palavra, frases da página ou as definições de Manual.portugues (sem os realces)', () => {
  const sem = (t) => t.split('**').join('');
  const pag = norm(sem(fs.readFileSync(PAGINA, 'utf8').replace(/\\'/g, "'")));
  const defsProc = P.PROCESSOS.map((x) => norm(x.definicao));
  for (const id of IDS) for (const p of itens(id, 80)) {
    const porque = norm(sem(p.resolucaoDetalhada[0].porque));
    for (const frag of porque.split(/(?<=[.])\s+/)) {
      const f = frag.trim().replace(/\.$/, '');
      if (f.split(' ').length <= 3) continue;
      assert.ok(pag.includes(f) || defsProc.some((d) => d.replace(/\.$/, '') === f), id + ' ' + p.contexto + ': «' + f + '» não está na página');
    }
  }
});

test('o critério dos processos é a definição do processo certo, e só dele', () => {
  for (const id of PROC_IDS.filter((x) => x !== 'processos-fonologicos-conjunto')) for (const p of itens(id, 100, ['escolha'])) {
    const certo = nomeProc(p.opcoes[p.correta]);
    assert.ok(p.resolucaoDetalhada[0].porque.startsWith(P.PROCESSOS.find((x) => x.nome === certo).definicao), id + ' ' + p.semente);
    for (const x of P.PROCESSOS) if (x.nome !== certo) assert.ok(!p.resolucaoDetalhada[0].porque.includes(x.definicao), id + ' tem a definição de «' + x.nome + '» no critério');
  }
});

// ------------------------------------------------------------------------------------------------ adivinhos (regra 18)

test('escolha: comprimentos de 0,8 a 1,25 da média das outras e nenhum qualificador de um lado só', () => {
  const QUALIF = /(?<!\p{L})(só|apenas|também|todos|nenhum|mas)(?!\p{L})/u;
  const MAIS = /(?<!\p{L})(todas|nenhuma|sempre|nunca)(?!\p{L})/u;
  for (const id of escolhas()) for (const p of itens(id, 300, ['escolha'])) {
    const L = p.opcoes.map((o) => o.length);
    L.forEach((x, i) => {
      const outras = L.filter((y, j) => j !== i);
      const r = x / (outras.reduce((a, b) => a + b, 0) / outras.length);
      assert.ok(r >= 0.8 && r <= 1.25, id + ' ' + p.contexto + ' ' + p.semente + ' opção ' + i + ': ' + r.toFixed(2) + ' ' + JSON.stringify(p.opcoes));
    });
    for (const re of [QUALIF, MAIS]) {
      const n = p.opcoes.filter((o) => re.test(o)).length;
      assert.ok(n === 0 || n === p.opcoes.length, id + ': qualificador em ' + n + ' opções: ' + JSON.stringify(p.opcoes));
    }
  }
});

// R1: o conjunto das opções não aponta para a resposta, nem com muito treino (treino em muitas sementes, teste em sementes novas)
test('escolha: decorar «este conjunto de opções → esta resposta» com 30000 sementes de treino acerta ≤ 0,35 em 3000 sementes novas (cada gerador e contexto)', () => {
  const falhas = [];
  const tab = {};
  for (const id of escolhas()) for (const contexto of G.contextosDe(G.obter(id))) {
    const chave = (p) => p.opcoes.slice().sort().join(' | ');
    const taxaCom = (treinoN) => {
      const treino = {};
      for (let s = 1; s <= treinoN; s++) {
        const p = G.gerar(id, s, { formato: 'escolha', contexto });
        const t = (treino[chave(p)] = treino[chave(p)] || {});
        t[p.opcoes[p.correta]] = (t[p.opcoes[p.correta]] || 0) + 1;
      }
      let certos = 0;
      const N = 3000;
      for (let s = 1000001; s <= 1000000 + N; s++) {
        const p = G.gerar(id, s, { formato: 'escolha', contexto });
        const t = treino[chave(p)] || {};
        const palpite = Object.keys(t).sort((x, y) => t[y] - t[x])[0];
        certos += palpite === undefined ? 1 / p.opcoes.length : palpite === p.opcoes[p.correta] ? 1 : 0;
      }
      return certos / N;
    };
    const r1500 = taxaCom(1500), r6000 = taxaCom(6000), r30000 = taxaCom(30000);
    tab[id + ' [' + contexto + ']'] = r1500.toFixed(3) + ' / ' + r6000.toFixed(3) + ' / ' + r30000.toFixed(3);
    if (!(r30000 <= 0.35 && r1500 <= 0.35 && r6000 <= 0.35)) falhas.push(id + ' [' + contexto + ']: ' + tab[id + ' [' + contexto + ']']);
  }
  if (process.env.MOSTRAR_ADIVINHOS) console.log('decorar conjuntos (1500 / 6000 / 30000): ' + JSON.stringify(tab, null, 1));
  assert.deepEqual(falhas, []);
});

const parte = (p, idx) => (idx.includes(p.correta) ? 1 / idx.length : 0);
const extremos = (xs, f) => { const m = f(...xs); return xs.map((x, i) => (Math.abs(x - m) < 1e-9 ? i : -1)).filter((i) => i >= 0); };
const palavras = (t) => new Set(t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').match(/[a-z0-9]{3,}/g) || []);
const VAZIAS = new Set(('que com dos das por para uma uns umas num numa nos nas aos sem mais muito pouco cada este esta esse essa isto '
  + 'qual quais como onde quando seu sua seus suas ele ela eles elas ser sao foi era ter tem tinha sobre entre ate desde pela pelo pelas '
  + 'pelos ao primeiro primeira segundo segunda outro outra ainda tambem nao sim muitos muitas').split(' '));
const conteudo = (t) => new Set([...palavras(t)].filter((w) => !VAZIAS.has(w) && !/^\d+$/.test(w)).map((w) => w.slice(0, 5)));
const jaccard = (a, b) => { const i = [...a].filter((k) => b.has(k)).length; const u = new Set([...a, ...b]).size; return u ? i / u : 0; };

test('escolha: a opção certa nunca é a única a partilhar um radical de 5 letras com o enunciado', () => {
  for (const id of escolhas()) for (const p of itens(id, 400, ['escolha'])) {
    const E = conteudo(p.enunciado);
    const partilha = p.opcoes.map((o) => [...conteudo(o)].some((k) => E.has(k)));
    assert.ok(!(partilha[p.correta] && partilha.filter(Boolean).length === 1), id + ' ' + p.contexto + ' ' + p.semente + ': só a certa ecoa o enunciado: ' + p.enunciado + ' :: ' + JSON.stringify(p.opcoes));
  }
});

const porPosto = (p, k) => {
  const L = p.opcoes.map((o) => o.length);
  const s = L.slice().sort((a, b) => a - b);
  return parte(p, L.map((x, i) => (x === s[k] ? i : -1)).filter((i) => i >= 0));
};
const foraDoPadrao = (p) => {
  const L = p.opcoes.map((o) => o.length);
  return L.map((x, i) => { const r = L.filter((y, j) => j !== i); return Math.abs(x - r.reduce((a, b) => a + b, 0) / r.length); });
};
const ADIVINHOS = {
  'mais longa': (p) => parte(p, extremos(p.opcoes.map((o) => o.length), Math.max)),
  'mais curta': (p) => parte(p, extremos(p.opcoes.map((o) => o.length), Math.min)),
  '2.ª por comprimento': (p) => porPosto(p, 1),
  '3.ª por comprimento': (p) => porPosto(p, 2),
  'fora do padrão (comprimento)': (p) => parte(p, extremos(foraDoPadrao(p), Math.max)),
  'sem a fora do padrão, a mais curta': (p) => {
    const f = foraDoPadrao(p); const fora = f.indexOf(Math.max(...f));
    return parte(p, extremos(p.opcoes.map((o, i) => (i === fora ? Infinity : o.length)), Math.min));
  },
  'sem a fora do padrão, a mais longa': (p) => {
    const f = foraDoPadrao(p); const fora = f.indexOf(Math.max(...f));
    return parte(p, extremos(p.opcoes.map((o, i) => (i === fora ? -Infinity : o.length)), Math.max));
  },
  'medoide de Jaccard (palavras com ≥ 3 letras)': (p) => {
    const W = p.opcoes.map(palavras);
    return parte(p, extremos(W.map((w, i) => W.reduce((n, x, j) => n + (j === i ? 0 : jaccard(w, x)), 0)), Math.max));
  },
  'a que contém outra': (p) => {
    const c = p.opcoes.map((o, i) => (p.opcoes.some((x, j) => j !== i && o.includes(x.replace(/[.…]$/, ''))) ? i : -1)).filter((i) => i >= 0);
    return c.length ? parte(p, c) : 1 / p.opcoes.length;
  },
  'a contida noutra': (p) => {
    const c = p.opcoes.map((o, i) => (p.opcoes.some((x, j) => j !== i && x.includes(o.replace(/[.…]$/, ''))) ? i : -1)).filter((i) => i >= 0);
    return c.length ? parte(p, c) : 1 / p.opcoes.length;
  },
  'eco do enunciado (palavras de conteúdo)': (p) => {
    const E = conteudo(p.enunciado);
    return parte(p, extremos(p.opcoes.map((o) => jaccard(conteudo(o), E)), Math.max));
  },
  'eco do enunciado (com palavras vazias)': (p) => {
    const E = palavras(p.enunciado);
    return parte(p, extremos(p.opcoes.map((o) => jaccard(palavras(o), E)), Math.max));
  },
  'números repetidos': (p) => {
    const ns = p.opcoes.map((o) => o.match(/\d+/g) || []);
    const sc = ns.map((n, i) => n.reduce((s, x) => s + ns.filter((m, j) => j !== i && m.includes(x)).length, 0));
    return parte(p, extremos(sc, Math.max));
  },
  'a que repete a ordem alfabética (a 1.ª ou a última)': (p) => {
    const s = p.opcoes.slice().sort((a, b) => a.localeCompare(b, 'pt'));
    return parte(p, [p.opcoes.indexOf(s[0])]);
  },
  'a 1.ª opção': (p) => parte(p, [0]),
  'a última opção': (p) => parte(p, [p.opcoes.length - 1]),
};

test('escolha: os adivinhos pela forma das opções acertam ≤ 0,35 (≥ 1500 sementes por gerador, e por contexto)', () => {
  const tabela = {};
  const falhas = [];
  for (const id of escolhas()) {
    const d = G.obter(id);
    const nCtx = G.contextosDe(d).length;
    const ps = lista(id, Math.max(800, Math.ceil(1600 / nCtx)), ['escolha']);
    assert.ok(ps.length >= 1500, id);
    tabela[id] = {};
    for (const [nome, f] of Object.entries(ADIVINHOS)) {
      const t = ps.reduce((s, p) => s + f(p), 0) / ps.length;
      tabela[id][nome] = Number(t.toFixed(3));
      if (!(t <= 0.35)) falhas.push(id + ', ' + nome + ': ' + t.toFixed(3));
      if (nCtx > 1) for (const c of G.contextosDe(d)) {
        const q = ps.filter((p) => p.contexto === c);
        const tc = q.reduce((s, p) => s + f(p), 0) / q.length;
        tabela[id][nome + ' [' + c + ']'] = Number(tc.toFixed(3));
        if (!(tc <= 0.35)) falhas.push(id + ' ' + c + ', ' + nome + ': ' + tc.toFixed(3));
      }
    }
  }
  if (process.env.MOSTRAR_ADIVINHOS) console.log(JSON.stringify(tabela, null, 1));
  assert.deepEqual(falhas, []);
});

// Quem aprende, num lote, que opção costuma estar certa em cada conjunto de opções e o aplica noutro lote: não pode passar de 0,35.
test('escolha: decorar que opção está certa em cada conjunto de opções (1500 sementes de treino) não ajuda (≤ 0,35)', () => {
  for (const id of escolhas()) {
    const chaveDe = (p) => p.contexto + ' || ' + p.opcoes.slice().sort().join(' | ');
    const treino = {};
    for (const p of lista(id, 1500, ['escolha'])) {
      const t = (treino[chaveDe(p)] = treino[chaveDe(p)] || {});
      t[p.opcoes[p.correta]] = (t[p.opcoes[p.correta]] || 0) + 1;
    }
    const teste = lista(id, 1500, ['escolha'], 5001);
    let certos = 0;
    for (const p of teste) {
      const t = treino[chaveDe(p)] || {};
      const palpite = Object.keys(t).sort((x, y) => t[y] - t[x])[0];
      if (palpite === undefined) certos += 1 / p.opcoes.length;
      else if (palpite === p.opcoes[p.correta]) certos += 1;
    }
    const taxa = certos / teste.length;
    if (process.env.MOSTRAR_ADIVINHOS) console.log('decorar conjuntos, ' + id + ': ' + taxa.toFixed(3));
    assert.ok(taxa <= 0.35, id + ': ' + taxa.toFixed(3));
  }
});

// Nenhuma palavra do enunciado, sozinha, deixa adivinhar a resposta (palavras, números e bigramas). As palavras da matéria do item (as
// palavras, os étimos e as formas que o item pergunta) são o conhecimento testado e ficam de fora, cada uma com a razão escrita: o
// que decide o valor é saber o que é «lupu- > lobo», «arroz» ou «cheio», e esse conhecimento só se verifica na página.
const termos = (t) => (t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').match(/[a-z0-9]+/g) || [])
  .filter((w) => /^\d+$/.test(w) || (w.length >= 3 && !VAZIAS.has(w)))
  .map((w) => (/^\d+$/.test(w) ? w : w.slice(0, 5)));
const tokens = (t) => { const s = termos(t); return new Set([...s, ...s.slice(1).map((w, i) => s[i] + ' ' + w)]); };
const DEFINICAO = 'a matéria de cada entrada (o étimo, a palavra, o marco, o país…): o item pergunta exatamente o que essas palavras identificam';
test('nenhuma palavra do enunciado, sozinha, deixa adivinhar a resposta (escolha ≤ 0,35; V/F ≤ 0,6), fora as da matéria da entrada', () => {
  assert.ok(DEFINICAO.length > 20);
  const falhas = [];
  const tabela = {};
  for (const id of IDS) {
    const d = G.obter(id);
    for (const ctx of G.contextosDe(d)) {
      const valores = d.valoresDe(ctx);
      for (const formato of d.formatos) {
        const ps = lista(id, 1500, [formato]).filter((p) => p.contexto === ctx);
        const itensT = ps.map((p) => {
          const mat = tokens(entradaDe(p).materia);
          return { p, w: new Set([...tokens(p.enunciado)].filter((x) => !mat.has(x) && !x.split(' ').some((y) => mat.has(y)))) };
        });
        const todas = new Set(itensT.flatMap((x) => [...x.w]));
        let pior = ['', '', 0];
        for (const w of todas) {
          const com = itensT.filter((x) => x.w.has(w));
          for (const v of valores) {
            let acerto = 0;
            for (const { p } of com) {
              if (formato === 'vf') acerto += (p.dados.afirma === v) === p.correta ? 1 : 0;
              else {
                const t = d.texto(ctx, v);
                acerto += p.opcoes[p.correta] === t ? 1 : p.opcoes.includes(t) ? 0 : 1 / p.opcoes.length;
              }
            }
            const resto = formato === 'vf' ? 0.5 : 1 / (ps[0].opcoes || [0, 1, 2, 3]).length;
            const taxa = (acerto + (ps.length - com.length) * resto) / ps.length;
            const lim = formato === 'vf' ? 0.6 : 0.35;
            if (taxa / lim > pior[2] / (formato === 'vf' ? 0.6 : 0.35)) pior = [w, v, taxa];
            if (taxa > lim) falhas.push(id + ' [' + ctx + '/' + formato + '] «' + w + '» ⇒ ' + v + ': ' + taxa.toFixed(3));
          }
        }
        tabela[id + ' [' + ctx + '/' + formato + ']'] = pior[0] ? '«' + pior[0] + '» ⇒ ' + pior[1] + ': ' + pior[2].toFixed(3) : '—';
      }
    }
  }
  if (process.env.MOSTRAR_ADIVINHOS) console.log('palavras: ' + JSON.stringify(tabela, null, 1));
  assert.ok(!falhas.length, falhas.slice(0, 30).join('\n'));
});

test('V/F: «sempre verdadeiro», «sempre falso» e um adivinho que aprende pelo valor afirmado acertam ≤ 0,6', () => {
  for (const id of vfs()) {
    const d = G.obter(id);
    const ps = lista(id, Math.ceil(1800 / G.contextosDe(d).length), ['vf']);
    const v = ps.filter((p) => p.correta).length / ps.length;
    if (process.env.MOSTRAR_ADIVINHOS) console.log('V/F, ' + id + ': sempre verdadeiro ' + v.toFixed(3) + ', sempre falso ' + (1 - v).toFixed(3));
    assert.ok(v <= 0.6 && 1 - v <= 0.6, id + ': verdadeiras ' + v.toFixed(3));
    for (const c of G.contextosDe(d)) {
      const q = ps.filter((p) => p.contexto === c);
      const vc = q.filter((p) => p.correta).length / q.length;
      assert.ok(vc <= 0.6 && 1 - vc <= 0.6, id + ' ' + c + ': verdadeiras ' + vc.toFixed(3));
    }
    const chave = (p) => p.contexto + ' ' + JSON.stringify(p.dados.afirma);
    const treino = {};
    for (const p of lista(id, 3000, ['vf'])) { const t = (treino[chave(p)] = treino[chave(p)] || { v: 0, f: 0 }); if (p.correta) t.v++; else t.f++; }
    let acerto = 0;
    const teste = lista(id, 1500, ['vf'], 50001);
    for (const p of teste) {
      const t = treino[chave(p)] || { v: 0, f: 0 };
      acerto += t.v === t.f ? 0.5 : (t.v > t.f) === p.correta ? 1 : 0;
    }
    const taxa = acerto / teste.length;
    if (process.env.MOSTRAR_ADIVINHOS) console.log('V/F aprendido, ' + id + ': ' + taxa.toFixed(3));
    assert.ok(taxa <= 0.6, id + ' (aprendido pelo valor afirmado): ' + taxa.toFixed(3));
  }
});

// Um adivinho aprendido por cada atributo grosseiro da entrada (nenhum atributo identifica uma entrada sozinho). Treina-se num lote de
// sementes e aplica-se noutro lote. ≤ 0,35 (escolha), ≤ 0,6 (V/F), fora os atributos definidores (DEFATR, com a razão escrita).
const DEFATR = {
  'origem-portugues-periodo': { posicao: 'a posição do período no quadro é a própria resposta: o marco só tem um período (um definidor do tema, não uma pista de forma)' },
  'origem-portugues-pais': {
    continente: 'saber o continente de um país estreita as capitais possíveis: é conhecimento do tema, e o país é a matéria que o item pergunta',
    crioulo: 'ter ou não crioulo e a data de adesão à CPLP são propriedades do país, e o país é a matéria que o item pergunta',
    cplp: 'ter ou não crioulo e a data de adesão à CPLP são propriedades do país, e o país é a matéria que o item pergunta',
  },
  'etimo-semantica-classe': { nPalavras: 'o número de palavras do par é a definição de convergentes e divergentes que o item testa (um par de étimos iguais ou diferentes)' },
  'etimo-semantica-valor': { mudanca: 'o tipo de mudança de sentido é a própria matéria do item e identifica os sentidos de cada entrada' },
};
test('um adivinho aprendido por cada atributo da entrada (treino num lote de sementes, teste noutro) acerta ≤ 0,35 (escolha) e ≤ 0,6 (V/F), fora os atributos definidores', () => {
  const falhas = [], tab = {};
  for (const id of IDS) for (const ctx of G.contextosDe(G.obter(id))) {
    const corpus = corpusDe(id, ctx);
    const attrs = [...new Set(corpus.flatMap((e) => Object.keys(e.attrs || {})))];
    const d = G.obter(id);
    const treino = lista(id, 3000, [d.formatos[0]]).filter((p) => p.contexto === ctx);
    const vf = d.formatos.includes('vf') ? lista(id, 1500, ['vf'], 5001).filter((p) => p.contexto === ctx) : [];
    const esc = d.formatos.includes('escolha') ? lista(id, 1500, ['escolha'], 5001).filter((p) => p.contexto === ctx) : [];
    for (const a of attrs) {
      const cont = {}, glob = {};
      for (const p of treino) {
        const e = entradaDe(p);
        const k = JSON.stringify((e.attrs || {})[a]);
        (cont[k] = cont[k] || {})[e.certo] = ((cont[k] || {})[e.certo] || 0) + 1;
        glob[e.certo] = (glob[e.certo] || 0) + 1;
      }
      const melhor = (t) => Object.keys(t).sort((x, y) => t[y] - t[x] || (x < y ? -1 : 1))[0];
      const prediz = (p) => melhor(cont[JSON.stringify((entradaDe(p).attrs || {})[a])] || glob);
      const tv = vf.length ? vf.reduce((q, p) => q + ((prediz(p) === p.dados.afirma) === p.correta ? 1 : 0), 0) / vf.length : 0;
      const te = esc.length ? esc.reduce((q, p) => { const t = d.texto(ctx, prediz(p)); return q + (p.opcoes[p.correta] === t ? 1 : p.opcoes.includes(t) ? 0 : 1 / p.opcoes.length); }, 0) / esc.length : 0;
      tab[id + ' [' + ctx + '] ' + a] = te.toFixed(3) + ' / ' + tv.toFixed(3);
      const def = DEFATR[id] && DEFATR[id][a];
      if (!def && te > 0.35) falhas.push(id + ' [' + ctx + '] ' + a + ' escolha ' + te.toFixed(3));
      if (!def && tv > 0.6) falhas.push(id + ' [' + ctx + '] ' + a + ' V/F ' + tv.toFixed(3));
    }
  }
  if (process.env.MOSTRAR_ADIVINHOS) console.log('por atributo: ' + JSON.stringify(tab, null, 1));
  assert.deepEqual(falhas, []);
  for (const [id, m] of Object.entries(DEFATR)) for (const [a, r] of Object.entries(m)) assert.ok(r.length > 20, id + ' ' + a + ': razão em falta');
});

// ------------------------------------------------------------------------------------------------ códigos de erro

test('cada código de erro emitido tem texto em EXCECOES e no snapshot; os códigos listados são todos emitidos', () => {
  const linhas = new Set(fs.readFileSync(path.join(__dirname, 'fixtures', 'erros-humanizados.txt'), 'utf8').split(/\r?\n/).map((l) => l.split(' → ')[0]));
  const emitidos = new Set();
  const listados = new Set();
  for (const id of IDS) {
    for (const c of G.obter(id).codigos || []) listados.add(c);
    for (const p of itens(id, 4000)) for (const e of p.errosTipicos) {
      emitidos.add(e.codigo);
      assert.ok(e.codigo in M.painel.EXCECOES, 'sem texto em EXCECOES: ' + e.codigo);
      assert.ok(linhas.has(e.codigo), 'sem linha no snapshot: ' + e.codigo);
    }
  }
  assert.deepEqual([...listados].filter((c) => !emitidos.has(c)), [], 'códigos listados que nunca se emitem');
  assert.deepEqual([...emitidos].filter((c) => !listados.has(c)), [], 'códigos emitidos que não estão listados');
});

test('códigos: um erro de conceção, um código — o texto de cada código novo diz o seu erro e nenhum texto se repete', () => {
  const codigos = new Set();
  for (const id of IDS) for (const c of G.obter(id).codigos) codigos.add(c);
  const textos = new Map();
  for (const c of codigos) {
    const t = M.painel.EXCECOES[c];
    assert.ok(t && t.length > 15 && !t.includes('_'), c + ': ' + t);
    assert.equal(t, t.charAt(0).toUpperCase() + t.slice(1), c);
    assert.ok(!textos.has(t), c + ' e ' + textos.get(t) + ' têm o mesmo texto');
    textos.set(t, c);
  }
});

// CODIGOS_ESCRITOS (no gerador) tem de ser exatamente os códigos que os geradores emitem e que o painel.test.js não apanharia sozinho
// (os que saem de tabelas e não aparecem escritos como «codigo: '…'» nem como chave com «_» noutro ficheiro): nem a mais, nem a menos.
test('CODIGOS_ESCRITOS é igual aos códigos emitidos a partir das tabelas', () => {
  const raiz = path.join(__dirname, '..');
  const ficheiros = [];
  const percorre = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) percorre(p); else if (p.endsWith('.js')) ficheiros.push(p); } };
  percorre(path.join(raiz, 'js', 'geradores'));
  percorre(path.join(raiz, 'conteudos'));
  const fonte = fs.readFileSync(FICHEIRO, 'utf8');
  const ini = fonte.indexOf('const CODIGOS_ESCRITOS = [');
  const fim = fonte.indexOf('];', ini);
  assert.ok(ini > 0 && fim > ini);
  const bloco = fonte.slice(ini, fim);
  const escritos = new Set([...bloco.matchAll(/\{ codigo: '([a-z0-9_]+)' \}/g)].map((m) => m[1]));
  const lidos = new Set();
  const le = (s) => {
    for (const m of s.matchAll(/codigo: ([^,}]+)/g)) for (const q of m[1].matchAll(/'([a-z0-9_]+)'/g)) lidos.add(q[1]);
    for (const m of s.matchAll(/^\s+([a-z][a-z0-9_]*): '/gm)) if (/_/.test(m[1])) lidos.add(m[1]);
  };
  for (const f of ficheiros) le(f === FICHEIRO ? fonte.slice(0, ini) + fonte.slice(fim) : fs.readFileSync(f, 'utf8'));
  const emitidos = new Set();
  for (const id of IDS) for (const c of G.obter(id).codigos) emitidos.add(c);
  const dasTabelas = [...emitidos].filter((c) => !lidos.has(c)).sort();
  assert.deepEqual([...escritos].sort(), dasTabelas);
});

test('nenhuma fonte alega uma consulta que não foi feita (sem «consultado em …»)', () => {
  assert.ok(!/consultad[oa]s? em/.test(fs.readFileSync(FICHEIRO, 'utf8')));
});

test('a verificação independente lê os corpora por Manual.portugues (processosDe, temProcesso, pares, origem, semantica) e nunca o campo «certo»', () => {
  const fonte = fs.readFileSync(FICHEIRO, 'utf8');
  const i = fonte.indexOf('verificarIndependente(p)');
  const bloco = fonte.slice(i, fonte.indexOf('limites(p)', i));
  assert.ok(!/\.certo\b/.test(bloco.replace(/o\.recalcula|o\.texto/g, '')), 'a verificação lê «certo»');
  for (const re of [/processosDe/, /temProcesso/, /P\(\)\.pares/, /P\(\)\.origem/, /P\(\)\.semantica/]) assert.match(fonte, re);
});

// ------------------------------------------------------------------------------------------------ revisão da Task 6 (fix round 1)

test('I1: nenhum modelo de nenhum país gera «de Guiné», «em Guiné», «de o», «em o», «fica Guiné» nem frase a começar sem artigo', () => {
  const vistos = new Set();
  const nomes = P.origem.filter((x) => x.tipo === 'pais').map((x) => x.nome);
  for (const contexto of ['capital', 'continente']) for (const formato of ['escolha', 'vf']) for (let sem = 1; sem <= 3000; sem++) {
    const p = G.gerar('origem-portugues-pais', sem, { formato, contexto });
    const t = [p.enunciado].concat(p.opcoes || [], p.resolucaoDetalhada.map((r) => r.passo + ' ' + r.porque), p.errosTipicos.map((e) => e.explicacao)).join('\n').replace(/\*\*/g, '');
    for (const n of nomes) if (t.includes(n)) vistos.add(n);
    assert.ok(!/\b(de|em) «?Guiné/.test(t), 'sem artigo: ' + t);
    assert.ok(!/\bfica «?Guiné/.test(t), 'sem artigo: ' + t);
    assert.ok(!/(^|[.?!] |\n)«?Guiné/.test(t), 'frase a começar sem artigo: ' + t);
    assert.ok(!/\b(de|em) (o|a) /.test(t), 'contração em falta: ' + t);
    assert.ok(!/\b(de|em) «?Brasil/.test(t), 'sem artigo: ' + t);
  }
  for (const n of nomes) assert.ok(vistos.has(n), 'nunca apareceu: ' + n);
});

test('I1: as frases com «Guiné» e «Brasil» levem o artigo e a contração certos', () => {
  const vistos = { brasil: 0, bissau: 0, equatorial: 0 };
  for (const contexto of ['capital', 'continente']) for (let sem = 1; sem <= 3000; sem++) {
    const p = G.gerar('origem-portugues-pais', sem, { formato: 'vf', contexto });
    const e = p.enunciado.replace(/\*\*/g, '');
    if (e.includes('Guiné-Bissau')) { vistos.bissau++; assert.match(e, contexto === 'capital' ? /capital da «Guiné-Bissau»/ : /^A «Guiné-Bissau» fica /); }
    if (e.includes('Guiné Equatorial')) { vistos.equatorial++; assert.match(e, contexto === 'capital' ? /capital da «Guiné Equatorial»/ : /^A «Guiné Equatorial» fica /); }
    if (e.includes('Brasil')) { vistos.brasil++; assert.match(e, contexto === 'capital' ? /capital do «Brasil»/ : /^O «Brasil» fica /); }
  }
  assert.ok(vistos.brasil > 50 && vistos.bissau > 50 && vistos.equatorial > 50, JSON.stringify(vistos));
});

test('I5: o mapa de exclusões (assimilação, síncope em ouro/roupa, nasalização em muito) vale em escolha, V/F e na elegibilidade', () => {
  const ASSIM = ['sonorização', 'nasalização', 'palatalização'];
  const EXCL_PALAVRA = { 'uso-oro': ['síncope'], 'uso-ropa': ['síncope'], muito: ['nasalização'] };
  const excluidosDe = (id) => {
    const c = P.processosDe(id);
    const r = new Set(EXCL_PALAVRA[id] || []);
    if (c.some((x) => ASSIM.includes(x))) r.add('assimilação');
    if (c.includes('assimilação')) ASSIM.forEach((x) => r.add(x));
    return r;
  };
  // numa etapa só conta o processo certo dessa etapa (uma cadeia com assimilação não impede a sonorização como distrator de outra etapa)
  const excluidosEtapa = (id, passo) => {
    const certo = P.processosDe(id)[passo];
    const r = new Set(EXCL_PALAVRA[id] || []);
    if (ASSIM.includes(certo)) r.add('assimilação');
    if (certo === 'assimilação') ASSIM.forEach((x) => r.add(x));
    return r;
  };
  let vistos = 0;
  for (const id of PROC_IDS) for (const ctx of G.contextosDe(G.obter(id))) for (const e of corpusDe(id, ctx)) {
    const ex = id === 'processos-fonologicos-evolucao' ? excluidosEtapa(e.dados.id, e.dados.passo) : excluidosDe(e.dados.id);
    for (const x of e.elig.concat(e.eligVf || [])) assert.ok(!ex.has(x), id + ' ' + e.dados.id + ': «' + x + '» devia estar excluído');
    if (ex.size) vistos++;
  }
  assert.ok(vistos > 10);
  for (const id of PROC_IDS) for (const p of itens(id, 800)) {
    const ex = id === 'processos-fonologicos-evolucao' ? excluidosEtapa(p.dados.id, p.dados.passo) : excluidosDe(p.dados.id);
    if (p.formato === 'escolha') p.opcoes.forEach((o, i) => { if (i !== p.correta) assert.ok(!ex.has(nomeProc(o)), id + ' ' + p.dados.id + ': ' + o); });
    else if (!p.correta) assert.ok(!ex.has(p.dados.afirma), id + ' ' + p.dados.id + ': ' + p.enunciado);
  }
  // os itens concretos que a revisão apontou
  for (const alvo of ['uso-oro', 'uso-ropa']) for (const p of itens('processos-fonologicos-uso', 1500)) {
    if (p.dados.id !== alvo) continue;
    if (p.opcoes) assert.ok(!p.opcoes.some((o) => /síncope/.test(o)), alvo);
    else if (!p.correta) assert.notEqual(p.dados.afirma, 'síncope', alvo);
  }
  // sem assimilação onde a sonorização, a nasalização ou a palatalização são a resposta (lobo, filho, lã…)
  for (const p of itens('processos-fonologicos-evolucao', 1500, ['escolha'])) {
    if (ASSIM.includes(nomeProc(p.opcoes[p.correta]))) assert.ok(!p.opcoes.some((o) => /assimilação/.test(o)), p.enunciado);
  }
});

test('N4: o contexto «numero» já não existe; «processo» afirma a presença de um processo na palavra, sem dizer que a lista é completa', () => {
  assert.deepEqual(G.contextosDe(G.obter('processos-fonologicos-conjunto')), ['conjunto', 'processo']);
  const ex = fs.readFileSync(path.join(__dirname, '..', 'js', 'painel.js'), 'utf8') + fs.readFileSync(path.join(__dirname, 'fixtures', 'erros-humanizados.txt'), 'utf8');
  assert.ok(!/numero_de_processos|ordem_dos_processos_trocada|ordem_verdadeira_dada_como_falsa/.test(ex));
  let falsas = 0, verdadeiras = 0;
  for (const p of itens('processos-fonologicos-conjunto', 1500, ['vf']).filter((q) => q.contexto === 'processo')) {
    const cadeia = P.processosDe(p.dados.id);
    assert.match(p.enunciado, /^Na passagem de «\*\*[^*]+ > [^*]+\*\*» ocorre a [^ ]+\.$/);
    assert.ok(!/(^| )(um só|apenas|únic[oa]s?|todos|completa|quantos)( |[.,:]|$)/.test(p.enunciado + ' ' + p.explicacao), p.enunciado);
    assert.equal(p.correta, cadeia.includes(p.dados.afirma), p.enunciado);
    if (p.correta) { verdadeiras++; assert.equal(p.errosTipicos[0].codigo, 'processo_verdadeiro_dado_como_falso'); }
    else { falsas++; assert.equal(p.errosTipicos[0].codigo, 'processo_fora_da_cadeia_dado_como_verdadeiro'); }
  }
  assert.ok(falsas > 300 && verdadeiras > 300, falsas + '/' + verdadeiras);
});

test('N3: na escolha da evolução só se pergunta por etapas que partem do étimo (com hífen); as outras ficam em V/F', () => {
  let esc = 0;
  for (const p of itens('processos-fonologicos-evolucao', 1500, ['escolha'])) {
    esc++;
    const e = P.fonologia.find((x) => x.id === p.dados.id);
    assert.ok(e.cadeia[p.dados.passo].de.endsWith('-'), p.enunciado);
  }
  assert.ok(esc > 500);
  assert.ok(itens('processos-fonologicos-evolucao', 1500, ['vf']).some((p) => !P.fonologia.find((x) => x.id === p.dados.id).cadeia[p.dados.passo].de.endsWith('-')));
});

test('N1: o enunciado da evolução tem um só modelo, que não diz nem deixa adivinhar quantas etapas a palavra tem', () => {
  const ESC = /^Na passagem de «\*\*[^*]+ > [^*]+\*\*», que processo fonológico ocorre\?$/;
  const VF = /^Na passagem de «\*\*[^*]+ > [^*]+\*\*» ocorre a [a-zçãáâéêóíúô]+\.$/;
  let vistos = 0;
  for (const p of itens('processos-fonologicos-evolucao', 800)) {
    assert.ok(!/etapa|várias|duas|vem do étimo/.test(p.enunciado), p.enunciado);
    assert.match(p.enunciado, p.formato === 'escolha' ? ESC : VF);
    vistos++;
  }
  assert.ok(vistos > 1000);
  // o número de etapas não aparece como atributo da entrada: nenhuma exceção DEFATR esconde um adivinho acima do limite
  for (const e of corpusDe('processos-fonologicos-evolucao')) assert.deepEqual(Object.keys(e.attrs), []);
  assert.deepEqual(Object.keys(DEFATR).filter((id) => /processos-fonologicos/.test(id)), []);
});

test('I4: a mudança de sentido diz o que é (sem «houve mudança de sentido» solto) e a restrição nunca é a resposta', () => {
  for (const p of itens('etimo-semantica-classe', 400, ['vf']).filter((q) => q.contexto === 'mudanca')) {
    assert.ok(!/Houve (alargamento|mudança)/.test(p.enunciado), p.enunciado);
    assert.match(p.enunciado, /O sentido (alargou-se: ficou mais geral|passou a ser outro, sem se alargar nem se restringir)\.$/);
    assert.ok(!/restri[cç]ão|restringiu/.test(p.enunciado.replace('sem se alargar nem se restringir', '')), p.enunciado);
  }
});

test('I6: nenhum marco usado nos itens cai em dois períodos pelas datas da página (séc. XVI) e o de 1536 saiu', () => {
  const vistos = new Set();
  for (const formato of ['escolha', 'vf']) for (let sem = 1; sem <= 600; sem++) {
    const p = G.gerar('origem-portugues-periodo', sem, { formato, contexto: 'marco' });
    vistos.add(p.dados.marco);
    assert.ok(!/Oliveira|1536|Lusíadas|1572/.test(JSON.stringify(p)), p.enunciado);
  }
  assert.ok(!P.origem.some((x) => (x.marcos || []).some((m) => /Oliveira|1536/.test(m))), 'o marco de 1536 ainda está nos dados');
  // um por período, todos de séculos que só um período abrange (antigo XII-XIV, médio XIV-XVI, clássico XVI-XVIII, moderno XVIII-)
  assert.ok(vistos.size >= 6 && [...vistos].some((m) => /Vieira/.test(m)), [...vistos].join(' | '));
  for (const nome of ['Português antigo', 'Português médio', 'Português clássico', 'Português moderno']) {
    assert.ok(G.obter('origem-portugues-periodo').corpus.marco.some((e) => e.certo === nome), nome);
  }
});

test('I2: a via é sempre uma troca dentro do mesmo par (popular/erudita) e nunca usa palavras de outros pares', () => {
  const pares = P.pares.filter((x) => x.tipo === 'divergentes');
  for (const p of itens('etimo-semantica-via', 800)) {
    const par = pares.find((x) => x.id === p.dados.id);
    const todas = par.palavras.map((w) => w.palavra);
    for (const outro of pares) if (outro !== par) for (const w of outro.palavras) {
      if (todas.includes(w.palavra)) continue;
      assert.ok(!new RegExp('(^|[^\\p{L}])' + w.palavra + '([^\\p{L}]|$)', 'u').test(p.enunciado), 'palavra de outro par: ' + p.enunciado);
    }
    assert.ok(['popular', 'erudita'].includes(p.dados.afirma));
    if (!p.correta) assert.match(p.errosTipicos[0].codigo, /^(popular_como_erudita|erudita_como_popular)$/);
  }
  assert.equal(G.contextosDe(G.obter('etimo-semantica-classe')).includes('etimo'), false);
});

// Adivinho por semelhança de letras (revisão da Task 6): escolhe a opção mais parecida com alguma palavra do enunciado (distância de
// Levenshtein normalizada). Em V/F, classifica como verdadeira a afirmação cujo valor afirmado é mais parecido com o alvo destacado do que
// a mediana (aprendida em 1500 itens e aplicada a 1500 itens novos).
const lev = (a, b) => {
  const m = a.length, n = b.length;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[n];
};
const limpa = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z ]/g, ' ');
const simil = (a, b) => 1 - lev(a, b) / Math.max(a.length, b.length, 1);
const melhorSimil = (opcao, enunciado) => Math.max(0, ...limpa(enunciado).split(' ').filter((w) => w.length >= 3).flatMap((w) => limpa(opcao).split(' ').filter((o) => o.length >= 3).map((o) => simil(o, w))));

test('regra 18: um adivinho por semelhança de letras (opção ou afirmação mais parecida com o enunciado) acerta ≤ 0,35 em escolha e ≤ 0,6 em V/F', () => {
  const falhas = [];
  const tab = {};
  for (const id of escolhas()) {
    const ps = lista(id, 1500, ['escolha']);
    let certos = 0;
    for (const p of ps) {
      const sc = p.opcoes.map((o) => melhorSimil(o, p.enunciado));
      const m = Math.max(...sc);
      const idx = sc.map((x, i) => (x === m ? i : -1)).filter((i) => i >= 0);
      certos += idx.includes(p.correta) ? 1 / idx.length : 0;
    }
    tab[id + ' [escolha]'] = (certos / ps.length).toFixed(3);
    if (certos / ps.length > 0.35) falhas.push(id + ' escolha ' + (certos / ps.length).toFixed(3));
  }
  // só nos geradores em que o valor afirmado é uma palavra ou um nome do corpus (capitais, continentes, sentidos): nos outros é uma
  // etiqueta (processo, língua, via…) e a semelhança de letras com o alvo só mede a repetição dos poucos itens
  for (const id of vfs().filter((x) => ['origem-portugues-pais', 'etimo-semantica-valor'].includes(x))) {
    const alvo = (p) => (p.enunciado.match(/«\*\*([^*]+)\*\*»/) || [, ''])[1];
    const medida = (p) => { const a = String(p.dados.afirma); return Math.max(simil(limpa(a), limpa(alvo(p))), 0); };
    const treino = lista(id, 1500, ['vf']);
    const teste = lista(id, 1500, ['vf'], 70001);
    const ms = treino.map(medida).sort((x, y) => x - y);
    const lim = ms[Math.floor(ms.length / 2)];
    const certosCom = (acima) => teste.reduce((q, p) => q + (((medida(p) > lim) === acima) === p.correta ? 1 : 0), 0) / teste.length;
    const t = Math.max(certosCom(true), certosCom(false));
    tab[id + ' [vf]'] = t.toFixed(3);
    if (t > 0.6) falhas.push(id + ' V/F ' + t.toFixed(3));
  }
  if (process.env.MOSTRAR_ADIVINHOS) console.log('semelhança de letras: ' + JSON.stringify(tab, null, 1));
  assert.deepEqual(falhas, []);
});

// Adivinho pela forma do passo (revisão da Task 6, N3). Só vê o passo «de > para» do enunciado: hífen à esquerda, diferença de comprimento, letras
// mudadas (cada característica à parte, e as três juntas) e, em V/F, o processo afirmado. Aprende em 3000 itens e é medido em 3000 itens novos.
// O hífen é um artefacto de apresentação (marca o étimo) e tem de ficar dentro dos limites da regra 18. A diferença de comprimento e as letras
// mudadas são a própria matéria (encurtar a palavra sugere apócope ou síncope) e, com 71 etapas no corpus, quase identificam a etapa: medem-se e
// mostram-se com MOSTRAR_ADIVINHOS, mas não se limitam aqui (ver o relatório da Task 6, ronda 3).
test('regra 18: o hífen à esquerda do passo não deixa adivinhar o processo (escolha ≤ 0,35, V/F ≤ 0,6)', () => {
  const feats = (p) => {
    const m = p.enunciado.match(/«\*\*([^*]+) > ([^*]+)\*\*»/);
    const de = m[1].replace(/-$/, ''), para = m[2];
    return ['h:' + m[1].endsWith('-'), 'dl:' + Math.max(-3, Math.min(3, para.length - de.length)), 'ch:' + Math.min(4, lev(limpa(de).replace(/ /g, ''), limpa(para).replace(/ /g, '')))];
  };
  const falhas = [];
  const tab = {};
  for (const [id, ctx] of [['processos-fonologicos-evolucao', null], ['processos-fonologicos-conjunto', 'processo']]) {
    const sel = (n, formato, sem) => lista(id, n, [formato], sem).filter((p) => (ctx ? p.contexto === ctx : true));
    for (const [nome, sub] of [['hífen', [0]], ['comprimento', [1]], ['letras mudadas', [2]], ['as três', [0, 1, 2]]]) {
      const F = (p) => sub.map((i) => feats(p)[i]);
      if (!id.includes('conjunto')) {
        const tr = sel(3000, 'escolha'), te = sel(3000, 'escolha', 70001);
        const cnt = {}, tot = {};
        for (const p of tr) for (const k of F(p)) { const kk = k + '>' + p.opcoes[p.correta]; cnt[kk] = (cnt[kk] || 0) + 1; tot[k] = (tot[k] || 0) + 1; }
        let c = 0;
        for (const p of te) {
          const sc = p.opcoes.map((o) => F(p).reduce((s, k) => s + Math.log(((cnt[k + '>' + o] || 0) + 0.5) / ((tot[k] || 0) + 5)), 0));
          const mx = Math.max(...sc), idx = sc.map((x, i) => (Math.abs(x - mx) < 1e-9 ? i : -1)).filter((i) => i >= 0);
          c += idx.includes(p.correta) ? 1 / idx.length : 0;
        }
        tab[id + ' [escolha] ' + nome] = (c / te.length).toFixed(3);
        if (nome === 'hífen' && c / te.length > 0.35) falhas.push(id + ' escolha ' + (c / te.length).toFixed(3));
      }
      const tr = sel(3000, 'vf'), te = sel(3000, 'vf', 70001);
      const cv = {};
      for (const p of tr) for (const k of F(p)) { const kk = k + '|' + p.dados.afirma; (cv[kk] = cv[kk] || [0, 0])[p.correta ? 1 : 0]++; }
      let c = 0;
      for (const p of te) {
        const s = F(p).reduce((a, k) => { const m = cv[k + '|' + p.dados.afirma] || [0, 0]; return a + Math.log((m[1] + 1) / (m[0] + 1)); }, 0);
        c += s === 0 ? 0.5 : ((s > 0) === p.correta ? 1 : 0);
      }
      tab[id + ' [vf] ' + nome] = (c / te.length).toFixed(3);
      if (nome === 'hífen' && c / te.length > 0.6) falhas.push(id + ' V/F ' + (c / te.length).toFixed(3));
    }
  }
  if (process.env.MOSTRAR_ADIVINHOS) console.log('forma do passo: ' + JSON.stringify(tab, null, 1));
  assert.deepEqual(falhas, []);
});

// ------------------------------------------------------------------------------------------------ revisão final (vaga de correções)

test('apócope: nunca é distrator em fé, pé e lã (fee > fé lê-se como queda do -e final, como mese > mês)', () => {
  for (const id of PROC_IDS) for (const p of itens(id, 1500)) {
    if (!['fe', 'pe', 'la'].includes(p.dados.id)) continue;
    if (p.formato === 'escolha') p.opcoes.forEach((o, i) => { if (i !== p.correta) assert.ok(!/apócope/.test(o), id + ' ' + p.dados.id + ': ' + o); });
    else if (!p.correta) assert.notEqual(p.dados.afirma, 'apócope', id + ' ' + p.dados.id);
  }
});

test('a explicação do falso não cola a definição à palavra: a definição vem numa frase própria, depois da cadeia', () => {
  let n = 0;
  for (const p of itens('processos-fonologicos-conjunto', 800, ['vf'])) {
    if (p.correta) continue;
    n++;
    const t = p.errosTipicos[0].explicacao;
    assert.match(t, /^A [^ .:]+ não (ocorre|está entre os processos anotados) na passagem de [^:.]+ a [^:.]+\. (Ocorrem, por esta ordem|Anotados): [^:]+\. [A-ZÁÉÍÓÚÂÊÔÃÕÇ][^:]*: /, t);
  }
  assert.ok(n > 100);
});

test('EXCECOES não guarda códigos de processos que nenhum gerador nem quiz emite', () => {
  const nomes = P.PROCESSOS.map((x) => x.nome.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ /g, '_'));
  const emitidos = new Set();
  for (const d of defs()) for (const c of d.codigos || []) emitidos.add(c);
  const pagina = fs.readFileSync(PAGINA, 'utf8');
  const painel = M.painel || require('../js/painel.js') && M.painel;
  const orfaos = Object.keys(M.painel.EXCECOES).filter((c) => {
    const m = /^([a-z]+)_como_([a-z]+)$/.exec(c);
    return m && nomes.includes(m[1]) && nomes.includes(m[2]) && !emitidos.has(c) && !pagina.includes("'" + c + "'");
  });
  assert.deepEqual(orfaos, []);
});
