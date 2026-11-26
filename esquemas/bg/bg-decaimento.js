globalThis.Manual = globalThis.Manual || {};
Manual.esquemas = Manual.esquemas || {};

// Esquema bg-decaimento: decaimento radioativo e datação numérica. A aluna escolhe um par isótopo-pai/isótopo-filho
// (Manual.dadosGeologia.meiasVidas, com fonte) e o número n de meias-vidas decorridas (inteiro de 1 a 5: sem logaritmos,
// spec §9.2). Vê as curvas da fração de pai (1/2ⁿ) e de filho (1 − 1/2ⁿ) em função do tempo, em meias-vidas, e, em texto,
// a fração de pai, a razão filho/pai (2ⁿ − 1) e a idade t = n × meia-vida. Cálculos de Manual.geologia.
// Sem animação: o desenho só muda com as escolhas, por isso respeita prefers-reduced-motion.
// Opções: { par: 'C-14' | 'K-40' | 'U-238' | 'U-235' | 'Rb-87', n: 1–5 }.
Manual.esquemas.registar('bg-decaimento', {
  montar(el, opcoes) {
    opcoes = opcoes || {};
    const NS = 'http://www.w3.org/2000/svg';
    const G = Manual.geologia;
    const pares = Manual.dadosGeologia.meiasVidas;
    const chaves = Object.keys(pares);
    const NMIN = 1, NMAX = 5;
    const est = {
      par: chaves.includes(opcoes.par) ? opcoes.par : chaves[0],
      n: Number.isInteger(opcoes.n) ? Math.min(NMAX, Math.max(NMIN, opcoes.n)) : 1,
    };
    const f1 = (v) => Math.round(v * 10) / 10;
    const num = (v) => Number(v).toLocaleString('pt-PT', { maximumFractionDigits: 3 });
    const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
    // anos: inteiros até 10⁶; acima, notação científica (1,25 × 10⁹)
    function anos(v) {
      if (v < 1e6) return num(Math.round(v)) + ' anos';
      let e = Math.floor(Math.log10(v));
      let m = Number((v / 10 ** e).toPrecision(4));
      if (m >= 10) { m /= 10; e += 1; }
      return num(m) + ' × 10' + String(e).split('').map((c) => SUP[c]).join('') + ' anos';
    }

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

    el.textContent = '';
    const raiz = criar('div', 'esq-decaimento');
    el.appendChild(raiz);

    const zPar = criar('div', 'esq-controlos');
    zPar.setAttribute('role', 'group');
    zPar.setAttribute('aria-label', 'Par isótopo-pai → isótopo-filho');
    raiz.appendChild(zPar);
    const botoes = chaves.map((k) => {
      const b = criar('button', 'btn', pares[k].pai + ' → ' + pares[k].filho);
      b.type = 'button';
      ouvir(b, 'click', () => { est.par = k; atualizar(); });
      zPar.appendChild(b);
      return { b, k };
    });

    const zN = criar('div', 'esq-controlos');
    raiz.appendChild(zN);
    const rot = criar('label');
    const rotTexto = criar('span', '', 'Meias-vidas decorridas (n): ');
    const slider = criar('input');
    slider.type = 'range';
    slider.min = String(NMIN);
    slider.max = String(NMAX);
    slider.step = '1';
    slider.value = String(est.n);
    const saida = criar('output', '', String(est.n));
    rot.appendChild(rotTexto);
    rot.appendChild(slider);
    rot.appendChild(saida);
    zN.appendChild(rot);
    ouvir(slider, 'input', () => { est.n = Math.min(NMAX, Math.max(NMIN, Math.round(Number(slider.value)) || NMIN)); atualizar(); });

    const L = 320, ALT = 200;
    const svg = svgEl('svg', { viewBox: '0 0 ' + L + ' ' + ALT, width: '100%', role: 'group', tabindex: '0', class: 'decaimento-svg' }, raiz);
    svg.style.maxWidth = '480px';
    svg.style.height = 'auto';
    svg.style.display = 'block';
    svg.style.margin = '8px auto';
    const resumo = criar('p', 'esq-resumo');
    resumo.setAttribute('aria-live', 'polite');
    raiz.appendChild(resumo);
    const zonaTexto = criar('div');
    raiz.appendChild(zonaTexto);

    const texto = (x, y, t, ancora, tam, extra) => {
      const e = svgEl('text', Object.assign({ x, y, 'text-anchor': ancora || 'middle', 'font-size': tam || 9, fill: 'var(--texto)' }, extra), svg);
      e.textContent = t;
      return e;
    };

    // Eixos: t de 0 a 5 meias-vidas; fração de 0 a 1.
    const X0 = 40, X1 = 300, YT = 24, YB = 160;
    const px = (t) => X0 + (t / NMAX) * (X1 - X0);
    const py = (f) => YB - f * (YB - YT);

    function atualizar() {
      const par = pares[est.par];
      const n = est.n;
      const fp = G.fracaoPai(n);
      // ⁴⁰K ramificado (outroFilho): o ⁴⁰Ar não é todo o filho, por isso não há razão filho/pai nem curva do filho
      const ramificado = !!par.outroFilho;
      const razao = ramificado ? null : G.razaoFilhoPai(n);
      const idade = G.idadeRadiometrica(est.par, n);
      const denom = 2 ** n;
      slider.value = String(n);
      saida.textContent = String(n);
      botoes.forEach((r) => r.b.setAttribute('aria-pressed', r.k === est.par ? 'true' : 'false'));

      svg.textContent = '';
      for (let k = 0; k <= NMAX; k++) {
        svgEl('line', { x1: f1(px(k)), y1: YT, x2: f1(px(k)), y2: YB, stroke: 'var(--cor-grelha)', 'stroke-width': 0.6 }, svg);
        texto(f1(px(k)), YB + 12, String(k), 'middle', 8);
      }
      [0.25, 0.5, 0.75, 1].forEach((f) => {
        svgEl('line', { x1: X0, y1: f1(py(f)), x2: X1, y2: f1(py(f)), stroke: 'var(--cor-grelha)', 'stroke-width': 0.6 }, svg);
        texto(X0 - 4, f1(py(f)) + 3, num(f), 'end', 8);
      });
      texto(X0 - 4, YB + 3, '0', 'end', 8);
      svgEl('path', { d: 'M' + X0 + ' ' + YT + ' V' + YB + ' H' + X1, fill: 'none', stroke: 'var(--cor-eixos)', 'stroke-width': 1.5 }, svg);
      texto(X1, YB + 24, 'tempo (meias-vidas)', 'end', 9);
      texto(X0 - 4, YT - 8, 'fração', 'start', 9);

      const curva = (fn) => {
        const pts = [];
        for (let i = 0; i <= 100; i++) { const t = (i / 100) * NMAX; pts.push((i ? 'L' : 'M') + f1(px(t)) + ' ' + f1(py(fn(t)))); }
        return pts.join(' ');
      };
      svgEl('path', { class: 'curva-pai', d: curva((t) => G.fracaoPai(t)), fill: 'none', stroke: 'var(--cor-1)', 'stroke-width': 2.5 }, svg);
      if (!ramificado) svgEl('path', { class: 'curva-filho', d: curva((t) => 1 - G.fracaoPai(t)), fill: 'none', stroke: 'var(--cor-2)', 'stroke-width': 2.5, 'stroke-dasharray': '6 3' }, svg);
      // nomes das curvas junto ao fim (pai em baixo, filho em cima)
      texto(X1 - 2, f1(py(G.fracaoPai(NMAX))) - 5, 'pai (' + par.pai + ')', 'end', 9, { fill: 'var(--cor-1)' });
      if (!ramificado) texto(X1 - 2, f1(py(1 - G.fracaoPai(NMAX))) + 12, 'filho (' + par.filho + ')', 'end', 9, { fill: 'var(--cor-2)' });

      // marca em t = n
      const xn = f1(px(n));
      svgEl('line', { class: 'marca-n', x1: xn, y1: YT, x2: xn, y2: YB, stroke: 'var(--texto)', 'stroke-width': 1, 'stroke-dasharray': '3 2' }, svg);
      svgEl('circle', { cx: xn, cy: f1(py(fp)), r: 4, fill: 'var(--cor-1)', stroke: 'var(--texto)', 'stroke-width': 0.8 }, svg);
      if (!ramificado) svgEl('circle', { cx: xn, cy: f1(py(1 - fp)), r: 4, fill: 'var(--cor-2)', stroke: 'var(--texto)', 'stroke-width': 0.8 }, svg);
      texto(xn - 6, f1(py(fp)) - 6, num(fp), 'end', 9);

      const frac = num(fp) + ' (1/' + denom + ')';
      svg.setAttribute('aria-label', 'Curvas do decaimento de ' + par.pai + ' em ' + par.filho + (ramificado ? ' e ' + par.outroFilho : '') + ' em função do tempo, em meias-vidas. '
        + 'Ao fim de ' + n + (n === 1 ? ' meia-vida' : ' meias-vidas') + ' resta a fração ' + frac + ' de isótopo-pai'
        + (ramificado ? '' : ' e a razão filho/pai é ' + num(razao)) + '. Setas: mudar o número de meias-vidas.');
      resumo.textContent = 'Ao fim de ' + n + (n === 1 ? ' meia-vida' : ' meias-vidas') + ' resta ' + frac + ' do ' + par.pai
        + ' inicial' + (ramificado ? '' : '; razão ' + par.filho + '/' + par.pai + ' = ' + num(razao)) + '; idade = ' + anos(idade) + '.';

      zonaTexto.textContent = '';
      const dl = criar('dl', 'painel-valores');
      const linha = (r, v) => { dl.appendChild(criar('dt', '', r)); dl.appendChild(criar('dd', '', v)); };
      linha('Par isotópico', par.pai + ' (isótopo-pai) → ' + par.filho + ' (isótopo-filho)');
      linha('Meia-vida', anos(par.anos));
      linha('Meias-vidas decorridas n', String(n));
      linha('Fração de isótopo-pai (' + par.pai + ')', frac + ' = 1/2' + String(n).split('').map((c) => SUP[c]).join(''));
      if (!ramificado) {
        linha('Fração de isótopo-filho (' + par.filho + ')', num(1 - fp) + ' (' + (denom - 1) + '/' + denom + ')');
        linha('Razão isótopo-filho/isótopo-pai (' + par.filho + '/' + par.pai + ')', num(razao) + ' (' + (denom - 1) + ' para 1)');
      }
      linha('Idade', 't = n × meia-vida = ' + n + ' × meia-vida = ' + n + ' × ' + anos(par.anos) + ' = ' + anos(idade));
      zonaTexto.appendChild(dl);
      zonaTexto.appendChild(criar('p', 'esq-legenda', 'Em cada meia-vida, metade dos átomos de isótopo-pai que restam decai' + (ramificado ? ' (em ' + par.outroFilho + ' ou em ' + par.filho + '). ' : ' em isótopo-filho (' + par.filho + '). ')
        + (ramificado ? '' : 'A soma pai + filho mantém-se: por isso a curva do filho é o espelho da do pai.')));
      if (ramificado) zonaTexto.appendChild(criar('p', 'esq-legenda', 'Nota: o ' + par.pai + ' também origina ' + par.outroFilho + '; por isso não se usa aqui a razão filho/pai.'));
      zonaTexto.appendChild(criar('p', 'esq-legenda decaimento-fonte', 'Fonte: ' + Manual.dadosGeologia.fontes.meiasVidas));
    }

    const aoTecla = (ev) => {
      const d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[ev.key];
      if (!d) return;
      ev.preventDefault();
      est.n = Math.min(NMAX, Math.max(NMIN, est.n + d));
      atualizar();
    };
    ouvir(svg, 'keydown', aoTecla);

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
