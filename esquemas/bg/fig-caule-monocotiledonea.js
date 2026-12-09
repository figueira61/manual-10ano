globalThis.Manual = globalThis.Manual || {};
Manual.esquemas = Manual.esquemas || {};

// Figura explodida de um corte transversal de caule de monocotiledónea (esquema ilustrativo, sem escala): feixes
// condutores dispersos pelo caule, cada um com xilema e floema.
(function () {
  const T = 'var(--texto)';
  const CX = 150, CY = 110;
  const FEIXES = [[150, 110], [115, 75], [185, 75], [115, 145], [185, 145], [150, 50], [150, 170], [80, 110], [220, 110]];

  const epiderme = (g, cs) => {
    g.appendChild(cs('circle', { cx: CX, cy: CY, r: 102, fill: 'var(--cor-3)', 'fill-opacity': 0.14, stroke: 'var(--cor-2)', 'stroke-width': 5 }));
  };
  const feixe = (g, cs) => {
    for (const [x, y] of FEIXES) {
      g.appendChild(cs('circle', { cx: x, cy: y, r: 15, fill: 'none', stroke: 'var(--cor-4)', 'stroke-width': 2, 'stroke-dasharray': '4 3' }));
    }
  };
  const xilema = (g, cs) => {
    for (const [x, y] of FEIXES) {
      for (const dx of [-5.5, 5.5]) {
        g.appendChild(cs('circle', { cx: x + dx, cy: y + 5, r: 4.5, fill: 'var(--cor-1)', 'fill-opacity': 0.8, stroke: T, 'stroke-width': 1 }));
      }
    }
  };
  const floema = (g, cs) => {
    for (const [x, y] of FEIXES) {
      g.appendChild(cs('circle', { cx: x, cy: y - 5, r: 4.5, fill: 'var(--cor-5)', 'fill-opacity': 0.7, stroke: T, 'stroke-width': 1 }));
    }
  };

  Manual.esquemas.registar('fig-caule-monocotiledonea', {
    montar(el, opcoes) {
      const def = {
        titulo: 'Corte transversal de caule de monocotiledónea (esquema, sem escala)',
        largura: 300,
        altura: 220,
        partes: [
          { id: 'epiderme', rotulo: 'Epiderme', descricao: 'Camada mais externa do caule, de células vivas justapostas, que o reveste e protege.',
            explodir: { dx: 0, dy: -20 }, ancora: { x: 150, y: 16 }, desenhar: epiderme },
          { id: 'feixe', rotulo: 'Feixe condutor', descricao: 'Conjunto de xilema e de floema lado a lado; na monocotiledónea os feixes estão dispersos por todo o caule (feixes dispersos), sem formar um anel.',
            explodir: { dx: 24, dy: 0 }, ancora: { x: 236, y: 110 }, desenhar: feixe },
          { id: 'xilema', rotulo: 'Xilema', descricao: 'Tecido condutor que transporta a seiva xilémica (bruta); em cada feixe tem poucos vasos, mas largos.',
            explodir: { dx: -20, dy: 20 }, ancora: { x: 120.5, y: 150 }, desenhar: xilema },
          { id: 'floema', rotulo: 'Floema', descricao: 'Tecido condutor que transporta a seiva floémica (elaborada); em cada feixe fica junto ao xilema.',
            explodir: { dx: 18, dy: -16 }, ancora: { x: 185, y: 70 }, desenhar: floema },
        ],
      };
      return Manual.figura.criarEsquema(def).montar(el, opcoes);
    },
  });
})();
