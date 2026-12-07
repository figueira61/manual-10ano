const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { carregar } = require('./ajuda.js');
const { criarDocumento } = require('./dom-minimo.js');

// Esquemas do tema Obtenção de matéria: bg-osmose, bg-fotossintese-fases e bg-taxa-fotossintese.
const BASE = ['js/aleatorio.js', 'esquemas/bg/calculo-dados-biologia.js', 'esquemas/bg/calculo-biologia.js', 'js/nucleo.js',
  'esquemas/nucleo/controlos.js', 'esquemas/nucleo/figura.js'];
const IDS = ['bg-osmose', 'bg-fotossintese-fases', 'bg-taxa-fotossintese'];
const ficheiro = (id) => 'esquemas/bg/' + id + '.js';
const fonte = (id) => fs.readFileSync(path.join(__dirname, '..', ficheiro(id)), 'utf8');

function montar(id, opcoes) {
  globalThis.document = criarDocumento();
  // tema escuro ativo (como em css/base.css :root[data-theme="dark"])
  document.documentElement = document.createElement('html');
  document.documentElement.setAttribute('data-theme', 'dark');
  const criados = [];
  const cria = document.createElement;
  const criaNS = document.createElementNS;
  document.createElement = (t) => { const e = cria(t); criados.push(e); return e; };
  document.createElementNS = (n, t) => { const e = criaNS(n, t); criados.push(e); return e; };
  const M = carregar(...BASE, ficheiro(id));
  const el = document.createElement('div');
  const montado = M.esquemas.obter(id).montar(el, opcoes || {});
  const ouvintes = () => criados.reduce((n, e) => n + Object.values(e.ouvintes).reduce((a, l) => a + l.length, 0), 0);
  return { M, el, montado, ouvintes };
}
const ver = (el) => el.textContent;
const tecla = (alvo, key) => alvo.dispatch('keydown', { key, preventDefault() {}, stopPropagation() {} });
function botao(el, txt) { const b = Array.from(el.querySelectorAll('button')).find((x) => x.textContent.includes(txt)); assert.ok(b, txt); b.click(); return b; }
const achar = (el, txt) => Array.from(el.querySelectorAll('button')).find((x) => x.textContent.includes(txt));
const valor = (el, rotulo) => {
  const dt = Array.from(el.querySelectorAll('dt')).find((d) => d.textContent === rotulo);
  assert.ok(dt, rotulo);
  return dt.parentNode.childNodes[dt.parentNode.childNodes.indexOf(dt) + 1].textContent;
};
const todos = (no) => (no.childNodes || []).flatMap((c) => [c].concat(todos(c)));
const comClasse = (el, c) => todos(el).filter((x) => x.classes && x.classes.has(c));
const num = (v, d) => String(Math.round(v * 10 ** (d === undefined ? 2 : d)) / 10 ** (d === undefined ? 2 : d)).replace('.', ',');

function pontos(d) {
  assert.ok(!/[a-y]/.test(d.replace(/[eE][-+]?\d/g, '')), 'só comandos absolutos M L H V Z: ' + d);
  const pts = [];
  let cx = 0, cy = 0;
  (d.match(/[MLHVZ][^MLHVZ]*/g) || []).forEach((seg) => {
    if (seg[0] === 'Z') return;
    const v = seg.slice(1).trim().split(/[\s,]+/).filter(Boolean).map(Number);
    if (seg[0] === 'H') cx = v[0]; else if (seg[0] === 'V') cy = v[0];
    else { for (let k = 0; k + 1 < v.length; k += 2) { cx = v[k]; cy = v[k + 1]; pts.push([cx, cy]); } return; }
    pts.push([cx, cy]);
  });
  pts.forEach(([x, y]) => assert.ok(Number.isFinite(x) && Number.isFinite(y), 'NaN em ' + d));
  return pts;
}
const caixaTexto = (e) => {
  const x = Number(e.getAttribute('x')), y = Number(e.getAttribute('y')), tam = Number(e.getAttribute('font-size')) || 10;
  const w = e.textContent.length * tam * 0.6, a = e.getAttribute('text-anchor');
  const [esq, dir] = a === 'end' ? [x - w, x] : a === 'middle' ? [x - w / 2, x + w / 2] : [x, x + w];
  return [esq, y - tam * 0.9, dir, y + tam * 0.25];
};
function dentroDoViewBox(el, ctx) {
  const svgs = el.querySelectorAll('svg');
  assert.ok(svgs.length > 0, ctx + ': tem svg');
  svgs.forEach((svg) => {
    const [, , W, H] = svg.getAttribute('viewBox').split(' ').map(Number);
    const pt = (x, y, o) => assert.ok(x >= -0.01 && x <= W + 0.01 && y >= -0.01 && y <= H + 0.01, ctx + ' ' + o + ' (' + x + ', ' + y + ')');
    const n = (e, k) => Number(e.getAttribute(k));
    for (const e of todos(svg)) {
      const tag = String(e.tagName || '').toLowerCase();
      if (tag === 'polygon' || tag === 'polyline') assert.fail(ctx + ': use path em vez de ' + tag);
      if (tag === 'line') { pt(n(e, 'x1'), n(e, 'y1'), 'line'); pt(n(e, 'x2'), n(e, 'y2'), 'line'); }
      if (tag === 'rect') { pt(n(e, 'x'), n(e, 'y'), 'rect'); pt(n(e, 'x') + n(e, 'width'), n(e, 'y') + n(e, 'height'), 'rect'); }
      if (tag === 'circle') { const r = n(e, 'r'); pt(n(e, 'cx') - r, n(e, 'cy') - r, 'circle'); pt(n(e, 'cx') + r, n(e, 'cy') + r, 'circle'); }
      if (tag === 'path') pontos(e.getAttribute('d')).forEach(([x, y]) => pt(x, y, 'path'));
      if (tag === 'text') { const [a, b, c, d] = caixaTexto(e); pt(a, b, 'texto «' + e.textContent + '»'); pt(c, d, 'texto «' + e.textContent + '»'); }
    }
  });
}
function semCoresFixas(el, ctx) {
  for (const e of todos(el)) {
    if (typeof e.getAttribute !== 'function') continue;
    for (const k of ['fill', 'stroke', 'stop-color', 'color']) {
      const v = e.getAttribute(k);
      if (v === null) continue;
      assert.ok(/^(none|currentColor|var\(--[a-z0-9-]+\))$/.test(v), ctx + ': ' + k + '=' + v);
      assert.ok(!/--certo|--errado/.test(v), ctx + ': --certo/--errado só para feedback');
    }
  }
}
function textosLegiveis(el, ctx) {
  for (const t of todos(el).filter((e) => String(e.tagName).toLowerCase() === 'text')) {
    assert.ok(Number(t.getAttribute('font-size')) >= 9, ctx + ': texto pequeno «' + t.textContent + '»');
  }
}
const cruza = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
function semTextosSobrepostos(el, ctx) {
  for (const svg of el.querySelectorAll('svg')) {
    const ts = todos(svg).filter((e) => String(e.tagName).toLowerCase() === 'text' && e.textContent);
    for (let i = 0; i < ts.length; i++) for (let j = i + 1; j < ts.length; j++) {
      assert.ok(!cruza(caixaTexto(ts[i]), caixaTexto(ts[j])), ctx + ': «' + ts[i].textContent + '» sobrepõe «' + ts[j].textContent + '»');
    }
  }
}
// O segmento P-Q passa pelo interior da caixa c.
function corta(P, Q, c) {
  let t0 = 0, t1 = 1;
  const dx = Q[0] - P[0], dy = Q[1] - P[1];
  for (const [pp, qq] of [[-dx, P[0] - c[0]], [dx, c[2] - P[0]], [-dy, P[1] - c[1]], [dy, c[3] - P[1]]]) {
    if (Math.abs(pp) < 1e-12) { if (qq <= 0) return false; continue; }
    const t = qq / pp;
    if (pp < 0) { if (t > t1) return false; if (t > t0) t0 = t; } else { if (t < t0) return false; if (t < t1) t1 = t; }
  }
  return t1 - t0 > 1e-6;
}
// Setas e linhas de ligação (classe dada) nunca atravessam um texto.
function setasForaDosTextos(el, classes, ctx) {
  for (const svg of el.querySelectorAll('svg')) {
    const caixas = todos(svg).filter((e) => String(e.tagName).toLowerCase() === 'text' && e.textContent).map(caixaTexto);
    for (const s of todos(svg).filter((e) => e.classes && classes.some((c) => e.classes.has(c)))) {
      const pts = pontos(s.getAttribute('d'));
      for (let k = 1; k < pts.length; k++) for (const c of caixas) assert.ok(!corta(pts[k - 1], pts[k], c), ctx + ': seta atravessa um texto ' + c);
    }
  }
}

const MEIOS = ['hipotonico', 'isotonico', 'hipertonico'];
const TIPOS = ['animal', 'vegetal'];
function estados() {
  const r = [];
  for (const tipo of TIPOS) for (const meio of MEIOS) r.push(['bg-osmose', { tipo, meio }], ['bg-osmose', { tipo, meio, modo: 'so-ver' }]);
  for (const luz of [true, false]) for (const co2 of [true, false]) r.push(['bg-fotossintese-fases', { luz, co2 }], ['bg-fotossintese-fases', { luz, co2, modo: 'so-ver' }]);
  for (const separador of ['fatores', 'espetro']) for (const comparar of ['co2', 'temperatura']) {
    r.push(['bg-taxa-fotossintese', { separador, comparar }], ['bg-taxa-fotossintese', { separador, comparar, modo: 'so-ver' }]);
  }
  return r;
}

test('Obtenção de matéria: o id dá o caminho do ficheiro e os esquemas ficam registados', () => {
  const M = carregar('js/nucleo.js');
  for (const id of IDS) {
    assert.equal(M.ficheiroEsquema('bg', id), ficheiro(id));
    assert.ok(fs.existsSync(path.join(__dirname, '..', ficheiro(id))), id);
  }
  for (const id of IDS) assert.ok(montar(id, {}).M.esquemas.obter(id), id);
});

// ---------------------------------------------------------------- osmose

test('bg-osmose: nos 6 casos (2 tipos × 3 meios) o estado é o de estadoCelula e a água segue sentidoAgua', () => {
  const PALAVRA = { entra: 'água entra', sai: 'água sai', equilibrio: 'em equilíbrio' };
  const NOME = { hipotonico: 'hipotónico', isotonico: 'isotónico', hipertonico: 'hipertónico' };
  const { M, el } = montar('bg-osmose', {});
  for (const tipo of TIPOS) for (const meio of MEIOS) {
    botao(el, tipo === 'animal' ? 'animal' : 'vegetal');
    botao(el, NOME[meio]);
    assert.equal(valor(el, 'Estado da célula'), M.biologia.estadoCelula(tipo, meio), tipo + ' ' + meio);
    assert.ok(valor(el, 'Água').includes(PALAVRA[M.biologia.sentidoAgua(meio)]), tipo + ' ' + meio + ': ' + valor(el, 'Água'));
    assert.equal(valor(el, 'Meio exterior'), NOME[meio]);
    assert.ok(el.querySelector('p.esq-resumo').textContent.includes(M.biologia.estadoCelula(tipo, meio)));
    const setas = comClasse(el, 'osmose-seta');
    assert.ok(setas.length >= 2, 'setas da água');
    setas.forEach((s) => assert.ok(['entra', 'sai', 'equilibrio'].includes(s.getAttribute('data-sentido'))));
    assert.ok(setas.every((s) => s.getAttribute('data-sentido') === M.biologia.sentidoAgua(meio)), 'setas coerentes');
  }
});

test('bg-osmose: os valores iniciais vêm das opções e os textos dos estados são os do enunciado das AE', () => {
  const { M, el } = montar('bg-osmose', { tipo: 'vegetal', meio: 'hipertonico' });
  assert.equal(valor(el, 'Estado da célula'), 'plasmolisada');
  assert.equal(M.biologia.estadoCelula('animal', 'hipertonico'), 'enrugada (crenada)');
  assert.equal(M.biologia.estadoCelula('animal', 'hipotonico'), 'lise');
  assert.equal(M.biologia.estadoCelula('vegetal', 'hipotonico'), 'túrgida');
});

test('bg-osmose: o gráfico (só na célula vegetal) marca o ponto isotónico de pontoIsotonico e a variação de massa de variacaoMassa', () => {
  const { M, el } = montar('bg-osmose', { tipo: 'vegetal', meio: 'hipertonico' });
  assert.ok(el.querySelector('svg').textContent.includes('tecido vegetal (batata ou cenoura), modelo'));
  const m = M.biologia.modeloOsmose();
  const pares = [];
  for (let c = 0; c <= m.cMax + 1e-9; c += m.cMax / 12) pares.push({ c, dm: M.biologia.variacaoMassa(c, m.cIso, m.k) });
  const iso = M.biologia.pontoIsotonico(pares);
  assert.ok(Math.abs(iso - m.cIso) < 1e-9);
  const marca = comClasse(el, 'osmose-iso');
  assert.equal(marca.length, 1);
  assert.ok(Math.abs(Number(marca[0].getAttribute('data-c')) - iso) < 1e-9);
  assert.ok(el.querySelector('svg').textContent.includes('ponto isotónico') && el.querySelector('svg').textContent.includes(num(iso, 3) + ' mol/dm³'));
  assert.equal(valor(el, 'Ponto isotónico'), num(iso, 3) + ' mol/dm³');
  const cExt = m.exemplos.hipertonico;
  const dm = M.biologia.variacaoMassa(cExt, m.cIso, m.k);
  assert.equal(valor(el, 'Concentração exterior'), num(cExt, 3) + ' mol/dm³');
  assert.equal(valor(el, 'Concentração interior'), num(m.cIso, 3) + ' mol/dm³');
  assert.ok(valor(el, 'Variação de massa').includes(num(dm, 1).replace('-', '−') + ' %'), valor(el, 'Variação de massa'));
  const atual = comClasse(el, 'osmose-ponto');
  assert.equal(atual.length, 1);
  assert.ok(Math.abs(Number(atual[0].getAttribute('data-c')) - cExt) < 1e-9);
  assert.ok(Math.abs(Number(atual[0].getAttribute('data-dm')) - dm) < 1e-6);
  assert.ok(ver(el).includes(M.dadosBiologia.fontes.osmose));
  assert.ok(/modelo/i.test(ver(el)));
});

test('bg-osmose: a célula animal mostra só a água e o estado: sem gráfico, sem números e sem variação de massa', () => {
  for (const meio of MEIOS) {
    const { el } = montar('bg-osmose', { tipo: 'animal', meio });
    const rotulos = todos(el).map((e) => (e.getAttribute ? (e.getAttribute('aria-label') || '') : '')).join(' ');
    const tudo = ver(el) + ' ' + rotulos;
    assert.ok(!/mol\/dm³|\d/.test(tudo), meio + ': ' + tudo);
    assert.ok(!/Variação|Ponto isotónico|Concentração|batata|gráfico/.test(tudo), meio);
    assert.equal(comClasse(el, 'osmose-iso').length, 0);
    assert.equal(comClasse(el, 'osmose-curva').length, 0);
    assert.equal(el.querySelector('svg').getAttribute('viewBox'), '0 0 320 152');
  }
  const v = montar('bg-osmose', { tipo: 'vegetal', meio: 'hipotonico' });
  assert.equal(comClasse(v.el, 'osmose-iso').length, 1);
  assert.ok(valor(v.el, 'Concentração interior').includes('mol/dm³'));
  // trocar de célula muda o desenho e o painel
  botao(v.el, 'animal');
  assert.equal(comClasse(v.el, 'osmose-iso').length, 0);
  assert.ok(!/mol\/dm³/.test(ver(v.el)));
});

test('bg-osmose: funciona pelo teclado (esquerda e direita mudam o meio; cima e baixo mudam o tipo) e os botões têm a classe botao', () => {
  const { el } = montar('bg-osmose', { tipo: 'animal', meio: 'isotonico' });
  const svg = el.querySelector('svg');
  assert.equal(svg.getAttribute('tabindex'), '0');
  tecla(svg, 'ArrowLeft');
  assert.equal(valor(el, 'Meio exterior'), 'hipotónico');
  tecla(svg, 'ArrowLeft');
  assert.equal(valor(el, 'Meio exterior'), 'hipotónico', 'não passa do limite');
  tecla(svg, 'ArrowRight'); tecla(svg, 'ArrowRight');
  assert.equal(valor(el, 'Meio exterior'), 'hipertónico');
  tecla(svg, 'ArrowDown');
  assert.equal(valor(el, 'Célula'), 'vegetal');
  tecla(svg, 'ArrowUp');
  assert.equal(valor(el, 'Célula'), 'animal');
  const bs = el.querySelectorAll('button');
  assert.equal(bs.length, 5);
  bs.forEach((b) => { assert.ok(b.classes.has('botao'), b.textContent); assert.ok(['true', 'false'].includes(b.getAttribute('aria-pressed')), b.textContent); });
  assert.equal(achar(el, 'hipertónico').getAttribute('aria-pressed'), 'true');
  assert.equal(achar(el, 'hipotónico').getAttribute('aria-pressed'), 'false');
});

test('bg-osmose: so-ver não mostra meio, estado, água, gráfico nem ponto isotónico (nem em aria-label)', () => {
  for (const tipo of TIPOS) for (const meio of MEIOS) {
    const { el } = montar('bg-osmose', { tipo, meio, modo: 'so-ver' });
    const rotulos = todos(el).map((e) => (e.getAttribute ? (e.getAttribute('aria-label') || '') + ' ' + (e.getAttribute('title') || '') : '')).join(' ');
    const tudo = ver(el) + ' ' + rotulos;
    assert.ok(!/tónico|tonico|lise|túrgida|plasmoli|flácida|enrugada|crenada|normal|entra|sai|equilíbrio|isotónico|Estado|Variação|Água|osmose/i.test(tudo), tudo);
    assert.equal(el.querySelectorAll('button').length, 0);
    assert.notEqual(el.querySelector('svg').getAttribute('tabindex'), '0');
    assert.equal(comClasse(el, 'osmose-iso').length, 0);
    assert.equal(comClasse(el, 'osmose-seta').length, 0);
    assert.ok(/célula (animal|vegetal)/i.test(tudo));
    // a figura é igual para os três meios
  }
  const a = montar('bg-osmose', { tipo: 'animal', meio: 'hipotonico', modo: 'so-ver' }).el.querySelector('svg').textContent;
  const b = montar('bg-osmose', { tipo: 'animal', meio: 'hipertonico', modo: 'so-ver' }).el.querySelector('svg').textContent;
  assert.equal(a, b);
});

test('bg-osmose: so-ver mostra as concentrações só quando o enunciado as dá', () => {
  const { el } = montar('bg-osmose', { tipo: 'vegetal', modo: 'so-ver', cInterior: 0.3, cExterior: 0.5 });
  assert.ok(ver(el).includes('0,3 mol/dm³') && ver(el).includes('0,5 mol/dm³'), ver(el));
  assert.ok(!/hipertónico|plasmoli/.test(ver(el)));
});

test('bg-osmose: nenhuma seta de água atravessa um texto', () => {
  for (const tipo of TIPOS) for (const meio of MEIOS) {
    const { el } = montar('bg-osmose', { tipo, meio });
    setasForaDosTextos(el, ['osmose-seta'], tipo + ' ' + meio);
  }
});

// ---------------------------------------------------------------- fotossíntese: fases

test('bg-fotossintese-fases: «sem luz» mostra que faltam ATP e NADPH e que a fixação de CO₂ para', () => {
  const { el } = montar('bg-fotossintese-fases', { luz: true, co2: true });
  assert.ok(valor(el, 'ATP e NADPH').includes('produzem-se'));
  botao(el, 'Luz');
  assert.equal(achar(el, 'Luz').getAttribute('aria-pressed'), 'false');
  assert.equal(valor(el, 'ATP e NADPH'), 'faltam');
  assert.equal(valor(el, 'Fase química'), 'a fixação de CO₂ para');
  assert.ok(ver(el).includes('faltam ATP e NADPH') && ver(el).includes('a fixação de CO₂ para'), ver(el));
  assert.ok(el.querySelector('p.esq-resumo').textContent.includes('faltam ATP e NADPH'));
  assert.equal(el.querySelector('p.esq-resumo').getAttribute('aria-live'), 'polite');
});

test('bg-fotossintese-fases: «sem CO₂» mostra que se acumulam ATP e NADPH e que a fase química para', () => {
  const { el } = montar('bg-fotossintese-fases', {});
  botao(el, 'CO₂');
  assert.equal(achar(el, 'CO₂').getAttribute('aria-pressed'), 'false');
  assert.equal(valor(el, 'ATP e NADPH'), 'acumulam-se');
  assert.equal(valor(el, 'Fase química'), 'a fase química para');
  assert.ok(ver(el).includes('acumulam-se ATP e NADPH') && ver(el).includes('a fase química para'), ver(el));
  assert.ok(/NADP⁺/.test(valor(el, 'Fase fotoquímica')), valor(el, 'Fase fotoquímica'));
  botao(el, 'CO₂');
  assert.ok(valor(el, 'ATP e NADPH').includes('produzem-se'));
});

test('bg-fotossintese-fases: sem luz e sem CO₂ faltam ATP e NADPH e a fase química para', () => {
  const { el } = montar('bg-fotossintese-fases', { luz: false, co2: false });
  assert.equal(valor(el, 'ATP e NADPH'), 'faltam');
  assert.equal(valor(el, 'Fase química'), 'a fixação de CO₂ para');
});

test('bg-fotossintese-fases: desenha as duas fases, os fluxos e as moléculas (e o balanço vem de balancoFotossintese)', () => {
  const { M, el } = montar('bg-fotossintese-fases', {});
  const svgTxt = el.querySelector('svg').textContent;
  for (const t of ['fase fotoquímica', 'fase química', 'tilacoide', 'estroma', 'ATP + NADPH', 'ADP + Pi + NADP⁺', 'luz', 'H₂O', 'O₂', 'CO₂', 'glicose']) assert.ok(svgTxt.includes(t), t);
  const b = M.biologia.balancoFotossintese(1);
  assert.ok(ver(el).includes(b.atp + ' ATP') && ver(el).includes(b.nadph + ' NADPH') && ver(el).includes(b.co2 + ' CO₂'), ver(el));
  assert.ok(ver(el).includes(M.dadosBiologia.fontes.fotossintese));
});

test('bg-fotossintese-fases: com luz e CO₂ os fluxos estão ativos; sem luz ou sem CO₂ ficam parados', () => {
  const estado = (el) => Object.fromEntries(comClasse(el, 'fluxo').map((f) => [f.getAttribute('data-fluxo'), f.getAttribute('data-ativo')]));
  const { el } = montar('bg-fotossintese-fases', {});
  const todosAtivos = estado(el);
  assert.ok(Object.keys(todosAtivos).length >= 7, Object.keys(todosAtivos).join());
  assert.ok(Object.values(todosAtivos).every((v) => v === 'sim'));
  botao(el, 'Luz');
  const semLuz = estado(el);
  assert.equal(semLuz.luz, 'nao'); assert.equal(semLuz.o2, 'nao'); assert.equal(semLuz['atp-nadph'], 'nao'); assert.equal(semLuz.glicose, 'nao'); assert.equal(semLuz.co2, 'nao');
  botao(el, 'Luz');
  botao(el, 'CO₂');
  const semCo2 = estado(el);
  assert.equal(semCo2.co2, 'nao'); assert.equal(semCo2.glicose, 'nao'); assert.equal(semCo2['atp-nadph'], 'sim', 'ATP e NADPH continuam a formar-se e acumulam-se');
});

test('bg-fotossintese-fases: funciona pelo teclado (L e C alternam a luz e o CO₂) e os botões têm a classe botao', () => {
  const { el } = montar('bg-fotossintese-fases', {});
  const svg = el.querySelector('svg');
  assert.equal(svg.getAttribute('tabindex'), '0');
  tecla(svg, 'l');
  assert.equal(achar(el, 'Luz').getAttribute('aria-pressed'), 'false');
  tecla(svg, 'L');
  assert.equal(achar(el, 'Luz').getAttribute('aria-pressed'), 'true');
  tecla(svg, 'c');
  assert.equal(achar(el, 'CO₂').getAttribute('aria-pressed'), 'false');
  el.querySelectorAll('button').forEach((b) => assert.ok(b.classes.has('botao'), b.textContent));
  assert.equal(el.querySelectorAll('button').length, 2);
});

test('bg-fotossintese-fases: so-ver não nomeia fases, moléculas nem estados', () => {
  for (const luz of [true, false]) for (const co2 of [true, false]) {
    const { el } = montar('bg-fotossintese-fases', { luz, co2, modo: 'so-ver' });
    const rotulos = todos(el).map((e) => (e.getAttribute ? (e.getAttribute('aria-label') || '') + ' ' + (e.getAttribute('title') || '') : '')).join(' ');
    const tudo = ver(el) + ' ' + rotulos;
    assert.ok(!/ATP|NADP|ADP|Pi|CO₂|O₂|H₂O|glicose|luz|fotoqu|química|tilacoide|estroma|faltam|acumulam|para\b|Calvin|Luz/.test(tudo), tudo);
    assert.equal(el.querySelectorAll('button').length, 0);
    assert.notEqual(el.querySelector('svg').getAttribute('tabindex'), '0');
    assert.equal(comClasse(el, 'fluxo').filter((f) => f.getAttribute('data-ativo') === 'nao').length, 0, 'todos os fluxos iguais');
  }
});

test('bg-fotossintese-fases: nenhuma seta atravessa um texto e os textos não se sobrepõem', () => {
  for (const luz of [true, false]) for (const co2 of [true, false]) {
    const { el } = montar('bg-fotossintese-fases', { luz, co2 });
    setasForaDosTextos(el, ['fluxo'], 'luz ' + luz + ' co2 ' + co2);
  }
});

// ---------------------------------------------------------------- fotossíntese: taxa

test('bg-taxa-fotossintese: «Fatores» diz «fator limitante: luz» no troço inicial e «fator limitante: CO₂» no patamar', () => {
  const { M, el } = montar('bg-taxa-fotossintese', {});
  assert.equal(achar(el, 'Fatores').getAttribute('aria-selected'), 'true');
  const F = M.dadosBiologia.fatoresFotossintese;
  assert.equal(M.biologia.fatorLimitante({ luz: 5, co2: F.co2.baixo, temperatura: F.tOtima }), 'luz');
  assert.equal(M.biologia.fatorLimitante({ luz: F.luzMax, co2: F.co2.baixo, temperatura: F.tOtima }), 'co2');
  assert.equal(valor(el, 'Troço inicial'), 'fator limitante: luz');
  assert.equal(valor(el, 'Patamar (CO₂ ' + num(F.co2.baixo, 2) + ' %)'), 'fator limitante: CO₂');
  assert.equal(valor(el, 'Patamar (CO₂ ' + num(F.co2.alto, 2) + ' %)'), 'fator limitante: CO₂');
  const nosSvg = el.querySelector('svg').textContent;
  assert.ok(nosSvg.includes('fator limitante: luz') && nosSvg.includes('fator limitante: CO₂'), nosSvg);
  assert.ok(el.querySelector('p.esq-resumo').textContent.includes('fator limitante: luz'));
  assert.equal(el.querySelector('p.esq-resumo').getAttribute('aria-live'), 'polite');
});

test('bg-taxa-fotossintese: as curvas vêm de taxaFotossintese e comparando temperaturas o patamar diz «fator limitante: temperatura»', () => {
  const { M, el } = montar('bg-taxa-fotossintese', { comparar: 'co2' });
  const F = M.dadosBiologia.fatoresFotossintese;
  const curvas = comClasse(el, 'taxa-curva');
  assert.equal(curvas.length, 2);
  for (const c of curvas) {
    const co2 = Number(c.getAttribute('data-co2')), temperatura = Number(c.getAttribute('data-temperatura'));
    const valores = c.getAttribute('data-taxa').split(';').map(Number);
    assert.ok(valores.length >= 20);
    valores.forEach((v, i) => {
      const luz = (F.luzMax * i) / (valores.length - 1);
      assert.ok(Math.abs(v - M.biologia.taxaFotossintese({ luz, co2, temperatura })) < 1e-3, 'curva ' + i);
    });
  }
  botao(el, 'duas temperaturas');
  assert.equal(achar(el, 'duas temperaturas').getAttribute('aria-pressed'), 'true');
  assert.equal(achar(el, 'dois teores de CO₂').getAttribute('aria-pressed'), 'false');
  assert.equal(valor(el, 'Troço inicial'), 'fator limitante: luz');
  // à temperatura baixa o patamar é limitado pela temperatura; à temperatura ótima já não (o CO₂ não é saturante)
  assert.equal(valor(el, 'Patamar (' + F.temperaturas.baixa + ' °C)'), 'fator limitante: temperatura');
  assert.equal(valor(el, 'Patamar (' + F.temperaturas.otima + ' °C)'), 'fator limitante: CO₂');
  assert.ok(el.querySelector('svg').textContent.includes('fator limitante: temperatura'));
  for (const c of comClasse(el, 'taxa-curva')) {
    const t = Number(c.getAttribute('data-temperatura'));
    const lim = M.biologia.fatorLimitante({ luz: F.luzMax, co2: Number(c.getAttribute('data-co2')), temperatura: t });
    assert.equal(lim, t === F.temperaturas.otima ? 'co2' : 'temperatura');
    assert.ok(F.kCo2 * Number(c.getAttribute('data-co2')) < F.kCo2 * F.co2.saturante, 'o CO₂ não é saturante');
  }
  assert.equal(el.querySelector('svg').getAttribute('viewBox'), '0 0 320 240');
  assert.ok(/curvas reais .*gradual/.test(ver(el)), 'nota sobre o cotovelo do modelo');
  assert.ok(ver(el).includes(M.dadosBiologia.fontes.fatoresFotossintese));
  assert.ok(/modelo/i.test(ver(el)));
});

test('bg-taxa-fotossintese: «Espetro» desenha as curvas de absorcao (clorofilas a e b, carotenoides e espetro de ação) e nomeia as cores', () => {
  const { M, el } = montar('bg-taxa-fotossintese', { separador: 'fatores' });
  assert.equal(comClasse(el, 'taxa-espetro').length, 0);
  botao(el, 'Espetro');
  assert.equal(achar(el, 'Espetro').getAttribute('aria-selected'), 'true');
  assert.equal(achar(el, 'Fatores').getAttribute('aria-selected'), 'false');
  assert.equal(el.querySelector('svg').getAttribute('viewBox'), '0 0 320 240');
  assert.ok(el.querySelector('svg').textContent.includes('absorção e eficácia'));
  assert.ok(/não a absorção/.test(ver(el)), 'o espetro de ação mede a eficácia');
  const curvas = comClasse(el, 'taxa-espetro');
  assert.deepEqual(curvas.map((c) => c.getAttribute('data-pigmento')), ['clorofilaA', 'clorofilaB', 'carotenoides', 'acao']);
  for (const c of curvas) {
    const v = c.getAttribute('data-absorcao').split(';').map(Number);
    assert.equal(v.length, 61);
    v.forEach((y, i) => assert.ok(Math.abs(y - M.biologia.absorcao(c.getAttribute('data-pigmento'), 400 + 5 * i)) < 1e-3, c.getAttribute('data-pigmento') + ' ' + i));
  }
  // as cores absorvidas vêm da absorção dos pigmentos, não do espetro de ação
  const r = M.biologia.absorcaoPorBanda('pigmentos');
  const mais = r.slice(0, 2).map((b) => b.nome), menos = r[r.length - 1].nome;
  assert.deepEqual(mais.slice().sort(), ['azul-violeta', 'vermelho']);
  assert.equal(menos, 'verde');
  assert.equal(valor(el, 'Mais absorvidas'), mais.join(' e '));
  assert.equal(valor(el, 'Menos absorvida'), menos);
  assert.ok(el.querySelector('p.esq-resumo').textContent.includes('verde'));
  assert.ok(ver(el).includes(M.dadosBiologia.fontes.espetros));
  // o espetro de ação é desenhado por cima (último)
  const filhos = todos(el.querySelector('svg'));
  const ult = filhos.filter((e) => e.classes && e.classes.has('taxa-espetro')).pop();
  assert.equal(ult.getAttribute('data-pigmento'), 'acao');
});

test('bg-taxa-fotossintese: os dois separadores funcionam pelo teclado', () => {
  const { el } = montar('bg-taxa-fotossintese', {});
  const bs = Array.from(el.querySelectorAll('button')).filter((b) => /Fatores|Espetro/.test(b.textContent));
  assert.equal(bs.length, 2);
  bs.forEach((b) => assert.ok(b.classes.has('botao')));
  const barra = bs[0].parentNode;
  assert.equal(barra.getAttribute('role'), 'tablist');
  bs.forEach((b) => assert.equal(b.getAttribute('role'), 'tab'));
  assert.equal(bs[0].getAttribute('aria-selected'), 'true');
  assert.equal(bs[1].getAttribute('aria-selected'), 'false');
  tecla(barra, 'ArrowRight');
  assert.equal(bs[1].getAttribute('aria-selected'), 'true');
  assert.equal(bs[0].getAttribute('aria-selected'), 'false');
  tecla(barra, 'ArrowLeft');
  tecla(barra, 'ArrowRight');
  assert.equal(achar(el, 'Espetro').getAttribute('aria-selected'), 'true');
  assert.ok(comClasse(el, 'taxa-espetro').length === 4);
  tecla(barra, 'ArrowRight');
  assert.equal(achar(el, 'Espetro').getAttribute('aria-selected'), 'true', 'não passa do fim');
  tecla(barra, 'ArrowLeft');
  assert.equal(achar(el, 'Fatores').getAttribute('aria-selected'), 'true');
  tecla(barra, 'End');
  assert.equal(achar(el, 'Espetro').getAttribute('aria-selected'), 'true');
  tecla(barra, 'Home');
  assert.equal(achar(el, 'Fatores').getAttribute('aria-selected'), 'true');
  const svg = el.querySelector('svg');
  assert.equal(svg.getAttribute('tabindex'), '0');
  tecla(svg, 'ArrowRight');
  assert.equal(achar(el, 'Espetro').getAttribute('aria-selected'), 'true');
  tecla(svg, 'ArrowLeft');
  tecla(svg, 'ArrowDown');
  assert.equal(achar(el, 'duas temperaturas').getAttribute('aria-pressed'), 'true');
  tecla(svg, 'ArrowUp');
  assert.equal(achar(el, 'dois teores de CO₂').getAttribute('aria-pressed'), 'true');
});

test('bg-taxa-fotossintese: so-ver mostra as curvas mas não o fator limitante nem as cores mais ou menos absorvidas', () => {
  for (const separador of ['fatores', 'espetro']) for (const comparar of ['co2', 'temperatura']) {
    const { el } = montar('bg-taxa-fotossintese', { separador, comparar, modo: 'so-ver' });
    const rotulos = todos(el).map((e) => (e.getAttribute ? (e.getAttribute('aria-label') || '') + ' ' + (e.getAttribute('title') || '') : '')).join(' ');
    const tudo = ver(el) + ' ' + rotulos;
    assert.ok(!/limitante|Troço|Patamar|Mais absorvidas|Menos absorvida|azul-violeta|vermelho|verde|amarelo/i.test(tudo), tudo);
    assert.equal(el.querySelectorAll('button').length, 0);
    assert.notEqual(el.querySelector('svg').getAttribute('tabindex'), '0');
    assert.ok(comClasse(el, separador === 'fatores' ? 'taxa-curva' : 'taxa-espetro').length >= 2, 'as curvas são os dados do enunciado');
  }
});

// ---------------------------------------------------------------- comuns

test('Obtenção de matéria: tema escuro ativo ao montar, sem cores fixas e só com variáveis definidas no tema escuro', () => {
  const css = fs.readFileSync(path.join(__dirname, '..', 'css', 'base.css'), 'utf8').replace(/\r\n/g, '\n');
  const iEscuro = css.indexOf(':root[data-theme="dark"] {');
  assert.ok(iEscuro >= 0, 'falta o bloco do tema escuro em base.css');
  const escuro = css.slice(iEscuro);
  const definidas = new Set((escuro.slice(0, escuro.indexOf('}')).match(/--[a-z0-9-]+(?=\s*:)/g) || []).concat((css.slice(0, css.indexOf('\n}')).match(/--[a-z0-9-]+(?=\s*:)/g) || [])));
  for (const [id, op] of estados()) {
    const m = montar(id, op);
    assert.equal(document.documentElement.getAttribute('data-theme'), 'dark');
    for (const e of todos(m.el)) {
      if (typeof e.getAttribute !== 'function') continue;
      for (const k of ['fill', 'stroke']) {
        const v = e.getAttribute(k);
        const mm = v && /^var\((--[a-z0-9-]+)\)$/.exec(v);
        if (mm) assert.ok(definidas.has(mm[1]), id + ': ' + mm[1] + ' sem definição para o tema escuro');
      }
    }
  }
});

test('Obtenção de matéria: sem cores fixas (ficheiros e desenho em todos os estados)', () => {
  for (const id of IDS) {
    const f = fonte(id);
    assert.ok(!/#[0-9a-fA-F]{3,6}\b/.test(f), id + ': cor hexadecimal');
    assert.ok(!/rgba?\(|hsla?\(/.test(f), id + ': cor rgb/hsl');
    assert.ok(!/['"](white|black|red|blue|green|gray|grey|orange|brown|yellow)['"]/.test(f), id + ': cor com nome');
  }
  for (const [id, op] of estados()) semCoresFixas(montar(id, op).el, id + ' ' + JSON.stringify(op));
});

test('Obtenção de matéria: tudo dentro da viewBox, texto de pelo menos 9 e textos sem sobreposições em todos os estados', () => {
  for (const [id, op] of estados()) {
    const { el } = montar(id, op);
    const ctx = id + ' ' + JSON.stringify(op);
    dentroDoViewBox(el, ctx);
    textosLegiveis(el, ctx);
    semTextosSobrepostos(el, ctx);
  }
});

test('Obtenção de matéria: sem animação e sem valores de Manual.dadosBiologia escritos à mão nos esquemas', () => {
  for (const id of IDS) {
    const f = fonte(id);
    assert.ok(!/requestAnimationFrame|setInterval|setTimeout/.test(f), id + ': sem animação');
    const semComentarios = f.replace(new RegExp('//.*$', 'gm'), '');
    assert.ok(!/(?<![\d.,])(0[.,]04|0[.,]08|0[.,]15|0[.,]2|0[.,]275|0[.,]35|0[.,]6|1000|6[.,]8|37)(?![\d])/.test(semComentarios.replace(/['"][^'"]*['"]/g, "''")), id + ': valor literal de dadosBiologia');
  }
});

test('Obtenção de matéria: todos os botões de opção têm a classe botao e o par de estados em aria-pressed (os separadores, role=tab, usam só aria-selected)', () => {
  for (const [id, op] of [['bg-osmose', {}], ['bg-fotossintese-fases', {}], ['bg-taxa-fotossintese', {}]]) {
    const { el } = montar(id, op);
    const bs = el.querySelectorAll('button');
    assert.ok(bs.length >= 2, id);
    bs.forEach((b) => {
      assert.ok(b.classes.has('botao'), id + ': ' + b.textContent);
      if (b.getAttribute('role') === 'tab') {
        assert.equal(b.getAttribute('aria-pressed'), null, id + ': um separador não leva aria-pressed ' + b.textContent);
        assert.ok(['true', 'false'].includes(b.getAttribute('aria-selected')), id + ': aria-selected ' + b.textContent);
      } else assert.ok(b.getAttribute('aria-pressed') !== null, id + ': aria-pressed ' + b.textContent);
      assert.equal(b.type, 'button');
    });
  }
});

test('Obtenção de matéria: o esquema monta dentro de .esquema-area e destruir limpa ouvintes e conteúdo', () => {
  for (const id of IDS) {
    const m = montar(id, {});
    assert.ok(m.ouvintes() > 0, id);
    m.montado.destruir();
    assert.equal(m.ouvintes(), 0, id);
    assert.equal(ver(m.el), '', id);
  }
});

test('Obtenção de matéria: os estados mudam o texto resumido (aria-live) em todos os esquemas', () => {
  const a = montar('bg-osmose', { tipo: 'animal', meio: 'hipotonico' });
  const antes = a.el.querySelector('p.esq-resumo').textContent;
  botao(a.el, 'hipertónico');
  assert.notEqual(a.el.querySelector('p.esq-resumo').textContent, antes);
  const b = montar('bg-taxa-fotossintese', {});
  const antesT = b.el.querySelector('p.esq-resumo').textContent;
  botao(b.el, 'Espetro');
  assert.notEqual(b.el.querySelector('p.esq-resumo').textContent, antesT);
});
