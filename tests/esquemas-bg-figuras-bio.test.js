const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { carregar } = require('./ajuda.js');
const { criarDocumento } = require('./dom-minimo.js');

// Figuras explodidas de Biologia (esquemas/bg/fig-*.js): células, membrana, tubos digestivos e cloroplasto.
const BASE = ['js/nucleo.js', 'esquemas/nucleo/controlos.js', 'esquemas/nucleo/figura.js'];

const COMUNS = ['Membrana plasmática', 'Citoplasma', 'Invólucro nuclear', 'Nucléolo', 'RE rugoso', 'RE liso', 'Complexo de Golgi', 'Mitocôndria'];
const ROTULOS = {
  'fig-celula-animal': COMUNS.concat(['Lisossoma', 'Ribossomas', 'Centríolos']),
  'fig-celula-vegetal': COMUNS.concat(['Ribossomas', 'Parede celulósica', 'Vacúolo hídrico', 'Cloroplasto', 'Plasmodesmos']),
  'fig-celula-procariotica': ['Parede celular', 'Membrana plasmática', 'Citoplasma', 'Nucleoide', 'Ribossomas', 'Flagelo', 'Cápsula'],
  'fig-mosaico-fluido': ['Cabeça hidrofílica', 'Caudas hidrofóbicas', 'Proteína integral', 'Proteína periférica', 'Colesterol', 'Glicolípido', 'Glicoproteína', 'Proteína de canal'],
  'fig-tubo-hidra': ['Boca', 'Tentáculos', 'Cavidade gastrovascular'],
  'fig-tubo-minhoca': ['Boca', 'Faringe', 'Papo', 'Moela', 'Intestino', 'Ânus'],
  'fig-tubo-humano': ['Boca', 'Esófago', 'Estômago', 'Fígado', 'Pâncreas', 'Intestino delgado', 'Intestino grosso', 'Ânus'],
  'fig-cloroplasto': ['Membrana externa', 'Membrana interna', 'Estroma', 'Tilacoide', 'Granum', 'Lamela', 'DNA', 'Ribossomas', 'Grão de amido'],
};
const CONTAGEM = { 'fig-celula-animal': 11, 'fig-celula-vegetal': 13, 'fig-celula-procariotica': 7, 'fig-mosaico-fluido': 8,
  'fig-tubo-hidra': 3, 'fig-tubo-minhoca': 6, 'fig-tubo-humano': 8, 'fig-cloroplasto': 9 };
const IDS = Object.keys(ROTULOS);

const FICHEIRO = (id) => 'esquemas/bg/' + id + '.js';
function montar(id, largura) {
  globalThis.document = criarDocumento();
  const M = carregar(...BASE, FICHEIRO(id));
  const el = document.createElement('div');
  if (largura) el.clientWidth = largura;
  const montado = M.esquemas.obter(id).montar(el, {});
  return { M, el, montado };
}
const fonte = (id) => fs.readFileSync(path.join(__dirname, '..', FICHEIRO(id)), 'utf8');
const partesDe = (el) => Array.from(el.querySelectorAll('g')).filter((g) => g.classes.has('figura-parte'));
function botao(el, txt) { const b = Array.from(el.querySelectorAll('button')).find((x) => x.textContent.includes(txt)); assert.ok(b, txt); b.click(); }
function descricao(id, k) {
  const { el } = montar(id);
  const g = partesDe(el)[k];
  g.dispatch('click', { target: g });
  const p = Array.from(el.querySelectorAll('p')).find((x) => x.classes.has('figura-descricao')).textContent;
  return p.replace(/^\d+\. [^:]+: /, '');
}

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

// Caixa (em coordenadas da vista) de tudo o que uma parte (ou o fundo) desenha, com a translação e a espessura do traço.
function caixaParte(g, corpo) {
  const t = /translate\((-?[\d.]+) (-?[\d.]+)\) scale\(([\d.]+)\)/.exec(corpo.getAttribute('transform'));
  const [tx, ty, s] = [Number(t[1]), Number(t[2]), Number(t[3])];
  const d = /translate\((-?[\d.]+)px, (-?[\d.]+)px\)/.exec(g.style.transform || 'translate(0px, 0px)');
  const [dx, dy] = [Number(d[1]), Number(d[2])];
  const xs = [], ys = [];
  let m = 0;
  const pt = (x, y) => { xs.push(tx + s * (x + dx - m), tx + s * (x + dx + m)); ys.push(ty + s * (y + dy - m), ty + s * (y + dy + m)); };
  const n = (e, k) => Number(e.getAttribute(k));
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
  }
  assert.ok(desenhos > 0, 'a parte desenha alguma coisa');
  return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
}

test('figuras de Biologia: o id dá o caminho do ficheiro e o ficheiro existe', () => {
  const M = carregar('js/nucleo.js');
  for (const id of IDS) {
    assert.equal(M.ficheiroEsquema('bg', id), FICHEIRO(id));
    assert.ok(fs.existsSync(path.join(__dirname, '..', FICHEIRO(id))), id);
  }
});

test('figuras de Biologia: número exato de peças legendadas, cada legenda no texto e no texto alternativo', () => {
  for (const id of IDS) {
    const { el } = montar(id);
    const partes = partesDe(el);
    assert.equal(partes.length, CONTAGEM[id], id);
    assert.equal(ROTULOS[id].length, CONTAGEM[id], id);
    ROTULOS[id].forEach((r, i) => {
      assert.ok(el.textContent.includes((i + 1) + '. ' + r), id + ': legenda ' + r);
      assert.equal(partes[i].getAttribute('aria-label'), r + ', parte ' + (i + 1), id + ': texto alternativo ' + r);
    });
  }
});

test('figuras de Biologia: montam e desmontam; cada peça tem descrição em texto, pelo teclado', () => {
  for (const id of IDS) {
    const { el, montado } = montar(id);
    partesDe(el).forEach((g, i) => {
      assert.equal(g.getAttribute('tabindex'), '0', id);
      g.dispatch('keydown', { key: i % 2 ? ' ' : 'Enter', preventDefault() {} });
      const p = Array.from(el.querySelectorAll('p')).find((x) => x.classes.has('figura-descricao')).textContent;
      assert.ok(p.startsWith((i + 1) + '. ' + ROTULOS[id][i] + ': '), id + ' ' + p);
      assert.ok(p.length > ROTULOS[id][i].length + 40, id + ': descrição curta demais em ' + ROTULOS[id][i]);
      assert.ok(!/NaN|undefined|null/.test(p), id + ' ' + p);
      assert.ok(/[.]$/.test(p), id + ': a descrição acaba em ponto: ' + p);
    });
    montado.destruir();
  }
});

test('figuras de Biologia: cores só do tema (variáveis CSS), sem cores fixas', () => {
  for (const id of IDS) {
    const f = fonte(id);
    assert.ok(!/#[0-9a-fA-F]{3,6}\b/.test(f), id + ': cor hexadecimal');
    assert.ok(!/rgba?\(|hsla?\(/.test(f), id + ': cor rgb/hsl');
    assert.ok(!/['"](white|black|red|blue|green|gray|grey|orange|brown|yellow|pink|purple)['"]/.test(f), id + ': cor com nome');
    assert.match(f, /var\(--/, id);
    assert.ok(!/var\(--(errado|certo)/.test(f), id + ': --errado/--certo são cores de feedback');
  }
});

test('figuras de Biologia: juntas e separadas, tudo o que se desenha fica dentro da viewBox (600 px e 375 px)', () => {
  for (const id of IDS) {
    for (const largura of [600, 375]) {
      const { el } = montar(id, largura);
      const svg = el.querySelectorAll('svg')[0];
      const corpo = svg.childNodes[1];
      for (const estado of ['montada', 'explodida']) {
        if (estado === 'explodida') botao(el, 'Separar as partes');
        const [, , W, H] = svg.getAttribute('viewBox').split(' ').map(Number);
        assert.equal(W, largura);
        const ligacoes = Array.from(el.querySelectorAll('line')).filter((l) => l.classes.has('figura-ligacao'));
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

test('figuras de Biologia: nenhuma legenda lateral é cortada (480, 600 e 900 px)', () => {
  for (const id of IDS) {
    for (const largura of [480, 600, 900]) {
      const { el } = montar(id, largura);
      const lgs = Array.from(el.querySelectorAll('g')).filter((g) => g.classes.has('figura-legenda'));
      assert.equal(lgs.length, CONTAGEM[id], id);
      lgs.forEach((lg, i) => {
        const t = lg.querySelectorAll('text')[0];
        const linhas = Array.from(t.querySelectorAll('tspan'));
        const visivel = linhas.length ? linhas.map((l) => l.textContent).join(' ') : t.textContent;
        assert.ok(!visivel.includes('…'), id + ' ' + largura + ': «' + visivel + '»');
        assert.equal(visivel, (i + 1) + '. ' + ROTULOS[id][i]);
        assert.ok(linhas.length <= 2);
      });
    }
  }
});

test('figuras de Biologia: os organelos comuns têm o mesmo texto na célula animal e na vegetal', () => {
  for (const r of ['Mitocôndria', 'RE rugoso', 'RE liso', 'Complexo de Golgi', 'Ribossomas', 'Membrana plasmática', 'Citoplasma']) {
    const a = descricao('fig-celula-animal', ROTULOS['fig-celula-animal'].indexOf(r));
    const v = descricao('fig-celula-vegetal', ROTULOS['fig-celula-vegetal'].indexOf(r));
    assert.equal(a, v, r);
  }
});

test('fig-cloroplasto: o tilacoide é a fase fotoquímica e o estroma a fase química', () => {
  const R = ROTULOS['fig-cloroplasto'];
  assert.match(descricao('fig-cloroplasto', R.indexOf('Tilacoide')), /fase fotoquímica/);
  assert.match(descricao('fig-cloroplasto', R.indexOf('Estroma')), /fase química/);
  assert.ok(!/fase química/.test(descricao('fig-cloroplasto', R.indexOf('Tilacoide'))));
  assert.ok(!/fase fotoquímica/.test(descricao('fig-cloroplasto', R.indexOf('Estroma'))));
});

test('fig-celula-vegetal: não tem lisossoma nem centríolos', () => {
  assert.ok(!ROTULOS['fig-celula-vegetal'].includes('Lisossoma') && !ROTULOS['fig-celula-vegetal'].includes('Centríolos'));
  assert.ok(!/Lisossoma|Centríolos/.test(fonte('fig-celula-vegetal')));
});

test('lista-cache.js inclui as figuras de Biologia', () => {
  const lista = fs.readFileSync(path.join(__dirname, '..', 'lista-cache.js'), 'utf8');
  for (const id of IDS) assert.ok(lista.includes(FICHEIRO(id)), id);
});

test('figuras de Biologia: os números das peças nunca se tocam (montadas e separadas, 375 e 480 px)', () => {
  for (const id of IDS) {
    for (const largura of [375, 480]) {
      const { el } = montar(id, largura);
      const corpo = el.querySelectorAll('svg')[0].childNodes[1];
      const s = Number(/scale\(([\d.]+)\)/.exec(corpo.getAttribute('transform'))[1]);
      for (const estado of ['montada', 'explodida']) {
        if (estado === 'explodida') botao(el, 'Separar as partes');
        const centros = partesDe(el).map((g) => {
          const c = Array.from(g.querySelectorAll('circle')).find((e) => e.classes.has('figura-num-fundo'));
          const d = /translate\((-?[\d.]+)px, (-?[\d.]+)px\)/.exec(g.style.transform || 'translate(0px, 0px)');
          return { x: Number(c.getAttribute('cx')) + Number(d[1]), y: Number(c.getAttribute('cy')) + Number(d[2]), r: Number(c.getAttribute('r')) * s };
        });
        for (let i = 0; i < centros.length; i++) {
          for (let j = i + 1; j < centros.length; j++) {
            const dist = Math.hypot(centros[i].x - centros[j].x, centros[i].y - centros[j].y) * s;
            assert.ok(dist >= centros[i].r + centros[j].r, id + ' ' + largura + ' ' + estado + ': números ' + (i + 1) + ' e ' + (j + 1) + ' a ' + dist.toFixed(1) + ' px');
          }
        }
      }
    }
  }
});

test('fig-celula-animal e fig-celula-vegetal: o texto do citoplasma é o pedido', () => {
  const t = 'Conteúdo da célula entre a membrana e o núcleo: o citosol, meio gelatinoso, e os organelos nele mergulhados.';
  assert.equal(descricao('fig-celula-animal', 1), t);
  assert.equal(descricao('fig-celula-vegetal', 1), t);
});

test('fig-tubo-hidra: a boca é a única abertura da cavidade gastrovascular', () => {
  assert.match(descricao('fig-tubo-hidra', 0), /^Única abertura da cavidade gastrovascular/);
});

test('células animal e vegetal: o nucléolo fica todo dentro do núcleo, juntas e separadas', () => {
  for (const id of ['fig-celula-animal', 'fig-celula-vegetal']) {
    const { el } = montar(id);
    const circulo = (g, k) => {
      const cs = Array.from(g.querySelectorAll('circle')).filter((c) => !c.classes.has('figura-num-fundo'));
      const c = cs[k];
      const d = /translate\((-?[\d.]+)px, (-?[\d.]+)px\)/.exec(g.style.transform || 'translate(0px, 0px)');
      return { x: Number(c.getAttribute('cx')) + Number(d[1]), y: Number(c.getAttribute('cy')) + Number(d[2]), r: Number(c.getAttribute('r')) };
    };
    for (const estado of ['montada', 'explodida']) {
      if (estado === 'explodida') botao(el, 'Separar as partes');
      const [inv, nuc] = [partesDe(el)[2], partesDe(el)[3]];
      const N = circulo(inv, 0); const n = circulo(nuc, 0);
      // o invólucro desloca-se com a sua parte; o nucléolo com a dele: a posição relativa é o que conta
      assert.ok(Math.hypot(n.x - N.x, n.y - N.y) + n.r <= N.r - 4, id + ' ' + estado + ': nucléolo dentro do núcleo');
    }
  }
});
