globalThis.Manual = globalThis.Manual || {};
Manual.esquemas = Manual.esquemas || {};

// Figura explodida do sistema de traqueias de um inseto (esquema ilustrativo, sem escala): o espiráculo, abertura na
// superfície do corpo, e as traqueíolas, ramificações finas que chegam às células.
(function () {
  const T = 'var(--texto)';
  const caminho = (pts) => pts.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join(' ');
  const RAMOS = [[[100, 110], [150, 70], [200, 45]], [[150, 70], [200, 80]], [[100, 110], [150, 110], [205, 110]], [[100, 110], [150, 150], [200, 140]], [[150, 150], [200, 175]]];

  const espiraculo = (g, cs) => {
    g.appendChild(cs('line', { x1: 40, y1: 20, x2: 40, y2: 80, stroke: T, 'stroke-width': 5, 'stroke-linecap': 'round' }));
    g.appendChild(cs('line', { x1: 40, y1: 140, x2: 40, y2: 200, stroke: T, 'stroke-width': 5, 'stroke-linecap': 'round' }));
    g.appendChild(cs('ellipse', { cx: 40, cy: 110, rx: 10, ry: 28, fill: 'var(--cor-5)', 'fill-opacity': 0.4, stroke: T, 'stroke-width': 2 }));
  };
  const traqueiola = (g, cs) => {
    g.appendChild(cs('line', { x1: 50, y1: 110, x2: 100, y2: 110, stroke: 'var(--cor-1)', 'stroke-width': 9, 'stroke-linecap': 'round' }));
    for (const r of RAMOS) g.appendChild(cs('path', { d: caminho(r), fill: 'none', stroke: 'var(--cor-1)', 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
    for (const [cx, cy] of [[212, 45], [212, 80], [217, 110], [212, 140], [212, 175]]) {
      g.appendChild(cs('circle', { cx, cy, r: 9, fill: 'var(--cor-3)', 'fill-opacity': 0.4, stroke: T, 'stroke-width': 1 }));
    }
  };

  Manual.esquemas.registar('fig-traqueias', {
    montar(el, opcoes) {
      const def = {
        titulo: 'Traqueias de inseto (esquema, sem escala)',
        largura: 300,
        altura: 220,
        partes: [
          { id: 'espiraculo', rotulo: 'Espiráculo', descricao: 'Pequena abertura na superfície do corpo do inseto por onde o ar entra nas traqueias e sai delas; pode abrir e fechar.',
            explodir: { dx: -14, dy: 0 }, ancora: { x: 40, y: 150 }, desenhar: espiraculo },
          { id: 'traqueiola', rotulo: 'Traqueíola', descricao: 'Ramificação finíssima das traqueias que chega junto das células e lhes leva o O₂ e delas recolhe o CO₂, sem o sangue transportar os gases.',
            explodir: { dx: 14, dy: 0 }, ancora: { x: 150, y: 70 }, desenhar: traqueiola },
        ],
      };
      return Manual.figura.criarEsquema(def).montar(el, opcoes);
    },
  });
})();
