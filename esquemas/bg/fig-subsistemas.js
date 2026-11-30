globalThis.Manual = globalThis.Manual || {};
Manual.esquemas = Manual.esquemas || {};

// Figura explodida dos quatro subsistemas terrestres numa paisagem (esquema ilustrativo, sem escala), com uma seta de
// interação (evaporação: da hidrosfera para a atmosfera). Partes: atmosfera (céu com vento), geosfera (monte, planície e
// fundo do mar), hidrosfera (mar, rio e neve), biosfera (árvores, ave e peixe) e a seta de interação.
(function () {
  const TRACO = { fill: 'none', 'stroke-width': 2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' };
  const caminho = (pts, fechar) => pts.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join(' ') + (fechar ? ' Z' : '');

  // Atmosfera: o ar por cima da paisagem, com linhas de vento.
  const atmosfera = (g, cs) => {
    g.appendChild(cs('rect', { x: 4, y: 4, width: 292, height: 122, rx: 6, fill: 'var(--cor-1)', 'fill-opacity': 0.1, stroke: 'var(--borda)', 'stroke-width': 1 }));
    for (const [x, y] of [[44, 24], [120, 40], [160, 66]]) {
      g.appendChild(cs('path', Object.assign({}, TRACO, { d: caminho([[x, y], [x + 14, y - 3], [x + 28, y], [x + 42, y - 3]]), stroke: 'var(--texto-suave)', 'stroke-width': 1.5 })));
    }
  };
  // Geosfera: monte, planície, costa e fundo do mar, com estratos.
  const SOLO = [[4, 120], [40, 112], [70, 70], [95, 100], [130, 118], [180, 122], [190, 140], [296, 150]];
  const geosfera = (g, cs) => {
    g.appendChild(cs('path', { d: caminho(SOLO.concat([[296, 186], [4, 186]]), true), fill: 'var(--cor-5)', 'fill-opacity': 0.45, stroke: 'var(--texto)', 'stroke-width': 1.5, 'stroke-linejoin': 'round' }));
    for (const y of [150, 166]) {
      g.appendChild(cs('path', Object.assign({}, TRACO, { d: caminho([[10, y], [150, y - 4], [290, y + 6]]), stroke: 'var(--texto-suave)', 'stroke-width': 1, 'stroke-dasharray': '4 3' })));
    }
  };
  // Hidrosfera: o mar (entre a superfície, y = 128, e o fundo), um rio que desce do monte e a neve no cimo.
  const hidrosfera = (g, cs) => {
    g.appendChild(cs('path', { d: caminho([[183.33, 128], [296, 128], [296, 150], [190, 140]], true), fill: 'var(--cor-1)', 'fill-opacity': 0.55, stroke: 'var(--texto)', 'stroke-width': 1 }));
    g.appendChild(cs('path', Object.assign({}, TRACO, { d: caminho([[74, 78], [86, 96], [120, 114], [170, 120], [183, 127]]), stroke: 'var(--cor-1)', 'stroke-width': 2.5 })));
    g.appendChild(cs('path', { d: caminho([[61, 84], [70, 70], [79, 83], [74, 80], [69, 84], [65, 81]], true), fill: 'var(--neve)', stroke: 'var(--cor-1)', 'stroke-width': 1 }));
    g.appendChild(cs('path', Object.assign({}, TRACO, { d: caminho([[200, 133], [207, 131], [214, 133], [221, 131], [228, 133]]), stroke: 'var(--neve)', 'stroke-width': 1.2 })));
  };
  // Biosfera: duas árvores na planície, uma ave no ar e um peixe no mar.
  const biosfera = (g, cs) => {
    for (const [x, y, r] of [[140, 98, 9], [160, 101, 8]]) {
      g.appendChild(cs('rect', { x: x - 2, y: y + r - 2, width: 4, height: 120 - (y + r - 2), fill: 'var(--cor-5)', stroke: 'var(--texto)', 'stroke-width': 0.8 }));
      g.appendChild(cs('circle', { cx: x, cy: y, r, fill: 'var(--cor-3)', 'fill-opacity': 0.85, stroke: 'var(--texto)', 'stroke-width': 1 }));
    }
    g.appendChild(cs('path', Object.assign({}, TRACO, { d: caminho([[92, 46], [98, 50], [104, 46], [110, 50], [116, 46]]), stroke: 'var(--texto)', 'stroke-width': 1.5 })));
    g.appendChild(cs('ellipse', { cx: 222, cy: 141, rx: 7, ry: 3.2, fill: 'var(--cor-3)', stroke: 'var(--texto)', 'stroke-width': 0.8 }));
    g.appendChild(cs('path', { d: caminho([[229, 141], [234, 138], [234, 144]], true), fill: 'var(--cor-3)', stroke: 'var(--texto)', 'stroke-width': 0.8 }));
  };
  // Seta de interação: a água evapora-se do mar e sobe para a atmosfera.
  const interacao = (g, cs) => {
    const sobe = [[256, 124], [252, 112], [260, 100], [252, 88], [260, 76], [252, 64], [256, 50]];
    g.appendChild(cs('path', Object.assign({}, TRACO, { d: caminho(sobe), stroke: 'var(--cor-2)', 'stroke-width': 2.5 })));
    g.appendChild(cs('path', { d: caminho([[256, 40], [249, 52], [263, 52]], true), fill: 'var(--cor-2)', stroke: 'var(--cor-2)', 'stroke-width': 1, 'stroke-linejoin': 'round' }));
    const t = cs('text', { x: 246, y: 92, 'text-anchor': 'end', 'font-size': 9, fill: 'var(--texto)', stroke: 'none' });
    t.textContent = 'evaporação';
    g.appendChild(t);
  };

  Manual.esquemas.registar('fig-subsistemas', {
    montar(el, opcoes) {
      const def = {
        titulo: 'Subsistemas terrestres numa paisagem (esquema, sem escala)',
        largura: 300,
        altura: 190,
        partes: [
          { id: 'atmosfera', rotulo: 'Atmosfera', descricao: 'Camada de gases que envolve a Terra: sobretudo azoto e oxigénio, com vapor de água e dióxido de carbono. Protege os seres vivos da radiação ultravioleta e ajuda a regular a temperatura à superfície.',
            explodir: { dx: 0, dy: -28 }, ancora: { x: 26, y: 26 }, desenhar: atmosfera },
          { id: 'geosfera', rotulo: 'Geosfera', descricao: 'Parte rochosa e metálica da Terra: as rochas, os minerais e o solo da superfície (montanhas, planícies, fundos oceânicos) e todo o interior da Terra, o manto e o núcleo, que é metálico e tem uma parte líquida (o núcleo externo).',
            explodir: { dx: 0, dy: 26 }, ancora: { x: 40, y: 152 }, desenhar: geosfera },
          { id: 'hidrosfera', rotulo: 'Hidrosfera', descricao: 'Toda a água da Terra, no estado líquido e no estado sólido: oceanos e mares, rios, lagos, águas subterrâneas e gelo (glaciares, calotes polares e a neve no cimo das montanhas).',
            explodir: { dx: 14, dy: 8 }, ancora: { x: 276, y: 138 }, desenhar: hidrosfera },
          { id: 'biosfera', rotulo: 'Biosfera', descricao: 'O conjunto de todos os seres vivos: plantas, animais (também os seres humanos), fungos e microrganismos. Os locais onde vivem (o solo, a água, o ar) pertencem aos outros subsistemas, com os quais a biosfera interage.',
            explodir: { dx: -8, dy: -14 }, ancora: { x: 140, y: 98 }, desenhar: biosfera },
          { id: 'interacao', rotulo: 'Seta de interação', descricao: 'Os subsistemas interagem, trocando matéria e energia. Aqui, a água do mar evapora-se com a energia do Sol e passa da hidrosfera para a atmosfera, como vapor de água. Outros exemplos: uma erupção lança gases da geosfera para a atmosfera; as plantas retiram dióxido de carbono da atmosfera na fotossíntese; a água e o vento desgastam as rochas (erosão).',
            explodir: { dx: 16, dy: -14 }, ancora: { x: 256, y: 64 }, desenhar: interacao },
        ],
      };
      return Manual.figura.criarEsquema(def).montar(el, opcoes);
    },
  });
})();
