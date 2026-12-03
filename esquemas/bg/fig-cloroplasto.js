globalThis.Manual = globalThis.Manual || {};
Manual.esquemas = Manual.esquemas || {};

// Figura explodida de um cloroplasto em corte (esquema ilustrativo, sem escala). Cinco grana (pilhas de tilacoides)
// ligados por lamelas, no estroma; o tilacoide é onde ocorre a fase fotoquímica e o estroma a fase química.
(function () {
  const caminho = (pts, fechar) => pts.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join(' ') + (fechar ? ' Z' : '');
  const T = 'var(--texto)';
  const TRACO = { fill: 'none', 'stroke-linejoin': 'round', 'stroke-linecap': 'round' };
  // Centros dos grana: cada pilha tem 4 discos (tilacoides) de 40 × 6, com 2 de intervalo.
  const GRANA = [[80, 95], [150, 70], [215, 105], [120, 145], [190, 150]];
  const DISCOS = [-12, -4, 4, 12]; // posições dos discos em relação ao centro (y)

  const externa = (g, cs) => {
    g.appendChild(cs('ellipse', { cx: 150, cy: 110, rx: 140, ry: 90, fill: 'none', stroke: T, 'stroke-width': 3 }));
  };
  const interna = (g, cs) => {
    g.appendChild(cs('ellipse', { cx: 150, cy: 110, rx: 132, ry: 82, fill: 'none', stroke: T, 'stroke-width': 1.5 }));
  };
  const estroma = (g, cs) => {
    g.appendChild(cs('ellipse', { cx: 150, cy: 110, rx: 130, ry: 80, fill: 'var(--cor-3)', 'fill-opacity': 0.16, stroke: 'none' }));
  };
  const tilacoide = (g, cs) => {
    for (const [cx, cy] of GRANA) {
      for (const dy of DISCOS) {
        g.appendChild(cs('rect', { x: cx - 20, y: cy + dy - 3, width: 40, height: 6, rx: 3, fill: 'var(--cor-3)', 'fill-opacity': 0.85, stroke: T, 'stroke-width': 0.8 }));
      }
    }
  };
  const granum = (g, cs) => {
    for (const [cx, cy] of GRANA) {
      g.appendChild(cs('rect', { x: cx - 24, y: cy - 20, width: 48, height: 40, rx: 8, fill: 'none', stroke: 'var(--cor-3)', 'stroke-width': 1.5, 'stroke-dasharray': '4 3' }));
    }
  };
  const lamela = (g, cs) => {
    // ligações entre os grana (de borda a borda, sem atravessar as pilhas)
    for (const seg of [[[100, 95], [130, 70]], [[170, 70], [195, 105]], [[100, 95], [100, 145]], [[140, 145], [170, 150]], [[195, 105], [210, 150]], [[124, 130], [146, 85]]]) {
      g.appendChild(cs('path', Object.assign({}, TRACO, { d: caminho(seg), stroke: 'var(--cor-3)', 'stroke-width': 2.5 })));
    }
  };
  const dna = (g, cs) => {
    const pts = [[52, 144], [62, 140], [70, 148], [66, 158], [54, 160], [46, 152]];
    g.appendChild(cs('path', { d: caminho(pts, true), fill: 'none', stroke: 'var(--cor-4)', 'stroke-width': 2, 'stroke-linejoin': 'round' }));
  };
  const ribossomas = (g, cs) => {
    for (const [cx, cy] of [[48, 110], [100, 60], [170, 112], [250, 120], [262, 100], [165, 125], [90, 125], [165, 175]]) {
      g.appendChild(cs('circle', { cx, cy, r: 2.5, fill: T, stroke: 'none' }));
    }
  };
  const amido = (g, cs) => {
    for (const [cx, cy, rx, ry] of [[236, 150, 10, 7], [225, 75, 9, 6]]) {
      g.appendChild(cs('ellipse', { cx, cy, rx, ry, fill: 'var(--cor-5)', 'fill-opacity': 0.55, stroke: T, 'stroke-width': 1.2 }));
    }
  };

  Manual.esquemas.registar('fig-cloroplasto', {
    montar(el, opcoes) {
      const def = {
        titulo: 'Cloroplasto em corte (esquema, sem escala)',
        largura: 300,
        altura: 220,
        partes: [
          { id: 'externa', rotulo: 'Membrana externa', descricao: 'Membrana exterior que limita o cloroplasto e o separa do citoplasma; é permeável a moléculas pequenas.',
            explodir: { dx: 0, dy: -16 }, ancora: { x: 150, y: 20 }, desenhar: externa },
          { id: 'interna', rotulo: 'Membrana interna', descricao: 'Membrana mais seletiva, por dentro da externa, que delimita o estroma e controla as substâncias que o atravessam.',
            explodir: { dx: 0, dy: 16 }, ancora: { x: 150, y: 192 }, desenhar: interna },
          { id: 'estroma', rotulo: 'Estroma', descricao: 'Fluido que envolve os tilacoides, onde ocorre a fase química da fotossíntese (fixação do CO₂ e síntese de glícidos).',
            explodir: { dx: 0, dy: 0 }, ancora: { x: 160, y: 112 }, desenhar: estroma },
          { id: 'tilacoide', rotulo: 'Tilacoide', descricao: 'Saco achatado cuja membrana tem clorofilas e transportadores de eletrões: é onde ocorre a fase fotoquímica da fotossíntese.',
            explodir: { dx: 0, dy: -12 }, ancora: { x: 150, y: 70 }, desenhar: tilacoide },
          { id: 'granum', rotulo: 'Granum', descricao: 'Pilha de tilacoides, que aumenta a superfície disponível para absorver a luz.',
            explodir: { dx: 14, dy: -14 }, ancora: { x: 215, y: 86 }, desenhar: granum },
          { id: 'lamela', rotulo: 'Lamela', descricao: 'Tilacoide alongado que atravessa o estroma e liga os grana entre si.',
            explodir: { dx: -10, dy: 14 }, ancora: { x: 100, y: 120 }, desenhar: lamela },
          { id: 'dna', rotulo: 'DNA', descricao: 'Molécula circular, própria do cloroplasto, com genes de algumas das suas proteínas.',
            explodir: { dx: -20, dy: 8 }, ancora: { x: 58, y: 150 }, desenhar: dna },
          { id: 'ribossomas', rotulo: 'Ribossomas', descricao: 'Pequenos ribossomas, semelhantes aos das procariotas, que sintetizam algumas das proteínas do cloroplasto.',
            explodir: { dx: 18, dy: 12 }, ancora: { x: 250, y: 120 }, desenhar: ribossomas },
          { id: 'amido', rotulo: 'Grão de amido', descricao: 'Reserva de glícidos (amido) formada no estroma a partir da glicose produzida na fotossíntese.',
            explodir: { dx: 22, dy: 20 }, ancora: { x: 236, y: 150 }, desenhar: amido },
        ],
      };
      return Manual.figura.criarEsquema(def).montar(el, opcoes);
    },
  });
})();
