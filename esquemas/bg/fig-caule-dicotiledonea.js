globalThis.Manual = globalThis.Manual || {};
Manual.esquemas = Manual.esquemas || {};

// Figura explodida de um corte transversal de caule de dicotiledónea (esquema ilustrativo, sem escala): oito feixes
// condutores em anel; em cada feixe o xilema fica do lado do centro e o floema do lado da epiderme.
(function () {
  const T = 'var(--texto)';
  const CX = 150, CY = 110, R = 56;
  const ANGULOS = [0, 45, 90, 135, 180, 225, 270, 315];
  const pol = (r, graus) => [CX + r * Math.cos(graus * Math.PI / 180), CY + r * Math.sin(graus * Math.PI / 180)];

  const epiderme = (g, cs) => {
    g.appendChild(cs('circle', { cx: CX, cy: CY, r: 102, fill: 'none', stroke: 'var(--cor-2)', 'stroke-width': 5 }));
  };
  const cortex = (g, cs) => {
    g.appendChild(cs('circle', { cx: CX, cy: CY, r: 94, fill: 'var(--cor-3)', 'fill-opacity': 0.18, stroke: 'none' }));
    for (let a = 0; a < 360; a += 20) {
      const [cx, cy] = pol(82, a);
      g.appendChild(cs('circle', { cx, cy, r: 5, fill: 'none', stroke: T, 'stroke-width': 0.8 }));
    }
  };
  const feixe = (g, cs) => {
    for (const a of ANGULOS) {
      const [cx, cy] = pol(R, a);
      g.appendChild(cs('circle', { cx, cy, r: 17, fill: 'none', stroke: 'var(--cor-4)', 'stroke-width': 2, 'stroke-dasharray': '4 3' }));
    }
  };
  const xilema = (g, cs) => {
    for (const a of ANGULOS) {
      const [cx, cy] = pol(R - 7, a);
      g.appendChild(cs('circle', { cx, cy, r: 6, fill: 'var(--cor-1)', 'fill-opacity': 0.8, stroke: T, 'stroke-width': 1 }));
    }
  };
  const floema = (g, cs) => {
    for (const a of ANGULOS) {
      const [cx, cy] = pol(R + 8, a);
      g.appendChild(cs('circle', { cx, cy, r: 5, fill: 'var(--cor-5)', 'fill-opacity': 0.7, stroke: T, 'stroke-width': 1 }));
    }
  };

  Manual.esquemas.registar('fig-caule-dicotiledonea', {
    montar(el, opcoes) {
      const def = {
        titulo: 'Corte transversal de caule de dicotiledónea (esquema, sem escala)',
        largura: 300,
        altura: 220,
        partes: [
          { id: 'epiderme', rotulo: 'Epiderme', descricao: 'Camada mais externa do caule, de células vivas justapostas, que o reveste e protege.',
            explodir: { dx: 0, dy: -20 }, ancora: { x: 150, y: 16 }, desenhar: epiderme },
          { id: 'cortex', rotulo: 'Córtex', descricao: 'Tecido de parênquima entre a epiderme e os feixes condutores; sustenta o caule e guarda reservas.',
            explodir: { dx: -22, dy: 0 }, ancora: { x: 62, y: 110 }, desenhar: cortex },
          { id: 'feixe', rotulo: 'Feixe condutor', descricao: 'Conjunto de xilema e de floema lado a lado; na dicotiledónea os feixes estão dispostos em anel, à volta do centro do caule (feixes em anel).',
            explodir: { dx: 18, dy: -14 }, ancora: { x: 190, y: 70 }, desenhar: feixe },
          { id: 'xilema', rotulo: 'Xilema', descricao: 'Tecido condutor que transporta a seiva xilémica (bruta); em cada feixe fica do lado de dentro, voltado para o centro do caule.',
            explodir: { dx: 0, dy: 20 }, ancora: { x: 185, y: 145 }, desenhar: xilema },
          { id: 'floema', rotulo: 'Floema', descricao: 'Tecido condutor que transporta a seiva floémica (elaborada); em cada feixe fica do lado de fora, voltado para a epiderme.',
            explodir: { dx: -20, dy: 14 }, ancora: { x: 105, y: 155 }, desenhar: floema },
        ],
      };
      return Manual.figura.criarEsquema(def).montar(el, opcoes);
    },
  });
})();
