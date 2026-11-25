const { test, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const { carregar } = require('./ajuda.js');

let G, D, M;
const perto = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol, `${a} !~ ${b} (±${tol})`);

beforeEach(() => {
  M = carregar('js/aleatorio.js', 'esquemas/bg/calculo-dados-geologia.js', 'esquemas/bg/calculo-geologia.js');
  G = M.geologia;
  D = M.dadosGeologia;
});

// ---------- dados ----------

test('dados: meias-vidas dos cinco pares isótopo-pai/isótopo-filho', () => {
  const m = D.meiasVidas;
  assert.deepEqual(m['C-14'], { pai: '¹⁴C', filho: '¹⁴N', anos: 5730 });
  assert.equal(m['K-40'].anos, 1.25e9);
  assert.equal(m['U-238'].anos, 4.47e9);
  assert.equal(m['U-235'].anos, 7.04e8);
  assert.equal(m['Rb-87'].anos, 4.9e10);
  for (const k of Object.keys(m)) assert.ok(m[k].pai && m[k].filho, k);
});

test('fontes: cada bloco de dadosGeologia tem a sua entrada em fontes, com a data de consulta', () => {
  for (const bloco of Object.keys(D)) {
    if (bloco === 'fontes') continue;
    assert.equal(typeof D.fontes[bloco], 'string', bloco);
    assert.ok(D.fontes[bloco].trim().length > 20, bloco);
    assert.match(D.fontes[bloco], /consultad[ao]s? em 2026-11-25/i, bloco);
  }
  assert.match(D.fontes.dromocronica, /modelo/i);
});

test('escalaTempo: ordenada e contínua em cada nível (o fimMa de um é o inicioMa do seguinte)', () => {
  const e = D.escalaTempo;
  const rank = { eon: 0, era: 1, periodo: 2 };
  for (let i = 1; i < e.length; i++) {
    const a = e[i - 1], b = e[i];
    assert.ok(a.inicioMa > b.inicioMa || (a.inicioMa === b.inicioMa && rank[a.nivel] < rank[b.nivel]), `${a.nome} antes de ${b.nome}`);
  }
  for (const nivel of ['eon', 'era', 'periodo']) {
    const l = e.filter((x) => x.nivel === nivel);
    assert.ok(l.length >= 3, nivel);
    for (const x of l) {
      assert.ok(x.inicioMa > x.fimMa, x.nome);
      assert.ok(Array.isArray(x.eventos), x.nome);
    }
    for (let i = 1; i < l.length; i++) assert.equal(l[i - 1].fimMa, l[i].inicioMa, `${l[i - 1].nome} → ${l[i].nome}`);
    assert.equal(l[l.length - 1].fimMa, 0, nivel);
  }
  const p = (n) => e.find((x) => x.nome === n);
  assert.equal(p('Cretácico').fimMa, 66);
  assert.equal(p('Fanerozoico').inicioMa, 538.8);
  assert.ok(p('Cretácico').eventos.some((t) => /66 Ma/.test(t)));
});

test('dados: nomograma, descontinuidades, sombra, lavas e expansão', () => {
  assert.equal(D.nomograma.formula, 'ML = log10(A) + 3 log10(8 Δt) − 2,92');
  assert.equal(D.nomograma.dtMax_s, 75);
  assert.deepEqual(D.descontinuidades, { moho: { oceano: [5, 10], continente: [30, 70] }, gutenberg: 2900, lehmann: 5150 });
  assert.deepEqual(D.sombra, { P: [103, 142], S: 103 });
  assert.deepEqual(D.lavas.acida.sio2, [63, 77]);
  assert.deepEqual(D.lavas.intermedia.sio2, [52, 63]);
  assert.deepEqual(D.lavas.basica.sio2, [45, 52]);
  assert.deepEqual(D.lavas.acida.tempC, [700, 900]);
  assert.deepEqual(D.lavas.basica.tempC, [1000, 1200]);
  assert.deepEqual(D.expansao.cmPorAno, [2, 15]);
});

test('dromocrónica: de 0 a 10 000 km, tempos crescentes e S–P crescente', () => {
  const t = D.dromocronica;
  assert.ok(t.length >= 10 && t.length <= 25);
  assert.equal(t[0].distanciaKm, 0);
  assert.equal(t[t.length - 1].distanciaKm, 10000);
  for (let i = 1; i < t.length; i++) {
    assert.ok(t[i].distanciaKm > t[i - 1].distanciaKm);
    assert.ok(t[i].tP_min > t[i - 1].tP_min && t[i].tS_min > t[i - 1].tS_min);
    assert.ok(t[i].tS_min - t[i].tP_min > t[i - 1].tS_min - t[i - 1].tP_min);
  }
});

// ---------- datação ----------

test('datação: fracaoPai, razaoFilhoPai e idadeRadiometrica', () => {
  assert.equal(G.fracaoPai(3), 0.125);
  assert.equal(G.razaoFilhoPai(3), 7);
  assert.equal(G.idadeRadiometrica('C-14', 2), 11460);
  assert.equal(G.idadeRadiometrica('K-40', 1), 1.25e9);
  assert.throws(() => G.idadeRadiometrica('X-1', 1));
});

// ---------- sismos ----------

test('dromocrónica: distanciaDeSP(spDeDistancia(d)) ≈ d, monótona, null fora da gama', () => {
  for (const d of [500, 2000, 5000, 9000]) {
    const sp = G.spDeDistancia(d);
    perto(G.distanciaDeSP(sp), d, d * 0.01);
  }
  let antes = -Infinity;
  for (let sp = 0; sp <= 10.5; sp += 0.25) {
    const d = G.distanciaDeSP(sp);
    assert.ok(d !== null && d > antes, `sp = ${sp}`);
    antes = d;
  }
  assert.equal(G.distanciaDeSP(-1), null);
  assert.equal(G.distanciaDeSP(999), null);
  assert.equal(G.spDeDistancia(-1), null);
  assert.equal(G.spDeDistancia(20000), null);
});

test('magnitude e razões', () => {
  perto(G.magnitudeNomograma(10, 20), 1 + 3 * Math.log10(160) - 2.92, 1e-9);
  assert.equal(G.razaoAmplitude(2), 100);
  perto(G.razaoEnergia(1), 31.62, 0.01);
});

test('expansão: taxaExpansao(100, 2) ≈ 5 cm/ano', () => {
  perto(G.taxaExpansao(100, 2), 5, 1e-9);
});

test('zonas de sombra e descontinuidades', () => {
  assert.deepEqual(G.recebeOndas(60), { P: true, S: true });
  assert.deepEqual(G.recebeOndas(120), { P: false, S: false });
  assert.deepEqual(G.recebeOndas(160), { P: true, S: false });
  assert.equal(G.descontinuidadeDe(2900), 'gutenberg');
  assert.equal(G.descontinuidadeDe(5150), 'lehmann');
  assert.equal(G.descontinuidadeDe(35), 'moho');
  assert.equal(G.descontinuidadeDe(1500), null);
});

// ---------- cortes geológicos ----------

// Relações de idade lidas só dos campos do corte (independente de ordemCorte): pares [mais antigo, mais recente].
function relacoes(corte) {
  const r = [];
  const camadas = corte.elementos.filter((e) => e.tipo === 'camada').sort((a, b) => a.nivel - b.nivel);
  for (let i = 1; i < camadas.length; i++) r.push([camadas[i - 1].id, camadas[i].id]); // sobreposição
  for (const e of corte.elementos) {
    for (const c of e.corta || []) r.push([c, e.id]); // interseção
    for (const c of e.atravessa || []) r.push([c, e.id]); // interseção
    if (e.coberta) r.push([e.id, e.coberta]); // o que não é cortado é mais recente
    for (const c of e.inclusoes || []) r.push([c, e.id]); // inclusão
    if (e.tipo === 'discordancia') { r.push([e.entre[0], e.id]); r.push([e.id, e.entre[1]]); }
  }
  return r;
}

// Força bruta: conta as permutações que respeitam todas as relações (para à segunda).
function contarOrdens(ids, rel) {
  let n = 0;
  const usado = new Set();
  const antes = new Map(ids.map((id) => [id, rel.filter((p) => p[1] === id).map((p) => p[0])]));
  (function rec(k) {
    if (n >= 2) return;
    if (k === ids.length) { n++; return; }
    for (const id of ids) {
      if (usado.has(id) || !antes.get(id).every((a) => usado.has(a))) continue;
      usado.add(id); rec(k + 1); usado.delete(id);
    }
  })(0);
  return n;
}

test('gerarCorte: em 2000 sementes, ≤ 7 elementos e ordem única (força bruta), igual a ordemCorte', () => {
  const tipos = new Set();
  for (let s = 1; s <= 2000; s++) {
    const corte = G.gerarCorte(M.aleatorio.criar(s));
    const els = corte.elementos;
    assert.ok(els.length <= 7, `semente ${s}`);
    const nc = els.filter((e) => e.tipo === 'camada').length;
    assert.ok(nc >= 3 && nc <= 5, `semente ${s}`);
    const ids = els.map((e) => e.id);
    assert.equal(new Set(ids).size, ids.length);
    els.forEach((e) => tipos.add(e.tipo));
    const rel = relacoes(corte);
    for (const [a, b] of rel) assert.ok(ids.includes(a) && ids.includes(b), `semente ${s}: ${a}, ${b}`);
    assert.equal(contarOrdens(ids, rel), 1, `semente ${s}: ordem não é única`);
    const o = G.ordemCorte(corte);
    assert.deepEqual(o.ordem, corte.ordem, `semente ${s}`);
    const pos = new Map(o.ordem.map((id, i) => [id, i]));
    for (const [a, b] of rel) assert.ok(pos.get(a) < pos.get(b), `semente ${s}: ${a} antes de ${b}`);
    assert.equal(o.principios.length, ids.length);
    for (const p of o.principios) assert.ok(['sobreposicao', 'intersecao', 'inclusao'].includes(p.principio), p.principio);
  }
  for (const t of ['camada', 'falha', 'intrusao', 'discordancia']) assert.ok(tipos.has(t), t);
});

test('gerarCorte: a mesma semente dá o mesmo corte', () => {
  assert.deepEqual(G.gerarCorte(M.aleatorio.criar(42)), G.gerarCorte(M.aleatorio.criar(42)));
});
