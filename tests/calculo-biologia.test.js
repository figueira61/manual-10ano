const { test, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const { carregar } = require('./ajuda.js');

let B, D, M;
const perto = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol, `${a} !~ ${b} (±${tol})`);

beforeEach(() => {
  M = carregar('js/aleatorio.js', 'esquemas/bg/calculo-dados-biologia.js', 'esquemas/bg/calculo-biologia.js');
  B = M.biologia;
  D = M.dadosBiologia;
});

// ---------- dados ----------

test('dados: dimensões, microscópio, enzimas, balanço e eficiência trófica', () => {
  assert.deepEqual(D.dimensoes.bacteria, [1, 10]);
  assert.deepEqual(D.dimensoes.celulaVegetal, [10, 100]);
  assert.equal(D.dimensoesNm.ribossoma, 25);
  assert.deepEqual(D.dimensoesNm.membrana, [7, 10]);
  assert.equal(D.dimensoes.ribossoma, undefined);
  assert.equal(D.microscopio.ocular, 10);
  assert.deepEqual(D.microscopio.objetivas, [4, 10, 40, 100]);
  for (const o of D.microscopio.objetivas) assert.ok(D.microscopio.campoMm[o] > 0, 'campo ' + o);
  assert.equal(D.enzimas.pepsina.pHOtimo, 2);
  assert.equal(D.enzimas.amilase.pHOtimo, 6.8);
  assert.equal(D.enzimas.tripsina.pHOtimo, 8);
  assert.deepEqual(D.fotossintese.porGlicose, { co2: 6, h2o: 12, o2: 6, h2oProduzida: 6, atp: 18, nadph: 12 });
  assert.deepEqual(D.osmose.isotonica, [0.2, 0.35]);
  assert.equal(D.eficienciaTrofica, 0.1);
});

test('dados: espetros alinhados de 400 a 700 nm, valores entre 0 e 1, com os picos da spec', () => {
  const e = D.espetros;
  assert.equal(e.nm[0], 400);
  assert.equal(e.nm[e.nm.length - 1], 700);
  for (const k of ['clorofilaA', 'clorofilaB', 'carotenoides', 'acao']) {
    assert.equal(e[k].length, e.nm.length, k);
    for (const v of e[k]) assert.ok(v >= 0 && v <= 1, k);
  }
  const pico = (k, de, ate) => {
    let m = -1, nm = 0;
    e.nm.forEach((x, i) => { if (x >= de && x <= ate && e[k][i] > m) { m = e[k][i]; nm = x; } });
    return nm;
  };
  assert.ok(Math.abs(pico('clorofilaA', 600, 700) - 662) <= 10);
  assert.ok(Math.abs(pico('clorofilaA', 400, 500) - 430) <= 10);
  assert.ok(Math.abs(pico('clorofilaB', 600, 700) - 642) <= 10);
  assert.ok(Math.abs(pico('clorofilaB', 400, 500) - 453) <= 10);
  assert.ok(pico('carotenoides', 400, 700) <= 500);
});

test('listaVermelha: sete categorias por descrição e espécies com escala e fonte', () => {
  const L = D.listaVermelha;
  assert.deepEqual(L.categorias.map((c) => c.sigla), ['EX', 'EW', 'CR', 'EN', 'VU', 'NT', 'LC']);
  for (const c of L.categorias) assert.ok(c.nome && c.descricao, c.sigla);
  assert.ok(L.especies.length >= 8);
  const siglas = L.categorias.map((c) => c.sigla);
  for (const s of L.especies) {
    assert.ok(['portugal', 'global'].includes(s.escala), s.nome);
    assert.ok(typeof s.fonte === 'string' && s.fonte.length > 10, s.nome);
    assert.ok(siglas.includes(s.categoria), s.nome);
  }
  for (const s of L.especies) {
    assert.ok(s.ambito, s.nome);
    if (s.escala === 'global') assert.ok(Number.isInteger(s.ano) && s.ano >= 2000, 'ano ' + s.nome);
  }
  assert.ok(L.especies.some((s) => s.escala === 'portugal'));
  assert.ok(L.especies.some((s) => s.escala === 'global'));
});

test('fontes: cada bloco de dadosBiologia tem entrada em fontes (e nenhuma diz «consultado», porque a confirmação ainda não foi feita)', () => {
  for (const bloco of Object.keys(D)) {
    if (bloco === 'fontes') continue;
    assert.equal(typeof D.fontes[bloco], 'string', bloco);
    assert.ok(D.fontes[bloco].trim().length > 20, bloco);
    assert.doesNotMatch(D.fontes[bloco], /consultad[ao]s?/i, bloco);
  }
  for (const b of ['dimensoes', 'dimensoesNm', 'microscopio', 'enzimas', 'espetros', 'osmose', 'eficienciaTrofica']) assert.match(D.fontes[b], /^modelo baseado em /i, b);
  assert.equal(D.fontes.teia, 'Regimes alimentares simplificados a partir de conhecimento geral; a confirmar em FishBase, no Livro Vermelho dos Mamíferos de Portugal e no Atlas das Aves Nidificantes.');
  assert.match(D.fontes.listaVermelha, /Verificado em 2026-12-03/);
});

test('espetros: bandas largas, violeta alto e piso verde na ação', () => {
  assert.ok(B.absorcao('clorofilaA', 400) > 0.4);
  assert.ok(B.absorcao('carotenoides', 400) > 0.25);
  assert.ok(B.absorcao('acao', 550) > 0.15);
  assert.ok(B.absorcao('acao', 400) > B.absorcao('acao', 550));
  assert.equal(D.espetros.carotenoides[D.espetros.nm.indexOf(700)], 0);
  const e = D.espetros;
  let m = -1, nmMax = 0;
  e.nm.forEach((x, i) => { if (x >= 400 && x <= 500 && e.clorofilaA[i] > m) { m = e.clorofilaA[i]; nmMax = x; } });
  assert.equal(nmMax, 430);
  assert.ok(B.absorcao('acao', 700) < B.absorcao('acao', 680));
  let mn = 9, nmMin = 0;
  e.nm.forEach((x, i) => { if (x >= 480 && x <= 680 && e.acao[i] < mn) { mn = e.acao[i]; nmMin = x; } });
  assert.ok(nmMin >= 520 && nmMin <= 580, 'mínimo da ação em ' + nmMin);
  for (const x of [620, 650, 670]) assert.ok(B.absorcao('acao', x) > B.absorcao('acao', 550), 'acao ' + x);
});

// ---------- microscópio ----------

test('microscópio: ampliação total e dimensão real', () => {
  assert.equal(B.ampliacaoTotal(10, 40), 400);
  assert.equal(B.dimensaoRealUm(4, 400), 10);
  assert.throws(() => B.dimensaoRealUm(4, 0));
  assert.throws(() => B.dimensaoRealUm(0, 400));
  assert.throws(() => B.dimensaoRealUm(-1, 400));
});

// ---------- enzimas ----------

test('enzimas: estado e atividade', () => {
  assert.equal(B.estadoEnzima('pepsina', { t: 37, pH: 2 }), 'ativa');
  assert.equal(B.estadoEnzima('amilase', { t: 70, pH: 6.8 }), 'desnaturada');
  assert.equal(B.estadoEnzima('amilase', { t: 4, pH: 6.8 }), 'inativa');
  assert.equal(B.estadoEnzima('tripsina', { t: 37, pH: 2 }), 'desnaturada');
  assert.equal(B.atividadeEnzima('pepsina', { t: 37, pH: 2 }), 1);
  assert.equal(B.atividadeEnzima('amilase', { t: 70, pH: 6.8 }), 0);
  assert.equal(B.atividadeEnzima('amilase', { t: 4, pH: 6.8 }), 0);
  const maxima = B.atividadeEnzima('amilase', { t: 37, pH: 6.8 });
  for (const t of [15, 25, 30, 45]) for (const pH of [5, 6, 7.5]) {
    const a = B.atividadeEnzima('amilase', { t, pH });
    assert.ok(a >= 0 && a < maxima, `${t} ${pH}`);
  }
  assert.throws(() => B.estadoEnzima('xpto', { t: 37, pH: 7 }));
});

test('enzimas: atividade > 0 se e só se o estado é «ativa» (fronteiras incluídas)', () => {
  for (const chave of ['amilase', 'pepsina', 'tripsina']) {
    const o = D.enzimas[chave].pHOtimo;
    for (const t of [0, 5, 9.99, 10, 10.01, 20, 37, 49.99, 50, 50.01, 70]) {
      for (const d of [-4, -3.01, -3, -2.99, -1, 0, 1, 2.99, 3, 3.01, 4]) {
        const a = B.atividadeEnzima(chave, { t, pH: o + d });
        const e = B.estadoEnzima(chave, { t, pH: o + d });
        assert.equal(a > 0, e === 'ativa', `${chave} t=${t} dpH=${d}: ${e} ${a}`);
      }
    }
  }
  assert.equal(B.estadoEnzima('amilase', { t: 10, pH: 6.8 }), 'inativa');
  assert.equal(B.estadoEnzima('amilase', { t: 50, pH: 6.8 }), 'desnaturada');
});

// ---------- osmose ----------

test('osmose: meio, estado da célula e sentido da água', () => {
  assert.equal(B.meioRelativo(0.3, 0.5), 'hipertonico');
  assert.equal(B.meioRelativo(0.5, 0.3), 'hipotonico');
  assert.equal(B.meioRelativo(0.3, 0.3), 'isotonico');
  assert.equal(B.estadoCelula('vegetal', 'hipertonico'), 'plasmolisada');
  assert.equal(B.estadoCelula('vegetal', 'hipotonico'), 'túrgida');
  assert.equal(B.estadoCelula('vegetal', 'isotonico'), 'flácida');
  assert.equal(B.estadoCelula('animal', 'hipotonico'), 'lise');
  assert.equal(B.estadoCelula('animal', 'isotonico'), 'normal');
  assert.equal(B.estadoCelula('animal', 'hipertonico'), 'enrugada (crenada)');
  assert.equal(B.sentidoAgua('hipotonico'), 'entra');
  assert.equal(B.sentidoAgua('hipertonico'), 'sai');
  assert.equal(B.sentidoAgua('isotonico'), 'equilibrio');
  assert.throws(() => B.estadoCelula('animal', 'xpto'));
});

test('osmose: pontoIsotonico valida a entrada', () => {
  assert.throws(() => B.pontoIsotonico(null));
  assert.throws(() => B.pontoIsotonico([{ c: 0.1, dm: 4 }]));
  assert.throws(() => B.pontoIsotonico([{ c: 0.1, dm: 4 }, { c: 'x', dm: 1 }]));
});

test('osmose: variação de massa e ponto isotónico', () => {
  perto(B.variacaoMassa(0.1, 0.3, 20), 4);
  perto(B.variacaoMassa(0.5, 0.3, 20), -4);
  perto(B.pontoIsotonico([{ c: 0.1, dm: 4 }, { c: 0.3, dm: -2 }]), 0.2333333333, 1e-6);
  assert.equal(B.pontoIsotonico([{ c: 0.1, dm: 4 }, { c: 0.3, dm: 1 }]), null);
  perto(B.pontoIsotonico([{ c: 0.3, dm: -2 }, { c: 0.1, dm: 4 }, { c: 0.2, dm: 1 }]), 0.2333333333, 1e-6);
});

// ---------- fotossíntese ----------

test('fotossíntese: balanço e absorção', () => {
  assert.deepEqual(B.balancoFotossintese(2), { co2: 12, h2o: 24, o2: 12, atp: 36, nadph: 24 });
  assert.deepEqual(B.balancoFotossintese(1), { co2: 6, h2o: 12, o2: 6, atp: 18, nadph: 12 });
  assert.ok(B.absorcao('clorofilaA', 662) > B.absorcao('clorofilaA', 550));
  assert.ok(B.absorcao('clorofilaB', 453) > B.absorcao('clorofilaB', 550));
  perto(B.absorcao('clorofilaA', 400), D.espetros.clorofilaA[0]);
  assert.equal(B.absorcao('clorofilaA', 900), null);
  assert.throws(() => B.absorcao('xpto', 500));
});

// ---------- cadeias e teias ----------

test('energia: regra dos 10 %', () => {
  assert.equal(B.energiaNivel(10000, 3), 100);
  assert.equal(B.energiaNivel(10000, 1), 10000);
  assert.equal(B.energiaNivel(10000, 2), 1000);
});

const ordensDe = (t) => Object.fromEntries(t.seres.map((s) => [s.id, B.papelNaTeia(t, s.id)]));

test('gerarTeia: 2000 sementes, sem ciclos, com produtor e consumidor de ordem ≥ 2, cada consumidor com presa', () => {
  for (let s = 1; s <= 2000; s++) {
    const t = B.gerarTeia(M.aleatorio.criar(s));
    assert.ok(t.seres.length >= 6 && t.seres.length <= 9, 'n ' + s);
    const ids = new Set(t.seres.map((x) => x.id));
    assert.equal(ids.size, t.seres.length);
    for (const x of t.seres) assert.ok(['produtor', 'consumidor', 'decompositor'].includes(x.tipo));
    for (const [p, q] of t.ligacoes) { assert.ok(ids.has(p) && ids.has(q)); assert.notEqual(p, q); }
    // ciclos: remoção sucessiva de nós sem presas
    const pres = new Map(t.seres.map((x) => [x.id, t.ligacoes.filter((l) => l[1] === x.id).map((l) => l[0])]));
    const resto = new Set(ids);
    let mudou = true;
    while (mudou) {
      mudou = false;
      for (const id of [...resto]) if (pres.get(id).every((p) => !resto.has(p))) { resto.delete(id); mudou = true; }
    }
    assert.equal(resto.size, 0, 'ciclo ' + s);
    assert.ok(t.seres.some((x) => x.tipo === 'produtor'), 'produtor ' + s);
    for (const x of t.seres) {
      if (x.tipo === 'consumidor') assert.ok(pres.get(x.id).length >= 1, 'presa ' + s);
      if (x.tipo !== 'consumidor') assert.equal(pres.get(x.id).length, 0, 'só consumidores comem ' + s);
    }
    const o = ordensDe(t);
    assert.ok(t.seres.some((x) => x.tipo === 'consumidor' && Math.max(...o[x.id].ordens) >= 2), 'ordem2 ' + s);
  }
});

test('gerarTeia: determinística por semente e com variedade (terrestre e aquática)', () => {
  const a = B.gerarTeia(M.aleatorio.criar(7));
  const b = B.gerarTeia(M.aleatorio.criar(7));
  assert.deepEqual(a, b);
  const nomes = new Set();
  for (let s = 1; s <= 200; s++) B.gerarTeia(M.aleatorio.criar(s)).seres.forEach((x) => nomes.add(x.nome));
  assert.ok(nomes.size >= 16);
  assert.throws(() => B.gerarTeia());
});

const fixa = {
  seres: [
    { id: 'a', nome: 'A', tipo: 'produtor' },
    { id: 'f', nome: 'F', tipo: 'produtor' },
    { id: 'b', nome: 'B', tipo: 'consumidor' },
    { id: 'c', nome: 'C', tipo: 'consumidor' },
    { id: 'd', nome: 'D', tipo: 'consumidor' },
    { id: 'x', nome: 'X', tipo: 'decompositor' },
  ],
  ligacoes: [['a', 'b'], ['a', 'c'], ['b', 'c'], ['c', 'd']],
};

test('papelNaTeia: ordens de consumo (um ser pode ter várias)', () => {
  assert.deepEqual(B.papelNaTeia(fixa, 'a'), { papel: 'produtor', ordens: [] });
  assert.deepEqual(B.papelNaTeia(fixa, 'b'), { papel: 'consumidor', ordens: [1] });
  assert.deepEqual(B.papelNaTeia(fixa, 'c'), { papel: 'consumidor', ordens: [1, 2] });
  assert.deepEqual(B.papelNaTeia(fixa, 'd'), { papel: 'consumidor', ordens: [2, 3] });
  assert.deepEqual(B.papelNaTeia(fixa, 'x'), { papel: 'decompositor', ordens: [] });
  assert.throws(() => B.papelNaTeia(fixa, 'zz'));
});

test('efeitoRemocao: os quatro resultados, incluindo incerto', () => {
  const r = B.efeitoRemocao(fixa, 'c');
  assert.deepEqual(r, { a: 'incerto', f: 'igual', b: 'aumenta', d: 'diminui', x: 'incerto' });
  assert.equal(r.c, undefined);
  const r2 = B.efeitoRemocao(fixa, 'd');
  assert.deepEqual(r2, { a: 'diminui', f: 'igual', b: 'diminui', c: 'aumenta', x: 'incerto' });
  const r3 = B.efeitoRemocao(fixa, 'b');
  // d liga-se a b só indiretamente (b → c → d): efeito difícil de prever, logo «incerto», e os decompositores também
  assert.deepEqual(r3, { a: 'aumenta', f: 'igual', c: 'diminui', d: 'incerto', x: 'incerto' });
});

test('efeitoRemocao: «igual» só sem nenhuma ligação alimentar ao ser retirado (concorrentes e cadeias longas são «incerto»)', () => {
  // erva → gafanhoto → rato → águia; rato → raposa (raposa e águia são concorrentes); alga isolada
  const t = {
    seres: ['erva', 'gafanhoto', 'rato', 'aguia', 'raposa', 'alga'].map((id) => ({ id, nome: id, tipo: id === 'erva' || id === 'alga' ? 'produtor' : 'consumidor' })),
    ligacoes: [['erva', 'gafanhoto'], ['gafanhoto', 'rato'], ['rato', 'aguia'], ['rato', 'raposa']],
  };
  assert.equal(B.efeitoRemocao(t, 'aguia').raposa, 'incerto');
  assert.equal(B.efeitoRemocao(t, 'erva').rato, 'incerto');
  assert.equal(B.efeitoRemocao(t, 'erva').alga, 'igual');
  assert.equal(B.efeitoRemocao(t, 'aguia').alga, 'igual');
});

test('efeitoRemocao: retirar um decompositor deixa todos os outros seres «incerto» (reciclam a matéria dos produtores)', () => {
  const r = B.efeitoRemocao(fixa, 'x');
  assert.deepEqual(r, { a: 'incerto', f: 'incerto', b: 'incerto', c: 'incerto', d: 'incerto' });
  for (let sem = 1; sem <= 300; sem++) {
    const t = B.gerarTeia(M.aleatorio.criar(sem));
    for (const d of t.seres.filter((x) => x.tipo === 'decompositor')) assert.ok(Object.values(B.efeitoRemocao(t, d.id)).every((e) => e === 'incerto'), sem);
  }
});

test('efeitoRemocao: nas teias geradas, «igual» nunca tem caminho (em nenhum sentido) até ao ser retirado', () => {
  for (let sem = 1; sem <= 3000; sem++) {
    const t = B.gerarTeia(M.aleatorio.criar(sem));
    const vizinhos = (x) => t.ligacoes.flatMap((l) => (l[0] === x ? [l[1]] : l[1] === x ? [l[0]] : []));
    for (const r of t.seres) {
      const ef = B.efeitoRemocao(t, r.id);
      const vistos = new Set([r.id]);
      const fila = [r.id];
      while (fila.length) for (const y of vizinhos(fila.pop())) if (!vistos.has(y)) { vistos.add(y); fila.push(y); }
      for (const a of t.seres) if (a.id !== r.id && ef[a.id] === 'igual') assert.ok(!vistos.has(a.id), sem + ': ' + r.id + ' → ' + a.id);
    }
  }
});

// ---------- modelo de osmose e de fatores limitantes ----------

test('modeloOsmose: a concentração interior é o ponto médio do intervalo isotónico e o ponto isotónico recupera-a', () => {
  const m = B.modeloOsmose();
  perto(m.cIso, (D.osmose.isotonica[0] + D.osmose.isotonica[1]) / 2);
  assert.ok(m.cIso >= D.osmose.isotonica[0] && m.cIso <= D.osmose.isotonica[1]);
  assert.equal(B.meioRelativo(m.cIso, m.exemplos.hipotonico), 'hipotonico');
  assert.equal(B.meioRelativo(m.cIso, m.exemplos.hipertonico), 'hipertonico');
  const pares = [0, m.cMax / 2, m.cMax].map((c) => ({ c, dm: B.variacaoMassa(c, m.cIso, m.k) }));
  perto(B.pontoIsotonico(pares), m.cIso, 1e-9);
});

test('taxaFotossintese: modelo de Blackman (mínimo dos limites) e fator limitante', () => {
  const F = D.fatoresFotossintese;
  const base = { co2: F.co2.baixo, temperatura: F.tOtima };
  assert.equal(B.fatorLimitante({ luz: 5, ...base }), 'luz');
  assert.equal(B.fatorLimitante({ luz: F.luzMax, ...base }), 'co2');
  assert.equal(B.fatorLimitante({ luz: F.luzMax, co2: F.co2.saturante, temperatura: F.temperaturas.baixa }), 'temperatura');
  perto(B.taxaFotossintese({ luz: 10, ...base }), F.alfa * 10);
  perto(B.taxaFotossintese({ luz: F.luzMax, ...base }), F.kCo2 * F.co2.baixo);
  // mais luz nunca baixa a taxa; mais CO₂ nunca a baixa
  for (let l = 0; l < F.luzMax; l += 5) assert.ok(B.taxaFotossintese({ luz: l + 5, ...base }) >= B.taxaFotossintese({ luz: l, ...base }));
  assert.ok(B.taxaFotossintese({ luz: F.luzMax, co2: F.co2.alto, temperatura: F.tOtima }) > B.taxaFotossintese({ luz: F.luzMax, ...base }));
  assert.equal(B.taxaFotossintese({ luz: 0, ...base }), 0);
  assert.throws(() => B.taxaFotossintese({ luz: 'x', ...base }));
});

test('absorcaoPorBanda: os pigmentos absorvem mais no azul-violeta e no vermelho e menos no verde', () => {
  for (const p of ['pigmentos', 'clorofilaA']) {
    const q = B.absorcaoPorBanda(p);
    assert.equal(q[0].nome, 'azul-violeta', p);
    assert.equal(q[q.length - 1].nome, 'verde', p);
  }
  const r = B.absorcaoPorBanda('pigmentos');
  assert.deepEqual(r.slice(0, 2).map((b) => b.nome).sort(), ['azul-violeta', 'vermelho']);
  assert.equal(r[r.length - 1].nome, 'verde');
  assert.deepEqual(r.map((b) => b.nome).sort(), D.bandasCor.map((b) => b.nome).sort());
});

test('listaVermelha: cada espécie tem `verificado` booleano; só as confirmadas em fontes são true; o ano só se mostra se anoVerificado', () => {
  const L = D.listaVermelha;
  for (const s of L.especies) {
    assert.equal(typeof s.verificado, 'boolean', 'verificado em ' + s.nome);
    if (s.escala === 'global') assert.equal(typeof s.anoVerificado, 'boolean', 'anoVerificado em ' + s.nome);
    if (s.verificado === false && s.anoVerificado !== undefined) assert.equal(s.anoVerificado, false, s.nome);
  }
  const verdadeiras = L.especies.filter((s) => s.verificado).map((s) => s.nome).sort();
  assert.deepEqual(verdadeiras, ['baleia-azul', 'condor-da-Califórnia', 'dodó', 'foca-monge-do-mediterrâneo', 'jaguar', 'lobo-ibérico', 'martim-pescador-de-Guam', 'panda-gigante']);
  for (const n of ['martim-pescador-de-Guam', 'baleia-azul']) assert.equal(L.especies.find((s) => s.nome === n).anoVerificado, false, n);
});

// ---------- Domínios 5–6: respiração, circulação, sangue, leveduras, estomas, seiva ----------

test('Dom. 5–6 dados: balanço da respiração, circulação e sangue', () => {
  const r = D.respiracao.porGlicose;
  assert.equal(r.glicolise.atp, 2);
  assert.equal(r.glicolise.nadh, 2);
  assert.equal(r.krebs.atp, 2);
  assert.equal(r.cadeia.atp, 32);
  assert.equal(r.glicolise.atp + r.krebs.atp + r.cadeia.atp, r.aerobia);
  assert.equal(r.aerobia, 36);
  assert.equal(r.fermentacao, 2);
  assert.equal(D.respiracao.locais.glicolise, 'hialoplasma');
  assert.equal(D.respiracao.processos.aerobia.atp, D.respiracao.porGlicose.aerobia);
  assert.equal(D.respiracao.processos.alcoolica.atp, D.respiracao.porGlicose.fermentacao);
  assert.equal(D.circulacao.inseto.sistema, 'aberto');
  assert.equal(D.circulacao.minhoca.sistema, 'fechado');
  assert.deepEqual(D.sangue.eritrocitos, { mulher: [4.0, 5.0], homem: [4.5, 5.5] });
  assert.equal(D.sangue.plasmaPct, 55);
  assert.equal(D.sangue.plasmaAguaPct, 90);
  assert.deepEqual(D.leveduras.tOtima, [30, 35]);
  assert.equal(D.leveduras.tDesnatura, 50);
});

test('fontes: cada bloco novo tem fonte, sem «consultad», e os modelos dizem «Modelo baseado em»', () => {
  for (const k of ['respiracao', 'circulacao', 'sangue', 'leveduras', 'floema']) {
    assert.equal(typeof D.fontes[k], 'string', k);
    assert.ok(D.fontes[k].length > 20, k);
  }
  for (const [k, t] of Object.entries(D.fontes)) assert.ok(!/consultad/i.test(t), 'consultad em ' + k);
  for (const k of ['leveduras', 'floema']) assert.match(D.fontes[k], /^Modelo baseado em/, k);
  for (const k of ['respiracao', 'circulacao', 'sangue']) assert.match(D.fontes[k], /a confirmar em/, k);
});

test('balancoRespiracao: por glicose e escalado por n; chaves que não se aplicam valem 0', () => {
  const a = B.balancoRespiracao('aerobia', 2);
  assert.equal(a.atp, 72);
  assert.deepEqual(a, { atp: 72, co2: 12, o2: 12, h2o: 12, etanol: 0, acidoLatico: 0 });
  assert.deepEqual(B.balancoRespiracao('alcoolica', 3), { atp: 6, co2: 6, o2: 0, h2o: 0, etanol: 6, acidoLatico: 0 });
  assert.deepEqual(B.balancoRespiracao('latica', 1), { atp: 2, co2: 0, o2: 0, h2o: 0, etanol: 0, acidoLatico: 2 });
  assert.throws(() => B.balancoRespiracao('xpto', 1));
  assert.throws(() => B.balancoRespiracao('aerobia', 0));
});

test('etapasRespiracao: aeróbia soma 36 ATP; O₂ só na cadeia; Krebs tem ATP nas saídas', () => {
  const e = B.etapasRespiracao('aerobia', {});
  assert.deepEqual(e.map((x) => x.etapa), ['glicolise', 'acetilCoA', 'krebs', 'cadeia']);
  assert.equal(e.reduce((s, x) => s + x.atp, 0), D.respiracao.porGlicose.aerobia);
  const comO2 = e.filter((x) => x.entradas.includes('O₂')).map((x) => x.etapa);
  assert.deepEqual(comO2, ['cadeia']);
  const krebs = e.find((x) => x.etapa === 'krebs');
  assert.equal(krebs.atp, 2);
  assert.ok(krebs.saidas.includes('ATP'));
  assert.deepEqual(e.map((x) => x.local), ['hialoplasma', 'matriz', 'matriz', 'cristas']);
  assert.ok(!e.some((x) => x.saidas.concat(x.entradas).includes('O₂') && x.etapa !== 'cadeia'));
});

test('etapasRespiracao: procariótica usa citoplasma e membrana; fermentação regenera NAD⁺', () => {
  const p = B.etapasRespiracao('aerobia', { procariotica: true });
  assert.deepEqual(p.map((x) => x.local), ['citoplasma', 'citoplasma', 'citoplasma', 'membrana']);
  for (const proc of ['alcoolica', 'latica']) {
    const f = B.etapasRespiracao(proc, {});
    assert.deepEqual(f.map((x) => x.etapa), ['glicolise', 'reducaoPiruvato']);
    assert.equal(f.reduce((s, x) => s + x.atp, 0), D.respiracao.porGlicose.fermentacao);
    assert.ok(f[1].saidas.includes('NAD⁺'));
    assert.ok(!f.some((x) => x.entradas.includes('O₂')));
  }
  assert.deepEqual(B.etapasRespiracao('alcoolica', { procariotica: true }).map((x) => x.local), ['citoplasma', 'citoplasma']);
  assert.throws(() => B.etapasRespiracao('xpto', {}));
});

test('semO2: só a glicólise (e a redução do ácido pirúvico) continua; Krebs, acetil-CoA e cadeia param', () => {
  assert.equal(B.semO2('glicolise'), 'continua');
  assert.equal(B.semO2('reducaoPiruvato'), 'continua');
  for (const x of ['acetilCoA', 'krebs', 'cadeia']) assert.equal(B.semO2(x), 'para', x);
  assert.throws(() => B.semO2('xpto'));
  assert.throws(() => B.semO2('toString'));
});

test('tipoCirculacao: anfíbio mistura; inseto e minhoca sem circulação simples/dupla', () => {
  assert.deepEqual(B.tipoCirculacao('anfibio'), { sistema: 'fechado', circulacao: 'dupla incompleta', auriculas: 2, ventriculos: 1, mistura: true });
  for (const a of ['peixe', 'ave', 'mamifero']) assert.equal(B.tipoCirculacao(a).mistura, false, a);
  assert.equal(B.tipoCirculacao('peixe').circulacao, 'simples');
  assert.equal(B.tipoCirculacao('ave').circulacao, 'dupla completa');
  assert.deepEqual(B.tipoCirculacao('inseto'), { sistema: 'aberto', circulacao: null, auriculas: null, ventriculos: null, mistura: false });
  assert.deepEqual(B.tipoCirculacao('minhoca'), { sistema: 'fechado', circulacao: null, auriculas: null, ventriculos: null, mistura: false });
  assert.throws(() => B.tipoCirculacao('dragao'));
});

test('percursoSangue e passagensCoracao', () => {
  assert.equal(B.passagensCoracao('peixe'), 1);
  for (const a of ['anfibio', 'ave', 'mamifero']) assert.equal(B.passagensCoracao(a), 2, a);
  for (const a of ['ave', 'mamifero']) {
    assert.deepEqual(B.percursoSangue(a), ['ventrículo direito', 'artéria pulmonar', 'pulmões', 'veias pulmonares', 'aurícula esquerda', 'ventrículo esquerdo', 'artéria aorta', 'órgãos', 'veias cavas', 'aurícula direita']);
  }
  assert.deepEqual(B.percursoSangue('peixe'), ['ventrículo', 'brânquias', 'órgãos', 'aurícula']);
  assert.deepEqual(B.percursoSangue('anfibio'), ['ventrículo', 'pulmões', 'aurícula esquerda', 'ventrículo', 'órgãos e pele', 'aurícula direita']);
  assert.throws(() => B.percursoSangue('inseto'));
  assert.throws(() => B.passagensCoracao('minhoca'));
});

test('tipoSangueVaso: a artéria pulmonar leva sangue venoso e as veias pulmonares arterial', () => {
  assert.equal(B.tipoSangueVaso('arteria-pulmonar'), 'venoso');
  assert.equal(B.tipoSangueVaso('veias-pulmonares'), 'arterial');
  assert.equal(B.tipoSangueVaso('aorta'), 'arterial');
  assert.equal(B.tipoSangueVaso('veias-cavas'), 'venoso');
  assert.throws(() => B.tipoSangueVaso('xpto'));
});

test('foraDoNormal: eritrócitos dependem do sexo; limites inclusivos', () => {
  assert.equal(B.foraDoNormal('eritrocitos', 4.2, 'mulher'), 'normal');
  assert.equal(B.foraDoNormal('eritrocitos', 4.2, 'homem'), 'baixo');
  assert.equal(B.foraDoNormal('eritrocitos', 5.2, 'mulher'), 'alto');
  assert.equal(B.foraDoNormal('eritrocitos', 5.5, 'homem'), 'normal');
  assert.throws(() => B.foraDoNormal('eritrocitos', 4.2));
  assert.throws(() => B.foraDoNormal('eritrocitos', 4.2, 'outro'));
  assert.equal(B.foraDoNormal('leucocitos', 3000), 'baixo');
  assert.equal(B.foraDoNormal('leucocitos', 11000), 'normal');
  assert.equal(B.foraDoNormal('plaquetas', 450000), 'alto');
  assert.throws(() => B.foraDoNormal('xpto', 1));
  assert.throws(() => B.foraDoNormal('eritrocitos', 4, 'toString'));
});

test('co2Leveduras: zero sem glicose ou desnaturadas; cresce com o tempo; ótimo perto de 32 °C', () => {
  assert.equal(B.co2Leveduras({ t: 32, glicose: false, minutos: 30 }), 0);
  assert.equal(B.co2Leveduras({ t: 50, glicose: true, minutos: 30 }), 0);
  assert.equal(B.co2Leveduras({ t: 60, glicose: true, minutos: 30 }), 0);
  const a = B.co2Leveduras({ t: 32, glicose: true, minutos: 30 });
  assert.ok(a > B.co2Leveduras({ t: 15, glicose: true, minutos: 30 }));
  assert.ok(a > B.co2Leveduras({ t: 45, glicose: true, minutos: 30 }));
  assert.ok(B.co2Leveduras({ t: 32, glicose: true, minutos: 60 }) > a);
  assert.ok(B.co2Leveduras({ t: 15, glicose: true, minutos: 30 }) < B.co2Leveduras({ t: 25, glicose: true, minutos: 30 }));
  assert.ok(B.co2Leveduras({ t: 45, glicose: true, minutos: 30 }) < B.co2Leveduras({ t: 40, glicose: true, minutos: 30 }));
  assert.equal(B.co2Leveduras({ t: 32, glicose: true, minutos: 0 }), 0);
  assert.throws(() => B.co2Leveduras({ t: 32, glicose: true, minutos: -1 }));
});

test('estadoEstoma: a falta de água sobrepõe-se à luz; CO₂ alto fecha', () => {
  const sem = B.estadoEstoma({ luz: true, aguaSolo: false, co2Alto: false });
  assert.equal(sem.ostiolo, 'fechado');
  assert.deepEqual(sem, { k: 'sai', agua: 'sai', turgidas: false, ostiolo: 'fechado' });
  assert.deepEqual(B.estadoEstoma({ luz: true, aguaSolo: true, co2Alto: false }), { k: 'entra', agua: 'entra', turgidas: true, ostiolo: 'aberto' });
  assert.equal(B.estadoEstoma({ luz: false, aguaSolo: true, co2Alto: false }).ostiolo, 'fechado');
  assert.equal(B.estadoEstoma({ luz: true, aguaSolo: true, co2Alto: true }).ostiolo, 'fechado');
  assert.equal(B.estadoEstoma({ luz: false, aguaSolo: false, co2Alto: true }).ostiolo, 'fechado');
  assert.throws(() => B.estadoEstoma({ luz: true, aguaSolo: true }));
});

test('subidaSeiva: tensão e velocidade crescem com a transpiração; pressão radicular só com baixa e solo húmido', () => {
  const nivel = (t) => B.subidaSeiva({ transpiracao: t, aguaSolo: true });
  assert.ok(nivel('alta').velocidade > nivel('media').velocidade && nivel('media').velocidade > nivel('baixa').velocidade);
  assert.ok(nivel('alta').tensao > nivel('baixa').tensao);
  for (const t of ['baixa', 'media', 'alta']) {
    const s = nivel(t);
    assert.ok(s.tensao >= 0 && s.tensao <= 3 && s.velocidade >= 0 && s.velocidade <= 3, t);
    assert.equal(s.pressaoRadicularRelevante, t === 'baixa', t);
    const seco = B.subidaSeiva({ transpiracao: t, aguaSolo: false });
    assert.equal(seco.tensao, 3); // sem água no solo a tensão é máxima, mas a velocidade é nula
    assert.equal(seco.velocidade, 0);
    assert.equal(seco.pressaoRadicularRelevante, false);
  }
  assert.throws(() => B.subidaSeiva({ transpiracao: 'xpto', aguaSolo: true }));
});

test('sentidoFloema: casos do catálogo e cenários com alturas explícitas', () => {
  assert.equal(B.sentidoFloema('folha-adulta', 'raiz'), 'desce');
  assert.equal(B.sentidoFloema('folha-adulta', 'tuberculo'), 'desce');
  assert.equal(B.sentidoFloema('folha-adulta', 'gomo-apical'), 'sobe');
  assert.equal(B.sentidoFloema('tuberculo', 'gomo-apical'), 'sobe');
  // o fruto pode estar abaixo ou acima da folha: o sentido segue as alturas do cenário
  assert.equal(B.sentidoFloema({ orgao: 'folha-adulta', altura: 2 }, { orgao: 'fruto', altura: 1 }), 'desce');
  assert.equal(B.sentidoFloema({ orgao: 'folha-adulta', altura: 2 }, { orgao: 'fruto', altura: 3 }), 'sobe');
  assert.throws(() => B.sentidoFloema('folha', 'fruto'));
  assert.throws(() => B.sentidoFloema('folha-adulta', 'fruto'));
  assert.throws(() => B.sentidoFloema('raiz', 'folha-adulta'));
  assert.throws(() => B.sentidoFloema('toString', 'raiz'));
  assert.throws(() => B.sentidoFloema({ orgao: 'folha-adulta', altura: 2 }, { orgao: 'fruto', altura: 2 }));
  assert.throws(() => B.sentidoFloema('folha-adulta', { orgao: 'fruto', altura: 2 }));
});
