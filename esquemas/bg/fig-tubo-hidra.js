globalThis.Manual = globalThis.Manual || {};
Manual.esquemas = Manual.esquemas || {};

// Figura explodida do sistema digestivo da hidra (esquema ilustrativo, sem escala): um saco com uma só abertura, a boca,
// rodeada de tentáculos, e uma cavidade gastrovascular. O corpo é fundo (não é uma peça).
(function () {
  const caminho = (pts, fechar) => pts.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join(' ') + (fechar ? ' Z' : '');
  const T = 'var(--texto)';
  const TRACO = { fill: 'none', 'stroke-linejoin': 'round', 'stroke-linecap': 'round' };

  const fundo = (g, cs) => {
    g.appendChild(cs('path', { d: caminho([[120, 52], [180, 52], [188, 168], [112, 168]], true), fill: 'var(--cor-3)', 'fill-opacity': 0.18, stroke: T, 'stroke-width': 1.5, 'stroke-linejoin': 'round' }));
    g.appendChild(cs('rect', { x: 96, y: 168, width: 108, height: 10, rx: 4, fill: 'var(--cor-3)', 'fill-opacity': 0.3, stroke: T, 'stroke-width': 1.5 }));
  };
  const boca = (g, cs) => {
    g.appendChild(cs('ellipse', { cx: 150, cy: 46, rx: 14, ry: 8, fill: 'var(--cor-6)', 'fill-opacity': 0.7, stroke: T, 'stroke-width': 1.5 }));
  };
  const tentaculos = (g, cs) => {
    const bracos = [
      [124, [[-14, -4], [-28, -22], [-34, -8], [-46, -26]]],
      [130, [[-8, -10], [-16, -32], [-20, -18], [-26, -40]]],
      [170, [[8, -10], [16, -32], [20, -18], [26, -40]]],
      [176, [[14, -4], [28, -22], [34, -8], [46, -26]]],
    ];
    for (const [x0, pts] of bracos) {
      const y0 = 52;
      g.appendChild(cs('path', Object.assign({}, TRACO, { d: caminho([[x0, y0]].concat(pts.map((p) => [x0 + p[0], y0 + p[1]]))), stroke: 'var(--cor-1)', 'stroke-width': 2.5 })));
    }
    for (const [x, y] of [[78, 26], [104, 12], [196, 12], [222, 26]]) g.appendChild(cs('circle', { cx: x, cy: y, r: 2.5, fill: 'var(--cor-1)', stroke: 'none' }));
  };
  const cavidade = (g, cs) => {
    g.appendChild(cs('path', { d: caminho([[132, 56], [168, 56], [172, 160], [128, 160]], true), fill: 'var(--cor-4)', 'fill-opacity': 0.35, stroke: T, 'stroke-width': 1.5, 'stroke-linejoin': 'round' }));
  };

  Manual.esquemas.registar('fig-tubo-hidra', {
    montar(el, opcoes) {
      const def = {
        titulo: 'Sistema digestivo da hidra (esquema, sem escala)',
        largura: 300,
        altura: 200,
        fundo,
        partes: [
          { id: 'boca', rotulo: 'Boca', descricao: 'Única abertura da cavidade gastrovascular: por ela entra o alimento e saem os resíduos não digeridos.',
            explodir: { dx: 0, dy: -14 }, ancora: { x: 150, y: 46 }, desenhar: boca },
          { id: 'tentaculos', rotulo: 'Tentáculos', descricao: 'Prolongamentos com células urticantes, que capturam as presas e as levam à boca.',
            explodir: { dx: 0, dy: -24 }, ancora: { x: 78, y: 26 }, desenhar: tentaculos },
          { id: 'cavidade', rotulo: 'Cavidade gastrovascular', descricao: 'Cavidade onde começa a digestão extracelular e que distribui os nutrientes pelo corpo; os fragmentos são depois digeridos dentro das células (digestão intracelular).',
            explodir: { dx: 14, dy: 12 }, ancora: { x: 150, y: 110 }, desenhar: cavidade },
        ],
      };
      return Manual.figura.criarEsquema(def).montar(el, opcoes);
    },
  });
})();
