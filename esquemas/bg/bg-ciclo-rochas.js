globalThis.Manual = globalThis.Manual || {};
Manual.esquemas = Manual.esquemas || {};

// Esquema bg-ciclo-rochas: o ciclo das rochas. Cinco etapas (magma, rocha magmática, sedimentos, rocha sedimentar e
// rocha metamórfica) ligadas por setas numeradas, cada uma com o seu processo. A aluna toca numa rocha (ou etapa) e vê
// os caminhos que dela saem, com o nome de cada processo (p. ex. magmática → meteorização e erosão → sedimentos →
// diagénese → sedimentar); ou toca num processo e vê que transformações faz. Funciona pelo teclado: cada etapa é focável
// (Enter ou espaço escolhe-a) e as setas do teclado, com o foco no desenho, passam à etapa seguinte.
// Sem animação: respeita prefers-reduced-motion. Opções: { rocha: id da etapa } ou { processo: id do processo }.
Manual.esquemas.registar('bg-ciclo-rochas', {
  montar(el, opcoes) {
    opcoes = opcoes || {};
    const NS = 'http://www.w3.org/2000/svg';

    // Fonte de verdade: etapas, processos e transformações do ciclo das rochas.
    const ETAPAS = [
      { id: 'magma', nome: 'Magma', x: 64, y: 150, cor: 'var(--cor-6)' },
      { id: 'magmatica', nome: 'Rocha magmática', x: 64, y: 40, cor: 'var(--cor-5)' },
      { id: 'sedimentos', nome: 'Sedimentos', x: 256, y: 40, cor: 'var(--cor-3)' },
      { id: 'sedimentar', nome: 'Rocha sedimentar', x: 256, y: 150, cor: 'var(--cor-2)' },
      { id: 'metamorfica', nome: 'Rocha metamórfica', x: 160, y: 212, cor: 'var(--cor-4)' },
    ];
    const PROCESSOS = {
      cristalizacao: { nome: 'Arrefecimento e cristalização', curto: 'arrefecimento e cristalização do magma (consolidação)',
        explica: 'o magma arrefece e os minerais cristalizam: em profundidade, devagar (rochas intrusivas, de grão grosseiro, como o granito); à superfície, depressa (rochas extrusivas, de grão fino, como o basalto)' },
      meteorizacao: { nome: 'Meteorização e erosão', curto: 'meteorização e erosão',
        explica: 'à superfície, a rocha altera-se e desagrega-se (meteorização) e os fragmentos são arrancados (erosão), transportados pela água, pelo vento ou pelo gelo e depositados (sedimentação)' },
      diagenese: { nome: 'Diagénese', curto: 'diagénese (compactação e cimentação)',
        explica: 'os sedimentos depositados em camadas são compactados pelo peso dos que ficam por cima e cimentados: transformam-se em rocha sedimentar' },
      metamorfismo: { nome: 'Metamorfismo', curto: 'metamorfismo: aumento de pressão e temperatura, no estado sólido',
        explica: 'em profundidade, com o aumento de pressão e temperatura, os minerais e a textura da rocha mudam sem que ela funda' },
      fusao: { nome: 'Fusão', curto: 'fusão',
        explica: 'a temperaturas muito altas, a rocha funde (total ou parcialmente) e forma magma' },
    };
    // Setas do ciclo: [de, para, processo]. Os números das setas são a posição nesta lista + 1.
    const SETAS = [
      ['magma', 'magmatica', 'cristalizacao'],
      ['magmatica', 'sedimentos', 'meteorizacao'],
      ['sedimentos', 'sedimentar', 'diagenese'],
      ['sedimentar', 'sedimentos', 'meteorizacao'],
      ['metamorfica', 'sedimentos', 'meteorizacao'],
      ['magmatica', 'metamorfica', 'metamorfismo'],
      ['sedimentar', 'metamorfica', 'metamorfismo'],
      ['metamorfica', 'magma', 'fusao'],
      ['magmatica', 'magma', 'fusao'],
      // a rocha sedimentar também pode fundir (em geral depois de metamorfizada): seta por baixo do desenho
      ['sedimentar', 'magma', 'fusao', 'por-baixo'],
    ];
    const etapa = (id) => ETAPAS.find((e) => e.id === id);
    const nomeMin = (id) => etapa(id).nome.toLowerCase();
    const est = ETAPAS.some((e) => e.id === opcoes.rocha) ? { rocha: opcoes.rocha, processo: null }
      : PROCESSOS[opcoes.processo] ? { rocha: null, processo: opcoes.processo } : { rocha: 'magmatica', processo: null };

    function criar(tag, classe, texto) {
      const e = document.createElement(tag);
      if (classe) e.className = classe;
      if (texto !== undefined) e.textContent = texto;
      return e;
    }
    function svgEl(nome, atributos, pai) {
      const e = document.createElementNS(NS, nome);
      for (const k in atributos) e.setAttribute(k, atributos[k]);
      if (pai) pai.appendChild(e);
      return e;
    }
    const ouvintes = [];
    const ouvir = (alvo, tipo, fn) => { alvo.addEventListener(tipo, fn); ouvintes.push([alvo, tipo, fn]); };
    const f1 = (v) => Math.round(v * 10) / 10;

    el.textContent = '';
    const raiz = criar('div', 'esq-ciclo-rochas');
    el.appendChild(raiz);
    const grupo = (rotulo) => { const g = criar('div', 'esq-controlos'); g.setAttribute('role', 'group'); g.setAttribute('aria-label', rotulo); raiz.appendChild(g); return g; };
    const zRochas = grupo('Etapas do ciclo');
    const zProc = grupo('Processos');
    const botoes = [];
    const botao = (pai, rotulo, sel) => {
      const b = criar('button', 'btn', rotulo);
      b.type = 'button';
      ouvir(b, 'click', () => { escolher(sel); });
      pai.appendChild(b);
      botoes.push({ b, sel });
    };
    ETAPAS.forEach((e) => botao(zRochas, e.nome, { rocha: e.id, processo: null }));
    Object.keys(PROCESSOS).forEach((p) => botao(zProc, PROCESSOS[p].nome, { rocha: null, processo: p }));

    const L = 320, ALT = 248;
    const svg = svgEl('svg', { viewBox: '0 0 ' + L + ' ' + ALT, width: '100%', role: 'group', tabindex: '0', class: 'ciclo-svg' }, raiz);
    svg.style.maxWidth = '480px';
    svg.style.height = 'auto';
    svg.style.display = 'block';
    svg.style.margin = '8px auto';
    const resumo = criar('p', 'esq-resumo');
    resumo.setAttribute('aria-live', 'polite');
    raiz.appendChild(resumo);
    const zonaTexto = criar('div');
    raiz.appendChild(zonaTexto);

    // Geometria fixa: caixas das etapas e setas entre as bordas das caixas (as setas de sentidos opostos entre as mesmas
    // etapas ficam lado a lado).
    const MW = 48, MH = 15; // meia largura e meia altura das caixas
    function bordo(de, para) {
      const dx = para.x - de.x, dy = para.y - de.y;
      const t = Math.min(dx ? MW / Math.abs(dx) : Infinity, dy ? MH / Math.abs(dy) : Infinity);
      return [de.x + dx * t, de.y + dy * t];
    }
    const Y_BAIXO = 237;
    const geometria = SETAS.map(([a, b, , via]) => {
      const A = etapa(a), B = etapa(b);
      if (via === 'por-baixo') {
        const ini = [A.x, A.y + MH], fim = [B.x, B.y + MH];
        return { ini, fim, pts: [ini, [A.x, Y_BAIXO], [B.x, Y_BAIXO], fim], ux: 0, uy: -1, nx: 1, ny: 0, meio: [(A.x + B.x) / 2, Y_BAIXO] };
      }
      const par = SETAS.some(([c, d]) => c === b && d === a);
      const len = Math.hypot(B.x - A.x, B.y - A.y);
      const nx = -(B.y - A.y) / len, ny = (B.x - A.x) / len; // normal (à esquerda do sentido da seta)
      const o = par ? 6 : 0;
      const p1 = bordo(A, B), p2 = bordo(B, A);
      const ini = [p1[0] + nx * o, p1[1] + ny * o], fim = [p2[0] + nx * o, p2[1] + ny * o];
      const ux = (B.x - A.x) / len, uy = (B.y - A.y) / len;
      const meio = [(ini[0] + fim[0]) / 2 + nx * 11, (ini[1] + fim[1]) / 2 + ny * 11];
      return { ini, fim, ux, uy, nx, ny, meio };
    });

    // O desenho faz-se uma vez; ao escolher, só mudam as classes, as cores e os atributos ARIA.
    const setas = SETAS.map((s, k) => {
      const g = geometria[k];
      const [x2, y2] = g.fim.map(f1);
      const hx = g.fim[0] - g.ux * 7, hy = g.fim[1] - g.uy * 7;
      const corpo = (g.pts || [g.ini, g.fim]).map((p, i) => (i ? 'L' : 'M') + f1(p[0]) + ' ' + f1(p[1])).join(' ');
      const d = corpo + ' M' + f1(hx + g.nx * 4) + ' ' + f1(hy + g.ny * 4) + ' L' + x2 + ' ' + y2
        + ' L' + f1(hx - g.nx * 4) + ' ' + f1(hy - g.ny * 4);
      const linha = svgEl('path', { class: 'ciclo-seta', d, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, svg);
      const [mx, my] = g.meio.map(f1);
      const circ = svgEl('circle', { cx: mx, cy: my, r: 7, fill: 'var(--superficie)', 'stroke-width': 1 }, svg);
      const t = svgEl('text', { x: mx, y: f1(my + 3), 'text-anchor': 'middle', 'font-size': 8, fill: 'var(--texto)' }, svg);
      t.textContent = String(k + 1);
      return { linha, circ };
    });
    const nos = ETAPAS.map((e) => {
      const g = svgEl('g', { class: 'ciclo-no', tabindex: '0', role: 'button', 'aria-label': e.nome }, svg);
      const caixa = svgEl('rect', { x: e.x - MW, y: e.y - MH, width: 2 * MW, height: 2 * MH, rx: 6, fill: e.cor }, g);
      const t = svgEl('text', { x: e.x, y: e.y + 3, 'text-anchor': 'middle', 'font-size': 9, fill: 'var(--texto)' }, g);
      t.textContent = e.nome;
      return { g, id: e.id, caixa, t };
    });
    function desenhar() {
      const realce = (k) => (est.rocha ? SETAS[k][0] === est.rocha : SETAS[k][2] === est.processo);
      // continuação de um caminho que passa pelos sedimentos (meteorização e erosão, depois diagénese)
      const continua = (k) => !!est.rocha && est.rocha !== 'sedimentos' && SETAS[k][0] === 'sedimentos'
        && SETAS.some(([a, b]) => a === est.rocha && b === 'sedimentos');
      setas.forEach(({ linha, circ }, k) => {
        const r = realce(k), c = continua(k);
        const cor = r ? 'var(--cor-1)' : c ? 'var(--cor-2)' : 'var(--texto-suave)';
        linha.setAttribute('class', 'ciclo-seta' + (r ? ' ciclo-realce' : '') + (c ? ' ciclo-continua' : ''));
        linha.setAttribute('stroke', cor);
        linha.setAttribute('stroke-width', r || c ? 2.6 : 1.4);
        linha.setAttribute('stroke-dasharray', r || c ? 'none' : '4 3');
        circ.setAttribute('stroke', cor);
      });
      nos.forEach(({ g, id, caixa, t }) => {
        const sel = est.rocha === id;
        g.setAttribute('class', 'ciclo-no' + (sel ? ' ciclo-escolhido' : ''));
        g.setAttribute('aria-pressed', sel ? 'true' : 'false');
        caixa.setAttribute('fill-opacity', sel ? 0.55 : 0.25);
        caixa.setAttribute('stroke', sel ? 'var(--cor-1)' : 'var(--texto)');
        caixa.setAttribute('stroke-width', sel ? 2.4 : 1);
        t.setAttribute('font-weight', sel ? 700 : 400);
      });
    }

    // Caminhos a partir de uma etapa: cada seta que sai dela; pelos sedimentos, continua até à rocha sedimentar.
    function caminhos(id) {
      const r = [];
      SETAS.forEach(([a, b, p], k) => {
        if (a !== id) return;
        if (b === 'sedimentos' && id !== 'sedimentos') {
          r.push({ para: 'sedimentar', texto: PROCESSOS.meteorizacao.curto + ' (seta ' + (k + 1) + '): formam-se sedimentos, que são transportados e depositados; depois '
            + PROCESSOS.diagenese.curto + ' (seta 3)' });
        } else r.push({ para: b, texto: PROCESSOS[p].curto + ' (seta ' + (k + 1) + ')' });
      });
      return r;
    }

    function atualizar() {
      botoes.forEach(({ b, sel }) => b.setAttribute('aria-pressed', (sel.rocha && sel.rocha === est.rocha) || (sel.processo && sel.processo === est.processo) ? 'true' : 'false'));
      desenhar();
      zonaTexto.textContent = '';
      const dl = criar('dl', 'painel-valores');
      const linha = (r, v) => { dl.appendChild(criar('dt', '', r)); dl.appendChild(criar('dd', '', v)); };
      if (est.rocha) {
        const e = etapa(est.rocha);
        const cs = caminhos(est.rocha);
        cs.forEach((c) => linha('Para ' + nomeMin(c.para), c.texto));
        resumo.textContent = e.nome + ': ' + cs.map((c) => nomeMin(c.para) + ' por ' + c.texto.replace(/ \(seta \d+\)/g, '').replace(/:.*?; depois /, ', depois ')).join('; ') + '.';
        svg.setAttribute('aria-label', 'Ciclo das rochas, com ' + e.nome.toLowerCase() + ' escolhida. Caminhos: '
          + cs.map((c) => 'para ' + nomeMin(c.para) + ', ' + c.texto).join('; ') + '. Setas do teclado: etapa seguinte.');
      } else {
        const p = PROCESSOS[est.processo];
        const ks = SETAS.map((s, k) => k).filter((k) => SETAS[k][2] === est.processo);
        linha('Transforma', ks.map((k) => nomeMin(SETAS[k][0]) + ' → ' + nomeMin(SETAS[k][1]) + ' (seta ' + (k + 1) + ')').join('; '));
        linha('O que acontece', p.explica);
        resumo.textContent = p.nome + ': ' + ks.map((k) => nomeMin(SETAS[k][0]) + ' → ' + nomeMin(SETAS[k][1])).join('; ') + '.';
        svg.setAttribute('aria-label', 'Ciclo das rochas, com o processo ' + p.nome.toLowerCase() + ' escolhido: ' + p.explica + '. Setas do teclado: etapa seguinte.');
      }
      zonaTexto.appendChild(dl);
      const lista = criar('ol', 'ciclo-setas');
      SETAS.forEach(([a, b, p]) => lista.appendChild(criar('li', '', nomeMin(a) + ' → ' + nomeMin(b) + ': ' + PROCESSOS[p].curto)));
      zonaTexto.appendChild(criar('p', 'esq-subtitulo', 'Setas do ciclo'));
      zonaTexto.appendChild(lista);
    }

    function escolher(sel) {
      est.rocha = sel.rocha;
      est.processo = sel.processo;
      atualizar();
    }

    // Teclado: Enter ou espaço numa etapa escolhe-a; as setas, com o foco no desenho, passam à etapa seguinte ou anterior.
    nos.forEach(({ g, id }) => {
      ouvir(g, 'keydown', (ev) => {
        if (ev.key !== 'Enter' && ev.key !== ' ') return;
        ev.preventDefault();
        if (ev.stopPropagation) ev.stopPropagation();
        escolher({ rocha: id, processo: null });
      });
      ouvir(g, 'click', () => escolher({ rocha: id, processo: null }));
    });
    ouvir(svg, 'keydown', (ev) => {
      const d = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[ev.key];
      if (!d) return;
      ev.preventDefault();
      const i = est.rocha ? ETAPAS.findIndex((e) => e.id === est.rocha) : -1;
      const novo = (i + d + ETAPAS.length) % ETAPAS.length;
      escolher({ rocha: ETAPAS[novo].id, processo: null });
      if (nos[novo].g.focus) nos[novo].g.focus();
    });

    atualizar();

    return {
      destruir() {
        ouvintes.forEach(([a, t, fn]) => a.removeEventListener(t, fn));
        ouvintes.length = 0;
        el.textContent = '';
      },
    };
  },
});
