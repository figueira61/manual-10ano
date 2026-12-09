globalThis.Manual = globalThis.Manual || {};
Manual.esquemas = Manual.esquemas || {};

// Figura explodida das vias respiratórias de um pulmão de mamífero (esquema ilustrativo, sem escala): brônquio,
// bronquíolos, alvéolos e a rede de capilares que os envolve.
(function () {
  const T = 'var(--texto)';
  const caminho = (pts) => pts.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join(' ');
  const RAMOS = [[[100, 110], [150, 70], [200, 45]], [[150, 70], [200, 85]], [[100, 110], [150, 150], [200, 135]], [[150, 150], [200, 175]]];
  const ALVEOLOS = [[225, 45], [225, 85], [225, 135], [225, 175]];

  const bronquio = (g, cs) => {
    g.appendChild(cs('line', { x1: 16, y1: 110, x2: 100, y2: 110, stroke: 'var(--cor-4)', 'stroke-width': 14, 'stroke-linecap': 'round' }));
    for (const x of [30, 48, 66, 84]) g.appendChild(cs('line', { x1: x, y1: 103, x2: x, y2: 117, stroke: T, 'stroke-width': 1 }));
  };
  const bronquiolo = (g, cs) => {
    for (const r of RAMOS) g.appendChild(cs('path', { d: caminho(r), fill: 'none', stroke: 'var(--cor-4)', 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
  };
  const alveolo = (g, cs) => {
    for (const [cx, cy] of ALVEOLOS) g.appendChild(cs('circle', { cx, cy, r: 15, fill: 'var(--cor-2)', 'fill-opacity': 0.35, stroke: T, 'stroke-width': 1.5 }));
  };
  const capilares = (g, cs) => {
    for (const [cx, cy] of ALVEOLOS) g.appendChild(cs('circle', { cx, cy, r: 20, fill: 'none', stroke: 'var(--cor-1)', 'stroke-width': 3, 'stroke-dasharray': '5 3' }));
  };

  Manual.esquemas.registar('fig-pulmao', {
    montar(el, opcoes) {
      const def = {
        titulo: 'Vias respiratórias do pulmão de mamífero (esquema, sem escala)',
        largura: 300,
        altura: 220,
        partes: [
          { id: 'bronquio', rotulo: 'Brônquio', descricao: 'Tubo reforçado por anéis de cartilagem que leva o ar da traqueia ao pulmão e se ramifica em tubos cada vez mais finos.',
            explodir: { dx: -14, dy: 0 }, ancora: { x: 50, y: 110 }, desenhar: bronquio },
          { id: 'bronquiolo', rotulo: 'Bronquíolo', descricao: 'Ramificação fina do brônquio, sem cartilagem, que leva o ar até aos alvéolos.',
            explodir: { dx: 0, dy: 14 }, ancora: { x: 150, y: 150 }, desenhar: bronquiolo },
          { id: 'alveolo', rotulo: 'Alvéolo', descricao: 'Pequeno saco de parede muito fina, no fim dos bronquíolos, onde o O₂ passa do ar para o sangue e o CO₂ do sangue para o ar; há milhões, o que aumenta muito a superfície de trocas.',
            explodir: { dx: 14, dy: -14 }, ancora: { x: 225, y: 85 }, desenhar: alveolo },
          { id: 'capilares', rotulo: 'Capilares', descricao: 'Vasos muito finos que envolvem cada alvéolo; o sangue venoso recebe aí o O₂ e liberta o CO₂, por difusão, e segue como sangue arterial.',
            explodir: { dx: 14, dy: 14 }, ancora: { x: 245, y: 135 }, desenhar: capilares },
        ],
      };
      return Manual.figura.criarEsquema(def).montar(el, opcoes);
    },
  });
})();
