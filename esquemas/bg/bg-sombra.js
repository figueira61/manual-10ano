globalThis.Manual = globalThis.Manual || {};
Manual.esquemas = Manual.esquemas || {};

// Esquema bg-sombra: zonas de sombra sísmica. A aluna escolhe a distância angular de uma estação ao epicentro (0° a 180°,
// slider ou setas) e vê, no corte da Terra (raio, Gutenberg e Lehmann de Manual.dadosGeologia), o raio sísmico que lá chega:
//   < 103°: ondas P e S diretas, por raios que curvam no manto (a velocidade aumenta com a profundidade);
//   103°–142°: zona de sombra das P e das S, onde não chega nenhum raio direto;
//   > 142°: só as P, que atravessam o núcleo e refratam (mudam de direção) em Gutenberg (e em Lehmann, se o cruzarem);
//           as S param no núcleo externo, líquido.
// Do lado esquerdo, um leque fixo de raios P mostra o quadro geral (nenhum chega dentro da zona de sombra das P).
// Os limites vêm de Manual.dadosGeologia.sombra e a decisão de Manual.geologia.recebeOndas. Esquema sem escala nas
// trajetórias: os raios são esquemáticos, mas respeitam as zonas de sombra e o sentido da refração. Tudo também em texto.
// Sem animação: respeita prefers-reduced-motion.
// Opções: { angulo: 0–180 }.
Manual.esquemas.registar('bg-sombra', {
  montar(el, opcoes) {
    opcoes = opcoes || {};
    const NS = 'http://www.w3.org/2000/svg';
    const G = Manual.geologia;
    const D = Manual.dadosGeologia;
    const [P0, P1] = D.sombra.P, S0 = D.sombra.S;
    const limita = (v) => Math.min(180, Math.max(0, Math.round(v)));
    const est = { angulo: Number.isFinite(opcoes.angulo) ? limita(opcoes.angulo) : 60 };
    const f1 = (v) => Math.round(v * 10) / 10;
    const rad = (g) => (g * Math.PI) / 180;
    const grau = (r) => (r * 180) / Math.PI;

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
    const raiz = criar('div', 'esq-sombra');
    el.appendChild(raiz);
    const zA = criar('div', 'esq-controlos');
    raiz.appendChild(zA);
    const rot = criar('label');
    const slider = criar('input');
    slider.type = 'range';
    slider.min = '0';
    slider.max = '180';
    slider.step = '1';
    const saida = criar('output');
    rot.appendChild(criar('span', '', 'Distância angular da estação ao epicentro: '));
    rot.appendChild(slider);
    rot.appendChild(saida);
    zA.appendChild(rot);
    ouvir(slider, 'input', () => { est.angulo = limita(Number(slider.value) || 0); atualizar(); });

    // Geometria (px): centro, raio da Terra, Gutenberg e Lehmann à escala dos dados.
    const W = 320, H = 338, CX = 160, CY = 168, R = 136;
    const RT = D.camadas.raioKm;
    const RC = R * (RT - D.descontinuidades.gutenberg) / RT;
    const RI = R * (RT - D.descontinuidades.lehmann) / RT;
    const svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, width: '100%', role: 'group', tabindex: '0', class: 'sombra-svg',
      'data-cx': CX, 'data-cy': CY, 'data-r-nucleo': f1(RC) }, raiz);
    svg.style.maxWidth = '480px';
    svg.style.height = 'auto';
    svg.style.display = 'block';
    svg.style.margin = '8px auto';
    const resumo = criar('p', 'esq-resumo');
    resumo.setAttribute('aria-live', 'polite');
    raiz.appendChild(resumo);
    const zonaTexto = criar('div');
    raiz.appendChild(zonaTexto);

    // ângulo a partir do foco (topo), no sentido dos ponteiros do relógio; lado = 1 (direita) ou −1 (esquerda)
    const ponto = (a, r, lado) => [CX + (lado || 1) * r * Math.sin(rad(a)), CY - r * Math.cos(rad(a))];
    const caminho = (pts) => pts.map((p, k) => (k ? 'L' : 'M') + f1(p[0]) + ' ' + f1(p[1])).join(' ');
    const texto = (x, y, t, ancora, tam, extra) => {
      const e = svgEl('text', Object.assign({ x: f1(x), y: f1(y), 'text-anchor': ancora || 'middle', 'font-size': tam || 8, fill: 'var(--texto)' }, extra), svg);
      e.textContent = t;
      return e;
    };
    const circ = (r, atr) => svgEl('circle', Object.assign({ cx: CX, cy: CY, r: f1(r) }, atr), svg);
    const arco = (a0, a1, r, lado) => { const pts = []; for (let k = 0; k <= 30; k++) pts.push(ponto(a0 + ((a1 - a0) * k) / 30, r, lado)); return caminho(pts); };

    // Raio direto no manto até Δ < 103°: em coordenadas polares, r(α) é uma parábola com o mínimo a meio (α = Δ/2), mais
    // fundo do que a corda; o mínimo chega a Gutenberg exatamente em Δ = 103° (raio rasante ao núcleo).
    const K = 1 - (RC / R) / Math.cos(rad(P0 / 2));
    function raioDireto(delta, lado) {
      if (delta <= 0) return [ponto(0, R, lado), ponto(0, R - 1, lado), ponto(0, R, lado)];
      const rmin = R * Math.cos(rad(delta / 2)) * (1 - K * (delta / P0) ** 2);
      const pts = [];
      for (let k = 0; k <= 40; k++) {
        const a = (delta * k) / 40, u = (a - delta / 2) / (delta / 2);
        pts.push(ponto(a, rmin + (R - rmin) * u * u, lado));
      }
      return pts;
    }
    // Raio P que atravessa o núcleo e chega a Δ ∈ (142°, 180°]: entra no núcleo em α₁ (mais perto do eixo quanto maior Δ) e
    // sai simetricamente; em Gutenberg aproxima-se da normal (a velocidade das P diminui no núcleo externo). Se cruzar o núcleo
    // interno, refrata também em Lehmann e afasta-se da normal (as P aceleram no núcleo interno, sólido).
    const A1MAX = 35;
    function raioNucleo(delta, lado) {
      const a1 = (A1MAX * (180 - delta)) / (180 - P1);
      const gama = delta - 2 * a1;
      const F = ponto(0, R, lado), C1 = ponto(a1, RC, lado), C2 = ponto(delta - a1, RC, lado), A = ponto(delta, R, lado);
      if (RC * Math.cos(rad(gama / 2)) >= RI) return [F, C1, C2, A];
      // cruza o núcleo interno: entra em L1 (ângulo Δ/2 − φ) e sai em L2 (Δ/2 + φ), com sin(t) = 1,1 · sin(i)
      const angNormal = (de, para) => { // ângulo entre a direção de → para e a normal para dentro em «para»
        const d = [para[0] - de[0], para[1] - de[1]], n = [CX - para[0], CY - para[1]];
        const c = (d[0] * n[0] + d[1] * n[1]) / (Math.hypot(...d) * Math.hypot(...n) || 1);
        return grau(Math.acos(Math.max(-1, Math.min(1, c))));
      };
      const erro = (phi) => {
        const L1 = ponto(delta / 2 - phi, RI, lado);
        return Math.sin(rad(90 - phi)) - Math.min(1, 1.1 * Math.sin(rad(angNormal(C1, L1))));
      };
      // a partir do ponto onde a corda reta entra no núcleo interno (φ₀), a primeira solução é a de desvio pequeno
      const phi0 = grau(Math.acos((RC * Math.cos(rad(gama / 2))) / RI));
      let lo = phi0, hi = null;
      for (let p = phi0 + 0.5; p < 90; p += 0.5) { if (erro(p) > 0) { hi = p; break; } lo = p; }
      if (hi === null) return [F, C1, C2, A];
      for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; if (erro(m) > 0) hi = m; else lo = m; }
      const phi = (lo + hi) / 2;
      return [F, C1, ponto(delta / 2 - phi, RI, lado), ponto(delta / 2 + phi, RI, lado), C2, A];
    }
    const raioP = (delta, lado) => (delta < P0 ? raioDireto(delta, lado) : delta > P1 ? raioNucleo(delta, lado) : null);

    function marcaFoco() {
      const [x, y] = ponto(0, R), pts = [];
      for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 5, r = k % 2 ? 2.4 : 6; pts.push([x + r * Math.cos(a), y + r * Math.sin(a)]); }
      svgEl('path', { class: 'foco', d: caminho(pts) + ' Z', fill: 'var(--cor-6)', stroke: 'var(--texto)', 'stroke-width': 0.8 }, svg);
      texto(x, 20, 'epicentro (0°)', 'middle', 8, { 'font-weight': 'bold' });
    }

    function frase(rec) {
      if (rec.P && rec.S) return 'P sim, S sim';
      if (rec.P) return 'P sim, S não';
      return 'zona de sombra das P e das S';
    }
    function porque(rec, a) {
      if (rec.P && rec.S) return 'a ' + a + '°, as ondas P e S chegam diretamente, por raios que curvam no manto e não tocam no núcleo.';
      if (rec.P) return 'a ' + a + '°, as ondas P chegam depois de atravessarem o núcleo, onde refratam; as ondas S não chegam, porque não atravessam o núcleo externo, que é líquido.';
      return 'a ' + a + '°, não chegam ondas P nem S diretas: as S não atravessam o núcleo externo (líquido) e as P, ao entrarem no núcleo, '
        + 'refratam e são desviadas para lá de ' + P1 + '°.';
    }

    function atualizar() {
      const a = est.angulo;
      const rec = G.recebeOndas(a);
      slider.value = String(a);
      saida.textContent = a + '°';
      svg.textContent = '';

      // camadas
      circ(R, { class: 'manto', fill: 'var(--cor-5)', 'fill-opacity': 0.16, stroke: 'var(--texto)', 'stroke-width': 1.2 });
      circ(RC, { class: 'nucleo-externo', fill: 'var(--cor-2)', 'fill-opacity': 0.22, stroke: 'var(--texto)', 'stroke-width': 1 });
      circ(RI, { class: 'nucleo-interno', fill: 'var(--cor-6)', 'fill-opacity': 0.3, stroke: 'var(--texto)', 'stroke-width': 0.8, 'stroke-dasharray': '3 2' });
      texto(CX, CY - R + 34, 'manto', 'middle', 7, { fill: 'var(--texto-suave)' });
      texto(CX, CY - RC + 14, 'núcleo externo', 'middle', 7, { fill: 'var(--texto-suave)' });
      texto(CX, CY - RC + 22, '(líquido)', 'middle', 7, { fill: 'var(--texto-suave)' });
      texto(CX, CY + 2.5, 'núcleo interno', 'middle', 6, { fill: 'var(--texto-suave)' });

      // zonas de sombra à superfície (dos dois lados)
      [1, -1].forEach((lado) => {
        svgEl('path', { class: 'sombra-p', d: arco(P0, P1, R + 6, lado), fill: 'none', stroke: 'var(--cor-4)', 'stroke-width': 5 }, svg);
        svgEl('path', { class: 'sombra-s', d: arco(S0, 180, R + 12, lado), fill: 'none', stroke: 'var(--cor-2)', 'stroke-width': 4, 'stroke-dasharray': '5 2' }, svg);
      });

      // leque fixo do lado esquerdo: raios P diretos e pelo núcleo (nenhum chega entre 103° e 142°)
      [30, 60, 90, P0, P1 + 0.5, 160, 180].forEach((d) => {
        const pts = d > P1 ? raioNucleo(d, -1) : raioDireto(d, -1);
        svgEl('path', { class: 'raio-p raio-fundo', 'data-chega': String(d), d: caminho(pts), fill: 'none', stroke: 'var(--cor-1)', 'stroke-width': 0.8, 'stroke-opacity': 0.55 }, svg);
      });

      // raios até à estação (lado direito)
      const pP = raioP(a, 1);
      if (rec.P && pP) svgEl('path', { class: 'raio-p raio-estacao', 'data-chega': String(a), d: caminho(pP), fill: 'none', stroke: 'var(--cor-1)', 'stroke-width': 2.2, 'stroke-linejoin': 'round' }, svg);
      if (rec.S) svgEl('path', { class: 'raio-s raio-estacao', 'data-chega': String(a), d: caminho(raioDireto(a, 1)), fill: 'none', stroke: 'var(--cor-2)', 'stroke-width': 1.6, 'stroke-dasharray': '4 3' }, svg);
      if (!rec.S) {
        // a onda S que segue para lá de 103° encontra o núcleo externo, líquido, e não continua
        // acima de 142° segue a perna do raio P até ao núcleo; entre 103° e 142°, um raio que entra no núcleo em α₁ máximo
        const a1 = a > P1 ? (A1MAX * (180 - a)) / (180 - P1) : A1MAX;
        const pts = [ponto(0, R), ponto(a1, RC)]; // até Gutenberg, onde para
        const fim = pts[pts.length - 1];
        svgEl('path', { class: 'raio-s raio-s-parado', d: caminho(pts), fill: 'none', stroke: 'var(--cor-2)', 'stroke-width': 1.6, 'stroke-dasharray': '4 3' }, svg);
        svgEl('path', { class: 'paragem-s', d: 'M' + f1(fim[0] - 4) + ' ' + f1(fim[1] - 4) + ' L' + f1(fim[0] + 4) + ' ' + f1(fim[1] + 4) + ' M' + f1(fim[0] - 4) + ' ' + f1(fim[1] + 4) + ' L' + f1(fim[0] + 4) + ' ' + f1(fim[1] - 4), fill: 'none', stroke: 'var(--cor-2)', 'stroke-width': 2 }, svg);
      }

      // estação (triângulo à superfície)
      const [ex, ey] = ponto(a, R);
      const ux = Math.sin(rad(a)), uy = -Math.cos(rad(a));
      const t1 = [ex + 9 * ux, ey + 9 * uy], base = [-uy * 5, ux * 5];
      svgEl('path', { class: 'estacao', d: caminho([[ex, ey], [t1[0] + base[0], t1[1] + base[1]], [t1[0] - base[0], t1[1] - base[1]]]) + ' Z', fill: 'var(--texto)', stroke: 'var(--texto)', 'stroke-width': 0.6 }, svg);
      marcaFoco();

      // legenda em baixo
      svgEl('path', { d: 'M8 316 H28', fill: 'none', stroke: 'var(--cor-4)', 'stroke-width': 5 }, svg);
      texto(32, 319, 'zona de sombra das P (' + P0 + '°–' + P1 + '°)', 'start', 8);
      svgEl('path', { d: 'M8 330 H28', fill: 'none', stroke: 'var(--cor-2)', 'stroke-width': 4, 'stroke-dasharray': '5 2' }, svg);
      texto(32, 333, 'zona de sombra das S (> ' + S0 + '°)', 'start', 8);
      svgEl('path', { d: 'M196 316 H216', fill: 'none', stroke: 'var(--cor-1)', 'stroke-width': 2.2 }, svg);
      texto(220, 319, 'raio P', 'start', 8);
      svgEl('path', { d: 'M196 330 H216', fill: 'none', stroke: 'var(--cor-2)', 'stroke-width': 1.6, 'stroke-dasharray': '4 3' }, svg);
      texto(220, 333, 'raio S (✕: para)', 'start', 8);
      texto(W - 2, 300, 'estação: ' + a + '°', 'end', 8, { 'font-weight': 'bold' });

      const fr = frase(rec);
      svg.setAttribute('aria-label', 'Corte da Terra com o foco no topo e uma estação a ' + a + '° do epicentro: ' + fr + '. '
        + 'À esquerda, um leque de raios P; nenhum chega entre ' + P0 + '° e ' + P1 + '°. Setas: mudar o ângulo (Page Up e Page Down: 10°).');
      resumo.textContent = 'Estação a ' + a + '°: ' + fr + '.';

      zonaTexto.textContent = '';
      const dl = criar('dl', 'painel-valores');
      const linha = (r, v) => { dl.appendChild(criar('dt', '', r)); dl.appendChild(criar('dd', '', v)); };
      // só valores curtos no dl (em telemóvel a coluna dos rótulos fica com a largura do maior); a prosa vai em parágrafos
      linha('Ângulo', a + '°');
      linha('Ondas recebidas', fr);
      zonaTexto.appendChild(dl);
      const par = (t, classe) => zonaTexto.appendChild(criar('p', 'esq-legenda' + (classe ? ' ' + classe : ''), t));
      par('Porquê: ' + porque(rec, a), 'sombra-porque');
      par('Zonas de sombra: das ondas P, entre cerca de ' + P0 + '° e ' + P1 + '°; das ondas S, para lá de cerca de ' + S0 + '°.');
      par('Descontinuidades: Gutenberg (manto–núcleo) a ≈ ' + D.descontinuidades.gutenberg + ' km; Lehmann (núcleo externo–núcleo interno) a ≈ '
        + D.descontinuidades.lehmann + ' km.');
      zonaTexto.appendChild(criar('p', 'esq-legenda', 'Os raios curvam no manto porque a velocidade das ondas aumenta com a profundidade, e refratam '
        + '(mudam de direção) nas descontinuidades. Ao entrarem no núcleo externo, líquido, as ondas P abrandam e aproximam-se da normal: '
        + 'por isso não chegam ondas P diretas entre cerca de ' + P0 + '° e ' + P1 + '°. As ondas S não atravessam líquidos: para lá de cerca de '
        + S0 + '° não chegam ondas S. Trajetórias esquemáticas.'));
      zonaTexto.appendChild(criar('p', 'esq-legenda', 'Na zona de sombra das P, sismógrafos sensíveis registam ondas P fracas, desviadas (refratadas) pelo '
        + 'núcleo interno: foi assim que Inge Lehmann descobriu o núcleo interno (1936).'));
      const f = fonte('sombra-fonte', D.fontes.sombra);
      f.appendChild(criar('p', 'sombra-fonte-descontinuidades', 'Descontinuidades: ' + D.fontes.descontinuidades));
      zonaTexto.appendChild(f);
    }

    ouvir(svg, 'keydown', (ev) => {
      const d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -10, PageUp: 10 }[ev.key];
      if (!d) return;
      ev.preventDefault();
      est.angulo = limita(est.angulo + d);
      atualizar();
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
