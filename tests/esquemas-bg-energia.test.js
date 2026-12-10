const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { carregar } = require('./ajuda.js');
const { criarDocumento } = require('./dom-minimo.js');

// Esquemas do tema Transformação de energia: bg-respiracao e bg-estoma.
const BASE = ['js/aleatorio.js', 'esquemas/bg/calculo-dados-biologia.js', 'esquemas/bg/calculo-biologia.js', 'js/nucleo.js',
  'esquemas/nucleo/controlos.js', 'esquemas/nucleo/figura.js'];
const IDS = ['bg-respiracao', 'bg-estoma'];
const ficheiro = (id) => 'esquemas/bg/' + id + '.js';
const fonte = (id) => fs.readFileSync(path.join(__dirname, '..', ficheiro(id)), 'utf8');

function preparar(id) {
  globalThis.document = criarDocumento();
  // tema escuro ativo (como em css/base.css :root[data-theme="dark"])
  document.documentElement = document.createElement('html');
  document.documentElement.setAttribute('data-theme', 'dark');
  return carregar(...BASE, ficheiro(id));
}
function montar(id, opcoes) {
  const M = preparar(id);
  const criados = [];
  const cria = document.createElement;
  const criaNS = document.createElementNS;
  document.createElement = (t) => { const e = cria(t); criados.push(e); return e; };
  document.createElementNS = (n, t) => { const e = criaNS(n, t); criados.push(e); return e; };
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
const temRotulo = (el, rotulo) => Array.from(el.querySelectorAll('dt')).some((d) => d.textContent === rotulo);
const todos = (no) => (no.childNodes || []).flatMap((c) => [c].concat(todos(c)));
const comClasse = (el, c) => todos(el).filter((x) => x.classes && x.classes.has(c));
const rotulosAria = (el) => todos(el).map((e) => (e.getAttribute ? (e.getAttribute('aria-label') || '') : '')).join(' ');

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
      if (tag === 'ellipse') { pt(n(e, 'cx') - n(e, 'rx'), n(e, 'cy') - n(e, 'ry'), 'ellipse'); pt(n(e, 'cx') + n(e, 'rx'), n(e, 'cy') + n(e, 'ry'), 'ellipse'); }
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
function setasForaDosTextos(el, classes, ctx) {
  for (const svg of el.querySelectorAll('svg')) {
    const caixas = todos(svg).filter((e) => String(e.tagName).toLowerCase() === 'text' && e.textContent).map(caixaTexto);
    for (const s of todos(svg).filter((e) => e.classes && classes.some((c) => e.classes.has(c)))) {
      const pts = pontos(s.getAttribute('d'));
      for (let k = 1; k < pts.length; k++) for (const c of caixas) assert.ok(!corta(pts[k - 1], pts[k], c), ctx + ': seta atravessa um texto ' + c);
    }
  }
}

const ORGS = [['levedura', 'levedura'], ['musculo', 'célula muscular']];
const PROCESSO = { levedura: 'alcoolica', musculo: 'latica' };
const CASOS = [];
for (const luz of [true, false]) for (const aguaSolo of [true, false]) for (const co2Alto of [false, true]) CASOS.push({ luz, aguaSolo, co2Alto });
const semFonte = (M, el) => ver(el).replace(M.dadosBiologia.fontes.respiracao, ''); // a fonte descreve todos os processos
const textoTudo = (el) => ver(el) + ' ' + rotulosAria(el);
const comTexto = (el, classe) => comClasse(el, classe).map((e) => e.textContent).join(' ');

function estados() {
  const r = [];
  for (const modo of [undefined, 'so-ver']) {
    r.push(['bg-respiracao', { o2: true, modo }]);
    for (const [organismo] of ORGS) r.push(['bg-respiracao', { o2: false, organismo, modo }]);
    for (const c of CASOS) r.push(['bg-estoma', Object.assign({ modo }, c)]);
  }
  return r;
}

test('Transformação de energia: o id dá o caminho do ficheiro e os esquemas ficam registados', () => {
  const M = carregar('js/nucleo.js');
  for (const id of IDS) {
    assert.equal(M.ficheiroEsquema('bg', id), ficheiro(id));
    assert.ok(fs.existsSync(path.join(__dirname, '..', ficheiro(id))), id);
    assert.ok(montar(id, {}).M.esquemas.obter(id), id);
  }
});

// ---------------------------------------------------------------- respiração

test('bg-respiracao, com O₂: 4 etapas com os locais de etapasRespiracao e uma barra 2 + 2 + 32 = 36 ATP', () => {
  const { M, el } = montar('bg-respiracao', { o2: true });
  const etapas = M.biologia.etapasRespiracao('aerobia');
  assert.equal(etapas.length, 4);
  const rects = comClasse(el, 'resp-etapa');
  assert.equal(rects.length, 4);
  assert.deepEqual(rects.map((r) => r.getAttribute('data-etapa')), etapas.map((e) => e.etapa));
  rects.forEach((r) => assert.equal(r.getAttribute('data-estado'), 'decorre'));
  const svg = el.querySelector('svg').textContent;
  for (const e of etapas) {
    assert.ok(svg.includes(e.nome), e.nome);
    assert.ok(svg.includes(e.local), e.local);
  }
  assert.deepEqual(etapas.map((e) => e.local), ['hialoplasma', 'matriz', 'matriz', 'cristas']);
  const seg = comClasse(el, 'resp-barra-seg');
  const g = M.dadosBiologia.respiracao.porGlicose;
  assert.deepEqual(seg.map((s) => Number(s.getAttribute('data-atp'))), [g.glicolise.atp, g.krebs.atp, g.cadeia.atp]);
  assert.deepEqual(seg.map((s) => Number(s.getAttribute('data-atp'))), [2, 2, 32]);
  assert.equal(seg.reduce((n, s) => n + Number(s.getAttribute('data-atp')), 0), 36);
  const un = Number(seg[0].getAttribute('width')) / 2;
  seg.forEach((x) => assert.equal(Number(x.getAttribute('width')), Number(x.getAttribute('data-atp')) * un, 'larguras proporcionais ao ATP'));
  assert.ok(svg.includes('= 36 ATP'));
  assert.equal(valor(el, 'ATP por glicose'), '36');
  assert.equal(valor(el, 'Processo'), 'respiração aeróbia');
  assert.equal(valor(el, 'Produtos finais'), '6 CO₂ + 6 H₂O');
  const krebs = comClasse(el, 'resp-etapa-texto').find((l) => /ciclo de Krebs/.test(l.textContent)).textContent;
  assert.ok(/sai [^;]*ATP; 2 ATP./.test(krebs), krebs);
  assert.ok(ver(el).includes('a mitocôndria é onde ocorre a maior parte da respiração aeróbia (as etapas depois da glicólise)'.replace(/^a/, 'A')));
  assert.ok(ver(el).includes('A glicólise ocorre no hialoplasma e é comum à fermentação e à respiração'));
  assert.ok(!/parada/.test(ver(el)), 'com O₂ nada está parado');
});

test('bg-respiracao, sem O₂ (levedura): glicólise e fermentação alcoólica, 2 ATP, Krebs e cadeia parados, e a razão escrita', () => {
  const { M, el } = montar('bg-respiracao', { o2: false, organismo: 'levedura' });
  const rects = comClasse(el, 'resp-etapa');
  const estado = Object.fromEntries(rects.map((r) => [r.getAttribute('data-etapa'), r.getAttribute('data-estado')]));
  assert.deepEqual(estado, { glicolise: 'decorre', reducaoPiruvato: 'decorre', acetilCoA: 'para', krebs: 'para', cadeia: 'para' });
  for (const [etapa, e] of Object.entries(estado)) assert.equal(e === 'decorre', M.biologia.semO2(etapa) === 'continua', etapa);
  assert.equal(valor(el, 'Processo'), 'fermentação alcoólica');
  assert.equal(valor(el, 'ATP por glicose'), '2');
  assert.equal(valor(el, 'Produtos finais'), '2 etanol + 2 CO₂');
  assert.deepEqual(comClasse(el, 'resp-barra-seg').map((s) => s.getAttribute('data-atp')), ['2']);
  assert.ok(ver(el).includes('sem O₂ a cadeia para, o NAD⁺ e o FAD não se regeneram e o ciclo de Krebs também para'));
  assert.ok(ver(el).includes('redução do ácido pirúvico'));
  assert.ok(!/ácido lático|lactato/i.test(semFonte(M, el)), 'a levedura não faz ácido lático');
  assert.ok(el.querySelector('svg').textContent.includes('ciclo de Krebs') && el.querySelector('svg').textContent.includes('parada'));
});

test('bg-respiracao, sem O₂ (célula muscular): fermentação lática com «ácido lático» (nunca «lactato»)', () => {
  const { M, el } = montar('bg-respiracao', { o2: false, organismo: 'musculo' });
  assert.equal(valor(el, 'Processo'), 'fermentação lática');
  assert.equal(valor(el, 'Produtos finais'), '2 ácido lático');
  assert.equal(valor(el, 'ATP por glicose'), '2');
  assert.ok(ver(el).includes('ácido lático'));
  assert.ok(!/lactato|etanol/i.test(semFonte(M, el)));
  assert.ok(ver(el).includes('sem O₂ a cadeia para, o NAD⁺ e o FAD não se regeneram e o ciclo de Krebs também para'));
  const estado = Object.fromEntries(comClasse(el, 'resp-etapa').map((r) => [r.getAttribute('data-etapa'), r.getAttribute('data-estado')]));
  assert.equal(estado.krebs, 'para');
  assert.equal(estado.cadeia, 'para');
});

test('bg-respiracao: nenhum texto diz que o O₂ entra no ciclo de Krebs nem que este ocorre sem O₂, e só a cadeia leva O₂', () => {
  const { M } = montar('bg-respiracao', {});
  const comO2 = M.biologia.etapasRespiracao('aerobia').filter((e) => e.entradas.includes('O₂')).map((e) => e.etapa);
  assert.deepEqual(comO2, ['cadeia']);
  for (const [id, op] of estados().filter(([i, o]) => i === 'bg-respiracao' && o.modo !== 'so-ver')) {
    const { el } = montar(id, op);
    const t = textoTudo(el);
    const ctx = JSON.stringify(op);
    assert.ok(!/O₂[^.;]{0,60}(entra|intervém|participa|é consumido)[^.;]{0,60}Krebs/i.test(t), ctx + ': O₂ no Krebs');
    assert.ok(!/Krebs[^.;]{0,40}(ocorre|decorre|funciona|continua)[^.;]{0,20}sem O₂/i.test(t), ctx + ': Krebs sem O₂');
    for (const li of todos(el).filter((e) => e.classes && e.classes.has('resp-etapa-texto') && /Krebs/.test(e.textContent))) {
      assert.ok(!/entra[^;]*O₂/.test(li.textContent), ctx + ': ' + li.textContent);
    }
  }
});

test('bg-respiracao: o texto das etapas, os produtos e o balanço são os de Manual.biologia', () => {
  for (const [processo, op] of [['aerobia', { o2: true }], ['alcoolica', { o2: false, organismo: 'levedura' }], ['latica', { o2: false, organismo: 'musculo' }]]) {
    const { M, el } = montar('bg-respiracao', op);
    const bal = M.biologia.balancoRespiracao(processo, 1);
    assert.equal(valor(el, 'ATP por glicose'), String(bal.atp), processo);
    const itens = comClasse(el, 'resp-etapa-texto').map((l) => l.textContent);
    for (const e of M.biologia.etapasRespiracao(processo)) {
      const it = itens.find((x) => x.includes(e.nome));
      assert.ok(it, e.nome);
      assert.ok(it.includes('(' + e.local + ')') && it.includes('entra ' + e.entradas.join(', ')) && it.includes('sai ' + e.saidas.join(', ')) && it.includes(e.atp + ' ATP'), it);
    }
  }
  const g = montar('bg-respiracao', {}).M.dadosBiologia.respiracao.porGlicose;
  assert.equal(g.glicolise.atp + g.krebs.atp + g.cadeia.atp, g.aerobia);
});

test('bg-respiracao, modo so-ver: só as condições (organismo e O₂), sem etapas, locais, ATP, produtos nem estados', () => {
  const PROIBIDO = /glic[óo]lise|hialoplasma|matriz|crista|mitoc|krebs|cadeia|acetil|pir[úu]vico|ATP|etanol|[áa]lcool|l[áa]tic|fermenta|CO₂|H₂O|(?<!\d)(36|32)(?!\d)|parad|decorre|aer[óo]bia|NAD|FAD|fonte|regener|local:/i;
  for (const [id, op] of estados().filter(([i, o]) => i === 'bg-respiracao' && o.modo === 'so-ver')) {
    const { el } = montar(id, op);
    const t = textoTudo(el);
    assert.ok(!PROIBIDO.test(t), JSON.stringify(op) + ': ' + t.match(PROIBIDO) + ' em ' + t);
    assert.equal(el.querySelectorAll('button').length, 0);
    assert.equal(el.querySelectorAll('dl').length, 0);
    assert.equal(el.querySelectorAll('details').length, 0, 'sem bloco Fonte (o texto da fonte tem valores)');
    assert.equal(comClasse(el, 'resp-etapa').length + comClasse(el, 'resp-barra-seg').length, 0);
    assert.ok(t.includes(op.o2 ? 'com O₂' : 'sem O₂'), t);
    assert.equal(el.querySelector('svg').getAttribute('role'), 'img');
  }
  const l = montar('bg-respiracao', { o2: false, organismo: 'levedura', modo: 'so-ver' }).el;
  assert.ok(/célula de levedura/.test(ver(l)));
  assert.ok(/célula muscular/.test(ver(montar('bg-respiracao', { o2: true, organismo: 'musculo', modo: 'so-ver' }).el)));
});

test('bg-respiracao: botões e teclado (esquerda e direita: com ou sem O₂; cima e baixo: organismo)', () => {
  const { el } = montar('bg-respiracao', {});
  assert.equal(achar(el, 'com O₂').getAttribute('aria-pressed'), 'true');
  assert.equal(achar(el, 'sem O₂').getAttribute('aria-pressed'), 'false');
  botao(el, 'sem O₂');
  assert.equal(valor(el, 'Processo'), 'fermentação alcoólica');
  botao(el, 'célula muscular');
  assert.equal(valor(el, 'Processo'), 'fermentação lática');
  assert.equal(achar(el, 'célula muscular').getAttribute('aria-pressed'), 'true');
  const svg = el.querySelector('svg');
  assert.equal(svg.getAttribute('tabindex'), '0');
  tecla(svg, 'ArrowLeft');
  assert.equal(valor(el, 'Processo'), 'respiração aeróbia');
  tecla(svg, 'ArrowRight');
  assert.equal(valor(el, 'Processo'), 'fermentação lática');
  tecla(svg, 'ArrowUp');
  assert.equal(valor(el, 'Processo'), 'fermentação alcoólica');
  tecla(svg, 'ArrowDown');
  assert.equal(valor(el, 'Processo'), 'fermentação lática');
});

// ---------------------------------------------------------------- estoma

test('bg-estoma: nos 8 casos (luz × água × CO₂) o estado mostrado é o de estadoEstoma', () => {
  for (const c of CASOS) {
    const { M, el } = montar('bg-estoma', c);
    const r = M.biologia.estadoEstoma(c);
    const ctx = JSON.stringify(c);
    assert.equal(valor(el, 'Ostíolo'), r.ostiolo, ctx);
    assert.equal(valor(el, 'K⁺'), r.k === 'entra' ? 'entra nas células-guarda' : 'sai das células-guarda', ctx);
    assert.equal(valor(el, 'Água'), r.agua === 'entra' ? 'entra por osmose' : 'sai por osmose', ctx);
    assert.equal(valor(el, 'Células-guarda'), r.turgidas ? 'túrgidas' : 'flácidas', ctx);
    comClasse(el, 'estoma-guarda').forEach((g) => assert.equal(g.getAttribute('data-ostiolo'), r.ostiolo, ctx));
    const [ge, gd] = comClasse(el, 'estoma-guarda').map((g) => ({ cx: Number(g.getAttribute('cx')), rx: Number(g.getAttribute('rx')) }));
    const abertura = (gd.cx - gd.rx) - (ge.cx + ge.rx);
    assert.equal(abertura > 5, r.ostiolo === 'aberto', ctx + ': o ostíolo é o espaço entre as células-guarda (' + abertura + ')');
    comClasse(el, 'estoma-seta-k').forEach((s) => assert.equal(s.getAttribute('data-sentido'), r.k, ctx));
    comClasse(el, 'estoma-seta-agua').forEach((s) => assert.equal(s.getAttribute('data-sentido'), r.agua, ctx));
    assert.equal(comClasse(el, 'estoma-seta-k').length, 2, ctx);
    comClasse(el, 'estoma-guarda').forEach((g) => assert.equal(g.getAttribute('data-turgida'), String(r.turgidas), ctx));
    assert.equal(r.ostiolo === 'aberto', c.luz && c.aguaSolo && !c.co2Alto, ctx);
    assert.equal(valor(el, 'Luz'), c.luz ? 'sim' : 'não');
    assert.equal(valor(el, 'Água no solo'), c.aguaSolo ? 'sim' : 'não');
    assert.equal(valor(el, 'CO₂'), c.co2Alto ? 'alto' : 'baixo');
  }
});

test('bg-estoma: com luz e sem água fica «fechado» (a falta de água sobrepõe-se à luz) e a regra está escrita', () => {
  for (const co2Alto of [false, true]) {
    const { el } = montar('bg-estoma', { luz: true, aguaSolo: false, co2Alto });
    assert.equal(valor(el, 'Ostíolo'), 'fechado');
    assert.equal(valor(el, 'Células-guarda'), 'flácidas');
    assert.ok(/a falta de água sobrepõe-se à luz/.test(ver(el)));
    assert.ok(/há luz, mas sem água o estoma fica fechado/.test(ver(el)));
  }
  const { el } = montar('bg-estoma', { luz: true, aguaSolo: true, co2Alto: false });
  assert.equal(valor(el, 'Ostíolo'), 'aberto');
  assert.ok(/Regra: o estoma abre se houver luz, houver água no solo e o CO₂ não for alto/.test(ver(el)));
  assert.ok(!/há luz, mas sem água/.test(ver(el)));
  for (const nome of ['células-guarda', 'células anexas', 'ostíolo']) assert.ok(textoTudo(el).includes(nome), nome);
  assert.ok(/Modelo baseado em/.test(el.querySelector('p.estoma-fonte').textContent));
});

test('bg-estoma: botões e teclado (L luz, A água no solo, C CO₂) mudam o estado e o resumo', () => {
  const { el } = montar('bg-estoma', { luz: true, aguaSolo: true, co2Alto: false });
  const antes = el.querySelector('p.esq-resumo').textContent;
  botao(el, 'sem água no solo');
  assert.equal(valor(el, 'Ostíolo'), 'fechado');
  assert.notEqual(el.querySelector('p.esq-resumo').textContent, antes);
  assert.equal(achar(el, 'sem água no solo').getAttribute('aria-pressed'), 'true');
  const svg = el.querySelector('svg');
  assert.equal(svg.getAttribute('tabindex'), '0');
  tecla(svg, 'a');
  assert.equal(valor(el, 'Ostíolo'), 'aberto');
  tecla(svg, 'C');
  assert.equal(valor(el, 'Ostíolo'), 'fechado');
  assert.equal(valor(el, 'CO₂'), 'alto');
  tecla(svg, 'c'); tecla(svg, 'l');
  assert.equal(valor(el, 'Luz'), 'não');
  assert.equal(valor(el, 'Ostíolo'), 'fechado');
  tecla(svg, 'x');
  assert.equal(valor(el, 'Luz'), 'não');
});

test('bg-estoma, modo so-ver: só as condições e os nomes das células, sem estado, sentidos, turgescência nem regra', () => {
  const PROIBIDO = /ost[íi]olo|abert|fechad|K⁺|K\+|t[úu]rgid|fl[áa]cid|osmose|entra|\bsai\b|regra|sobrep|Fonte|H₂O/i;
  for (const c of CASOS) {
    const { el } = montar('bg-estoma', Object.assign({ modo: 'so-ver' }, c));
    const t = textoTudo(el);
    assert.ok(!PROIBIDO.test(t), JSON.stringify(c) + ': ' + t.match(PROIBIDO) + ' em ' + t);
    assert.equal(el.querySelectorAll('button').length, 0);
    assert.equal(el.querySelectorAll('dl').length, 0);
    assert.equal(el.querySelectorAll('details').length, 0);
    assert.equal(comClasse(el, 'estoma-seta-k').length + comClasse(el, 'estoma-seta-agua').length + comClasse(el, 'estoma-guarda').length, 0);
    assert.ok(t.includes(c.luz ? 'com luz' : 'sem luz') && t.includes(c.aguaSolo ? 'com água no solo' : 'sem água no solo') && t.includes(c.co2Alto ? 'CO₂ alto' : 'CO₂ baixo'), t);
    assert.ok(t.includes('células-guarda') && t.includes('células anexas'));
  }
  // o desenho é o mesmo em todas as condições (não revela o estado)
  // desenho idêntico: etiquetas e atributos de todos os elementos, menos o texto das condições (que varia de propósito)
  const geom = (c) => todos(montar('bg-estoma', Object.assign({ modo: 'so-ver' }, c)).el.querySelector('svg')).filter((e) => e.tagName)
    .filter((e) => !(String(e.tagName).toLowerCase() === 'text' && /·/.test(e.textContent)))
    .map((e) => String(e.tagName).toLowerCase() + JSON.stringify(e.attrs || {}) + (String(e.tagName).toLowerCase() === 'text' ? e.textContent : '')).join('|');
  const ref = geom(CASOS[0]);
  assert.ok(/ellipse/.test(ref) && ref.length > 200, 'o desenho tem conteúdo');
  for (const c of CASOS) assert.equal(geom(c), ref, 'so-ver: desenho igual em todas as condições ' + JSON.stringify(c));
  // e o espaço entre as células-guarda é quase nulo (não parece «aberto»)
  const el0 = montar('bg-estoma', { modo: 'so-ver' }).el;
  const ell = todos(el0.querySelector('svg')).filter((e) => String(e.tagName).toLowerCase() === 'ellipse').map((e) => ({ cx: Number(e.getAttribute('cx')), rx: Number(e.getAttribute('rx')) }));
  assert.ok((ell[1].cx - ell[1].rx) - (ell[0].cx + ell[0].rx) <= 3, 'folga neutra pequena');
});

// ---------------------------------------------------------------- comum

test('Transformação de energia: os valores iniciais vêm das opções e a mesma semente dá o mesmo estado', () => {
  for (const id of IDS) {
    const a = montar(id, { semente: 11 }), b = montar(id, { semente: 11 });
    assert.equal(ver(a.el), ver(b.el), id);
  }
  const vistos = new Set();
  preparar('bg-respiracao');
  let M = globalThis.Manual;
  for (let s = 1; s <= 200; s++) {
    const el = document.createElement('div');
    M.esquemas.obter('bg-respiracao').montar(el, { semente: s });
    vistos.add(el.querySelector('p.esq-resumo').textContent);
  }
  assert.equal(vistos.size, 3, 'com O₂ e as duas fermentações');
  const casos = new Set();
  preparar('bg-estoma');
  M = globalThis.Manual;
  for (let s = 1; s <= 200; s++) {
    const el = document.createElement('div');
    M.esquemas.obter('bg-estoma').montar(el, { semente: s });
    casos.add(valor(el, 'Luz') + valor(el, 'Água no solo') + valor(el, 'CO₂'));
  }
  assert.equal(casos.size, 8);
});

test('Transformação de energia: dentro da viewBox, texto de pelo menos 9 e sem textos sobrepostos em todos os estados', () => {
  for (const [id, op] of estados()) {
    const { el } = montar(id, op);
    const ctx = id + ' ' + JSON.stringify(op);
    dentroDoViewBox(el, ctx);
    textosLegiveis(el, ctx);
    semTextosSobrepostos(el, ctx);
    setasForaDosTextos(el, ['resp-entrada-glicose', 'resp-entrada-o2', 'estoma-seta-k', 'estoma-seta-agua'], ctx);
  }
});

test('Transformação de energia: dentro da viewBox em 2000 sementes, no tema escuro, nos dois modos', () => {
  for (const id of IDS) {
    preparar(id);
    const M = globalThis.Manual;
    for (let semente = 1; semente <= 2000; semente++) {
      for (const modo of [undefined, 'so-ver']) {
        const el = document.createElement('div');
        const m = M.esquemas.obter(id).montar(el, { semente, modo });
        const ctx = id + ' semente ' + semente + ' ' + modo;
        dentroDoViewBox(el, ctx);
        textosLegiveis(el, ctx);
        if (semente % 50 === 0) semTextosSobrepostos(el, ctx);
        m.destruir();
      }
    }
  }
});

test('Transformação de energia: sem cores fixas, sem animação e declara o prefers-reduced-motion', () => {
  for (const id of IDS) {
    const f = fonte(id);
    assert.ok(!/#[0-9a-fA-F]{3,6}\b/.test(f), id + ': cor hexadecimal');
    assert.ok(!/rgba?\(|hsla?\(/.test(f), id + ': cor rgb/hsl');
    assert.ok(!/['"](white|black|red|blue|green|gray|grey|orange|brown|yellow)['"]/.test(f), id + ': cor com nome');
    assert.ok(!/requestAnimationFrame|setInterval|setTimeout/.test(f), id + ': sem animação');
    assert.ok(/prefers-reduced-motion/i.test(f), id + ': declara o prefers-reduced-motion');
  }
  for (const [id, op] of estados()) semCoresFixas(montar(id, op).el, id + ' ' + JSON.stringify(op));
});

test('Transformação de energia: botões com a classe botao e aria-pressed', () => {
  for (const id of IDS) {
    const { el } = montar(id, {});
    const bs = el.querySelectorAll('button');
    assert.ok(bs.length >= 4, id);
    bs.forEach((b) => {
      assert.ok(b.classes.has('botao'), id + ': ' + b.textContent);
      assert.ok(b.getAttribute('aria-pressed') !== null, id + ': ' + b.textContent);
      assert.equal(b.type, 'button');
    });
  }
});

test('Transformação de energia: destruir limpa ouvintes e conteúdo', () => {
  for (const id of IDS) {
    const m = montar(id, {});
    assert.ok(m.ouvintes() > 0, id);
    m.montado.destruir();
    assert.equal(m.ouvintes(), 0, id);
    assert.equal(ver(m.el), '', id);
  }
});

test('Transformação de energia: as fontes vêm de dadosBiologia («Modelo baseado em» ou «a confirmar», nunca «consultad»), num bloco «Fonte»', () => {
  const r = montar('bg-respiracao', {});
  assert.ok(ver(r.el).includes(r.M.dadosBiologia.fontes.respiracao));
  assert.ok(/a confirmar/.test(r.M.dadosBiologia.fontes.respiracao));
  const e = montar('bg-estoma', {});
  assert.ok(ver(e.el).includes(e.M.dadosBiologia.fontes.estoma));
  assert.ok(/^Modelo baseado em/.test(e.M.dadosBiologia.fontes.estoma));
  for (const m of [r, e]) {
    assert.ok(!/consultad/.test(m.M.dadosBiologia.fontes.respiracao + m.M.dadosBiologia.fontes.estoma));
    const d = m.el.querySelector('details');
    assert.ok(d && d.querySelector('summary').textContent === 'Fonte');
  }
});

test('Transformação de energia: português europeu (sem «pára» nem «lactato»)', () => {
  for (const id of IDS) {
    for (const [i, op] of estados().filter(([x]) => x === id)) {
      const t = textoTudo(montar(i, op).el);
      assert.ok(!/pára\b|lactato|consultad/i.test(t), JSON.stringify(op));
    }
    assert.ok(!/pára\b|lactato/i.test(fonte(id)), id);
  }
});

// As opções que a página de energia passa a bg-respiracao e a bg-estoma são aceites pelos esquemas: monta sem erro e o estado inicial é o pedido.
test('as opções dos esquemas na página de energia (conteudos/bg/energia.js) são aceites por bg-respiracao e bg-estoma', () => {
  const M0 = carregar('js/nucleo.js', 'conteudos/indice.js', 'esquemas/bg/calculo-dados-biologia.js', 'esquemas/bg/calculo-biologia.js', 'conteudos/bg/energia.js');
  const blocos = M0.obterTema('bg', 'energia').subtemas.flatMap((s) => s.essencial).filter((b) => b.tipo === 'esquema' && IDS.includes(b.id));
  assert.ok(blocos.filter((b) => b.id === 'bg-respiracao').length >= 2);
  assert.ok(blocos.some((b) => b.id === 'bg-estoma'));
  for (const b of blocos) {
    const op = b.opcoes || {};
    const { el } = montar(b.id, op);
    if (b.id === 'bg-respiracao') {
      assert.ok(typeof op.o2 === 'boolean' && ['levedura', 'musculo'].includes(op.organismo), JSON.stringify(op));
      assert.equal(achar(el, 'com O₂').getAttribute('aria-pressed'), String(op.o2));
      assert.equal(achar(el, 'sem O₂').getAttribute('aria-pressed'), String(!op.o2));
      assert.equal(achar(el, op.organismo === 'levedura' ? 'levedura' : 'célula muscular').getAttribute('aria-pressed'), 'true');
    } else {
      assert.deepEqual(Object.keys(op), [], 'bg-estoma sem opções na página: arranca no estado por defeito');
      assert.ok(achar(el, 'luz') || el.querySelectorAll('button').length >= 3);
    }
  }
});
