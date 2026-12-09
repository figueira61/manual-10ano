globalThis.Manual = globalThis.Manual || {};
Manual.esquemas = Manual.esquemas || {};

// Figura explodida de uma mitocôndria em corte (esquema ilustrativo, sem escala): duas membranas, cristas, espaço
// intermembranar, matriz e, na matriz, DNA e ribossomas.
(function () {
  const T = 'var(--texto)';
  const CX = 150, CY = 110;
  const caminho = (pts, fechar) => pts.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join(' ') + (fechar ? ' Z' : '');
  // Ordenada da elipse interna (rx 123, ry 68) para um dado x; o sinal escolhe a metade de cima (-1) ou de baixo (+1).
  const yInterna = (x, sinal) => CY + sinal * 68 * Math.sqrt(1 - ((x - CX) / 123) ** 2);

  const externa = (g, cs) => {
    g.appendChild(cs('ellipse', { cx: CX, cy: CY, rx: 135, ry: 80, fill: 'none', stroke: T, 'stroke-width': 3 }));
  };
  const interna = (g, cs) => {
    g.appendChild(cs('ellipse', { cx: CX, cy: CY, rx: 123, ry: 68, fill: 'none', stroke: 'var(--cor-4)', 'stroke-width': 3 }));
  };
  const cristas = (g, cs) => {
    // cada crista é uma dobra da membrana interna: começa e acaba na elipse da membrana interna
    for (const [x, sinal] of [[70, -1], [150, -1], [230, -1], [110, 1], [190, 1]]) {
      const ya = yInterna(x - 7, sinal); const yb = yInterna(x + 7, sinal);
      const fundo = (ya + yb) / 2 - sinal * 34;
      g.appendChild(cs('path', { d: caminho([[x - 7, ya], [x - 7, fundo], [x + 7, fundo], [x + 7, yb]]), fill: 'none', stroke: 'var(--cor-4)', 'stroke-width': 3, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }));
    }
  };
  const espaco = (g, cs) => {
    g.appendChild(cs('ellipse', { cx: CX, cy: CY, rx: 129, ry: 74, fill: 'none', stroke: 'var(--cor-2)', 'stroke-opacity': 0.55, 'stroke-width': 7 }));
  };
  const matriz = (g, cs) => {
    g.appendChild(cs('ellipse', { cx: CX, cy: CY, rx: 120, ry: 65, fill: 'var(--cor-3)', 'fill-opacity': 0.14, stroke: 'none' }));
  };
  const dnaRibossomas = (g, cs) => {
    const pts = [[96, 96], [108, 90], [118, 98], [114, 112], [102, 116], [92, 108]];
    g.appendChild(cs('path', { d: caminho(pts, true), fill: 'none', stroke: 'var(--cor-1)', 'stroke-width': 2, 'stroke-linejoin': 'round' }));
    for (const [cx, cy] of [[172, 104], [196, 96], [128, 126], [210, 118]]) {
      g.appendChild(cs('circle', { cx, cy, r: 3, fill: T, stroke: 'none' }));
    }
  };

  Manual.esquemas.registar('fig-mitocondria', {
    montar(el, opcoes) {
      const def = {
        titulo: 'Mitocôndria em corte (esquema, sem escala)',
        largura: 300,
        altura: 220,
        partes: [
          { id: 'externa', rotulo: 'Membrana externa', descricao: 'Membrana lisa que envolve a mitocôndria, o organelo onde ocorre a maior parte da respiração aeróbia (as etapas depois da glicólise). Separa-a do hialoplasma, onde ocorre a glicólise.',
            explodir: { dx: -18, dy: 0 }, ancora: { x: 60, y: 50 }, desenhar: externa },
          { id: 'interna', rotulo: 'Membrana interna', descricao: 'Membrana mais seletiva, com dobras para o interior (as cristas), que limita a matriz.',
            explodir: { dx: 0, dy: -18 }, ancora: { x: 60, y: 156 }, desenhar: interna },
          { id: 'cristas', rotulo: 'Cristas', descricao: 'Dobras da membrana interna, com a cadeia transportadora de eletrões e a ATP sintase: aí o O₂ é o aceitador final e forma-se a maior parte do ATP.',
            explodir: { dx: 0, dy: 18 }, ancora: { x: 150, y: 74 }, desenhar: cristas },
          { id: 'espaco', rotulo: 'Espaço intermembranar', descricao: 'Espaço estreito entre as duas membranas, onde se acumulam os protões (H⁺) bombeados pela cadeia transportadora.',
            explodir: { dx: 18, dy: -14 }, ancora: { x: 240, y: 57 }, desenhar: espaco },
          { id: 'matriz', rotulo: 'Matriz', descricao: 'Meio interior à membrana interna, onde ocorre o ciclo de Krebs, que liberta CO₂ e forma NADH e FADH₂ (e 2 ATP por glicose).',
            explodir: { dx: 18, dy: 14 }, ancora: { x: 150, y: 138 }, desenhar: matriz },
          { id: 'dna', rotulo: 'DNA e ribossomas', descricao: 'DNA circular e ribossomas próprios, semelhantes aos das procariotas, que sintetizam algumas das proteínas da mitocôndria.',
            explodir: { dx: -10, dy: 6 }, ancora: { x: 105, y: 104 }, desenhar: dnaRibossomas },
        ],
      };
      return Manual.figura.criarEsquema(def).montar(el, opcoes);
    },
  });
})();
