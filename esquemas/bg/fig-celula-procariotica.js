globalThis.Manual = globalThis.Manual || {};
Manual.esquemas = Manual.esquemas || {};

// Figura explodida de uma célula procariótica, uma bactéria com flagelo (esquema ilustrativo, sem escala).
(function () {
  const caminho = (pts, fechar) => pts.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join(' ') + (fechar ? ' Z' : '');
  const T = 'var(--texto)';
  const TRACO = { fill: 'none', 'stroke-linejoin': 'round', 'stroke-linecap': 'round' };

  const capsula = (g, cs) => {
    g.appendChild(cs('rect', { x: 6, y: 30, width: 230, height: 140, rx: 70, fill: 'var(--cor-1)', 'fill-opacity': 0.1, stroke: 'var(--cor-1)', 'stroke-width': 2, 'stroke-dasharray': '5 3' }));
  };
  const parede = (g, cs) => {
    g.appendChild(cs('rect', { x: 16, y: 40, width: 210, height: 120, rx: 60, fill: 'none', stroke: 'var(--cor-5)', 'stroke-width': 4 }));
  };
  const membrana = (g, cs) => {
    g.appendChild(cs('rect', { x: 22, y: 46, width: 198, height: 108, rx: 54, fill: 'none', stroke: T, 'stroke-width': 1.5 }));
  };
  const citoplasma = (g, cs) => {
    g.appendChild(cs('rect', { x: 24, y: 48, width: 194, height: 104, rx: 52, fill: 'var(--cor-2)', 'fill-opacity': 0.14, stroke: 'none' }));
  };
  const nucleoide = (g, cs) => {
    const pts = [[96, 78], [112, 72], [130, 82], [146, 74], [158, 90], [146, 100], [160, 114], [142, 128], [124, 118], [108, 130], [92, 118], [102, 104], [90, 94]];
    g.appendChild(cs('path', { d: caminho(pts, true), fill: 'var(--cor-4)', 'fill-opacity': 0.25, stroke: 'var(--cor-4)', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }));
    g.appendChild(cs('path', Object.assign({}, TRACO, { d: caminho([[108, 92], [124, 98], [118, 108], [134, 112]]), stroke: 'var(--cor-4)', 'stroke-width': 1.5 })));
  };
  const ribossomas = (g, cs) => {
    for (const [cx, cy] of [[50, 90], [64, 118], [58, 70], [176, 80], [186, 106], [172, 130], [70, 140], [190, 136], [48, 108]]) {
      g.appendChild(cs('circle', { cx, cy, r: 2.5, fill: T, stroke: 'none' }));
    }
  };
  const flagelo = (g, cs) => {
    g.appendChild(cs('circle', { cx: 222, cy: 100, r: 4, fill: 'var(--cor-6)', 'fill-opacity': 0.8, stroke: T, 'stroke-width': 1 }));
    g.appendChild(cs('path', Object.assign({}, TRACO, { d: caminho([[226, 100], [240, 100], [250, 88], [262, 112], [276, 88], [290, 106]]), stroke: 'var(--cor-6)', 'stroke-width': 2.5 })));
  };

  Manual.esquemas.registar('fig-celula-procariotica', {
    montar(el, opcoes) {
      const def = {
        titulo: 'Célula procariótica (esquema, sem escala)',
        largura: 300,
        altura: 200,
        partes: [
          { id: 'parede', rotulo: 'Parede celular', descricao: 'Revestimento rígido, de peptidoglicano nas bactérias, por fora da membrana, que dá forma e proteção à célula.',
            explodir: { dx: 0, dy: -18 }, ancora: { x: 120, y: 41 }, desenhar: parede },
          { id: 'membrana', rotulo: 'Membrana plasmática', descricao: 'Película fina de fosfolípidos e proteínas que limita a célula e controla as trocas de substâncias com o meio exterior, por ser seletivamente permeável.',
            explodir: { dx: 0, dy: 14 }, ancora: { x: 120, y: 154 }, desenhar: membrana },
          { id: 'citoplasma', rotulo: 'Citoplasma', descricao: 'Meio gelatinoso onde estão os ribossomas e o nucleoide; não tem organelos delimitados por membranas.',
            explodir: { dx: 0, dy: 0 }, ancora: { x: 60, y: 100 }, desenhar: citoplasma },
          { id: 'nucleoide', rotulo: 'Nucleoide', descricao: 'Região do citoplasma, sem invólucro nuclear, onde está o DNA circular da célula.',
            explodir: { dx: 10, dy: -8 }, ancora: { x: 125, y: 100 }, desenhar: nucleoide },
          { id: 'ribossomas', rotulo: 'Ribossomas', descricao: 'Pequenos organelos sem membrana, formados por RNA e proteínas, onde se faz a síntese de proteínas.',
            explodir: { dx: -8, dy: 10 }, ancora: { x: 186, y: 106 }, desenhar: ribossomas },
          { id: 'flagelo', rotulo: 'Flagelo', descricao: 'Filamento proteico, preso à parede e à membrana, que roda e faz a célula deslocar-se.',
            explodir: { dx: -4, dy: 0 }, ancora: { x: 262, y: 100 }, desenhar: flagelo },
          { id: 'capsula', rotulo: 'Cápsula', descricao: 'Camada externa viscosa de glícidos, nem sempre presente, que protege a célula e a ajuda a aderir às superfícies.',
            explodir: { dx: 0, dy: 18 }, ancora: { x: 40, y: 150 }, desenhar: capsula },
        ],
      };
      return Manual.figura.criarEsquema(def).montar(el, opcoes);
    },
  });
})();
