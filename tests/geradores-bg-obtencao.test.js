// Geradores de Biologia e Geologia — Biologia, tema «Obtenção de matéria» (js/geradores/bg/obtencao-materia.js).
// Modelo: tests/geradores-bg-biodiversidade.test.js (regra 18, tabela DEFINICAO, adivinhos aprendidos).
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
const Bio = M.biologia;
const DB = M.dadosBiologia;

const IDS = [
  'heterotrofia-digestao', 'heterotrofia-tubo', 'heterotrofia-adaptacao',
  'membrana-transportes-transporte', 'membrana-transportes-meio', 'membrana-transportes-isotonico', 'membrana-transportes-experiencia', 'membrana-transportes-secrecao',
  'fotossintese-fase', 'fotossintese-balanco', 'fotossintese-origem', 'fotossintese-limitante', 'fotossintese-cor', 'fotossintese-quimiossintese',
];
const SUBTEMAS = ['heterotrofia', 'membrana-transportes', 'fotossintese'];
const defs = () => G.todos().filter((d) => d.disciplina === 'bg' && d.tema === 'obtencao-materia');

function* itens(id, sementes, formatos, inicio = 1) {
  const d = G.obter(id);
  for (const formato of d.formatos) {
    if (formatos && !formatos.includes(formato)) continue;
    for (const contexto of G.contextosDe(d)) for (let s = inicio; s < inicio + sementes; s++) yield G.gerar(id, s, { formato, contexto });
  }
}
const lista = (id, n, f, inicio) => [...itens(id, n, f, inicio)];
const escolhas = () => IDS.filter((id) => G.obter(id) && G.obter(id).formatos.includes('escolha'));
const vfs = () => IDS.filter((id) => G.obter(id) && G.obter(id).formatos.includes('vf'));
const numericos = () => IDS.filter((id) => G.obter(id) && G.obter(id).formatos.includes('numerica'));
const corpusDe = (id, contexto) => {
  const c = G.obter(id).corpus;
  return Array.isArray(c) ? c : c[contexto];
};
const entrada = (id, contexto, idEntrada) => corpusDe(id, contexto).find((e) => e.id === idEntrada);
// geradores numéricos (sem corpus escrito)
const SEM_CORPUS = ['membrana-transportes-isotonico', 'fotossintese-balanco'];
// geradores de duas situações (grelha 2 × 2) com corpus
const GRELHAS = IDS.filter((id) => !SEM_CORPUS.includes(id));
const molde = (id, ctx) => (a, b) => G.obter(id).molde(ctx, a, b);

// ------------------------------------------------------------------------------------------------ registo

test('regista os 14 geradores de Obtenção de matéria, ≥ 3 por subtema, cada um com ≥ 2 formatos ou contextos', () => {
  assert.deepEqual(defs().map((d) => d.id), IDS);
  assert.ok(defs().length >= 12);
  for (const s of SUBTEMAS) assert.ok(defs().filter((d) => d.subtema === s).length >= 3, s);
  for (const d of defs()) {
    assert.equal(d.id, d.subtema + '-' + d.tipo);
    assert.ok(SUBTEMAS.includes(d.subtema), d.id);
    assert.equal(d.disciplina, 'bg');
    assert.ok(d.formatos.length >= 2 || G.contextosDe(d).length >= 2, d.id);
  }
});

for (const id of IDS) {
  test('gerador ' + id + ' passa a verificação (200 sementes)', () => {
    assert.deepEqual(verificar(G.obter(id), { sementes: 200 }), []);
  });
}

// ------------------------------------------------------------------------------------------------ corpus

test('cada corpus tem ≥ 10 situações por contexto, sem ids nem textos repetidos, cada uma com a sua fonte de verdade e a sua fonte escrita', () => {
  for (const id of GRELHAS) {
    const d = G.obter(id);
    for (const contexto of G.contextosDe(d)) {
      const c = corpusDe(id, contexto);
      assert.ok(Array.isArray(c) && c.length >= 10, id + ' ' + contexto + ': ' + (c && c.length));
      assert.equal(new Set(c.map((e) => e.id)).size, c.length, id + ' ' + contexto + ': ids repetidos');
      assert.equal(new Set(c.map((e) => e.texto)).size, c.length, id + ' ' + contexto + ': textos repetidos');
      for (const e of c) {
        assert.ok(e.texto && e.certo !== undefined && e.errado !== undefined && e.certo !== e.errado, id + ' ' + e.id + ': sem texto ou sem fonte de verdade');
        assert.ok(typeof e.fonte === 'string' && e.fonte.length > 10, id + ' ' + e.id + ': sem fonte');
      }
    }
  }
  assert.deepEqual(IDS.filter((id) => !G.obter(id).corpus), SEM_CORPUS);
});

test('as situações usadas cobrem todo o corpus (1000 sementes por formato)', () => {
  for (const id of GRELHAS) {
    const d = G.obter(id);
    for (const contexto of G.contextosDe(d)) {
      const vistos = new Set();
      for (const formato of d.formatos) for (let s = 1; s <= 1000; s++) {
        const p = G.gerar(id, s, { formato, contexto });
        (p.dados.ids || [p.dados.id]).forEach((x) => vistos.add(x));
      }
      assert.equal(vistos.size, corpusDe(id, contexto).length, id + ' ' + contexto);
    }
  }
});

// ------------------------------------------------------------------------------------------------ fonte de verdade (grelhas)

test('em 500 sementes, a resposta de cada gerador de grelha (escolha e V/F) é a da fonte de verdade', () => {
  for (const id of GRELHAS) {
    for (const p of itens(id, 500)) {
      const ctx = p.contexto;
      if (p.formato === 'vf') {
        const e = entrada(id, ctx, p.dados.id);
        assert.equal(p.correta, JSON.stringify(p.dados.afirma) === JSON.stringify(e.certo), id + ' ' + p.semente);
        continue;
      }
      const [a, b] = p.dados.ids.map((x) => entrada(id, ctx, x).certo);
      assert.equal(p.opcoes[p.correta], molde(id, ctx)(a, b), id + ' ' + ctx + ' ' + p.semente);
    }
  }
});

test('nenhuma opção ou afirmação de texto é sempre certa ou sempre errada (1000 sementes)', () => {
  for (const id of escolhas()) {
    const visto = {};
    for (const p of itens(id, 1000)) {
      const marca = (t, v) => { const k = p.formato + ' ' + p.contexto + ': ' + t; (visto[k] = visto[k] || new Set()).add(v); };
      if (p.formato === 'escolha') p.opcoes.forEach((o, i) => marca(o, i === p.correta));
      else marca(JSON.stringify(p.dados.afirma), p.correta);
    }
    for (const [k, v] of Object.entries(visto)) assert.equal(v.size, 2, id + ' ' + k);
  }
});

// Fontes de verdade independentes (definições das páginas): o valor certo de cada situação vem dos atributos escritos nela.
const MEIO_DE = (e) => (e.cInt !== undefined ? (e.cExt < e.cInt ? 'hipotonico' : e.cExt > e.cInt ? 'hipertonico' : 'isotonico') : { menos: 'hipotonico', igual: 'isotonico', mais: 'hipertonico' }[e.solutos]);
const ESTADO = { animal: { hipotonico: 'lise', isotonico: 'normal', hipertonico: 'enrugada (crenada)' }, vegetal: { hipotonico: 'túrgida', isotonico: 'flácida', hipertonico: 'plasmolisada' } };
const FASE = { fotolise: 'fotoquimica', 'reducao-nadp': 'fotoquimica', fosforilacao: 'fotoquimica', 'absorcao-luz': 'fotoquimica', 'libertacao-o2': 'fotoquimica', 'atp-nadph-formam': 'fotoquimica',
  'fixacao-co2': 'quimica', desfosforilacao: 'quimica', 'oxidacao-nadph': 'quimica', 'formacao-glicose': 'quimica', 'ciclo-calvin': 'quimica', 'balanco-gastos': 'quimica' };
const DERIVA = {
  'heterotrofia-digestao': (e) => ({ celula: 'intracelular', cavidade: 'extracelular', fora: 'extracorporal' })[e.onde],
  'heterotrofia-tubo': (e) => (e.aberturas === 0 ? 'nenhum' : e.aberturas === 1 ? 'cavidade' : 'tubo'),
  'heterotrofia-adaptacao': (e, ctx) => (ctx === 'regime' ? (e.regime === 'herbivoro' ? 'longo' : 'curto') : e.funcao),
  'membrana-transportes-transporte': (e) => (e.via === 'vesicula-entra' ? 'endocitose' : e.via === 'vesicula-sai' ? 'exocitose' : e.via === 'agua' ? 'osmose' : e.energia ? 'ativo' : e.via === 'bicamada' ? 'simples' : 'facilitada'),
  'membrana-transportes-meio': (e, ctx) => ESTADO[e.tipo][MEIO_DE(e)],
  'membrana-transportes-experiencia': (e) => ({ varia: 'independente', mede: 'dependente', fixa: 'controlada' })[e.papel],
  'membrana-transportes-secrecao': (e) => ({ sintese: 're', empacotamento: 'golgi', transporte: 'vesicula', 'digestao-interna': 'lisossoma', saida: 'exocitose', entrada: 'endocitose' })[e.passo],
  'fotossintese-fase': (e, ctx) => (ctx === 'fase' ? FASE[e.processo] : { fotoquimica: 'tilacoides', quimica: 'estroma' }[FASE[e.processo]]),
  'fotossintese-origem': (e, ctx) => (ctx === 'marcador' ? (e.marcado === 'agua' ? 'o2' : 'glicose') : (e.luz && e.aceitador ? 'liberta' : 'nao')),
  'fotossintese-quimiossintese': (e, ctx) => (ctx === 'seres' ? (e.energia === 'luz' ? 'foto' : 'quimio') : e.propria),
};
test('o valor certo de cada situação de corpus é o que as definições das páginas dão aos seus atributos', () => {
  for (const [id, f] of Object.entries(DERIVA)) for (const ctx of G.contextosDe(G.obter(id))) for (const e of corpusDe(id, ctx)) {
    assert.equal(f(e, ctx), e.certo, id + ' ' + ctx + ' ' + e.id);
    assert.notEqual(f(e, ctx), e.errado, id + ' ' + ctx + ' ' + e.id);
  }
});

test('fator limitante: cada situação declara os três limites; o certo é o menor (Blackman) e coincide com Manual.biologia.fatorLimitante; a temperatura ótima nunca é o limitante', () => {
  const c = corpusDe('fotossintese-limitante');
  assert.ok(c.length >= 10);
  const F = DB.fatoresFotossintese;
  for (const e of c) {
    assert.equal(Bio.fatorLimitante(e.base), e.certo, e.id);
    assert.ok(!(e.base.temperatura === F.tOtima && e.certo === 'temperatura'), e.id + ': temperatura ótima como limitante');
    const l = [e.l.luz, e.l.co2, e.l.temperatura].sort((x, y) => x - y);
    assert.equal(e.l[e.certo], l[0], e.id + ': o certo é o menor limite');
    assert.ok(l[1] - l[0] >= 4, e.id + ': margem entre os dois menores limites');
    assert.ok(Math.abs(Bio.taxaFotossintese(e.base) - l[0]) < 0.06, e.id + ': taxa = menor limite');
  }
  for (const f of ['luz', 'co2', 'temperatura']) assert.ok(c.filter((e) => e.certo === f).length >= 2, f);
  // o enunciado traz os três limites em u.a. e não diz qual manipulação sobe a taxa
  for (const p of itens('fotossintese-limitante', 300)) {
    assert.match(p.enunciado, /permitiria, sozinha/, p.semente);
    assert.ok(!/faz a taxa subir|não altera a taxa/.test(p.enunciado.split(/Nestas condições/)[0] + (p.enunciado.match(/Nestas condições[^]*/) || [''])[0]), p.semente);
  }
  const errosT = new Set();
  for (const p of itens('fotossintese-limitante', 400)) p.errosTipicos.forEach((e) => errosT.add(e.codigo));
  for (const k of ['luz_como_limitante_no_patamar', 'temperatura_otima_como_limitante']) assert.ok(errosT.has(k), k);
});

test('fator limitante: a explicação do CO₂ depende da temperatura (só nos 30 °C se diz que a temperatura ótima não limita)', () => {
  const dec = (x) => String(x).replace('.', ',');
  const F = DB.fatoresFotossintese;
  const co2 = corpusDe('fotossintese-limitante').filter((e) => e.certo === 'co2');
  assert.ok(co2.some((e) => e.base.temperatura === F.tOtima) && co2.some((e) => e.base.temperatura !== F.tOtima));
  const textos = new Set();
  for (const p of itens('fotossintese-limitante', 300)) for (const m of JSON.stringify(p).matchAll(/O menor dos limites é o do CO₂[^"]*/g)) textos.add(m[0]);
  const todos = [...textos].join(' | ');
  for (const e of co2) {
    if (e.base.temperatura === F.tOtima) assert.ok(todos.includes('A temperatura ótima do modelo não é o fator limitante'), e.id);
    else assert.ok(todos.includes('A ' + e.base.temperatura + ' °C a temperatura está longe da ótima, mas o seu limite (' + dec(e.l.temperatura) + ' u.a.) é maior do que o do CO₂ (' + dec(e.l.co2) + ' u.a.)'), e.id + ': ' + e.base.temperatura);
  }
  // a regra geral (página e critério) é a mesma e não promete que aumentar a temperatura faz sempre subir a taxa
  const REGRA = 'O fator limitante é o que está mais longe do valor necessário: aproximá-lo desse valor (mais luz ou CO₂; temperatura mais perto da ótima) faz subir a taxa.';
  const p0 = G.gerar('fotossintese-limitante', 1, { formato: 'escolha' });
  assert.ok(JSON.stringify(p0).includes(REGRA));
  assert.ok(!/aumentá-lo faz subir/.test(JSON.stringify(p0)));
});

test('fator limitante: quando o fator certo é a temperatura, nunca está nos 30 °C; «temperatura ótima como limitante» só com os 30 °C', () => {
  for (const e of corpusDe('fotossintese-limitante')) {
    if (e.certo === 'temperatura') assert.notEqual(e.base.temperatura, DB.fatoresFotossintese.tOtima, e.id);
    if (e.errado === 'temperatura' && e.certo === 'co2') assert.equal(e.base.temperatura === DB.fatoresFotossintese.tOtima, !e.codigo, e.id + ': «ótima como limitante» só com 30 °C; fora dela, outro código');
  }
});

// ------------------------------------------------------------------------------------------------ osmose (modelo; só tecido vegetal)

test('meio: o estado da célula vem sempre de Manual.biologia.estadoCelula; só o tecido vegetal (batata ou cenoura) tem números e é declarado modelo', () => {
  for (const ctx of ['meio', 'tipo']) {
    const c = corpusDe('membrana-transportes-meio', ctx);
    assert.ok(c.length >= 10);
    for (const e of c) {
      const meio = e.cInt !== undefined ? Bio.meioRelativo(e.cInt, e.cExt) : Bio.meioRelativo(1, { menos: 0.5, igual: 1, mais: 2 }[e.solutos]);
      assert.equal(e.certo, Bio.estadoCelula(e.tipo, meio), e.id);
      assert.notEqual(e.errado, e.certo);
      if (e.tipo === 'animal') assert.ok(!/\d|mol\/dm/.test(e.texto), e.id + ': números numa célula animal');
      if (/\d/.test(e.texto)) {
        assert.equal(e.tipo, 'vegetal', e.id);
        assert.match(e.texto, /batata|cenoura/, e.id);
        assert.match(e.texto, /modelo/, e.id);
        assert.match(e.texto, /tecido vegetal/, e.id);
      }
    }
  }
  const estados = new Set();
  for (const p of itens('membrana-transportes-meio', 300)) {
    for (const o of [].concat(p.opcoes || [])) estados.add(o);
    if (p.formato === 'vf') {
      assert.equal(p.figuraEnunciado.id, 'bg-osmose');
      assert.equal(p.figuraEnunciado.opcoes.modo, 'so-ver');
      assert.equal(p.figuraEnunciado.opcoes.tipo, entrada('membrana-transportes-meio', p.contexto, p.dados.id).tipo);
      assert.deepEqual(Object.keys(p.figuraEnunciado.opcoes).sort(), ['modo', 'tipo']);
    } else assert.equal(p.figuraEnunciado, undefined);
  }
  const usados = new Set();
  for (const ctx of ['meio', 'tipo']) for (const e of corpusDe('membrana-transportes-meio', ctx)) { usados.add(e.certo); usados.add(e.errado); }
  for (const s of ['lise', 'enrugada (crenada)', 'túrgida', 'plasmolisada', 'normal', 'flácida']) assert.ok(usados.has(s), s);
  const textos = JSON.stringify([...itens('membrana-transportes-meio', 200)].map((p) => [p.enunciado, p.resolucaoDetalhada]));
  assert.ok(!/crenada\)\)|lise\)/.test(textos));
});

test('isotónico: dados de variacaoMassa (5–6 concentrações, ruído pequeno e arredondado, mudança de sinal), pontoIsotonico nunca nulo, tolerância ±0,02', () => {
  const codigos = new Set();
  const [lo, hi] = DB.osmose.isotonica;
  for (const p of itens('membrana-transportes-isotonico', 600)) {
    const { cs, dms, cIso, mostrados } = p.dados;
    assert.ok(cs.length === 5 || cs.length === 6, p.semente);
    assert.ok(cIso >= lo && cIso <= hi && Math.abs(cIso * 200 - Math.round(cIso * 200)) < 1e-9, 'cIso ' + cIso);
    cs.forEach((c, i) => {
      assert.ok(Math.abs(c * 10 - Math.round(c * 10)) < 1e-9 && c >= 0 && c <= DB.osmose.cMax + 1e-9);
      const exato = Bio.variacaoMassa(c, cIso, DB.osmose.k);
      assert.ok(Math.abs(dms[i] - exato) <= 0.45, p.semente + ': ruído ' + (dms[i] - exato));
      assert.ok(Math.abs(dms[i] * 10 - Math.round(dms[i] * 10)) < 1e-9, 'não arredondado ' + dms[i]);
      if (i) assert.ok(dms[i] < dms[i - 1]);
    });
    assert.ok(dms.some((d) => d > 0) && dms.some((d) => d < 0));
    const pares = mostrados.map((i) => ({ c: cs[i], dm: dms[i] }));
    const pi = Bio.pontoIsotonico(pares);
    assert.notEqual(pi, null, String(p.semente));
    assert.ok(Math.abs(p.resposta - pi) < 5e-4 + 1e-9, p.semente + ': ' + p.resposta + ' ≠ ' + pi);
    assert.equal(p.tolerancia, 0.02);
    assert.equal(p.unidade, 'mol/dm³');
    assert.ok(Math.abs(p.resposta - cIso) <= 0.06, 'resposta longe do ponto isotónico do modelo: ' + p.resposta + ' vs ' + cIso);
    assert.match(p.enunciado, /modelo/);
    assert.match(p.enunciado, /batata/);
    assert.ok(!/cenoura|animal|glóbulo/.test(p.enunciado));
    assert.ok(!/:.*:/.test(p.enunciado.replace(/\d:\d/g, '')), p.enunciado);
    if (p.contexto === 'par') assert.equal(mostrados.length, 2);
    else assert.equal(mostrados.length, cs.length);
    for (const e of p.errosTipicos) { codigos.add(e.codigo); assert.ok(Math.abs(e.valor - p.resposta) > 0.02, p.semente + ' ' + e.codigo); }
  }
  for (const c of ['media_das_concentracoes_em_vez_de_interpolar', 'concentracao_de_menor_variacao_como_isotonica', 'interpolou_com_os_pesos_trocados', 'concentracao_do_primeiro_valor_negativo_como_isotonica']) assert.ok(codigos.has(c), c);
});

// ------------------------------------------------------------------------------------------------ digestão e tubo

test('tubo: a hidra tem cavidade gastrovascular (por vezes chamada tubo digestivo incompleto), com uma só abertura; só a minhoca e o humano têm tubo completo', () => {
  const c = corpusDe('heterotrofia-tubo');
  for (const e of c) {
    if (e.ser === 'hidra' || e.ser === 'planaria') assert.equal(e.certo, 'cavidade', e.id);
    if (e.certo === 'tubo') assert.ok(['minhoca', 'humano'].includes(e.ser), e.id);
    assert.ok(!(e.certo === 'tubo' && e.errado === 'tubo'));
  }
  assert.ok(c.filter((e) => e.certo === 'tubo').every((e) => ['minhoca', 'humano'].includes(e.ser)));
  let achou = false;
  for (const p of itens('heterotrofia-tubo', 400, ['escolha', 'vf'])) {
    const t = JSON.stringify(p.resolucaoDetalhada);
    if (/hidra/.test(p.enunciado)) { assert.match(t, /cavidade gastrovascular \(por vezes chamada tubo digestivo incompleto\), com uma só abertura/); achou = true; }
    assert.ok(!/tubo digestivo incompleto/.test(p.enunciado), 'o enunciado não pode dar a resposta');
  }
  assert.ok(achou);
});

test('digestão: três tipos, cada um com situações próprias e erros típicos existentes', () => {
  const c = corpusDe('heterotrofia-digestao');
  for (const v of ['intracelular', 'extracelular', 'extracorporal']) assert.ok(c.filter((e) => e.certo === v).length >= 3, v);
  const cs = new Set();
  for (const p of itens('heterotrofia-digestao', 500)) p.errosTipicos.forEach((e) => cs.add(e.codigo));
  for (const k of ['digestao_intracelular_como_extracelular', 'digestao_intracelular_como_extracorporal']) assert.ok(cs.has(k), k);
});

// ------------------------------------------------------------------------------------------------ transporte, secreção e experiência

test('transporte: a bomba de Na⁺/K⁺ é transporte ativo; nenhuma resolução diz «só» em geral', () => {
  const c = corpusDe('membrana-transportes-transporte');
  const bomba = c.find((e) => e.id === 'bomba-na-k');
  assert.equal(bomba.certo, 'ativo');
  const cs = new Set();
  for (const p of itens('membrana-transportes-transporte', 600)) p.errosTipicos.forEach((e) => cs.add(e.codigo));
  assert.ok(cs.has('bomba_de_na_k_como_transporte_passivo'));
  assert.ok(cs.has('difusao_facilitada_como_transporte_ativo') && cs.has('saida_por_endocitose'));
  for (const p of itens('membrana-transportes-transporte', 300)) for (const r of p.resolucao) assert.ok(!/(^|[^a-zà-ú])só\b/i.test(r.replace(/^\*\*[^*]*\*\*/, '')), p.semente + ': «só» numa resolução: ' + r);
});

test('secreção: a ordem é RE → complexo de Golgi → vesícula → exocitose em todas as resoluções', () => {
  const cadeia = /retículo endoplasmático rugoso \(RE rugoso\) → complexo de Golgi → vesícula de secreção → exocitose/;
  const ordem = ['re', 'golgi', 'vesicula', 'exocitose'];
  for (const p of itens('membrana-transportes-secrecao', 300)) {
    assert.match(JSON.stringify(p.resolucaoDetalhada), cadeia);
    assert.ok(!/Golgi →[^"]*retículo/.test(JSON.stringify(p.resolucaoDetalhada)));
  }
  const ps = new Set(corpusDe('membrana-transportes-secrecao').map((e) => e.certo));
  for (const o of ordem) assert.ok(ps.has(o), o);
  const cs = new Set();
  for (const p of itens('membrana-transportes-secrecao', 600)) p.errosTipicos.forEach((e) => cs.add(e.codigo));
  for (const k of ['re_rugoso_como_complexo_de_golgi', 'complexo_de_golgi_como_re_rugoso', 'lisossoma_na_via_de_secrecao', 'saida_por_endocitose']) assert.ok(cs.has(k), k);
});

test('experiência: as variáveis independente, dependente e controlada têm ≥ 3 situações cada, só com tecido vegetal', () => {
  const c = corpusDe('membrana-transportes-experiencia');
  for (const v of ['independente', 'dependente', 'controlada']) assert.ok(c.filter((e) => e.certo === v).length >= 3, v);
  for (const e of c) assert.ok(!/animal|glóbulo/.test(e.texto), e.id);
});

// ------------------------------------------------------------------------------------------------ fotossíntese

test('fase: cada passo tem fase e local (fotoquímica nos tilacoides; química no estroma) e a figura é a das fases em «so-ver»', () => {
  for (const ctx of ['fase', 'local']) assert.ok(corpusDe('fotossintese-fase', ctx).length >= 10);
  for (const p of itens('fotossintese-fase', 100, ['vf'])) {
    assert.equal(p.figuraEnunciado.id, 'bg-fotossintese-fases');
    assert.equal(p.figuraEnunciado.opcoes.modo, 'so-ver');
  }
  const local = corpusDe('fotossintese-fase', 'local');
  assert.ok(local.some((e) => e.certo === 'tilacoides') && local.some((e) => e.certo === 'estroma'));
});

test('balanço: n de 1 a 6 glucoses, tolerância 0 e a resposta é a de Manual.biologia.balancoFotossintese', () => {
  const ns = new Set();
  const codigos = new Set();
  for (const p of itens('fotossintese-balanco', 600)) {
    const { n, contexto } = p.dados;
    ns.add(n);
    assert.ok(n >= 1 && n <= 6);
    assert.equal(p.resposta, Bio.balancoFotossintese(n)[contexto], p.semente);
    assert.equal(p.tolerancia, 0);
    assert.equal(p.resposta, DB.fotossintese.porGlicose[contexto] * n);
    if (n === 1) assert.match(p.enunciado, /uma molécula de glicose/);
    else assert.ok(!/\b1 moléculas/.test(p.enunciado));
    for (const e of p.errosTipicos) { codigos.add(e.codigo); assert.notEqual(e.valor, p.resposta); }
  }
  assert.deepEqual([...ns].sort(), [1, 2, 3, 4, 5, 6]);
  for (const c of ['contou_so_uma_glicose', 'somou_o_n_em_vez_de_multiplicar', 'usou_o_nadph_em_vez_do_atp', 'usou_o_atp_em_vez_do_nadph', 'usou_o_nadph_em_vez_do_co2']) assert.ok(codigos.has(c), c);
});

test('origem: o O₂ vem da água em todas as resoluções; «o O₂ vem do CO₂» só aparece como erro típico', () => {
  for (const p of itens('fotossintese-origem', 300)) {
    const res = JSON.stringify(p.resolucaoDetalhada);
    assert.match(res, /água/);
    assert.ok(!/O₂ vem do CO₂|O₂ vem do dióxido/.test(res + p.enunciado + JSON.stringify(p.opcoes || [])), p.semente);
    if (p.contexto === 'marcador') assert.match(res, /O₂ vem da água/);
  }
  const cs = new Set();
  for (const p of itens('fotossintese-origem', 400)) p.errosTipicos.forEach((e) => cs.add(e.codigo));
  assert.ok(cs.has('o2_da_fotossintese_vem_do_co2'));
  // na reação de Hill (sem CO₂), com luz e aceitador liberta-se O₂
  for (const e of corpusDe('fotossintese-origem', 'hill')) assert.equal(e.certo, e.luz && e.aceitador ? 'liberta' : 'nao', e.id);
});

test('cor: cada item diz a gama das três bandas (azul-violeta 400–500, verde 500–600 com o amarelo, vermelho 600–700 com o laranja) e a figura é o espetro em «so-ver»', () => {
  const B = DB.bandasCor;
  for (const p of itens('fotossintese-cor', 150)) {
    for (const b of B) assert.ok(p.enunciado.includes(b.nome + ' (' + b.de + '–' + b.ate + ' nm'), p.semente + ': ' + b.nome);
    assert.match(p.enunciado, /inclui o amarelo/);
    assert.match(p.enunciado, /inclui o laranja/);
    assert.equal(p.figuraEnunciado.id, 'bg-taxa-fotossintese');
    assert.deepEqual(p.figuraEnunciado.opcoes, { separador: 'espetro', modo: 'so-ver' });
    if (/eficaz/.test(p.enunciado) && /ação/.test(p.enunciado)) assert.match(p.enunciado, /eficácia/);
  }
  const c = corpusDe('fotossintese-cor');
  assert.ok(c.some((e) => e.pigmento === 'acao') && c.some((e) => e.pigmento === 'carotenoides'));
  const banda = (nm) => B.find((b) => nm >= b.de && nm <= b.ate).nome;
  const tipo = (e) => e.nm.map(banda).sort().join('/');
  for (const e of c) {
    const [n1, n2] = e.nm;
    const v = (nm) => Bio.absorcao(e.pigmento, nm);
    assert.ok(Math.abs(v(n1) - v(n2)) >= 0.15, e.id);
    const maior = v(n1) > v(n2) ? Math.min(n1, n2) === n1 ? 'curto' : 'longo' : Math.min(n1, n2) === n1 ? 'longo' : 'curto';
    assert.equal(e.certo, e.sentido === 'mais' ? maior : maior === 'curto' ? 'longo' : 'curto', e.id);
    assert.equal(e.certoNm, e.certo === 'curto' ? Math.min(n1, n2) : Math.max(n1, n2), e.id);
  }
  // balanceamento: em cada pigmento e sentido, o tipo de bandas e o sentido do comprimento de onda não decidem a resposta (≈ metade cada)
  const grupos = {};
  for (const e of c) {
    const g = e.pigmento + ' ' + tipo(e);
    (grupos[g] = grupos[g] || { curto: 0, longo: 0 })[e.certo]++;
  }
  for (const [g, v] of Object.entries(grupos)) assert.ok(Math.abs(v.curto - v.longo) <= 1, g + ': ' + JSON.stringify(v));
  // só células de bandas AA / AR / RR (as que não são decididas só pela banda)
  for (const e of c) assert.ok(['azul-violeta/azul-violeta', 'azul-violeta/vermelho', 'vermelho/vermelho'].includes(tipo(e)), e.id + ': ' + tipo(e));
  // quando as bandas são diferentes, a banda média mais absorvida (absorcaoPorBanda) não decide sozinha: erra em cerca de metade dos pares
  let ord = 0, cruz = 0;
  for (const e of c) {
    const [n1, n2] = e.nm;
    if (banda(n1) === banda(n2)) continue;
    const rank = Bio.absorcaoPorBanda(e.pigmento).map((x) => x.nome);
    const nmMais = rank.indexOf(banda(n1)) < rank.indexOf(banda(n2)) ? n1 : n2;
    const nmCerto = e.sentido === 'mais' ? nmMais : nmMais === n1 ? n2 : n1;
    cruz++;
    if (nmCerto === e.certoNm) ord++;
  }
  assert.ok(cruz >= 20 && ord / cruz >= 0.4 && ord / cruz <= 0.7, 'banda média vs resposta: ' + ord + '/' + cruz);
});

test('quimiossíntese: seres e afirmações; fotossíntese, quimiossíntese e características comuns', () => {
  for (const ctx of ['seres', 'afirmacoes']) for (const v of ctx === 'seres' ? ['foto', 'quimio'] : ['foto', 'quimio', 'ambas']) assert.ok(corpusDe('fotossintese-quimiossintese', ctx).filter((e) => e.certo === v).length >= 3, ctx + v);
  const hidro = corpusDe('fotossintese-quimiossintese', 'seres').filter((e) => /hidrotermal|chaminé|fonte/.test(e.texto));
  assert.ok(hidro.length <= 2, 'demasiadas situações hidrotermais: ' + hidro.length);
});

// ------------------------------------------------------------------------------------------------ numéricos

test('numéricos: cada explicação de erro diz o valor desse erro; uma resposta 0 nunca é um erro típico', () => {
  const textos = (v) => {
    const r = Math.round(v * 1000) / 1000;
    const s = String(r).replace('.', ',');
    return [s, s.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')];
  };
  for (const id of numericos()) for (const p of itens(id, 200)) {
    for (const e of p.errosTipicos) assert.ok(textos(e.valor).some((t) => e.explicacao.includes(t)), id + ' ' + e.codigo + ' ' + e.valor + ': ' + e.explicacao);
    assert.equal(M.aprendizagem.detetarErro(p, '0'), null);
  }
});

// ------------------------------------------------------------------------------------------------ erros típicos

test('os erros típicos da spec §7 aparecem quando os dados os produzem', () => {
  const codigos = (id) => {
    const s = new Set();
    for (const p of itens(id, 600)) p.errosTipicos.forEach((e) => s.add(e.codigo));
    return s;
  };
  const dg = codigos('heterotrofia-digestao');
  assert.ok(dg.has('digestao_intracelular_como_extracelular'));
  assert.ok(codigos('heterotrofia-tubo').has('cavidade_gastrovascular_como_tubo_completo'));
  const me = codigos('membrana-transportes-meio');
  for (const c of ['animal_em_meio_hipertonico_com_lise', 'hipertonico_como_hipotonico_na_celula_vegetal', 'animal_em_meio_hipertonico_plasmolisada']) assert.ok(me.has(c), c);
  assert.ok(codigos('fotossintese-fase').has('fase_quimica_como_fase_fotoquimica'));
  const li = codigos('fotossintese-limitante');
  for (const c of ['luz_como_limitante_no_patamar', 'temperatura_otima_como_limitante']) assert.ok(li.has(c), c);
  const co = codigos('fotossintese-cor');
  for (const c of ['azul_violeta_como_menos_absorvida', 'vermelho_como_menos_absorvida']) assert.ok(co.has(c), c);
});

test('cada código de erro emitido tem texto em EXCECOES e no snapshot; os códigos listados são todos emitidos', () => {
  const linhas = new Set(fs.readFileSync(path.join(__dirname, 'fixtures', 'erros-humanizados.txt'), 'utf8').split(/\r?\n/).map((l) => l.split(' → ')[0]));
  const emitidos = new Set();
  const listados = new Set();
  for (const id of IDS) {
    for (const c of G.obter(id).codigos || []) listados.add(c);
    for (const p of itens(id, 800)) for (const e of p.errosTipicos) {
      emitidos.add(e.codigo);
      assert.ok(e.codigo in M.painel.EXCECOES, 'sem texto em EXCECOES: ' + e.codigo);
      assert.ok(linhas.has(e.codigo), 'sem linha no snapshot: ' + e.codigo);
    }
  }
  assert.deepEqual([...listados].filter((c) => !emitidos.has(c)), [], 'códigos listados que nunca se emitem');
  assert.deepEqual([...emitidos].filter((c) => !listados.has(c)), [], 'códigos emitidos que não estão listados');
});

test('escolha: cada explicação de erro repete o texto exato da sua opção', () => {
  for (const id of escolhas()) for (const p of itens(id, 200, ['escolha'])) {
    for (const e of p.errosTipicos) assert.ok(e.explicacao.includes('«' + p.opcoes[e.opcao].replace(/\.$/, '') + '»'), id + ' ' + e.codigo + ': «' + p.opcoes[e.opcao] + '» :: ' + e.explicacao);
  }
});

test('V/F: cada afirmação (verdadeira ou falsa) traz um erro típico de quem responde ao contrário', () => {
  for (const id of vfs()) for (const p of itens(id, 200, ['vf'])) {
    assert.ok(p.errosTipicos.length >= 1, id + ' ' + p.semente);
    if (p.correta) assert.match(p.errosTipicos[0].explicacao, /^Respondeste falso/, id);
  }
});

test('textos: sem NaN nem undefined; sem dois «dois pontos» na mesma frase; sem «1 vezes»', () => {
  const semFormulas = (t) => String(t).replace(/\$\$[\s\S]*?\$\$/g, 'F').replace(/\$[^$]*\$/g, 'F');
  for (const id of IDS) for (const p of itens(id, 80)) {
    const ts = [p.enunciado].concat(p.opcoes || [], p.resolucaoDetalhada.map((r) => r.porque + ' ' + (r.calculo || '')), p.errosTipicos.map((e) => e.explicacao), [p.verificacao.calculo]);
    for (const t of ts) {
      assert.ok(!/NaN|Infinity|undefined/.test(String(t)), id + ': ' + t);
      assert.ok(!/\b1 (vezes|passagens|níveis)\b/.test(String(t)), id + ': ' + t);
      for (const frase of semFormulas(t).split(/(?<=[.?!])\s+/)) assert.ok((frase.match(/:\s/g) || []).length < 2, id + ': ' + frase);
    }
  }
});

test('as figuras do enunciado são só as dos esquemas de Obtenção de matéria, em modo «so-ver»', () => {
  const FIGURAS = { 'membrana-transportes-meio': 'bg-osmose', 'fotossintese-fase': 'bg-fotossintese-fases', 'fotossintese-limitante': 'bg-taxa-fotossintese', 'fotossintese-cor': 'bg-taxa-fotossintese' };
  for (const id of IDS) for (const p of itens(id, 100)) {
    if (p.figuraEnunciado === undefined) continue;
    assert.equal(FIGURAS[id], p.figuraEnunciado.id, id);
    assert.equal(p.figuraEnunciado.opcoes.modo, 'so-ver', id);
    assert.ok(fs.existsSync(path.join(__dirname, '..', 'esquemas', 'bg', p.figuraEnunciado.id + '.js')), id);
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

const parte = (p, idx) => (idx.includes(p.correta) ? 1 / idx.length : 0);
const extremos = (xs, f) => { const m = f(...xs); return xs.map((x, i) => (Math.abs(x - m) < 1e-9 ? i : -1)).filter((i) => i >= 0); };
const palavras = (t) => new Set(t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').match(/[a-z0-9]{3,}/g) || []);
const VAZIAS = new Set(('que com dos das por para uma uns umas num numa nos nas aos sem mais muito pouco cada este esta esse essa isto '
  + 'qual quais como onde quando seu sua seus suas ele ela eles elas ser sao foi era ter tem tinha sobre entre ate desde pela pelo pelas '
  + 'pelos ao primeiro primeira segundo segunda outro outra ainda tambem nao sim muitos muitas').split(' '));
const conteudo = (t) => new Set([...palavras(t)].filter((w) => !VAZIAS.has(w) && !/^\d+$/.test(w)).map((w) => w.slice(0, 5)));
const jaccard = (a, b) => { const i = [...a].filter((k) => b.has(k)).length; const u = new Set([...a, ...b]).size; return u ? i / u : 0; };

// Revisão da Task 5: a opção certa nunca é a única a partilhar um radical de 5 letras com o enunciado (palavras vazias fora).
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
};

// Regra de bolso de cada tema: o atalho de quem não percebeu o conceito (com acesso ao corpus do item).
const opcaoCom = (p, f) => {
  const idx = p.opcoes.map((o, i) => (f(o) ? i : -1)).filter((i) => i >= 0);
  return idx.length ? parte(p, idx) : 1 / p.opcoes.length;
};
// Nos geradores de duas situações: o valor que a regra dá a cada situação e a opção que junta os dois.
const regraDupla = (id, regra) => (p) => {
  const f = molde(id, p.contexto);
  const [a, b] = p.dados.ids.map((x) => regra(entrada(id, p.contexto, x), p.contexto));
  const alvo = f(a, b);
  if (p.opcoes.includes(alvo)) return opcaoCom(p, (o) => o === alvo);
  const metade = (k) => (o) => o.split(';')[k] === alvo.split(';')[k];
  const idx = p.opcoes.map((o, i) => (metade(0)(o) || metade(1)(o) ? i : -1)).filter((i) => i >= 0);
  return idx.length ? parte(p, idx) : 1 / p.opcoes.length;
};
// Regra de bolso de cada gerador: o atalho de quem não percebeu o conceito e só olha para a superfície do texto. Aqui, o comprimento
// do texto de cada situação, repartido em tantos intervalos como valores certos há (o texto mais comprido ⇒ o último valor).
// (Uma regra por palavras-chave que apanhasse «oxida», «ânus» ou «vacúolo» seria a própria definição: essas palavras são o dado
// que decide, e estão controladas pelo teste das palavras, com a tabela DEFINICAO.)
const regraComprimento = (id) => (p) => {
  const ctx = p.contexto;
  const c = corpusDe(id, ctx);
  const valores = [...new Set(c.map((e) => e.certo))].sort();
  const L = c.map((e) => e.texto.length).sort((x, y) => x - y);
  const valor = (e) => {
    const rank = L.filter((x) => x < e.texto.length).length / L.length;
    return valores[Math.min(valores.length - 1, Math.floor(rank * valores.length))];
  };
  return regraDupla(id, valor)(p);
};
const REGRAS = Object.fromEntries(GRELHAS.map((id) => [id, { 'o comprimento do texto de cada situação, por intervalos, dá o valor': regraComprimento(id) }]));

test('escolha: os adivinhos pela forma das opções e a regra de bolso acertam ≤ 0,35 (≥ 1500 sementes por gerador)', () => {
  const tabela = {};
  const falhas = [];
  for (const id of escolhas()) {
    const d = G.obter(id);
    const nCtx = G.contextosDe(d).length;
    const ps = lista(id, Math.max(800, Math.ceil(1600 / nCtx)), ['escolha']);
    assert.ok(ps.length >= 1500, id);
    const regras = REGRAS[id] || {};
    if (GRELHAS.includes(id)) assert.ok(Object.keys(regras).length >= 1, id + ': sem regra de bolso');
    const todos = Object.assign({}, ADIVINHOS, regras);
    tabela[id] = {};
    for (const [nome, f] of Object.entries(todos)) {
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
test('escolha: decorar que opção está certa em cada conjunto de opções (tipo de situação) não ajuda (≤ 0,35)', () => {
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

// N4: nenhuma palavra do enunciado, sozinha, deixa adivinhar a resposta (palavras, números, unidades de 2 letras e bigramas).
const UNIDADES2 = new Set(['km', 'ma', 'ga', 'cm', 'mm', 'kg', 'ms', 'hz', 'um', 'nm']);
const termos = (t) => (t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').match(/[a-z0-9]+/g) || [])
  .filter((w) => /^\d+$/.test(w) || (w.length >= 3 ? !VAZIAS.has(w) : UNIDADES2.has(w)))
  .map((w) => (/^\d+$/.test(w) ? w : w.slice(0, 5)));
const tokens = (t) => { const s = termos(t); return new Set([...s, ...s.slice(1).map((w, i) => s[i] + ' ' + w)]); };
// Palavras excluídas, cada uma com a razão: são a própria definição do valor (o dado que decide).
const DEFINICAO = {
  'heterotrofia-digestao': {
    vacuo: 'o vacúolo digestivo é a definição de digestão intracelular da página (a degradação faz-se dentro da célula, num vacúolo)',
    celul: 'o mesmo: «dentro da célula» é a própria definição de digestão intracelular',
  },
  'fotossintese-quimiossintese': {
    oxida: 'a oxidação de substâncias inorgânicas é a definição de quimiossíntese da página (a fonte de energia); quem a descreve diz «quimiossíntese»',
  },
};
test('nenhuma palavra do enunciado, sozinha, deixa adivinhar a resposta (escolha ≤ 0,35; V/F ≤ 0,6), fora as da definição', () => {
  const tabela = {};
  const falhas = [];
  for (const id of GRELHAS) {
    const d = G.obter(id);
    for (const ctx of G.contextosDe(d)) {
      const corpus = corpusDe(id, ctx);
      const por = Object.fromEntries(corpus.map((e) => [e.id, e]));
      const W = Object.fromEntries(corpus.map((e) => [e.id, tokens(e.texto)]));
      const valores = [...new Set(corpus.map((e) => e.certo))];
      const f = molde(id, ctx);
      const valoresDe = {};
      for (const a of valores) for (const b of valores) valoresDe[f(a, b)] = [a, b];
      const esc = lista(id, 1500, ['escolha']).filter((p) => p.contexto === ctx);
      const vf = lista(id, 1500, ['vf']).filter((p) => p.contexto === ctx);
      const possivel = (x, v) => v === por[x].certo || v === por[x].errado;
      const regras = [];
      for (const w of new Set(corpus.flatMap((e) => [...W[e.id]]))) {
        if (DEFINICAO[id] && w.split(' ').some((x) => x in DEFINICAO[id])) continue;
        for (const v of valores) regras.push([w, v, (x) => W[x].has(w) && possivel(x, v)]);
      }
      let pior = ['', '', 0, 0];
      for (const [w, v, decide] of regras) {
        let a = 0;
        for (const p of esc) {
          const dec = p.dados.ids.map((x) => (decide(x) ? v : null));
          const comp = p.opcoes.map((o, i) => (dec.every((dv, k) => dv === null || valoresDe[o][k] === dv) ? i : -1)).filter((i) => i >= 0);
          a += comp.length ? parte(p, comp) : 1 / p.opcoes.length;
        }
        let b = 0;
        for (const p of vf) b += decide(p.dados.id) ? ((p.dados.afirma === v) === p.correta ? 1 : 0) : 0.5;
        const ta = a / esc.length, tb = b / vf.length;
        if (Math.max(ta / 0.35, tb / 0.6) > Math.max(pior[2] / 0.35, pior[3] / 0.6)) pior = [w, v, ta, tb];
        if (ta > 0.35) falhas.push(id + ' [' + ctx + '] «' + w + '» ⇒ ' + v + ', escolha: ' + ta.toFixed(3));
        if (tb > 0.6) falhas.push(id + ' [' + ctx + '] «' + w + '» ⇒ ' + v + ', V/F: ' + tb.toFixed(3));
      }
      tabela[id + ' [' + ctx + ']'] = pior[0] ? '«' + pior[0] + '» ⇒ ' + pior[1] + ': ' + pior[2].toFixed(3) + ' / ' + pior[3].toFixed(3) : '—';
    }
  }
  if (process.env.MOSTRAR_ADIVINHOS) console.log('palavras: ' + JSON.stringify(tabela, null, 1));
  assert.ok(!falhas.length, falhas.join(String.fromCharCode(10)));
});

test('V/F: «sempre verdadeiro», «sempre falso» e um adivinho que aprende pelo valor afirmado acertam ≤ 0,6', () => {
  for (const id of vfs()) {
    const d = G.obter(id);
    const ps = lista(id, Math.ceil(1600 / G.contextosDe(d).length), ['vf']);
    const v = ps.filter((p) => p.correta).length / ps.length;
    if (process.env.MOSTRAR_ADIVINHOS) console.log('V/F, ' + id + ': sempre verdadeiro ' + v.toFixed(3) + ', sempre falso ' + (1 - v).toFixed(3));
    assert.ok(v <= 0.6 && 1 - v <= 0.6, id + ': verdadeiras ' + v.toFixed(3));
    const chave = (p) => p.contexto + ' ' + JSON.stringify(p.dados.afirma);
    const treino = {};
    for (const p of lista(id, 1500, ['vf'])) { const t = (treino[chave(p)] = treino[chave(p)] || { v: 0, f: 0 }); if (p.correta) t.v++; else t.f++; }
    let acerto = 0;
    const teste = lista(id, 1500, ['vf'], 5001);
    for (const p of teste) {
      const t = treino[chave(p)] || { v: 0, f: 0 };
      acerto += t.v === t.f ? 0.5 : (t.v > t.f) === p.correta ? 1 : 0;
    }
    const taxa = acerto / teste.length;
    if (process.env.MOSTRAR_ADIVINHOS) console.log('V/F aprendido, ' + id + ': ' + taxa.toFixed(3));
    assert.ok(taxa <= 0.6, id + ' (aprendido pelo valor afirmado): ' + taxa.toFixed(3));
  }
});

// CODIGOS_ESCRITOS (no gerador) tem de ser exatamente os códigos que os geradores emitem e que o painel.test.js não apanharia sozinho
// (os que saem de tabelas e não aparecem escritos como «codigo: '…'» nem como chave com «_»): nem a mais (códigos mortos), nem a menos.
test('CODIGOS_ESCRITOS é igual aos códigos emitidos a partir das tabelas', () => {
  const raiz = path.join(__dirname, '..');
  const ficheiros = [];
  const percorre = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) percorre(p); else if (p.endsWith('.js')) ficheiros.push(p); } };
  percorre(path.join(raiz, 'js', 'geradores'));
  percorre(path.join(raiz, 'conteudos'));
  const proprio = path.join(raiz, 'js', 'geradores', 'bg', 'obtencao-materia.js');
  const fonte = fs.readFileSync(proprio, 'utf8');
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
  for (const f of ficheiros) le(f === proprio ? fonte.slice(0, ini) + fonte.slice(fim) : fs.readFileSync(f, 'utf8'));
  const emitidos = new Set();
  for (const id of IDS) for (const p of itens(id, 800)) for (const e of p.errosTipicos) emitidos.add(e.codigo);
  const dasTabelas = [...emitidos].filter((c) => !lidos.has(c)).sort();
  assert.deepEqual([...escritos].sort(), dasTabelas);
});

test('nenhuma fonte alega uma consulta que não foi feita (sem «consultado em …»); as situações de osmose com números e de fotossíntese declaram o modelo', () => {
  const fonte = fs.readFileSync(path.join(__dirname, '..', 'js', 'geradores', 'bg', 'obtencao-materia.js'), 'utf8');
  assert.ok(!/consultad[oa]s? em/.test(fonte));
  for (const id of GRELHAS) for (const ctx of G.contextosDe(G.obter(id))) for (const e of corpusDe(id, ctx)) assert.ok(!/consultad/.test(e.fonte), e.id);
  for (const id of ['fotossintese-limitante', 'fotossintese-cor']) for (const p of itens(id, 100, ['escolha'])) assert.match(p.enunciado + ' ' + p.resolucao.join(' '), /modelo/i, id + ' ' + p.semente);
});

// I1: sem aceitador, só há ausência de O₂ em tilacoides isolados (sem estroma nem NADP⁺); cloroplastos intactos libertam O₂.
test('Hill: as situações «sem aceitador» são de tilacoides isolados, nunca de cloroplastos intactos nem «mesmo com CO₂»', () => {
  for (const e of corpusDe('fotossintese-origem', 'hill')) {
    assert.ok(!/mesmo com CO₂/.test(e.texto), e.id);
    if (e.certo === 'nao' && e.luz && !e.aceitador) { assert.match(e.texto, /tilacoides/, e.id); assert.ok(!/cloroplastos/.test(e.texto), e.id); }
  }
  const txt = fs.readFileSync(path.join(__dirname, '..', 'js', 'geradores', 'bg', 'obtencao-materia.js'), 'utf8');
  assert.ok(/sem estroma|NADP⁺/.test(txt));
});

// I4: um classificador aprendido (naive Bayes sobre a FORMA do texto da situação: comprimento, número de palavras, vírgulas, parênteses, algarismos)
// treinado em metade das situações do corpus e testado nos itens feitos só com as situações da outra metade (20 divisões determinísticas; média).
// Treinar e testar nas mesmas situações só mediria a memória do corpus (cada situação tem uma forma única), não o atalho de quem olha para a forma.
// As palavras de conteúdo não entram: aprender «cogumelo ⇒ extracelular» é saber a matéria, e as palavras sozinhas já estão no teste das palavras (com DEFINICAO).
test('um adivinho aprendido pela forma da situação (treino em metade das situações, teste na outra) acerta ≤ 0,35 (escolha) e ≤ 0,6 (V/F)', () => {
  const falhas = [];
  const tab = {};
  for (const id of GRELHAS) {
    for (const ctx of G.contextosDe(G.obter(id))) {
      const corpus = corpusDe(id, ctx);
      const por = Object.fromEntries(corpus.map((e) => [e.id, e]));
      const Ls = corpus.map((e) => e.texto.length).sort((x, y) => x - y);
      const Ns = corpus.map((e) => e.texto.split(/[ ]+/).length).sort((x, y) => x - y);
      const decil = (x, v) => Math.min(4, Math.floor((x.filter((y) => y < v).length / x.length) * 5));
      const W = (e) => ['L' + decil(Ls, e.texto.length), 'N' + decil(Ns, e.texto.split(/[ ]+/).length), 'v' + Math.min(3, (e.texto.match(/,/g) || []).length), 'p' + /[(]/.test(e.texto), 'd' + /[0-9]/.test(e.texto)];
      const vf = lista(id, 1200, ['vf']).filter((p) => p.contexto === ctx);
      const esc = lista(id, 1200, ['escolha']).filter((p) => p.contexto === ctx);
      let sv = 0, se = 0;
      const K = 20;
      for (let k = 0; k < K; k++) {
        let x = 12345 + 977 * k;
        const ordem = corpus.map((e) => { x = (x * 1103515245 + 12345) % 2147483648; return [x, e.id]; }).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
        const treino = new Set(ordem.slice(0, Math.ceil(ordem.length / 2)));
        const nv = {}, nw = {}, vocab = new Set();
        for (const i of treino) {
          const e = por[i];
          nv[e.certo] = (nv[e.certo] || 0) + 1;
          for (const w of W(e)) { (nw[e.certo] = nw[e.certo] || {})[w] = (nw[e.certo][w] || 0) + 1; vocab.add(w); }
        }
        const valores = [...new Set(corpus.map((e) => e.certo))];
        const tot = Object.fromEntries(valores.map((v) => [v, Object.values(nw[v] || {}).reduce((p, q) => p + q, 0)]));
        const prediz = (e) => {
          let melhor = null, ms = -Infinity;
          for (const v of valores) {
            let sc = Math.log((nv[v] || 0) + 1);
            for (const w of W(e)) sc += Math.log((((nw[v] || {})[w] || 0) + 1) / (tot[v] + vocab.size + 1));
            if (sc > ms) { ms = sc; melhor = v; }
          }
          return melhor;
        };
        const tv = vf.filter((p) => !treino.has(p.dados.id));
        const te = esc.filter((p) => p.dados.ids.every((i) => !treino.has(i)));
        sv += tv.length ? tv.reduce((q, p) => q + ((prediz(por[p.dados.id]) === p.dados.afirma) === p.correta ? 1 : 0), 0) / tv.length : 0.5;
        se += te.length ? te.reduce((q, p) => q + regraDupla(id, prediz)(p), 0) / te.length : 0.25;
      }
      sv /= K; se /= K;
      tab[id + ' [' + ctx + ']'] = se.toFixed(3) + ' / ' + sv.toFixed(3);
      if (se > 0.35) falhas.push(id + ' [' + ctx + '] escolha ' + se.toFixed(3));
      if (sv > 0.6) falhas.push(id + ' [' + ctx + '] V/F ' + sv.toFixed(3));
    }
  }
  if (process.env.MOSTRAR_ADIVINHOS) console.log('aprendido pela forma: ' + JSON.stringify(tab, null, 1));
  assert.deepEqual(falhas, []);
});

// I4 (método da Task 7): um adivinho aprendido por cada atributo não definidor da situação. Treina-se num lote de sementes (1..1500) o valor mais
// frequente da resposta para cada valor do atributo e aplica-se noutro lote (5001..), sobre as mesmas situações. ≤ 0,35 (escolha), ≤ 0,6 (V/F).
// Os atributos que SÃO a definição (conhecimento da página) ficam em DEFATR, cada um com a razão escrita; os outros não podem passar dos limites.
const DEFATR = {
  'heterotrofia-digestao': { onde: 'o local da digestão é a definição de digestão intra/extracelular da página' },
  'heterotrofia-tubo': { aberturas: 'o número de aberturas é a definição de tubo completo/incompleto da página', ser: 'cada ser vivo tem o seu tipo de tubo digestivo na página (conhecimento)' },
  'heterotrofia-adaptacao': { regime: 'o regime alimentar decide o comprimento do tubo (página)', funcao: 'a função de cada estrutura do tubo é a definição (página)' },
  'membrana-transportes-transporte': { via: 'a via (difusão, bomba…) é a definição do tipo de transporte', energia: 'o gasto de energia é a definição de transporte ativo/passivo' },
  'membrana-transportes-meio': { tipo: 'sem parede celular não há turgescência: o tipo de célula decide o estado (célula animal lisa, vegetal turgida/plasmolisada)', solutos: 'o meio relativo é a definição de hiper/hipo/isotónico', meioEscrito: 'o mesmo: o meio escrito é a definição' },
  'membrana-transportes-experiencia': { papel: 'o papel da variável é a definição' },
  'membrana-transportes-secrecao': { passo: 'o passo é a definição do organelo e do processo da página' },
  'fotossintese-fase': { processo: 'cada processo pertence a uma fase (página)' },
  'fotossintese-origem': { marcado: 'o átomo marcado e a sua origem é a definição (O₂ vem da água)', luz: 'a luz é condição da reação de Hill (página)', aceitador: 'o aceitador é condição da reação de Hill (página)' },
  'fotossintese-quimiossintese': { energia: 'a fonte de energia é a definição de foto/quimiossíntese', propria: 'a característica própria de cada processo é a definição (página)' },
};
const atributosDe = (e) => {
  const o = {};
  for (const [k, v] of Object.entries(e)) {
    if (['id', 'texto', 'certo', 'errado', 'fonte', 'codigo', 'certoNm', 'l'].includes(k)) continue;
    if (k === 'base') for (const [q, x] of Object.entries(v)) o['base.' + q] = x;
    else if (k === 'nm') { o.nm0 = v[0]; o.nm1 = v[1]; }
    else o[k] = v;
  }
  return o;
};
test('um adivinho aprendido por cada atributo da situação (treino num lote de sementes, teste noutro) acerta ≤ 0,35 (escolha) e ≤ 0,6 (V/F), fora os atributos definidores', () => {
  const falhas = [], tab = {};
  for (const id of GRELHAS) for (const ctx of G.contextosDe(G.obter(id))) {
    const corpus = corpusDe(id, ctx);
    const por = Object.fromEntries(corpus.map((e) => [e.id, e]));
    // união das chaves de todo o corpus (as entradas não têm todas os mesmos atributos: p. ex. só o tecido vegetal tem cInt e cExt)
    const attrs = [...new Set(corpus.flatMap((e) => Object.keys(atributosDe(e))))];
    const treino = lista(id, 1500, ['vf']).filter((p) => p.contexto === ctx);
    const vf = lista(id, 1500, ['vf'], 5001).filter((p) => p.contexto === ctx);
    const esc = lista(id, 1500, ['escolha'], 5001).filter((p) => p.contexto === ctx);
    for (const a of attrs) {
      const cont = {}, glob = {};
      for (const p of treino) {
        const e = por[p.dados.id];
        const k = JSON.stringify(atributosDe(e)[a]);
        (cont[k] = cont[k] || {})[e.certo] = ((cont[k] || {})[e.certo] || 0) + 1;
        glob[e.certo] = (glob[e.certo] || 0) + 1;
      }
      const melhor = (t) => Object.keys(t).sort((x, y) => t[y] - t[x] || (x < y ? -1 : 1))[0];
      const prediz = (e) => melhor(cont[JSON.stringify(atributosDe(e)[a])] || glob);
      const tv = vf.reduce((q, p) => q + ((prediz(por[p.dados.id]) === p.dados.afirma) === p.correta ? 1 : 0), 0) / vf.length;
      const te = esc.reduce((q, p) => q + regraDupla(id, prediz)(p), 0) / esc.length;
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

// I2: nas cores, um adivinho aprendido pelo tipo de situação (pigmento + sentido + tipo de bandas) não passa dos limites reais.
test('cor: um adivinho aprendido por (pigmento, sentido, bandas) acerta ≤ 0,35 (escolha) e ≤ 0,6 (V/F)', () => {
  const id = 'fotossintese-cor';
  const B = DB.bandasCor;
  const banda = (nm) => B.find((b) => nm >= b.de && nm <= b.ate).nome;
  const chave = (e) => e.pigmento + ' ' + e.sentido + ' ' + e.nm.map(banda).sort().join('/');
  const por = Object.fromEntries(corpusDe(id).map((e) => [e.id, e]));
  const cont = {};
  for (const p of lista(id, 1500, ['vf'])) { const e = por[p.dados.id]; (cont[chave(e)] = cont[chave(e)] || { curto: 0, longo: 0 })[e.certo]++; }
  const prediz = (e) => { const t = cont[chave(e)] || { curto: 0, longo: 0 }; return t.curto >= t.longo ? 'curto' : 'longo'; };
  const vf = lista(id, 1500, ['vf'], 5001);
  const tv = vf.reduce((s, p) => s + ((prediz(por[p.dados.id]) === p.dados.afirma) === p.correta ? 1 : 0), 0) / vf.length;
  const esc = lista(id, 1500, ['escolha'], 5001);
  const te = esc.reduce((s, p) => s + regraDupla(id, prediz)(p), 0) / esc.length;
  if (process.env.MOSTRAR_ADIVINHOS) console.log('cor por (pigmento, sentido, bandas): escolha ' + te.toFixed(3) + ', V/F ' + tv.toFixed(3));
  assert.ok(te <= 0.35, 'escolha ' + te.toFixed(3));
  assert.ok(tv <= 0.6, 'V/F ' + tv.toFixed(3));
});


test('a frase dos pigmentos do critério da cor é, palavra por palavra, a do resumo da página', () => {
  const pag = fs.readFileSync(path.join(__dirname, '..', 'conteudos', 'bg', 'obtencao-materia.js'), 'utf8');
  const frase = 'As clorofilas absorvem sobretudo o azul-violeta e o vermelho, e os carotenoides sobretudo o azul-violeta; em média, no conjunto dos pigmentos, o verde é a banda menos absorvida; o espetro de ação mede a eficácia de cada cor.';
  assert.ok(pag.includes(frase));
  assert.ok(G.gerar('fotossintese-cor', 3, { formato: 'vf' }).resolucao.join(' ').includes(frase));
});
