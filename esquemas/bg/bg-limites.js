globalThis.Manual = globalThis.Manual || {};
Manual.esquemas = Manual.esquemas || {};

// Esquema bg-limites: os limites entre placas litosféricas. A aluna escolhe o tipo de limite (divergente, convergente
// oceânica–continental, oceânica–oceânica, continental–continental ou transformante) e vê um corte esquemático com o
// movimento das placas (setas) e as estruturas que se formam; o limite transformante vê-se de cima (mapa), porque o
// movimento é horizontal, ao longo da falha. Tudo o que o desenho mostra está também em texto (painel de valores).
// Sem escala e sem animação: respeita prefers-reduced-motion.
// Opções: { tipo: 'divergente' | 'oceanica-continental' | 'oceanica-oceanica' | 'continental-continental' | 'transformante' }.
Manual.esquemas.registar('bg-limites', {
  montar(el, opcoes) {
    opcoes = opcoes || {};
    const NS = 'http://www.w3.org/2000/svg';

    // Fonte de verdade do texto de cada limite (o desenho segue-a).
    const LIMITES = [
      {
        id: 'divergente', botao: 'Divergente', nome: 'Limite divergente',
        movimento: 'as placas afastam-se uma da outra (limite construtivo)',
        estruturas: 'dorsal oceânica com vale de rifte; nova litosfera oceânica, formada pelo magma que ascende da astenosfera; vulcanismo basáltico fissural',
        litosfera: 'cria-se litosfera oceânica: o fundo oceânico é mais jovem junto à dorsal',
        sismos: 'sismos pouco profundos; vulcanismo basáltico (lavas fluidas)',
        exemplo: 'dorsal médio-atlântica (Açores, Islândia); o rifte da África Oriental é um limite divergente no início, em continente',
      },
      {
        id: 'oceanica-continental', botao: 'Oceânica–continental', nome: 'Limite convergente oceânica–continental',
        movimento: 'as placas aproximam-se (limite destrutivo): a placa oceânica, mais densa, mergulha sob a continental',
        estruturas: 'fossa oceânica; subducção da placa oceânica (plano de Benioff); arco vulcânico continental, uma cordilheira com vulcões',
        litosfera: 'destrói-se litosfera oceânica, que regressa ao manto',
        sismos: 'sismos cada vez mais profundos ao longo do plano de Benioff; vulcanismo explosivo (lavas viscosas)',
        exemplo: 'Andes (placa de Nazca sob a placa Sul-Americana)',
      },
      {
        id: 'oceanica-oceanica', botao: 'Oceânica–oceânica', nome: 'Limite convergente oceânica–oceânica',
        movimento: 'as placas aproximam-se (limite destrutivo): a placa oceânica mais antiga e mais densa mergulha sob a outra',
        estruturas: 'fossa oceânica; subducção (plano de Benioff); arco insular vulcânico, uma fila de ilhas vulcânicas',
        litosfera: 'destrói-se litosfera oceânica, que regressa ao manto',
        sismos: 'sismos cada vez mais profundos ao longo do plano de Benioff; vulcanismo nas ilhas',
        exemplo: 'fossa e ilhas Marianas; Japão',
      },
      {
        id: 'continental-continental', botao: 'Continental–continental', nome: 'Limite convergente continental–continental',
        movimento: 'as placas aproximam-se e chocam: nenhuma mergulha muito, porque a litosfera continental é pouco densa',
        estruturas: 'colisão continental; cadeia montanhosa com dobras e falhas; crosta continental espessada (raiz da montanha)',
        litosfera: 'a litosfera continental não se destrói: dobra, parte e fica mais espessa',
        sismos: 'muitos sismos; quase sem vulcanismo',
        exemplo: 'Himalaias (placa Indiana contra a placa Euroasiática); Alpes',
      },
      {
        id: 'transformante', botao: 'Transformante', nome: 'Limite transformante',
        movimento: 'as placas deslizam lado a lado, em sentidos opostos (limite conservativo)',
        estruturas: 'falha transformante, que liga dois segmentos de dorsal desalinhados; zonas de fratura, o prolongamento inativo da falha',
        litosfera: 'não se cria nem se destrói litosfera',
        sismos: 'sismos pouco profundos; sem vulcanismo',
        exemplo: 'falha de Santo André (Califórnia); falha Glória, entre os Açores e o estreito de Gibraltar',
      },
    ];
    const ids = LIMITES.map((l) => l.id);
    const est = { i: Math.max(0, ids.indexOf(opcoes.tipo)) };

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
    const raiz = criar('div', 'esq-limites');
    el.appendChild(raiz);
    const zTipo = criar('div', 'esq-controlos');
    zTipo.setAttribute('role', 'group');
    zTipo.setAttribute('aria-label', 'Tipo de limite entre placas');
    raiz.appendChild(zTipo);
    const botoes = LIMITES.map((l, i) => {
      const b = criar('button', 'btn', l.botao);
      b.type = 'button';
      ouvir(b, 'click', () => { est.i = i; atualizar(); });
      zTipo.appendChild(b);
      return b;
    });

    const L = 320, ALT = 200;
    const svg = svgEl('svg', { viewBox: '0 0 ' + L + ' ' + ALT, width: '100%', role: 'application', tabindex: '0', class: 'limites-svg' }, raiz);
    svg.style.maxWidth = '520px';
    svg.style.height = 'auto';
    svg.style.display = 'block';
    svg.style.margin = '8px auto';
    const resumo = criar('p', 'esq-resumo');
    resumo.setAttribute('aria-live', 'polite');
    raiz.appendChild(resumo);
    const zonaTexto = criar('div');
    raiz.appendChild(zonaTexto);

    const caminho = (pts, fechado) => pts.map((p, k) => (k ? 'L' : 'M') + p[0] + ' ' + p[1]).join(' ') + (fechado ? ' Z' : '');
    const forma = (pts, cor, opac, classe) => svgEl('path', { class: classe || '', d: caminho(pts, true), fill: cor, 'fill-opacity': opac, stroke: 'var(--texto)', 'stroke-width': 1, 'stroke-linejoin': 'round' }, svg);
    const texto = (x, y, t, ancora, tam, extra) => {
      const e = svgEl('text', Object.assign({ x, y, 'text-anchor': ancora || 'middle', 'font-size': tam || 8, fill: 'var(--texto)' }, extra), svg);
      e.textContent = t;
      return e;
    };
    // seta horizontal de x1 para x2 (movimento de uma placa)
    function seta(x1, x2, y, classe) {
      const s = x2 > x1 ? 1 : -1;
      svgEl('path', { class: 'seta-placa ' + (classe || ''), d: 'M' + x1 + ' ' + y + ' L' + x2 + ' ' + y + ' M' + (x2 - 6 * s) + ' ' + (y - 4) + ' L' + x2 + ' ' + y + ' L' + (x2 - 6 * s) + ' ' + (y + 4),
        fill: 'none', stroke: 'var(--cor-6)', 'stroke-width': 2.2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, svg);
    }
    const chamada = (x1, y1, x2, y2) => svgEl('line', { x1, y1, x2, y2, stroke: 'var(--texto-suave)', 'stroke-width': 0.8 }, svg);
    const MAR = 60;
    // mar por cima do fundo (o fundo é o perfil da superfície sólida, da esquerda para a direita)
    function mar(fundo) {
      if (!fundo.some((p) => p[1] > MAR)) return;
      const pts = [[fundo[0][0], MAR]].concat(fundo.map(([x, y]) => [x, Math.max(y, MAR)]), [[fundo[fundo.length - 1][0], MAR]]);
      svgEl('path', { class: 'mar', d: caminho(pts, true), fill: 'var(--cor-1)', 'fill-opacity': 0.18, stroke: 'none' }, svg);
      svgEl('line', { x1: 10, y1: MAR, x2: 310, y2: MAR, stroke: 'var(--cor-1)', 'stroke-width': 1, 'stroke-dasharray': '4 3' }, svg);
    }
    const astenosfera = (y) => {
      svgEl('rect', { class: 'astenosfera', x: 10, y, width: 300, height: 190 - y, fill: 'var(--cor-5)', 'fill-opacity': 0.14, stroke: 'none' }, svg);
      texto(300, 186, 'astenosfera', 'end', 8);
    };
    // sismos: pequenos asteriscos
    const sismo = (x, y) => svgEl('path', { class: 'sismo', d: 'M' + (x - 3) + ' ' + y + ' L' + (x + 3) + ' ' + y + ' M' + x + ' ' + (y - 3) + ' L' + x + ' ' + (y + 3),
      fill: 'none', stroke: 'var(--cor-3)', 'stroke-width': 1.4 }, svg);

    const DESENHOS = {
      divergente() {
        astenosfera(100);
        const fundo = [[10, 100], [140, 80], [152, 76], [156, 90], [164, 90], [168, 76], [180, 80], [310, 100]];
        mar(fundo);
        forma([[10, 100], [140, 80], [152, 76], [156, 90], [160, 90], [160, 104], [10, 150]], 'var(--cor-4)', 0.4, 'placa');
        forma([[160, 90], [164, 90], [168, 76], [180, 80], [310, 100], [310, 150], [160, 104]], 'var(--cor-4)', 0.4, 'placa');
        // magma que ascende no eixo da dorsal
        forma([[154, 190], [166, 190], [163, 104], [160, 92], [157, 104]], 'var(--cor-5)', 0.75, 'magma');
        seta(130, 90, 125); seta(190, 230, 125);
        texto(160, 46, 'dorsal com vale de rifte', 'middle', 8); chamada(160, 49, 160, 86);
        texto(70, 140, 'litosfera oceânica', 'middle', 8);
        texto(250, 140, 'litosfera oceânica', 'middle', 8);
        texto(170, 116, 'nova litosfera', 'start', 7);
        texto(150, 170, 'magma', 'end', 8);
        sismo(150, 96); sismo(170, 96);
      },
      'oceanica-continental'() {
        astenosfera(136);
        const fundo = [[10, 100], [130, 104], [150, 118], [182, 62], [200, 52], [220, 30], [230, 30], [244, 50], [310, 54]];
        mar(fundo);
        forma([[10, 100], [130, 104], [150, 118], [250, 190], [238, 198], [115, 136], [10, 136]], 'var(--cor-4)', 0.4, 'placa-oceanica');
        forma([[150, 118], [182, 62], [200, 52], [220, 30], [230, 30], [244, 50], [310, 54], [310, 150], [196, 151]], 'var(--cor-2)', 0.35, 'placa-continental');
        svgEl('path', { class: 'magma', d: 'M215 166 L222 120 L225 34', fill: 'none', stroke: 'var(--cor-5)', 'stroke-width': 3, 'stroke-dasharray': '5 3' }, svg);
        seta(40, 80, 118); seta(290, 255, 110);
        texto(225, 20, 'arco vulcânico continental', 'middle', 8);
        texto(118, 76, 'fossa', 'middle', 8); chamada(126, 79, 148, 114);
        texto(110, 160, 'subducção', 'end', 8); chamada(112, 157, 170, 140);
        texto(60, 130, 'placa oceânica', 'middle', 7);
        texto(268, 100, 'placa continental', 'middle', 7);
        [[170, 136], [190, 151], [210, 166], [230, 180]].forEach(([x, y]) => sismo(x, y));
      },
      'oceanica-oceanica'() {
        astenosfera(136);
        const fundo = [[10, 100], [130, 104], [150, 118], [170, 102], [205, 100], [214, 56], [226, 38], [238, 56], [248, 100], [310, 100]];
        mar(fundo);
        forma([[10, 100], [130, 104], [150, 118], [250, 190], [238, 198], [115, 136], [10, 136]], 'var(--cor-4)', 0.4, 'placa-oceanica');
        forma([[150, 118], [170, 102], [205, 100], [214, 56], [226, 38], [238, 56], [248, 100], [310, 100], [310, 140], [181, 140]], 'var(--cor-4)', 0.25, 'placa-oceanica');
        svgEl('path', { class: 'magma', d: 'M218 172 L224 120 L226 42', fill: 'none', stroke: 'var(--cor-5)', 'stroke-width': 3, 'stroke-dasharray': '5 3' }, svg);
        seta(40, 80, 118); seta(300, 265, 120);
        texto(226, 28, 'arco insular vulcânico', 'middle', 8);
        texto(118, 76, 'fossa', 'middle', 8); chamada(126, 79, 148, 114);
        texto(110, 160, 'subducção', 'end', 8); chamada(112, 157, 170, 140);
        texto(60, 130, 'placa oceânica', 'middle', 7);
        texto(280, 132, 'placa oceânica', 'middle', 7);
        [[170, 136], [190, 151], [210, 166], [230, 180]].forEach(([x, y]) => sismo(x, y));
      },
      'continental-continental'() {
        astenosfera(140);
        forma([[10, 58], [100, 55], [130, 40], [150, 18], [160, 15], [168, 60], [150, 185], [110, 160], [10, 140]], 'var(--cor-2)', 0.35, 'placa-continental');
        forma([[160, 15], [165, 14], [180, 22], [200, 42], [230, 55], [310, 58], [310, 140], [210, 160], [150, 185], [168, 60]], 'var(--cor-2)', 0.2, 'placa-continental');
        svgEl('path', { class: 'sutura', d: 'M160 15 L168 60 L150 185', fill: 'none', stroke: 'var(--texto)', 'stroke-width': 1.6, 'stroke-dasharray': '4 2' }, svg);
        seta(40, 80, 100); seta(280, 240, 100);
        texto(160, 9, 'cadeia montanhosa (colisão)', 'middle', 8);
        texto(160, 132, 'crosta espessada', 'middle', 8);
        texto(60, 125, 'placa continental', 'middle', 7);
        texto(262, 125, 'placa continental', 'middle', 7);
        [[140, 60], [176, 80], [150, 100], [185, 50]].forEach(([x, y]) => sismo(x, y));
      },
      transformante() {
        svgEl('rect', { class: 'fundo-oceanico', x: 10, y: 20, width: 300, height: 165, fill: 'var(--cor-1)', 'fill-opacity': 0.14, stroke: 'none' }, svg);
        texto(14, 14, 'vista de cima (mapa)', 'start', 8);
        // dois segmentos de dorsal desalinhados
        for (const [x, y1, y2] of [[110, 24, 100], [210, 100, 181]]) {
          svgEl('line', { class: 'dorsal', x1: x - 3, y1, x2: x - 3, y2, stroke: 'var(--cor-5)', 'stroke-width': 2 }, svg);
          svgEl('line', { class: 'dorsal', x1: x + 3, y1, x2: x + 3, y2, stroke: 'var(--cor-5)', 'stroke-width': 2 }, svg);
        }
        texto(116, 36, 'dorsal', 'start', 8);
        texto(204, 176, 'dorsal', 'end', 8);
        svgEl('line', { class: 'falha-transformante', x1: 110, y1: 100, x2: 210, y2: 100, stroke: 'var(--texto)', 'stroke-width': 2.2 }, svg);
        svgEl('line', { class: 'zona-fratura', x1: 12, y1: 100, x2: 110, y2: 100, stroke: 'var(--texto-suave)', 'stroke-width': 1.2, 'stroke-dasharray': '4 3' }, svg);
        svgEl('line', { class: 'zona-fratura', x1: 210, y1: 100, x2: 308, y2: 100, stroke: 'var(--texto-suave)', 'stroke-width': 1.2, 'stroke-dasharray': '4 3' }, svg);
        texto(160, 94, 'falha transformante', 'middle', 8);
        texto(60, 112, 'zona de fratura', 'middle', 7);
        texto(260, 94, 'zona de fratura', 'middle', 7);
        // afastamento em cada dorsal e deslizamento em sentidos opostos ao longo da falha
        seta(100, 70, 60); seta(120, 150, 60);
        seta(200, 170, 140); seta(220, 250, 140);
        seta(140, 180, 84, 'deslizamento'); seta(180, 140, 116, 'deslizamento');
        [[130, 100], [160, 104], [190, 100]].forEach(([x, y]) => sismo(x, y));
      },
    };

    function atualizar() {
      const l = LIMITES[est.i];
      botoes.forEach((b, i) => b.setAttribute('aria-pressed', i === est.i ? 'true' : 'false'));
      svg.textContent = '';
      DESENHOS[l.id]();
      svg.setAttribute('aria-label', (l.id === 'transformante' ? 'Vista de cima de um ' : 'Corte de um ') + l.nome.toLowerCase() + ': '
        + l.movimento + '. Estruturas: ' + l.estruturas + '. Setas: mudar o tipo de limite.');
      resumo.textContent = l.nome + ': ' + l.movimento + '.';
      zonaTexto.textContent = '';
      const dl = criar('dl', 'painel-valores');
      const linha = (r, v) => { dl.appendChild(criar('dt', '', r)); dl.appendChild(criar('dd', '', v)); };
      linha('Movimento das placas', l.movimento);
      linha('Estruturas', l.estruturas);
      linha('Litosfera', l.litosfera);
      linha('Sismos e vulcanismo', l.sismos);
      linha('Exemplo', l.exemplo);
      zonaTexto.appendChild(dl);
      zonaTexto.appendChild(criar('p', 'esq-legenda', 'Desenho sem escala. Setas largas: movimento das placas; cruzes: focos sísmicos.'));
    }

    ouvir(svg, 'keydown', (ev) => {
      const d = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[ev.key];
      if (!d) return;
      ev.preventDefault();
      est.i = (est.i + d + LIMITES.length) % LIMITES.length;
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
