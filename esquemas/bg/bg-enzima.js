globalThis.Manual = globalThis.Manual || {};
Manual.esquemas = Manual.esquemas || {};

// Esquema bg-enzima: efeito da temperatura e do pH na atividade de uma enzima (modelo: Manual.dadosBiologia.enzimas e
// Manual.biologia.estadoEnzima / atividadeEnzima). A aluna escolhe a enzima (amilase salivar, pepsina, tripsina) e muda a
// temperatura (slider ou setas esquerda/direita) e o pH (slider ou setas cima/baixo). Os dois gráficos mostram a
// atividade relativa (0 a 1) em função da temperatura (ao pH atual) e do pH (à temperatura atual), com o ponto atual.
// O texto dá o estado: «ativa»; «inativa (reversível)» com frio; «desnaturada (irreversível)» com calor ou pH extremo.
// Sem animação: respeita prefers-reduced-motion.
// Opções: { enzima: 'amilase' | 'pepsina' | 'tripsina', t: °C, pH, modo: 'so-ver' }. No modo 'so-ver' (figura de enunciado)
// só se desenham as duas escalas com as condições marcadas: sem curvas, sem estado e sem atividade.
Manual.esquemas.registar('bg-enzima', {
  montar(el, opcoes) {
    opcoes = opcoes || {};
    const NS = 'http://www.w3.org/2000/svg';
    const B = Manual.biologia;
    const D = Manual.dadosBiologia;
    const soVer = opcoes.modo === 'so-ver';
    const f1 = (v) => Math.round(v * 10) / 10;
    const num = (v) => String(Math.round(v * 100) / 100).replace('.', ',');
    const TMIN = 0, TMAX = 80, PMIN = 0, PMAX = 14;
    const lim = (v, a, b) => Math.min(b, Math.max(a, v));
    const est = {
      enzima: D.enzimas[opcoes.enzima] ? opcoes.enzima : 'amilase',
      t: Number.isFinite(opcoes.t) ? lim(Math.round(opcoes.t), TMIN, TMAX) : D.enzimas[opcoes.enzima] ? D.enzimas[opcoes.enzima].tOtima : D.enzimas.amilase.tOtima,
      pH: Number.isFinite(opcoes.pH) ? lim(Math.round(opcoes.pH * 10) / 10, PMIN, PMAX) : null,
    };
    if (est.pH === null) est.pH = D.enzimas[est.enzima].pHOtimo;
    const LIM = B.LIMITES_ENZIMA;
    const ESTADO = { ativa: 'ativa', inativa: 'inativa (reversível)', desnaturada: 'desnaturada (irreversível)' };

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
    const raiz = criar('div', 'esq-enzima');
    el.appendChild(raiz);
    const botoes = new Map();
    let sT = null, sP = null, saidaT = null, saidaP = null;
    if (!soVer) {
      const z0 = criar('div', 'esq-controlos');
      z0.appendChild(criar('span', '', 'Enzima: '));
      Object.keys(D.enzimas).forEach((k) => {
        const b = criar('button', 'botao enzima-escolha', D.enzimas[k].nome);
        b.type = 'button';
        ouvir(b, 'click', () => { est.enzima = k; atualizar(); });
        botoes.set(k, b);
        z0.appendChild(b);
      });
      raiz.appendChild(z0);
      const zS = criar('div', 'esq-controlos');
      const slider = (rotulo, min, max, passo, valor, saida, aoMudar) => {
        const rot = criar('label');
        const s = criar('input');
        s.type = 'range';
        s.min = String(min); s.max = String(max); s.step = String(passo); s.value = String(valor);
        rot.appendChild(criar('span', '', rotulo));
        rot.appendChild(s);
        rot.appendChild(saida);
        zS.appendChild(rot);
        ouvir(s, 'input', () => aoMudar(Number(s.value)));
        return s;
      };
      saidaT = criar('output');
      saidaP = criar('output');
      sT = slider('Temperatura: ', TMIN, TMAX, 1, est.t, saidaT, (v) => { est.t = lim(Math.round(v) || 0, TMIN, TMAX); atualizar(); });
      sP = slider('pH: ', PMIN, PMAX, 0.1, est.pH, saidaP, (v) => { est.pH = lim(Math.round((v || 0) * 10) / 10, PMIN, PMAX); atualizar(); });
      raiz.appendChild(zS);
    }

    const W = 320, H = 178, X0 = 34, X1 = 308;
    const svg = svgEl('svg', Object.assign({ viewBox: '0 0 ' + W + ' ' + H, width: '100%', class: 'enzima-svg' },
      soVer ? { role: 'img' } : { role: 'group', tabindex: '0' }), raiz);
    svg.style.maxWidth = '520px';
    svg.style.height = 'auto';
    svg.style.display = 'block';
    svg.style.margin = '8px auto';
    const resumo = criar('p', 'esq-resumo');
    resumo.setAttribute('aria-live', 'polite');
    raiz.appendChild(resumo);
    const zonaTexto = criar('div');
    raiz.appendChild(zonaTexto);

    const texto = (x, y, t, ancora, tam, extra) => {
      const e = svgEl('text', Object.assign({ x, y, 'text-anchor': ancora || 'middle', 'font-size': tam || 7, fill: 'var(--texto)' }, extra), svg);
      e.textContent = t;
      return e;
    };
    // Um gráfico: eixo x de xmin a xmax, atividade 0..1 de yBase (0) a yTopo (1); f(x) dá a atividade (só se !soVer).
    function painel(yTopo, yBase, xmin, xmax, passoMarca, titulo, atual, f, classe) {
      const px = (x) => f1(X0 + ((x - xmin) / (xmax - xmin)) * (X1 - X0));
      const py = (a) => f1(yBase - a * (yBase - yTopo));
      svgEl('path', { class: 'eixo', d: 'M' + X0 + ' ' + yTopo + ' L' + X0 + ' ' + yBase + ' L' + X1 + ' ' + yBase, fill: 'none', stroke: 'var(--cor-eixos)', 'stroke-width': 0.9 }, svg);
      for (let x = xmin; x <= xmax; x += passoMarca) {
        svgEl('path', { d: 'M' + px(x) + ' ' + yBase + ' L' + px(x) + ' ' + (yBase + 2.5), fill: 'none', stroke: 'var(--cor-eixos)', 'stroke-width': 0.8 }, svg);
        texto(px(x), yBase + 11, String(x), 'middle', 9, { fill: 'var(--texto-suave)' });
      }
      texto(X0, yBase + 23, titulo, 'start', 9);
      if (!soVer) {
        texto(X0 - 4, yTopo + 3, '1', 'end', 9, { fill: 'var(--texto-suave)' });
        texto(X0 - 4, yBase, '0', 'end', 9, { fill: 'var(--texto-suave)' });
        const pts = [];
        for (let x = xmin; x <= xmax + 1e-9; x += (xmax - xmin) / 120) pts.push('L' + px(x) + ' ' + py(f(x)));
        svgEl('path', { class: classe, d: 'M' + pts.join(' ').slice(1), fill: 'none', stroke: 'var(--cor-2)', 'stroke-width': 1.6 }, svg);
        svgEl('circle', { class: classe + '-ponto', cx: px(atual), cy: py(f(atual)), r: 3.2, fill: 'var(--cor-6)', stroke: 'var(--texto)', 'stroke-width': 0.8 }, svg);
      } else {
        svgEl('line', { class: classe + '-marca', x1: px(atual), y1: yTopo, x2: px(atual), y2: yBase, stroke: 'var(--cor-6)', 'stroke-width': 1.6 }, svg);
      }
    }

    function atualizar() {
      const E = D.enzimas[est.enzima];
      const cond = { t: est.t, pH: est.pH };
      const estado = B.estadoEnzima(est.enzima, cond);
      const ativ = B.atividadeEnzima(est.enzima, cond);
      botoes.forEach((b, k) => b.setAttribute('aria-pressed', k === est.enzima ? 'true' : 'false'));
      if (sT) { sT.value = String(est.t); sP.value = String(est.pH); saidaT.textContent = est.t + ' °C'; saidaP.textContent = num(est.pH); }

      svg.textContent = '';
      painel(14, 62, TMIN, TMAX, 10, 'temperatura (°C)', est.t, (x) => B.atividadeEnzima(est.enzima, { t: x, pH: est.pH }), 'enzima-curva-t');
      painel(100, 148, PMIN, PMAX, 2, 'pH', est.pH, (x) => B.atividadeEnzima(est.enzima, { t: est.t, pH: x }), 'enzima-curva-ph');
      const rotuloGraf = soVer ? '' : ' Os gráficos mostram a atividade relativa (de 0 a 1) em função da temperatura e do pH. Setas esquerda e direita: temperatura; cima e baixo: pH.';
      svg.setAttribute('aria-label', 'Escalas de temperatura (0 a 80 °C) e de pH (0 a 14) para ' + E.nome + ', com as condições marcadas: '
        + est.t + ' °C e pH ' + num(est.pH) + '.' + rotuloGraf);

      const atividadeTexto = ativ === 1 ? '1 (atividade máxima)' : ativ === 0 ? '0 (sem atividade)'
        : (Math.abs(num(ativ).replace(',', '.') - ativ) < 1e-9 ? '' : '≈ ') + num(ativ) + ' (' + Math.round(ativ * 100) + ' % do máximo)';
      resumo.textContent = soVer ? E.nome + ' a ' + est.t + ' °C e pH ' + num(est.pH) + '.'
        : E.nome + ' a ' + est.t + ' °C e pH ' + num(est.pH) + ': ' + ESTADO[estado] + ', atividade ' + atividadeTexto + '.';

      zonaTexto.textContent = '';
      const dl = criar('dl', 'painel-valores');
      const linha = (r, v) => { dl.appendChild(criar('dt', '', r)); dl.appendChild(criar('dd', '', v)); };
      linha('Enzima', E.nome);
      linha('Temperatura', est.t + ' °C');
      linha('pH', num(est.pH));
      if (!soVer) {
        linha('Estado', ESTADO[estado]);
        linha('Atividade relativa', atividadeTexto);
        linha('Condições ótimas', E.tOtima + ' °C e pH ' + num(E.pHOtimo));
      }
      zonaTexto.appendChild(dl);
      if (soVer) return;
      zonaTexto.appendChild(criar('p', 'esq-legenda', 'Com frio (até ' + LIM.tInativa + ' °C) a enzima fica inativa, mas não se estraga: a atividade volta ao aquecer (reversível). '
        + 'Com calor (a partir de ' + LIM.tDesnatura + ' °C) ou com um pH muito afastado do ótimo (' + LIM.dpHDesnatura + ' ou mais unidades), a enzima desnatura: perde a forma do centro ativo e '
        + 'não recupera (irreversível). Entre os dois, a atividade é máxima nas condições ótimas e diminui à medida que se afasta delas.'));
      zonaTexto.appendChild(criar('p', 'esq-legenda', 'As curvas são um modelo, não medições.'));
      zonaTexto.appendChild(fonte('enzima-fonte', D.fontes.enzimas));
    }

    if (!soVer) {
      ouvir(svg, 'keydown', (ev) => {
        const d = { ArrowLeft: ['t', -1], ArrowRight: ['t', 1], ArrowDown: ['pH', -0.5], ArrowUp: ['pH', 0.5] }[ev.key];
        if (!d) return;
        ev.preventDefault();
        if (d[0] === 't') est.t = lim(est.t + d[1], TMIN, TMAX);
        else est.pH = lim(Math.round((est.pH + d[1]) * 10) / 10, PMIN, PMAX);
        atualizar();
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
