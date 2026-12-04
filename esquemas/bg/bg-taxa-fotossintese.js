globalThis.Manual = globalThis.Manual || {};
Manual.esquemas = Manual.esquemas || {};

// Esquema bg-taxa-fotossintese: dois separadores.
// «Fatores»: taxa de fotossíntese contra a intensidade luminosa, com dois teores de CO₂ ou com duas temperaturas (curvas do
// modelo Manual.biologia.taxaFotossintese, declarado como modelo em Manual.dadosBiologia.fatoresFotossintese), e o fator
// limitante em cada troço (Manual.biologia.fatorLimitante): a subir, a luz; no patamar, o CO₂ (ou a temperatura).
// «Espetro»: absorção das clorofilas a e b e dos carotenoides contra o comprimento de onda (Manual.biologia.absorcao), com o
// espetro de ação (eficácia de cada cor na fotossíntese) por cima; o texto nomeia as cores mais e menos absorvidas a partir da
// absorção dos pigmentos (Manual.biologia.absorcaoPorBanda('pigmentos')), não do espetro de ação.
// Teclado: nos botões, esquerda, direita, Home e End mudam de separador; com o esquema focado, esquerda e direita mudam de
// separador e cima e baixo mudam a comparação (CO₂ ou temperatura). Sem animação (prefers-reduced-motion).
// Opções: { separador: 'fatores' | 'espetro', comparar: 'co2' | 'temperatura', modo: 'so-ver' }. No modo 'so-ver' (figura de
// enunciado) só se desenham as curvas e os seus nomes: sem fator limitante e sem cores mais ou menos absorvidas.
Manual.esquemas.registar('bg-taxa-fotossintese', {
  montar(el, opcoes) {
    opcoes = opcoes || {};
    const NS = 'http://www.w3.org/2000/svg';
    const B = Manual.biologia;
    const D = Manual.dadosBiologia;
    const F = D.fatoresFotossintese;
    const soVer = opcoes.modo === 'so-ver';
    const f1 = (v) => Math.round(v * 10) / 10;
    const num = (v, d) => String(Math.round(v * 10 ** d) / 10 ** d).replace('.', ',');
    const SEPARADORES = ['fatores', 'espetro'];
    const est = {
      sep: opcoes.separador === 'espetro' ? 'espetro' : 'fatores',
      comp: opcoes.comparar === 'temperatura' ? 'temperatura' : 'co2',
    };
    const FATOR = { luz: 'luz', co2: 'CO₂', temperatura: 'temperatura' };
    const PIGMENTOS = [
      { id: 'clorofilaA', nome: 'clorofila a', cor: 'var(--cor-3)', larg: 1.6, traco: null },
      { id: 'clorofilaB', nome: 'clorofila b', cor: 'var(--cor-1)', larg: 1.6, traco: '5 2' },
      { id: 'carotenoides', nome: 'carotenoides', cor: 'var(--cor-5)', larg: 1.6, traco: '1.5 2' },
      { id: 'acao', nome: 'espetro de ação', cor: 'var(--texto)', larg: 2.6, traco: null },
    ];

    function criar(tag, classe, texto) {
      const e = document.createElement(tag);
      if (classe) e.className = classe;
      if (texto !== undefined) e.textContent = texto;
      return e;
    }
    function fonte(classe, t) {
      const d = criar('details', 'esq-legenda esq-fonte');
      d.appendChild(criar('summary', '', 'Fonte'));
      d.appendChild(criar('p', classe, t));
      return d;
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
    const raiz = criar('div', 'esq-taxa');
    el.appendChild(raiz);
    const botoesSep = new Map();
    const botoesComp = new Map();
    let barra = null, zonaComp = null;
    if (!soVer) {
      barra = criar('div', 'esq-controlos');
      barra.setAttribute('role', 'tablist');
      barra.setAttribute('aria-label', 'Separadores');
      [['fatores', 'Fatores'], ['espetro', 'Espetro']].forEach(([k, t]) => {
        const b = criar('button', 'botao taxa-separador', t);
        b.type = 'button';
        b.setAttribute('role', 'tab');
        ouvir(b, 'click', () => { est.sep = k; atualizar(); });
        botoesSep.set(k, b);
        barra.appendChild(b);
      });
      raiz.appendChild(barra);
      zonaComp = criar('div', 'esq-controlos');
      zonaComp.appendChild(criar('span', '', 'Comparar: '));
      [['co2', 'dois teores de CO₂'], ['temperatura', 'duas temperaturas']].forEach(([k, t]) => {
        const b = criar('button', 'botao taxa-comparar', t);
        b.type = 'button';
        ouvir(b, 'click', () => { est.comp = k; atualizar(); });
        botoesComp.set(k, b);
        zonaComp.appendChild(b);
      });
      raiz.appendChild(zonaComp);
    }

    const W = 320, H = 240;
    const svg = svgEl('svg', Object.assign({ viewBox: '0 0 ' + W + ' ' + H, width: '100%', class: 'taxa-svg' },
      soVer ? { role: 'img' } : { role: 'group', tabindex: '0' }), raiz);
    svg.style.maxWidth = '560px';
    svg.style.height = 'auto';
    svg.style.display = 'block';
    svg.style.margin = '8px auto';
    const resumo = criar('p', 'esq-resumo');
    resumo.setAttribute('aria-live', 'polite');
    raiz.appendChild(resumo);
    const zonaTexto = criar('div');
    raiz.appendChild(zonaTexto);

    const HALO = { stroke: 'var(--fundo)', 'stroke-width': 3, 'stroke-linejoin': 'round', 'paint-order': 'stroke' };
    const texto = (x, y, t, ancora, tam, extra) => {
      const e = svgEl('text', Object.assign({ x, y, 'text-anchor': ancora || 'middle', 'font-size': tam || 9, fill: 'var(--texto)' }, HALO, extra), svg);
      e.textContent = t;
      return e;
    };
    const YT = 26, YB = 186, X0 = 40;
    function eixos(X1, py, yMarcas, titulo, titX) {
      svgEl('path', { class: 'eixo', d: 'M' + X0 + ' ' + YT + ' L' + X0 + ' ' + YB + ' L' + X1 + ' ' + YB, fill: 'none', stroke: 'var(--cor-eixos)', 'stroke-width': 0.9 }, svg);
      yMarcas.forEach(([v, t]) => texto(X0 - 4, py(v) + (v === 0 ? 0 : 3), t, 'end', 9, { fill: 'var(--texto-suave)' }));
      texto(4, 14, titulo, 'start', 9);
    }

    // ---------- separador «Fatores» ----------
    function fatores() {
      const X1 = 160;
      const curvas = est.comp === 'co2'
        ? [F.co2.baixo, F.co2.alto].map((c) => ({ co2: c, temperatura: F.tOtima, nome: 'CO₂ ' + num(c, 2) + ' %', rotulo: 'Patamar (CO₂ ' + num(c, 2) + ' %)' }))
        : [F.temperaturas.baixa, F.temperaturas.otima].map((t) => ({ co2: F.co2.alto, temperatura: t, nome: t + ' °C', rotulo: 'Patamar (' + t + ' °C)' }));
      const N = 40;
      curvas.forEach((c) => {
        c.taxas = [];
        for (let i = 0; i <= N; i++) c.taxas.push(B.taxaFotossintese({ luz: (F.luzMax * i) / N, co2: c.co2, temperatura: c.temperatura }));
        c.patamar = c.taxas[N];
        c.fatorPatamar = B.fatorLimitante({ luz: F.luzMax, co2: c.co2, temperatura: c.temperatura });
        c.fatorInicio = B.fatorLimitante({ luz: F.luzMax / 20, co2: c.co2, temperatura: c.temperatura });
      });
      const ymax = Math.ceil((Math.max(...curvas.map((c) => c.patamar)) * 1.2) / 20) * 20;
      const px = (l) => f1(X0 + (l / F.luzMax) * (X1 - X0));
      const py = (t) => f1(YB - (t / ymax) * (YB - YT));
      eixos(X1, py, [[0, '0'], [ymax / 2, num(ymax / 2, 0)], [ymax, num(ymax, 0)]], 'taxa de fotossíntese (u. a.)');
      for (let k = 0; k <= 4; k++) {
        const l = (F.luzMax * k) / 4;
        svgEl('path', { d: 'M' + px(l) + ' ' + YB + ' L' + px(l) + ' ' + (YB + 2.5), fill: 'none', stroke: 'var(--cor-eixos)', 'stroke-width': 0.8 }, svg);
        texto(px(l), YB + 13, num(l, 0), 'middle', 9, { fill: 'var(--texto-suave)' });
      }
      texto(X0, YB + 26, 'intensidade luminosa (u. a.)', 'start', 9);
      const estilos = [{ cor: 'var(--cor-1)', traco: '5 3' }, { cor: 'var(--cor-2)', traco: null }];
      curvas.forEach((c, i) => {
        const d = c.taxas.map((t, k) => (k ? 'L' : 'M') + px((F.luzMax * k) / N) + ' ' + py(t)).join(' ');
        svgEl('path', Object.assign({
          class: 'taxa-curva', d, fill: 'none', stroke: estilos[i].cor, 'stroke-width': 2, 'data-co2': String(c.co2), 'data-temperatura': String(c.temperatura),
          'data-taxa': c.taxas.map((t) => t.toFixed(3)).join(';'),
        }, estilos[i].traco ? { 'stroke-dasharray': estilos[i].traco } : {}), svg);
      });
      curvas.forEach((c, i) => {
        texto(X1 + 6, py(c.patamar) - 3, c.nome, 'start', 9, { fill: estilos[i].cor });
        if (!soVer) texto(X1 + 6, py(c.patamar) + 9, 'fator limitante: ' + FATOR[c.fatorPatamar], 'start', 9, { class: 'taxa-limitante' });
      });
      if (!soVer) texto(px(20), YB - 10, 'fator limitante: ' + FATOR[curvas[0].fatorInicio], 'start', 9, { class: 'taxa-limitante' });

      const dl = criar('dl', 'painel-valores');
      const linha = (r, v) => { dl.appendChild(criar('dt', '', r)); dl.appendChild(criar('dd', '', v)); };
      const comparado = est.comp === 'co2' ? 'dois teores de CO₂ (' + curvas.map((c) => num(c.co2, 2) + ' %').join(' e ') + ')' : 'duas temperaturas (' + curvas.map((c) => c.temperatura + ' °C').join(' e ') + ')';
      svg.setAttribute('aria-label', 'Gráfico da taxa de fotossíntese (unidades arbitrárias) contra a intensidade luminosa, de 0 a ' + F.luzMax + ', para ' + comparado + '.'
        + (soVer ? '' : ' Setas esquerda e direita: separador; cima e baixo: comparação.'));
      if (soVer) {
        resumo.textContent = 'Taxa de fotossíntese contra a intensidade luminosa para ' + comparado + '.';
        return dl;
      }
      linha('Troço inicial', 'fator limitante: ' + FATOR[curvas[0].fatorInicio]);
      curvas.forEach((c) => linha(c.rotulo, 'fator limitante: ' + FATOR[c.fatorPatamar]));
      const patamares = [...new Set(curvas.map((c) => FATOR[c.fatorPatamar]))].join(' e ');
      resumo.textContent = 'Fatores, ' + comparado + ': no troço inicial, fator limitante: ' + FATOR[curvas[0].fatorInicio] + '; nos patamares, fator limitante: ' + patamares + '.';
      return dl;
    }

    // ---------- separador «Espetro» ----------
    function espetro() {
      const X1 = 308, NM0 = D.espetros.nm[0], NM1 = D.espetros.nm[D.espetros.nm.length - 1];
      const px = (nm) => f1(X0 + ((nm - NM0) / (NM1 - NM0)) * (X1 - X0));
      const py = (a) => f1(YB - a * (YB - YT));
      eixos(X1, py, [[0, '0'], [0.5, '0,5'], [1, '1']], 'absorção e eficácia (espetro de ação) relativas');
      for (let nm = NM0; nm <= NM1; nm += 50) {
        svgEl('path', { d: 'M' + px(nm) + ' ' + YB + ' L' + px(nm) + ' ' + (YB + 2.5), fill: 'none', stroke: 'var(--cor-eixos)', 'stroke-width': 0.8 }, svg);
        texto(px(nm), YB + 13, String(nm), 'middle', 9, { fill: 'var(--texto-suave)' });
      }
      if (!soVer) D.bandasCor.forEach((b) => texto(px((b.de + b.ate) / 2), YB + 24, b.nome, 'middle', 9, { fill: 'var(--texto-suave)' }));
      texto((X0 + X1) / 2, YB + (soVer ? 26 : 37), 'comprimento de onda (nm)', 'middle', 9);
      PIGMENTOS.forEach((p) => {
        const v = [];
        for (let nm = NM0; nm <= NM1; nm += 5) v.push(B.absorcao(p.id, nm));
        svgEl('path', Object.assign({
          class: 'taxa-espetro', 'data-pigmento': p.id, 'data-absorcao': v.map((a) => a.toFixed(4)).join(';'),
          d: v.map((a, k) => (k ? 'L' : 'M') + px(NM0 + 5 * k) + ' ' + py(a)).join(' '), fill: 'none', stroke: p.cor, 'stroke-width': p.larg, 'stroke-linejoin': 'round',
        }, p.traco ? { 'stroke-dasharray': p.traco } : {}), svg);
      });
      // legenda no espaço livre por cima do verde e do amarelo (as curvas aí ficam abaixo de 0,5)
      PIGMENTOS.forEach((p, i) => {
        const y = YT + 8 + i * 12;
        svgEl('path', Object.assign({ d: 'M' + px(505) + ' ' + (y - 3) + ' L' + px(525) + ' ' + (y - 3), fill: 'none', stroke: p.cor, 'stroke-width': p.larg }, p.traco ? { 'stroke-dasharray': p.traco } : {}), svg);
        texto(px(525) + 4, y, p.nome, 'start', 9);
      });

      const dl = criar('dl', 'painel-valores');
      const linha = (r, v) => { dl.appendChild(criar('dt', '', r)); dl.appendChild(criar('dd', '', v)); };
      const bandas = B.absorcaoPorBanda('pigmentos');
      const mais = bandas.slice(0, 2).map((b) => b.nome).join(' e ');
      const menos = bandas[bandas.length - 1].nome;
      svg.setAttribute('aria-label', 'Gráfico da absorção relativa dos pigmentos e da eficácia relativa do espetro de ação (de 0 a 1) contra o comprimento de onda, de ' + NM0 + ' a ' + NM1 + ' nm, para a clorofila a, a clorofila b, os carotenoides e, por cima, o espetro de ação.'
        + (soVer ? '' : ' Setas esquerda e direita: separador.'));
      if (soVer) {
        resumo.textContent = 'Absorção relativa contra o comprimento de onda para clorofila a, clorofila b, carotenoides e espetro de ação.';
        return dl;
      }
      linha('Mais absorvidas', mais);
      linha('Menos absorvida', menos);
      resumo.textContent = 'Espetro: as cores mais absorvidas são ' + mais + '; a menos absorvida é ' + menos + '.';
      return dl;
    }

    function atualizar() {
      botoesSep.forEach((b, k) => { b.setAttribute('aria-pressed', k === est.sep ? 'true' : 'false'); b.setAttribute('aria-selected', k === est.sep ? 'true' : 'false'); });
      botoesComp.forEach((b, k) => b.setAttribute('aria-pressed', k === est.comp ? 'true' : 'false'));
      if (zonaComp) zonaComp.style.display = est.sep === 'fatores' ? '' : 'none';
      svg.textContent = '';
      zonaTexto.textContent = '';
      const dl = est.sep === 'fatores' ? fatores() : espetro();
      if (soVer) return;
      zonaTexto.appendChild(dl);
      if (est.sep === 'fatores') {
        zonaTexto.appendChild(criar('p', 'esq-legenda', 'As curvas são um modelo (o fator limitante é o que dá a taxa mais baixa), em unidades arbitrárias (u. a.), não medições. Nas curvas reais a taxa aproxima-se do patamar de forma gradual; o cotovelo acentuado é uma simplificação do modelo.'));
        zonaTexto.appendChild(fonte('taxa-fonte', D.fontes.fatoresFotossintese));
      } else {
        zonaTexto.appendChild(criar('p', 'esq-legenda', 'As cores mais e menos absorvidas vêm das curvas dos pigmentos (clorofilas e carotenoides). O espetro de ação (traço grosso) mostra a eficácia de cada comprimento de onda na fotossíntese, não a absorção. As curvas são um modelo, não medições.'));
        zonaTexto.appendChild(fonte('taxa-fonte', D.fontes.espetros));
      }
    }

    function mudarSep(delta, absoluto) {
      const i = absoluto !== undefined ? absoluto : Math.min(SEPARADORES.length - 1, Math.max(0, SEPARADORES.indexOf(est.sep) + delta));
      est.sep = SEPARADORES[i];
      atualizar();
      const b = botoesSep.get(est.sep);
      if (b && typeof b.focus === 'function') b.focus();
    }
    if (!soVer) {
      ouvir(barra, 'keydown', (ev) => {
        const m = { ArrowLeft: [-1], ArrowRight: [1], Home: [0, 0], End: [0, SEPARADORES.length - 1] }[ev.key];
        if (!m) return;
        ev.preventDefault();
        mudarSep(m[0], m[1]);
      });
      ouvir(svg, 'keydown', (ev) => {
        if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') {
          ev.preventDefault();
          est.sep = SEPARADORES[Math.min(SEPARADORES.length - 1, Math.max(0, SEPARADORES.indexOf(est.sep) + (ev.key === 'ArrowRight' ? 1 : -1)))];
          atualizar();
        } else if (ev.key === 'ArrowUp' || ev.key === 'ArrowDown') {
          if (est.sep !== 'fatores') return;
          ev.preventDefault();
          est.comp = ev.key === 'ArrowDown' ? 'temperatura' : 'co2';
          atualizar();
        }
      });
    }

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
