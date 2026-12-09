globalThis.Manual = globalThis.Manual || {};
Manual.esquemas = Manual.esquemas || {};

// Figura explodida de uma brânquia de peixe (esquema ilustrativo, sem escala): o arco branquial, os filamentos que
// saem dele e as lamelas, pequenas dobras ao longo de cada filamento.
(function () {
  const T = 'var(--texto)';
  const YS = [40, 90, 140, 190];
  const caminho = (pts) => pts.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join(' ');

  const arco = (g, cs) => {
    g.appendChild(cs('path', { d: caminho([[36, 20], [48, 60], [54, 110], [48, 160], [36, 200]]), fill: 'none', stroke: 'var(--cor-4)', 'stroke-width': 12, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
  };
  const filamento = (g, cs) => {
    for (const y of YS) g.appendChild(cs('line', { x1: 66, y1: y, x2: 250, y2: y, stroke: 'var(--cor-1)', 'stroke-width': 4, 'stroke-linecap': 'round' }));
  };
  const lamela = (g, cs) => {
    for (const y of YS) {
      for (let x = 90; x <= 222; x += 12) g.appendChild(cs('line', { x1: x, y1: y - 12, x2: x, y2: y + 12, stroke: 'var(--cor-5)', 'stroke-width': 2, 'stroke-linecap': 'round' }));
    }
  };

  Manual.esquemas.registar('fig-branquia', {
    montar(el, opcoes) {
      const def = {
        titulo: 'Brânquia de peixe (esquema, sem escala)',
        largura: 300,
        altura: 220,
        partes: [
          { id: 'arco', rotulo: 'Arco branquial', descricao: 'Suporte curvo e rígido da brânquia, onde se inserem os filamentos; por ele passam os vasos sanguíneos.',
            explodir: { dx: -16, dy: 0 }, ancora: { x: 52, y: 110 }, desenhar: arco },
          { id: 'filamento', rotulo: 'Filamento', descricao: 'Lâmina fina presa ao arco branquial, com muitos vasos sanguíneos; é nele que nascem as lamelas.',
            explodir: { dx: 14, dy: -14 }, ancora: { x: 245, y: 90 }, desenhar: filamento },
          { id: 'lamela', rotulo: 'Lamela', descricao: 'Dobra muito fina do filamento, rica em capilares: aí o O₂ da água passa para o sangue e o CO₂ sai, com a água e o sangue a circular em sentidos opostos.',
            explodir: { dx: 14, dy: 14 }, ancora: { x: 150, y: 140 }, desenhar: lamela },
        ],
      };
      return Manual.figura.criarEsquema(def).montar(el, opcoes);
    },
  });
})();
