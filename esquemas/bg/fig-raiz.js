globalThis.Manual = globalThis.Manual || {};
Manual.esquemas = Manual.esquemas || {};

// Figura explodida de um corte transversal de raiz de dicotiledónea (esquema ilustrativo, sem escala): epiderme com pelos
// radiculares, córtex, endoderme e, ao centro, o xilema em estrela com o floema entre os braços.
(function () {
  const T = 'var(--texto)';
  const CX = 150, CY = 110;
  const pol = (r, graus) => [CX + r * Math.cos(graus * Math.PI / 180), CY + r * Math.sin(graus * Math.PI / 180)];

  const epiderme = (g, cs) => {
    g.appendChild(cs('circle', { cx: CX, cy: CY, r: 100, fill: 'none', stroke: 'var(--cor-2)', 'stroke-width': 5 }));
  };
  const pelo = (g, cs) => {
    for (let a = 0; a < 360; a += 30) {
      const [x1, y1] = pol(100, a); const [x2, y2] = pol(107, a);
      g.appendChild(cs('line', { x1, y1, x2, y2, stroke: 'var(--cor-2)', 'stroke-width': 2, 'stroke-linecap': 'round' }));
    }
  };
  const cortex = (g, cs) => {
    g.appendChild(cs('circle', { cx: CX, cy: CY, r: 92, fill: 'var(--cor-3)', 'fill-opacity': 0.18, stroke: 'none' }));
    for (let a = 0; a < 360; a += 30) {
      const [cx, cy] = pol(76, a);
      g.appendChild(cs('circle', { cx, cy, r: 6, fill: 'none', stroke: T, 'stroke-width': 0.8 }));
    }
  };
  const endoderme = (g, cs) => {
    g.appendChild(cs('circle', { cx: CX, cy: CY, r: 58, fill: 'none', stroke: 'var(--cor-4)', 'stroke-width': 5 }));
  };
  const xilema = (g, cs) => {
    g.appendChild(cs('circle', { cx: CX, cy: CY, r: 8, fill: 'var(--cor-1)', 'fill-opacity': 0.8, stroke: T, 'stroke-width': 1 }));
    for (const a of [0, 90, 180, 270]) {
      for (const [d, r] of [[17, 6.5], [32, 5]]) {
        const [cx, cy] = pol(d, a);
        g.appendChild(cs('circle', { cx, cy, r, fill: 'var(--cor-1)', 'fill-opacity': 0.8, stroke: T, 'stroke-width': 1 }));
      }
    }
  };
  const floema = (g, cs) => {
    for (const a of [45, 135, 225, 315]) {
      const [cx, cy] = pol(30, a);
      g.appendChild(cs('circle', { cx, cy, r: 8, fill: 'var(--cor-5)', 'fill-opacity': 0.7, stroke: T, 'stroke-width': 1 }));
    }
  };

  Manual.esquemas.registar('fig-raiz', {
    montar(el, opcoes) {
      const def = {
        titulo: 'Corte transversal de raiz de dicotiledónea (esquema, sem escala)',
        largura: 300,
        altura: 220,
        partes: [
          { id: 'epiderme', rotulo: 'Epiderme', descricao: 'Camada mais externa da raiz, de células vivas justapostas, que a reveste e de onde saem os pelos radiculares.',
            explodir: { dx: 0, dy: -20 }, ancora: { x: 150, y: 14 }, desenhar: epiderme },
          { id: 'pelo', rotulo: 'Pelo radicular', descricao: 'Prolongamento de uma célula da epiderme que aumenta a superfície de absorção da água e dos sais minerais do solo.',
            explodir: { dx: 22, dy: 0 }, ancora: { x: 257, y: 110 }, desenhar: pelo },
          { id: 'cortex', rotulo: 'Córtex', descricao: 'Tecido de células de parênquima entre a epiderme e a endoderme; guarda reservas e deixa passar a água e os sais minerais até ao centro da raiz.',
            explodir: { dx: -22, dy: 0 }, ancora: { x: 74, y: 110 }, desenhar: cortex },
          { id: 'endoderme', rotulo: 'Endoderme', descricao: 'Camada que limita o cilindro central da raiz; as suas paredes têm uma banda impermeável que obriga a água a atravessar as células antes de chegar ao xilema.',
            explodir: { dx: -14, dy: -14 }, ancora: { x: 109, y: 69 }, desenhar: endoderme },
          { id: 'xilema', rotulo: 'Xilema', descricao: 'Tecido condutor que transporta a seiva xilémica (bruta), água com sais minerais, da raiz para as folhas; na raiz forma uma estrela de vasos.',
            explodir: { dx: 0, dy: 22 }, ancora: { x: 150, y: 142 }, desenhar: xilema },
          { id: 'floema', rotulo: 'Floema', descricao: 'Tecido condutor que transporta a seiva floémica (elaborada), rica em açúcares, e fica entre os braços do xilema.',
            explodir: { dx: 20, dy: -18 }, ancora: { x: 171, y: 89 }, desenhar: floema },
        ],
      };
      return Manual.figura.criarEsquema(def).montar(el, opcoes);
    },
  });
})();
