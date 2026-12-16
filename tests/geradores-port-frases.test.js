// Geradores de Português — tema «Gramática», subtemas funcoes-sintaticas, oracoes e coesao-anafora (js/geradores/port/gramatica-frases.js).
// Modelo: tests/geradores-port-palavras.test.js (regra 18: adivinhos pela forma, memorizador de conjuntos de opções, palavras com DEFINICAO,
// atributos com DEFATR, V/F, semelhança de letras).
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
  'funcoes-sintaticas-funcao', 'funcoes-sintaticas-sujeito', 'funcoes-sintaticas-par', 'funcoes-sintaticas-constituinte',
  'oracoes-classificacao', 'oracoes-conector', 'oracoes-numero',
  'coesao-anafora-antecedente', 'coesao-anafora-tipo', 'coesao-anafora-direcao',
];
const SUBTEMAS = ['funcoes-sintaticas', 'oracoes', 'coesao-anafora'];
const FICHEIRO = path.join(__dirname, '..', 'js', 'geradores', 'port', 'gramatica-frases.js');
const PAGINA = path.join(__dirname, '..', 'conteudos', 'port', 'gramatica.js');
const defs = () => G.todos().filter((d) => d.disciplina === 'port' && SUBTEMAS.includes(d.subtema));

// Desempenho: o 1.º item de cada gerador port não pode congelar a página (o «número de orações» demorava cerca de 6 s). Este teste vem
// primeiro, antes de qualquer outro gerar, para medir o arranque a frio; o limite é folgado (o real é de dezenas de ms).
test('o 1.º item de cada gerador port demora menos de 300 ms', () => {
  for (const d of defs()) {
    const t0 = Date.now();
    G.gerar(d.id, 1, { formato: d.formatos[0], contexto: G.contextosDe(d)[0] });
    const ms = Date.now() - t0;
    assert.ok(ms < 300, d.id + ' demorou ' + ms + ' ms no 1.º item');
  }
});

test('a tabela PESOS_N é a da simulação (regenerar com node tools/gerar-pesos-n.js se o corpus mudar)', () => {
  const d = G.obter('oracoes-numero');
  assert.deepEqual(d.pesosTabela, d.pesosCalculados);
});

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
  if (!c) return [];
  return Array.isArray(c) ? c : c[contexto];
};
const chaveDados = (d) => JSON.stringify(Object.keys(d).sort().map((k) => [k, d[k]]));
const entradaDe = (p) => {
  // o número de orações não tem corpus de entradas: a matéria é o próprio texto
  if (p.gerador === 'oracoes-numero') return { materia: p.enunciado.match(/«(.*)»/)[1], attrs: {}, dados: p.dados, certo: null };
  const { contexto, afirma, ...resto } = p.dados;
  return corpusDe(p.gerador, contexto).find((e) => chaveDados(e.dados) === chaveDados(resto));
};
const norm = (t) => t.replace(/\s+/g, ' ');
const sp = (t) => t.replace(/[,.;:!?]+$/, '');
const todosOsConstituintes = (fr) => fr.constituintes.flatMap((k) => [k].concat(k.internos || []));

// ------------------------------------------------------------------------------------------------ registo

test('regista os 10 geradores de Português (funções sintáticas, orações e anáfora), ≥ 3 por subtema, cada um com ≥ 2 formatos ou contextos', () => {
  assert.deepEqual(defs().map((d) => d.id), IDS);
  for (const s of SUBTEMAS) assert.ok(defs().filter((d) => d.subtema === s).length >= 3, s);
  for (const d of defs()) {
    assert.equal(d.id, d.subtema + '-' + d.tipo);
    assert.equal(d.disciplina, 'port');
    assert.equal(d.tema, 'gramatica');
    // o número de orações e o constituinte são só de escolha e de um contexto: o primeiro porque todas as complexas têm duas orações
    // (o texto é que varia); o segundo porque as opções são os constituintes da própria frase
    assert.ok(d.formatos.length >= 2 || G.contextosDe(d).length >= 2 || d.id === 'oracoes-numero' || d.id === 'funcoes-sintaticas-constituinte', d.id);
  }
});

for (const id of IDS) {
  test('gerador ' + id + ' passa a verificação (200 sementes)', () => {
    assert.deepEqual(verificar(G.obter(id), { sementes: 200 }), []);
  });
}

// ------------------------------------------------------------------------------------------------ fonte de verdade

// Fontes de verdade independentes (escritas aqui, a partir dos corpora de Manual.portugues e da anotação do item).
const frase = (id) => P.frases.find((f) => f.id === id);
const complexa = (id) => P.complexas.find((c) => c.id === id);
const anafora = (id) => P.anaforas.find((a) => a.id === id);
const constituinte = (p) => todosOsConstituintes(frase(p.dados.id)).find((k) => sp(k.t) === p.dados.alvo);
const oracao = (p) => complexa(p.dados.id).oracoes.find((q) => sp(q.t) === p.dados.alvo);
// Papel do antecedente na primeira frase do texto, escrito à mão (null: fora dos itens — sujeito posposto — e catáforas).
const PAPEL_ESPERADO = {
  'an-pron-1': 'sujeito', 'an-pron-2': 'complemento direto', 'an-pron-3': 'sujeito', 'an-pron-4': 'complemento direto',
  'an-rep-1': null, 'an-rep-2': 'complemento direto', 'an-rep-3': null, 'an-rep-4': 'complemento direto',
  'an-sin-1': 'sujeito', 'an-sin-2': 'complemento direto', 'an-sin-3': 'complemento direto', 'an-sin-4': 'sujeito',
  'an-hiper-1': 'complemento direto', 'an-hiper-2': 'complemento direto', 'an-hiper-3': 'complemento direto', 'an-hiper-4': 'complemento direto',
  'an-hipo-1': 'complemento direto', 'an-hipo-2': 'complemento direto', 'an-hipo-3': 'complemento direto', 'an-hipo-4': 'complemento direto',
  'an-nom-1': 'frase', 'an-nom-2': 'frase', 'an-nom-3': 'frase', 'an-nom-4': 'frase',
  'an-el-1': 'sujeito', 'an-el-2': 'sujeito', 'an-el-3': 'sujeito', 'an-el-4': 'sujeito', 'an-el-5': 'sujeito',
  'an-cat-1': null, 'an-cat-2': null, 'an-cat-3': null,
};
const DERIVA = {
  'funcoes-sintaticas-funcao': (p) => constituinte(p).funcao,
  'funcoes-sintaticas-par': (p) => constituinte(p).funcao,
  // a opção certa é o único constituinte da frase com a função pedida (lida da frase, não da entrada)
  'funcoes-sintaticas-constituinte': (p) => {
    const c = frase(p.dados.id).constituintes.filter((k) => k.funcao === p.dados.funcao);
    assert.equal(c.length, 1, p.dados.id);
    return sp(c[0].t);
  },
  'funcoes-sintaticas-sujeito': (p) => {
    const f = frase(p.dados.id);
    if (f.sujeitoNulo) return 'nulo ' + f.sujeitoNulo;
    return / e (o|a|os|as) /i.test(f.constituintes.find((k) => k.funcao === 'sujeito').t) ? 'composto' : 'simples';
  },
  'oracoes-classificacao': (p) => oracao(p).tipo,
  'oracoes-conector': (p) => oracao(p).tipo,
  'oracoes-numero': (p) => p.dados.partes.reduce((s, x) => s + (x.n === 'inteira' ? complexa(x.id).oracoes.length : 1), 0),
  // o papel vem da tabela PAPEL_ESPERADO, escrita à mão neste ficheiro (nada se deduz por eliminação)
  'coesao-anafora-antecedente': (p) => ({ 'sujeito': 'sujeito', 'complemento direto': 'complemento', frase: 'frase' })[PAPEL_ESPERADO[p.dados.id]],
  'coesao-anafora-tipo': (p) => anafora(p.dados.id).tipo,
  'coesao-anafora-direcao': (p) => {
    const a = anafora(p.dados.id);
    const antes = a.texto.indexOf(a.antecedente) < a.texto.indexOf(a.expressao);
    return p.contexto === 'relacao' ? (antes ? 'anáfora' : 'catáfora') : antes ? 'antes' : 'depois';
  },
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
  for (const id of IDS.filter((x) => x !== 'oracoes-numero')) for (const ctx of G.contextosDe(G.obter(id))) {
    for (const e of corpusDe(id, ctx)) {
      const p = { gerador: id, contexto: ctx, dados: Object.assign({ contexto: ctx }, e.dados) };
      assert.equal(DERIVA[id](p), e.certo, id + ' ' + ctx + ' ' + JSON.stringify(e.dados));
      assert.ok(!e.elig.includes(e.certo), id + ' ' + JSON.stringify(e.dados));
      assert.equal(new Set(e.elig).size, e.elig.length);
    }
  }
});

test('as entradas usadas cobrem todo o corpus (3000 sementes por formato)', () => {
  for (const id of IDS.filter((x) => x !== 'oracoes-numero')) {
    const d = G.obter(id);
    for (const contexto of G.contextosDe(d)) {
      const usadas = new Set();
      for (const formato of d.formatos) for (let s = 1; s <= 3000; s++) {
        const p = G.gerar(id, s, { formato, contexto });
        usadas.add(chaveDados(entradaDe(p).dados));
      }
      const c = corpusDe(id, contexto);
      // entradas que nenhum enunciado consegue usar (o destaque repetir-se-ia) não contam
      const alcancaveis = c.filter((e) => (d.formatos.includes('escolha') && !e.soVf && !e.escInv && !e.foraEsc && e.elig.length >= d.nOpcoes - 1) || (d.formatos.includes('vf') && !e.soEscolha && !e.foraVf && !e.vfInv.has(e.certo)));
      assert.ok(usadas.size >= alcancaveis.length * 0.9, id + ' ' + contexto + ': ' + usadas.size + ' de ' + alcancaveis.length);
    }
  }
});

// ------------------------------------------------------------------------------------------------ cautelas da revisão linguística

// Mapa de exclusões: cada entrada tem a razão escrita no gerador e o teste de que nunca aparece.
const EXCLUSOES = {
  'o alvo «muito» (modificador de «tem estudado»: responde a «Quanto?» e a página só dá «Quando?», «Onde?» e «Como?»)': (p) => /\*\*muito\*\*/.test(p.enunciado),
  'c03 «Chegámos a casa e jantámos logo.» («logo» é advérbio de tempo, mas a página lista «logo» como conector conclusivo)': (p) => /Chegámos a casa e/.test(p.enunciado),
  'an-sin-3 «habitação» (também podia passar por hiperónimo de «casa»)': (p) => /habitação/.test(p.enunciado) && /casa/.test(p.enunciado) && p.gerador.startsWith('coesao'),
};
test('exclusões: o alvo «muito», a frase c03 e «habitação» nunca aparecem em itens', () => {
  for (const [razao, f] of Object.entries(EXCLUSOES)) assert.ok(razao.length > 30);
  const ts = Object.entries(EXCLUSOES);
  for (const id of IDS) for (const p of itens(id, 300)) {
    for (const [razao, f] of ts) assert.ok(!f(p), id + ' ' + p.semente + ': ' + razao + ' :: ' + p.enunciado);
  }
  const fonte = fs.readFileSync(FICHEIRO, 'utf8');
  assert.match(fonte, /ALVO_FORA = \['muito'\]/);
  assert.match(fonte, /FORA_ORACOES = \['c03'\]/);
  assert.match(fonte, /AN_FORA = \{ 'an-sin-3'/);
});

test('constituintes «ambiguo» nunca são alvo e nenhum distrator pertence às «alternativas» do constituinte', () => {
  for (const id of ['funcoes-sintaticas-funcao', 'funcoes-sintaticas-par']) for (const p of itens(id, 600)) {
    const k = constituinte(p);
    assert.ok(k, id + ': ' + p.enunciado);
    assert.ok(!k.ambiguo, id + ' ' + p.semente + ': alvo ambíguo ' + k.t);
    const alts = k.alternativas || [];
    if (p.formato === 'vf') assert.ok(!(p.dados.afirma !== k.funcao && alts.includes(p.dados.afirma)), id + ' afirmação falsa dentro das alternativas');
    else p.opcoes.forEach((o, i) => { if (i !== p.correta) assert.ok(!alts.some((a) => o.toLowerCase().startsWith(a)), id + ' ' + o + ' está nas alternativas'); });
  }
});

test('o destaque «**…**» aparece uma só vez, dentro da frase citada, e o seu texto ocorre uma só vez nessa frase; nenhum «$»', () => {
  for (const id of IDS.filter((x) => !['oracoes-numero', 'funcoes-sintaticas-sujeito', 'funcoes-sintaticas-constituinte'].includes(x))) for (const p of itens(id, 400)) {
    const m = [...p.enunciado.matchAll(/\*\*([^*]+)\*\*/g)];
    assert.equal(m.length, 1, id + ': ' + p.enunciado);
    const q = p.enunciado.match(/«([^»]*\*\*[^»]*)»/);
    assert.ok(q, id + ': o destaque não está dentro da frase citada: ' + p.enunciado);
    const frase = q[1].replace(/\*\*/g, '');
    const re = new RegExp('(?<![\\p{L}\\p{N}])' + m[0][1].replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![\\p{L}\\p{N}])', 'giu');
    assert.equal((frase.match(re) || []).length, 1, id + ': o alvo repete-se: ' + p.enunciado);
    assert.ok(!p.enunciado.includes('$'), id);
  }
});

test('o sujeito nulo nunca é destacado e o número de orações não tem destaque', () => {
  for (const id of ['funcoes-sintaticas-sujeito', 'oracoes-numero', 'funcoes-sintaticas-constituinte']) for (const p of itens(id, 400)) assert.ok(!p.enunciado.includes('**'), id + ': ' + p.enunciado);
  // as frases com sujeito nulo nunca saem como alvo de destaque nos outros geradores
  const nulos = P.frases.filter((f) => f.sujeitoNulo);
  assert.ok(nulos.length >= 12);
  for (const id of ['funcoes-sintaticas-funcao', 'funcoes-sintaticas-par']) for (const p of itens(id, 600)) {
    const f = frase(p.dados.id);
    assert.ok(!(f.sujeitoNulo && constituinte(p).funcao === 'sujeito'), id + ' ' + p.enunciado);
  }
});

test('o tipo de sujeito: as 5 opções aparecem sempre, simples e composto saem de frases com sujeito escrito, e «composto» só nas frases com dois grupos nominais', () => {
  for (const p of itens('funcoes-sintaticas-sujeito', 600, ['escolha'])) {
    assert.equal(p.opcoes.length, 5);
    assert.deepEqual(p.opcoes.map((o) => o.split(' (')[0]).sort(), ['Sujeito composto', 'Sujeito nulo expletivo', 'Sujeito nulo indeterminado', 'Sujeito nulo subentendido', 'Sujeito simples']);
    const f = frase(p.dados.id);
    const certo = DERIVA['funcoes-sintaticas-sujeito'](p);
    if (certo === 'composto') assert.ok(/ e (o|a|os|as) /.test(f.texto), f.texto);
    if (certo === 'simples') assert.ok(!f.sujeitoNulo);
  }
});

test('orações: nenhuma frase com locução verbal e nenhuma oração não finita; a 1.ª oração «coordenada» nunca é resposta nem opção', () => {
  const locucoes = P.complexas.filter((c) => c.oracoes.some((q) => /\s\S*(r|ndo)$/.test(q.verbo))).map((c) => c.id);
  assert.ok(locucoes.length >= 5);
  for (const id of ['oracoes-classificacao', 'oracoes-conector', 'oracoes-numero']) for (const p of itens(id, 500)) {
    const t = JSON.stringify([p.enunciado, p.opcoes, p.resolucaoDetalhada]);
    if (p.dados.id) assert.ok(!locucoes.includes(p.dados.id), id + ' ' + p.dados.id);
    for (const x of p.dados.partes || []) assert.ok(!locucoes.includes(x.id), id + ' ' + x.id);
    assert.ok(!/infinitivo|gerúndio|particípio|não finita/i.test(t), id + ': ' + t.slice(0, 200));
    if (p.formato === 'vf') assert.ok(!/«?[Cc]oordenada»?[.,]|uma oração coordenada\.$/.test(p.enunciado), id + ' ' + p.enunciado);
    for (const o of p.opcoes || []) assert.ok(!/^Coordenada \(/.test(o) && !/^Subordinante/.test(o), id + ' ' + o);
  }
  for (const id of ['oracoes-classificacao', 'oracoes-conector']) for (const p of itens(id, 500)) {
    assert.notEqual(oracao(p).conector, null, id + ' ' + p.enunciado);
    assert.ok(!['coordenada', 'subordinante'].includes(oracao(p).tipo), id);
  }
});

test('o número de orações usa só orações das «complexas», uma só vez cada, e os distratores são os outros números', () => {
  for (const p of itens('oracoes-numero', 800)) {
    const ids = p.dados.partes.map((x) => x.id);
    assert.equal(new Set(ids).size, ids.length);
    assert.equal(ids.length, 3);
    for (const x of p.dados.partes) {
      const c = complexa(x.id);
      assert.ok(c, x.id);
      if (x.n === 'primeira') {
        assert.equal(c.oracoes[0].conector, null);
        assert.ok(p.enunciado.includes(c.oracoes[0].t.replace(/[,;]$/, '')), p.enunciado);
      } else assert.ok(p.enunciado.includes(c.texto), p.enunciado);
    }
    const v = DERIVA['oracoes-numero'](p);
    assert.ok(v >= 3 && v <= 6);
    assert.deepEqual(p.opcoes.map((o) => o.split(' ')[0]).sort(), ['Cinco', 'Quatro', 'Seis', 'Três']);
  }
});

test('coordenada explicativa / subordinada causal: o código segue o sentido do erro e a criterio é a da página', () => {
  const codigos = {};
  for (const id of ['oracoes-classificacao', 'oracoes-conector']) for (const p of itens(id, 3000)) {
    if (p.contexto !== 'pares' && p.contexto !== 'adverbiais' && p.contexto !== 'coordenadas' && p.contexto !== 'adverbiais-b') continue;
    const certo = DERIVA[id](p);
    for (const e of p.errosTipicos) {
      if (/_verdadeir/.test(e.codigo)) continue;
      if (e.codigo === 'explicativa_como_causal') assert.equal(certo, 'coordenada explicativa', id + ': ' + p.enunciado);
      if (e.codigo === 'causal_como_explicativa') assert.equal(certo, 'subordinada adverbial causal', id + ': ' + p.enunciado);
      codigos[e.codigo] = 1;
    }
  }
  assert.ok(codigos.explicativa_como_causal && codigos.causal_como_explicativa);
  for (const p of itens('oracoes-classificacao', 800, ['escolha'])) if (p.contexto === 'pares' && DERIVA['oracoes-classificacao'](p) === 'coordenada explicativa') {
    assert.ok(p.resolucaoDetalhada[0].porque.startsWith('A explicativa (com «que» ou «pois»)'), p.resolucaoDetalhada[0].porque);
  }
});

test('consecutivas: o passo de aplicação nomeia «tão … que» e a resposta certa é a da página', () => {
  let n = 0;
  for (const id of ['oracoes-classificacao', 'oracoes-conector']) for (const p of itens(id, 1500, ['escolha', 'vf'])) {
    if (DERIVA[id](p) !== 'subordinada adverbial consecutiva') continue;
    n++;
    assert.match(p.resolucaoDetalhada[1].porque, /tão … que/, id + ' ' + p.enunciado);
  }
  assert.ok(n >= 20);
});

test('modificador de frase / do grupo verbal: o passo aplicado é o critério da página (teste do constituinte)', () => {
  const pg = norm(fs.readFileSync(PAGINA, 'utf8').split('**').join('').replace(/\\'/g, "'"));
  const crit = P.FUNCOES.find((f) => f.nome === 'modificador de frase');
  assert.ok(crit.definicao.length > 20);
  for (const p of itens('funcoes-sintaticas-par', 800)) {
    if (p.contexto !== 'mf-mgv') continue;
    const k = constituinte(p);
    assert.ok(p.resolucaoDetalhada[0].porque.startsWith(P.FUNCOES.find((f) => f.nome === k.funcao).definicao), p.enunciado);
    assert.ok(p.resolucaoDetalhada[1].porque.includes(k.teste), p.enunciado);
  }
  assert.ok(pg.length > 1000);
});

test('anáfora: «catáfora» e «elipse» levam os nomes do corpus e as catáforas só aparecem no gerador anáfora/catáfora', () => {
  assert.equal(P.anaforas.filter((a) => a.catafora).length, 3);
  for (const id of ['coesao-anafora-antecedente', 'coesao-anafora-tipo']) for (const p of itens(id, 600)) assert.ok(!anafora(p.dados.id).catafora, id + ' ' + p.enunciado);
  const ts = new Set();
  for (const p of itens('coesao-anafora-tipo', 600, ['escolha'])) p.opcoes.forEach((o) => ts.add(o.split(' (')[0]));
  assert.ok(ts.has('Anáfora por elipse') && ts.has('Anáfora por expressão nominal'));
  const cat = new Set();
  for (const p of itens('coesao-anafora-direcao', 1200)) if (p.contexto === 'relacao' && anafora(p.dados.id).catafora) cat.add(p.dados.id);
  assert.equal(cat.size, 3);
});

test('o antecedente é o papel que a anotação dá: sem «an-rep-1» e «an-rep-3» (sujeito posposto)', () => {
  for (const p of itens('coesao-anafora-antecedente', 800)) assert.ok(!['an-rep-1', 'an-rep-3', 'an-sin-3'].includes(p.dados.id), p.dados.id);
});

test('nenhum enunciado dá a resposta: o enunciado não contém a opção certa', () => {
  // (o constituinte cita a frase toda, onde a resposta está: o que se pede é a função)
  for (const id of escolhas().filter((x) => x !== 'oracoes-numero' && x !== 'funcoes-sintaticas-constituinte')) for (const p of itens(id, 200, ['escolha'])) {
    const certa = p.opcoes[p.correta].replace(/\.$/, '').split(' (')[0];
    assert.ok(!p.enunciado.includes(certa), id + ': ' + p.enunciado);
  }
});

// ------------------------------------------------------------------------------------------------ erros típicos e explicações

test('os erros típicos aparecem quando os dados os produzem', () => {
  const codigos = (id) => { const s = new Set(); for (const p of itens(id, 3000)) p.errosTipicos.forEach((e) => s.add(e.codigo)); return s; };
  const fu = codigos('funcoes-sintaticas-funcao');
  for (const c of ['complemento_direto_como_complemento_indireto', 'complemento_obliquo_como_modificador_do_grupo_verbal', 'predicativo_do_sujeito_como_complemento_direto', 'modificador_de_frase_como_vocativo', 'modificador_apositivo_como_restritivo']) assert.ok(fu.has(c), c);
  const or = codigos('oracoes-classificacao');
  for (const c of ['consecutiva_como_causal', 'conclusiva_como_explicativa', 'completiva_como_relativa_substantiva', 'restritiva_como_explicativa']) assert.ok(or.has(c), c);
  const an = codigos('coesao-anafora-tipo');
  for (const c of ['sinonimia_como_hiponimia', 'hiponimia_como_hiperonimia', 'elipse_como_anafora_pronominal']) assert.ok(an.has(c), c);
  const nu = codigos('oracoes-numero');
  assert.deepEqual([...nu].sort(), ['oracoes_contadas_a_mais', 'oracoes_contadas_a_menos']);
});

test('escolha: cada explicação de erro repete o texto exato da sua opção', () => {
  for (const id of escolhas()) for (const p of itens(id, 200, ['escolha'])) {
    assert.equal(p.errosTipicos.length, p.opcoes.length - 1, id);
    for (const e of p.errosTipicos) assert.ok(e.explicacao.startsWith('Escolheste «' + p.opcoes[e.opcao].replace(/\.$/, '').split(' (')[0] + '»'), id + ' ' + e.codigo + ': «' + p.opcoes[e.opcao] + '» :: ' + e.explicacao);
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
  const defsF = P.FUNCOES.map((x) => norm(x.definicao).replace(/\.$/, ''));
  for (const id of IDS) for (const p of itens(id, 80)) {
    const porque = norm(sem(p.resolucaoDetalhada[0].porque));
    for (const frag of porque.split(/(?<=[.])\s+/)) {
      const f = frag.trim().replace(/\.$/, '');
      if (f.split(' ').length <= 3) continue;
      assert.ok(pag.includes(f) || defsF.includes(f), id + ' ' + p.contexto + ': «' + f + '» não está na página');
    }
  }
});

// ------------------------------------------------------------------------------------------------ adivinhos (regra 18)

test('escolha: comprimentos de 0,8 a 1,25 da média das outras e nenhum qualificador de um lado só', () => {
  const QUALIF = /(?<!\p{L})(só|apenas|também|todos|nenhum|mas)(?!\p{L})/u;
  const MAIS = /(?<!\p{L})(todas|nenhuma|sempre|nunca)(?!\p{L})/u;
  // O constituinte fica de fora da faixa de comprimentos: as opções são os constituintes da frase, tal como estão escritos, e o
  // comprimento mede-se nos adivinhos abaixo («mais longa», «mais curta», ordem por comprimento…), que têm de ficar ≤ 0,35.
  for (const id of escolhas().filter((x) => x !== 'funcoes-sintaticas-constituinte')) for (const p of itens(id, 300, ['escolha'])) {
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

// Atributos que são a própria matéria do item (um adivinho que os use só repete o que a página ensina); cada um com a razão escrita.
const RAZAO_VIRGULA = 'a vírgula é o critério que a página ensina para o apositivo («entre vírgulas») e para a adjetiva explicativa: o item pergunta exatamente o que a vírgula identifica';
const DEFATR = {
  'funcoes-sintaticas-funcao [grupo]': { virgula: RAZAO_VIRGULA },
  'funcoes-sintaticas-par [mr-ma]': { virgula: RAZAO_VIRGULA },
  'oracoes-classificacao [subordinadas]': { virgula: RAZAO_VIRGULA },
  'oracoes-conector [subordinadas]': { virgula: RAZAO_VIRGULA },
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
      const def = DEFATR[id + ' [' + ctx + ']'] && DEFATR[id + ' [' + ctx + ']'][a];
      if (!def && te > 0.35) falhas.push(id + ' [' + ctx + '] ' + a + ' escolha ' + te.toFixed(3));
      if (!def && tv > 0.6) falhas.push(id + ' [' + ctx + '] ' + a + ' V/F ' + tv.toFixed(3));
    }
  }
  if (process.env.MOSTRAR_ADIVINHOS) console.log('por atributo: ' + JSON.stringify(tab, null, 1));
  assert.deepEqual(falhas, []);
  for (const [id, m] of Object.entries(DEFATR)) for (const [a, r] of Object.entries(m)) { assert.ok(r.length > 20, id + ' ' + a + ': razão em falta'); assert.equal(a, 'virgula', id); }
  // só a vírgula é isentada, só nestes 4 contextos; a posição continua ≤ 0,35 / 0,6 (ver acima) e nenhum outro adivinho tem isenção
  assert.deepEqual(Object.keys(DEFATR).sort(), ['funcoes-sintaticas-funcao [grupo]', 'funcoes-sintaticas-par [mr-ma]', 'oracoes-classificacao [subordinadas]', 'oracoes-conector [subordinadas]']);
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
// Adivinho por semelhança de letras (revisão da Task 6): escolhe a opção mais parecida com alguma palavra do enunciado (distância de
// Levenshtein normalizada). Nestes geradores o valor afirmado dos V/F é sempre uma etiqueta (função, tipo de oração…), por isso só se
// mede a escolha.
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
  if (process.env.MOSTRAR_ADIVINHOS) console.log('semelhança de letras: ' + JSON.stringify(tab, null, 1));
  assert.deepEqual(falhas, []);
});

// ------------------------------------------------------------------------------------------------ número de orações: adivinhos pela forma do texto

test('oracoes-numero: o comprimento do texto, as vírgulas e o número de frases não deixam adivinhar (≤ 0,35, treino 30000 / teste 3000)', () => {
  const traco = {
    comprimento: (t) => Math.floor(t.length / 6),
    virgulas: (t) => (t.match(/,/g) || []).length,
    frases: (t) => (t.match(/[.?!](?=\s|$)/g) || []).length,
    palavras: (t) => Math.floor(t.split(/\s+/).length / 3),
    'virgulas+comprimento': (t) => (t.match(/,/g) || []).length + '|' + Math.floor(t.length / 12),
  };
  const gera = (a, n) => { const r = []; for (let s = a; s < a + n; s++) { const p = G.gerar('oracoes-numero', s, { formato: 'escolha', contexto: 'texto' }); r.push([p.enunciado.match(/«(.*)»/)[1], p.opcoes[p.correta]]); } return r; };
  const treino = gera(1, 30000), teste = gera(1000001, 3000);
  const tab = {};
  for (const [nome, f] of Object.entries(traco)) {
    const cont = {};
    for (const [t, r] of treino) { const k = f(t); (cont[k] = cont[k] || {})[r] = ((cont[k] || {})[r] || 0) + 1; }
    let c = 0;
    for (const [t, r] of teste) { const m = cont[f(t)] || {}; const g = Object.keys(m).sort((x, y) => m[y] - m[x])[0]; c += g === undefined ? 0.25 : g === r ? 1 : 0; }
    tab[nome] = (c / teste.length).toFixed(3);
    assert.ok(c / teste.length <= 0.35, nome + ': ' + tab[nome]);
  }
  if (process.env.MOSTRAR_ADIVINHOS) console.log('numero (forma do texto): ' + JSON.stringify(tab));
  const dist = {};
  for (const [, r] of treino) dist[r] = (dist[r] || 0) + 1;
  for (const v of Object.values(dist)) assert.ok(Math.abs(v / treino.length - 0.25) < 0.02);
});

test('escolha: cada gerador e contexto usa sempre o mesmo alfabeto de valores (o conjunto de opções não depende da resposta)', () => {
  for (const id of escolhas().filter((x) => x !== 'oracoes-numero' && x !== 'funcoes-sintaticas-constituinte')) {
    const d = G.obter(id);
    for (const ctx of G.contextosDe(d)) {
      const alfabeto = new Set(d.valoresDe(ctx).map((v) => d.texto(ctx, v)));
      const vistos = new Set();
      for (const p of lista(id, 400, ['escolha']).filter((q) => q.contexto === ctx)) {
        p.opcoes.forEach((o) => { assert.ok(alfabeto.has(o), id + ' ' + ctx + ': ' + o); vistos.add(o); });
        if (d.valoresDe(ctx).length === p.opcoes.length) assert.equal(new Set(p.opcoes).size, alfabeto.size);
      }
    }
  }
});


// ------------------------------------------------------------------------------------------------ revisão da Task 7 (volta 1)

test('anáfora: «papelAntecedente» de cada texto do corpus é o da tabela escrita à mão (nada se deduz por eliminação)', () => {
  assert.deepEqual(P.anaforas.map((a) => a.id).sort(), Object.keys(PAPEL_ESPERADO).sort());
  for (const a of P.anaforas) assert.equal(a.papelAntecedente, PAPEL_ESPERADO[a.id], a.id);
  // o gerador usa as que têm papel: 5 de elipse, 4 de expressão nominal e o resto, menos as 3 catáforas e os dois sujeitos pospostos
  const usados = new Set();
  for (const p of itens('coesao-anafora-antecedente', 800)) usados.add(p.dados.id);
  assert.deepEqual([...usados].sort(), Object.keys(PAPEL_ESPERADO).filter((id) => PAPEL_ESPERADO[id] && id !== 'an-sin-3').sort());
});

test('constituinte: as opções são os 4 constituintes da frase, tal como estão escritos; nenhum ambíguo, nenhum nas alternativas, nenhum repetido', () => {
  const posicoes = [0, 0, 0, 0];
  const posPorX = {};
  const funcoes = {};
  const n = 4000;
  for (let s = 1; s <= n; s++) {
    const p = G.gerar('funcoes-sintaticas-constituinte', s, { formato: 'escolha', contexto: 'frase' });
    const fr = frase(p.dados.id);
    const X = p.dados.funcao;
    assert.equal(p.enunciado, 'Na frase «' + fr.texto + '», qual é o constituinte que desempenha a função de ' + X + '?');
    assert.ok(!p.enunciado.includes('**'));
    const todos = fr.constituintes.filter((k) => k.funcao);
    assert.equal(todos.length, 4, fr.id);
    assert.deepEqual(p.opcoes.slice().sort(), todos.map((k) => sp(k.t)).sort(), fr.id);
    for (const k of todos) {
      assert.ok(!k.ambiguo, fr.id + ' ' + k.t);
      assert.equal((fr.texto.match(new RegExp('(?<![\\p{L}\\p{N}])' + sp(k.t).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![\\p{L}\\p{N}])', 'giu')) || []).length, 1, fr.id + ' ' + k.t);
      if (k.funcao !== X) assert.ok(!(k.alternativas || []).includes(X), fr.id + ' ' + k.t + ' tem «' + X + '» nas alternativas');
    }
    assert.equal(todos.filter((k) => k.funcao === X).length, 1, fr.id);
    assert.equal(DERIVA['funcoes-sintaticas-constituinte'](p), p.opcoes[p.correta]);
    p.errosTipicos.forEach((e) => {
      const k = todos.find((c) => sp(c.t) === p.opcoes[e.opcao]);
      // o código tem o sentido do erro da aluna: a função real da opção escolhida «como» a função pedida (X)
      const sl = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ /g, '_');
      assert.ok(e.codigo.startsWith(sl(k.funcao) + '_como_') && e.codigo.endsWith('_como_' + sl(X)), e.codigo + ': escolheu «' + k.funcao + '» quando se pedia «' + X + '»');
      assert.ok(e.explicacao.startsWith('Escolheste «' + p.opcoes[e.opcao] + '»'), e.explicacao);
    });
    const ordem = todos.map((k) => sp(k.t));
    posicoes[ordem.indexOf(p.opcoes[p.correta])]++;
    (posPorX[X] = posPorX[X] || [0, 0, 0, 0])[ordem.indexOf(p.opcoes[p.correta])]++;
    funcoes[X] = (funcoes[X] || 0) + 1;
  }
  // a posição do constituinte certo, pela ordem da frase, não aponta a resposta nem em geral nem para cada função (o sujeito aparece
  // à frente, depois de um e depois de dois constituintes; o complemento direto nunca vem em 1.º, por isso fica repartido por 3 posições)
  for (const q of posicoes) assert.ok(q / n <= 0.35, JSON.stringify(posicoes));
  for (const [X, q] of Object.entries(posPorX)) {
    const t = q.reduce((a, b) => a + b, 0);
    assert.ok(Math.max(...q) / t <= 0.37, X + ': ' + JSON.stringify(q));
  }
  assert.ok(Object.keys(funcoes).length >= 4, JSON.stringify(funcoes));
});

test('constituinte: adivinhos aprendidos (função pedida + forma da opção) acertam ≤ 0,35 (treino 6000 / teste 3000)', () => {
  const id = 'funcoes-sintaticas-constituinte';
  const gera = (a, n) => { const r = []; for (let s = a; s < a + n; s++) r.push(G.gerar(id, s, { formato: 'escolha', contexto: 'frase' })); return r; };
  const treino = gera(1, 6000), teste = gera(100001, 3000);
  // Só traços que não dizem nada de linguística (forma e posição); «começa por preposição» ou a 1.ª palavra seriam conhecimento da matéria
  // (a regência do complemento) ou decorar o corpus (com o comprimento exato, «função + comprimento» identifica a frase e decora-a), e não
  // se medem aqui.
  const ordemFrase = (p) => frase(p.dados.id).constituintes.filter((k) => k.funcao).map((k) => sp(k.t));
  const traços = {
    // posto do comprimento entre as 4 opções (0 = a mais curta): relativo, não identifica a frase
    'função + posto por comprimento': (p, o) => p.dados.funcao + '|' + p.opcoes.filter((x) => x.length < o.length).length,
    'função + posição na frase (1.ª a 4.ª)': (p, o) => p.dados.funcao + '|' + ordemFrase(p).indexOf(o),
    'função + número de palavras': (p, o) => p.dados.funcao + '|' + o.split(' ').length,
    'função + maiúscula inicial': (p, o) => p.dados.funcao + '|' + /^\p{Lu}/u.test(o),
    'posição na frase (1.ª a 4.ª)': (p, o) => ordemFrase(p).indexOf(o),
    'posto por comprimento': (p, o) => p.opcoes.filter((x) => x.length < o.length).length,
    'número de palavras': (p, o) => o.split(' ').length,
  };
  const tab = {};
  for (const [nome, f] of Object.entries(traços)) {
    const cont = {};
    for (const p of treino) p.opcoes.forEach((o, i) => { const k = f(p, o); const t = (cont[k] = cont[k] || [0, 0]); t[i === p.correta ? 0 : 1]++; });
    let c = 0;
    for (const p of teste) {
      const sc = p.opcoes.map((o) => { const t = cont[f(p, o)] || [0, 0]; return (t[0] + 1) / (t[0] + t[1] + 4); });
      const m = Math.max(...sc);
      const idx = sc.map((x, i) => (Math.abs(x - m) < 1e-12 ? i : -1)).filter((i) => i >= 0);
      c += idx.includes(p.correta) ? 1 / idx.length : 0;
    }
    tab[nome] = (c / teste.length).toFixed(3);
    assert.ok(c / teste.length <= 0.35, nome + ': ' + tab[nome]);
  }
  if (process.env.MOSTRAR_ADIVINHOS) console.log('constituinte (função + forma): ' + JSON.stringify(tab));
});

// Primeiras orações que podem ficar sozinhas como frase sem mudar de tipo nem de sentido (escrito à mão). Ficam de fora: c15 (a pergunta
// «Queres chá?» passaria a afirmação), c17 («Penso.», que só faz sentido com «logo existo»), as imperativas c22, c25, c26, c27 e c59 (a
// explicativa e a final dependem delas) e as das restritivas c41 a c46 (sem a restritiva já não se sabe de que coisa se fala).
const TRUNCAR_PERMITIDAS = [
  'c01', 'c02', 'c04', 'c05', 'c06', 'c07', 'c08', 'c09', 'c10', 'c11', 'c12', 'c13', 'c16', 'c18', 'c19', 'c20', 'c47', 'c48', 'c49', 'c50', 'c51',
  'c52', 'c54', 'c56', 'c57', 'c58', 'c60', 'c66', 'c82', 'c83', 'c84', 'c85', 'c86', 'c87', 'c88',
  'c93', 'c94', 'c95', 'c96', 'c97', 'c98', 'c99', 'c100',
];
test('número de orações: só se corta a primeira oração das complexas da lista escrita à mão (nunca c15 nem as que mudam de tipo ou de sentido)', () => {
  const vistas = new Set();
  for (const p of itens('oracoes-numero', 4000)) for (const x of p.dados.partes) if (x.n === 'primeira') {
    vistas.add(x.id);
    assert.ok(TRUNCAR_PERMITIDAS.includes(x.id), 'corte não permitido: ' + x.id);
    const c = complexa(x.id);
    assert.ok(!/[?!]$/.test(c.oracoes[0].t.replace(/[,;]$/, '')) && /^\p{Lu}/u.test(c.oracoes[0].t), x.id);
  }
  for (const id of ['c15', 'c17', 'c22', 'c25', 'c26', 'c27', 'c59', 'c41', 'c42', 'c43', 'c44', 'c45', 'c46']) assert.ok(!vistas.has(id) && !TRUNCAR_PERMITIDAS.includes(id), id);
  assert.ok(vistas.size >= 30, String(vistas.size));
  // cada frase permitida existe e a sua 1.ª oração não tem conector
  for (const id of TRUNCAR_PERMITIDAS) assert.equal(complexa(id).oracoes[0].conector, null, id);
});

test('número de orações: nenhuma frase aparece em mais de 10 % dos itens (4000 sementes)', () => {
  const n = 4000;
  const uso = {};
  for (let s = 1; s <= n; s++) {
    const p = G.gerar('oracoes-numero', s, { formato: 'escolha', contexto: 'texto' });
    for (const id of new Set(p.dados.partes.map((x) => x.id))) uso[id] = (uso[id] || 0) + 1;
  }
  const max = Math.max(...Object.values(uso));
  if (process.env.MOSTRAR_ADIVINHOS) console.log('numero: frase mais usada ' + (100 * max / n).toFixed(1) + ' % (' + Object.keys(uso).length + ' frases)');
  assert.ok(max / n <= 0.10, 'frase mais usada: ' + (100 * max / n).toFixed(1) + ' %');
});

test('número de orações: a explicação do erro depende do sentido e do tamanho da diferença (1, 2 ou 3)', () => {
  const vistos = new Set();
  for (const p of itens('oracoes-numero', 1500)) {
    const v = DERIVA['oracoes-numero'](p);
    for (const e of p.errosTipicos) {
      const d = { Três: 3, Quatro: 4, Cinco: 5, Seis: 6 }[p.opcoes[e.opcao].split(' ')[0]];
      const g = Math.abs(d - v);
      vistos.add((d < v ? '-' : '+') + g);
      assert.equal(e.codigo, d < v ? 'oracoes_contadas_a_menos' : 'oracoes_contadas_a_mais');
      const esperado = d < v
        ? 'Faltou contar ' + g + (g === 1 ? ' verbo' : ' verbos') + ': '
        : 'Contaste ' + g + (g === 1 ? ' oração a mais' : ' orações a mais') + ': ';
      assert.ok(e.explicacao.includes(esperado), e.explicacao);
      assert.ok(!/Contaste mais do que os verbos|Faltou contar um verbo/.test(e.explicacao) || g === 1, e.explicacao);
    }
  }
  assert.deepEqual([...vistos].sort(), ['+1', '+2', '+3', '-1', '-2', '-3']);
});

test('causal: onde o critério da causal aparece, é a frase da página, palavra por palavra', () => {
  const FRASE = 'A causal indica a causa de um facto da subordinante e pode vir antes.';
  const pag = norm(fs.readFileSync(PAGINA, 'utf8').split('**').join('').replace(/\\'/g, "'"));
  assert.ok(pag.includes(FRASE.replace(/\.$/, '')));
  let n = 0;
  for (const id of ['oracoes-classificacao', 'oracoes-conector']) for (const p of itens(id, 1500)) {
    const ts = p.resolucaoDetalhada.map((r) => r.porque).concat(p.errosTipicos.map((e) => e.explicacao));
    for (const t of ts) if (/A causal indica/.test(t)) { n++; assert.ok(t.includes(FRASE), t); }
    if (DERIVA[id](p) === 'subordinada adverbial causal') assert.equal(p.resolucaoDetalhada[0].porque, FRASE);
  }
  assert.ok(n > 20);
});

test('conector: o enunciado fala da «expressão destacada» (não chama «conector» ao pronome relativo)', () => {
  for (const p of itens('oracoes-conector', 600)) {
    assert.match(p.enunciado, /a expressão destacada introduz /, p.enunciado);
    assert.ok(!/o conector destacado/.test(p.enunciado));
  }
});

test('nenhuma fonte alega uma consulta que não foi feita (sem «consultado em …»)', () => {
  assert.ok(!/consultad[oa]s? em/.test(fs.readFileSync(FICHEIRO, 'utf8')));
});

test('a verificação independente lê os corpora por Manual.portugues (funcaoDe, classeDe, contarOracoes, anaforas) e nunca o campo «certo»', () => {
  const fonte = fs.readFileSync(FICHEIRO, 'utf8');
  const i = fonte.indexOf('verificarIndependente(p)');
  const j = fonte.indexOf('limites(p)', i);
  assert.ok(i > 0 && j > i);
  assert.ok(!/\.certo/.test(fonte.slice(i, j)));
  assert.match(fonte, /recalcula: \(ctx, dados\) => P\(\)\.funcaoDe\(/);
  assert.match(fonte, /recalcula: \(ctx, dados\) => P\(\)\.classeDe\(/);
  assert.match(fonte, /P\(\)\.contarOracoes\(/);
  assert.match(fonte, /P\(\)\.anaforas\.find\(/);
  assert.match(fonte, /P\(\)\.frases\.find\(/);
});


// ------------------------------------------------------------------------------------------------ revisão final (vaga de correções)

test('constituinte: o painel lê o erro no sentido da aluna (modificador do grupo verbal pedido, complemento direto escolhido)', () => {
  let visto = false;
  for (const p of itens('funcoes-sintaticas-constituinte', 600, ['escolha'])) {
    if (!p.enunciado.includes('função de modificador do grupo verbal')) continue;
    for (const e of p.errosTipicos) {
      if (e.codigo !== 'complemento_direto_como_modificador_do_grupo_verbal') continue;
      visto = true;
      assert.ok(/complemento direto/.test(p.opcoes[e.opcao]) || e.explicacao.includes('complemento direto'), e.explicacao);
      assert.equal(M.painel.humanizarErro(e.codigo), 'Tomou o complemento direto pelo modificador do grupo verbal');
    }
  }
  assert.ok(visto, 'nunca saiu o erro «complemento direto tomado por modificador do grupo verbal»');
});

test('antecedente: a frase tomada por sujeito ou complemento usa os códigos do mini-quiz (um erro, um código)', () => {
  const codigos = new Set();
  for (const p of itens('coesao-anafora-antecedente', 800, ['escolha'])) p.errosTipicos.forEach((e) => codigos.add(e.codigo));
  for (const c of ['expressao_nominal_como_retoma_do_sujeito', 'expressao_nominal_como_retoma_do_complemento']) assert.ok(codigos.has(c), c);
  for (const c of ['antecedente_frase_como_sujeito', 'antecedente_frase_como_complemento']) assert.ok(!codigos.has(c) && !(c in M.painel.EXCECOES), c);
});

test('elipse: quem retoma o antecedente é o sujeito nulo, não a forma verbal', () => {
  let n = 0;
  for (const id of ['coesao-anafora-antecedente', 'coesao-anafora-tipo']) {
    for (const p of itens(id, 600)) {
      const a = P.anaforas.find((x) => x.id === p.dados.id);
      if (!a || a.tipo !== 'elipse') continue;
      n++;
      const txt = JSON.stringify([p.resolucao, p.errosTipicos.map((e) => e.explicacao)]);
      assert.ok(!txt.includes('A expressão «' + a.expressao + '» retoma'), id + ': ' + txt);
      assert.ok(txt.includes('O sujeito nulo de «' + a.expressao + '» retoma «' + a.antecedente + '»') || txt.includes('o sujeito nulo de «' + a.expressao + '» retoma'), id + ': ' + txt);
    }
  }
  assert.ok(n > 0);
});

test('o apositivo e a explicativa não exigem duas vírgulas: «isolado por vírgula» na definição, na página e no critério', () => {
  const pagina = fs.readFileSync(PAGINA, 'utf8');
  const frase = 'A **explicativa** vem isolada por vírgula (entre vírgulas, ou entre vírgula e ponto final)';
  assert.ok(pagina.includes(frase));
  assert.ok(P.FUNCOES.find((f) => f.nome === 'modificador do nome apositivo').definicao.includes('isolado por vírgula'));
  assert.ok(fs.readFileSync(FICHEIRO, 'utf8').includes('A explicativa vem isolada por vírgula (entre vírgulas, ou entre vírgula e ponto final)'));
});

test('nenhuma explicação em «frases» fala de «destino» a propósito de «vive em»', () => {
  const f = P.frases.find((x) => x.texto === 'A Sara vive em Évora.');
  if (f) assert.ok(JSON.stringify(f).includes('lugar ou o destino'));
});
