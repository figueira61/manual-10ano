const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { carregar } = require('./ajuda.js');
const { criarDocumento } = require('./dom-minimo.js');

// Esquemas do tema Biodiversidade: bg-teia, bg-microscopio e bg-enzima.
const BASE = ['js/aleatorio.js', 'esquemas/bg/calculo-dados-biologia.js', 'esquemas/bg/calculo-biologia.js', 'js/nucleo.js',
  'esquemas/nucleo/controlos.js', 'esquemas/nucleo/figura.js'];
const IDS = ['bg-teia', 'bg-microscopio', 'bg-enzima'];
const ficheiro = (id) => 'esquemas/bg/' + id + '.js';
const fonte = (id) => fs.readFileSync(path.join(__dirname, '..', ficheiro(id)), 'utf8');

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
  return { M, el, montado, ouvintes };
}
const ver = (el) => el.textContent;
const tecla = (alvo, key) => alvo.dispatch('keydown', { key, preventDefault() {}, stopPropagation() {} });
function botao(el, txt) { const b = Array.from(el.querySelectorAll('button')).find((x) => x.textContent.includes(txt)); assert.ok(b, txt); b.click(); return b; }
const valor = (el, rotulo) => {
  const dt = Array.from(el.querySelectorAll('dt')).find((d) => d.textContent === rotulo);
  assert.ok(dt, rotulo);
  return dt.parentNode.childNodes[dt.parentNode.childNodes.indexOf(dt) + 1].textContent;
};
const todos = (no) => (no.childNodes || []).flatMap((c) => [c].concat(todos(c)));
const comClasse = (el, tag, c) => Array.from(el.querySelectorAll(tag)).filter((x) => x.classes.has(c));
const mudar = (slider, v) => { slider.value = String(v); slider.dispatch('input'); };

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
      if (tag === 'text') {
        const x = n(e, 'x'), y = n(e, 'y'), tam = n(e, 'font-size') || 10;
        const w = e.textContent.length * tam * 0.6, a = e.getAttribute('text-anchor');
        const [esq, dir] = a === 'end' ? [x - w, x] : a === 'middle' ? [x - w / 2, x + w / 2] : [x, x + w];
        pt(esq, y - tam, 'texto «' + e.textContent + '»'); pt(dir, y + tam * 0.25, 'texto «' + e.textContent + '»');
      }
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

function estados() {
  const r = [];
  for (let semente = 1; semente <= 12; semente++) r.push(['bg-teia', { semente }], ['bg-teia', { semente, modo: 'so-ver' }]);
  for (const objetiva of [4, 10, 40, 100]) for (const celula of ['bacteria', 'celulaAnimal', 'celulaVegetal']) {
    r.push(['bg-microscopio', { objetiva, celula }], ['bg-microscopio', { objetiva, celula, modo: 'so-ver' }]);
  }
  for (const enzima of ['amilase', 'pepsina', 'tripsina']) for (const t of [0, 4, 20, 37, 45, 70]) for (const pH of [1, 2, 7, 9, 13]) {
    r.push(['bg-enzima', { enzima, t, pH }], ['bg-enzima', { enzima, t, pH, modo: 'so-ver' }]);
  }
  return r;
}

test('Biodiversidade: o id dá o caminho do ficheiro e os esquemas ficam registados', () => {
  const M = carregar('js/nucleo.js');
  for (const id of IDS) {
    assert.equal(M.ficheiroEsquema('bg', id), ficheiro(id));
    assert.ok(fs.existsSync(path.join(__dirname, '..', ficheiro(id))), id);
  }
  for (const id of IDS) assert.ok(montar(id, { semente: 3 }).M.esquemas.obter(id), id);
});

// ---------------------------------------------------------------- teia

test('bg-teia: tocar num ser mostra o papel e as ordens de papelNaTeia (semente fixa)', () => {
  const { M, el } = montar('bg-teia', { semente: 7 });
  const teia = M.biologia.gerarTeia(M.aleatorio.criar(7));
  const cons = teia.seres.find((s) => s.tipo === 'consumidor');
  botao(el, cons.nome);
  const p = M.biologia.papelNaTeia(teia, cons.id);
  assert.match(valor(el, 'Papel'), /consumidor/);
  for (const o of p.ordens) assert.ok(valor(el, 'Papel').includes(o + '.ª'), 'ordem ' + o);
  const prod = teia.seres.find((s) => s.tipo === 'produtor');
  botao(el, prod.nome);
  assert.match(valor(el, 'Papel'), /produtor/);
});

test('bg-teia: «retirar» mostra os efeitos de efeitoRemocao e a regra escrita', () => {
  const { M, el } = montar('bg-teia', { semente: 7 });
  const teia = M.biologia.gerarTeia(M.aleatorio.criar(7));
  const alvo = teia.seres.find((s) => s.tipo === 'consumidor' && teia.ligacoes.some((l) => l[0] === s.id));
  botao(el, alvo.nome);
  botao(el, 'Retirar');
  const ef = M.biologia.efeitoRemocao(teia, alvo.id);
  const PALAVRA = { aumenta: 'aumenta', diminui: 'diminui', igual: 'igual', incerto: 'incerto' };
  for (const s of teia.seres) {
    if (s.id === alvo.id) continue;
    const linhas = Array.from(el.querySelectorAll('li')).filter((l) => l.textContent.includes(s.nome));
    assert.ok(linhas.length >= 1, s.nome);
    assert.ok(linhas[0].textContent.includes(PALAVRA[ef[s.id]]), s.nome + ': ' + linhas[0].textContent + ' devia ' + ef[s.id]);
  }
  assert.ok(ver(el).includes('Ao retirar um ser: as suas presas aumentam; os seus predadores diminuem; as presas das suas presas diminuem; '
    + 'os seres sem nenhuma ligação a ele não mudam; os outros efeitos indiretos (concorrentes, cadeias mais longas, efeitos opostos, decompositores) são difíceis de prever neste modelo e ficam incertos.'));
  botao(el, 'Repor');
  assert.ok(!/aumenta/.test(Array.from(el.querySelectorAll('li')).map((l) => l.textContent).join(' ')));
});

test('bg-teia: funciona pelo teclado (setas escolhem o ser; Enter retira e repõe)', () => {
  const { M, el } = montar('bg-teia', { semente: 7 });
  const teia = M.biologia.gerarTeia(M.aleatorio.criar(7));
  const svg = el.querySelector('svg');
  assert.equal(svg.getAttribute('tabindex'), '0');
  tecla(svg, 'ArrowRight');
  assert.ok(ver(el).includes('Ser escolhido: '), 'escolheu um ser');
  const primeiro = valor(el, 'Ser');
  tecla(svg, 'ArrowRight');
  assert.notEqual(valor(el, 'Ser'), primeiro);
  tecla(svg, 'ArrowLeft');
  assert.equal(valor(el, 'Ser'), primeiro);
  tecla(svg, 'Enter');
  assert.ok(/aumenta|diminui|igual|incerto/.test(Array.from(el.querySelectorAll('li')).map((l) => l.textContent).join(' ')), 'retirou');
  tecla(svg, 'Escape');
  assert.ok(!/aumenta|diminui/.test(Array.from(el.querySelectorAll('li')).map((l) => l.textContent).join(' ')), 'repôs');
  assert.ok(teia.seres.length >= 6);
});

test('bg-teia: modo so-ver não mostra papéis, efeitos nem botões de retirar', () => {
  const { el } = montar('bg-teia', { semente: 7, modo: 'so-ver' });
  assert.equal(el.querySelectorAll('button').length, 0);
  assert.ok(!/produtor|consumidor|decompositor|ordem|aumenta|diminui|Retirar/.test(ver(el)), ver(el));
  assert.notEqual(el.querySelector('svg').getAttribute('tabindex'), '0');
});

test('bg-teia: a mesma semente dá a mesma teia; destruir limpa os ouvintes', () => {
  const a = montar('bg-teia', { semente: 5 });
  const b = montar('bg-teia', { semente: 5 });
  assert.equal(ver(a.el), ver(b.el));
  const c = montar('bg-teia', { semente: 5 });
  assert.ok(c.ouvintes() > 0);
  c.montado.destruir();
  assert.equal(c.ouvintes(), 0);
  assert.equal(ver(c.el), '');
});

// ---------------------------------------------------------------- microscópio

test('bg-microscopio: ocular 10× e objetiva 40× dão 400×, o campo de campoMm[40] e a dimensão real', () => {
  const { M, el } = montar('bg-microscopio', { objetiva: 40, celula: 'celulaAnimal' });
  assert.equal(valor(el, 'Ampliação total'), '10× × 40× = 400×');
  assert.equal(M.biologia.ampliacaoTotal(10, 40), 400);
  assert.equal(valor(el, 'Campo de visão'), String(M.dadosBiologia.microscopio.campoMm[40]).replace('.', ',') + ' mm');
  const [a, b] = M.dadosBiologia.dimensoes.celulaAnimal;
  const real = (a + b) / 2;
  const imagem = real * 400 / 1000;
  assert.ok(valor(el, 'Imagem medida').includes(String(imagem).replace('.', ',') + ' mm'), valor(el, 'Imagem medida'));
  assert.equal(M.biologia.dimensaoRealUm(imagem, 400), real);
  assert.ok(valor(el, 'Dimensão real').includes(String(real).replace('.', ',') + ' µm'), valor(el, 'Dimensão real'));
});

test('bg-microscopio: mudar de objetiva e de célula atualiza os valores; 4× dá 40×', () => {
  const { M, el } = montar('bg-microscopio', {});
  botao(el, '4×');
  assert.ok(valor(el, 'Ampliação total').endsWith('= 40×'));
  assert.ok(valor(el, 'Campo de visão').startsWith('4,5'));
  botao(el, 'bactéria');
  const [a, b] = M.dadosBiologia.dimensoes.bacteria;
  assert.ok(valor(el, 'Dimensão real').includes(String((a + b) / 2).replace('.', ',')));
  assert.ok(ver(el).includes(M.dadosBiologia.fontes.microscopio));
});

test('bg-microscopio: so-ver não mostra valores calculados', () => {
  const { el } = montar('bg-microscopio', { objetiva: 40, celula: 'celulaAnimal', modo: 'so-ver' });
  assert.ok(!/400×|0,45|µm|Ampliação|Dimensão real|Imagem medida/.test(ver(el)), ver(el));
  assert.equal(el.querySelectorAll('button').length, 0);
});

// ---------------------------------------------------------------- enzima

test('bg-enzima: pepsina a pH 2 e 37 °C é «ativa» com a atividade máxima', () => {
  const { M, el } = montar('bg-enzima', { enzima: 'pepsina', t: 37, pH: 2 });
  assert.equal(M.biologia.estadoEnzima('pepsina', { t: 37, pH: 2 }), 'ativa');
  assert.equal(valor(el, 'Estado'), 'ativa');
  assert.ok(valor(el, 'Atividade relativa').startsWith('1'), valor(el, 'Atividade relativa'));
  assert.ok(valor(el, 'Atividade relativa').includes('máxima'));
});

test('bg-enzima: amilase a 70 °C é «desnaturada (irreversível)»; a 4 °C é «inativa (reversível)»', () => {
  let m = montar('bg-enzima', { enzima: 'amilase', t: 70, pH: 6.8 });
  assert.equal(valor(m.el, 'Estado'), 'desnaturada (irreversível)');
  assert.ok(valor(m.el, 'Atividade relativa').startsWith('0'));
  m = montar('bg-enzima', { enzima: 'amilase', t: 4, pH: 6.8 });
  assert.equal(valor(m.el, 'Estado'), 'inativa (reversível)');
});

test('bg-enzima: pH extremo desnatura; os controlos e as setas mudam t e pH', () => {
  const { M, el } = montar('bg-enzima', { enzima: 'pepsina', t: 37, pH: 2 });
  const [st, sp] = Array.from(el.querySelectorAll('input'));
  mudar(sp, 7);
  assert.equal(valor(el, 'Estado'), 'desnaturada (irreversível)');
  assert.equal(M.biologia.estadoEnzima('pepsina', { t: 37, pH: 7 }), 'desnaturada');
  mudar(sp, 3);
  mudar(st, 20);
  assert.equal(valor(el, 'Estado'), 'ativa');
  const esperado = M.biologia.atividadeEnzima('pepsina', { t: 20, pH: 3 });
  assert.ok(valor(el, 'Atividade relativa').includes(String(Math.round(esperado * 100))), valor(el, 'Atividade relativa'));
  const svg = el.querySelector('svg');
  tecla(svg, 'ArrowRight');
  assert.equal(valor(el, 'Temperatura'), '21 °C');
  tecla(svg, 'ArrowUp');
  assert.equal(valor(el, 'pH'), '3,5');
  botao(el, 'tripsina');
  assert.ok(ver(el).includes(M.dadosBiologia.enzimas.tripsina.nome));
  assert.ok(ver(el).includes(M.dadosBiologia.fontes.enzimas));
});

test('bg-enzima: so-ver mostra as condições mas não o estado nem a atividade', () => {
  const { el } = montar('bg-enzima', { enzima: 'amilase', t: 70, pH: 6.8, modo: 'so-ver' });
  assert.ok(ver(el).includes('70 °C') && ver(el).includes('6,8'));
  assert.ok(!/ativa|desnaturada|inativa|Atividade|Estado/.test(ver(el)), ver(el));
  assert.equal(el.querySelectorAll('input').length, 0);
});

// ---------------------------------------------------------------- comuns

test('Biodiversidade: tema escuro sem cores fixas (ficheiros e desenho em todos os estados)', () => {
  for (const id of IDS) {
    const f = fonte(id);
    assert.ok(!/#[0-9a-fA-F]{3,6}\b/.test(f), id + ': cor hexadecimal');
    assert.ok(!/rgba?\(|hsla?\(/.test(f), id + ': cor rgb/hsl');
    assert.ok(!/['"](white|black|red|blue|green|gray|grey|orange|brown|yellow)['"]/.test(f), id + ': cor com nome');
  }
  for (const [id, op] of estados()) semCoresFixas(montar(id, op).el, id + ' ' + JSON.stringify(op));
});

test('Biodiversidade: tudo dentro da viewBox em todos os estados', () => {
  for (const [id, op] of estados()) dentroDoViewBox(montar(id, op).el, id + ' ' + JSON.stringify(op));
});

test('Biodiversidade: sem animação e sem valores de Manual.dadosBiologia escritos à mão nos esquemas', () => {
  for (const id of IDS) {
    const f = fonte(id);
    assert.ok(!/requestAnimationFrame|setInterval|setTimeout/.test(f), id + ': sem animação');
    const semComentarios = f.replace(new RegExp('//.*$', 'gm'), '');
    assert.ok(!/(?<![\d.,])(0[.,]45|1[.,]8|6[.,]8|37)(?!\d)/.test(semComentarios), id + ': valor literal de dadosBiologia');
  }
});

test('bg-teia: nenhuma seta atravessa um círculo ou um nome, e a ponta fica fora de todos os nomes (sementes 1 a 300, nos dois modos)', () => {
  const R = 7;
  const dist = (p, a, b) => {
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1)));
    return Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dy));
  };
  const dentroDe = (P, c) => P[0] > c[0] && P[0] < c[2] && P[1] > c[1] && P[1] < c[3];
  const corta = (P, Q, c) => { // o segmento P-Q passa pelo interior da caixa c
    let t0 = 0, t1 = 1;
    const dx = Q[0] - P[0], dy = Q[1] - P[1];
    for (const [pp, qq] of [[-dx, P[0] - c[0]], [dx, c[2] - P[0]], [-dy, P[1] - c[1]], [dy, c[3] - P[1]]]) {
      if (Math.abs(pp) < 1e-12) { if (qq <= 0) return false; continue; }
      const t = qq / pp;
      if (pp < 0) { if (t > t1) return false; if (t > t0) t0 = t; } else { if (t < t0) return false; if (t < t1) t1 = t; }
    }
    return t1 - t0 > 1e-6;
  };
  for (let semente = 1; semente <= 300; semente++) for (const modo of [undefined, 'so-ver']) {
    const ctx = 'semente ' + semente + ' ' + (modo || 'normal');
    const { el } = montar('bg-teia', { semente, modo });
    const nos = todos(el).filter((n) => n.classes && n.classes.has('teia-circulo')).map((c) => [Number(c.getAttribute('cx')), Number(c.getAttribute('cy'))]);
    const caixas = todos(el).filter((n) => n.classes && n.classes.has('teia-nome')).map((t) => {
      const x = Number(t.getAttribute('x')), y = Number(t.getAttribute('y')), tam = Number(t.getAttribute('font-size'));
      const w = t.textContent.length * tam * 0.6;
      return [x - w / 2, y - tam * 0.9, x + w / 2, y + 2];
    });
    const ligs = todos(el).filter((n) => n.classes && n.classes.has('teia-ligacao'));
    assert.ok(ligs.length > 0, ctx);
    for (const l of ligs) {
      assert.equal(l.getAttribute('data-forcado'), null, ctx + ': seta sem percurso livre (reta forçada)');
      const pts = pontos(l.getAttribute('d'));
      for (let k = 1; k < pts.length; k++) {
        for (const o of nos) {
          if ([pts[k - 1], pts[k]].some((e) => Math.hypot(e[0] - o[0], e[1] - o[1]) <= R + 2)) continue; // os extremos tocam nos seus seres
          assert.ok(dist(o, pts[k - 1], pts[k]) >= R, ctx + ': seta perto do ser em ' + o);
        }
        for (const c of caixas) assert.ok(!corta(pts[k - 1], pts[k], c), ctx + ': seta atravessa um nome ' + c);
      }
      const ponta = pts[pts.length - 1];
      for (const c of caixas) assert.ok(!dentroDe(ponta, c), ctx + ': ponta dentro de um nome ' + c);
    }
  }
});

test('Biodiversidade: todos os botões de opção têm a classe botao', () => {
  for (const [id, op] of [['bg-teia', { semente: 7 }], ['bg-microscopio', {}], ['bg-enzima', {}]]) {
    const { el } = montar(id, op);
    if (id === 'bg-teia') botao(el, el.querySelector('button').textContent);
    const bs = el.querySelectorAll('button');
    assert.ok(bs.length > 0, id);
    bs.forEach((b) => assert.ok(b.classes.has('botao'), id + ': ' + b.textContent));
  }
});

test('bg-enzima: a legenda usa os limites de Manual.biologia.LIMITES_ENZIMA', () => {
  const { M, el } = montar('bg-enzima', {});
  const L = M.biologia.LIMITES_ENZIMA;
  assert.deepEqual(Object.keys(L).sort(), ['dpHDesnatura', 'tDesnatura', 'tInativa']);
  assert.ok(ver(el).includes('até ' + L.tInativa + ' °C'));
  assert.ok(ver(el).includes('a partir de ' + L.tDesnatura + ' °C'));
  assert.ok(ver(el).includes(L.dpHDesnatura + ' ou mais unidades'));
});

test('bg-enzima: «atividade máxima» só quando a atividade é exatamente 1; senão valor arredondado com ≈', () => {
  const { M, el } = montar('bg-enzima', { enzima: 'pepsina', t: 30, pH: 2 });
  const a = M.biologia.atividadeEnzima('pepsina', { t: 30, pH: 2 });
  assert.ok(a < 1);
  assert.ok(!valor(el, 'Atividade relativa').includes('máxima'));
  assert.ok(valor(el, 'Atividade relativa').startsWith('≈'), valor(el, 'Atividade relativa'));
});

test('bg-microscopio: a legenda dá a fração do campo ocupada pela célula', () => {
  const { el } = montar('bg-microscopio', { objetiva: 40, celula: 'celulaAnimal' });
  assert.ok(ver(el).includes('a célula animal ocupa ≈ 4,4 % do diâmetro do campo'), ver(el));
});
