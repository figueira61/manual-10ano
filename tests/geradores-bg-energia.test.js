// Geradores de Biologia e Geologia — Biologia, tema «Transformação e utilização de energia» (js/geradores/bg/energia.js).
// Modelo: tests/geradores-bg-distribuicao.test.js (regra 18, tabelas DEFINICAO e DEFATR, adivinhos aprendidos, decorar com 30000 sementes).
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
  'respiracao-fermentacao-etapa', 'respiracao-fermentacao-balanco', 'respiracao-fermentacao-processo', 'respiracao-fermentacao-semo2',
  'respiracao-fermentacao-variaveis', 'respiracao-fermentacao-leveduras',
  'trocas-plantas-estoma', 'trocas-plantas-sequencia', 'trocas-plantas-dia', 'trocas-plantas-hora',
  'trocas-animais-estrutura', 'trocas-animais-superficie', 'trocas-animais-vantagem',
];
const SUBTEMAS = ['respiracao-fermentacao', 'trocas-plantas', 'trocas-animais'];
const defs = () => G.todos().filter((d) => d.disciplina === 'bg' && d.tema === 'energia' && SUBTEMAS.includes(d.subtema));
const PAG_ENERGIA = path.join(__dirname, '..', 'conteudos', 'bg', 'energia.js');
const PAG_DISTRIBUICAO = path.join(__dirname, '..', 'conteudos', 'bg', 'distribuicao-materia.js');
const FICHEIRO = path.join(__dirname, '..', 'js', 'geradores', 'bg', 'energia.js');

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
const corpusDe = (id, contexto) => {
  const c = G.obter(id).corpus;
  return Array.isArray(c) ? c : c[contexto];
};
const entrada = (id, contexto, idEntrada) => corpusDe(id, contexto).find((e) => e.id === idEntrada);
// geradores sem corpus de situações: numéricos (balanço de ATP, estomas ao longo do dia) e de dados (tubos das leveduras, momento do dia)
const SEM_CORPUS = ['respiracao-fermentacao-balanco', 'respiracao-fermentacao-leveduras', 'trocas-plantas-dia', 'trocas-plantas-hora'];
// geradores de duas situações (grelha 2 × 2) com corpus
const GRELHAS = IDS.filter((id) => !SEM_CORPUS.includes(id));
const molde = (id, ctx) => (a, b) => G.obter(id).molde(ctx, a, b);
const dec = (x) => String(x).replace('.', ',');
// todos os textos de um item (enunciado, opções, resolução, explicações dos erros e verificação)
const textosDe = (p) => [p.enunciado].concat(p.opcoes || [], p.resolucaoDetalhada.map((r) => r.porque + ' ' + (r.calculo || '')), p.errosTipicos.map((e) => e.explicacao), [p.verificacao.calculo]);

// ------------------------------------------------------------------------------------------------ registo

test('regista os 13 geradores de Transformação de energia, ≥ 3 por subtema, cada um com ≥ 2 formatos ou contextos (ou só V/F ou numérico, com contextos)', () => {
  assert.deepEqual(defs().map((d) => d.id), IDS);
  assert.ok(defs().length >= 11);
  for (const s of SUBTEMAS) assert.ok(defs().filter((d) => d.subtema === s).length >= 3, s);
  for (const d of defs()) {
    assert.equal(d.id, d.subtema + '-' + d.tipo);
    assert.ok(SUBTEMAS.includes(d.subtema), d.id);
    assert.equal(d.disciplina, 'bg');
    assert.ok(d.formatos.length >= 2 || G.contextosDe(d).length >= 2 || d.formatos[0] === 'vf', d.id);
  }
  // os três tipos de gerador da spec §7: numérico, escolha e V/F
  const formatos = new Set(defs().flatMap((d) => d.formatos));
  assert.deepEqual([...formatos].sort(), ['escolha', 'numerica', 'vf']);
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
    for (const [k, v] of Object.entries(visto)) {
      // no sangue, cada conclusão com números da análise é própria dessa análise; só as de «tudo normal» se repetem, e as duas de «tudo normal por olhar só um limite» são, por natureza, só erros (o seu efeito está medido nos adivinhos)
      if (id === 'transporte-animais-sangue' && k.startsWith('escolha') && (!/valores estão normais/.test(k) || /respetivo (máximo|mínimo)/.test(k))) continue;
      assert.equal(v.size, 2, id + ' ' + k);
    }
  }
});


// Fontes de verdade independentes: o valor certo de cada situação vem dos atributos escritos nela, das definições das páginas e dos cálculos de Manual.biologia.
const LOCAL_PAGINA = { glicolise: 'hialoplasma', acetilCoA: 'matriz', krebs: 'matriz', cadeia: 'cristas' };
const DERIVA = {
  'respiracao-fermentacao-etapa': (e, ctx) => {
    const g = DB.respiracao.porGlicose;
    if (ctx === 'local') return LOCAL_PAGINA[e.etapa];
    if (ctx === 'atp') return ({ glicolise: g.glicolise.atp, acetilCoA: 0, krebs: g.krebs.atp, cadeia: g.cadeia.atp })[e.etapa];
    if (ctx === 'o2') return e.etapa === 'cadeia' ? 'consome' : 'nao';
    return e.etapa === 'acetilCoA' || e.etapa === 'krebs' ? 'liberta' : 'nao';
  },
  'respiracao-fermentacao-processo': (e, ctx) => (ctx === 'tipo' ? (e.o2 ? 'aerobia' : 'fermentacao') : ({ etanol: 'alcoolica', 'CO₂': 'alcoolica', 'ácido lático': 'latica' })[e.produto]),
  'respiracao-fermentacao-semo2': (e) => Bio.semO2(e.etapa),
  'respiracao-fermentacao-variaveis': (e) => ({ varia: 'independente', mede: 'dependente', fixa: 'controlada' })[e.papel],
  'trocas-plantas-estoma': (e, ctx) => {
    const aberto = e.luz && e.agua && !e.co2;
    return ctx === 'estado' ? (aberto ? 'aberto' : 'fechado') : (aberto ? 'turgidas' : 'flacidas');
  },
  'trocas-plantas-sequencia': (e) => {
    const abre = e.cadeia === 'abre';
    return ({ agua: abre ? 'aguaEntra' : 'aguaSai', turgor: abre ? 'turgidas' : 'flacidas', ostiolo: abre ? 'abre' : 'fecha' })[e.passo];
  },
  'trocas-animais-estrutura': (e, ctx) => (ctx === 'meio'
    ? ({ aquatico: 'branquias', terrestreAtivo: 'pulmoes', mamiferoAquatico: 'pulmoes', terrestreArticulado: 'traqueias', terrestreMole: 'tegumento', duplo: 'pulmoesPele' })[e.tipo]
    : ctx === 'estrutura'
    ? ({ inseto: 'traqueias', minhoca: 'tegumento', peixe: 'branquias', ave: 'pulmoes', mamifero: 'pulmoes' })[e.animal]
    : ({ peixe: 'unidirecional', ave: 'unidirecional', mamifero: 'doisSentidos' })[e.animal]),
  // o prefixo do id diz de que característica ou de que estrutura é a situação (sc-f fina, sc-h húmida, sc-g grande, sc-v vascularizada; se-a área, se-g gradiente)
  'trocas-animais-superficie': (e) => ({ 'sc-f': 'fina', 'sc-h': 'humida', 'sc-g': 'grande', 'sc-v': 'vascularizada', 'se-a': 'area', 'se-g': 'gradiente' })[e.id.slice(0, 4)],
  'trocas-animais-vantagem': (e, ctx) => (ctx === 'circulacao' ? (Bio.tipoCirculacao(e.animal).mistura ? 'mistura' : 'bem') : (e.sentido === 'oposto' ? 'mantem' : 'cai')),
};
test('o valor certo de cada situação de corpus é o que as definições das páginas e os cálculos de Manual.biologia dão aos seus atributos', () => {
  assert.deepEqual(Object.keys(DERIVA).sort(), GRELHAS.slice().sort());
  for (const [id, f] of Object.entries(DERIVA)) for (const ctx of G.contextosDe(G.obter(id))) for (const e of corpusDe(id, ctx)) {
    assert.equal(f(e, ctx), e.certo, id + ' ' + ctx + ' ' + e.id);
    assert.notEqual(f(e, ctx), e.errado, id + ' ' + ctx + ' ' + e.id);
  }
});

// Os códigos que saem de tabelas «certo>errado» (as situações sem código próprio), escritos aqui à parte do gerador.
const TABELA_CODIGOS = {
  'respiracao-fermentacao-processo': {
    tipo: { 'aerobia>fermentacao': 'respiracao_aerobia_como_fermentacao', 'fermentacao>aerobia': 'fermentacao_como_respiracao_aerobia' },
    produto: { 'alcoolica>latica': 'alcoolica_como_latica', 'latica>alcoolica': 'latica_como_alcoolica' },
  },
  'respiracao-fermentacao-variaveis': {
    '': {
      'independente>dependente': 'independente_como_dependente', 'dependente>independente': 'dependente_como_independente',
      'independente>controlada': 'independente_como_controlada', 'controlada>independente': 'controlada_como_independente',
      'dependente>controlada': 'dependente_como_controlada', 'controlada>dependente': 'controlada_como_dependente',
    },
  },
  'trocas-animais-vantagem': { circulacao: { 'bem>mistura': 'dupla_completa_como_dupla_incompleta', 'mistura>bem': 'anfibio_com_circulacao_dupla_completa' }, contracorrente: { 'mantem>cai': 'contracorrente_sem_gradiente_mantido', 'cai>mantem': 'fluxo_paralelo_com_gradiente_mantido' } },
};
const DUPLOS = {
  'respiracao-fermentacao-etapa': { local: 'errou_o_local_das_duas_etapas', atp: 'errou_o_atp_das_duas_etapas', o2: 'errou_o_consumo_de_o2_nas_duas_etapas', co2: 'errou_a_libertacao_de_co2_nas_duas_etapas' },
  'respiracao-fermentacao-processo': { tipo: 'errou_o_processo_das_duas_celulas', produto: 'errou_o_tipo_de_fermentacao_dos_dois_casos' },
  'respiracao-fermentacao-semo2': { '': 'errou_o_que_acontece_a_cada_etapa_sem_o2' },
  'respiracao-fermentacao-variaveis': { '': 'errou_os_dois_tipos_de_variavel' },
  'trocas-plantas-estoma': { estado: 'errou_o_estado_do_estoma_nas_duas_folhas', celulas: 'errou_a_turgescencia_nas_duas_folhas' },
  'trocas-plantas-sequencia': { '': 'errou_o_passo_seguinte_nos_dois_estomas' },
  'trocas-animais-estrutura': { estrutura: 'errou_a_estrutura_respiratoria_dos_dois_animais', ventilacao: 'errou_a_ventilacao_dos_dois_animais', meio: 'errou_a_estrutura_respiratoria_dos_dois_animais' },
  'trocas-animais-superficie': { caracteristica: 'errou_a_caracteristica_nas_duas_superficies', estrutura: 'errou_a_funcao_das_duas_estruturas' },
};
const codigoDe = (id, ctx, e) => e.codigo || TABELA_CODIGOS[id][ctx || ''][e.certo + '>' + e.errado];

test('o código de cada erro segue o sentido do erro do aluno: V/F (verdadeira ou falsa) e escolha (uma ou duas situações erradas)', () => {
  for (const id of GRELHAS) {
    for (const p of itens(id, 300, ['vf'])) {
      const e = entrada(id, p.contexto, p.dados.id);
      assert.equal(p.errosTipicos.length, 1, id);
      // quem responde ao contrário acredita no valor oposto ao da afirmação: é o erro «certo → errado» da situação, quer a afirmação seja verdadeira quer falsa
      assert.equal(p.errosTipicos[0].codigo, codigoDe(id, p.contexto, e), id + ' ' + p.contexto + ' ' + e.id + ' afirma ' + p.dados.afirma);
    }
    for (const p of itens(id, 300, ['escolha'])) {
      const [s1, s2] = p.dados.ids.map((x) => entrada(id, p.contexto, x));
      const duplo = DUPLOS[id] && DUPLOS[id][p.contexto || ''];
      const [c1, c2] = molde(id, p.contexto)(s1.certo, s2.certo).split('; no segundo, ');
      for (const er of p.errosTipicos) {
        const [o1, o2] = p.opcoes[er.opcao].split('; no segundo, ');
        const erra1 = o1 !== c1, erra2 = o2 !== c2;
        assert.ok(erra1 || erra2, id);
        const esperado = erra1 && erra2 ? (codigoDe(id, p.contexto, s1) === codigoDe(id, p.contexto, s2) ? codigoDe(id, p.contexto, s1) : duplo) : erra1 ? codigoDe(id, p.contexto, s1) : codigoDe(id, p.contexto, s2);
        assert.equal(er.codigo, esperado, id + ' ' + p.contexto + ' ' + p.semente + ' :: ' + p.opcoes[er.opcao]);
      }
    }
  }
});

// ------------------------------------------------------------------------------------------------ respiração aeróbia e fermentação

test('etapa: cada contexto tem ≥ 3 situações de cada etapa em que a pergunta faz sentido; o ciclo de Krebs produz ATP, liberta CO₂ e não consome O₂', () => {
  const por = (ctx, etapa) => corpusDe('respiracao-fermentacao-etapa', ctx).filter((e) => e.etapa === etapa);
  for (const ctx of ['local', 'o2', 'co2', 'atp']) for (const etapa of ['glicolise', 'krebs', 'cadeia', 'acetilCoA']) assert.ok(por(ctx, etapa).length >= (ctx === 'local' && etapa === 'acetilCoA' ? 1 : 2), ctx + ' ' + etapa);
  // o ciclo de Krebs
  for (const e of por('atp', 'krebs')) assert.ok(e.certo > 0 && e.certo === DB.respiracao.porGlicose.krebs.atp, 'Krebs produz ATP: ' + e.id);
  for (const e of por('co2', 'krebs')) assert.equal(e.certo, 'liberta', e.id);
  for (const e of por('o2', 'krebs')) assert.equal(e.certo, 'nao', e.id);
  for (const e of por('o2', 'cadeia')) assert.equal(e.certo, 'consome', e.id);
  // a formação de acetil-CoA não produz ATP e liberta CO₂; a glicólise produz ATP e não liberta CO₂
  for (const e of por('atp', 'acetilCoA')) assert.equal(e.certo, 0, e.id);
  for (const e of por('atp', 'glicolise')) assert.equal(e.certo, DB.respiracao.porGlicose.glicolise.atp, e.id);
  // as descrições do contexto «local» não dão o local; as do «atp» não dão o número de ATP
  for (const e of corpusDe('respiracao-fermentacao-etapa', 'local')) assert.ok(!/hialoplasma|matriz|cristas|mitocôndria/i.test(e.texto), e.id + ': ' + e.texto);
  for (const e of corpusDe('respiracao-fermentacao-etapa', 'atp')) assert.ok(!/\d/.test(e.texto), e.id + ': a descrição não pode dar o número');
});

test('nenhum texto diz que o ciclo de Krebs «ocorre sem O₂» ou «não precisa de O₂»; «o O₂ entra no ciclo de Krebs» não é uma afirmação nem uma opção: só se sugere como erro típico', () => {
  for (const id of IDS) for (const p of itens(id, 80)) for (const t of textosDe(p)) {
    assert.ok(!/Krebs[^.;]{0,80}(ocorre|continua|funciona|decorre)[^.;]{0,30}sem O₂/.test(t), id + ': ' + t);
    assert.ok(!/(não|nao) (precisa|necessita|usa|depende)[^.;]{0,25}O₂/.test(t), id + ': ' + t);
    assert.ok(!/O₂ entra no ciclo de Krebs/i.test(t), id + ': ' + t);
  }
});

test('o que acontece sem O₂: a cadeia, a formação de acetil-CoA e o ciclo de Krebs param; a glicólise e a redução do ácido pirúvico continuam; o V/F traz a figura bg-respiracao em «so-ver» sem O₂', () => {
  const c = corpusDe('respiracao-fermentacao-semo2');
  for (const e of c) {
    assert.equal(e.certo, Bio.semO2(e.etapa), e.id);
    if (['cadeia', 'krebs', 'acetilCoA'].includes(e.etapa)) assert.equal(e.certo, 'para', e.id);
    else assert.equal(e.certo, 'continua', e.id);
  }
  for (const etapa of ['cadeia', 'krebs', 'acetilCoA', 'glicolise', 'reducaoPiruvato']) assert.ok(c.filter((e) => e.etapa === etapa).length >= 2, etapa);
  for (const p of itens('respiracao-fermentacao-semo2', 300, ['vf'])) {
    const e = entrada('respiracao-fermentacao-semo2', null, p.dados.id);
    assert.deepEqual(p.figuraEnunciado, { id: 'bg-respiracao', opcoes: { o2: false, organismo: e.org, modo: 'so-ver' } });
    if (e.etapa === 'krebs') assert.equal(p.correta, p.dados.afirma === 'para', p.semente);
  }
  // nenhuma afirmação de V/F sobre o ciclo de Krebs diz que ele continua e é verdadeira
  for (const p of itens('respiracao-fermentacao-semo2', 600, ['vf'])) {
    const e = entrada('respiracao-fermentacao-semo2', null, p.dados.id);
    if (e.etapa === 'krebs' && p.dados.afirma === 'continua') assert.equal(p.correta, false, p.semente);
  }
});

test('balanço: n de 1 a 6 em cada contexto; o ATP vem de Manual.dadosBiologia (36 = 2 + 2 + 32) e das etapas; a CO₂ e o ácido lático só com n ≥ 2; tolerância 0', () => {
  const g = DB.respiracao.porGlicose;
  assert.equal(g.aerobia, g.glicolise.atp + g.krebs.atp + g.cadeia.atp);
  const ns = {};
  for (const p of itens('respiracao-fermentacao-balanco', 600)) {
    const { contexto, proc, n, quantidade } = p.dados;
    (ns[contexto + (quantidade === 'atp' ? '' : '-outra')] = ns[contexto + (quantidade === 'atp' ? '' : '-outra')] || new Set()).add(n);
    assert.equal(p.tolerancia, 0);
    assert.ok(Number.isInteger(n) && n >= 1 && n <= 6);
    if (contexto === 'diferenca') { assert.ok(n >= 2); assert.equal(p.resposta, (g.aerobia - g.fermentacao) * n); assert.ok(p.resolucaoDetalhada.some((r) => /a confirmar com o manual/.test(r.porque))); }
    else if (contexto === 'aerobia') { assert.equal(p.resposta, g.aerobia * n); assert.ok(p.resolucaoDetalhada.some((r) => /a confirmar com o manual/.test(r.porque))); }
    else if (quantidade === 'atp') assert.equal(p.resposta, g.fermentacao * n);
    else { assert.ok(n >= 2, 'n ≥ 2 quando não é o ATP'); assert.equal(p.resposta, (contexto === 'alcoolica' ? DB.respiracao.processos.alcoolica.co2 : DB.respiracao.processos.latica.acidoLatico) * n); }
    for (const e of p.errosTipicos) { assert.notEqual(e.valor, p.resposta); assert.ok(e.valor !== 0); }
    assert.ok(['aerobia', 'alcoolica', 'latica'].includes(proc));
  }
  for (const k of ['aerobia', 'alcoolica', 'latica']) assert.deepEqual([...ns[k]].sort(), [1, 2, 3, 4, 5, 6], k + ' (ATP)');
  for (const k of ['alcoolica-outra', 'latica-outra', 'diferenca']) assert.deepEqual([...ns[k]].sort(), [2, 3, 4, 5, 6], k);
  // os erros típicos de cada contexto
  const cod = (ctx) => { const s = new Set(); for (const p of itens('respiracao-fermentacao-balanco', 500).filter((x) => x.contexto === ctx)) p.errosTipicos.forEach((e) => s.add(e.codigo)); return s; };
  for (const c of ['respiracao_com_o_atp_da_fermentacao', 'respiracao_sem_o_atp_da_cadeia', 'respiracao_so_com_o_atp_da_cadeia', 'balanco_de_uma_so_glicose']) assert.ok(cod('aerobia').has(c), c);
  for (const c of ['fermentacao_com_o_atp_da_respiracao', 'fermentacao_com_o_atp_do_ciclo_de_krebs', 'balanco_de_uma_so_glicose']) assert.ok(cod('alcoolica').has(c), c);
  for (const c of ['diferenca_com_o_atp_so_da_respiracao', 'diferenca_somando_o_atp_dos_dois_processos', 'diferenca_com_o_atp_so_da_fermentacao']) assert.ok(cod('diferenca').has(c), c);
});

test('processo: seres e condições com O₂ (respiração aeróbia) e sem O₂ (fermentação); alcoólica pelo etanol ou CO₂, lática pelo ácido lático; ≥ 5 de cada', () => {
  for (const ctx of ['tipo', 'produto']) {
    const c = corpusDe('respiracao-fermentacao-processo', ctx);
    for (const v of [...new Set(c.map((e) => e.certo))]) assert.ok(c.filter((e) => e.certo === v).length >= 5, ctx + ' ' + v);
  }
  for (const e of corpusDe('respiracao-fermentacao-processo', 'produto')) {
    // «ácido lático» só nas láticas e etanol/CO₂ só nas alcoólicas; nada de lactato nem piruvato
    assert.ok(!/lactato|piruvato/i.test(e.texto), e.id);
    if (e.certo === 'latica') assert.ok(!/etanol|álcool|gás|CO₂/.test(e.texto) || /não se liberta gás/.test(e.texto), e.id + ': ' + e.texto);
  }
});

test('variáveis: a atividade das leveduras (independente, dependente e controlada ≥ 3 cada) sem números; os códigos são os da Fase 4B', () => {
  const c = corpusDe('respiracao-fermentacao-variaveis');
  for (const x of ['independente', 'dependente', 'controlada']) assert.ok(c.filter((e) => e.certo === x).length >= 3, x);
  for (const e of c) assert.ok(!/\d/.test(e.texto.replace(/CO₂/g, '')), e.id + ': ' + e.texto);
});

test('leveduras: os 4 tubos vêm de Manual.biologia.co2Leveduras (ruído ≤ 0,25 mL, arredondado a 0,1); o controlo sem glicose dá 0; o ótimo tem sempre mais CO₂; a ordem das condições mantém-se; a letra do tubo certo é sorteada', () => {
  const L = DB.leveduras;
  const letras = {};
  let n = 0;
  for (const p of itens('respiracao-fermentacao-leveduras', 800, ['escolha'])) {
    n++;
    const { tubos } = p.dados;
    assert.equal(tubos.length, 4);
    assert.deepEqual(tubos.map((x) => x.l), ['A', 'B', 'C', 'D']);
    const ctrl = tubos.find((x) => x.papel === 'controlo');
    assert.equal(ctrl.glicose, false);
    assert.equal(ctrl.v, 0);
    assert.equal(Bio.co2Leveduras({ t: ctrl.t, glicose: false, minutos: 10 }), 0);
    const otimo = tubos.find((x) => x.papel === 'otimo');
    assert.ok(otimo.t >= L.tOtima[0] && otimo.t <= L.tOtima[1], 'o ótimo está na gama ótima');
    assert.ok(tubos.find((x) => x.papel === 'baixo').t < L.tOtima[0]);
    const alto = tubos.find((x) => x.papel === 'alto');
    assert.ok(alto.t > L.tOtima[1] && alto.t < L.tDesnatura);
    const base = (x) => Bio.co2Leveduras({ t: x.t, glicose: x.glicose, minutos: 10 });
    for (const x of tubos) {
      assert.ok(Math.abs(x.v - base(x)) <= 0.25 + 1e-9, x.l + ': ' + x.v + ' vs ' + base(x));
      assert.equal(Math.round(x.v * 10) / 10, x.v);
    }
    // a ordem das condições (quando os valores do modelo diferem mais de 0,5 mL) não muda com o ruído
    for (const a of tubos) for (const b of tubos) if (base(a) - base(b) > 0.6) assert.ok(a.v > b.v, a.l + ' > ' + b.l);
    assert.ok(tubos.filter((x) => x !== otimo).every((x) => otimo.v - x.v >= 0.4));
    assert.equal(p.opcoes[p.correta], 'O tubo ' + otimo.l + '.');
    assert.deepEqual(p.opcoes.slice().sort(), ['O tubo A.', 'O tubo B.', 'O tubo C.', 'O tubo D.']);
    letras[otimo.l] = (letras[otimo.l] || 0) + 1;
  }
  for (const l of 'ABCD') assert.ok(letras[l] / n > 0.18 && letras[l] / n < 0.32, 'letra ' + l + ': ' + (letras[l] / n).toFixed(3));
  // V/F: «mais intensa» e «não se libertou CO₂»; o controlo é o único tubo sem CO₂ (e o V/F dos outros tubos diz sempre falso)
  const vistos = new Set();
  for (const p of itens('respiracao-fermentacao-leveduras', 600, ['vf'])) {
    const { tubos, kind, alvo } = p.dados;
    const t = tubos.find((x) => x.l === alvo);
    const mais = tubos.reduce((m, x) => (x.v > m.v ? x : m)).l;
    assert.equal(p.correta, kind === 'mais' ? alvo === mais : t.v === 0, p.semente);
    vistos.add(kind + p.correta);
  }
  assert.equal(vistos.size, 4);
});

// ------------------------------------------------------------------------------------------------ trocas gasosas nas plantas

test('estoma: o estado vem de Manual.biologia.estadoEstoma; com luz mas sem água o estoma está sempre fechado (a falta de água sobrepõe-se à luz); ≥ 5 abertos e ≥ 3 fechados por cada causa', () => {
  for (const ctx of ['estado', 'celulas']) {
    const c = corpusDe('trocas-plantas-estoma', ctx);
    for (const e of c) {
      const est = Bio.estadoEstoma({ luz: e.luz, aguaSolo: e.agua, co2Alto: e.co2 });
      assert.equal(e.certo, ctx === 'estado' ? est.ostiolo === 'aberto' ? 'aberto' : 'fechado' : est.turgidas ? 'turgidas' : 'flacidas', e.id);
      if (e.luz && !e.agua) assert.ok(e.certo === 'fechado' || e.certo === 'flacidas', e.id + ': luz sem água tem de fechar');
    }
    const abertos = c.filter((e) => e.causa === 'nenhuma');
    assert.ok(abertos.length >= 5, ctx);
    for (const causa of ['luz', 'agua', 'co2']) assert.ok(c.filter((e) => e.causa === causa).length >= 3, ctx + ' ' + causa);
    assert.ok(c.some((e) => e.luz && !e.agua && e.causa === 'agua'));
  }
  // as descrições dão as condições (luz, água, CO₂) mas nunca o estado nem a turgescência
  for (const e of corpusDe('trocas-plantas-estoma', 'estado')) assert.ok(!/estoma|ostíolo|túrgid|flácid/i.test(e.texto), e.id + ': ' + e.texto);
  // V/F: a figura bg-estoma em «so-ver» traz as condições da folha
  for (const p of itens('trocas-plantas-estoma', 150, ['vf'])) {
    const e = entrada('trocas-plantas-estoma', p.contexto, p.dados.id);
    assert.deepEqual(p.figuraEnunciado, { id: 'bg-estoma', opcoes: { luz: e.luz, aguaSolo: e.agua, co2Alto: e.co2, modo: 'so-ver' } });
  }
  for (const p of itens('trocas-plantas-estoma', 100, ['escolha'])) assert.equal(p.figuraEnunciado, undefined);
});

test('estoma: o código de cada erro é a causa em que o aluno falhou (sem luz, sem água, CO₂ alto, ou fechado com luz e água) e as células-guarda têm os seus', () => {
  const POR_CAUSA = { luz: 'estoma_aberto_sem_luz', agua: 'estoma_aberto_so_pela_luz', co2: 'co2_nao_afeta_o_estoma', nenhuma: 'estoma_fechado_com_luz_e_agua' };
  for (const e of corpusDe('trocas-plantas-estoma', 'estado')) assert.equal(e.codigo, POR_CAUSA[e.causa], e.id);
  for (const e of corpusDe('trocas-plantas-estoma', 'celulas')) assert.equal(e.codigo, e.certo === 'turgidas' ? 'celulas_guarda_flacidas_com_o_estoma_aberto' : 'celulas_guarda_turgidas_com_o_estoma_fechado', e.id);
});

test('sequência: cada passo anterior tem o seu passo seguinte (K⁺ → água → turgescência → ostíolo) nos dois sentidos, ≥ 2 situações de cada', () => {
  const c = corpusDe('trocas-plantas-sequencia');
  for (const v of ['aguaEntra', 'aguaSai', 'turgidas', 'flacidas', 'abre', 'fecha']) assert.ok(c.filter((e) => e.certo === v).length >= 2, v);
  for (const e of c) {
    const est = Bio.estadoEstoma({ luz: e.cadeia === 'abre', aguaSolo: true, co2Alto: false });
    assert.equal(e.certo, e.passo === 'agua' ? (est.agua === 'entra' ? 'aguaEntra' : 'aguaSai') : e.passo === 'turgor' ? (est.turgidas ? 'turgidas' : 'flacidas') : (est.ostiolo === 'aberto' ? 'abre' : 'fecha'), e.id);
  }
});

test('dia: os seis momentos aplicam a regra de Manual.biologia.estadoEstoma; luz sem água fecha; metade dos momentos tem o estoma aberto; os erros típicos são valores distintos, diferentes da resposta e nunca 0', () => {
  const horas = [];
  let abertos = 0, total = 0;
  for (const p of itens('trocas-plantas-dia', 700)) {
    const hs = p.dados.horas;
    assert.deepEqual(hs.map((x) => x.h), [8, 10, 12, 14, 16, 18]);
    const ab = (x) => Bio.estadoEstoma({ luz: x.luz, aguaSolo: x.agua, co2Alto: x.co2 }).ostiolo === 'aberto';
    for (const x of hs) { if (x.luz && !x.agua) assert.equal(ab(x), false, 'luz sem água fecha'); abertos += ab(x) ? 1 : 0; total++; }
    if (p.contexto === 'quantas') { assert.equal(p.resposta, hs.filter(ab).length); assert.ok(p.resposta >= 2 && p.resposta <= 5); assert.equal(p.unidade, 'momentos'); }
    else { assert.equal(p.resposta, hs.find(ab).h); assert.equal(p.unidade, 'h'); }
    const vs = p.errosTipicos.map((e) => e.valor);
    assert.equal(new Set(vs).size, vs.length);
    assert.ok(vs.length >= 2, p.semente);
    for (const v of vs) { assert.notEqual(v, p.resposta); assert.notEqual(v, 0); }
    assert.ok(/O estoma abre com luz se houver água e o CO₂ não for alto; sem água fecha \(a falta de água sobrepõe-se à luz\)\./.test(p.enunciado), 'o enunciado traz a regra');
    horas.push(...hs);
  }
  assert.ok(abertos / total > 0.45 && abertos / total < 0.55, 'fração aberta ' + (abertos / total).toFixed(3));
  // cada condição aparece nos dois sentidos
  for (const k of ['luz', 'agua', 'co2']) assert.ok(horas.some((x) => x[k]) && horas.some((x) => !x[k]), k);
  const cod = new Set();
  for (const p of itens('trocas-plantas-dia', 300)) p.errosTipicos.forEach((e) => cod.add(e.codigo));
  for (const c of ['estoma_aberto_so_pela_luz', 'estoma_aberto_sem_luz', 'co2_nao_afeta_o_estoma', 'contou_as_horas_com_o_estoma_fechado']) assert.ok(cod.has(c), c);
});

test('hora: só V/F; o código segue o erro do aluno (quem pensa «aberto» num momento fechado cai na causa: sem luz, sem água ou CO₂ alto; quem pensa «fechado» num aberto, em «fechado com luz e água»); metade verdadeiras e metade de momentos abertos', () => {
  assert.deepEqual(G.obter('trocas-plantas-hora').formatos, ['vf']);
  let verd = 0, ab = 0, n = 0;
  for (const p of itens('trocas-plantas-hora', 800)) {
    n++;
    const { horas, h, afirmaAberto } = p.dados;
    const x = horas.find((y) => y.h === h);
    const est = Bio.estadoEstoma({ luz: x.luz, aguaSolo: x.agua, co2Alto: x.co2 }).ostiolo === 'aberto';
    assert.equal(p.correta, est === afirmaAberto, p.semente);
    const esperado = est ? 'estoma_fechado_com_luz_e_agua' : !x.luz ? 'estoma_aberto_sem_luz' : !x.agua ? 'estoma_aberto_so_pela_luz' : 'co2_nao_afeta_o_estoma';
    assert.equal(p.errosTipicos[0].codigo, esperado, p.semente);
    if (p.correta) assert.match(p.errosTipicos[0].explicacao, /^Respondeste falso, mas é verdade/);
    verd += p.correta ? 1 : 0;
    ab += est ? 1 : 0;
  }
  assert.ok(verd / n > 0.45 && verd / n < 0.55, 'verdadeiras ' + (verd / n).toFixed(3));
  assert.ok(ab / n > 0.45 && ab / n < 0.55, 'abertos ' + (ab / n).toFixed(3));
});

// ------------------------------------------------------------------------------------------------ trocas gasosas nos animais

test('estrutura: cada animal tem a sua estrutura (inseto traqueias, minhoca tegumento, peixe brânquias, ave e mamífero pulmões) e a sua ventilação; os 4 valores e as 4 famílias de confusões aparecem nos dois sentidos', () => {
  const c = corpusDe('trocas-animais-estrutura', 'estrutura');
  for (const v of ['tegumento', 'traqueias', 'branquias', 'pulmoes']) assert.ok(c.filter((e) => e.certo === v).length >= 4, v);
  const fam = {};
  for (const e of c) (fam[[e.certo, e.errado].sort().join('|')] = fam[[e.certo, e.errado].sort().join('|')] || new Set()).add(e.certo);
  assert.equal(Object.keys(fam).length, 4);
  for (const [k, v] of Object.entries(fam)) assert.equal(v.size, 2, k);
  const v = corpusDe('trocas-animais-estrutura', 'ventilacao');
  assert.ok(v.filter((e) => e.animal === 'peixe').length >= 4 && v.filter((e) => e.animal === 'ave').length >= 4 && v.filter((e) => e.animal === 'mamifero').length >= 4);
  for (const e of c.concat(v)) assert.ok(!/tegumento|traqueia|br[âa]nquia|pulm[õo]es|alv[ée]olo/i.test(e.texto), e.id + ' dá o nome da estrutura');
});

test('superfície: as quatro características ≥ 4 cada (em dois sentidos de confusão) e a área e o gradiente ≥ 6 cada; as descrições não dão o nome da característica', () => {
  const c = corpusDe('trocas-animais-superficie', 'caracteristica');
  for (const v of ['fina', 'humida', 'grande', 'vascularizada']) assert.ok(c.filter((e) => e.certo === v).length >= 4, v);
  const dir = new Set(c.map((e) => e.certo + '>' + e.errado));
  assert.equal(dir.size, 8);
  const e2 = corpusDe('trocas-animais-superficie', 'estrutura');
  for (const v of ['area', 'gradiente']) assert.ok(e2.filter((e) => e.certo === v).length >= 6, v);
  for (const e of c) assert.ok(!/(?<!\p{L})(fina|húmida|grande|vascularizada)(?!\p{L})/iu.test(e.texto), e.id + ' dá o nome da característica: ' + e.texto);
});

test('vantagem: só V/F; a circulação dupla completa (ave e mamífero) mantém o sangue do corpo bem oxigenado e o anfíbio mistura (≥ 4 de cada); contracorrente: ≥ 5 reais e ≥ 5 hipotéticos de fluxo paralelo', () => {
  assert.deepEqual(G.obter('trocas-animais-vantagem').formatos, ['vf']);
  const c = corpusDe('trocas-animais-vantagem', 'circulacao');
  for (const a of ['ave', 'mamifero', 'anfibio']) assert.ok(c.filter((e) => e.animal === a).length >= 4, a);
  assert.ok(!c.some((e) => e.animal === 'peixe'), 'o peixe tem circulação simples');
  const k = corpusDe('trocas-animais-vantagem', 'contracorrente');
  assert.ok(k.filter((e) => e.sentido === 'oposto').length >= 5 && k.filter((e) => e.sentido === 'mesmo').length >= 5);
  for (const e of k.filter((x) => x.sentido === 'mesmo')) assert.ok(/modelo|hipotétic/.test(e.texto), e.id + ': o fluxo paralelo é só um modelo ou um caso hipotético');
  for (const p of itens('trocas-animais-vantagem', 100)) assert.equal(p.figuraEnunciado, undefined);
});

test('maiúscula a meio da frase: nenhum enunciado gerado tem «, A…» (vírgula e maiúscula) nos geradores, em todos os formatos', () => {
  for (const id of IDS) for (const p of itens(id, 60)) {
    assert.ok(!/, [A-ZÁÉÍÓÚ][a-záéíóúâêôãõç]/.test(p.enunciado), id + ' ' + p.contexto + ': ' + p.enunciado.slice(-160));
  }
});

// ------------------------------------------------------------------------------------------------ erros típicos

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

test('textos: sem NaN nem undefined; sem três «dois pontos» na mesma frase; sem «1 vezes»; sem ênclise depois de «porque/que/não»', () => {
  const semFormulas = (t) => String(t).replace(/\$\$[\s\S]*?\$\$/g, 'F').replace(/\$[^$]*\$/g, 'F');
  for (const id of IDS) for (const p of itens(id, 80)) {
    // o critério (1.º passo) copia a página e tem tantos «dois pontos» como ela
    const ts = [p.enunciado].concat(p.opcoes || [], p.resolucaoDetalhada.slice(1).map((r) => r.porque + ' ' + (r.calculo || '')), p.errosTipicos.map((e) => e.explicacao), [p.verificacao.calculo]);
    for (const t of ts) {
      assert.ok(!/NaN|Infinity|undefined/.test(String(t)), id + ': ' + t);
      assert.ok(!/\b1 (vezes|passagens|níveis|pontos)\b/.test(String(t)), id + ': ' + t);
      assert.ok(!/(porque|que|não) \w+-se\b/.test(String(t)), id + ': ' + t);
      for (const frase of semFormulas(t).split(/(?<=[.?!])\s+/)) assert.ok((frase.match(/:\s/g) || []).length < 3, id + ': ' + frase);
    }
  }
});

test('as figuras do enunciado são só as dos esquemas de Transformação de energia: bg-respiracao e bg-estoma em «so-ver»; só em itens V/F', () => {
  const FIGURAS = { 'respiracao-fermentacao-semo2': 'bg-respiracao', 'trocas-plantas-estoma': 'bg-estoma' };
  const vistas = new Set();
  for (const id of IDS) for (const p of itens(id, 100)) {
    if (p.figuraEnunciado === undefined) continue;
    assert.ok(FIGURAS[id] && p.figuraEnunciado.id === FIGURAS[id], id);
    assert.equal(p.formato, 'vf', id + ': figura num item que não é V/F');
    assert.equal(p.figuraEnunciado.opcoes.modo, 'so-ver', id);
    assert.ok(fs.existsSync(path.join(__dirname, '..', 'esquemas', 'bg', p.figuraEnunciado.id + '.js')), id);
    vistas.add(id);
  }
  assert.deepEqual([...vistas].sort(), Object.keys(FIGURAS).sort());
});

// O critério de cada gerador de corpus (1.º passo da resolução) copia, palavra por palavra, frases da página do tema
// (a da Distribuição de matéria, no V/F da circulação).
test('o critério de cada gerador de corpus são frases da página, copiadas palavra por palavra (sem os realces)', () => {
  const sem = (t) => t.split('**').join('');
  const le = (f) => sem(fs.readFileSync(f, 'utf8').replace(/\\'/g, "'").replace(/\s+/g, ' '));
  const paginas = { energia: le(PAG_ENERGIA), distribuicao: le(PAG_DISTRIBUICAO) };
  for (const id of GRELHAS) for (const p of itens(id, 6, ['vf'])) {
    const pag = id === 'trocas-animais-vantagem' && p.contexto === 'circulacao' ? paginas.distribuicao : paginas.energia;
    for (const frag of sem(p.resolucaoDetalhada[0].porque).split(/[.:;]\s+/)) {
      const f = frag.replace(/[.:;]$/, '');
      if (f.split(' ').length > 3) assert.ok(pag.includes(f), id + ' ' + p.contexto + ': «' + f + '» não está na página');
    }
  }
});

// ------------------------------------------------------------------------------------------------ decorar com muitas sementes (regra 18)

// A chave de cada V/F é o que a afirmação diz, sem a situação (a situação tem a resposta; o que se testa é se a forma da afirmação a revela).
const CHAVE_VF = {
  'trocas-plantas-hora': (p) => JSON.stringify([p.dados.afirmaAberto, p.dados.h]),
  'respiracao-fermentacao-leveduras': (p) => JSON.stringify([p.dados.kind, p.dados.alvo]),
};
const chaveVF = (id, p) => p.contexto + ' ' + (CHAVE_VF[id] ? CHAVE_VF[id](p) : JSON.stringify(p.dados.afirma));
test('decorar com 30000 sementes de treino «este conjunto de opções → esta resposta» acerta ≤ 0,35 em 3000 sementes novas (escolha); o valor afirmado de cada V/F, ≤ 0,6', () => {
  const N = 3000;
  const falhas = [];
  for (const formato of ['escolha', 'vf']) for (const id of (formato === 'escolha' ? escolhas() : vfs())) {
    const ctxs = G.contextosDe(G.obter(id));
    const ger = (s) => G.gerar(id, s, { formato, contexto: ctxs[s % ctxs.length] });
    const chave = (p) => (formato === 'escolha' ? p.contexto + ' || ' + p.opcoes.slice().sort().join(' | ') : chaveVF(id, p));
    const resposta = (p) => (formato === 'escolha' ? p.opcoes[p.correta] : String(p.correta));
    const treino = {};
    for (let s = 1; s <= 30000; s++) {
      const p = ger(s);
      const t = (treino[chave(p)] = treino[chave(p)] || {});
      t[resposta(p)] = (t[resposta(p)] || 0) + 1;
    }
    let certos = 0;
    for (let s = 1000001; s <= 1000000 + N; s++) {
      const p = ger(s);
      const t = treino[chave(p)] || {};
      const palpite = Object.keys(t).sort((x, y) => t[y] - t[x] || (x < y ? -1 : 1))[0];
      certos += palpite === undefined ? 1 / (formato === 'escolha' ? p.opcoes.length : 2) : palpite === resposta(p) ? 1 : 0;
    }
    const taxa = certos / N;
    if (process.env.MOSTRAR_ADIVINHOS) console.log('decorar 30000, ' + formato + ' ' + id + ': ' + taxa.toFixed(3));
    if (taxa > (formato === 'escolha' ? 0.35 : 0.6)) falhas.push(formato + ' ' + id + ': ' + taxa.toFixed(3));
  }
  assert.deepEqual(falhas, []);
});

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

test('snapshot: não há linhas de códigos falsos e cada código emitido tem linha; não há códigos de pedaços de expressões (baixo, er, leu)', () => {
  const linhas = fs.readFileSync(path.join(__dirname, 'fixtures', 'erros-humanizados.txt'), 'utf8').split(/\r?\n/).filter(Boolean);
  const chaves = linhas.map((l) => l.split(' → ')[0]);
    for (const falso of ['baixo', 'alto', 'er', 'leu', 'plaq']) assert.ok(!chaves.includes(falso), falso);
  const emitidos = new Set();
  for (const id of IDS) for (const p of itens(id, 300)) for (const e of p.errosTipicos) emitidos.add(e.codigo);
  for (const c of emitidos) assert.ok(chaves.includes(c), 'falta no snapshot: ' + c);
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
const DEFINICAO = {
  'respiracao-fermentacao-etapa': {
    glico: 'a glicólise decorre no hialoplasma (página): nomear a glicólise é dar o local',
    degra: 'a degradação da glicose a ácido pirúvico é a glicólise, no hialoplasma (página)',
    forma: 'a formação de acetil-CoA decorre na matriz e liberta CO₂ (página)',
    aceti: 'a formação de acetil-CoA decorre na matriz e liberta CO₂ (página)',
    coa: 'a formação de acetil-CoA decorre na matriz e liberta CO₂ (página)',
  },
  'respiracao-fermentacao-processo': {
    areja: 'um meio arejado tem O₂: é a definição de respiração aeróbia (página)',
    fecha: 'um meio fechado fica sem O₂: é a condição da fermentação (página)',
    gas: 'o gás é o CO₂ que a fermentação alcoólica liberta (página)',
    leved: 'as leveduras fazem a fermentação alcoólica (página)',
    leite: 'o leite fermenta por via lática (página: iogurte e queijo)',
    bacte: 'as bactérias do leite fazem a fermentação lática (página)',
  },
  'respiracao-fermentacao-variaveis': {
    todos: 'o que é igual em todos os tubos é a definição de variável controlada (página)',
  },
  'trocas-animais-estrutura': {
    minho: 'a minhoca é o exemplo de respiração pelo tegumento da página',
    verte: 'ser vertebrado, com esqueleto interno, é o que separa o animal de pulmões do de traqueias, de esqueleto externo (página: o inseto respira por traqueias)',
    ativo: 'a atividade do animal (pouco ativo ou muito ativo) é a razão da estrutura que a página dá (página: quanto maior a atividade, mais eficiente a estrutura)',
  },
  'trocas-animais-superficie': {
    sangu: 'o sangue que leva o O₂ e traz o CO₂ é o que mantém o gradiente (página)',
  },
  'trocas-animais-vantagem': {
    opost: 'o sentido oposto do sangue e da água é a definição de contracorrente (página)',
    mesmo: 'o mesmo sentido do sangue e da água é o fluxo paralelo, a que falta a contracorrente (página)',
    contr: 'a contracorrente é o que mantém o gradiente (página)',
    senti: 'o sentido do sangue em relação ao da água é o que define a contracorrente (página)',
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
    const chave = (p) => chaveVF(id, p);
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
// (os que saem de tabelas e não aparecem escritos como «codigo: '…'» nem como chave com «_» noutro ficheiro): nem a mais, nem a menos.
test('CODIGOS_ESCRITOS é igual aos códigos emitidos a partir das tabelas', () => {
  const raiz = path.join(__dirname, '..');
  const ficheiros = [];
  const percorre = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) percorre(p); else if (p.endsWith('.js')) ficheiros.push(p); } };
  percorre(path.join(raiz, 'js', 'geradores'));
  percorre(path.join(raiz, 'conteudos'));
  const proprio = path.join(raiz, 'js', 'geradores', 'bg', 'energia.js');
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

test('nenhuma fonte alega uma consulta que não foi feita (sem «consultado em …»); cada fonte nomeia a página e o livro', () => {
  const fonte = fs.readFileSync(FICHEIRO, 'utf8');
  assert.ok(!/consultad[oa]s? em/.test(fonte));
  for (const id of GRELHAS) for (const ctx of G.contextosDe(G.obter(id))) for (const e of corpusDe(id, ctx)) {
    assert.ok(!/consultad/.test(e.fonte), e.id);
    assert.match(e.fonte, /^Página «.+» \(conteudos\/bg\/(energia|distribuicao-materia)\.js\), de Campbell Biology/, e.id);
  }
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
  'respiracao-fermentacao-etapa': { etapa: 'cada etapa tem o seu local, o seu rendimento de ATP, o seu consumo de O₂ e a sua libertação de CO₂ (página): a etapa é a própria matéria' },
  'respiracao-fermentacao-processo': {
    o2: 'ter ou não O₂ é a definição de respiração aeróbia e de fermentação (página)',
    produto: 'o produto (etanol e CO₂, ou ácido lático) é a definição de cada fermentação (página)',
  },
  'respiracao-fermentacao-semo2': { etapa: 'cada etapa precisa ou não de O₂ (página): a etapa é a própria matéria' },
  'respiracao-fermentacao-variaveis': { papel: 'o que se faz com a variável (variar, medir ou manter) é a definição de cada tipo (página)' },
  'trocas-plantas-estoma': {
    luz: 'a luz é um dos dados da regra do estoma, escrita na página e no enunciado',
    agua: 'a água no solo é um dos dados da regra do estoma, escrita na página e no enunciado',
    co2: 'o CO₂ alto é um dos dados da regra do estoma, escrita na página e no enunciado',
    causa: 'a causa de o estoma fechar (sem luz, sem água ou CO₂ alto) é o dado que decide, pela regra da página',
  },
  'trocas-plantas-sequencia': { cadeia: 'o passo anterior ou seguinte da cadeia (K⁺, água, turgescência, ostíolo) é a própria matéria da página' },
  'trocas-animais-estrutura': {
    animal: 'cada animal tem a sua estrutura respiratória e a sua ventilação (página): o animal é a própria matéria',
    esqueleto: 'o esqueleto interno (vertebrado, pulmões) ou externo (inseto, traqueias) é o atributo que separa os dois grupos (página)',
    tipo: 'o meio e a atividade do animal decidem a estrutura (página): o tipo de animal é a própria matéria',
  },
  'trocas-animais-superficie': {
    indicio: 'cada indício (camadas, muco, dobras, capilares…) é o facto que a página associa a uma característica: é a própria matéria',
    estrutura: 'cada estrutura (alvéolos, lamelas, contracorrente, sacos aéreos…) tem o efeito que a página lhe dá: é a própria matéria',
  },
  'trocas-animais-vantagem': {
    animal: 'o coração de cada animal (ave, mamífero ou anfíbio) decide se o sangue se mistura (página)',
    sentido: 'o sentido do sangue em relação ao da água decide se o gradiente se mantém (página)',
  },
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

// ------------------------------------------------------------------------------------------------ correções da ronda 1 da revisão

test('dia: o código de cada erro típico tem uma explicação verdadeira para os dados do item (3000 sementes por contexto)', () => {
  const ab = (x) => x.luz && x.agua && !x.co2;
  const d = G.obter('trocas-plantas-dia');
  const vistos = new Set();
  for (const contexto of ['quantas', 'primeira']) for (let s = 1; s <= 3000; s++) {
    const p = G.gerar('trocas-plantas-dia', s, { formato: 'numerica', contexto });
    const hs = p.dados.horas;
    const valor = (f) => (contexto === 'quantas' ? hs.filter(f).length : (hs.find(f) || {}).h);
    for (const e of p.errosTipicos) {
      vistos.add(e.codigo);
      assert.notEqual(e.valor, p.resposta, s + ' ' + contexto);
      if (e.codigo === 'estoma_aberto_so_pela_luz') {
        assert.equal(e.valor, valor((x) => x.luz), s + ' ' + contexto);
        assert.ok(contexto === 'quantas' ? hs.some((x) => x.luz && !x.agua) : !hs.find((x) => x.luz).agua, 'luz sem água em falta: ' + s + ' ' + contexto);
      } else if (e.codigo === 'estoma_aberto_sem_luz') {
        assert.equal(e.valor, valor((x) => x.agua), s + ' ' + contexto);
        assert.ok(contexto === 'quantas' ? hs.some((x) => x.agua && !x.luz) : !hs.find((x) => x.agua).luz, 'água sem luz em falta: ' + s + ' ' + contexto);
      } else if (e.codigo === 'co2_nao_afeta_o_estoma') {
        assert.equal(e.valor, valor((x) => x.luz && x.agua), s + ' ' + contexto);
        assert.ok(contexto === 'quantas' ? hs.some((x) => x.luz && x.agua && x.co2) : hs.find((x) => x.luz && x.agua).co2, 'CO₂ alto em falta: ' + s + ' ' + contexto);
      } else {
        assert.equal(e.codigo, 'contou_as_horas_com_o_estoma_fechado');
        assert.equal(e.valor, valor((x) => !ab(x)) === undefined ? undefined : (contexto === 'quantas' ? 6 - p.resposta : valor((x) => !ab(x))), s + ' ' + contexto);
      }
    }
  }
  assert.ok(vistos.has('co2_nao_afeta_o_estoma') && vistos.has('estoma_aberto_sem_luz') && vistos.has('estoma_aberto_so_pela_luz'));
  assert.ok(!d.codigos.includes('estoma_aberto_so_pela_agua'));
});

test('estoma: «aberto com CO₂ alto» é sempre co2_nao_afeta_o_estoma (estoma, hora e dia); co2_alto_abre_o_estoma não sai dos geradores', () => {
  const fonte = fs.readFileSync(FICHEIRO, 'utf8');
  assert.ok(!fonte.includes('co2_alto_abre_o_estoma') && !fonte.includes('estoma_aberto_so_pela_agua'));
  for (const id of ['trocas-plantas-estoma', 'trocas-plantas-hora']) for (const p of itens(id, 400)) {
    for (const e of p.errosTipicos) assert.ok(e.codigo !== 'co2_alto_abre_o_estoma', id);
  }
});

test('estrutura, contexto «meio»: o meio e a atividade dão a estrutura; inclui o anfíbio (pulmões simples e pele); cada valor ≥ 4 situações', () => {
  const c = corpusDe('trocas-animais-estrutura', 'meio');
  for (const v of ['branquias', 'pulmoes', 'traqueias', 'tegumento', 'pulmoesPele']) assert.ok(c.filter((e) => e.certo === v).length >= 4, v);
  for (const e of c) assert.ok(!/brânquias|pulmões|traqueias|tegumento/i.test(e.texto), e.id + ' dá o nome da estrutura: ' + e.texto);
  for (const p of itens('trocas-animais-estrutura', 40, ['escolha'])) if (p.contexto === 'meio') assert.ok(/convém a cada um, pelo meio e pela atividade/.test(p.enunciado));
});

test('superfície, contexto «estrutura»: sacos aéreos (ar novo, fluxo unidirecional) mantêm o gradiente; a verificação não repete a chave', () => {
  const c = corpusDe('trocas-animais-superficie', 'estrutura');
  assert.ok(c.filter((e) => e.estrutura === 'fluxoAr' && e.certo === 'gradiente').length >= 2);
  for (const e of c.filter((x) => x.certo === 'area')) assert.ok(!/sangue|água|ventila|renova/i.test(e.texto), e.id + ': a área descreve-se só por número, dobras e tamanho: ' + e.texto);
  const d = G.obter('trocas-animais-superficie');
  for (const ctx of ['caracteristica', 'estrutura']) for (const p of itens('trocas-animais-superficie', 30, ['escolha', 'vf'])) if (p.contexto === ctx) assert.ok(d.verificarIndependente(p));
});

test('lática: o código das situações de bactérias e laticínios é outro que o do músculo; a «cãibra» não aparece (não está na página)', () => {
  const c = corpusDe('respiracao-fermentacao-processo', 'produto');
  for (const e of c) assert.ok(!/cãibra/i.test(e.texto), e.id);
  assert.ok(c.filter((e) => e.certo === 'latica' && e.codigo === 'latica_de_bacterias_como_alcoolica').length >= 3);
});

test('meio: nenhuma situação de pulmões cabe na descrição de traqueias, e ao contrário (esqueleto interno ou externo); o mamífero aquático tem o seu tipo', () => {
  const c = corpusDe('trocas-animais-estrutura', 'meio');
  for (const e of c.filter((x) => x.certo === 'pulmoes' && x.tipo !== 'mamiferoAquatico')) assert.ok(e.esqueleto === 'interno' && /vertebrado/.test(e.texto) && !/exosqueleto|esqueleto externo|seis patas|articulado|invertebrado/.test(e.texto), e.id + ': ' + e.texto);
  for (const e of c.filter((x) => x.certo === 'traqueias')) assert.ok(e.esqueleto === 'externo' && /invertebrado/.test(e.texto) && !/(?<!in)vertebrado|pelo|penas/.test(e.texto), e.id + ': ' + e.texto);
  for (const e of c.filter((x) => /mar|oceano/.test(x.texto) && x.certo === 'pulmoes')) assert.equal(e.tipo, 'mamiferoAquatico', e.id);
  for (const e of c.filter((x) => x.tipo === 'terrestreAtivo')) assert.ok(!/mar|oceano/.test(e.texto), e.id);
  assert.ok(c.filter((e) => e.tipo === 'terrestreMole' && /pouco ativo/.test(e.texto)).length <= 2, 'variar o «pouco ativo»');
});

test('nenhum identificador interno (tipo, estrutura ou sentido) aparece no texto nem no LaTeX dos itens de estrutura', () => {
  const RAW = /terrestreAtivo|terrestreArticulado|terrestreMole|mamiferoAquatico|pulmoesPele|doisSentidos/;
  for (const p of itens('trocas-animais-estrutura', 200)) {
    const { dados, ...resto } = p;
    const s = JSON.stringify(resto);
    assert.ok(!RAW.test(s), p.contexto + ' ' + p.semente + ': ' + (s.match(RAW) || [])[0]);
  }
});
