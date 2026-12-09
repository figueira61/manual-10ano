const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { carregar } = require('./ajuda.js');
const { criarDocumento } = require('./dom-minimo.js');

// Figuras explodidas de Biologia dos Domínios 5–6 (esquemas/bg/fig-*.js): plantas, corações, mitocôndria, estoma e superfícies respiratórias.
const BASE = ['js/nucleo.js', 'esquemas/nucleo/controlos.js', 'esquemas/nucleo/figura.js'];

const ROTULOS = {
  'fig-raiz': ['Epiderme', 'Pelo radicular', 'Córtex', 'Endoderme', 'Xilema', 'Floema'],
  'fig-caule-dicotiledonea': ['Epiderme', 'Córtex', 'Feixe condutor', 'Xilema', 'Floema'],
  'fig-caule-monocotiledonea': ['Epiderme', 'Feixe condutor', 'Xilema', 'Floema'],
  'fig-folha': ['Cutícula', 'Epiderme superior', 'Parênquima em paliçada', 'Parênquima lacunoso', 'Xilema', 'Floema', 'Epiderme inferior', 'Estoma'],
  'fig-xilema-floema': ['Elemento de vaso', 'Traqueído', 'Tubo crivoso', 'Placa crivosa', 'Célula de companhia', 'Fibra'],
  'fig-coracao-peixe': ['Aurícula', 'Ventrículo'],
  'fig-coracao-anfibio': ['Aurícula direita', 'Aurícula esquerda', 'Ventrículo'],
  'fig-coracao-mamifero': ['Aurícula direita', 'Aurícula esquerda', 'Ventrículo direito', 'Ventrículo esquerdo'],
  'fig-mitocondria': ['Membrana externa', 'Membrana interna', 'Cristas', 'Espaço intermembranar', 'Matriz', 'DNA e ribossomas'],
  'fig-estoma': ['Célula-guarda', 'Ostíolo', 'Célula anexa', 'Cloroplasto'],
  'fig-branquia': ['Arco branquial', 'Filamento', 'Lamela'],
  'fig-traqueias': ['Espiráculo', 'Traqueíola'],
  'fig-pulmao': ['Brônquio', 'Bronquíolo', 'Alvéolo', 'Capilares'],
};
const CONTAGEM = { 'fig-raiz': 6, 'fig-caule-dicotiledonea': 5, 'fig-caule-monocotiledonea': 4, 'fig-folha': 8, 'fig-xilema-floema': 6,
  'fig-coracao-peixe': 2, 'fig-coracao-anfibio': 3, 'fig-coracao-mamifero': 4, 'fig-mitocondria': 6, 'fig-estoma': 4,
  'fig-branquia': 3, 'fig-traqueias': 2, 'fig-pulmao': 4 };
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
    for (const largura of [480, 540, 600, 900]) {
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

const todasDescricoes = (id) => ROTULOS[id].map((_, k) => descricao(id, k));
const desc = (id, rotulo) => descricao(id, ROTULOS[id].indexOf(rotulo));

test('fig-mitocondria: texto fiel ao da página (a maior parte, ciclo de Krebs, cadeia transportadora, glicólise no hialoplasma)', () => {
  const id = 'fig-mitocondria';
  const todas = todasDescricoes(id).join(' ');
  assert.match(desc(id, 'Membrana externa'), /onde ocorre a maior parte da respiração aeróbia \(as etapas depois da glicólise\)/);
  assert.ok(!/onde ocorre a respiração aeróbia/.test(todas), 'nunca «onde ocorre a respiração aeróbia» sem «a maior parte»');
  assert.match(desc(id, 'Matriz'), /ciclo de Krebs/);
  assert.match(desc(id, 'Cristas'), /cadeia transportadora/);
  assert.match(desc(id, 'Membrana externa'), /hialoplasma, onde ocorre a glicólise/);
  assert.ok(!/glicólise/.test(desc(id, 'Matriz') + desc(id, 'Cristas') + desc(id, 'Membrana interna')), 'a glicólise não é na mitocôndria');
  assert.ok(!/ciclo de Krebs[^.]*sem O/.test(todas) && !/Krebs[^.]*ocorre sem/.test(todas));
  assert.ok(!/lactato/.test(todas));
});

test('fig-xilema-floema: vasos e traqueídos são células mortas; o tubo crivoso tem células vivas sem núcleo', () => {
  const id = 'fig-xilema-floema';
  assert.match(desc(id, 'Elemento de vaso'), /células mortas/);
  assert.match(desc(id, 'Traqueído'), /[Cc]élulas mortas/);
  assert.match(desc(id, 'Tubo crivoso'), /células vivas sem núcleo/);
  assert.ok(!/mortas/.test(desc(id, 'Tubo crivoso')));
  assert.match(ROTULOS[id].join('|'), /Célula de companhia/);
});

test('caules: feixes em anel na dicotiledónea e dispersos na monocotiledónea', () => {
  assert.match(desc('fig-caule-dicotiledonea', 'Feixe condutor'), /feixes em anel/);
  assert.match(desc('fig-caule-monocotiledonea', 'Feixe condutor'), /feixes dispersos/);
  assert.ok(!/feixes em anel/.test(todasDescricoes('fig-caule-monocotiledonea').join(' ')));
});

test('fig-folha: o xilema fica do lado da página superior e o floema do lado da página inferior', () => {
  const { el } = montar('fig-folha');
  const ys = (rotulo) => {
    const g = partesDe(el)[ROTULOS['fig-folha'].indexOf(rotulo)];
    return Array.from(g.querySelectorAll('circle')).filter((c) => !c.classes.has('figura-num-fundo')).map((c) => Number(c.getAttribute('cy')));
  };
  const x = ys('Xilema'); const f = ys('Floema');
  assert.ok(x.length && f.length);
  assert.ok(Math.max(...x) < Math.min(...f), 'xilema acima (y menor) do floema');
  assert.match(desc('fig-folha', 'Xilema'), /página superior/);
  assert.match(desc('fig-folha', 'Floema'), /página inferior/);
});

test('corações: aurícula/ventrículo, direita/esquerda e sentido do sangue', () => {
  assert.ok(ROTULOS['fig-coracao-peixe'].every((r) => !/direit|esquerd/.test(r)));
  for (const id of ['fig-coracao-anfibio', 'fig-coracao-mamifero']) {
    assert.ok(ROTULOS[id].every((r) => /direit|esquerd/.test(r) || r === 'Ventrículo'), id);
  }
  assert.equal(ROTULOS['fig-coracao-peixe'].length + 1, ROTULOS['fig-coracao-anfibio'].length);
  assert.equal(ROTULOS['fig-coracao-anfibio'].length + 1, ROTULOS['fig-coracao-mamifero'].length);
  const vd = desc('fig-coracao-mamifero', 'Ventrículo direito');
  assert.match(vd, /artéria pulmonar/); assert.match(vd, /venoso/); assert.ok(!/arterial/.test(vd));
  assert.match(desc('fig-coracao-mamifero', 'Ventrículo esquerdo'), /arterial/);
  assert.match(desc('fig-coracao-mamifero', 'Aurícula esquerda'), /arterial/);
  assert.match(desc('fig-coracao-anfibio', 'Ventrículo'), /dupla incompleta/);
  assert.match(desc('fig-coracao-peixe', 'Ventrículo'), /circulação simples/);
});

test('fig-estoma: células-guarda e célula anexa, com o texto do ostíolo e da parede', () => {
  assert.match(desc('fig-estoma', 'Célula-guarda'), /parede do lado do ostíolo é mais espessa/);
  assert.match(desc('fig-estoma', 'Célula anexa'), /células-guarda/);
  assert.match(desc('fig-estoma', 'Ostíolo'), /CO₂/);
});

test('figuras de Biologia: nomes e terminologia fixos nos textos (seiva, ácido lático nunca lactato)', () => {
  for (const id of IDS) {
    const t = todasDescricoes(id).join(' ');
    assert.ok(!/lactato|seiva bruta|seiva elaborada|\bbruta\b(?!\))|piruvato/.test(t.replace(/seiva xilémica \(bruta\)/g, '')), id + ': ' + t);
    assert.ok(!/células companheiras|célula companheira|células guarda|célula guarda\b/.test(t), id);
  }
});

test('fig-pulmao e fig-branquia: trocas gasosas descritas nas peças certas', () => {
  assert.match(desc('fig-pulmao', 'Alvéolo'), /O₂/);
  assert.match(desc('fig-pulmao', 'Capilares'), /sangue venoso/);
  assert.match(desc('fig-branquia', 'Lamela'), /sentidos opostos/);
});

test('fig-coracao-anfibio: a aurícula esquerda recebe sangue só dos pulmões (nada de pele)', () => {
  assert.ok(!/pele/.test(desc('fig-coracao-anfibio', 'Aurícula esquerda')));
  assert.match(desc('fig-coracao-anfibio', 'Aurícula esquerda'), /pulmões/);
  assert.match(desc('fig-coracao-anfibio', 'Aurícula direita'), /veias cavas/);
});

test('corações: vasos e sentido do sangue escritos na figura (texto e texto alternativo)', () => {
  const id = 'fig-coracao-mamifero';
  const { el } = montar(id);
  const texto = el.textContent + ' ' + todasDescricoes(id).join(' ');
  for (const v of ['veias cavas', 'artéria pulmonar', 'aorta', 'veias pulmonares']) assert.ok(texto.includes(v), v);
  assert.ok(Array.from(el.querySelectorAll('text')).some((t) => t.textContent === 'veias cavas'), 'rótulo desenhado');
  assert.ok(el.querySelectorAll('path').length >= 6, 'setas desenhadas');
  assert.match(montar('fig-coracao-anfibio').el.textContent, /veias pulmonares/);
  assert.match(montar('fig-coracao-peixe').el.textContent, /brânquias/);
});

test('fig-mitocondria: cada crista começa e acaba na elipse da membrana interna', () => {
  const { el } = montar('fig-mitocondria');
  const g = partesDe(el)[2];
  const paths = Array.from(g.querySelectorAll('path')).filter((p) => p.getAttribute('d'));
  assert.equal(paths.length, 5);
  for (const p of paths) {
    const pts = pontos(p.getAttribute('d'));
    for (const [x, y] of [pts[0], pts[pts.length - 1]]) {
      const v = ((x - 150) / 123) ** 2 + ((y - 110) / 68) ** 2;
      assert.ok(Math.abs(v - 1) < 0.01, 'extremo fora da membrana interna: ' + x + ',' + y);
    }
  }
});
