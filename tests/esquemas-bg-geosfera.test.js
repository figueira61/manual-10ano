const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { carregar } = require('./ajuda.js');
const { criarDocumento } = require('./dom-minimo.js');

// Esquemas do tema «Estrutura e dinâmica da geosfera»: bg-vulcao-lava, bg-epicentro, bg-nomograma, bg-ondas e bg-sombra.
const BASE = ['js/aleatorio.js', 'esquemas/bg/calculo-dados-geologia.js', 'esquemas/bg/calculo-geologia.js', 'js/nucleo.js',
  'esquemas/nucleo/controlos.js', 'esquemas/nucleo/figura.js'];
const IDS = ['bg-vulcao-lava', 'bg-epicentro', 'bg-nomograma', 'bg-ondas', 'bg-sombra'];
const ficheiro = (id) => 'esquemas/bg/' + id + '.js';
const fonte = (id) => fs.readFileSync(path.join(__dirname, '..', ficheiro(id)), 'utf8');

// Ambiente do browser simulado: matchMedia (prefers-reduced-motion) e requestAnimationFrame com contagem.
function ambiente(reduzir) {
  const pedidos = [];
  const cancelados = [];
  const ouvintesMq = [];
  const mq = { matches: !!reduzir, media: '(prefers-reduced-motion: reduce)',
    addEventListener(t, fn) { ouvintesMq.push(fn); },
    removeEventListener(t, fn) { const i = ouvintesMq.indexOf(fn); if (i >= 0) ouvintesMq.splice(i, 1); } };
  globalThis.window = {
    matchMedia: (q) => (/reduce/.test(q) ? mq : { matches: false, media: q, addEventListener() {}, removeEventListener() {} }),
  };
  globalThis.requestAnimationFrame = (fn) => { pedidos.push(fn); return pedidos.length; };
  globalThis.cancelAnimationFrame = (id) => { cancelados.push(id); };
  // muda a preferência depois de montar (como o utilizador nas definições do sistema)
  const mudar = (r) => { mq.matches = !!r; ouvintesMq.slice().forEach((fn) => fn({ matches: mq.matches })); };
  return { pedidos, cancelados, mudar, ouvintesMq };
}
function semAmbiente() {
  delete globalThis.window;
  delete globalThis.requestAnimationFrame;
  delete globalThis.cancelAnimationFrame;
}

function montar(id, opcoes) {
  globalThis.document = criarDocumento();
  const criados = [];
  const cria = document.createElement;
  const criaNS = document.createElementNS;
  document.createElement = (t) => { const e = cria(t); criados.push(e); return e; };
  document.createElementNS = (n, t) => { const e = criaNS(n, t); criados.push(e); return e; };
  const M = carregar(...BASE, ficheiro(id));
  const el = document.createElement('div');
  const montado = M.esquemas.obter(id).montar(el, opcoes || {});
  const ouvintes = () => criados.reduce((n, e) => n + Object.values(e.ouvintes).reduce((a, l) => a + l.length, 0), 0);
  return { M, el, montado, ouvintes, criados };
}
const ver = (el) => el.textContent;
const tecla = (alvo, key) => alvo.dispatch('keydown', { key, preventDefault() {}, stopPropagation() {} });
function botao(el, txt) { const b = Array.from(el.querySelectorAll('button')).find((x) => x.textContent.includes(txt)); assert.ok(b, txt); b.click(); return b; }
const valor = (el, rotulo) => {
  const dt = Array.from(el.querySelectorAll('dt')).find((d) => d.textContent === rotulo);
  assert.ok(dt, rotulo);
  return dt.parentNode.childNodes[dt.parentNode.childNodes.indexOf(dt) + 1].textContent;
};
const resumo = (el) => Array.from(el.querySelectorAll('p')).find((p) => p.classes.has('esq-resumo'));
const todos = (no) => (no.childNodes || []).flatMap((c) => [c].concat(todos(c)));
const rotulosAria = (el) => todos(el).filter((n) => typeof n.getAttribute === 'function' && n.getAttribute('aria-label')).map((n) => n.getAttribute('aria-label'));
const comClasse = (el, tag, c) => Array.from(el.querySelectorAll(tag)).filter((x) => x.classes.has(c));
const movimento = (el) => comClasse(el, 'p', 'ondas-movimento')[0].querySelector('span').textContent;
const svgDe = (el, c) => Array.from(el.querySelectorAll('svg')).find((s) => s.classes.has(c));

// Pontos absolutos de um caminho com M, L, H, V e Z (só estes comandos).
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

// Tudo o que se desenha (texto estimado pelo número de caracteres) fica dentro da viewBox; devolve a extensão do desenho.
function dentroDoViewBox(el, ctx) {
  const svgs = el.querySelectorAll('svg');
  assert.ok(svgs.length > 0, ctx + ': tem svg');
  return Array.from(svgs).map((svg) => {
    const [, , W, H] = svg.getAttribute('viewBox').split(' ').map(Number);
    const ext = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity, W, H };
    const pt = (x, y, o) => {
      assert.ok(x >= -0.01 && x <= W + 0.01 && y >= -0.01 && y <= H + 0.01, ctx + ' ' + o + ' (' + x + ', ' + y + ')');
      ext.x0 = Math.min(ext.x0, x); ext.x1 = Math.max(ext.x1, x); ext.y0 = Math.min(ext.y0, y); ext.y1 = Math.max(ext.y1, y);
    };
    const n = (e, k) => Number(e.getAttribute(k));
    for (const e of todos(svg)) {
      const tag = String(e.tagName || '').toLowerCase();
      if (tag === 'polygon' || tag === 'polyline') assert.fail(ctx + ': use path em vez de ' + tag);
      if (tag === 'line') { pt(n(e, 'x1'), n(e, 'y1'), 'line'); pt(n(e, 'x2'), n(e, 'y2'), 'line'); }
      if (tag === 'rect') { pt(n(e, 'x'), n(e, 'y'), 'rect'); pt(n(e, 'x') + n(e, 'width'), n(e, 'y') + n(e, 'height'), 'rect'); }
      if (tag === 'circle') { const r = n(e, 'r'); pt(n(e, 'cx') - r, n(e, 'cy') - r, 'circle'); pt(n(e, 'cx') + r, n(e, 'cy') + r, 'circle'); }
      if (tag === 'path') pontos(e.getAttribute('d')).forEach(([x, y]) => pt(x, y, 'path'));
      if (tag === 'text') {
        const x = n(e, 'x'), y = n(e, 'y'), tam = n(e, 'font-size') || 10;
        const w = e.textContent.length * tam * 0.6, a = e.getAttribute('text-anchor');
        const [esq, dir] = a === 'end' ? [x - w, x] : a === 'middle' ? [x - w / 2, x + w / 2] : [x, x + w];
        pt(esq, y - tam, 'texto «' + e.textContent + '»'); pt(dir, y + tam * 0.25, 'texto «' + e.textContent + '»');
      }
    }
    return ext;
  });
}

// Cores só do tema: nenhum fill/stroke desenhado tem uma cor fixa (só var(--…), none ou currentColor).
function semCoresFixas(el, ctx) {
  for (const e of todos(el)) {
    if (typeof e.getAttribute !== 'function') continue;
    for (const k of ['fill', 'stroke', 'stop-color', 'color']) {
      const v = e.getAttribute(k);
      if (v === null) continue;
      assert.ok(/^(none|currentColor|var\(--[a-z0-9-]+\))$/.test(v), ctx + ': ' + k + '=' + v);
      assert.ok(!/--certo|--errado/.test(v), ctx + ': --certo/--errado só para feedback');
    }
    for (const k of ['fill', 'stroke', 'color', 'background']) {
      const v = e.style && e.style[k];
      if (v) assert.ok(/^(none|currentColor|var\(--[a-z0-9-]+\))$/.test(v), ctx + ': style.' + k + '=' + v);
    }
  }
}

// Estados de cada esquema (para a viewBox, o tema e o tamanho).
function estados(M) {
  const r = [];
  for (const sio2 of [45, 48, 52, 55, 60, 63, 64, 70, 77]) r.push(['bg-vulcao-lava', { sio2 }]);
  for (const passo of [1, 2, 3]) r.push(['bg-epicentro', { passo }]);
  r.push(['bg-epicentro', { modo: 'so-ver' }]);
  r.push(['bg-epicentro', { passo: 3, epicentro: { xKm: 2600, yKm: 1900 } }]);
  for (const [A_mm, dt_s] of [[10, 20], [0.1, 2], [100, 75], [1, 5], [50, 60]]) {
    r.push(['bg-nomograma', { A_mm, dt_s }]);
    r.push(['bg-nomograma', { A_mm, dt_s, modo: 'so-ver' }]);
  }
  for (const tipo of ['P', 'S', 'L', 'R']) for (const fase of [0, 3, 7, 11]) r.push(['bg-ondas', { tipo, fase }]);
  for (let angulo = 0; angulo <= 180; angulo += 5) r.push(['bg-sombra', { angulo }]);
  r.push(['bg-sombra', { angulo: 103 }], ['bg-sombra', { angulo: 142 }], ['bg-sombra', { angulo: 143 }]);
  return r;
}

// ---------------------------------------------------------------- comuns

test('Geosfera: o id dá o caminho do ficheiro (Manual.ficheiroEsquema)', () => {
  const M = carregar('js/nucleo.js');
  for (const id of IDS) {
    assert.equal(M.ficheiroEsquema('bg', id), ficheiro(id));
    assert.ok(fs.existsSync(path.join(__dirname, '..', ficheiro(id))), id);
  }
});

test('Geosfera: os 5 esquemas montam e desmontam sem ouvintes', () => {
  for (const reduzir of [false, true]) {
    const amb = ambiente(reduzir);
    for (const id of IDS) {
      const { montado, ouvintes, el } = montar(id, {});
      assert.ok(ouvintes() > 0, id + ': tem ouvintes ativos');
      montado.destruir();
      assert.equal(ouvintes(), 0, id + ': zero ouvintes depois de destruir');
      assert.equal(el.childNodes.length, 0, id + ': limpa o elemento');
    }
    if (!reduzir) assert.ok(amb.cancelados.length > 0, 'bg-ondas cancela a animação ao destruir');
  }
  semAmbiente();
});

test('Geosfera: tema escuro sem cores fixas (só variáveis CSS); --certo e --errado não servem para desenhar', () => {
  for (const id of IDS) {
    const f = fonte(id);
    assert.ok(!/#[0-9a-fA-F]{3,6}\b/.test(f), id + ': cor hexadecimal');
    assert.ok(!/rgba?\(|hsla?\(/.test(f), id + ': cor rgb/hsl');
    assert.ok(!/['"](white|black|red|blue|green|gray|grey|orange|brown|yellow)['"]/.test(f), id + ': cor com nome');
    assert.ok(!/--certo|--errado/.test(f), id + ': --certo/--errado');
    assert.match(f, /var\(--/, id);
    if (id !== 'bg-ondas') assert.ok(!/requestAnimationFrame|setInterval|<animate/.test(f), id + ': sem animação');
  }
  const M = carregar(...BASE);
  for (const [id, op] of estados(M)) semCoresFixas(montar(id, op).el, id + ' ' + JSON.stringify(op));
});

test('Geosfera: tudo dentro da viewBox em todos os estados e sem faixas vazias (o desenho ocupa a largura e a altura)', () => {
  const M = carregar(...BASE);
  for (const [id, op] of estados(M)) {
    const ctx = id + ' ' + JSON.stringify(op);
    const { el } = montar(id, op);
    dentroDoViewBox(el, ctx).forEach((e) => {
      assert.ok(e.x0 <= 0.1 * e.W && e.x1 >= 0.9 * e.W, ctx + ': não ocupa a largura (' + e.x0 + '–' + e.x1 + ' de ' + e.W + ')');
      assert.ok(e.y0 <= 0.12 * e.H && e.y1 >= 0.88 * e.H, ctx + ': faixa vazia (' + e.y0 + '–' + e.y1 + ' de ' + e.H + ')');
    });
    assert.ok(!/NaN|undefined|Infinity/.test(ver(el) + rotulosAria(el).join(' ')), ctx + ': NaN no texto');
  }
});

test('Geosfera: SVG com teclas são role="group" (não "img"), focáveis e com instruções no rótulo', () => {
  ambiente(true);
  for (const id of IDS) {
    const { el } = montar(id, {});
    const comTeclas = Array.from(el.querySelectorAll('svg')).filter((s) => (s.ouvintes.keydown || []).length);
    assert.ok(comTeclas.length >= 1, id + ': um SVG responde às setas');
    comTeclas.forEach((svg) => {
      assert.equal(svg.getAttribute('role'), 'group', id);
      assert.equal(svg.getAttribute('tabindex'), '0', id);
      assert.match(svg.getAttribute('aria-label'), /[Ss]etas/, id);
    });
    Array.from(el.querySelectorAll('svg')).forEach((svg) => {
      if (svg.getAttribute('tabindex') !== null) assert.notEqual(svg.getAttribute('role'), 'img', id);
    });
    assert.ok(resumo(el) && resumo(el).getAttribute('aria-live') === 'polite', id + ': resumo aria-live');
  }
  semAmbiente();
});

// ---------------------------------------------------------------- bg-vulcao-lava

test('bg-vulcao-lava: SiO₂ = 70 % dá lava ácida, viscosidade elevada e atividade explosiva', () => {
  const { el } = montar('bg-vulcao-lava', { sio2: 70 });
  const t = ver(el);
  assert.match(t, /ácida/);
  assert.match(t, /viscosidade elevada/);
  assert.match(t, /explosiva/);
  assert.match(valor(el, 'Tipo de lava'), /ácida/);
  assert.match(valor(el, 'Tipo de atividade'), /explosiva/);
  assert.match(valor(el, 'Retenção de gases'), /elevada/);
  assert.match(valor(el, 'Teor de SiO₂'), /70 %/);
  assert.match(resumo(el).textContent, /ácida/);
  assert.doesNotMatch(t, /efusiva/);
});

test('bg-vulcao-lava: SiO₂ = 48 % dá lava básica e atividade efusiva; 58 % dá intermédia e mista', () => {
  const { el } = montar('bg-vulcao-lava', { sio2: 48 });
  assert.match(ver(el), /básica/);
  assert.match(ver(el), /efusiva/);
  assert.match(valor(el, 'Tipo de lava'), /básica/);
  assert.match(valor(el, 'Viscosidade'), /viscosidade baixa/);
  assert.match(valor(el, 'Tipo de atividade'), /efusiva/);
  assert.match(valor(el, 'Forma do edifício'), /escudo/);
  assert.doesNotMatch(ver(el), /explosiva/);
  const m = montar('bg-vulcao-lava', { sio2: 58 }).el;
  assert.match(valor(m, 'Tipo de lava'), /intermédia/);
  assert.match(valor(m, 'Tipo de atividade'), /mista/);
  assert.match(valor(m, 'Forma do edifício'), /estratovulcão/);
});

test('bg-vulcao-lava: limites e temperaturas vêm de Manual.dadosGeologia.lavas; slider e setas mudam a sílica; mostra a fonte', () => {
  assert.ok(!/\b(1200|1000|900|700)\b/.test(fonte('bg-vulcao-lava')), 'temperatura escrita à mão');
  const { el, M } = montar('bg-vulcao-lava', { sio2: 52 });
  const L = M.dadosGeologia.lavas;
  assert.match(valor(el, 'Tipo de lava'), /intermédia/);
  assert.match(valor(el, 'Temperatura típica'), new RegExp(L.intermedia.tempC[0] + '.*' + L.intermedia.tempC[1]));
  const s = el.querySelectorAll('input')[0];
  s.value = '51';
  s.dispatch('input');
  assert.match(valor(el, 'Tipo de lava'), /básica/);
  const svg = el.querySelectorAll('svg')[0];
  for (let k = 0; k < 13; k++) tecla(svg, 'ArrowRight');
  assert.equal(s.value, '64');
  assert.match(valor(el, 'Tipo de lava'), /ácida/);
  const p = Array.from(el.querySelectorAll('p')).find((x) => x.classes.has('vulcao-lava-fonte'));
  assert.equal(p.textContent, M.dadosGeologia.fontes.lavas);
  assert.equal(p.parentNode.tagName, 'DETAILS');
});

// ---------------------------------------------------------------- bg-epicentro

const dist = (a, b) => Math.hypot(a.xKm - b.xKm, a.yKm - b.yKm);

test('bg-epicentro: os círculos têm os raios de distanciaDeSP (S–P lidos em minutos) e a interseção fica a ≤ 2 % do epicentro', () => {
  // leituras a 0,1 min: a interseção afasta-se até ≈ 40 km em configurações mal condicionadas; estas três ficam a ≤ 2 %
  for (const epicentro of [undefined, { xKm: 2000, yKm: 2500 }, { xKm: 3800, yKm: 2400 }]) {
    const { el, M } = montar('bg-epicentro', { passo: 3, epicentro });
    const G = M.geologia;
    const est = comClasse(el, 'circle', 'estacao').map((c) => ({ nome: c.getAttribute('data-estacao'), xKm: Number(c.getAttribute('data-x-km')), yKm: Number(c.getAttribute('data-y-km')), c }));
    assert.equal(est.length, 3);
    const E = epicentro || M.esquemas.obter('bg-epicentro').padrao.epicentro;
    const circulos = comClasse(el, 'path', 'circulo-estacao');
    assert.equal(circulos.length, 3);
    const svg = svgDe(el, 'epicentro-mapa');
    const esc = Number(svg.getAttribute('data-px-por-km'));
    const ds = [];
    for (const s of est) {
      const sp = Math.round(G.spDeDistancia(dist(s, E)) * 10) / 10; // leitura no sismograma, a 0,1 min
      assert.match(ver(el), new RegExp('S–P = ' + String(sp).replace('.', ',') + ' min'));
      const r = G.distanciaDeSP(sp);
      ds.push(r);
      const c = circulos.find((x) => x.getAttribute('data-estacao') === s.nome);
      assert.ok(Math.abs(Number(c.getAttribute('data-raio-km')) - r) < 0.5, s.nome + ': raio ' + c.getAttribute('data-raio-km') + ' ≠ ' + r);
      // o círculo desenhado está mesmo a r da estação
      const cx = Number(s.c.getAttribute('cx')), cy = Number(s.c.getAttribute('cy'));
      pontos(c.getAttribute('d')).forEach(([x, y]) => assert.ok(Math.abs(Math.hypot(x - cx, y - cy) - r * esc) < 0.6, s.nome + ': ponto fora do círculo'));
      assert.ok(valor(el, 'Estação ' + s.nome).includes('≈ ' + (Math.round(r / 10) * 10).toLocaleString('pt-PT') + ' km'), valor(el, 'Estação ' + s.nome));
    }
    const P = comClasse(el, 'path', 'epicentro-intersecao')[0];
    assert.ok(P, 'ponto de interseção');
    const pi = { xKm: Number(P.getAttribute('data-x-km')), yKm: Number(P.getAttribute('data-y-km')) };
    const media = ds.reduce((a, b) => a + b, 0) / 3;
    assert.ok(dist(pi, E) <= 0.02 * media, 'interseção a ' + dist(pi, E).toFixed(1) + ' km do epicentro (média ' + media.toFixed(0) + ' km)');
    assert.match(ver(el), /dromocrónica/);
  }
});

test('bg-epicentro: os passos (botões e setas) revelam S–P, depois as distâncias, depois os círculos', () => {
  const { el } = montar('bg-epicentro', {});
  assert.equal(comClasse(el, 'path', 'circulo-estacao').length, 0);
  assert.equal(comClasse(el, 'path', 'leitura-dromocronica').length, 0);
  assert.match(ver(el), /S–P = \d/);
  botao(el, '2.');
  assert.equal(comClasse(el, 'path', 'leitura-dromocronica').length, 3);
  assert.match(valor(el, 'Estação A'), /km/);
  assert.equal(comClasse(el, 'path', 'circulo-estacao').length, 0);
  const svg = svgDe(el, 'epicentro-mapa');
  tecla(svg, 'ArrowRight');
  assert.equal(comClasse(el, 'path', 'circulo-estacao').length, 3);
  assert.match(resumo(el).textContent, /epicentro/);
  tecla(svg, 'ArrowLeft');
  tecla(svg, 'ArrowLeft');
  assert.equal(comClasse(el, 'path', 'leitura-dromocronica').length, 0);
  const pressionado = Array.from(el.querySelectorAll('button')).filter((b) => b.getAttribute('aria-pressed') === 'true');
  assert.equal(pressionado.length, 1);
  assert.match(pressionado[0].textContent, /^1\./);
  const fonteP = Array.from(el.querySelectorAll('p')).find((x) => x.classes.has('epicentro-fonte'));
  assert.equal(fonteP.textContent, carregar(...BASE).dadosGeologia.fontes.dromocronica);
  assert.equal(fonteP.parentNode.tagName, 'DETAILS');
});

// Palavras e números que dariam a resposta (distância, epicentro, magnitude) num enunciado.
const RESPOSTA_EPICENTRO = /círculo|circunfer|interse|cruzam|raio|epicentro (fica|está|é)|distância (da|de|até|≈|=)|≈\s*\d/i;

test('bg-epicentro em modo «so-ver»: só os dados (estações, sismogramas, S–P, dromocrónica), sem distâncias, círculos nem epicentro', () => {
  for (const epicentro of [undefined, { xKm: 2000, yKm: 2500 }, { xKm: 3800, yKm: 2400 }]) {
    const { el, M } = montar('bg-epicentro', { modo: 'so-ver', epicentro });
    const n = montar('bg-epicentro', { passo: 3, epicentro }).el;
    assert.equal(el.querySelectorAll('button').length, 0);
    assert.equal(comClasse(el, 'path', 'circulo-estacao').length, 0);
    assert.equal(comClasse(el, 'path', 'epicentro-intersecao').length, 0);
    assert.equal(comClasse(el, 'path', 'leitura-dromocronica').length, 0);
    assert.equal(comClasse(el, 'circle', 'estacao').length, 3);
    assert.equal(comClasse(el, 'path', 'curva-p').length, 1);
    assert.match(ver(el), /S–P = \d+(,\d)? min/);
    // a linha da fonte (dados tabelados, com «≈» nos valores de referência) fica de fora
    const fonteP = Array.from(el.querySelectorAll('p')).find((x) => x.classes.has('epicentro-fonte'));
    const texto = [ver(el).replace(fonteP.textContent, '')].concat(rotulosAria(el)).join(' | ');
    assert.doesNotMatch(texto, RESPOSTA_EPICENTRO, texto);
    // nenhum dos raios calculados aparece escrito
    comClasse(n, 'path', 'circulo-estacao').forEach((c) => {
      const r = Math.round(Number(c.getAttribute('data-raio-km')) / 10) * 10;
      const fmt = r.toLocaleString('pt-PT');
      assert.ok(!texto.includes(fmt) && !texto.includes(String(r)), 'raio ' + r + ' no texto');
    });
    assert.ok(!todos(el).some((x) => typeof x.getAttribute === 'function' && (x.getAttribute('data-raio-km') !== null || (x.getAttribute('data-x-km') !== null && !x.classes.has('estacao')))), 'dados da resposta no DOM');
    assert.ok(Array.from(el.querySelectorAll('p')).some((x) => x.classes.has('epicentro-fonte')));
    assert.ok(M);
  }
});

// ---------------------------------------------------------------- bg-nomograma

test('bg-nomograma: A = 10 mm e Δt = 20 s mostram M = magnitudeNomograma(10, 20) arredondada a 0,1; a reta une os pontos certos das três escalas', () => {
  const { el, M } = montar('bg-nomograma', { A_mm: 10, dt_s: 20 });
  const m = Math.round(M.geologia.magnitudeNomograma(10, 20) * 10) / 10;
  const fm = String(m).replace('.', ',');
  assert.match(valor(el, 'Magnitude (leitura)'), new RegExp('^M ≈ ' + fm + '\\b'));
  assert.match(resumo(el).textContent, new RegExp(fm));
  const reta = comClasse(el, 'path', 'reta-nomograma')[0];
  const [[x1, y1], [x2, y2]] = pontos(reta.getAttribute('d'));
  const tick = (c, v) => comClasse(el, 'line', c).find((t) => Number(t.getAttribute('data-valor')) === v);
  const tDt = tick('tick-dt', 20), tA = tick('tick-a', 10);
  assert.ok(tDt && tA, 'marcas de 20 s e de 10 mm');
  assert.ok(Math.abs(x1 - Number(tDt.getAttribute('x2'))) < 0.01 && Math.abs(y1 - Number(tDt.getAttribute('y1'))) < 0.01, 'ponta na escala Δt, em 20 s');
  assert.ok(Math.abs(x2 - Number(tA.getAttribute('x1'))) < 0.01 && Math.abs(y2 - Number(tA.getAttribute('y1'))) < 0.01, 'ponta na escala A, em 10 mm');
  // onde a reta corta a escala do meio: entre as marcas inteiras de M, na posição certa
  const t4 = tick('tick-m', 4), t5 = tick('tick-m', 5);
  const xm = Number(t4.getAttribute('x1'));
  const ym = y1 + ((xm - x1) * (y2 - y1)) / (x2 - x1);
  const mExato = M.geologia.magnitudeNomograma(10, 20);
  const yEsperado = Number(t4.getAttribute('y1')) + (mExato - 4) * (Number(t5.getAttribute('y1')) - Number(t4.getAttribute('y1')));
  assert.ok(Math.abs(ym - yEsperado) < 0.3, 'a reta corta a escala M em ' + ym + ', devia ' + yEsperado);
  // em vários pares, o ponto de corte dá sempre a fórmula
  for (const [A, dt] of [[1, 5], [0.5, 40], [100, 75], [0.1, 2], [20, 10]]) {
    const e = montar('bg-nomograma', { A_mm: A, dt_s: dt }).el;
    const [[a1, b1], [a2, b2]] = pontos(comClasse(e, 'path', 'reta-nomograma')[0].getAttribute('d'));
    const ts = comClasse(e, 'line', 'tick-m');
    const y0 = Number(ts.find((t) => t.getAttribute('data-valor') === '0').getAttribute('y1'));
    const y1m = Number(ts.find((t) => t.getAttribute('data-valor') === '1').getAttribute('y1'));
    const xx = Number(ts[0].getAttribute('x1'));
    const yy = b1 + ((xx - a1) * (b2 - b1)) / (a2 - a1);
    const mLido = (yy - y0) / (y1m - y0);
    assert.ok(Math.abs(mLido - M.geologia.magnitudeNomograma(A, dt)) < 0.02, A + ' mm, ' + dt + ' s: ' + mLido);
  }
});

test('bg-nomograma: sliders e setas mudam Δt (2–75 s) e A; diz que é o nomograma local e que não é a dromocrónica; mostra a fonte', () => {
  const { el, M } = montar('bg-nomograma', {});
  const [sDt, sA] = el.querySelectorAll('input');
  sDt.value = '30';
  sDt.dispatch('input');
  assert.match(valor(el, 'Intervalo S–P (Δt)'), /^30 s/);
  sA.value = sA.max;
  sA.dispatch('input');
  assert.match(valor(el, 'Amplitude máxima (A)'), /^100 mm/);
  const svg = el.querySelectorAll('svg')[0];
  for (let k = 0; k < 80; k++) tecla(svg, 'ArrowRight');
  assert.match(valor(el, 'Intervalo S–P (Δt)'), /^75 s/);
  for (let k = 0; k < 100; k++) tecla(svg, 'ArrowLeft');
  assert.match(valor(el, 'Intervalo S–P (Δt)'), /^2 s/);
  tecla(svg, 'ArrowDown');
  assert.doesNotMatch(valor(el, 'Amplitude máxima (A)'), /^100 mm/);
  assert.match(ver(el), /nomograma local/);
  assert.match(ver(el), /segundos/);
  assert.match(ver(el), /dromocrónica/);
  assert.match(ver(el), /gráficos diferentes/);
  assert.match(ver(el), /10 vezes/);
  const p = Array.from(el.querySelectorAll('p')).find((x) => x.classes.has('nomograma-fonte'));
  assert.equal(p.textContent, M.dadosGeologia.fontes.nomograma);
  assert.equal(p.parentNode.tagName, 'DETAILS');
  // Δt acima do limite do nomograma fica no máximo (não rebenta)
  assert.match(valor(montar('bg-nomograma', { dt_s: 200, A_mm: 1 }).el, 'Intervalo S–P (Δt)'), /^75 s/);
});

const RESPOSTA_MAGNITUDE = /magnitude\s*(≈|=|é|de)\s*\d|M\s*[≈=]\s*\d|\bM ≈|lê-se M|corta a escala/i;

test('bg-nomograma em modo «so-ver»: só as escalas e os dados (A e Δt marcados), sem reta e sem magnitude', () => {
  for (const [A, dt] of [[10, 20], [2, 8], [50, 60]]) {
    const { el, M } = montar('bg-nomograma', { A_mm: A, dt_s: dt, modo: 'so-ver' });
    assert.equal(el.querySelectorAll('input').length, 0);
    assert.equal(el.querySelectorAll('button').length, 0);
    assert.equal(comClasse(el, 'path', 'reta-nomograma').length, 0);
    assert.equal(comClasse(el, 'circle', 'ponto-m').length, 0);
    assert.equal(comClasse(el, 'circle', 'ponto-dt').length, 1);
    assert.equal(comClasse(el, 'circle', 'ponto-a').length, 1);
    const texto = [ver(el)].concat(rotulosAria(el)).join(' | ');
    assert.doesNotMatch(texto, RESPOSTA_MAGNITUDE, texto);
    const m = Math.round(M.geologia.magnitudeNomograma(A, dt) * 10) / 10;
    assert.ok(!texto.includes(String(m).replace('.', ',')) || Number.isInteger(m), 'M = ' + m + ' no texto');
    assert.match(texto, new RegExp(String(dt) + ' s'));
    assert.match(texto, new RegExp(String(A) + ' mm'));
    assert.ok(Array.from(el.querySelectorAll('p')).some((x) => x.classes.has('nomograma-fonte')));
  }
});

// ---------------------------------------------------------------- bg-ondas

const MOVIMENTO = {
  P: [/mesma direção/, /propaga/, /longitudina/, /compress/],
  S: [/perpendicular/, /transversa/, /corte/, /não atravessa(m)? (os )?líquidos|não se propaga(m)? (nos|em) líquidos/],
  L: [/horizonta/, /perpendicular/, /superf/],
  R: [/elíp/, /retrógrad/, /vertical/, /superf/],
};

test('bg-ondas: os 4 tipos de onda descrevem o movimento das partículas', () => {
  ambiente(true);
  for (const [tipo, rx] of Object.entries(MOVIMENTO)) {
    const { el } = montar('bg-ondas', { tipo });
    const mov = movimento(el);
    rx.forEach((r) => assert.match(mov, r, tipo + ': ' + mov));
    assert.match(resumo(el).textContent, new RegExp('^Onda ' + tipo));
    assert.match(el.querySelectorAll('svg')[0].getAttribute('aria-label'), /partículas/);
  }
  // botões e setas mudam o tipo
  const { el } = montar('bg-ondas', {});
  botao(el, 'Onda R');
  assert.match(resumo(el).textContent, /^Onda R/);
  const svg = el.querySelectorAll('svg')[0];
  tecla(svg, 'ArrowUp');
  assert.match(resumo(el).textContent, /^Onda P/);
  semAmbiente();
});

test('bg-ondas: com prefers-reduced-motion não há animação, mas há imagem parada (partículas, trajetória) e texto', () => {
  const amb = ambiente(true);
  for (const tipo of ['P', 'S', 'L', 'R']) {
    const { el } = montar('bg-ondas', { tipo });
    assert.equal(amb.pedidos.length, 0, tipo + ': pediu animação');
    assert.ok(comClasse(el, 'circle', 'particula').length >= 20, tipo + ': partículas desenhadas');
    assert.equal(comClasse(el, 'path', 'trajetoria').length, 1, tipo + ': trajetória da partícula marcada');
    assert.ok(!Array.from(el.querySelectorAll('button')).some((b) => !b.hidden && /Pausar|Animar/.test(b.textContent)), 'sem botão de animação visível');
    assert.match(ver(el), /movimento reduzido/);
    assert.ok(movimento(el).length > 40);
    // o passo a passo (slider de fase) continua a funcionar
    const s = el.querySelectorAll('input')[0];
    const antes = comClasse(el, 'circle', 'particula-destaque')[0].getAttribute('cx') + ',' + comClasse(el, 'circle', 'particula-destaque')[0].getAttribute('cy');
    s.value = '4';
    s.dispatch('input');
    const depois = comClasse(el, 'circle', 'particula-destaque')[0].getAttribute('cx') + ',' + comClasse(el, 'circle', 'particula-destaque')[0].getAttribute('cy');
    assert.notEqual(antes, depois, tipo);
  }
  semAmbiente();
  // sem matchMedia nem requestAnimationFrame (testes, browsers antigos): imagem parada
  const { el } = montar('bg-ondas', {});
  assert.ok(comClasse(el, 'circle', 'particula').length >= 20);
});

test('bg-ondas: sem movimento reduzido anima com requestAnimationFrame, pode pausar e cancela ao destruir', () => {
  const amb = ambiente(false);
  const { el, montado } = montar('bg-ondas', { tipo: 'S' });
  assert.ok(amb.pedidos.length >= 1, 'pediu animação');
  const d = () => comClasse(el, 'circle', 'particula-destaque')[0].getAttribute('cy');
  const a = d();
  amb.pedidos[amb.pedidos.length - 1](0);
  amb.pedidos[amb.pedidos.length - 1](700);
  assert.notEqual(d(), a, 'as partículas mexem-se');
  const b = botao(el, 'Pausar');
  assert.match(b.textContent, /Animar/);
  const n = amb.pedidos.length;
  montado.destruir();
  assert.ok(amb.cancelados.length >= 1 || amb.pedidos.length === n);
  semAmbiente();
});

test('bg-ondas: física do desenho — P longitudinal, S transversal, L horizontal (vista de cima), R elíptica e retrógrada', () => {
  ambiente(true);
  const traj = (tipo) => {
    const { el } = montar('bg-ondas', { tipo });
    const s = el.querySelectorAll('input')[0];
    const pts = [];
    for (let f = 0; f <= Number(s.max); f++) {
      s.value = String(f);
      s.dispatch('input');
      const c = comClasse(el, 'circle', 'particula-destaque')[0];
      pts.push([Number(c.getAttribute('cx')), Number(c.getAttribute('cy'))]);
    }
    return { pts, el };
  };
  const amp = (pts, k) => Math.max(...pts.map((p) => p[k])) - Math.min(...pts.map((p) => p[k]));
  const P = traj('P').pts;
  assert.ok(amp(P, 0) > 4 && amp(P, 1) < 0.01, 'P: só ao longo da propagação');
  const S = traj('S').pts;
  assert.ok(amp(S, 1) > 4 && amp(S, 0) < 0.01, 'S: só perpendicular');
  const Lt = traj('L');
  assert.ok(amp(Lt.pts, 1) > 4 && amp(Lt.pts, 0) < 0.01, 'L: só perpendicular, no plano horizontal');
  assert.match(ver(Lt.el), /vista de cima/);
  const R = traj('R').pts;
  assert.ok(amp(R, 0) > 3 && amp(R, 1) > 3, 'R: elipse');
  // retrógrada: no ponto mais alto da elipse (menor y no SVG) a partícula anda para trás (−x), contra a propagação (+x)
  const iTopo = R.reduce((m, p, i) => (p[1] < R[m][1] ? i : m), 0);
  const seg = R[(iTopo + 1) % R.length];
  const ant = R[(iTopo - 1 + R.length) % R.length];
  assert.ok(seg[0] < ant[0], 'R: no topo move-se contra o sentido de propagação');
  semAmbiente();
});

// ---------------------------------------------------------------- bg-sombra

test('bg-sombra: 120° dá «zona de sombra das P e das S»; 160° dá «P sim, S não»; 60° dá «P sim, S sim»', () => {
  const casos = [[120, /zona de sombra das P e das S/], [160, /P sim, S não/], [60, /P sim, S sim/]];
  for (const [angulo, rx] of casos) {
    const { el } = montar('bg-sombra', { angulo });
    assert.match(resumo(el).textContent, rx, angulo + '°');
    assert.match(valor(el, 'Ondas recebidas'), rx);
    assert.match(el.querySelectorAll('svg')[0].getAttribute('aria-label'), rx);
  }
  const { el, M } = montar('bg-sombra', { angulo: 100 });
  const s = el.querySelectorAll('input')[0];
  s.value = '150';
  s.dispatch('input');
  assert.match(resumo(el).textContent, /P sim, S não/);
  tecla(el.querySelectorAll('svg')[0], 'PageDown');
  assert.equal(s.value, '140');
  assert.match(resumo(el).textContent, /zona de sombra das P e das S/);
  assert.match(ver(el), /núcleo externo/);
  assert.match(ver(el), /líquido/);
  const p = Array.from(el.querySelectorAll('p')).find((x) => x.classes.has('sombra-fonte'));
  assert.equal(p.textContent, M.dadosGeologia.fontes.sombra);
  assert.equal(p.parentNode.tagName, 'DETAILS');
  assert.match(ver(el), /desviadas \(refratadas\) pelo núcleo interno/);
  assert.doesNotMatch(ver(el), /refletidas/);
});

test('bg-sombra: nenhum raio chega dentro da zona de sombra das P; as S não passam o núcleo; o raio refrata em Gutenberg', () => {
  const M = carregar(...BASE);
  const [p0, p1] = M.dadosGeologia.sombra.P;
  for (let angulo = 0; angulo <= 180; angulo++) {
    const { el } = montar('bg-sombra', { angulo });
    const rec = M.geologia.recebeOndas(angulo);
    const raios = (c) => comClasse(el, 'path', c);
    raios('raio-p').concat(raios('raio-s')).forEach((r) => {
      const chega = r.getAttribute('data-chega');
      if (chega === null) return;
      const a = Number(chega);
      assert.ok(!(a > p0 && a < p1), angulo + '°: raio chega a ' + a + '°, dentro da zona de sombra');
      if (r.classes.has('raio-s')) assert.ok(a <= M.dadosGeologia.sombra.S, angulo + '°: onda S a ' + a + '°');
    });
    const chegaAqui = (c) => raios(c).some((r) => Number(r.getAttribute('data-chega')) === angulo && r.classes.has('raio-estacao'));
    assert.equal(chegaAqui('raio-p'), rec.P, angulo + '°: raio P à estação');
    assert.equal(chegaAqui('raio-s'), rec.S, angulo + '°: raio S à estação');
    if (!rec.S && angulo > p1) assert.ok(raios('raio-s-parado').length >= 1, angulo + '°: a S para no núcleo externo');
  }
  // refração em Gutenberg: o raio P que atravessa o núcleo muda de direção e aproxima-se da normal (v diminui)
  const { el } = montar('bg-sombra', { angulo: 160 });
  const svg = el.querySelectorAll('svg')[0];
  const cx = Number(svg.getAttribute('data-cx')), cy = Number(svg.getAttribute('data-cy'));
  const rc = Number(svg.getAttribute('data-r-nucleo'));
  const raio = comClasse(el, 'path', 'raio-p').find((r) => r.classes.has('raio-estacao'));
  const pts = pontos(raio.getAttribute('d'));
  const k = pts.findIndex((p) => Math.abs(Math.hypot(p[0] - cx, p[1] - cy) - rc) < 0.6);
  assert.ok(k > 0 && k < pts.length - 1, 'vértice em Gutenberg');
  const ang = (u, v) => Math.acos((u[0] * v[0] + u[1] * v[1]) / (Math.hypot(...u) * Math.hypot(...v))) * 180 / Math.PI;
  const antes = [pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]];
  const depois = [pts[k + 1][0] - pts[k][0], pts[k + 1][1] - pts[k][1]];
  const normal = [cx - pts[k][0], cy - pts[k][1]];
  assert.ok(ang(antes, depois) > 5, 'muda de direção');
  assert.ok(ang(depois, normal) < ang(antes, normal), 'aproxima-se da normal ao entrar no núcleo');
  // raios diretos no manto curvam (não são cordas retas)
  const direto = comClasse(montar('bg-sombra', { angulo: 80 }).el, 'path', 'raio-p').find((r) => r.classes.has('raio-estacao'));
  const q = pontos(direto.getAttribute('d'));
  const meio = q[Math.floor(q.length / 2)];
  const corda = [(q[0][0] + q[q.length - 1][0]) / 2, (q[0][1] + q[q.length - 1][1]) / 2];
  assert.ok(Math.hypot(meio[0] - corda[0], meio[1] - corda[1]) > 3, 'o raio direto curva');
});

// ---------------------------------------------------------------- ronda 1 da revisão

test('Geosfera: sem fórmula nem logaritmos no texto mostrado (spec §9.1–9.2) e sem notas de autor na 3.ª pessoa', () => {
  ambiente(true);
  const M = carregar(...BASE);
  for (const [id, op] of estados(M)) {
    const { el } = montar(id, op);
    const texto = [ver(el)].concat(rotulosAria(el)).join(' | ');
    assert.doesNotMatch(texto, /log(₁₀|10)?|log₁₀|2,92/, id + ' ' + JSON.stringify(op)); // «Petrology» nas fontes não conta
    assert.doesNotMatch(texto, /\ba aluna\b|\bo aluno\b|para exercícios/i, id + ': nota de autor');
  }
  assert.match(M.dadosGeologia.fontes.nomogramaFormula, /2,92/, 'a fórmula fica nos dados, para quem audita');
  semAmbiente();
});

test('Geosfera: as fontes ficam num <details> com o resumo «Fonte»', () => {
  ambiente(true);
  for (const id of IDS) {
    const { el } = montar(id, {});
    const ds = Array.from(el.querySelectorAll('details'));
    assert.ok(ds.length >= 1, id);
    ds.forEach((d) => assert.equal(d.querySelector('summary').textContent, 'Fonte', id));
  }
  semAmbiente();
});

test('bg-epicentro: vários arranques — com E = (1500, 1750) a ★ fica onde os círculos se cruzam (não num mínimo errado)', () => {
  const E = { xKm: 1500, yKm: 1750 };
  const { el } = montar('bg-epicentro', { passo: 3, epicentro: E });
  const P = comClasse(el, 'path', 'epicentro-intersecao')[0];
  const d = dist({ xKm: Number(P.getAttribute('data-x-km')), yKm: Number(P.getAttribute('data-y-km')) }, E);
  assert.ok(d <= 50, '★ a ' + d.toFixed(0) + ' km do epicentro');
});

test('bg-epicentro: com o S–P exato (sem arredondar), a ★ fica a ≤ 2 % do epicentro em toda a grelha do mapa', () => {
  let n = 0;
  for (let x = 250; x < 6000; x += 250) {
    for (let y = 250; y < 4000; y += 250) {
      const E = { xKm: x, yKm: y };
      const { el } = montar('bg-epicentro', { passo: 3, epicentro: E, leitura: 'exata' });
      const P = comClasse(el, 'path', 'epicentro-intersecao')[0];
      const raios = comClasse(el, 'path', 'circulo-estacao').map((c) => Number(c.getAttribute('data-raio-km')));
      const media = raios.reduce((a, b) => a + b, 0) / 3;
      const d = dist({ xKm: Number(P.getAttribute('data-x-km')), yKm: Number(P.getAttribute('data-y-km')) }, E);
      assert.ok(d <= 0.02 * media, '(' + x + ', ' + y + '): ★ a ' + d.toFixed(1) + ' km');
      n++;
    }
  }
  assert.ok(n > 300);
});

test('bg-epicentro: dromocronicaKm fixa a gama do eixo da dromocrónica', () => {
  const { el } = montar('bg-epicentro', { modo: 'so-ver', dromocronicaKm: 5000 });
  assert.match(svgDe(el, 'epicentro-dromocronica').getAttribute('aria-label'), /de 0 a 5000 km/);
});

test('bg-sombra e bg-ondas: o dl só tem valores curtos (a explicação vai em parágrafos)', () => {
  ambiente(true);
  const casos = [['bg-sombra', { angulo: 120 }], ['bg-sombra', { angulo: 160 }], ['bg-ondas', { tipo: 'R' }], ['bg-ondas', { tipo: 'S' }]];
  for (const [id, op] of casos) {
    const { el } = montar(id, op);
    Array.from(el.querySelectorAll('dt')).forEach((dt) => assert.ok(dt.textContent.length <= 16, id + ': rótulo «' + dt.textContent + '»'));
    Array.from(el.querySelectorAll('dd')).forEach((dd) => assert.ok(dd.textContent.length <= 40, id + ': valor longo «' + dd.textContent + '»'));
  }
  const { el } = montar('bg-sombra', { angulo: 120 });
  assert.match(comClasse(el, 'p', 'sombra-porque')[0].textContent, /^Porquê: /);
  assert.match(ver(el), /Descontinuidades: Gutenberg/);
  semAmbiente();
});

test('bg-sombra: o rótulo do topo diz «epicentro»; entre 103° e 142° a S entra no núcleo e para', () => {
  const { el } = montar('bg-sombra', { angulo: 120 });
  assert.ok(Array.from(el.querySelectorAll('text')).some((t) => t.textContent === 'epicentro (0°)'));
  const svg = el.querySelectorAll('svg')[0];
  const cx = Number(svg.getAttribute('data-cx')), cy = Number(svg.getAttribute('data-cy')), rc = Number(svg.getAttribute('data-r-nucleo'));
  const q = pontos(comClasse(el, 'path', 'raio-s-parado')[0].getAttribute('d'));
  const fim = q[q.length - 1];
  assert.ok(Math.abs(Math.hypot(fim[0] - cx, fim[1] - cy) - rc) < 0.6, 'acaba em Gutenberg');
  // não é rasante: chega ao núcleo com um ângulo com a normal bem menor do que 90°
  const ant = q[q.length - 2], u = [fim[0] - ant[0], fim[1] - ant[1]], n = [cx - fim[0], cy - fim[1]];
  const ang = Math.acos((u[0] * n[0] + u[1] * n[1]) / (Math.hypot(...u) * Math.hypot(...n))) * 180 / Math.PI;
  assert.ok(ang < 75, 'ângulo com a normal ' + ang.toFixed(0) + '°');
});

test('bg-nomograma: o eixo M cobre todos os valores (−1 a 8) e os sliders anunciam o valor (aria-valuetext)', () => {
  const { el, M } = montar('bg-nomograma', { A_mm: 100, dt_s: 75 });
  const ts = comClasse(el, 'line', 'tick-m').map((t) => Number(t.getAttribute('data-valor')));
  assert.ok(Math.min(...ts) <= -1 && Math.max(...ts) >= 8);
  assert.ok(M.geologia.magnitudeNomograma(100, 75) < 8 && M.geologia.magnitudeNomograma(0.1, 2) > -1);
  const [sDt, sA] = el.querySelectorAll('input');
  assert.equal(sA.getAttribute('aria-valuetext'), '100 mm');
  assert.equal(sDt.getAttribute('aria-valuetext'), '75 s');
});

test('bg-ondas: mudar a preferência de movimento depois de montar mantém os controlos coerentes', () => {
  const amb = ambiente(true);
  const { el, montado } = montar('bg-ondas', { tipo: 'R' });
  const bAnim = () => Array.from(el.querySelectorAll('button')).find((b) => /Pausar|Animar/.test(b.textContent));
  assert.ok(bAnim().hidden, 'escondido com movimento reduzido');
  amb.mudar(false); // passa a permitir movimento
  assert.ok(!bAnim().hidden, 'aparece');
  assert.match(bAnim().textContent, /Animar/);
  assert.doesNotMatch(ver(el), /movimento reduzido/);
  bAnim().click();
  assert.ok(amb.pedidos.length >= 1, 'anima');
  assert.match(bAnim().textContent, /Pausar/);
  amb.mudar(true); // volta a pedir movimento reduzido
  assert.ok(bAnim().hidden, 'esconde-se outra vez');
  assert.ok(amb.cancelados.length >= 1, 'parou a animação');
  assert.match(ver(el), /movimento reduzido/);
  montado.destruir();
  assert.equal(amb.ouvintesMq.length, 0, 'larga o ouvinte do matchMedia');
  semAmbiente();
});

test('bg-vulcao-lava: o exemplo de estratovulcão (intermédia) não é o Vesúvio (erupção pliniana)', () => {
  const { el } = montar('bg-vulcao-lava', { sio2: 58 });
  assert.doesNotMatch(valor(el, 'Exemplos'), /Vesúvio/);
  assert.match(valor(el, 'Exemplos'), /Fuji/);
});
