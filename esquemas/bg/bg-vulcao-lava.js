globalThis.Manual = globalThis.Manual || {};
Manual.esquemas = Manual.esquemas || {};

// Esquema bg-vulcao-lava: do teor de sílica da lava ao tipo de vulcão. A aluna muda o teor de SiO₂ (slider ou setas) e vê
// o tipo de lava (básica, intermédia, ácida, pelos limites de Manual.dadosGeologia.lavas, com fonte), a temperatura típica,
// a viscosidade, a retenção de gases, o tipo de atividade, os materiais emitidos e a forma do edifício vulcânico.
// O desenho (corte esquemático) acompanha: barra de viscosidade, forma do edifício, escoadas, coluna de piroclastos e
// bolhas de gás. Tudo o que o desenho mostra está também em texto. Sem animação: respeita prefers-reduced-motion.
// Opções: { sio2: teor de SiO₂ em % (dentro da gama das lavas) }.
Manual.esquemas.registar('bg-vulcao-lava', {
  montar(el, opcoes) {
    opcoes = opcoes || {};
    const NS = 'http://www.w3.org/2000/svg';
    const D = Manual.dadosGeologia;
    const L = D.lavas;
    const SMIN = L.basica.sio2[0], SMAX = L.acida.sio2[1];
    const limita = (v) => Math.min(SMAX, Math.max(SMIN, Math.round(v)));
    const est = { sio2: Number.isFinite(opcoes.sio2) ? limita(opcoes.sio2) : 55 };
    const f1 = (v) => Math.round(v * 10) / 10;

    // Fonte de verdade do texto de cada tipo de lava (o desenho segue-a).
    const TIPOS = {
      basica: {
        nome: 'básica', rocha: 'basalto',
        viscosidade: 'viscosidade baixa: a lava é fluida e escorre com facilidade',
        gases: 'fraca: os gases libertam-se com facilidade',
        atividade: 'efusiva: a lava sai de forma calma, em escoadas extensas (por vezes com repuxos de lava)',
        materiais: 'sobretudo lava, em escoadas longas (lava encordoada ou pahoehoe e lava escoriácea ou aa); poucos piroclastos',
        edificio: 'vulcão em escudo: largo, com vertentes de declive suave',
        exemplo: 'Havai; Islândia',
        forma: 'vulcão em escudo',
      },
      intermedia: {
        nome: 'intermédia', rocha: 'andesito',
        viscosidade: 'viscosidade média',
        gases: 'média: parte dos gases fica retida',
        atividade: 'mista: alternam fases efusivas (escoadas) e fases explosivas',
        materiais: 'escoadas de lava e piroclastos (cinzas, lapilli e bombas), em camadas alternadas',
        edificio: 'estratovulcão: cone de vertentes inclinadas, formado por camadas alternadas de lava e de piroclastos',
        exemplo: 'Fuji (Japão); Mayon (Filipinas)',
        forma: 'estratovulcão',
      },
      acida: {
        nome: 'ácida', rocha: 'riólito ou dacito',
        viscosidade: 'viscosidade elevada: a lava é muito viscosa e flui com dificuldade',
        gases: 'elevada: os gases ficam retidos e a pressão aumenta',
        atividade: 'explosiva: os gases libertam-se de forma violenta e fragmentam a lava',
        materiais: 'sobretudo piroclastos (cinzas, lapilli e bombas) e nuvens ardentes; a lava que sai forma domos ou agulhas',
        edificio: 'cone de vertentes muito inclinadas ou domo de lava; pode abater e formar uma caldeira',
        exemplo: 'monte Santa Helena (EUA); Pinatubo (Filipinas)',
        forma: 'cone íngreme ou domo',
      },
    };
    // Limites da classificação: básica < 52 %; intermédia de 52 % a 63 %; ácida > 63 % (Manual.dadosGeologia.lavas).
    const tipoDe = (s) => (s < L.intermedia.sio2[0] ? 'basica' : s <= L.acida.sio2[0] ? 'intermedia' : 'acida');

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
    const raiz = criar('div', 'esq-vulcao-lava');
    el.appendChild(raiz);

    const zS = criar('div', 'esq-controlos');
    raiz.appendChild(zS);
    const rot = criar('label');
    const slider = criar('input');
    slider.type = 'range';
    slider.min = String(SMIN);
    slider.max = String(SMAX);
    slider.step = '1';
    slider.value = String(est.sio2);
    const saida = criar('output', '', est.sio2 + ' %');
    rot.appendChild(criar('span', '', 'Teor de sílica (SiO₂): '));
    rot.appendChild(slider);
    rot.appendChild(saida);
    zS.appendChild(rot);
    ouvir(slider, 'input', () => { est.sio2 = limita(Number(slider.value) || SMIN); atualizar(); });

    const W = 320, H = 200;
    const svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, width: '100%', role: 'group', tabindex: '0', class: 'vulcao-lava-svg' }, raiz);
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
      const e = svgEl('text', Object.assign({ x, y, 'text-anchor': ancora || 'middle', 'font-size': tam || 8, fill: 'var(--texto)' }, extra), svg);
      e.textContent = t;
      return e;
    };
    const caminho = (pts, fechado) => pts.map((p, k) => (k ? 'L' : 'M') + f1(p[0]) + ' ' + f1(p[1])).join(' ') + (fechado ? ' Z' : '');
    const bolha = (x, y, r, classe) => svgEl('circle', { class: classe, cx: f1(x), cy: f1(y), r, fill: 'none', stroke: 'var(--texto)', 'stroke-width': 0.8 }, svg);

    // Geometria: superfície em YS; câmara magmática por baixo, ao centro.
    const YS = 168, XC = 160;
    // Edifício de cada tipo: meia-largura, altura, expoente do perfil, meia-largura da cratera.
    const EDIF = {
      basica: { hw: 150, h: 36, p: (u) => 1 - u ** 1.3 },
      intermedia: { hw: 108, h: 76, p: (u) => (1 - u) ** 1.5 },
      acida: { hw: 64, h: 92, p: (u) => (1 - u ** 2.2) ** 0.7 },
    };
    const CRATERA = 6;

    function atualizar() {
      const s = est.sio2;
      const k = tipoDe(s);
      const T = TIPOS[k];
      const lava = L[k];
      const e = EDIF[k];
      slider.value = String(s);
      saida.textContent = s + ' %';
      const frac = (s - SMIN) / (SMAX - SMIN);

      svg.textContent = '';
      // crosta e câmara magmática
      svgEl('rect', { x: 0, y: YS, width: W, height: H - YS, fill: 'var(--cor-5)', 'fill-opacity': 0.18 }, svg);
      const cam = [];
      for (let i = 0; i <= 32; i++) { const a = (i / 32) * 2 * Math.PI; cam.push([XC + 40 * Math.cos(a), 188 + 9 * Math.sin(a)]); }
      svgEl('path', { class: 'camara', d: caminho(cam, true), fill: 'var(--cor-2)', 'fill-opacity': 0.75, stroke: 'var(--texto)', 'stroke-width': 0.8 }, svg);
      texto(204, 192, 'câmara magmática', 'start', 7);
      texto(6, 184, T.forma, 'start', 8, { class: 'vulcao-forma' });

      // edifício vulcânico (perfil) e chaminé
      const yPerfil = (x) => {
        const u = Math.min(1, Math.max(Math.abs(x - XC) - CRATERA, 0) / (e.hw - CRATERA));
        return YS - e.h * e.p(u);
      };
      const topo = YS - e.h;
      const perfil = [];
      for (let i = 0; i <= 60; i++) { const x = XC - e.hw + (i / 60) * 2 * e.hw; perfil.push([x, yPerfil(x)]); }
      svgEl('path', { class: 'edificio', d: caminho(perfil, true), fill: 'var(--cor-5)', 'fill-opacity': 0.45, stroke: 'var(--texto)', 'stroke-width': 1 }, svg);
      svgEl('path', { class: 'chamine', d: caminho([[XC - 3, 180], [XC - 3, topo + 2], [XC + 3, topo + 2], [XC + 3, 180]], true), fill: 'var(--cor-2)', 'fill-opacity': 0.85 }, svg);
      // estratovulcão: camadas alternadas de lava e piroclastos
      if (k === 'intermedia') {
        [0.3, 0.55, 0.8].forEach((t) => {
          const pts = perfil.filter((p) => Math.abs(p[0] - XC) > CRATERA + 4).map((p) => [p[0], YS - (YS - p[1]) * t]);
          const esq = pts.filter((p) => p[0] < XC), dir = pts.filter((p) => p[0] > XC);
          [esq, dir].forEach((l) => svgEl('path', { class: 'estrato', d: caminho(l), fill: 'none', stroke: 'var(--texto-suave)', 'stroke-width': 0.6, 'stroke-dasharray': '3 2' }, svg));
        });
      }

      // escoadas de lava: longas (básica), até meio da vertente (intermédia), nenhuma (ácida: domo)
      const alcance = { basica: 1, intermedia: 0.5, acida: 0 }[k];
      if (alcance > 0) {
        const lados = k === 'basica' ? [-1, 1] : [1];
        lados.forEach((ld) => {
          const pts = [];
          for (let i = 0; i <= 30; i++) {
            const x = XC + ld * (CRATERA + (i / 30) * alcance * (e.hw - CRATERA - 2));
            pts.push([x, yPerfil(x) - 1.5]);
          }
          svgEl('path', { class: 'escoada', d: caminho(pts), fill: 'none', stroke: 'var(--cor-2)', 'stroke-width': 3, 'stroke-linecap': 'round' }, svg);
        });
      }

      // coluna eruptiva: repuxo baixo (básica), média (intermédia), alta com muitos piroclastos (ácida)
      const coluna = { basica: 16, intermedia: topo - 44, acida: topo - 30 }[k];
      const nPiro = { basica: 4, intermedia: 12, acida: 26 }[k];
      for (let i = 0; i < nPiro; i++) {
        const t = (i + 0.5) / nPiro;
        const y = topo - 4 - t * coluna;
        const larg = 4 + t * (k === 'acida' ? 46 : 26);
        const x = XC + Math.sin(i * 2.4) * larg;
        svgEl('circle', { class: 'piroclasto', cx: f1(x), cy: f1(y), r: k === 'basica' ? 1.6 : 1.4 + (i % 3) * 0.5, fill: k === 'basica' ? 'var(--cor-2)' : 'var(--texto-suave)' }, svg);
      }

      // gases: retidos na câmara e na chaminé (muita retenção) ou a escapar pela cratera (pouca)
      const retidas = Math.round(2 + frac * 12);
      for (let i = 0; i < retidas; i++) bolha(XC - 30 + ((i * 37) % 60), 184 + ((i * 5) % 9), 1.4, 'gas-retido');
      const livres = Math.round(2 + (1 - frac) * 6);
      for (let i = 0; i < livres; i++) bolha(XC + (i % 2 ? 9 : -9) + i, topo - 8 - i * 5, 1.8, 'gas-livre');

      // barra de viscosidade (no topo, a toda a largura)
      texto(4, 13, 'viscosidade', 'start', 8);
      svgEl('rect', { x: 56, y: 6, width: 258, height: 8, fill: 'none', stroke: 'var(--cor-eixos)', 'stroke-width': 0.8 }, svg);
      svgEl('rect', { class: 'barra-viscosidade', x: 56, y: 6, width: f1(Math.max(2, frac * 258)), height: 8, fill: 'var(--cor-2)', 'fill-opacity': 0.8 }, svg);
      texto(56, 24, 'baixa', 'start', 7, { fill: 'var(--texto-suave)' });
      texto(314, 24, 'elevada', 'end', 7, { fill: 'var(--texto-suave)' });

      const nome = 'Lava ' + T.nome + ' (SiO₂ = ' + s + ' %)';
      svg.setAttribute('aria-label', 'Corte esquemático de um vulcão. ' + nome + ': ' + T.viscosidade.split(':')[0] + ', atividade '
        + T.atividade.split(':')[0] + ', ' + T.forma + '. Setas: mudar o teor de sílica.');
      resumo.textContent = nome + ': ' + T.viscosidade.split(':')[0] + ', atividade ' + T.atividade.split(':')[0] + '; ' + T.forma + '.';

      zonaTexto.textContent = '';
      const dl = criar('dl', 'painel-valores');
      const linha = (r, v) => { dl.appendChild(criar('dt', '', r)); dl.appendChild(criar('dd', '', v)); };
      linha('Teor de SiO₂', s + ' %');
      linha('Tipo de lava', 'lava ' + T.nome + ' (' + T.rocha + '): SiO₂ ' + (k === 'acida' ? '> ' + lava.sio2[0] : lava.sio2[0] + '–' + lava.sio2[1]) + ' %');
      linha('Temperatura típica', lava.tempC[0] + '–' + lava.tempC[1] + ' °C');
      linha('Viscosidade', T.viscosidade);
      linha('Retenção de gases', T.gases);
      linha('Tipo de atividade', T.atividade);
      linha('Materiais emitidos', T.materiais);
      linha('Forma do edifício', T.edificio);
      linha('Exemplos', T.exemplo);
      zonaTexto.appendChild(dl);
      zonaTexto.appendChild(criar('p', 'esq-legenda', 'Mais sílica → lava mais viscosa → os gases ficam mais retidos → atividade mais violenta. '
        + 'A temperatura também conta: uma lava mais quente é menos viscosa.'));
      zonaTexto.appendChild(fonte('vulcao-lava-fonte', D.fontes.lavas));
    }

    const aoTecla = (ev) => {
      const d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -5, PageUp: 5 }[ev.key];
      if (!d) return;
      ev.preventDefault();
      est.sio2 = limita(est.sio2 + d);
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
