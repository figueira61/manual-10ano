const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { carregar } = require('./ajuda.js');
const { criarDocumento } = require('./dom-minimo.js');

// Esquemas do tema «Geologia e métodos»: bg-ciclo-rochas, bg-estratos, bg-decaimento e bg-limites.
const BASE = ['js/aleatorio.js', 'esquemas/bg/calculo-dados-geologia.js', 'esquemas/bg/calculo-geologia.js', 'js/nucleo.js',
  'esquemas/nucleo/controlos.js', 'esquemas/nucleo/figura.js'];
const IDS = ['bg-ciclo-rochas', 'bg-estratos', 'bg-decaimento', 'bg-limites'];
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

// Tudo o que se desenha (texto estimado pelo número de caracteres) fica dentro da viewBox.
function dentroDoViewBox(el, ctx) {
  const svgs = el.querySelectorAll('svg');
  assert.ok(svgs.length > 0, ctx + ': tem svg');
  Array.from(svgs).forEach((svg) => {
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

// Cores só do tema: nenhum fill/stroke desenhado tem uma cor fixa (só var(--…), none ou currentColor).
function semCoresFixas(el, ctx) {
  for (const e of todos(el)) {
    if (typeof e.getAttribute !== 'function') continue;
    for (const k of ['fill', 'stroke', 'stop-color', 'color']) {
      const v = e.getAttribute(k);
      if (v === null) continue;
      assert.ok(/^(none|currentColor|var\(--[a-z0-9-]+\))$/.test(v), ctx + ': ' + k + '=' + v);
    }
    for (const k of ['fill', 'stroke', 'color', 'background']) {
      const v = e.style && e.style[k];
      if (v) assert.ok(/^(none|currentColor|var\(--[a-z0-9-]+\))$/.test(v), ctx + ': style.' + k + '=' + v);
    }
  }
}

// ---------------------------------------------------------------- comuns

test('Geologia e métodos: o id dá o caminho do ficheiro (Manual.ficheiroEsquema)', () => {
  const M = carregar('js/nucleo.js');
  for (const id of IDS) {
    assert.equal(M.ficheiroEsquema('bg', id), ficheiro(id));
    assert.ok(fs.existsSync(path.join(__dirname, '..', ficheiro(id))), id);
  }
});

test('Geologia e métodos: os 4 esquemas montam e desmontam sem ouvintes', () => {
  for (const id of IDS) {
    for (const opcoes of [{}, id === 'bg-estratos' ? { semente: 7, modo: 'so-ver' } : {}]) {
      const { montado, ouvintes, el } = montar(id, opcoes);
      if (opcoes.modo !== 'so-ver') assert.ok(ouvintes() > 0, id + ': tem ouvintes ativos');
      montado.destruir();
      assert.equal(ouvintes(), 0, id + ': zero ouvintes depois de destruir');
      assert.equal(el.childNodes.length, 0, id + ': limpa o elemento');
    }
  }
});

test('Geologia e métodos: tema escuro sem cores fixas (só variáveis CSS) e sem animação', () => {
  for (const id of IDS) {
    const f = fonte(id);
    assert.ok(!/#[0-9a-fA-F]{3,6}\b/.test(f), id + ': cor hexadecimal');
    assert.ok(!/rgba?\(|hsla?\(/.test(f), id + ': cor rgb/hsl');
    assert.ok(!/['"](white|black|red|blue|green|gray|grey|orange|brown|yellow)['"]/.test(f), id + ': cor com nome');
    assert.match(f, /var\(--/, id);
    assert.ok(!/requestAnimationFrame|setInterval|<animate/.test(f), id + ': sem animação (prefers-reduced-motion)');
    const { el } = montar(id, id === 'bg-estratos' ? { semente: 3 } : {});
    semCoresFixas(el, id);
  }
});

test('Geologia e métodos: tudo dentro da viewBox em todos os estados', () => {
  for (const r of ['magma', 'magmatica', 'sedimentos', 'sedimentar', 'metamorfica']) dentroDoViewBox(montar('bg-ciclo-rochas', { rocha: r }).el, 'ciclo ' + r);
  for (const p of ['cristalizacao', 'meteorizacao', 'diagenese', 'metamorfismo', 'fusao']) dentroDoViewBox(montar('bg-ciclo-rochas', { processo: p }).el, 'ciclo ' + p);
  for (let s = 1; s <= 60; s++) {
    dentroDoViewBox(montar('bg-estratos', { semente: s }).el, 'estratos semente ' + s);
    dentroDoViewBox(montar('bg-estratos', { semente: s, modo: 'so-ver' }).el, 'estratos so-ver semente ' + s);
  }
  const M = carregar(...BASE);
  for (const par of Object.keys(M.dadosGeologia.meiasVidas)) {
    for (let n = 1; n <= 5; n++) dentroDoViewBox(montar('bg-decaimento', { par, n }).el, 'decaimento ' + par + ' n=' + n);
  }
  for (const tipo of ['divergente', 'oceanica-continental', 'oceanica-oceanica', 'continental-continental', 'transformante']) {
    dentroDoViewBox(montar('bg-limites', { tipo }).el, 'limites ' + tipo);
  }
});

// ---------------------------------------------------------------- bg-ciclo-rochas

test('bg-ciclo-rochas: escolher «magmática» mostra as saídas para sedimentar (meteorização e erosão, depois diagénese) e para metamórfica (pressão e temperatura)', () => {
  const { el } = montar('bg-ciclo-rochas', {});
  botao(el, 'Rocha magmática');
  const sed = valor(el, 'Para rocha sedimentar');
  assert.match(sed, /meteorização e erosão/);
  assert.match(sed, /diagénese/);
  assert.ok(sed.indexOf('meteorização e erosão') < sed.indexOf('diagénese'), 'primeiro a meteorização e a erosão, depois a diagénese');
  assert.match(valor(el, 'Para rocha metamórfica'), /pressão e temperatura/);
  assert.match(valor(el, 'Para magma'), /fusão/);
  assert.match(resumo(el).textContent, /^Rocha magmática/);
  // as setas que saem da rocha magmática ficam realçadas
  const realce = Array.from(el.querySelectorAll('path')).filter((p) => p.classes.has('ciclo-seta') && p.classes.has('ciclo-realce'));
  assert.equal(realce.length, 3);
});

test('bg-ciclo-rochas: escolher um processo mostra que transformações faz; teclado com setas e Enter', () => {
  const { el } = montar('bg-ciclo-rochas', {});
  botao(el, 'Diagénese');
  assert.match(resumo(el).textContent, /^Diagénese/);
  assert.match(valor(el, 'Transforma'), /sedimentos → rocha sedimentar/);
  assert.match(ver(el), /compactação e cimentação/);
  botao(el, 'Metamorfismo');
  assert.match(valor(el, 'Transforma'), /rocha magmática → rocha metamórfica/);
  assert.match(valor(el, 'Transforma'), /rocha sedimentar → rocha metamórfica/);
  // pelo teclado: cada etapa do ciclo é focável e Enter escolhe-a; as setas passam à seguinte
  const nos = Array.from(el.querySelectorAll('g')).filter((g) => g.classes.has('ciclo-no'));
  assert.equal(nos.length, 5);
  const sed = nos.find((g) => /sedimentar/.test(g.getAttribute('aria-label')) && !/Sedimentos/.test(g.getAttribute('aria-label')));
  assert.equal(sed.getAttribute('tabindex'), '0');
  tecla(sed, 'Enter');
  assert.match(resumo(el).textContent, /^Rocha sedimentar/);
  assert.match(valor(el, 'Para magma'), /fusão/);
  const svg = el.querySelectorAll('svg')[0];
  tecla(svg, 'ArrowRight');
  assert.doesNotMatch(resumo(el).textContent, /^Rocha sedimentar/);
  assert.ok(!/NaN|undefined/.test(ver(el)));
});

// ---------------------------------------------------------------- bg-estratos

const itens = (el) => Array.from(el.querySelectorAll('li')).filter((li) => li.classes.has('estratos-item'));
const letras = (el) => itens(el).map((li) => li.getAttribute('data-rotulo'));
const NOME = { sobreposicao: 'princípio da sobreposição', intersecao: 'princípio da interseção', inclusao: 'princípio da inclusão' };

// Só teclado: foca o item na posição j, Enter para pegar, setas para mover, Enter para largar.
function moverPeloTeclado(el, de, para) {
  itens(el)[de].focus();
  tecla(document.activeElement, 'Enter');
  for (let k = de; k > para; k--) tecla(document.activeElement, 'ArrowUp');
  for (let k = de; k < para; k++) tecla(document.activeElement, 'ArrowDown');
  tecla(document.activeElement, 'Enter');
}
function ordenarPeloTeclado(el, alvo) {
  alvo.forEach((l, i) => { const j = letras(el).indexOf(l); if (j !== i) moverPeloTeclado(el, j, i); });
  assert.deepEqual(letras(el), alvo);
}
// O botão «Verificar» é um <button>: no browser, Enter com o foco nele dispara o clique.
const verificar = (el) => botao(el, 'Verificar');

test('bg-estratos: com uma semente fixa, a ordem certa confirma «certo» e mostra o princípio de cada passo (só teclado)', () => {
  for (const semente of [1, 2, 3, 11, 42]) {
    const { el, M } = montar('bg-estratos', { semente });
    const corte = M.geologia.gerarCorte(M.aleatorio.criar(semente));
    const rot = new Map(corte.elementos.map((e) => [e.id, e.rotulo]));
    const certa = corte.ordem.map((id) => rot.get(id));
    assert.equal(itens(el).length, corte.elementos.length);
    assert.notDeepEqual(letras(el), certa, 'a lista não começa já ordenada');
    ordenarPeloTeclado(el, certa);
    verificar(el);
    assert.match(resumo(el).textContent, /certo/i);
    assert.doesNotMatch(resumo(el).textContent, /errado/i);
    const passos = Array.from(el.querySelectorAll('li')).filter((li) => li.classes.has('estratos-passo'));
    assert.equal(passos.length, certa.length);
    M.geologia.ordemCorte(corte).principios.forEach((p, i) => {
      assert.ok(passos[i].textContent.startsWith(rot.get(p.id) + ' '), passos[i].textContent);
      assert.ok(passos[i].textContent.includes(NOME[p.principio]), semente + ': ' + passos[i].textContent);
    });
  }
});

test('bg-estratos: trocar dois elementos dá «errado» e indica o princípio violado', () => {
  const vistos = new Set();
  for (let semente = 1; semente <= 40; semente++) {
    const { M } = montar('bg-estratos', { semente });
    const corte = M.geologia.gerarCorte(M.aleatorio.criar(semente));
    const rot = new Map(corte.elementos.map((e) => [e.id, e.rotulo]));
    const certa = corte.ordem.map((id) => rot.get(id));
    const { principios } = M.geologia.ordemCorte(corte);
    for (let p = 0; p + 1 < certa.length; p++) {
      const { el } = montar('bg-estratos', { semente });
      ordenarPeloTeclado(el, certa);
      moverPeloTeclado(el, p + 1, p); // troca os elementos das posições p e p + 1
      verificar(el);
      const t = resumo(el).textContent;
      assert.match(t, /errado/i);
      assert.doesNotMatch(t, /^certo/i);
      assert.ok(t.includes(NOME[principios[p + 1].principio]), semente + ' p=' + p + ': ' + t);
      assert.ok(t.includes(certa[p]) && t.includes(certa[p + 1]), t);
      vistos.add(principios[p + 1].principio);
    }
  }
  assert.deepEqual([...vistos].sort(), ['inclusao', 'intersecao', 'sobreposicao']);
});

test('bg-estratos: pelo teclado, as setas sem pegar só mudam o foco; o aria-live diz o que acontece', () => {
  const { el } = montar('bg-estratos', { semente: 5 });
  const antes = letras(el);
  itens(el)[0].focus();
  tecla(document.activeElement, 'ArrowDown');
  assert.equal(document.activeElement, itens(el)[1]);
  assert.deepEqual(letras(el), antes);
  tecla(document.activeElement, 'Enter');
  assert.match(resumo(el).textContent, /pegaste/i);
  tecla(document.activeElement, 'ArrowUp');
  assert.deepEqual(letras(el), [antes[1], antes[0]].concat(antes.slice(2)));
  assert.equal(document.activeElement.getAttribute('data-rotulo'), antes[1]);
  tecla(document.activeElement, 'Escape');
  assert.match(resumo(el).textContent, /largaste/i);
  assert.ok(itens(el).every((li) => /^Posição \d+ de \d+: [A-G], /.test(li.getAttribute('aria-label'))));
});

test('bg-estratos: superfície de erosão desenhada onde uma camada assenta numa falha ou intrusão; sem letra, o texto di-lo', () => {
  let semLetra = 0, comLetra = 0;
  for (let semente = 1; semente <= 80; semente++) {
    const { el, M } = montar('bg-estratos', { semente });
    const corte = M.geologia.gerarCorte(M.aleatorio.criar(semente));
    const cortantes = corte.elementos.filter((e) => e.tipo === 'falha' || e.tipo === 'intrusao');
    const disc = corte.elementos.find((e) => e.tipo === 'discordancia');
    const tops = new Set(cortantes.filter((e) => e.coberta && e.coberta !== 'discordancia').map((e) => e.coberta));
    const linhas = (c) => Array.from(el.querySelectorAll('path')).filter((p) => p.classes.has(c));
    // uma superfície sem letra por cada camada que cobre uma falha ou intrusão
    const camadasSemLetra = new Set(linhas('erosao-sem-letra').map((p) => p.getAttribute('data-sob')));
    assert.deepEqual([...camadasSemLetra].sort(), [...tops].sort(), 'semente ' + semente);
    if (tops.size) {
      semLetra++;
      assert.match(ver(el), /superfície de erosão \(sem letra\)/, 'semente ' + semente);
    } else assert.doesNotMatch(ver(el), /sem letra/);
    if (disc) { comLetra++; assert.ok(linhas('erosao-discordancia').length >= 1, 'semente ' + semente); }
    else assert.equal(linhas('erosao-discordancia').length, 0);
  }
  assert.ok(semLetra > 10 && comLetra > 10, semLetra + ' ' + comLetra);
});

test('bg-estratos: a falha desloca as camadas que corta; as letras de todos os elementos estão no desenho', () => {
  for (let semente = 1; semente <= 30; semente++) {
    const { el, M } = montar('bg-estratos', { semente });
    const corte = M.geologia.gerarCorte(M.aleatorio.criar(semente));
    const svg = el.querySelectorAll('svg')[0];
    const desenhadas = Array.from(svg.querySelectorAll('text')).map((t) => t.textContent).filter((t) => /^[A-G]$/.test(t));
    assert.deepEqual(desenhadas.slice().sort(), corte.elementos.map((e) => e.rotulo).sort());
    const falha = corte.elementos.find((e) => e.tipo === 'falha');
    const tracos = Array.from(el.querySelectorAll('path')).filter((p) => p.classes.has('falha'));
    assert.equal(tracos.length > 0, !!falha, 'semente ' + semente);
  }
});

// Palavras que interpretam o corte (dariam pistas da ordem).
const PISTAS = /ordem|ordena|antig|recent|princípio|principio|sobreposi|interse|inclus|primeir|últim|depois|antes|posição|aplan|topo de|trunc|corta|assenta|mais antig|mais recent/i;

// Ordem de pintura fixa por categoria (camadas, superfícies de erosão, intrusão e fragmentos, falha), sem nada da história.
const CATEGORIAS = ['camada', 'erosao', 'intrusao', 'falha'];
function ordemCategorias(el) {
  const cat = (p) => (p.classes.has('camada') ? 0 : p.classes.has('erosao-sem-letra') || p.classes.has('erosao-discordancia') ? 1
    : p.classes.has('intrusao') || p.classes.has('fragmento') ? 2 : p.classes.has('falha') ? 3 : -1);
  const cs = Array.from(el.querySelectorAll('svg')[0].querySelectorAll('path')).map(cat).filter((c) => c >= 0);
  return CATEGORIAS.length === 4 && cs.every((c, i) => i === 0 || c >= cs[i - 1]);
}

test('bg-estratos: corte grande e sem faixa vazia: camadas com ≥ 40 px a 375 px de largura, falha bem visível', () => {
  for (let semente = 1; semente <= 80; semente++) {
    for (const modo of [undefined, 'so-ver']) {
      const { el } = montar('bg-estratos', { semente, modo });
      const svg = el.querySelectorAll('svg')[0];
      const [, , W, H] = svg.getAttribute('viewBox').split(' ').map(Number);
      const minimo = (40 * W) / 375; // 40 px quando a figura tem 375 px de largura
      const camadas = Array.from(svg.querySelectorAll('path')).filter((p) => p.classes.has('camada'));
      const ys = camadas.flatMap((p) => pontos(p.getAttribute('d')).map((q) => q[1]));
      assert.ok(Math.min(...ys) <= 0.1 * H, 'semente ' + semente + ': faixa vazia por cima (topo em ' + Math.min(...ys) + ' de ' + H + ')');
      assert.ok(Math.max(...ys) >= 0.97 * H, 'semente ' + semente + ': faixa vazia por baixo');
      const xs = camadas.flatMap((p) => pontos(p.getAttribute('d')).map((q) => q[0]));
      assert.ok(Math.min(...xs) <= 0.02 * W && Math.max(...xs) >= 0.98 * W, 'semente ' + semente + ': não ocupa a largura');
      // espessura de cada camada no bloco que não se move (x = 24), em unidades da viewBox
      camadas.forEach((p) => {
        const pts = pontos(p.getAttribute('d'));
        const cruz = [];
        for (let i = 0; i < pts.length; i++) {
          const [a, b] = [pts[i], pts[(i + 1) % pts.length]];
          if ((a[0] - 24) * (b[0] - 24) <= 0 && a[0] !== b[0]) cruz.push(a[1] + ((24 - a[0]) * (b[1] - a[1])) / (b[0] - a[0]));
        }
        if (cruz.length >= 2) {
          const e = Math.max(...cruz) - Math.min(...cruz);
          assert.ok(e >= minimo, 'semente ' + semente + ': camada com ' + e.toFixed(1) + ' < ' + minimo.toFixed(1) + ' (H = ' + H + ')');
          assert.ok(e / H >= minimo / H, 'proporção');
        }
      });
      const falha = Array.from(svg.querySelectorAll('path')).find((p) => p.classes.has('falha'));
      if (falha) {
        assert.ok(Number(falha.getAttribute('stroke-width')) >= 3, 'traço da falha grosso');
        const fy = pontos(falha.getAttribute('d')).map((q) => q[1]);
        assert.ok(Math.max(...fy) - Math.min(...fy) >= minimo, 'semente ' + semente + ': a falha atravessa pelo menos uma camada inteira');
      }
      if (!modo) assert.ok(ordemCategorias(el), 'semente ' + semente + ': ordem de pintura por categoria');
    }
  }
});

test('bg-estratos em modo «so-ver»: desenha o corte com as letras, sem ordenação e sem nada que revele a ordem', () => {
  for (let semente = 1; semente <= 40; semente++) {
    const { el, M } = montar('bg-estratos', { semente, modo: 'so-ver' });
    const corte = M.geologia.gerarCorte(M.aleatorio.criar(semente));
    assert.equal(itens(el).length, 0);
    assert.equal(el.querySelectorAll('button').length, 0);
    assert.equal(el.querySelectorAll('ol').length, 0);
    const texto = [ver(el)].concat(rotulosAria(el)).join(' | ');
    assert.doesNotMatch(texto, PISTAS, 'semente ' + semente + ': ' + texto);
    // nem o DOM dá pistas: sem ids internos (data-sob) e os caminhos por categoria, não pela ordem cronológica
    assert.ok(!todos(el).some((n) => typeof n.getAttribute === 'function' && n.getAttribute('data-sob') !== null), 'data-sob em so-ver');
    assert.ok(ordemCategorias(el), 'semente ' + semente + ': caminhos fora da ordem fixa por categoria');
    // as letras aparecem por ordem alfabética (no desenho e no texto), não pela ordem do corte
    const svg = el.querySelectorAll('svg')[0];
    const desenhadas = Array.from(svg.querySelectorAll('text')).map((t) => t.textContent).filter((t) => /^[A-G]$/.test(t));
    assert.deepEqual(desenhadas, corte.elementos.map((e) => e.rotulo).sort());
    const noTexto = Array.from(el.querySelectorAll('li')).map((li) => (/^([A-G]):/.exec(li.textContent) || [])[1]);
    assert.deepEqual(noTexto, corte.elementos.map((e) => e.rotulo).sort());
    assert.ok(!todos(el).some((n) => typeof n.getAttribute === 'function' && (n.getAttribute('data-ordem') || n.getAttribute('data-principio'))));
  }
});

test('bg-estratos a ordenar: antes de «Verificar» a nota da erosão é neutra; a interpretação só aparece depois', () => {
  let vistos = 0;
  for (let semente = 1; semente <= 40; semente++) {
    const { el, M } = montar('bg-estratos', { semente });
    const corte = M.geologia.gerarCorte(M.aleatorio.criar(semente));
    const temNota = corte.elementos.some((e) => (e.tipo === 'falha' || e.tipo === 'intrusao') && e.coberta && e.coberta !== 'discordancia');
    const notas = () => Array.from(el.querySelectorAll('p')).filter((p) => p.classes.has('estratos-nota')).map((p) => p.textContent);
    const svg = el.querySelectorAll('svg')[0];
    const antes = notas().concat(svg.getAttribute('aria-label')).join(' | ');
    assert.doesNotMatch(antes, PISTAS, 'semente ' + semente + ': ' + antes);
    assert.ok(!/aplanou/.test(ver(el)));
    verificar(el);
    const depois = Array.from(el.querySelectorAll('p')).filter((p) => p.classes.has('estratos-interpretacao')).map((p) => p.textContent).join(' ');
    if (temNota) { vistos++; assert.match(depois, /a erosão aplanou o topo de [A-G] \(/, 'semente ' + semente); }
    else assert.equal(depois, '');
    assert.doesNotMatch(svg.getAttribute('aria-label'), PISTAS, 'aria-label continua neutro');
  }
  assert.ok(vistos > 10);
});

// Revisão final: «fica truncada» com um só elemento sob a superfície; «ficam truncadas» com a falha e a intrusão juntas.
test('bg-estratos: a interpretação concorda em número com os elementos truncados', () => {
  let um = 0, dois = 0;
  for (let semente = 1; semente <= 400; semente++) {
    const { el, M } = montar('bg-estratos', { semente });
    const corte = M.geologia.gerarCorte(M.aleatorio.criar(semente));
    const sob = {};
    for (const e of corte.elementos) if ((e.tipo === 'falha' || e.tipo === 'intrusao') && e.coberta && e.coberta !== 'discordancia') sob[e.coberta] = (sob[e.coberta] || 0) + 1;
    if (!Object.keys(sob).length) continue;
    verificar(el);
    const frases = Array.from(el.querySelectorAll('p')).filter((p) => p.classes.has('estratos-interpretacao')).map((p) => p.textContent).join(' ');
    for (const n of Object.values(sob)) {
      if (n > 1) { dois++; assert.match(frases, /, que ficam truncadas por ela/, 'semente ' + semente + ': ' + frases); }
      else { um++; assert.match(frases, /, que fica truncada por ela/, 'semente ' + semente + ': ' + frases); }
    }
    assert.doesNotMatch(frases, / e [A-G] \([^)]*\), que fica truncada/, 'semente ' + semente + ': ' + frases);
  }
  assert.ok(um > 5 && dois >= 1, um + ' ' + dois);
});

// ---------------------------------------------------------------- bg-decaimento

test('bg-decaimento: n = 2 mostra a fração 0,25, a razão 3 e a idade 2 × meia-vida, também em texto', () => {
  const { el, M } = montar('bg-decaimento', { par: 'C-14', n: 2 });
  assert.match(valor(el, 'Fração de isótopo-pai (¹⁴C)'), /^0,25 \(1\/4\)/);
  assert.match(valor(el, 'Razão isótopo-filho/isótopo-pai (¹⁴N/¹⁴C)'), /^3\b/);
  const idade = valor(el, 'Idade');
  assert.match(idade, /2 × meia-vida/);
  assert.match(idade, /2 × 5730 anos = 11\s460 anos/);
  assert.equal(M.dadosGeologia.meiasVidas['C-14'].anos, 5730);
  assert.match(resumo(el).textContent, /2 meias-vidas/);
  assert.match(resumo(el).textContent, /0,25/);
  assert.match(el.querySelectorAll('svg')[0].getAttribute('aria-label'), /0,25/);
});

test('bg-decaimento: o par e as meias-vidas vêm de Manual.dadosGeologia; o slider e as setas mudam n (1 a 5)', () => {
  assert.ok(!/5730|1\.25e9|4\.47e9|7\.04e8|4\.9e10/.test(fonte('bg-decaimento')), 'meia-vida escrita à mão');
  const { el } = montar('bg-decaimento', {});
  botao(el, '⁴⁰K → ⁴⁰Ar');
  const s = el.querySelectorAll('input')[0];
  s.value = '3';
  s.dispatch('input');
  assert.match(valor(el, 'Fração de isótopo-pai (⁴⁰K)'), /^0,125 \(1\/8\)/);
  assert.match(valor(el, 'Idade'), /3 × 1,25 × 10⁹ anos = 3,75 × 10⁹ anos/);
  const svg = el.querySelectorAll('svg')[0];
  tecla(svg, 'ArrowRight');
  assert.equal(s.value, '4');
  for (let k = 0; k < 6; k++) tecla(svg, 'ArrowRight');
  assert.equal(s.value, '5');
  for (let k = 0; k < 9; k++) tecla(svg, 'ArrowLeft');
  assert.equal(s.value, '1');
  assert.match(valor(el, 'Fração de isótopo-pai (⁴⁰K)'), /^0,5 \(1\/2\)/);
  assert.ok(!/NaN|undefined|Infinity/.test(ver(el)));
});

test('bg-decaimento: o ⁴⁰K é ramificado (também dá ⁴⁰Ca): só fração de pai e idade, sem razão filho/pai, com nota', () => {
  for (let n = 1; n <= 5; n++) {
    const { el, M } = montar('bg-decaimento', { par: 'K-40', n });
    assert.equal(M.dadosGeologia.meiasVidas['K-40'].outroFilho, '⁴⁰Ca');
    const dts = Array.from(el.querySelectorAll('dt')).map((d) => d.textContent);
    assert.ok(!dts.some((t) => /Razão|isótopo-filho \(/.test(t)), 'sem razão nem fração de filho: ' + dts.join(' | '));
    assert.ok(dts.includes('Fração de isótopo-pai (⁴⁰K)') && dts.includes('Idade'));
    const texto = ver(el) + ' ' + rotulosAria(el).join(' ');
    assert.ok(!/razão ⁴⁰Ar\/⁴⁰K|⁴⁰Ar\/⁴⁰K =/.test(texto), texto);
    assert.match(ver(el), /o ⁴⁰K também origina ⁴⁰Ca; por isso não se usa aqui a razão filho\/pai/);
    assert.equal(Array.from(el.querySelectorAll('path')).filter((p) => p.classes.has('curva-filho')).length, 0);
  }
  // os outros pares têm razão e não têm a nota
  const { el } = montar('bg-decaimento', { par: 'U-238', n: 1 });
  assert.match(valor(el, 'Razão isótopo-filho/isótopo-pai (²⁰⁶Pb/²³⁸U)'), /^1\b/);
  assert.doesNotMatch(ver(el), /também origina/);
});

test('bg-decaimento: mostra a fonte da tabela de meias-vidas (Manual.dadosGeologia.fontes)', () => {
  const { el, M } = montar('bg-decaimento', {});
  const p = Array.from(el.querySelectorAll('p')).find((x) => x.classes.has('decaimento-fonte'));
  assert.ok(p, 'linha da fonte');
  assert.equal(p.textContent, 'Fonte: ' + M.dadosGeologia.fontes.meiasVidas);
});

test('SVG focáveis com teclas não são role="img"', () => {
  for (const id of IDS) {
    const { el } = montar(id, id === 'bg-estratos' ? { semente: 2 } : {});
    Array.from(el.querySelectorAll('svg')).forEach((svg) => {
      if (svg.getAttribute('tabindex') !== null) assert.notEqual(svg.getAttribute('role'), 'img', id);
    });
  }
});

test('bg-estratos: cancelar um arrasto (dragend) não deixa o elemento preso', () => {
  const { el } = montar('bg-estratos', { semente: 4 });
  const antes = letras(el);
  itens(el)[0].dispatch('dragstart', {});
  itens(el)[0].dispatch('dragend', {});
  itens(el)[2].dispatch('drop', { preventDefault() {} });
  assert.deepEqual(letras(el), antes);
});

// ---------------------------------------------------------------- bg-limites

const LIMITES = {
  divergente: { tem: ['dorsal', 'rifte', 'nova litosfera oceânica', 'afastam-se'], nao: ['fossa', 'subducção'] },
  'oceanica-continental': { tem: ['fossa', 'subducção', 'arco vulcânico continental', 'aproximam-se'], nao: ['arco insular', 'rifte'] },
  'oceanica-oceanica': { tem: ['fossa', 'subducção', 'arco insular vulcânico', 'aproximam-se'], nao: ['arco vulcânico continental', 'rifte'] },
  'continental-continental': { tem: ['colisão', 'cadeia montanhosa', 'aproximam-se'], nao: ['fossa', 'arco'] },
  transformante: { tem: ['falha transformante', 'deslizam lado a lado'], nao: ['fossa', 'subducção', 'arco'] },
};

test('bg-limites: cada um dos 5 tipos mostra as estruturas certas (e não as dos outros)', () => {
  for (const [tipo, { tem, nao }] of Object.entries(LIMITES)) {
    const { el } = montar('bg-limites', { tipo });
    const estr = valor(el, 'Estruturas') + ' ' + valor(el, 'Movimento das placas');
    tem.forEach((t) => assert.ok(estr.includes(t), tipo + ': ' + t + ' em «' + estr + '»'));
    nao.forEach((t) => assert.ok(!estr.includes(t), tipo + ': não ' + t + ' em «' + estr + '»'));
    const svg = el.querySelectorAll('svg')[0];
    tem.slice(0, 2).forEach((t) => assert.ok(svg.getAttribute('aria-label').includes(t), tipo + ' aria: ' + t));
  }
});

test('bg-limites: os botões e as setas mudam o tipo de limite; o texto do movimento e o aria-pressed acompanham', () => {
  const { el } = montar('bg-limites', {});
  botao(el, 'Oceânica–continental');
  assert.match(valor(el, 'Estruturas'), /arco vulcânico continental/);
  const pressionado = Array.from(el.querySelectorAll('button')).filter((b) => b.getAttribute('aria-pressed') === 'true');
  assert.equal(pressionado.length, 1);
  assert.match(pressionado[0].textContent, /Oceânica–continental/);
  const svg = el.querySelectorAll('svg')[0];
  tecla(svg, 'ArrowRight');
  assert.match(valor(el, 'Estruturas'), /arco insular vulcânico/);
  tecla(svg, 'ArrowLeft');
  tecla(svg, 'ArrowLeft');
  assert.match(valor(el, 'Estruturas'), /dorsal/);
  assert.match(resumo(el).textContent, /^Limite divergente/);
});
