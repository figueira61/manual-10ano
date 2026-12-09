globalThis.Manual = globalThis.Manual || {};
Manual.esquemas = Manual.esquemas || {};

// Esquema bg-respiracao: de uma glicose à energia (ATP), com e sem O₂ (modelo qualitativo por glicose).
// Com O₂: respiração aeróbia, 4 etapas (glicólise, formação de acetil-CoA, ciclo de Krebs, cadeia transportadora) e uma barra
// 2 + 2 + 32 = 36 ATP. Sem O₂: só a glicólise e a redução do ácido pirúvico (fermentação alcoólica numa levedura, lática numa
// célula muscular), 2 ATP; as etapas da respiração aeróbia aparecem «paradas», com a razão (Manual.biologia.semO2). O O₂ só
// intervém na cadeia transportadora, como aceitador final de eletrões. Tudo vem de Manual.biologia (etapasRespiracao, semO2,
// balancoRespiracao) e de Manual.dadosBiologia.respiracao.
// Teclado: nos botões; com o esquema focado, esquerda e direita escolhem com ou sem O₂ e cima e baixo escolhem levedura ou
// célula muscular (sem O₂). Sem animação (prefers-reduced-motion): o esquema é estático.
// Opções: { o2: boolean, organismo: 'levedura' | 'musculo', semente, modo: 'so-ver' }. A semente escolhe o que as outras opções
// não fixam. No modo 'so-ver' (figura de enunciado) só se mostram as condições (o organismo e se há ou não O₂): sem etapas,
// locais, ATP, produtos, fonte nem estados.
Manual.esquemas.registar('bg-respiracao', {
  montar(el, opcoes) {
    opcoes = opcoes || {};
    const NS = 'http://www.w3.org/2000/svg';
    const B = Manual.biologia;
    const soVer = opcoes.modo === 'so-ver';
    const f1 = (v) => Math.round(v * 10) / 10;
    const ORGS = ['levedura', 'musculo'];
    const NOME_ORG = { levedura: 'levedura', musculo: 'célula muscular' };
    const CELULA_ORG = { levedura: 'célula de levedura', musculo: 'célula muscular' };
    const PROCESSO_ORG = { levedura: 'alcoolica', musculo: 'latica' };

    const rng = Number.isFinite(opcoes.semente) ? Manual.aleatorio.criar(Math.floor(opcoes.semente) >>> 0) : null;
    const sorte = (n) => (rng ? Math.floor(rng() * n) : 0);
    const sO2 = sorte(2), sOrg = sorte(2);
    const est = {
      o2: typeof opcoes.o2 === 'boolean' ? opcoes.o2 : (rng ? sO2 === 0 : true),
      org: ORGS.includes(opcoes.organismo) ? opcoes.organismo : (rng ? ORGS[sOrg] : 'levedura'),
    };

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
    const raiz = criar('div', 'esq-respiracao');
    el.appendChild(raiz);
    const botoesO2 = new Map(), botoesOrg = new Map();
    let zonaOrg = null;
    if (!soVer) {
      const z1 = criar('div', 'esq-controlos');
      [[true, 'com O₂'], [false, 'sem O₂']].forEach(([k, t]) => {
        const b = criar('button', 'botao resp-o2', t);
        b.type = 'button';
        ouvir(b, 'click', () => { est.o2 = k; atualizar(); });
        botoesO2.set(k, b);
        z1.appendChild(b);
      });
      raiz.appendChild(z1);
      zonaOrg = criar('div', 'esq-controlos');
      ORGS.forEach((k) => {
        const b = criar('button', 'botao resp-org', NOME_ORG[k]);
        b.type = 'button';
        ouvir(b, 'click', () => { est.org = k; atualizar(); });
        botoesOrg.set(k, b);
        zonaOrg.appendChild(b);
      });
      raiz.appendChild(zonaOrg);
    }

    const W = 240; // largura estreita: o texto fica maior quando o esquema é reduzido num telemóvel
    const H = soVer ? 160 : 230; // a altura do modo completo ajusta-se ao número de etapas
    const svg = svgEl('svg', Object.assign({ viewBox: '0 0 ' + W + ' ' + H, width: '100%', class: 'resp-svg' },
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

    const HALO = { stroke: 'var(--fundo)', 'stroke-width': 3, 'stroke-linejoin': 'round', 'paint-order': 'stroke' };
    const texto = (x, y, t, ancora, extra) => {
      const e = svgEl('text', Object.assign({ x, y, 'text-anchor': ancora || 'middle', 'font-size': 9, fill: 'var(--texto)' }, HALO, extra), svg);
      e.textContent = t;
      return e;
    };
    function seta(x1, y1, x2, y2, cor, classe) {
      const d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d;
      const bx = x2 - 7 * ux, by = y2 - 7 * uy;
      return svgEl('path', {
        class: classe, fill: cor, stroke: cor, 'stroke-width': 2, 'stroke-linejoin': 'round',
        d: 'M' + f1(x1) + ' ' + f1(y1) + ' L' + f1(bx) + ' ' + f1(by) + ' M' + f1(x2) + ' ' + f1(y2) + ' L' + f1(bx - 3.5 * uy) + ' ' + f1(by + 3.5 * ux) + ' L' + f1(bx + 3.5 * uy) + ' ' + f1(by - 3.5 * ux) + ' Z',
      }, svg);
    }

    // ---------- modo so-ver: só as condições ----------
    function desenharCondicoes() {
      svg.setAttribute('aria-label', 'Esquema de uma ' + CELULA_ORG[est.org] + ' que recebe glicose, ' + (est.o2 ? 'em meio com O₂.' : 'em meio sem O₂.'));
      svgEl('ellipse', { cx: 120, cy: 80, rx: 68, ry: 50, fill: 'var(--cor-1)', 'fill-opacity': 0.15, stroke: 'var(--cor-eixos)', 'stroke-width': 1.5 }, svg);
      texto(120, 84, CELULA_ORG[est.org], 'middle', { 'font-size': 10 });
      seta(4, 80, 48, 80, 'var(--texto)', 'resp-entrada-glicose');
      texto(26, 70, 'glicose', 'middle', { 'font-size': 10 });
      if (est.o2) {
        seta(236, 80, 192, 80, 'var(--texto)', 'resp-entrada-o2');
        texto(214, 70, 'O₂', 'middle', { 'font-size': 10 });
      } else texto(214, 84, 'sem O₂', 'middle', { 'font-size': 10 });
    }

    // ---------- modo completo ----------
    function etapasMostradas() {
      const processo = est.o2 ? 'aerobia' : PROCESSO_ORG[est.org];
      const proprias = B.etapasRespiracao(processo);
      if (est.o2) return proprias.map((e) => Object.assign({ estado: 'decorre' }, e));
      const lista = proprias.map((e) => Object.assign({ estado: B.semO2(e.etapa) === 'continua' ? 'decorre' : 'para' }, e));
      // etapas da respiração aeróbia que, sem O₂, ficam paradas (a razão está no texto)
      B.etapasRespiracao('aerobia').filter((e) => B.semO2(e.etapa) === 'para').forEach((e) => lista.push(Object.assign({ estado: 'para' }, e)));
      return lista;
    }

    function completo() {
      const processo = est.o2 ? 'aerobia' : PROCESSO_ORG[est.org];
      const etapas = etapasMostradas();
      const bal = B.balancoRespiracao(processo, 1);
      const g = Manual.dadosBiologia.respiracao.porGlicose;
      svg.setAttribute('aria-label', 'Esquema da respiração de uma glicose ' + (est.o2 ? 'com O₂' : 'sem O₂ numa ' + (est.org === 'levedura' ? 'levedura' : 'célula muscular'))
        + ': ' + etapas.map((e) => e.nome + (e.estado === 'para' ? ' (parada)' : '')).join(', ') + '; ' + bal.atp + ' ATP no total. Setas esquerda e direita: com ou sem O₂.' + (est.o2 ? '' : ' Setas cima e baixo: levedura ou célula muscular.'));
      const ALT = 36, PASSO = 42;
      const local = (e) => e.local + (e.local === 'matriz' || e.local === 'cristas' ? ' (mitocôndria)' : '');
      etapas.forEach((e, i) => {
        const y = 6 + i * PASSO, para = e.estado === 'para';
        svgEl('rect', Object.assign({
          class: 'resp-etapa', 'data-etapa': e.etapa, 'data-estado': e.estado, x: 4, y, width: 232, height: ALT, rx: 6,
          fill: para ? 'none' : 'var(--cor-1)', 'fill-opacity': 0.2, stroke: para ? 'var(--cor-eixos)' : 'var(--cor-1)', 'stroke-width': 1.5,
        }, para ? { 'stroke-dasharray': '5 3' } : {}), svg);
        texto(10, y + 15, e.nome, 'start', { 'font-size': 10.5, fill: para ? 'var(--texto-suave)' : 'var(--texto)' });
        texto(10, y + 29, local(e) + ' · ' + (para ? 'parada' : e.atp + ' ATP'), 'start', { 'font-size': 10, fill: 'var(--texto-suave)' });
      });
      // barra de ATP: 6 unidades de largura por ATP, de 12 até 228 (36 ATP), logo a seguir à última etapa
      const UN = 6, X0 = 12, YB = 6 + (etapas.length - 1) * PASSO + ALT + 10;
      svgEl('rect', { x: X0, y: YB, width: 36 * UN, height: 14, fill: 'none', stroke: 'var(--cor-eixos)', 'stroke-width': 1 }, svg);
      const partes = est.o2
        ? [['glicolise', g.glicolise.atp, 'var(--cor-2)'], ['krebs', g.krebs.atp, 'var(--cor-3)'], ['cadeia', g.cadeia.atp, 'var(--cor-1)']]
        : [['glicolise', g.glicolise.atp, 'var(--cor-2)']];
      let x = X0;
      partes.forEach(([k, n, cor]) => {
        svgEl('rect', { class: 'resp-barra-seg', 'data-etapa': k, 'data-atp': String(n), x, y: YB, width: n * UN, height: 14, fill: cor, 'fill-opacity': 0.8, stroke: 'none' }, svg);
        x += n * UN;
      });
      texto(120, YB + 28, est.o2 ? 'glicólise ' + g.glicolise.atp + ' + Krebs ' + g.krebs.atp + ' + cadeia ' + g.cadeia.atp + ' = ' + bal.atp + ' ATP' : 'glicólise ' + g.glicolise.atp + ' = ' + bal.atp + ' ATP', 'middle', { 'font-size': 9.5 });
      texto(120, YB + 41, 'ATP por glicose (escala: 36 ATP)', 'middle', { 'font-size': 9, fill: 'var(--texto-suave)' });
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + (YB + 48));
      return { processo, etapas, bal };
    }

    function textoCompleto(r) {
      const { processo, etapas, bal } = r;
      const dl = criar('dl', 'painel-valores');
      const linha = (rot, v) => { dl.appendChild(criar('dt', '', rot)); dl.appendChild(criar('dd', '', v)); };
      linha('Oxigénio', est.o2 ? 'com O₂' : 'sem O₂');
      if (!est.o2) linha('Organismo', NOME_ORG[est.org]);
      linha('Processo', { aerobia: 'respiração aeróbia', alcoolica: 'fermentação alcoólica', latica: 'fermentação lática' }[processo]);
      linha('ATP por glicose', String(bal.atp));
      linha('Produtos finais', { aerobia: bal.co2 + ' CO₂ + ' + bal.h2o + ' H₂O', alcoolica: bal.etanol + ' etanol + ' + bal.co2 + ' CO₂', latica: bal.acidoLatico + ' ácido lático' }[processo]);
      zonaTexto.appendChild(dl);
      const ol = criar('ol', 'resp-etapas');
      etapas.forEach((e) => {
        const t = e.estado === 'para'
          ? e.nome + ' (' + e.local + '): parada sem O₂.'
                      : e.nome + ' (' + e.local + '): entra ' + e.entradas.join(', ') + '; sai ' + e.saidas.join(', ') + '; ' + e.atp + ' ATP.';
        ol.appendChild(criar('li', 'resp-etapa-texto', t));
      });
      zonaTexto.appendChild(ol);
      if (est.o2) {
        resumo.textContent = 'Com O₂: respiração aeróbia, 4 etapas, 2 + 2 + 32 = ' + bal.atp + ' ATP por glicose, com ' + bal.co2 + ' CO₂ e ' + bal.h2o + ' H₂O como produtos finais.';
        zonaTexto.appendChild(criar('p', 'esq-legenda', 'A glicólise ocorre no hialoplasma e é comum à fermentação e à respiração. A mitocôndria é onde ocorre a maior parte da respiração aeróbia (as etapas depois da glicólise). O O₂ é o aceitador final da cadeia transportadora de eletrões.'));
      } else {
        resumo.textContent = 'Sem O₂ (' + NOME_ORG[est.org] + '): glicólise e ' + (est.org === 'levedura' ? 'fermentação alcoólica (etanol e CO₂)' : 'fermentação lática (ácido lático)')
          + ', ' + bal.atp + ' ATP por glicose; as etapas depois da glicólise estão paradas.';
        zonaTexto.appendChild(criar('p', 'esq-legenda', 'Porquê: sem O₂ a cadeia para, o NAD⁺ e o FAD não se regeneram e o ciclo de Krebs também para.'));
        zonaTexto.appendChild(criar('p', 'esq-legenda', 'A glicólise ocorre no hialoplasma e é comum à fermentação e à respiração. A redução do ácido pirúvico regenera o NAD⁺ de que a glicólise precisa para continuar. Só a glicólise produz ATP, por isso o rendimento é de apenas ' + bal.atp + ' ATP por glicose.'));
      }
      zonaTexto.appendChild(criar('p', 'esq-legenda', 'Modelo qualitativo por glicose: contagens de ATP do manual, não são medições.'));
      zonaTexto.appendChild(fonte('resp-fonte', Manual.dadosBiologia.fontes.respiracao));
    }

    function atualizar() {
      botoesO2.forEach((b, k) => b.setAttribute('aria-pressed', k === est.o2 ? 'true' : 'false'));
      botoesOrg.forEach((b, k) => b.setAttribute('aria-pressed', k === est.org ? 'true' : 'false'));
      if (zonaOrg) zonaOrg.style.display = est.o2 ? 'none' : '';
      svg.textContent = '';
      zonaTexto.textContent = '';
      if (soVer) {
        desenharCondicoes();
        resumo.textContent = 'Esquema de uma ' + CELULA_ORG[est.org] + ' que recebe glicose, ' + (est.o2 ? 'em meio com O₂.' : 'em meio sem O₂.');
      } else textoCompleto(completo());
    }

    if (!soVer) {
      ouvir(svg, 'keydown', (ev) => {
        if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') {
          ev.preventDefault();
          est.o2 = ev.key === 'ArrowLeft';
          atualizar();
        } else if (!est.o2 && (ev.key === 'ArrowUp' || ev.key === 'ArrowDown')) {
          ev.preventDefault();
          est.org = ev.key === 'ArrowUp' ? 'levedura' : 'musculo';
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
