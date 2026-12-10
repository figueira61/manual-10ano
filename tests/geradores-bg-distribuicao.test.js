// Geradores de Biologia e Geologia — Biologia, tema «Distribuição de matéria» (js/geradores/bg/distribuicao-materia.js).
// Modelo: tests/geradores-bg-obtencao.test.js (regra 18, tabela DEFINICAO, adivinhos aprendidos).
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
  'tecidos-condutores-celula', 'tecidos-condutores-localizacao', 'tecidos-condutores-avascular', 'tecidos-condutores-figura',
  'transporte-plantas-mecanismo', 'transporte-plantas-transpiracao', 'transporte-plantas-floema', 'transporte-plantas-experiencia',
  'transporte-animais-circulacao', 'transporte-animais-percurso', 'transporte-animais-sangue', 'transporte-animais-vaso',
  'transporte-animais-ordem', 'transporte-animais-consequencia',
];
const SUBTEMAS = ['tecidos-condutores', 'transporte-plantas', 'transporte-animais'];
const defs = () => G.todos().filter((d) => d.disciplina === 'bg' && d.tema === 'distribuicao-materia');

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
// geradores sem corpus de situações (figura: V/F sobre uma figura; percurso: numérico; sangue: leitura de uma análise)
const SEM_CORPUS = ['tecidos-condutores-figura', 'transporte-animais-percurso', 'transporte-animais-sangue', 'transporte-animais-ordem'];
// geradores de duas situações (grelha 2 × 2) com corpus
const GRELHAS = IDS.filter((id) => !SEM_CORPUS.includes(id));
const molde = (id, ctx) => (a, b) => G.obter(id).molde(ctx, a, b);
const dec = (x) => String(x).replace('.', ',');
const milhares = (n) => (n >= 10000 ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : String(n));

// ------------------------------------------------------------------------------------------------ registo

test('regista os 14 geradores de Distribuição de matéria, ≥ 3 por subtema, cada um com ≥ 2 formatos ou contextos', () => {
  assert.deepEqual(defs().map((d) => d.id), IDS);
  assert.ok(defs().length >= 11);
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
    for (const [k, v] of Object.entries(visto)) {
      // no sangue, cada conclusão com números da análise é própria dessa análise; só as de «tudo normal» se repetem, e as duas de «tudo normal por olhar só um limite» são, por natureza, só erros (o seu efeito está medido nos adivinhos)
      if (id === 'transporte-animais-sangue' && k.startsWith('escolha') && (!/valores estão normais/.test(k) || /respetivo (máximo|mínimo)/.test(k))) continue;
      assert.equal(v.size, 2, id + ' ' + k);
    }
  }
});

// Fontes de verdade independentes: o valor certo de cada situação vem dos atributos escritos nela e dos cálculos de Manual.biologia.
const NIVEL = (pontos) => (pontos >= 3 ? 'alta' : pontos === 2 ? 'media' : 'baixa');
const DERIVA = {
  'tecidos-condutores-celula': (e) => ({ 'tubo-morto': 'vaso', 'tubo-vivo': 'crivoso', ajuda: 'companhia', sustenta: 'fibra' })[e.papel],
  'tecidos-condutores-localizacao': (e, ctx) => (ctx === 'planta' ? ({ dispersos: 'monocotiledonea', anel: 'dicotiledonea' })[e.feixes] : ({ alternados: 'raiz', feixes: 'caule', pagina: 'folha' })[e.posicao]),
  'tecidos-condutores-avascular': (e, ctx) => (ctx === 'tipo' ? (e.tecidos === 'sem' ? 'avascular' : 'vascular') : (e.tecidos === 'sem' ? 'pequena' : 'grande')),
  'transporte-plantas-mecanismo': (e) => e.mecanismo,
  'transporte-plantas-transpiracao': (e, ctx) => {
    const t = Bio.subidaSeiva({ transpiracao: NIVEL(e.pontos), aguaSolo: e.solo === 'com água no solo' });
    return ctx === 'subida' ? (t.velocidade > 0 ? 'sobe' : 'para') : (t.pressaoRadicularRelevante ? 'relevante' : 'irrelevante');
  },
  'transporte-plantas-floema': (e, ctx) => (ctx === 'casos' ? Bio.sentidoFloema(e.origem, e.destino) : Bio.sentidoFloema({ orgao: e.orgaoFonte, altura: e.alturaFonte }, { orgao: e.orgaoDreno, altura: e.alturaDreno })),
  'transporte-plantas-experiencia': (e, ctx) => (ctx === 'variaveis' ? ({ varia: 'independente', mede: 'dependente', fixa: 'controlada' })[e.papel] : e.tecido),
  'transporte-animais-circulacao': (e, ctx) => { const t = Bio.tipoCirculacao(e.animal); return ctx === 'sistema' ? t.sistema : t.circulacao; },
  'transporte-animais-vaso': (e, ctx) => (ctx === 'tipo' ? ({ sai: 'arteria', chega: 'veia', troca: 'capilar' })[e.funcao] : Bio.tipoSangueVaso(e.vaso)),
  'transporte-animais-consequencia': (e) => ({ o2: 'eritrocitos', defesa: 'leucocitos', coag: 'plaquetas' })[e.funcao],
};
test('o valor certo de cada situação de corpus é o que as definições das páginas e os cálculos de Manual.biologia dão aos seus atributos', () => {
  assert.deepEqual(Object.keys(DERIVA).sort(), GRELHAS.slice().sort());
  for (const [id, f] of Object.entries(DERIVA)) for (const ctx of G.contextosDe(G.obter(id))) for (const e of corpusDe(id, ctx)) {
    assert.equal(f(e, ctx), e.certo, id + ' ' + ctx + ' ' + e.id);
    assert.notEqual(f(e, ctx), e.errado, id + ' ' + ctx + ' ' + e.id);
  }
});

test('células: as descrições não dão o nome da resposta e cada tipo tem ≥ 3 situações', () => {
  const c = corpusDe('tecidos-condutores-celula');
  for (const v of ['vaso', 'crivoso', 'companhia', 'fibra']) assert.ok(c.filter((e) => e.certo === v).length >= 3, v);
  for (const e of c) assert.ok(!/elemento de vaso|tubo crivoso|célula de companhia|\bfibra\b/i.test(e.texto), e.id + ': a descrição não pode dar o nome da resposta');
});

test('localização: raiz, caule e folha ≥ 3 cada; mono e dicotiledónea ≥ 5 cada; cada família de confusões aparece nos dois sentidos', () => {
  const o = corpusDe('tecidos-condutores-localizacao', 'orgao');
  for (const v of ['raiz', 'caule', 'folha']) assert.ok(o.filter((e) => e.certo === v).length >= 3, v);
  const p = corpusDe('tecidos-condutores-localizacao', 'planta');
  for (const v of ['monocotiledonea', 'dicotiledonea']) assert.ok(p.filter((e) => e.certo === v).length >= 5, v);
  for (const ctx of ['planta', 'orgao']) {
    const fam = {};
    for (const e of corpusDe('tecidos-condutores-localizacao', ctx)) (fam[[e.certo, e.errado].sort().join('|')] = fam[[e.certo, e.errado].sort().join('|')] || new Set()).add(e.certo);
    for (const [k, v] of Object.entries(fam)) assert.equal(v.size, 2, ctx + ' ' + k);
  }
});

test('avasculares: a consequência para o porte tem as duas direções (≥ 5 cada)', () => {
  const c = corpusDe('tecidos-condutores-avascular', 'porte');
  assert.ok(c.filter((e) => e.certo === 'pequena').length >= 5 && c.filter((e) => e.certo === 'grande').length >= 5);
});

test('figura: só V/F; a figura é uma das explodidas em modo «exercicio» que destaca xilema ou floema; o enunciado nunca nomeia os dois tecidos', () => {
  const FIG = ['fig-raiz', 'fig-caule-dicotiledonea', 'fig-caule-monocotiledonea', 'fig-folha'];
  assert.deepEqual(G.obter('tecidos-condutores-figura').formatos, ['vf']);
  assert.equal(G.contextosDe(G.obter('tecidos-condutores-figura')).length, 4);
  const vistas = new Set();
  const tecidos = new Set();
  for (const p of itens('tecidos-condutores-figura', 300)) {
    vistas.add(p.figuraEnunciado.id);
    assert.ok(FIG.includes(p.figuraEnunciado.id), p.figuraEnunciado.id);
    assert.deepEqual(Object.keys(p.figuraEnunciado.opcoes).sort(), ['destacar', 'modo']);
    assert.equal(p.figuraEnunciado.opcoes.modo, 'exercicio');
    assert.ok(['xilema', 'floema'].includes(p.figuraEnunciado.opcoes.destacar));
    tecidos.add(p.figuraEnunciado.opcoes.destacar);
    assert.ok(fs.existsSync(path.join(__dirname, '..', 'esquemas', 'bg', p.figuraEnunciado.id + '.js')), p.figuraEnunciado.id);
    assert.equal(p.errosTipicos.length, 1);
  }
  assert.equal(vistas.size, 4);
  assert.equal(tecidos.size, 2);
});

test('mecanismo: ≥ 3 observações de cada mecanismo; as de pressão radicular são sem transpiração; os erros típicos da página aparecem', () => {
  const c = corpusDe('transporte-plantas-mecanismo');
  for (const v of ['pressao', 'tensao', 'massa']) assert.ok(c.filter((e) => e.certo === v).length >= 3, v);
  for (const e of c.filter((x) => x.certo === 'tensao')) assert.ok(!/madrugada|manhã cedo|encharcada/.test(e.texto), e.id);
  const cs = new Set();
  for (const p of itens('transporte-plantas-mecanismo', 600)) p.errosTipicos.forEach((e) => cs.add(e.codigo));
  for (const k of ['pressao_radicular_como_forca_principal', 'floema_movido_pela_tensao_da_transpiracao', 'floema_movido_pela_pressao_radicular']) assert.ok(cs.has(k), k);
});

test('transpiração: 16 situações (3 fatores × solo); o enunciado do contexto «pressao» declara a regra do modelo; com solo seco a seiva nunca sobe', () => {
  const s = corpusDe('transporte-plantas-transpiracao', 'subida');
  assert.equal(s.length, 16);
  for (const e of s) {
    const t = Bio.subidaSeiva({ transpiracao: NIVEL(e.pontos), aguaSolo: e.solo === 'com água no solo' });
    if (e.solo === 'sem água no solo') { assert.equal(t.velocidade, 0, e.id); assert.equal(e.certo, 'para', e.id); } else assert.equal(e.certo, 'sobe', e.id);
  }
  for (const e of corpusDe('transporte-plantas-transpiracao', 'pressao')) assert.equal(e.certo, e.solo === 'com água no solo' && e.pontos <= 1 ? 'relevante' : 'irrelevante', e.id);
  for (const p of itens('transporte-plantas-transpiracao', 120)) {
    if (p.contexto === 'pressao') assert.match(p.enunciado, /cada fator que favorece a transpiração \(muita luz, vento, pouca humidade no ar\) soma um ponto: com 0 ou 1 ponto a transpiração é baixa, com 2 é média e com 3 é alta/, p.semente);
    assert.match(p.enunciado, /(pouca luz|muita luz), (sem vento|com vento), (muita humidade no ar|pouca humidade no ar) e (sem água no solo|com água no solo)/, p.semente);
  }
  const cs = new Set();
  for (const p of itens('transporte-plantas-transpiracao', 600)) p.errosTipicos.forEach((e) => cs.add(e.codigo));
  for (const k of ['solo_seco_com_subida_da_seiva', 'seiva_para_com_solo_humido', 'pressao_radicular_ignorada_com_transpiracao_baixa', 'pressao_radicular_como_forca_principal']) assert.ok(cs.has(k), k);
});

test('floema: o sentido nunca é universal (≥ 4 desce e ≥ 4 sobe nos dois contextos); o V/F de «casos» traz a figura bg-seiva em «so-ver»', () => {
  for (const ctx of ['casos', 'alturas']) {
    const c = corpusDe('transporte-plantas-floema', ctx);
    assert.ok(c.filter((e) => e.certo === 'desce').length >= 4 && c.filter((e) => e.certo === 'sobe').length >= 4, ctx);
  }
  for (const p of itens('transporte-plantas-floema', 200, ['vf'])) {
    if (p.contexto === 'casos') {
      assert.equal(p.figuraEnunciado.id, 'bg-seiva');
      assert.deepEqual(p.figuraEnunciado.opcoes, { separador: 'floema', cenario: entrada('transporte-plantas-floema', 'casos', p.dados.id).cenario, modo: 'so-ver' });
    } else assert.equal(p.figuraEnunciado, undefined);
  }
  for (const p of itens('transporte-plantas-floema', 100, ['escolha'])) assert.equal(p.figuraEnunciado, undefined);
});

test('experiência: variáveis independente, dependente e controlada (≥ 3 cada) e os dois tecidos (≥ 5 cada)', () => {
  const v = corpusDe('transporte-plantas-experiencia', 'variaveis');
  for (const x of ['independente', 'dependente', 'controlada']) assert.ok(v.filter((e) => e.certo === x).length >= 3, x);
  const r = corpusDe('transporte-plantas-experiencia', 'resultados');
  for (const x of ['xilema', 'floema']) assert.ok(r.filter((e) => e.certo === x).length >= 5, x);
});

test('circulação: cada animal da circulação tem o seu tipo em Manual.biologia.tipoCirculacao (o inseto e a minhoca não têm circulação simples/dupla); a figura do V/F é bg-circulacao em «so-ver»', () => {
  for (const e of corpusDe('transporte-animais-circulacao', 'circulacao')) assert.notEqual(Bio.tipoCirculacao(e.animal).circulacao, null, e.id);
  for (const p of itens('transporte-animais-circulacao', 150, ['vf'])) {
    if (p.contexto === 'circulacao') {
      assert.equal(p.figuraEnunciado.id, 'bg-circulacao');
      assert.deepEqual(p.figuraEnunciado.opcoes, { animal: entrada('transporte-animais-circulacao', 'circulacao', p.dados.id).animal, modo: 'so-ver' });
    } else assert.equal(p.figuraEnunciado, undefined);
  }
});

test('vaso: a artéria pulmonar leva sempre sangue venoso nas resoluções, e as veias pulmonares sangue arterial', () => {
  const c = corpusDe('transporte-animais-vaso', 'sangue');
  assert.ok(c.filter((e) => e.vaso === 'arteria-pulmonar').length >= 3);
  for (const e of c) {
    assert.equal(e.certo, Bio.tipoSangueVaso(e.vaso), e.id);
    if (e.vaso === 'arteria-pulmonar') assert.equal(e.certo, 'venoso', e.id);
    if (e.vaso === 'veias-pulmonares') assert.equal(e.certo, 'arterial', e.id);
  }
  for (const p of itens('transporte-animais-vaso', 400)) {
    const res = JSON.stringify(p.resolucaoDetalhada);
    assert.ok(!/art[ée]ria pulmonar[^."]{0,80}(sangue arterial|rico em O₂)/.test(res), p.semente + ': ' + res);
  }
  let achou = false;
  for (const p of itens('transporte-animais-vaso', 600, ['vf'])) {
    if (p.contexto !== 'sangue' || entrada('transporte-animais-vaso', 'sangue', p.dados.id).vaso !== 'arteria-pulmonar') continue;
    achou = true;
    assert.equal(p.correta, p.dados.afirma === 'venoso', p.semente);
  }
  assert.ok(achou);
});

// ------------------------------------------------------------------------------------------------ numérico (passagens)

test('passagens: n de 2 a 6 voltas, a resposta é n × Manual.biologia.passagensCoracao (1 no peixe, 2 nos outros), tolerância 0 e 0 nunca é um erro típico', () => {
  const codigos = new Set();
  const ns = new Set();
  const animais = new Set();
  for (const p of itens('transporte-animais-percurso', 600)) {
    const { animal, n } = p.dados;
    animais.add(animal);
    ns.add(n);
    assert.ok(n >= 2 && n <= 6);
    assert.equal(p.resposta, n * Bio.passagensCoracao(animal), p.semente);
    assert.equal(p.resposta, n * (Bio.tipoCirculacao(animal).circulacao === 'simples' ? 1 : 2), p.semente);
    assert.equal(p.tolerancia, 0);
    assert.match(p.enunciado, /voltas completas/);
    for (const e of p.errosTipicos) {
      codigos.add(e.codigo);
      assert.notEqual(e.valor, p.resposta, e.codigo);
      assert.ok(e.valor > 0, e.codigo);
      assert.ok(e.explicacao.includes(String(e.valor)), e.codigo + ': ' + e.explicacao);
    }
    assert.equal(M.aprendizagem.detetarErro(p, '0'), null);
  }
  assert.deepEqual([...ns].sort(), [2, 3, 4, 5, 6]);
  assert.deepEqual([...animais].sort(), ['anfibio', 'ave', 'mamifero', 'peixe']);
  for (const c of ['peixe_com_circulacao_dupla', 'dupla_incompleta_como_circulacao_simples', 'dupla_completa_como_circulacao_simples', 'contou_as_cavidades_em_vez_das_passagens', 'somou_as_voltas_em_vez_de_multiplicar']) assert.ok(codigos.has(c), c);
});

// ------------------------------------------------------------------------------------------------ sangue

test('sangue: cada item diz o sexo e os intervalos de referência de Manual.dadosBiologia (formato da página); uma mulher com 4,0–5,0 milhões/mm³ nunca tem «fora do normal» nos eritrócitos', () => {
  const S = DB.sangue;
  let nMulher = 0, nHomem = 0, e45 = 0;
  const um = (x) => dec(x.toFixed(1));
  for (const p of itens('transporte-animais-sangue', 800)) {
    const { sexo, er, leu, plaq } = p.dados;
    assert.equal(sexo, p.contexto);
    const [lo, hi] = S.eritrocitos[sexo];
    assert.match(p.enunciado, sexo === 'mulher' ? /uma mulher adulta/ : /um homem adulto/, p.semente);
    assert.ok(p.enunciado.includes('eritrócitos ' + (sexo === 'mulher' ? 'das mulheres' : 'dos homens') + ', ' + um(lo) + '–' + um(hi) + ' milhões por mm³'), p.semente + ': ' + p.enunciado);
    assert.ok(p.enunciado.includes('leucócitos, ' + milhares(S.leucocitos[0]) + '–' + milhares(S.leucocitos[1]) + ' por mm³'), p.enunciado);
    assert.ok(p.enunciado.includes('plaquetas, ' + milhares(S.plaquetas[0]) + '–' + milhares(S.plaquetas[1]) + ' por mm³'), p.enunciado);
    assert.ok(p.enunciado.includes('os eritrócitos deram ' + um(er) + ' milhões por mm³'), p.semente);
    if (sexo === 'mulher') nMulher++; else nHomem++;
    const ver = Bio.foraDoNormal('eritrocitos', er, sexo);
    if (sexo === 'mulher' && er >= 4.0 && er <= 5.0) {
      e45++;
      assert.equal(ver, 'normal', p.semente);
      const verdade = p.formato === 'escolha' ? p.opcoes[p.correta] : (p.correta ? p.dados.afirma : '');
      assert.ok(!/eritrócitos estão (abaixo|acima)/.test(verdade), p.semente + ': ' + verdade);
    }
    assert.ok([ver, Bio.foraDoNormal('leucocitos', leu), Bio.foraDoNormal('plaquetas', plaq)].filter((x) => x !== 'normal').length <= 1, p.semente);
  }
  assert.ok(nMulher > 100 && nHomem > 100 && e45 > 100);
  assert.throws(() => Bio.foraDoNormal('eritrocitos', 4.5));
});

test('sangue: as opções são conclusões com «porque»; as erradas são erros típicos reais (um só limite, intervalo do outro sexo, intervalo de outro componente)', () => {
  const codigos = new Set();
  for (const p of itens('transporte-animais-sangue', 800, ['escolha'])) {
    assert.equal(p.opcoes.length, 4);
    for (const o of p.opcoes) assert.match(o, /, porque /, p.semente + ': ' + o);
    for (const e of p.errosTipicos) codigos.add(e.codigo);
  }
  for (const c of ['todos_normais_por_olhar_so_o_maximo', 'todos_normais_por_olhar_so_o_minimo', 'valores_normais_sem_comparar_com_os_limites', 'eritrocitos_com_o_intervalo_do_outro_sexo', 'eritrocitos_abaixo_do_normal_pelo_maximo', 'leucocitos_abaixo_do_normal_pelo_maximo', 'plaquetas_com_o_intervalo_dos_leucocitos']) assert.ok(codigos.has(c), c);
});

// ------------------------------------------------------------------------------------------------ erros típicos

test('os erros típicos da spec §7 aparecem quando os dados os produzem', () => {
  const codigos = (id) => {
    const s = new Set();
    for (const p of itens(id, 600)) p.errosTipicos.forEach((e) => s.add(e.codigo));
    return s;
  };
  const ce = codigos('tecidos-condutores-celula');
  for (const c of ['elemento_de_vaso_como_tubo_crivoso', 'elemento_de_vaso_como_fibra', 'elemento_de_vaso_como_celula_de_companhia', 'tubo_crivoso_como_celula_de_companhia']) assert.ok(ce.has(c), c);
  const lo = codigos('tecidos-condutores-localizacao');
  for (const c of ['feixes_dispersos_como_dicotiledonea', 'raiz_com_feixes_como_no_caule']) assert.ok(lo.has(c), c);
  const av = codigos('tecidos-condutores-avascular');
  for (const c of ['planta_avascular_como_vascular', 'planta_vascular_como_avascular', 'avascular_com_crescimento_em_altura']) assert.ok(av.has(c), c);
  const fi = codigos('tecidos-condutores-figura');
  for (const c of ['xilema_como_floema', 'floema_como_xilema', 'xilema_com_seiva_elaborada', 'floema_com_seiva_bruta']) assert.ok(fi.has(c), c);
  const fl = codigos('transporte-plantas-floema');
  for (const c of ['floema_sempre_para_a_raiz', 'trocou_fonte_com_dreno']) assert.ok(fl.has(c), c);
  const ex = codigos('transporte-plantas-experiencia');
  for (const c of ['corante_conduzido_pelo_floema', 'independente_como_dependente', 'dependente_como_independente']) assert.ok(ex.has(c), c);
  const ci = codigos('transporte-animais-circulacao');
  for (const c of ['inseto_com_sistema_fechado', 'dupla_incompleta_como_circulacao_simples', 'peixe_com_circulacao_dupla']) assert.ok(ci.has(c), c);
  const va = codigos('transporte-animais-vaso');
  for (const c of ['arteria_pulmonar_com_sangue_arterial', 'arteria_como_veia', 'veia_como_arteria']) assert.ok(va.has(c), c);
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

test('as figuras do enunciado são só as dos esquemas de Distribuição de matéria: bg-* em «so-ver», fig-* em «exercicio»; só em itens V/F', () => {
  const FIGURAS = { 'tecidos-condutores-figura': 'fig-', 'transporte-plantas-floema': 'bg-seiva', 'transporte-animais-circulacao': 'bg-circulacao' };
  for (const id of IDS) for (const p of itens(id, 100)) {
    if (p.figuraEnunciado === undefined) continue;
    assert.ok(FIGURAS[id] && p.figuraEnunciado.id.startsWith(FIGURAS[id]), id);
    assert.equal(p.formato, 'vf', id + ': figura num item que não é V/F');
    assert.equal(p.figuraEnunciado.opcoes.modo, p.figuraEnunciado.id.startsWith('bg-') ? 'so-ver' : 'exercicio', id);
    assert.ok(fs.existsSync(path.join(__dirname, '..', 'esquemas', 'bg', p.figuraEnunciado.id + '.js')), id);
  }
});

// O critério de cada gerador de corpus (1.º passo da resolução) copia, palavra por palavra, frases da página do tema.
test('o critério de cada gerador de corpus são frases da página, copiadas palavra por palavra (sem os realces)', () => {
  const sem = (t) => t.split('**').join('');
  const pag = sem(fs.readFileSync(path.join(__dirname, '..', 'conteudos', 'bg', 'distribuicao-materia.js'), 'utf8').replace(/\\'/g, "'").replace(/\s+/g, ' '));
  for (const id of GRELHAS) for (const p of itens(id, 6, ['vf'])) {
    for (const frag of sem(p.resolucaoDetalhada[0].porque).split(/[.:;]\s+/)) {
      const f = frag.replace(/[.:;]$/, '');
      if (f.split(' ').length > 3) assert.ok(pag.includes(f), id + ' ' + p.contexto + ': «' + f + '» não está na página');
    }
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


// ------------------------------------------------------------------------------------------------ correções da revisão (Task 8, ronda 1)

test('passo vizinho: 500 itens com a resposta igual ao vizinho no ciclo de Manual.biologia.percursoSangue (a seguir e antes); nenhum X ambíguo; distratores são passos do mesmo animal', () => {
  const d = G.obter('transporte-animais-ordem');
  assert.deepEqual(d.formatos.slice().sort(), ['escolha', 'vf']);
  const vizinho = (a, x, k) => { const r = Bio.percursoSangue(a); return r[(r.indexOf(x) + k + r.length) % r.length]; };
  const vistosX = new Set();
  const direcoes = new Set();
  let n = 0;
  for (const p of itens('transporte-animais-ordem', 250)) {
    n++;
    const { animal, x, d: k } = p.dados;
    direcoes.add(k);
    const r = Bio.percursoSangue(animal);
    assert.equal(r.filter((y) => y === x).length, 1, 'X ambíguo (repete-se no percurso): ' + animal + ' ' + x);
    vistosX.add(animal + ':' + x);
    const prox = vizinho(animal, x, k);
    assert.ok(p.enunciado.includes(k === 1 ? 'logo a seguir a «' + x + '»' : 'logo antes de «' + x + '»'));
    if (p.formato === 'vf') {
      assert.equal(p.correta, p.dados.afirma === prox, p.semente);
      assert.ok(r.includes(p.dados.afirma), 'a afirmação tem de ser um passo real do animal');
    } else {
      const nome = { anfibio: 'No anfíbio', ave: 'Na ave', mamifero: 'No mamífero' }[animal];
      assert.equal(p.opcoes[p.correta], nome + ', o passo pedido, neste percurso do sangue, é «' + prox + '».');
      for (const o of p.opcoes) {
        const y = o.match(/«([^»]+)»/)[1];
        assert.ok(r.includes(y), 'distrator que não é um passo do animal: ' + y);
        assert.notEqual(y, x, 'a opção não pode ser o próprio X');
      }
      assert.equal(new Set(p.opcoes).size, 4);
    }
  }
  assert.ok(n >= 500);
  assert.deepEqual([...direcoes].sort(), [-1, 1]);
  // o «ventrículo» do anfíbio repete-se: nunca é X; o ciclo fecha (a última passa para a primeira)
  assert.ok(![...vistosX].includes('anfibio:ventrículo'));
  assert.ok(vistosX.has('anfibio:aurícula direita') && vistosX.has('anfibio:órgãos e pele'), 'o fecho do ciclo e a pele do anfíbio entram');
  assert.ok(vistosX.has('mamifero:aurícula direita') || vistosX.has('ave:aurícula direita'));
  assert.equal(vizinho('anfibio', 'órgãos e pele', 1), 'aurícula direita');
  assert.equal(vizinho('anfibio', 'aurícula direita', 1), 'ventrículo');
});

test('passo vizinho (escolha): cada passo é a resposta certa em alguns itens e distrator noutros; o código do erro diz que erro é', () => {
  const vezes = {};
  const codigos = new Set();
  for (const p of itens('transporte-animais-ordem', 500, ['escolha'])) {
    p.opcoes.forEach((o, i) => { (vezes[o] = vezes[o] || new Set()).add(i === p.correta); });
    const { animal, x, d: k } = p.dados;
    const r = Bio.percursoSangue(animal);
    const pos = r.indexOf(x);
    const em = (m) => r[(pos + m + r.length * 3) % r.length];
    p.errosTipicos.forEach((e) => {
      const y = e.explicacao.match(/Escolheste «[^«]*«([^»]+)»/)[1];
      const esperado = y === em(-k) ? (k === 1 ? 'passo_anterior_como_seguinte' : 'passo_seguinte_como_anterior') : y === em(2 * k) ? 'passo_do_percurso_saltado' : 'passo_longe_do_percurso';
      assert.equal(e.codigo, esperado, x + ' → ' + y);
      codigos.add(e.codigo);
    });
  }
  for (const [o, v] of Object.entries(vezes)) assert.equal(v.size, 2, o);
  assert.ok(codigos.size >= 3, [...codigos].join());
});

test('consequência: cada situação descreve a função e o componente certo é o do quadro da página; nunca nomeia o componente', () => {
  const FUNCAO = { o2: 'eritrocitos', defesa: 'leucocitos', coag: 'plaquetas' };
  const c = corpusDe('transporte-animais-consequencia');
  for (const f of Object.keys(FUNCAO)) assert.ok(c.filter((e) => e.funcao === f).length >= 3, f);
  for (const e of c) {
    assert.equal(e.certo, FUNCAO[e.funcao], e.id);
    assert.ok(!/eritr[óo]cito|leuc[óo]cito|plaqueta/i.test(e.texto), e.id + ' nomeia o componente');
    assert.ok(!/com[^.;]*com/.test(e.texto), e.id + ': «com» repetido');
  }
  const d = G.obter('transporte-animais-consequencia');
  assert.deepEqual(d.formatos.slice().sort(), ['escolha', 'vf']);
  for (const p of itens('transporte-animais-consequencia', 150)) assert.ok(p.errosTipicos.length >= 1);
});

test('maiúscula a meio da frase: nenhum enunciado gerado tem «, A…» (vírgula e maiúscula) nos geradores de grelha, nos dois formatos', () => {
  for (const id of IDS) for (const p of itens(id, 40)) {
    assert.ok(!/, [A-ZÁÉÍÓÚ][a-záéíóúâêôãõç]/.test(p.enunciado), id + ' ' + p.contexto + ': ' + p.enunciado.slice(-120));
  }
});

test('vasos: a aorta e as veias cavas têm os seus códigos (um erro, um código); a artéria pulmonar e as veias pulmonares ficam com os delas', () => {
  const POR_VASO = {
    'arteria-pulmonar': { venoso: ['arteria_pulmonar_com_sangue_arterial'] },
    'veias-pulmonares': { arterial: ['veias_pulmonares_com_sangue_venoso'] },
    aorta: { arterial: ['aorta_com_sangue_venoso'] },
    'veias-cavas': { venoso: ['veias_cavas_com_sangue_arterial'] },
  };
  for (const e of corpusDe('transporte-animais-vaso', 'sangue')) {
    const esperado = POR_VASO[e.vaso][e.certo];
    assert.ok(esperado, e.id);
    const dados = { escolha: null };
    // o código que um item de V/F desta situação emite quando se responde mal
    for (let s = 1; s <= 400; s++) {
      const p = G.gerar('transporte-animais-vaso', s, { formato: 'vf', contexto: 'sangue' });
      if (p.dados.id !== e.id) continue;
      assert.deepEqual(p.errosTipicos.map((x) => x.codigo), esperado, e.id + ' semente ' + s);
    }
  }
  const CODIGOS = new Set();
  for (const p of itens('transporte-animais-vaso', 400)) if (p.contexto === 'sangue') p.errosTipicos.forEach((e) => CODIGOS.add(e.codigo));
  for (const c of ['aorta_com_sangue_venoso', 'veias_cavas_com_sangue_arterial', 'arteria_pulmonar_com_sangue_arterial', 'veias_pulmonares_com_sangue_venoso']) assert.ok(CODIGOS.has(c), c);
  // as opções de escolha de duas situações com o mesmo vaso têm um só código
  for (const p of itens('transporte-animais-vaso', 300, ['escolha'])) {
    if (p.contexto !== 'sangue') continue;
    const vasos = p.dados.ids.map((id) => entrada('transporte-animais-vaso', 'sangue', id).vaso);
    for (const e of p.errosTipicos) {
      if (/aorta/.test(e.codigo)) assert.ok(vasos.includes('aorta'), e.codigo);
      if (/veias_cavas/.test(e.codigo)) assert.ok(vasos.includes('veias-cavas'), e.codigo);
    }
  }
});

test('sangue V/F: o código de «Respondeste falso» é o erro que leva a dizer falso (não o que leva a dizer verdadeiro)', () => {
  const POR_MAX = { eritrocitos: 'eritrocitos_abaixo_do_normal_pelo_maximo', leucocitos: 'leucocitos_abaixo_do_normal_pelo_maximo', plaquetas: 'plaquetas_abaixo_do_normal_pelo_maximo' };
  let verdadeiras = 0, falsas = 0;
  const vistos = new Set();
  for (const p of itens('transporte-animais-sangue', 400, ['vf'])) {
    const af = p.dados.afirma;
    const cod = p.errosTipicos[0].codigo;
    const ver = (g, x) => Bio.foraDoNormal(g, x, p.dados.sexo);
    const estado = { eritrocitos: ver('eritrocitos', p.dados.er), leucocitos: ver('leucocitos', p.dados.leu), plaquetas: ver('plaquetas', p.dados.plaq) };
    const fora = Object.entries(estado).find(([, v]) => v !== 'normal');
    vistos.add((p.correta ? 'V:' : 'F:') + cod);
    if (p.correta) {
      verdadeiras++;
      assert.match(p.errosTipicos[0].explicacao, /^Respondeste falso, mas é verdade/);
      if (/três valores estão normais/.test(af)) assert.ok(Object.values(POR_MAX).includes(cod), 'tudo normal (verdade) respondido falso: ' + cod);
      else if (/abaixo do normal/.test(af)) assert.equal(cod, 'todos_normais_por_olhar_so_o_maximo');
      else if (/acima do normal/.test(af)) assert.equal(cod, 'todos_normais_por_olhar_so_o_minimo');
      else assert.fail(af);
    } else {
      falsas++;
      assert.ok(!/^Respondeste falso/.test(p.errosTipicos[0].explicacao));
      if (/três valores estão normais/.test(af)) assert.equal(cod, fora[1] === 'baixo' ? 'todos_normais_por_olhar_so_o_maximo' : 'todos_normais_por_olhar_so_o_minimo');
      else if (/abaixo do normal/.test(af)) assert.ok(/pelo_maximo$|intervalo_do_outro_sexo/.test(cod), cod);
      else assert.ok(/pelo_minimo$|intervalo_do_outro_sexo|intervalo_dos_leucocitos/.test(cod), cod);
    }
  }
  assert.ok(verdadeiras > 100 && falsas > 100);
  // nenhum código é o da mesma direção nos dois sentidos: «V:» e «F:» do mesmo código só podem coexistir se o erro for o mesmo nos dois (um limite só)
  assert.ok(![...vistos].some((x) => x.startsWith('V:') && x === 'V:valores_normais_sem_comparar_com_os_limites'));
});

test('floema: um fruto nunca é fonte (é dreno); a fonte de um cenário é uma folha adulta ou um órgão de reserva que mobiliza reservas', () => {
  for (const e of corpusDe('transporte-plantas-floema', 'alturas')) {
    assert.notEqual(e.orgaoFonte, 'fruto', e.id);
    assert.ok(!/fruto[^()]*\(fonte/.test(e.texto), e.id + ': ' + e.texto);
    assert.ok(!/fruto maduro/.test(e.texto), e.id);
    assert.ok(['folha', 'tuberculo', 'raiz'].includes(e.orgaoFonte), e.id + ' ' + e.orgaoFonte);
    if (e.orgaoFonte === 'raiz' || e.orgaoFonte === 'tuberculo') assert.ok(/reserva/.test(e.texto), e.id + ' tem de dizer que mobiliza reservas');
  }
  assert.ok(corpusDe('transporte-plantas-floema', 'alturas').some((e) => e.orgaoDreno === 'fruto'));
});

test('pressão radicular: o solo seco e a transpiração alta têm códigos diferentes; a água e os sais com anel de casca é o erro do floema, não o do corante', () => {
  const dry = corpusDe('transporte-plantas-transpiracao', 'pressao').filter((e) => e.certo === 'irrelevante' && !e.aguaSolo);
  assert.ok(dry.length >= 3);
  for (const e of dry) assert.equal(e.codigo, 'pressao_radicular_com_solo_seco', e.id);
  const molhado = corpusDe('transporte-plantas-transpiracao', 'pressao').filter((e) => e.certo === 'irrelevante' && e.aguaSolo);
  for (const e of molhado) assert.equal(e.codigo, undefined, e.id);
  const anel = corpusDe('transporte-plantas-experiencia', 'resultados').find((e) => e.id === 'r-anel-agua');
  assert.equal(anel.codigo, 'agua_e_sais_conduzidos_pelo_floema');
});

test('porte: nenhum feto na lista (os fetos vivem em sítios húmidos); o porte «grande» é de plantas com tecidos condutores que crescem em altura', () => {
  for (const e of corpusDe('tecidos-condutores-avascular', 'porte')) assert.ok(!/\bfeto\b/i.test(e.texto), e.id);
});

test('snapshot: não há linhas de códigos falsos e cada código emitido tem linha; não há códigos de pedaços de expressões (baixo, er, leu)', () => {
  const linhas = fs.readFileSync(path.join(__dirname, 'fixtures', 'erros-humanizados.txt'), 'utf8').split(/\r?\n/).filter(Boolean);
  const chaves = linhas.map((l) => l.split(' → ')[0]);
    for (const falso of ['baixo', 'alto', 'er', 'leu', 'plaq']) assert.ok(!chaves.includes(falso), falso);
  const emitidos = new Set();
  for (const id of IDS) for (const p of itens(id, 300)) for (const e of p.errosTipicos) emitidos.add(e.codigo);
  for (const c of emitidos) assert.ok(chaves.includes(c), 'falta no snapshot: ' + c);
});

// R1: o conjunto das opções não aponta para a resposta, nem com muito treino (treino em muitas sementes, teste em sementes novas)
test('passo vizinho (escolha): decorar «este conjunto de opções → esta resposta» com 30000 sementes de treino acerta ≤ 0,35 em 3000 sementes novas', () => {
  const chave = (p) => p.opcoes.slice().sort().join(' | ');
  const taxaCom = (treinoN) => {
    const treino = {};
    for (let s = 1; s <= treinoN; s++) {
      const p = G.gerar('transporte-animais-ordem', s, { formato: 'escolha' });
      const t = (treino[chave(p)] = treino[chave(p)] || {});
      t[p.opcoes[p.correta]] = (t[p.opcoes[p.correta]] || 0) + 1;
    }
    let certos = 0;
    const N = 3000;
    for (let s = 1000001; s <= 1000000 + N; s++) {
      const p = G.gerar('transporte-animais-ordem', s, { formato: 'escolha' });
      const t = treino[chave(p)] || {};
      const palpite = Object.keys(t).sort((x, y) => t[y] - t[x])[0];
      certos += palpite === undefined ? 1 / p.opcoes.length : palpite === p.opcoes[p.correta] ? 1 : 0;
    }
    return certos / N;
  };
  const r1500 = taxaCom(1500), r6000 = taxaCom(6000), r30000 = taxaCom(30000);
  if (process.env.MOSTRAR_ADIVINHOS) console.log('decorar conjuntos (ordem): 1500 → ' + r1500.toFixed(3) + '; 6000 → ' + r6000.toFixed(3) + '; 30000 → ' + r30000.toFixed(3));
  assert.ok(r30000 <= 0.35, 'com 30000 sementes: ' + r30000.toFixed(3));
  assert.ok(r1500 <= 0.35 && r6000 <= 0.35, r1500.toFixed(3) + ' / ' + r6000.toFixed(3));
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
  'tecidos-condutores-avascular': {
    xilem: 'ter xilema é a definição de planta vascular da página (e não o ter, de avascular)',
    floem: 'ter floema é a definição de planta vascular da página (e não o ter, de avascular)',
    musgo: 'os musgos são o exemplo de planta avascular da página',
    metro: 'a altura em metros é a consequência de ser vascular (página: podem crescer em altura)',
    humid: 'viver em sítios húmidos é a consequência de ser avascular (página)',
  },
  'tecidos-condutores-localizacao': {
    feixe: 'o caule é o órgão com os tecidos condutores em feixes (página, quadro da disposição)',
    nervu: 'a folha é o órgão com xilema e floema nas nervuras (página, quadro da disposição)',
    alter: 'a raiz é o órgão com xilema e floema alternados (página, quadro da disposição)',
  },
  'transporte-plantas-mecanismo': {
    sacar: 'a sacarose circula no floema, e a seiva floémica é movida por fluxo de massa (página)',
  },
  'transporte-plantas-floema': {
    gomo: 'de uma folha adulta para o gomo apical o fluxo sobe (página): o dreno decide o sentido',
    apica: 'de uma folha adulta para o gomo apical o fluxo sobe (página): o dreno decide o sentido',
    raiz: 'de uma folha adulta para a raiz o fluxo desce (página): o dreno decide o sentido',
    0: 'o dreno ao nível do solo (0 m) fica sempre mais baixo do que a fonte: a altura é o dado que decide o sentido',
    nivel: 'o dreno ao nível do solo fica sempre mais baixo do que a fonte: a altura é o dado que decide o sentido',
  },
  'transporte-plantas-experiencia': {
    acuca: 'o açúcar é conduzido pelo floema (página)',
    sacar: 'a sacarose é conduzida pelo floema e a diferença da sua concentração é a variável independente do modelo de Münch (página)',
    conce: 'a diferença de concentração de sacarose é a variável independente do modelo de Münch (página)',
    coran: 'o corante sobe no xilema (página: resultados da atividade do corante)',
    agua: 'a água com sais minerais sobe no xilema (página)',
    medid: 'o que se mede é a variável dependente (definição da página)',
  },
  'transporte-animais-vaso': {
    esque: 'o lado esquerdo do coração tem sangue arterial: a aorta sai do ventrículo esquerdo e as veias pulmonares chegam à aurícula esquerda (página)',
    arter: 'a artéria pulmonar leva sangue venoso (página): é o facto que o item testa',
    celul: 'o capilar tem a parede com uma só camada de células (página, quadro dos vasos)',
  },
  'transporte-plantas-transpiracao': {
    vento: 'o vento é um dos três fatores que favorecem a transpiração: é o dado que a regra do modelo usa',
    pouca: 'pouca luz ou pouca humidade no ar: são os fatores da regra do modelo (dado que decide)',
    muita: 'muita luz ou muita humidade no ar: são os fatores da regra do modelo (dado que decide)',
    humid: 'a humidade do ar é um dos três fatores da regra do modelo (dado que decide)',
    luz: 'a luz é um dos três fatores da regra do modelo (dado que decide)',
    agua: 'ter ou não água no solo é o dado que decide a subida da seiva e a pressão radicular (página)',
  },
  'transporte-animais-consequencia': {
    oxige: 'o O₂ transportado é a função dos eritrócitos (quadro da página)', hemog: 'a hemoglobina é onde os eritrócitos levam o O₂ (quadro da página)',
    infec: 'a defesa contra infeções é a função dos leucócitos (quadro da página)', defen: 'a defesa do organismo é a função dos leucócitos (quadro da página)',
    coagu: 'a coagulação é a função das plaquetas (quadro da página)', sangr: 'parar a hemorragia é a coagulação, função das plaquetas (quadro da página)',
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
// (os que saem de tabelas e não aparecem escritos como «codigo: '…'» nem como chave com «_» noutro ficheiro): nem a mais, nem a menos.
test('CODIGOS_ESCRITOS é igual aos códigos emitidos a partir das tabelas', () => {
  const raiz = path.join(__dirname, '..');
  const ficheiros = [];
  const percorre = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) percorre(p); else if (p.endsWith('.js')) ficheiros.push(p); } };
  percorre(path.join(raiz, 'js', 'geradores'));
  percorre(path.join(raiz, 'conteudos'));
  const proprio = path.join(raiz, 'js', 'geradores', 'bg', 'distribuicao-materia.js');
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
  const fonte = fs.readFileSync(path.join(__dirname, '..', 'js', 'geradores', 'bg', 'distribuicao-materia.js'), 'utf8');
  assert.ok(!/consultad[oa]s? em/.test(fonte));
  for (const id of GRELHAS) for (const ctx of G.contextosDe(G.obter(id))) for (const e of corpusDe(id, ctx)) {
    assert.ok(!/consultad/.test(e.fonte), e.id);
    assert.match(e.fonte, /^Página «.+» \(conteudos\/bg\/distribuicao-materia\.js\), de Campbell Biology/, e.id);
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
  'tecidos-condutores-celula': { papel: 'a descrição da vida, do núcleo e da função da célula é a definição de cada tipo de célula (página)' },
  'tecidos-condutores-localizacao': { feixes: 'a disposição dos feixes é a definição de mono e dicotiledónea da página', posicao: 'a disposição do xilema e do floema é a definição de raiz, caule e folha (quadro da página)' },
  'tecidos-condutores-avascular': { tecidos: 'ter ou não xilema e floema é a definição de planta vascular ou avascular, e decide o porte (página)' },
  'transporte-plantas-mecanismo': { mecanismo: 'o mecanismo é a própria resposta: o atributo escrito de cada observação (fonte de verdade)' },
  'transporte-plantas-transpiracao': {
    solo: 'ter ou não água no solo é o dado que decide a subida da seiva (página)', aguaSolo: 'o mesmo que «solo» (versão booleana)',
    luz: 'a luz é um dos fatores da regra do modelo, declarada no enunciado', vento: 'o vento é um dos fatores da regra do modelo, declarada no enunciado',
    ar: 'a humidade do ar é um dos fatores da regra do modelo, declarada no enunciado', pontos: 'o número de pontos da regra do modelo, declarada no enunciado, decide a pressão radicular',
  },
  'transporte-plantas-floema': {
    origem: 'a fonte decide o sentido (página: o sentido depende da fonte e do dreno)', destino: 'o dreno decide o sentido (página: o sentido depende da fonte e do dreno)', cenario: 'o cenário da figura corresponde ao par fonte-dreno',
    orgaoFonte: 'o órgão-fonte e a sua altura decidem o sentido (página: o sentido depende da fonte e do dreno)', orgaoDreno: 'o órgão-dreno e a sua altura decidem o sentido (página: o sentido depende da fonte e do dreno)',
    alturaFonte: 'a altura da fonte é o dado que decide o sentido (compara-se com a do dreno)', alturaDreno: 'a altura do dreno é o dado que decide o sentido (compara-se com a da fonte)',
  },
  'transporte-plantas-experiencia': { papel: 'o que se faz com a variável (variar, medir ou manter) é a definição de cada tipo (página)', tecido: 'o tecido é a própria resposta: o atributo escrito de cada resultado (fonte de verdade)' },
  'transporte-animais-circulacao': { animal: 'cada animal tem o seu sistema e a sua circulação (página): é a própria matéria' },
  'transporte-animais-vaso': { funcao: 'a função (sai do coração, chega a ele ou troca com as células) é a definição de cada vaso (página)', vaso: 'cada vaso leva o seu sangue (página): é a própria matéria' },
  'transporte-animais-consequencia': { funcao: 'a função afetada é a que a página dá a cada componente: é a própria resposta' },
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

