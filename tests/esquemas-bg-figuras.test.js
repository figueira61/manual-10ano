const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { carregar } = require('./ajuda.js');
const { criarDocumento } = require('./dom-minimo.js');

// Figuras explodidas de Geologia (esquemas/bg/fig-*.js).
const BASE = ['esquemas/bg/calculo-dados-geologia.js', 'js/nucleo.js', 'esquemas/nucleo/controlos.js', 'esquemas/nucleo/figura.js'];

const ROTULOS = {
  'fig-subsistemas': ['Atmosfera', 'Geosfera', 'Hidrosfera', 'Biosfera', 'Seta de interação'],
  'fig-vulcao': ['Cone vulcânico', 'Cone adventício', 'Câmara magmática', 'Chaminé principal', 'Chaminé secundária',
    'Cratera', 'Escoada de lava', 'Nuvem de piroclastos', 'Fumarola'],
  'fig-interior-terra': ['Crosta continental', 'Crosta oceânica', 'Manto superior', 'Manto inferior', 'Núcleo externo',
    'Núcleo interno', 'Descontinuidade de Mohorovičić', 'Descontinuidade de Gutenberg', 'Descontinuidade de Lehmann'],
  'fig-interior-terra-fisico': ['Litosfera', 'Astenosfera', 'Mesosfera', 'Núcleo externo', 'Núcleo interno'],
  'fig-dorsal-subduccao': ['Dorsal com rifte', 'Crosta oceânica nova', 'Placa em subducção', 'Fossa', 'Arco vulcânico', 'Plano de Benioff'],
};
const IDS = Object.keys(ROTULOS);

function montar(id, opcoes, largura) {
  globalThis.document = criarDocumento();
  const criados = [];
  const cria = document.createElement;
  const criaNS = document.createElementNS;
  document.createElement = (t) => { const e = cria(t); criados.push(e); return e; };
  document.createElementNS = (n, t) => { const e = criaNS(n, t); criados.push(e); return e; };
  const M = carregar(...BASE, M_FICHEIRO(id));
  const el = document.createElement('div');
  if (largura) el.clientWidth = largura;
  const montado = M.esquemas.obter(id).montar(el, opcoes || {});
  const ouvintes = () => criados.reduce((n, e) => n + Object.values(e.ouvintes).reduce((a, l) => a + l.length, 0), 0);
  return { M, el, montado, ouvintes };
}
// O id de cada figura dá o caminho do ficheiro, como em Manual.ficheiroEsquema('bg', id).
function M_FICHEIRO(id) { return 'esquemas/bg/' + id + '.js'; }

const ver = (el) => el.textContent;
const fonte = (id) => fs.readFileSync(path.join(__dirname, '..', M_FICHEIRO(id)), 'utf8');
const partesDe = (el) => Array.from(el.querySelectorAll('g')).filter((g) => g.classes.has('figura-parte'));
const porClasse = (el, tag, c) => Array.from(el.querySelectorAll(tag)).filter((e) => e.classes.has(c));
function botao(el, txt) { const b = Array.from(el.querySelectorAll('button')).find((x) => x.textContent.includes(txt)); assert.ok(b, txt); b.click(); }

// Pontos (absolutos) de um caminho com M, L, H, V e Z.
function pontos(d) {
  const pts = [];
  let cx = 0, cy = 0;
  assert.ok(!/[a-y]/.test(d.replace(/[eE][-+]?\d/g, '')), 'só comandos absolutos M L H V Z: ' + d);
  (d.match(/[MLHVZ][^MLHVZ]*/g) || []).forEach((seg) => {
    if (seg[0] === 'Z') return;
    const v = seg.slice(1).trim().split(/[\s,]+/).filter(Boolean).map(Number);
    if (seg[0] === 'H') cx = v[0]; else if (seg[0] === 'V') cy = v[0];
    else { for (let k = 0; k + 1 < v.length; k += 2) { cx = v[k]; cy = v[k + 1]; pts.push([cx, cy]); } return; }
    pts.push([cx, cy]);
  });
  pts.forEach(([x, y]) => assert.ok(Number.isFinite(x) && Number.isFinite(y), 'path NaN ' + d));
  return pts;
}

// Caixa (em coordenadas da vista) de tudo o que uma parte (ou o fundo) desenha, com a translação da parte e do corpo
// e com a espessura do traço.
function caixaParte(g, corpo) {
  const t = /translate\((-?[\d.]+) (-?[\d.]+)\) scale\(([\d.]+)\)/.exec(corpo.getAttribute('transform'));
  const [tx, ty, s] = [Number(t[1]), Number(t[2]), Number(t[3])];
  const d = /translate\((-?[\d.]+)px, (-?[\d.]+)px\)/.exec(g.style.transform || 'translate(0px, 0px)');
  const [dx, dy] = [Number(d[1]), Number(d[2])];
  const xs = [], ys = [];
  let m = 0; // meia espessura do traço do elemento atual
  const pt = (x, y) => { xs.push(tx + s * (x + dx - m), tx + s * (x + dx + m)); ys.push(ty + s * (y + dy - m), ty + s * (y + dy + m)); };
  const n = (e, k) => Number(e.getAttribute(k));
  // Traço: o do atributo; sem atributo, o da CSS de .figura-parte (1,5 px; 3 px em foco); o número não tem traço.
  const meioTraco = (e) => {
    if (e.getAttribute('stroke') === 'none' || (e.classes && (e.classes.has('figura-num-fundo') || e.classes.has('figura-num')))) return 0;
    const w = e.getAttribute('stroke-width');
    return (w === null ? 3 : Number(w)) / 2;
  };
  const filhos = (no) => (no.childNodes || []).flatMap((c) => [c].concat(filhos(c)));
  let desenhos = 0;
  for (const e of filhos(g)) {
    const tag = String(e.tagName || '').toLowerCase();
    if (['circle', 'ellipse', 'line', 'rect', 'path', 'text', 'polygon', 'polyline'].includes(tag)) desenhos++;
    if (tag === 'polygon' || tag === 'polyline') assert.fail('use path em vez de ' + tag);
    if (typeof e.getAttribute !== 'function') continue;
    m = tag === 'text' || tag === 'tspan' ? 0 : meioTraco(e);
    if (tag === 'circle') { const r = n(e, 'r'); pt(n(e, 'cx') - r, n(e, 'cy') - r); pt(n(e, 'cx') + r, n(e, 'cy') + r); }
    else if (tag === 'ellipse') { pt(n(e, 'cx') - n(e, 'rx'), n(e, 'cy') - n(e, 'ry')); pt(n(e, 'cx') + n(e, 'rx'), n(e, 'cy') + n(e, 'ry')); }
    else if (tag === 'line') { pt(n(e, 'x1'), n(e, 'y1')); pt(n(e, 'x2'), n(e, 'y2')); }
    else if (tag === 'rect') { pt(n(e, 'x'), n(e, 'y')); pt(n(e, 'x') + n(e, 'width'), n(e, 'y') + n(e, 'height')); }
    else if (tag === 'path') pontos(e.getAttribute('d')).forEach(([x, y]) => pt(x, y));
    else if (tag === 'text') {
      const x = n(e, 'x'), y = n(e, 'y'), tam = n(e, 'font-size') || 10;
      const w = e.textContent.length * tam * 0.6, a = e.getAttribute('text-anchor');
      const [esq, dir] = a === 'end' ? [x - w, x] : a === 'middle' ? [x - w / 2, x + w / 2] : [x, x + w];
      pt(esq, y - tam); pt(dir, y + tam * 0.25);
    }
  }
  assert.ok(desenhos > 0, 'a parte desenha alguma coisa');
  return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
}

test('figuras de Geologia: o id dá o caminho do ficheiro (Manual.ficheiroEsquema)', () => {
  const M = carregar('js/nucleo.js');
  for (const id of IDS) {
    assert.equal(M.ficheiroEsquema('bg', id), M_FICHEIRO(id));
    assert.ok(fs.existsSync(path.join(__dirname, '..', M_FICHEIRO(id))), id);
  }
});

test('figuras de Geologia: número exato de peças legendadas, cada legenda no texto e no texto alternativo', () => {
  const contagem = { 'fig-subsistemas': 5, 'fig-vulcao': 9, 'fig-interior-terra': 9, 'fig-interior-terra-fisico': 5, 'fig-dorsal-subduccao': 6 };
  for (const id of IDS) {
    const { el } = montar(id, {});
    const partes = partesDe(el);
    assert.equal(partes.length, contagem[id], id);
    assert.equal(ROTULOS[id].length, contagem[id], id);
    ROTULOS[id].forEach((r, i) => {
      assert.ok(ver(el).includes((i + 1) + '. ' + r), id + ': legenda ' + r);
      assert.equal(partes[i].getAttribute('aria-label'), r + ', parte ' + (i + 1), id + ': texto alternativo ' + r);
    });
  }
});

test('figuras de Geologia: montam e desmontam sem ouvintes', () => {
  for (const id of IDS) {
    const { montado, ouvintes } = montar(id, {});
    assert.ok(ouvintes() > 0, id + ': tem ouvintes ativos');
    montado.destruir();
    assert.equal(ouvintes(), 0, id + ': zero ouvintes depois de destruir');
  }
});

test('figuras de Geologia: cada peça tem descrição; ao focar, a descrição aparece em texto', () => {
  for (const id of IDS) {
    const { el } = montar(id, {});
    partesDe(el).forEach((g, i) => {
      g.dispatch('click', { target: g });
      const p = Array.from(el.querySelectorAll('p')).find((x) => x.classes.has('figura-descricao'));
      assert.ok(p.textContent.startsWith((i + 1) + '. ' + ROTULOS[id][i] + ': '), id + ' ' + p.textContent);
      assert.ok(p.textContent.length > ROTULOS[id][i].length + 40, id + ': descrição curta demais em ' + ROTULOS[id][i]);
      assert.ok(!/NaN|undefined|null/.test(p.textContent), id + ' ' + p.textContent);
    });
  }
});

test('figuras de Geologia: cores só do tema (variáveis CSS), sem cores fixas', () => {
  for (const id of IDS) {
    const f = fonte(id);
    assert.ok(!/#[0-9a-fA-F]{3,6}\b/.test(f), id + ': cor hexadecimal');
    assert.ok(!/rgba?\(|hsla?\(/.test(f), id + ': cor rgb/hsl');
    assert.ok(!/['"](white|black|red|blue|green|gray|grey|orange|brown|yellow)['"]/.test(f), id + ': cor com nome');
    assert.match(f, /var\(--/, id);
    assert.ok(!/var\(--(errado|certo)/.test(f), id + ': --errado/--certo são cores de feedback, não de desenho');
  }
});

test('figuras de Geologia: pelo teclado (Enter e espaço) cada peça mostra a sua descrição; Esc tira o foco', () => {
  for (const id of IDS) {
    const { el, montado } = montar(id, {});
    const desc = () => Array.from(el.querySelectorAll('p')).find((x) => x.classes.has('figura-descricao')).textContent;
    partesDe(el).forEach((g, i) => {
      assert.equal(g.getAttribute('tabindex'), '0', id + ': peça focável');
      g.dispatch('keydown', { key: i % 2 ? ' ' : 'Enter', preventDefault() {} });
      assert.ok(desc().startsWith((i + 1) + '. ' + ROTULOS[id][i] + ': '), id + ' ' + desc());
      assert.ok(g.classes.has('figura-foco'));
    });
    el.querySelectorAll('div')[0].dispatch('keydown', { key: 'Escape', preventDefault() {}, stopPropagation() {} });
    assert.equal(montado.estado(), 'montada');
    assert.equal(desc(), '');
  }
});

// Todas as figuras explodidas do manual (Geologia e FQ A): nenhuma legenda lateral é cortada com reticências.
test('figuras (bg e fqa): nenhuma legenda lateral é cortada; as compridas quebram em duas linhas completas', () => {
  const FQA = ['esquemas/fqa/calculo-dados.js', 'esquemas/fqa/calculo-quimica.js', 'esquemas/fqa/calculo-dados-fisica.js', 'esquemas/fqa/calculo-fisica.js', 'esquemas/mat-a/formatar.js'];
  const figs = fs.readdirSync(path.join(__dirname, '..', 'esquemas/fqa')).filter((f) => /^fig-.*\.js$/.test(f)).map((f) => 'esquemas/fqa/' + f)
    .concat(IDS.map(M_FICHEIRO));
  assert.ok(figs.length >= IDS.length + 5);
  for (const ficheiro of figs) {
    const id = path.basename(ficheiro, '.js');
    for (const largura of [480, 600, 900]) {
      globalThis.document = criarDocumento();
      const M = carregar(...BASE, ...FQA, ficheiro);
      const el = document.createElement('div');
      el.clientWidth = largura;
      M.esquemas.obter(id).montar(el, {});
      const lgs = Array.from(el.querySelectorAll('g')).filter((g) => g.classes.has('figura-legenda'));
      const partes = partesDe(el);
      assert.equal(lgs.length, partes.length, id);
      lgs.forEach((lg, i) => {
        const t = lg.querySelectorAll('text')[0];
        const linhas = Array.from(t.querySelectorAll('tspan'));
        const visivel = linhas.length ? linhas.map((l) => l.textContent).join(' ') : t.textContent;
        const rotulo = partes[i].getAttribute('aria-label').replace(/, parte \d+$/, '');
        assert.ok(!visivel.includes('…'), id + ' ' + largura + ' px: «' + visivel + '»');
        assert.equal(visivel, (i + 1) + '. ' + rotulo, id + ' ' + largura + ' px');
        assert.ok(linhas.length <= 2);
      });
    }
  }
});

test('figuras de Geologia: juntas e separadas, tudo o que se desenha fica dentro da viewBox (600 px e 375 px)', () => {
  for (const id of IDS) {
    for (const largura of [600, 375]) {
      const { el } = montar(id, {}, largura);
      const svg = el.querySelectorAll('svg')[0];
      const corpo = svg.childNodes[1];
      for (const estado of ['montada', 'explodida']) {
        if (estado === 'explodida') botao(el, 'Separar as partes');
        assert.equal(el.querySelectorAll('div')[0].classes.has('figura-explodida'), estado === 'explodida');
        const [, , W, H] = svg.getAttribute('viewBox').split(' ').map(Number);
        assert.equal(W, largura);
        // Limite à direita: o início das linhas de ligação às legendas laterais (lido da figura), ou a largura toda.
        const ligacoes = Array.from(el.querySelectorAll('line')).filter((l) => l.classes.has('figura-ligacao'));
        assert.equal(ligacoes.length > 0, largura >= 480, 'legendas laterais só a partir de 480 px');
        const limite = ligacoes.length ? Math.min(...ligacoes.map((l) => Number(l.getAttribute('x1')))) : W;
        const fundos = Array.from(el.querySelectorAll('g')).filter((g) => g.classes.has('figura-fundo'));
        partesDe(el).concat(fundos).forEach((g) => {
          const c = caixaParte(g, corpo);
          const ctx = id + ' ' + largura + ' px ' + estado + ' ' + (g.getAttribute('aria-label') || 'fundo') + ' ' + JSON.stringify(c);
          assert.ok(c.x0 >= 0 && c.y0 >= 0 && c.y1 <= H, ctx);
          assert.ok(c.x1 <= limite, ctx);
        });
      }
    }
  }
});

// ---------------------------------------------------------------- fig-interior-terra
const centroDe = (el) => pontos(porClasse(el, 'path', 'camada-nucleo-interno')[0].getAttribute('d'))[0];
const raios = (el, c, cls) => pontos(porClasse(el, 'path', cls)[0].getAttribute('d')).map(([x, y]) => Math.hypot(x - c[0], y - c[1]));

test('fig-interior-terra: camadas à escala (Gutenberg e Lehmann) e crosta continental mais espessa do que a oceânica', () => {
  const { el, M } = montar('fig-interior-terra', {});
  const D = M.dadosGeologia;
  const c = centroDe(el);
  const R = D.camadas.raioKm;
  const sup = Math.max(...raios(el, c, 'camada-crosta-oceanica'));
  const gut = raios(el, c, 'limite-gutenberg');
  const leh = raios(el, c, 'limite-lehmann');
  gut.forEach((r) => assert.ok(Math.abs(r / sup - (R - D.descontinuidades.gutenberg) / R) < 0.02, 'Gutenberg r/R = ' + r / sup));
  leh.forEach((r) => assert.ok(Math.abs(r / sup - (R - D.descontinuidades.lehmann) / R) < 0.02, 'Lehmann r/R = ' + r / sup));
  // manto superior/inferior à escala
  const mi = Math.max(...raios(el, c, 'camada-manto-inferior'));
  assert.ok(Math.abs(mi / sup - (R - D.camadas.mantoSuperiorKm) / R) < 0.02, 'manto inferior r/R = ' + mi / sup);
  // Moho: mais funda sob os continentes do que sob os oceanos
  const espessura = (cls) => { const r = raios(el, c, cls); return Math.max(...r) - Math.min(...r); };
  assert.ok(espessura('camada-crosta-continental') > 1.5 * espessura('camada-crosta-oceanica'));
  const moho = raios(el, c, 'limite-moho');
  assert.ok(Math.min(...moho) < sup - espessura('camada-crosta-oceanica') + 0.01);
  // as três descontinuidades nos limites certos, por ordem de profundidade
  assert.ok(Math.max(...moho) < sup && Math.min(...moho) > Math.max(...gut) && Math.min(...gut) > Math.max(...leh));
});

test('fig-interior-terra e fig-interior-terra-fisico: os valores em km vêm de Manual.dadosGeologia', () => {
  for (const id of ['fig-interior-terra', 'fig-interior-terra-fisico']) {
    assert.ok(!/\b(2900|5150|6371|670|350|250)\b/.test(fonte(id)), id + ': valor de Geologia escrito à mão');
    assert.match(fonte(id), /Manual\.dadosGeologia/);
  }
  const textoFocado = (id, k) => {
    const { el } = montar(id, {});
    const g = partesDe(el)[k];
    g.dispatch('click', { target: g });
    return Array.from(el.querySelectorAll('p')).find((x) => x.classes.has('figura-descricao')).textContent;
  };
  assert.match(textoFocado('fig-interior-terra', 7), /2900 km/);
  assert.match(textoFocado('fig-interior-terra', 8), /5150 km/);
  assert.match(textoFocado('fig-interior-terra', 6), /5–10 km.*30–70 km|30–70 km.*5–10 km/);
  assert.match(textoFocado('fig-interior-terra', 5), /6371 km/);
  assert.match(textoFocado('fig-interior-terra-fisico', 1), /100 km até cerca de 250–350 km/);
  assert.match(textoFocado('fig-interior-terra-fisico', 3), /líquido/);
  assert.match(textoFocado('fig-interior-terra-fisico', 4), /sólido/);
});

test('fig-interior-terra-fisico: núcleos à escala; litosfera por cima da astenosfera e esta por cima da mesosfera', () => {
  const { el, M } = montar('fig-interior-terra-fisico', {});
  const D = M.dadosGeologia;
  const c = centroDe(el);
  const R = D.camadas.raioKm;
  const sup = Math.max(...raios(el, c, 'camada-litosfera'));
  const ext = Math.max(...raios(el, c, 'camada-nucleo-externo'));
  const int = Math.max(...raios(el, c, 'camada-nucleo-interno'));
  assert.ok(Math.abs(ext / sup - (R - D.descontinuidades.gutenberg) / R) < 0.02, 'núcleo externo r/R = ' + ext / sup);
  assert.ok(Math.abs(int / sup - (R - D.descontinuidades.lehmann) / R) < 0.02, 'núcleo interno r/R = ' + int / sup);
  // pontos arredondados a 0,01 px: tolerância de 0,05 px nos raios
  const lito = raios(el, c, 'camada-litosfera'), asteno = raios(el, c, 'camada-astenosfera'), meso = raios(el, c, 'camada-mesosfera');
  assert.ok(Math.min(...lito) >= Math.max(...asteno) - 0.05 && Math.min(...asteno) >= Math.max(...meso) - 0.05);
  assert.ok(Math.min(...meso) >= ext - 0.05);
});

// ---------------------------------------------------------------- fig-dorsal-subduccao
test('fig-dorsal-subduccao: dorsal → fossa → arco; a placa engrossa ao afastar-se da dorsal e mergulha sob a placa cavalgante', () => {
  const { el } = montar('fig-dorsal-subduccao', {});
  const xs = (cls) => pontos(porClasse(el, 'path', cls)[0].getAttribute('d')).map((p) => p[0]);
  const rifte = pontos(porClasse(el, 'path', 'rifte')[0].getAttribute('d'));
  const fossa = pontos(porClasse(el, 'path', 'fossa')[0].getAttribute('d'));
  const fundoFossa = fossa.reduce((a, p) => (p[1] > a[1] ? p : a));
  const vulcoes = porClasse(el, 'path', 'vulcao').map((v) => pontos(v.getAttribute('d')));
  assert.ok(vulcoes.length >= 1);
  const xRifte = (Math.min(...rifte.map((p) => p[0])) + Math.max(...rifte.map((p) => p[0]))) / 2;
  assert.ok(xRifte < fundoFossa[0], 'a dorsal fica antes da fossa');
  vulcoes.forEach((v) => assert.ok(Math.min(...v.map((p) => p[0])) > fundoFossa[0] + 20, 'o arco fica na placa cavalgante, para lá da fossa'));
  // a placa cavalgante cobre o arco e fica do lado da fossa oposto à dorsal
  assert.ok(Math.min(...xs('placa-cavalgante')) >= fundoFossa[0] - 0.01);
  // espessura da placa oceânica: mais fina junto à dorsal
  const esp = porClasse(el, 'line', 'espessura').map((l) => ({ x: Number(l.getAttribute('x1')), h: Number(l.getAttribute('y2')) - Number(l.getAttribute('y1')) }))
    .sort((a, b) => a.x - b.x);
  assert.ok(esp.length >= 3);
  for (let k = 1; k < esp.length; k++) assert.ok(esp[k].h > esp[k - 1].h, 'engrossa: ' + JSON.stringify(esp));
  // idade: a crosta junto à dorsal é a mais nova (cor mais clara), escurece até à fossa
  const faixas = porClasse(el, 'path', 'faixa-idade').map((f) => ({ x: Math.min(...pontos(f.getAttribute('d')).map((p) => p[0])), o: Number(f.getAttribute('fill-opacity')) }))
    .filter((f) => f.x > xRifte).sort((a, b) => a.x - b.x);
  assert.ok(faixas.length >= 3);
  for (let k = 1; k < faixas.length; k++) assert.ok(faixas[k].o > faixas[k - 1].o, 'mais antiga mais longe: ' + JSON.stringify(faixas));
  // o plano de Benioff começa na fossa e desce para o lado da placa cavalgante
  const ben = pontos(porClasse(el, 'path', 'benioff')[0].getAttribute('d'));
  assert.ok(Math.hypot(ben[0][0] - fundoFossa[0], ben[0][1] - fundoFossa[1]) < 8, 'começa na fossa');
  for (let k = 1; k < ben.length; k++) assert.ok(ben[k][0] > ben[k - 1][0] && ben[k][1] > ben[k - 1][1], 'mergulha');
  const sismos = porClasse(el, 'circle', 'foco-sismico');
  assert.ok(sismos.length >= 3);
  // o magma do arco nasce sobre a placa em subducção, a profundidade maior do que a da fossa
  const magma = pontos(porClasse(el, 'path', 'magma-arco')[0].getAttribute('d'));
  assert.ok(Math.max(...magma.map((p) => p[1])) > fundoFossa[1] + 20);
});

// ---------------------------------------------------------------- fig-vulcao
test('fig-vulcao: chaminés a partir da câmara magmática; a secundária chega ao cone adventício, no flanco', () => {
  const { el } = montar('fig-vulcao', {});
  const n = (e, k) => Number(e.getAttribute(k));
  const cam = porClasse(el, 'ellipse', 'camara')[0];
  const dentroCamara = ([x, y]) => ((x - n(cam, 'cx')) / n(cam, 'rx')) ** 2 + ((y - n(cam, 'cy')) / n(cam, 'ry')) ** 2 <= 1.05;
  const base = (cls) => pontos(porClasse(el, 'path', cls)[0].getAttribute('d')).reduce((a, p) => (p[1] > a[1] ? p : a));
  const topo = (cls) => pontos(porClasse(el, 'path', cls)[0].getAttribute('d')).reduce((a, p) => (p[1] < a[1] ? p : a));
  assert.ok(dentroCamara(base('chamine-principal')), 'a chaminé principal sai da câmara');
  assert.ok(dentroCamara(base('chamine-secundaria')), 'a chaminé secundária sai da câmara');
  const cone = pontos(porClasse(el, 'path', 'cone')[0].getAttribute('d'));
  const cumeCone = Math.min(...cone.map((p) => p[1]));
  const crat = pontos(porClasse(el, 'path', 'cratera')[0].getAttribute('d'));
  assert.ok(Math.abs(topo('chamine-principal')[1] - Math.max(...crat.map((p) => p[1]))) < 4, 'a chaminé principal chega ao fundo da cratera');
  const adv = pontos(porClasse(el, 'path', 'cone-adventicio')[0].getAttribute('d'));
  const cumeAdv = adv.reduce((a, p) => (p[1] < a[1] ? p : a));
  assert.ok(cumeAdv[1] > cumeCone + 10, 'o cone adventício fica mais abaixo, no flanco');
  assert.ok(Math.hypot(topo('chamine-secundaria')[0] - cumeAdv[0], topo('chamine-secundaria')[1] - cumeAdv[1]) < 8, 'a secundária chega ao cone adventício');
  // a nuvem de piroclastos fica por cima da cratera; a escoada desce pelo flanco
  const nuvem = porClasse(el, 'circle', 'piroclastos');
  assert.ok(nuvem.length >= 3 && nuvem.every((c) => n(c, 'cy') < cumeCone));
  const lava = pontos(porClasse(el, 'path', 'lava')[0].getAttribute('d'));
  assert.ok(Math.min(...lava.map((p) => p[1])) < cumeCone + 15 && Math.max(...lava.map((p) => p[1])) > cumeCone + 80, 'a escoada desce do cimo ao sopé');
  assert.ok(porClasse(el, 'path', 'fumarola-gases').length >= 2);
});

test('fig-dorsal-subduccao: a dorsal fica debaixo do nível do mar e o continente acima; faixas de idade simétricas', () => {
  const { el } = montar('fig-dorsal-subduccao', {});
  const nivel = pontos(porClasse(el, 'path', 'nivel-mar')[0].getAttribute('d'));
  assert.ok(nivel.every((p) => p[1] === nivel[0][1]), 'nível do mar horizontal');
  const mar = nivel[0][1];
  const rifte = pontos(porClasse(el, 'path', 'rifte')[0].getAttribute('d'));
  assert.ok(Math.min(...rifte.map((p) => p[1])) > mar + 4, 'a crista da dorsal fica debaixo de água');
  porClasse(el, 'path', 'faixa-idade').forEach((f) => assert.ok(Math.min(...pontos(f.getAttribute('d')).map((p) => p[1])) > mar, 'o fundo oceânico fica debaixo de água'));
  const cav = pontos(porClasse(el, 'path', 'placa-cavalgante')[0].getAttribute('d'));
  assert.ok(Math.min(...cav.map((p) => p[1])) < mar - 4, 'o continente sobe acima do nível do mar');
  porClasse(el, 'path', 'vulcao').forEach((v) => assert.ok(Math.max(...pontos(v.getAttribute('d')).map((p) => p[1])) < mar, 'os vulcões do arco estão em terra'));
  // o mar e a placa cavalgante são fundo: não são peças nem se destacam com o arco
  const fundo = Array.from(el.querySelectorAll('g')).find((g) => g.classes.has('figura-fundo'));
  assert.ok(fundo && porClasse(fundo, 'path', 'placa-cavalgante').length === 1 && porClasse(fundo, 'path', 'mar').length === 1);
  const arco = partesDe(el)[4];
  assert.equal(porClasse(arco, 'path', 'placa-cavalgante').length, 0);
  // faixas de idade: à mesma distância do eixo do rifte, a mesma idade (opacidade), dos dois lados
  const xRifte = (Math.min(...rifte.map((p) => p[0])) + Math.max(...rifte.map((p) => p[0]))) / 2;
  const faixas = porClasse(el, 'path', 'faixa-idade').map((f) => {
    const xs = pontos(f.getAttribute('d')).map((p) => p[0]);
    return { d0: Math.min(...xs.map((x) => Math.abs(x - xRifte))), d1: Math.max(...xs.map((x) => Math.abs(x - xRifte))), lado: Math.sign(xs[0] - xRifte), o: Number(f.getAttribute('fill-opacity')) };
  });
  const esq = faixas.filter((f) => f.lado < 0);
  assert.ok(esq.length >= 2);
  esq.forEach((e) => {
    const par = faixas.find((f) => f.lado > 0 && f.d0 === e.d0);
    assert.ok(par, 'faixa simétrica a ' + JSON.stringify(e));
    assert.equal(par.o, e.o, 'mesma idade à mesma distância');
  });
});

test('fig-vulcao: as rochas por baixo do vulcão são fundo, não fazem parte do cone', () => {
  const { el } = montar('fig-vulcao', {});
  const fundo = Array.from(el.querySelectorAll('g')).find((g) => g.classes.has('figura-fundo'));
  assert.ok(fundo && porClasse(fundo, 'rect', 'substrato').length === 1);
  assert.equal(partesDe(el)[0].querySelectorAll('rect').length, 0);
});
