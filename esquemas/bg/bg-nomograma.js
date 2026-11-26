globalThis.Manual = globalThis.Manual || {};
Manual.esquemas = Manual.esquemas || {};

// Esquema bg-nomograma: nomograma de Richter para sismos LOCAIS (intervalo S–P em segundos, spec §9.1; nunca a dromocrónica
// global, que é para o epicentro). Três escalas paralelas: Δt = S–P (s) à esquerda, magnitude M ao meio e amplitude máxima
// A (mm) à direita. A aluna escolhe Δt e A (sliders ou setas) e a reta que une os dois pontos corta a escala do meio no
// valor de M. Sem logaritmos para a aluna (spec §9.2): lê M no gráfico. As escalas são logarítmicas e construídas com
// Manual.geologia.magnitudeNomograma (a fórmula só serve para construir e verificar o gráfico):
//   escala Δt em y = O − a·(3 log₁₀(8 Δt) − 2,92), escala A em y = O − a·log₁₀ A, escala M (a meio) em y = O − (a/2)·M,
// por isso o ponto médio da reta fica sempre na posição da soma, M. Tudo o que o desenho mostra está também em texto.
// Sem animação: respeita prefers-reduced-motion.
// Opções: { A_mm: 0,1–100, dt_s: 2–75, modo: 'so-ver' }. No modo 'so-ver' (figura de enunciado) desenha só as escalas e os
// pontos de Δt e de A, sem reta, sem o ponto de M e sem o valor da magnitude.
Manual.esquemas.registar('bg-nomograma', {
  montar(el, opcoes) {
    opcoes = opcoes || {};
    const NS = 'http://www.w3.org/2000/svg';
    const G = Manual.geologia;
    const D = Manual.dadosGeologia;
    const soVer = opcoes.modo === 'so-ver';
    const DTMIN = 2, DTMAX = D.nomograma.dtMax_s, AMIN = 0.1, AMAX = 100;
    const KMIN = -10, KMAX = 20; // slider da amplitude: k = 10 log₁₀ A (passos de 10^0,1)
    const limDt = (v) => Math.min(DTMAX, Math.max(DTMIN, v));
    const limA = (v) => Math.min(AMAX, Math.max(AMIN, v));
    const doisAlg = (v) => Number(v.toPrecision(2));
    const est = {
      dt: Number.isFinite(opcoes.dt_s) ? limDt(opcoes.dt_s) : 20,
      A: Number.isFinite(opcoes.A_mm) && opcoes.A_mm > 0 ? limA(opcoes.A_mm) : 10,
    };
    const kDe = (A) => Math.round(10 * Math.log10(A));
    const f1 = (v) => Math.round(v * 10) / 10;
    const num = (v) => Number(v).toLocaleString('pt-PT', { maximumFractionDigits: 2 });
    const m1 = (v) => (Math.round(v * 10) / 10).toLocaleString('pt-PT', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

    function criar(tag, classe, texto) {
      const e = document.createElement(tag);
      if (classe) e.className = classe;
      if (texto !== undefined) e.textContent = texto;
      return e;
    }
    // Fonte (texto longo) num <details> fechado, com o resumo «Fonte».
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
    const raiz = criar('div', 'esq-nomograma');
    el.appendChild(raiz);

    let sDt = null, sA = null, oDt = null, oA = null;
    if (!soVer) {
      const zC = criar('div', 'esq-controlos');
      raiz.appendChild(zC);
      const deslizador = (rotulo, min, max) => {
        const l = criar('label');
        const s = criar('input');
        s.type = 'range';
        s.min = String(min);
        s.max = String(max);
        s.step = '1';
        const o = criar('output');
        l.appendChild(criar('span', '', rotulo));
        l.appendChild(s);
        l.appendChild(o);
        zC.appendChild(l);
        return [s, o];
      };
      [sDt, oDt] = deslizador('Intervalo S–P, Δt (s): ', DTMIN, DTMAX);
      [sA, oA] = deslizador('Amplitude máxima, A (mm): ', KMIN, KMAX);
      ouvir(sDt, 'input', () => { est.dt = limDt(Math.round(Number(sDt.value)) || DTMIN); atualizar(); });
      ouvir(sA, 'input', () => { est.A = limA(doisAlg(10 ** (Math.round(Number(sA.value)) / 10))); atualizar(); });
    }

    const W = 320, H = 236;
    const svg = svgEl('svg', Object.assign({ viewBox: '0 0 ' + W + ' ' + H, width: '100%', class: 'nomograma-svg' },
      soVer ? { role: 'img' } : { role: 'group', tabindex: '0' }), raiz);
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
      const e = svgEl('text', Object.assign({ x: f1(x), y: f1(y), 'text-anchor': ancora || 'middle', 'font-size': tam || 8, fill: 'var(--texto)' }, extra), svg);
      e.textContent = t;
      return e;
    };

    // Escalas: posições construídas com a fórmula do nomograma (ver o comentário do topo).
    const a = 32, O = 192, XL = 70, XM = 160, XR = 250;
    const parteDt = (dt) => G.magnitudeNomograma(1, dt); // 3 log₁₀(8 Δt) − 2,92 (A = 1 mm ⇒ log₁₀ A = 0)
    const yDt = (dt) => f1(O - a * parteDt(dt));
    const yA = (A) => f1(O - a * Math.log10(A));
    const yM = (M) => f1(O - (a / 2) * M);
    const DT_ROT = [2, 3, 4, 6, 8, 10, 15, 20, 30, 40, 50, 75], DT_MENOR = [5, 60];
    const A_ROT = [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100];
    const M_ROT = [-1, 0, 1, 2, 3, 4, 5, 6, 7, 8]; // cobre todos os M possíveis (de ≈ −0,3 a ≈ 7,4)

    function escalas() {
      const eixo = (x, y0, y1) => svgEl('line', { x1: x, y1: y0, x2: x, y2: y1, stroke: 'var(--cor-eixos)', 'stroke-width': 1.6 }, svg);
      eixo(XL, yDt(DTMAX), yDt(DTMIN));
      eixo(XM, yM(M_ROT[M_ROT.length - 1]), yM(M_ROT[0]));
      eixo(XR, yA(AMAX), yA(AMIN));
      DT_ROT.concat(DT_MENOR).forEach((v) => {
        const rot = DT_ROT.includes(v);
        svgEl('line', { class: 'tick-dt', 'data-valor': String(v), x1: XL - (rot ? 5 : 3), y1: yDt(v), x2: XL, y2: yDt(v), stroke: 'var(--cor-eixos)', 'stroke-width': 1 }, svg);
        if (rot) texto(XL - 7, yDt(v) + 2.5, num(v), 'end', 7);
      });
      A_ROT.forEach((v) => {
        svgEl('line', { class: 'tick-a', 'data-valor': String(v), x1: XR, y1: yA(v), x2: XR + 5, y2: yA(v), stroke: 'var(--cor-eixos)', 'stroke-width': 1 }, svg);
        texto(XR + 7, yA(v) + 2.5, num(v), 'start', 7);
      });
      M_ROT.forEach((v) => {
        svgEl('line', { class: 'tick-m', 'data-valor': String(v), x1: XM, y1: yM(v), x2: XM + 5, y2: yM(v), stroke: 'var(--cor-eixos)', 'stroke-width': 1 }, svg);
        if (v < M_ROT[M_ROT.length - 1]) svgEl('line', { class: 'tick-m-meio', x1: XM, y1: yM(v + 0.5), x2: XM + 3, y2: yM(v + 0.5), stroke: 'var(--cor-eixos)', 'stroke-width': 0.8 }, svg);
        texto(XM - 5, yM(v) + 2.5, v < 0 ? '−' + -v : String(v), 'end', 8, { 'font-weight': 'bold' });
      });
      texto(XL, 10, 'intervalo S–P, Δt (s)', 'middle', 8, { 'font-weight': 'bold' });
      texto(XM, yM(M_ROT[M_ROT.length - 1]) - 10, 'magnitude M', 'middle', 8, { 'font-weight': 'bold' });
      texto(XR, yA(AMAX) - 10, 'amplitude máxima, A (mm)', 'middle', 8, { 'font-weight': 'bold' });
    }

    function atualizar() {
      const dt = est.dt, A = est.A;
      const M = G.magnitudeNomograma(A, dt);
      if (sDt) {
        sDt.value = String(Math.round(dt));
        oDt.textContent = num(dt) + ' s';
        sA.value = String(kDe(A));
        oA.textContent = num(A) + ' mm';
        sDt.setAttribute('aria-valuetext', num(dt) + ' s');
        sA.setAttribute('aria-valuetext', num(A) + ' mm');
      }
      svg.textContent = '';
      escalas();
      const pL = [XL, yDt(dt)], pR = [XR, yA(A)];
      if (!soVer) {
        svgEl('path', { class: 'reta-nomograma', d: 'M' + pL[0] + ' ' + pL[1] + ' L' + pR[0] + ' ' + pR[1], fill: 'none', stroke: 'var(--cor-6)', 'stroke-width': 1.6 }, svg);
        const ym = f1((pL[1] + pR[1]) / 2);
        svgEl('circle', { class: 'ponto-m', cx: XM, cy: ym, r: 3.5, fill: 'var(--cor-6)', stroke: 'var(--texto)', 'stroke-width': 0.8 }, svg);
        texto(XM + 8, ym - 4, 'M ≈ ' + m1(M), 'start', 9, { 'font-weight': 'bold', fill: 'var(--cor-6)' });
      }
      svgEl('circle', { class: 'ponto-dt', cx: pL[0], cy: pL[1], r: 3.5, fill: 'var(--cor-1)', stroke: 'var(--texto)', 'stroke-width': 0.8 }, svg);
      svgEl('circle', { class: 'ponto-a', cx: pR[0], cy: pR[1], r: 3.5, fill: 'var(--cor-2)', stroke: 'var(--texto)', 'stroke-width': 0.8 }, svg);

      const dados = 'Δt = ' + num(dt) + ' s e A = ' + num(A) + ' mm';
      svg.setAttribute('aria-label', 'Nomograma de Richter para sismos locais: escala do intervalo S–P (Δt, em s) à esquerda, '
        + 'escala da magnitude M ao meio e escala da amplitude máxima (A, em mm) à direita. Pontos marcados: ' + dados + '.'
        + (soVer ? '' : ' A reta que os une passa na escala do meio em M ≈ ' + m1(M) + '. Setas: esquerda e direita mudam Δt; cima e baixo mudam A.'));
      resumo.textContent = soVer ? dados.replace(' e ', '; ') + '.'
        : dados + ': a reta corta a escala do meio em M ≈ ' + m1(M) + '.';

      zonaTexto.textContent = '';
      const dl = criar('dl', 'painel-valores');
      const linha = (r, v) => { dl.appendChild(criar('dt', '', r)); dl.appendChild(criar('dd', '', v)); };
      linha('Intervalo S–P (Δt)', num(dt) + ' s');
      linha('Amplitude máxima (A)', num(A) + ' mm');
      if (!soVer) linha('Magnitude (leitura)', 'M ≈ ' + m1(M));
      zonaTexto.appendChild(dl);
      if (!soVer) {
        zonaTexto.appendChild(criar('p', 'esq-legenda', 'Marca Δt na escala da esquerda e A na escala da direita e une os dois pontos com uma reta: '
          + 'lê-se a magnitude onde a reta corta a escala do meio. A leitura no gráfico tem uma incerteza de cerca de ±0,2.'));
      }
      zonaTexto.appendChild(criar('p', 'esq-legenda', 'Este é o nomograma local de Richter: o intervalo S–P está em segundos (sismos próximos, até cerca de '
        + DTMAX + ' s). Não é a dromocrónica global, usada para localizar o epicentro, em que o S–P está em minutos: são gráficos diferentes. '
        + 'Cada grau a mais na escala de Richter corresponde a uma amplitude 10 vezes maior (e a cerca de 32 vezes mais energia libertada).'));
      zonaTexto.appendChild(fonte('nomograma-fonte', D.fontes.nomograma));
    }

    if (!soVer) {
      ouvir(svg, 'keydown', (ev) => {
        const t = { ArrowLeft: ['dt', -1], ArrowRight: ['dt', 1], ArrowDown: ['A', -1], ArrowUp: ['A', 1] }[ev.key];
        if (!t) return;
        ev.preventDefault();
        if (t[0] === 'dt') est.dt = limDt(Math.round(est.dt) + t[1]);
        else est.A = limA(doisAlg(10 ** (Math.min(KMAX, Math.max(KMIN, kDe(est.A) + t[1])) / 10)));
        atualizar();
      });
    }

    atualizar();

    return {
      destruir() {
        ouvintes.forEach(([a2, t, fn]) => a2.removeEventListener(t, fn));
        ouvintes.length = 0;
        el.textContent = '';
      },
    };
  },
});
