globalThis.Manual = globalThis.Manual || {};
Manual.esquemas = Manual.esquemas || {};

// Esquema bg-ondas: o movimento das partículas nas ondas sísmicas P, S, L (Love) e R (Rayleigh), em relação ao sentido de
// propagação (sempre da esquerda para a direita, →). Uma grelha de partículas e uma partícula marcada, com a trajetória:
//   P: oscila ao longo da propagação (longitudinal, compressões e distensões);
//   S: oscila perpendicularmente à propagação, num plano vertical (transversal, de corte);
//   L: oscila na horizontal, perpendicularmente à propagação; por isso desenha-se em vista de cima (planta);
//   R: descreve uma elipse num plano vertical, em sentido retrógrado (no topo anda contra a propagação), com amplitude a
//      diminuir com a profundidade.
// Animação com requestAnimationFrame, que só arranca se o browser não pedir movimento reduzido (prefers-reduced-motion);
// com movimento reduzido (ou sem requestAnimationFrame) fica a imagem parada, com a trajetória, e o slider de fase (ou as
// setas) avança passo a passo. Há sempre um botão para pausar a animação. Tudo o que o desenho mostra está também em texto.
// Opções: { tipo: 'P' | 'S' | 'L' | 'R', fase: 0–15 }.
Manual.esquemas.registar('bg-ondas', {
  montar(el, opcoes) {
    opcoes = opcoes || {};
    const NS = 'http://www.w3.org/2000/svg';
    const D = Manual.dadosGeologia;
    const v = D.velocidades.crosta;
    const num = (x) => Number(x).toLocaleString('pt-PT', { maximumFractionDigits: 1 });

    // Fonte de verdade do texto de cada onda (o desenho segue-a).
    const ONDAS = [
      {
        id: 'P', botao: 'Onda P', nome: 'Onda P (primária)', grupo: 'onda interna (de volume)', vista: 'lado',
        movimento: 'as partículas oscilam na mesma direção em que a onda se propaga (para a frente e para trás), em compressões e '
          + 'distensões sucessivas: é uma onda de compressão, longitudinal',
        meios: 'sólidos, líquidos e gases (atravessa o núcleo externo, que é líquido)',
        velocidade: 'a mais rápida: ≈ ' + num(v.P) + ' km/s na crosta; é a primeira a chegar aos sismógrafos',
      },
      {
        id: 'S', botao: 'Onda S', nome: 'Onda S (secundária)', grupo: 'onda interna (de volume)', vista: 'lado',
        movimento: 'as partículas oscilam perpendicularmente à direção de propagação (aqui, para cima e para baixo): é uma onda '
          + 'de corte (de cisalhamento), transversal; não atravessa os líquidos',
        meios: 'só sólidos: não atravessa o núcleo externo, que é líquido',
        velocidade: '≈ ' + num(v.S) + ' km/s na crosta: mais lenta do que a P, chega em segundo lugar',
      },
      {
        id: 'L', botao: 'Onda L (Love)', nome: 'Onda L (de Love)', grupo: 'onda superficial', vista: 'cima',
        movimento: 'as partículas oscilam na horizontal, perpendicularmente à direção de propagação (de um lado para o outro), '
          + 'sem movimento vertical; só junto à superfície',
        meios: 'propaga-se junto à superfície; a amplitude diminui com a profundidade',
        velocidade: 'mais lenta do que as ondas S e um pouco mais rápida do que as R',
      },
      {
        id: 'R', botao: 'Onda R (Rayleigh)', nome: 'Onda R (de Rayleigh)', grupo: 'onda superficial', vista: 'lado',
        movimento: 'as partículas descrevem trajetórias elípticas num plano vertical que contém a direção de propagação, em '
          + 'movimento retrógrado (no topo da elipse andam para trás, contra o sentido de propagação); só junto à superfície',
        meios: 'propaga-se junto à superfície; a amplitude diminui com a profundidade',
        velocidade: 'a mais lenta das quatro',
      },
    ];
    const NF = 16; // passos de fase por período
    const est = {
      i: Math.max(0, ONDAS.findIndex((o) => o.id === opcoes.tipo)),
      fase: Number.isInteger(opcoes.fase) ? ((opcoes.fase % NF) + NF) % NF : 0,
    };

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
    const f1 = (x) => Math.round(x * 10) / 10;

    // Movimento reduzido? (sem matchMedia ou sem requestAnimationFrame: imagem parada)
    const w = typeof window !== 'undefined' ? window : null;
    const mq = w && typeof w.matchMedia === 'function' ? w.matchMedia('(prefers-reduced-motion: reduce)') : null;
    const podeAnimar = () => !!mq && !mq.matches && typeof requestAnimationFrame === 'function';

    el.textContent = '';
    const raiz = criar('div', 'esq-ondas');
    el.appendChild(raiz);
    const zT = criar('div', 'esq-controlos');
    zT.setAttribute('role', 'group');
    zT.setAttribute('aria-label', 'Tipo de onda sísmica');
    raiz.appendChild(zT);
    const botoes = ONDAS.map((o, i) => {
      const b = criar('button', 'btn', o.botao);
      b.type = 'button';
      ouvir(b, 'click', () => { est.i = i; atualizar(); });
      zT.appendChild(b);
      return b;
    });

    const zF = criar('div', 'esq-controlos');
    raiz.appendChild(zF);
    const rot = criar('label');
    const slider = criar('input');
    slider.type = 'range';
    slider.min = '0';
    slider.max = String(NF - 1);
    slider.step = '1';
    const saida = criar('output');
    rot.appendChild(criar('span', '', 'Passo a passo (fase): '));
    rot.appendChild(slider);
    rot.appendChild(saida);
    zF.appendChild(rot);
    let bAnim = null;
    ouvir(slider, 'input', () => { parar(); est.fase = Math.round(Number(slider.value)) || 0; posicionar(est.fase); });

    const W = 320, H = 190;
    const svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, width: '100%', role: 'group', tabindex: '0', class: 'ondas-svg' }, raiz);
    svg.style.maxWidth = '520px';
    svg.style.height = 'auto';
    svg.style.display = 'block';
    svg.style.margin = '8px auto';
    const nota = criar('p', 'esq-legenda ondas-nota-animacao');
    raiz.appendChild(nota);
    const resumo = criar('p', 'esq-resumo');
    resumo.setAttribute('aria-live', 'polite');
    raiz.appendChild(resumo);
    const zonaTexto = criar('div');
    raiz.appendChild(zonaTexto);

    const texto = (x, y, t, ancora, tam, extra) => {
      const e = svgEl('text', Object.assign({ x, y, 'text-anchor': ancora || 'middle', 'font-size': tam || 8, fill: 'var(--texto)' }, extra), svg);
      e.textContent = t;
      return e;
    };
    const caminho = (pts, fechado) => pts.map((p, k) => (k ? 'L' : 'M') + f1(p[0]) + ' ' + f1(p[1])).join(' ') + (fechado ? ' Z' : '');
    const ponta = (x, y, dx, dy) => { // ponta de seta em (x, y), a apontar na direção (dx, dy)
      const n = Math.hypot(dx, dy) || 1, ux = dx / n, uy = dy / n;
      return 'M' + f1(x - 5 * ux - 3 * uy) + ' ' + f1(y - 5 * uy + 3 * ux) + ' L' + f1(x) + ' ' + f1(y) + ' L' + f1(x - 5 * ux + 3 * uy) + ' ' + f1(y - 5 * uy - 3 * ux);
    };

    // Grelha de partículas em repouso; a marcada é a da coluna 7, na linha de cima (à superfície).
    const NC = 16, NR = 5, X0 = 20, X1 = 300, Y0 = 44, Y1 = 150, SUP = 32;
    const LAMBDA = 160, AMP = 7, AX_R = 5, AY_R = 8;
    const repouso = [];
    for (let r = 0; r < NR; r++) for (let c = 0; c < NC; c++) repouso.push({ c, r, x: X0 + (c * (X1 - X0)) / (NC - 1), y: Y0 + (r * (Y1 - Y0)) / (NR - 1) });
    const DEST = 7;
    // deslocamento de uma partícula na fase f (em passos; o tempo cresce com f, por isso θ = kx − 2πf/NF)
    function desloca(p, f, tipo) {
      const th = (2 * Math.PI * p.x) / LAMBDA - (2 * Math.PI * f) / NF;
      if (tipo === 'P') return [AMP * Math.sin(th), 0];
      if (tipo === 'S' || tipo === 'L') return [0, AMP * Math.sin(th)];
      const dec = Math.exp(-(p.y - Y0) / 70); // R: amplitude diminui com a profundidade
      return [AX_R * dec * Math.sin(th), -AY_R * dec * Math.cos(th)]; // y do SVG para baixo: topo da elipse em θ = 0
    }

    let circulos = [];
    function desenhar() {
      const o = ONDAS[est.i];
      svg.textContent = '';
      const cima = o.vista === 'cima';
      svgEl('rect', { x: 0, y: SUP, width: W, height: 160 - SUP, fill: 'var(--cor-5)', 'fill-opacity': cima ? 0.08 : 0.14 }, svg);
      if (!cima) svgEl('line', { x1: 0, y1: SUP, x2: W, y2: SUP, stroke: 'var(--cor-eixos)', 'stroke-width': 1.2 }, svg);
      texto(4, 12, cima ? 'vista de cima (planta da superfície)' : 'vista de lado (corte vertical)', 'start', 8, { 'font-weight': 'bold' });
      if (!cima) texto(W - 4, SUP - 4, 'superfície', 'end', 7, { fill: 'var(--texto-suave)' });
      if (cima) texto(W - 4, 26, 'oscilação horizontal, de um lado para o outro', 'end', 7, { fill: 'var(--texto-suave)' });

      // trajetória da partícula marcada (imagem parada: diz o movimento sem animação)
      const p = repouso[DEST];
      let d;
      if (o.id === 'P') d = 'M' + f1(p.x - AMP) + ' ' + p.y + ' L' + f1(p.x + AMP) + ' ' + p.y + ' ' + ponta(p.x + AMP + 2, p.y, 1, 0) + ' ' + ponta(p.x - AMP - 2, p.y, -1, 0);
      else if (o.id === 'S' || o.id === 'L') d = 'M' + p.x + ' ' + f1(p.y - AMP) + ' L' + p.x + ' ' + f1(p.y + AMP) + ' ' + ponta(p.x, p.y - AMP - 2, 0, -1) + ' ' + ponta(p.x, p.y + AMP + 2, 0, 1);
      else {
        const pts = [];
        for (let k = 0; k <= 36; k++) { const a = (k / 36) * 2 * Math.PI; pts.push([p.x + AX_R * Math.sin(a), p.y - AY_R * Math.cos(a)]); }
        // no topo, a seta aponta para trás (−x): movimento retrógrado
        d = caminho(pts, true) + ' ' + ponta(p.x - 2.5, p.y - AY_R, -1, 0);
      }
      svgEl('path', { class: 'trajetoria', d, fill: 'none', stroke: 'var(--cor-6)', 'stroke-width': 1.4, 'stroke-linejoin': 'round' }, svg);

      circulos = repouso.map((q, k) => svgEl('circle', { class: k === DEST ? 'particula particula-destaque' : 'particula', r: k === DEST ? 3.6 : 2.4,
        fill: k === DEST ? 'var(--cor-6)' : 'var(--cor-1)', stroke: k === DEST ? 'var(--texto)' : 'none', 'stroke-width': 0.8, cx: q.x, cy: q.y }, svg));

      // sentido de propagação, em baixo, a toda a largura
      svgEl('path', { class: 'propagacao', d: 'M' + X0 + ' 172 L' + X1 + ' 172 ' + ponta(X1 + 1, 172, 1, 0), fill: 'none', stroke: 'var(--texto)', 'stroke-width': 1.6 }, svg);
      texto(W / 2, 186, 'sentido de propagação da onda', 'middle', 8);
      posicionar(est.fase);
    }

    function posicionar(f) {
      const tipo = ONDAS[est.i].id;
      repouso.forEach((q, k) => {
        const [dx, dy] = desloca(q, f, tipo);
        circulos[k].setAttribute('cx', String(f1(q.x + dx)));
        circulos[k].setAttribute('cy', String(f1(q.y + dy)));
      });
      if (!anim.id) {
        slider.value = String(Math.round(f) % NF);
        saida.textContent = (Math.round(f) % NF) + ' de ' + NF;
      }
    }

    // ---------------------------------------------------------------- animação
    const anim = { id: 0, t0: null, f0: 0 };
    function quadro(ts) {
      if (anim.t0 === null) anim.t0 = ts;
      est.fase = (anim.f0 + (ts - anim.t0) / 100) % NF; // um período em 1,6 s
      posicionar(est.fase);
      anim.id = requestAnimationFrame(quadro);
    }
    function arrancar() {
      if (anim.id || !podeAnimar()) return;
      anim.t0 = null;
      anim.f0 = est.fase;
      anim.id = requestAnimationFrame(quadro);
      if (bAnim) bAnim.textContent = 'Pausar';
      atualizarNota();
    }
    function parar() {
      if (anim.id && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(anim.id);
      if (anim.id) est.fase = Math.round(est.fase) % NF;
      anim.id = 0;
      if (bAnim) bAnim.textContent = 'Animar';
      atualizarNota();
    }
    // O botão existe sempre; só se mostra quando se pode animar (a preferência pode mudar depois de montar).
    bAnim = criar('button', 'btn', 'Pausar');
    bAnim.type = 'button';
    ouvir(bAnim, 'click', () => { if (anim.id) { parar(); posicionar(est.fase); } else arrancar(); });
    zF.appendChild(bAnim);
    const mostrarBotao = () => { bAnim.hidden = !podeAnimar(); bAnim.textContent = anim.id ? 'Pausar' : 'Animar'; };
    const aoMudarMovimento = () => {
      if (!podeAnimar()) { parar(); posicionar(est.fase); }
      mostrarBotao();
      atualizarNota();
    };
    mostrarBotao();
    if (mq && typeof mq.addEventListener === 'function') mq.addEventListener('change', aoMudarMovimento);
    function atualizarNota() {
      nota.textContent = podeAnimar()
        ? (anim.id ? 'A animação mostra o movimento das partículas; usa «Pausar» para parar e o slider ou as setas para avançar passo a passo.'
          : 'Animação em pausa: usa «Animar» para a retomar, ou o slider e as setas para avançar passo a passo.')
        : 'Animação desligada (movimento reduzido): a imagem parada mostra a trajetória da partícula marcada; usa o slider ou as setas '
          + '(esquerda e direita) para avançar passo a passo.';
    }

    function atualizar() {
      const o = ONDAS[est.i];
      botoes.forEach((b, i) => b.setAttribute('aria-pressed', i === est.i ? 'true' : 'false'));
      desenhar();
      svg.setAttribute('aria-label', o.nome + ', ' + (o.vista === 'cima' ? 'vista de cima' : 'vista de lado') + ': grelha de partículas e a '
        + 'trajetória da partícula marcada; a onda propaga-se da esquerda para a direita. Movimento das partículas: ' + o.movimento
        + '. Setas: cima e baixo mudam o tipo de onda; esquerda e direita avançam a fase.');
      resumo.textContent = o.nome + ': ' + o.movimento + '.';
      zonaTexto.textContent = '';
      const dl = criar('dl', 'painel-valores');
      const linha = (r, x) => { dl.appendChild(criar('dt', '', r)); dl.appendChild(criar('dd', '', x)); };
      // só valores curtos no dl (em telemóvel a coluna dos rótulos fica com a largura do maior); a prosa vai em parágrafos
      linha('Onda', o.nome);
      linha('Grupo', o.grupo);
      zonaTexto.appendChild(dl);
      const par = (rotulo, t, classe) => {
        const pe = criar('p', 'esq-legenda ' + classe);
        pe.appendChild(criar('strong', '', rotulo + ': '));
        pe.appendChild(criar('span', 'ondas-valor', t));
        zonaTexto.appendChild(pe);
      };
      par('Movimento das partículas', o.movimento + '.', 'ondas-movimento');
      par('Meios em que se propaga', o.meios + '.', 'ondas-meios');
      par('Velocidade', o.velocidade + '.', 'ondas-velocidade');
      zonaTexto.appendChild(criar('p', 'esq-legenda', 'Ordem de chegada a um sismógrafo: P, depois S, depois as ondas superficiais L e R. '
        + 'As ondas P e S propagam-se no interior da Terra; as L e as R, só junto à superfície.'));
      zonaTexto.appendChild(fonte('ondas-fonte', D.fontes.velocidades));
      atualizarNota();
    }

    ouvir(svg, 'keydown', (ev) => {
      const t = { ArrowUp: ['i', 1], ArrowDown: ['i', -1], ArrowRight: ['f', 1], ArrowLeft: ['f', -1] }[ev.key];
      if (!t) return;
      ev.preventDefault();
      if (t[0] === 'i') { est.i = (est.i + t[1] + ONDAS.length) % ONDAS.length; atualizar(); return; }
      parar();
      est.fase = (Math.round(est.fase) + t[1] + NF) % NF;
      posicionar(est.fase);
    });

    atualizar();
    arrancar();

    return {
      destruir() {
        parar();
        if (mq && typeof mq.removeEventListener === 'function') mq.removeEventListener('change', aoMudarMovimento);
        ouvintes.forEach(([a, t, fn]) => a.removeEventListener(t, fn));
        ouvintes.length = 0;
        el.textContent = '';
      },
    };
  },
});
