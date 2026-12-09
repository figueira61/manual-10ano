const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { carregar } = require('./ajuda.js');
const { criarDocumento } = require('./dom-minimo.js');

// Esquemas do tema Distribuição de matéria: bg-seiva (xilema e floema de Münch) e bg-circulacao.
const BASE = ['js/aleatorio.js', 'esquemas/bg/calculo-dados-biologia.js', 'esquemas/bg/calculo-biologia.js', 'js/nucleo.js',
  'esquemas/nucleo/controlos.js', 'esquemas/nucleo/figura.js'];
const IDS = ['bg-seiva', 'bg-circulacao'];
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

const TRANSP = ['baixa', 'media', 'alta'];
const NOME_TRANSP = { baixa: 'baixa', media: 'média', alta: 'alta' };
// Cenários do floema: botão, fonte, dreno (nomes do catálogo ou { orgao, altura }).
const CENARIOS = [
  ['folha adulta → raiz', 'folha-adulta', 'raiz'],
  ['folha adulta → tubérculo', 'folha-adulta', 'tuberculo'],
  ['folha adulta → gomo apical', 'folha-adulta', 'gomo-apical'],
  ['tubérculo → gomo apical', 'tuberculo', 'gomo-apical'],
  ['folha adulta → fruto (abaixo da folha)', { orgao: 'folha adulta', altura: 1 }, { orgao: 'fruto', altura: 0.5 }],
  ['folha adulta → fruto (acima da folha)', { orgao: 'folha adulta', altura: 1 }, { orgao: 'fruto', altura: 1.5 }],
];
const ANIMAIS = [['peixe', 'peixe'], ['anfibio', 'anfíbio'], ['ave', 'ave'], ['mamifero', 'mamífero']];

function estados() {
  const r = [];
  for (const separador of ['xilema', 'floema']) {
    for (const modo of [undefined, 'so-ver']) {
      for (const transpiracao of TRANSP) for (const aguaSolo of [true, false]) r.push(['bg-seiva', { separador, transpiracao, aguaSolo, modo }]);
      for (let c = 0; c < CENARIOS.length; c++) r.push(['bg-seiva', { separador, cenario: c, modo }]);
    }
  }
  for (const [animal] of ANIMAIS) for (const modo of [undefined, 'so-ver']) r.push(['bg-circulacao', { animal, modo }]);
  return r;
}

test('Distribuição de matéria: o id dá o caminho do ficheiro e os esquemas ficam registados', () => {
  const M = carregar('js/nucleo.js');
  for (const id of IDS) {
    assert.equal(M.ficheiroEsquema('bg', id), ficheiro(id));
    assert.ok(fs.existsSync(path.join(__dirname, '..', ficheiro(id))), id);
  }
  for (const id of IDS) assert.ok(montar(id, {}).M.esquemas.obter(id), id);
});

// ---------------------------------------------------------------- seiva: xilema

test('bg-seiva, «Xilema»: transpiração alta dá tensão e velocidade maiores do que baixa (texto igual a subidaSeiva)', () => {
  const { M, el } = montar('bg-seiva', {});
  assert.equal(achar(el, 'Xilema').getAttribute('aria-selected'), 'true');
  assert.equal(achar(el, 'Floema (Münch)').getAttribute('aria-selected'), 'false');
  const lido = {};
  for (const t of TRANSP) {
    botao(el, 'transpiração ' + NOME_TRANSP[t]);
    const r = M.biologia.subidaSeiva({ transpiracao: t, aguaSolo: true });
    assert.equal(valor(el, 'Tensão no xilema'), r.tensao + ' de 3', t);
    assert.equal(valor(el, 'Velocidade da subida'), r.velocidade + ' de 3', t);
    lido[t] = r;
    const barra = comClasse(el, 'seiva-barra-tensao')[0];
    assert.equal(barra.getAttribute('data-nivel'), String(r.tensao));
    assert.equal(comClasse(el, 'seiva-seta-xilema').length, r.velocidade, 'setas = velocidade');
    comClasse(el, 'seiva-seta-xilema').forEach((s) => assert.equal(s.getAttribute('data-sentido'), 'sobe'));
  }
  assert.ok(lido.alta.tensao > lido.baixa.tensao && lido.alta.velocidade > lido.baixa.velocidade);
  assert.ok(ver(el).includes('seiva xilémica (bruta)'));
  assert.ok(/Modelo qualitativo/.test(ver(el)));
});

test('bg-seiva, «Xilema»: de noite (transpiração baixa) com solo húmido mostra a pressão radicular; com transpiração alta não', () => {
  const { M, el } = montar('bg-seiva', {});
  botao(el, 'transpiração baixa');
  assert.equal(M.biologia.subidaSeiva({ transpiracao: 'baixa', aguaSolo: true }).pressaoRadicularRelevante, true);
  assert.equal(valor(el, 'Pressão radicular'), 'relevante');
  assert.equal(comClasse(el, 'seiva-pressao-radicular').length, 1);
  assert.ok(el.querySelector('svg').textContent.includes('pressão radicular'));
  botao(el, 'transpiração alta');
  assert.equal(valor(el, 'Pressão radicular'), 'pouco relevante');
  assert.equal(comClasse(el, 'seiva-pressao-radicular').length, 0);
});

test('bg-seiva, «Xilema»: sem água no solo o fluxo pára (velocidade 0) e a tensão sobe ao máximo, e o texto explica-o', () => {
  const { M, el } = montar('bg-seiva', { transpiracao: 'alta' });
  botao(el, 'sem água');
  const r = M.biologia.subidaSeiva({ transpiracao: 'alta', aguaSolo: false });
  assert.deepEqual([r.tensao, r.velocidade], [3, 0]);
  assert.equal(valor(el, 'Tensão no xilema'), '3 de 3');
  assert.equal(valor(el, 'Velocidade da subida'), '0 de 3');
  assert.equal(comClasse(el, 'seiva-seta-xilema').length, 0);
  assert.ok(/fluxo para/.test(ver(el)) && /tensão/.test(ver(el)));
  botao(el, 'transpiração baixa');
  assert.equal(valor(el, 'Tensão no xilema'), '3 de 3', 'solo seco: tensão máxima mesmo com transpiração baixa');
  assert.equal(valor(el, 'Pressão radicular'), 'pouco relevante');
});

test('bg-seiva, «Xilema»: a subida explica-se pela tensão-coesão-adesão', () => {
  const { el } = montar('bg-seiva', {});
  assert.ok(/tensão-coesão-adesão/.test(ver(el)));
});

// ---------------------------------------------------------------- seiva: floema

test('bg-seiva, «Floema (Münch)»: folha → raiz mostra «desce» (sentidoFloema) e os passos aparecem por ordem', () => {
  const { M, el } = montar('bg-seiva', {});
  botao(el, 'Floema (Münch)');
  assert.equal(achar(el, 'Floema (Münch)').getAttribute('aria-selected'), 'true');
  botao(el, 'folha adulta → raiz');
  assert.equal(M.biologia.sentidoFloema('folha-adulta', 'raiz'), 'desce');
  assert.equal(valor(el, 'Sentido do fluxo'), 'desce');
  assert.equal(valor(el, 'Fonte'), 'folha adulta');
  assert.equal(valor(el, 'Dreno'), 'raiz');
  const passos = comClasse(el, 'floema-passo').map((p) => p.textContent);
  assert.equal(passos.length, 4);
  assert.ok(/sacarose entra/.test(passos[0]) && /transporte ativo/.test(passos[0]), passos[0]);
  assert.ok(/água entra/.test(passos[1]) && /osmose/.test(passos[1]), passos[1]);
  assert.ok(/pressão sobe/.test(passos[2]), passos[2]);
  assert.ok(/dreno/.test(passos[3]) && /descarga|sai/.test(passos[3]), passos[3]);
  assert.ok(passos.every((p, i) => p.startsWith((i + 1) + '. ')), 'numerados por ordem');
  const setas = comClasse(el, 'floema-seta');
  assert.ok(setas.length >= 1);
  setas.forEach((s) => assert.equal(s.getAttribute('data-sentido'), 'desce'));
  assert.ok(ver(el).includes('seiva floémica (elaborada)'));
  assert.ok(/Modelo qualitativo/.test(ver(el)));
});

test('bg-seiva, «Floema (Münch)»: todos os cenários oferecidos são pares válidos e o sentido vem de sentidoFloema', () => {
  const { M, el } = montar('bg-seiva', { separador: 'floema' });
  const botoes = el.querySelectorAll('button.seiva-cenario');
  assert.equal(botoes.length, CENARIOS.length);
  for (const [txt, f, d] of CENARIOS) {
    botao(el, txt);
    const esperado = M.biologia.sentidoFloema(f, d); // não lança: par válido
    assert.equal(valor(el, 'Sentido do fluxo'), esperado, txt);
    comClasse(el, 'floema-seta').forEach((s) => assert.equal(s.getAttribute('data-sentido'), esperado, txt));
    // a posição desenhada do dreno em relação à fonte é coerente com o sentido
    const yf = Number(comClasse(el, 'floema-fonte')[0].getAttribute('data-y'));
    const yd = Number(comClasse(el, 'floema-dreno')[0].getAttribute('data-y'));
    assert.equal(yd > yf ? 'desce' : 'sobe', esperado, txt + ': desenho');
  }
  const textos = Array.from(botoes).map((b) => b.textContent);
  assert.ok(!textos.some((t) => /^(raiz|fruto|gomo apical) → |tubérculo → raiz|→ folha/.test(t)), textos.join());
  assert.throws(() => M.biologia.sentidoFloema('raiz', 'folha-adulta'));
});

test('bg-seiva, «Floema (Münch)»: fruto abaixo ou acima da folha usa alturas explícitas e dá desce ou sobe', () => {
  const { el } = montar('bg-seiva', { separador: 'floema' });
  botao(el, 'fruto (abaixo da folha)');
  assert.equal(valor(el, 'Sentido do fluxo'), 'desce');
  assert.equal(valor(el, 'Dreno'), 'fruto');
  botao(el, 'fruto (acima da folha)');
  assert.equal(valor(el, 'Sentido do fluxo'), 'sobe');
});

test('bg-seiva, modo so-ver: sem controlos, sem níveis, sem sentidos e sem passos', () => {
  for (const separador of ['xilema', 'floema']) {
    const { el } = montar('bg-seiva', { separador, modo: 'so-ver', cenario: 0 });
    const tudo = ver(el) + ' ' + rotulosAria(el);
    assert.equal(el.querySelectorAll('button').length, 0, separador);
    assert.equal(comClasse(el, 'seiva-seta-xilema').length + comClasse(el, 'floema-seta').length + comClasse(el, 'seiva-barra-tensao').length, 0, separador);
    assert.ok(!/desce|sobe|\d de 3|Tensão|Velocidade|fonte|dreno|transporte ativo|osmose/i.test(tudo), separador + ': ' + tudo);
    assert.ok(el.querySelector('svg').getAttribute('role') === 'img');
  }
});

test('bg-seiva: os dois separadores funcionam pelo teclado (botões e esquema) e cima e baixo mudam a transpiração ou o cenário', () => {
  const { el } = montar('bg-seiva', {});
  const bx = achar(el, 'Xilema'), bf = achar(el, 'Floema (Münch)');
  tecla(bx.parentNode, 'ArrowRight');
  assert.equal(bf.getAttribute('aria-selected'), 'true');
  tecla(bf.parentNode, 'ArrowLeft');
  assert.equal(bx.getAttribute('aria-selected'), 'true');
  tecla(bx.parentNode, 'End');
  assert.equal(bf.getAttribute('aria-selected'), 'true');
  tecla(bf.parentNode, 'Home');
  assert.equal(bx.getAttribute('aria-selected'), 'true');
  const svg = el.querySelector('svg');
  assert.equal(svg.getAttribute('tabindex'), '0');
  const antes = valor(el, 'Tensão no xilema');
  tecla(svg, 'ArrowDown'); tecla(svg, 'ArrowDown'); tecla(svg, 'ArrowDown');
  assert.notEqual(valor(el, 'Tensão no xilema'), antes);
  tecla(svg, 'ArrowRight');
  assert.equal(bf.getAttribute('aria-selected'), 'true');
  const sentido0 = valor(el, 'Fonte') + valor(el, 'Dreno');
  tecla(svg, 'ArrowDown');
  assert.notEqual(valor(el, 'Fonte') + valor(el, 'Dreno'), sentido0);
  tecla(svg, 'ArrowLeft');
  assert.equal(bx.getAttribute('aria-selected'), 'true');
  tecla(svg, 's');
  assert.equal(valor(el, 'Velocidade da subida').startsWith('0'), true, 's alterna a água no solo');
});

// ---------------------------------------------------------------- circulação

test('bg-circulacao: para cada um dos 4 animais o texto é o de tipoCirculacao, percursoSangue e passagensCoracao', () => {
  const { M, el } = montar('bg-circulacao', {});
  for (const [id, nome] of ANIMAIS) {
    botao(el, nome);
    const t = M.biologia.tipoCirculacao(id);
    assert.equal(valor(el, 'Circulação'), t.circulacao, id);
    assert.equal(valor(el, 'Sistema'), t.sistema, id);
    assert.equal(valor(el, 'Aurículas'), String(t.auriculas), id);
    assert.equal(valor(el, 'Ventrículos'), String(t.ventriculos), id);
    assert.equal(valor(el, 'Passagens pelo coração'), String(M.biologia.passagensCoracao(id)), id);
    assert.equal(valor(el, 'Percurso'), M.biologia.percursoSangue(id).join(' → '), id);
    assert.equal(valor(el, 'Mistura de sangue'), t.mistura ? 'sim, no ventrículo' : 'não', id);
    assert.ok(el.querySelector('p.esq-resumo').textContent.includes(t.circulacao), id);
    assert.equal(comClasse(el, 'circ-camara').filter((c) => c.getAttribute('data-tipo') === 'auricula').length, t.auriculas, id);
    assert.equal(comClasse(el, 'circ-camara').filter((c) => c.getAttribute('data-tipo') === 'ventriculo').length, t.ventriculos, id);
  }
  assert.deepEqual(ANIMAIS.map(([id]) => M.biologia.tipoCirculacao(id).circulacao), ['simples', 'dupla incompleta', 'dupla completa', 'dupla completa']);
});

test('bg-circulacao: o anfíbio mostra onde se mistura o sangue (ventrículo) e os outros não', () => {
  const { el } = montar('bg-circulacao', { animal: 'anfibio' });
  assert.equal(comClasse(el, 'circ-mistura').length, 1);
  assert.ok(el.querySelector('svg').textContent.includes('mistura'));
  assert.ok(ver(el).includes('sangue misturado'));
  assert.equal(comClasse(el, 'circ-mistura')[0].getAttribute('data-camara'), 'ventriculo');
  for (const [id, nome] of ANIMAIS.filter(([i]) => i !== 'anfibio')) {
    botao(el, nome);
    assert.equal(comClasse(el, 'circ-mistura').length, 0, id);
    assert.ok(!ver(el).includes('sangue misturado'), id);
  }
});

test('bg-circulacao: no mamífero e na ave a artéria pulmonar tem a cor de sangue venoso e as veias pulmonares a de arterial', () => {
  for (const animal of ['mamifero', 'ave']) {
    const { M, el } = montar('bg-circulacao', { animal });
    const vaso = (id) => comClasse(el, 'circ-vaso').find((v) => v.getAttribute('data-vaso') === id);
    for (const id of ['arteria-pulmonar', 'veias-pulmonares', 'aorta', 'veias-cavas']) {
      const v = vaso(id);
      assert.ok(v, animal + ' ' + id);
      const tipo = M.biologia.tipoSangueVaso(id);
      assert.equal(v.getAttribute('data-sangue'), tipo);
      assert.equal(v.getAttribute('stroke'), tipo === 'venoso' ? 'var(--cor-1)' : 'var(--cor-2)', animal + ' ' + id);
    }
    assert.equal(M.biologia.tipoSangueVaso('arteria-pulmonar'), 'venoso');
    assert.equal(vaso('arteria-pulmonar').getAttribute('stroke'), 'var(--cor-1)');
    assert.equal(vaso('veias-pulmonares').getAttribute('stroke'), 'var(--cor-2)');
    const svgTxt = el.querySelector('svg').textContent;
    for (const t of ['veias cavas', 'artéria', 'pulmonar', 'veias pulmonares', 'aorta', 'venoso', 'arterial']) assert.ok(svgTxt.includes(t), t);
  }
});

test('bg-circulacao: a aurícula direita fica à esquerda de quem olha e o sangue venoso é azul (--cor-1)', () => {
  const { el } = montar('bg-circulacao', { animal: 'mamifero' });
  const cam = (id) => comClasse(el, 'circ-camara').find((c) => c.getAttribute('data-camara') === id);
  assert.ok(Number(cam('auricula-direita').getAttribute('cx')) < Number(cam('auricula-esquerda').getAttribute('cx')));
  assert.ok(Number(cam('ventriculo-direito').getAttribute('cx')) < Number(cam('ventriculo-esquerdo').getAttribute('cx')));
  assert.equal(cam('auricula-direita').getAttribute('fill'), 'var(--cor-1)');
  assert.equal(cam('ventriculo-esquerdo').getAttribute('fill'), 'var(--cor-2)');
});

test('bg-circulacao, modo so-ver: sem controlos, sem tipo de circulação, sem cores do sangue e sem sentidos', () => {
  for (const [id] of ANIMAIS) {
    const { el } = montar('bg-circulacao', { animal: id, modo: 'so-ver' });
    const tudo = ver(el) + ' ' + rotulosAria(el);
    assert.equal(el.querySelectorAll('button').length, 0, id);
    assert.ok(!/simples|dupla|incompleta|completa|mistura|venoso|arterial|aberto|fechado|passagens|percurso|do corpo|dos pulmões|(?<!\p{L})para(?!\p{L})/iu.test(tudo), id + ': ' + tudo);
    assert.equal(comClasse(el, 'circ-seta').length, 0, id);
    assert.equal(comClasse(el, 'circ-mistura').length, 0, id);
    for (const v of comClasse(el, 'circ-vaso')) assert.equal(v.getAttribute('data-sangue'), null, id);
    for (const e of todos(el)) {
      if (!e.getAttribute) continue;
      for (const k of ['fill', 'stroke']) assert.ok(!/--cor-[123]\b/.test(e.getAttribute(k) || ''), id + ' ' + k);
    }
    assert.ok(el.querySelector('svg').getAttribute('role') === 'img');
  }
});

test('bg-circulacao: a escolha do animal funciona pelo teclado (botões e esquema)', () => {
  const { el } = montar('bg-circulacao', {});
  const bs = el.querySelectorAll('button.circ-animal');
  assert.equal(bs.length, 4);
  const barra = bs[0].parentNode;
  assert.equal(bs[0].getAttribute('aria-pressed'), 'true');
  tecla(barra, 'ArrowRight');
  assert.equal(bs[1].getAttribute('aria-pressed'), 'true');
  assert.equal(valor(el, 'Circulação'), 'dupla incompleta');
  tecla(barra, 'End');
  assert.equal(bs[3].getAttribute('aria-pressed'), 'true');
  tecla(barra, 'Home');
  assert.equal(bs[0].getAttribute('aria-pressed'), 'true');
  const svg = el.querySelector('svg');
  assert.equal(svg.getAttribute('tabindex'), '0');
  tecla(svg, 'ArrowRight'); tecla(svg, 'ArrowRight');
  assert.equal(valor(el, 'Circulação'), 'dupla completa');
  tecla(svg, 'ArrowLeft'); tecla(svg, 'ArrowLeft'); tecla(svg, 'ArrowLeft'); tecla(svg, 'ArrowLeft');
  assert.equal(bs[0].getAttribute('aria-pressed'), 'true', 'não passa do primeiro');
  assert.equal(valor(el, 'Circulação'), 'simples');
});

// ---------------------------------------------------------------- comum

test('Distribuição de matéria: os valores iniciais vêm das opções e a mesma semente dá o mesmo estado', () => {
  const a = montar('bg-seiva', { transpiracao: 'alta', aguaSolo: false, separador: 'xilema' });
  assert.equal(valor(a.el, 'Velocidade da subida'), '0 de 3');
  const b = montar('bg-seiva', { separador: 'floema', cenario: 3 });
  assert.equal(valor(b.el, 'Fonte'), 'tubérculo');
  const c = montar('bg-circulacao', { animal: 'ave' });
  assert.equal(valor(c.el, 'Ventrículos'), '2');
  const s1 = montar('bg-seiva', { semente: 11 }), s2 = montar('bg-seiva', { semente: 11 });
  assert.equal(ver(s1.el), ver(s2.el));
  const k1 = montar('bg-circulacao', { semente: 5 }), k2 = montar('bg-circulacao', { semente: 5 });
  assert.equal(ver(k1.el), ver(k2.el));
});

test('Distribuição de matéria: tudo dentro da viewBox, texto de pelo menos 9 e textos sem sobreposições em todos os estados', () => {
  for (const [id, op] of estados()) {
    const { el } = montar(id, op);
    const ctx = id + ' ' + JSON.stringify(op);
    dentroDoViewBox(el, ctx);
    textosLegiveis(el, ctx);
    semTextosSobrepostos(el, ctx);
    setasForaDosTextos(el, ['seiva-seta-xilema', 'floema-seta', 'circ-seta'], ctx);
  }
});

test('Distribuição de matéria: dentro da viewBox em 2000 sementes, no tema escuro, nos dois modos', () => {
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

test('Distribuição de matéria: sementes diferentes cobrem vários estados (seiva e os 4 animais)', () => {
  const vistos = new Set();
  preparar('bg-seiva');
  let M = globalThis.Manual;
  for (let semente = 1; semente <= 300; semente++) {
    const el = document.createElement('div');
    M.esquemas.obter('bg-seiva').montar(el, { semente });
    vistos.add(el.querySelector('p.esq-resumo').textContent);
  }
  assert.ok(vistos.size === 12, 'estados: ' + vistos.size);
  const animais = new Set();
  preparar('bg-circulacao');
  M = globalThis.Manual;
  for (let semente = 1; semente <= 100; semente++) {
    const el = document.createElement('div');
    M.esquemas.obter('bg-circulacao').montar(el, { semente });
    animais.add(valor(el, 'Animal') + valor(el, 'Circulação') + valor(el, 'Ventrículos') + valor(el, 'Aurículas') + valor(el, 'Mistura de sangue'));
  }
  assert.equal(animais.size, 4);
});

test('Distribuição de matéria: sem cores fixas (tema claro e escuro), sem animação e sem valores à mão', () => {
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

test('Distribuição de matéria: botões com a classe botao e aria-pressed (separadores com aria-selected)', () => {
  for (const [id, op] of [['bg-seiva', {}], ['bg-seiva', { separador: 'floema' }], ['bg-circulacao', {}]]) {
    const { el } = montar(id, op);
    const bs = el.querySelectorAll('button');
    assert.ok(bs.length >= 4, id);
    bs.forEach((b) => {
      assert.ok(b.classes.has('botao'), id + ': ' + b.textContent);
      if (b.getAttribute('role') === 'tab') {
        assert.equal(b.getAttribute('aria-pressed'), null);
        assert.ok(['true', 'false'].includes(b.getAttribute('aria-selected')));
      } else assert.ok(b.getAttribute('aria-pressed') !== null, id + ': aria-pressed ' + b.textContent);
      assert.equal(b.type, 'button');
    });
  }
});

test('Distribuição de matéria: destruir limpa ouvintes e conteúdo', () => {
  for (const id of IDS) {
    const m = montar(id, {});
    assert.ok(m.ouvintes() > 0, id);
    m.montado.destruir();
    assert.equal(m.ouvintes(), 0, id);
    assert.equal(ver(m.el), '', id);
  }
});

test('Distribuição de matéria: os estados mudam o resumo (aria-live)', () => {
  const a = montar('bg-seiva', {});
  const antes = a.el.querySelector('p.esq-resumo').textContent;
  botao(a.el, 'transpiração alta');
  assert.notEqual(a.el.querySelector('p.esq-resumo').textContent, antes);
  const b = montar('bg-circulacao', {});
  const antesB = b.el.querySelector('p.esq-resumo').textContent;
  botao(b.el, 'mamífero');
  assert.notEqual(b.el.querySelector('p.esq-resumo').textContent, antesB);
});

test('Distribuição de matéria: fontes vêm de dadosBiologia, artigos e concordâncias do modo so-ver, e a nota da pele no anfíbio', () => {
  const x = montar('bg-seiva', {});
  assert.ok(ver(x.el).includes(x.M.dadosBiologia.fontes.seiva));
  assert.ok(/^Modelo baseado em/.test(x.M.dadosBiologia.fontes.seiva) && !/consultad/.test(x.M.dadosBiologia.fontes.seiva));
  const f = montar('bg-seiva', { separador: 'floema' });
  assert.ok(ver(f.el).includes(f.M.dadosBiologia.fontes.floema));
  assert.equal(ver(f.el).split('Hipótese').length, 1);
  const resumo = (op) => montar('bg-seiva', Object.assign({ separador: 'floema', modo: 'so-ver' }, op)).el.querySelector('p.esq-resumo').textContent;
  assert.ok(resumo({ cenario: 0 }).includes('a folha adulta e a raiz, ligadas'), resumo({ cenario: 0 }));
  assert.ok(resumo({ cenario: 3 }).includes('com o tubérculo e o gomo apical, ligados'), resumo({ cenario: 3 }));
  assert.ok(resumo({ cenario: 4 }).includes('o fruto, ligados'));
  assert.ok(/de uma ave/.test(montar('bg-circulacao', { animal: 'ave', modo: 'so-ver' }).el.querySelector('p.esq-resumo').textContent));
  const an = montar('bg-circulacao', { animal: 'anfibio' });
  assert.ok(/pele também oxigena/.test(ver(an.el)) && /aurícula direita/.test(ver(an.el)));
  assert.equal(an.M.biologia.percursoSangue('anfibio')[5], 'aurícula direita');
});
