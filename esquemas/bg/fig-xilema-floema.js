globalThis.Manual = globalThis.Manual || {};
Manual.esquemas = Manual.esquemas || {};

// Figura explodida das células dos tecidos condutores (esquema ilustrativo, sem escala): elemento de vaso e traqueído
// (xilema); tubo crivoso com placa crivosa e célula de companhia (floema); fibra (sustentação).
(function () {
  const T = 'var(--texto)';
  const caminho = (pts, fechar) => pts.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join(' ') + (fechar ? ' Z' : '');

  const vaso = (g, cs) => {
    for (const y of [20, 112]) {
      g.appendChild(cs('rect', { x: 15, y, width: 40, height: 88, rx: 2, fill: 'var(--cor-1)', 'fill-opacity': 0.3, stroke: T, 'stroke-width': 1.5 }));
      // espessamentos da parede lateral (o vaso não tem paredes transversais)
      for (let k = 1; k <= 3; k++) {
        g.appendChild(cs('line', { x1: 15, y1: y + k * 22, x2: 24, y2: y + k * 22, stroke: T, 'stroke-width': 1.5 }));
        g.appendChild(cs('line', { x1: 46, y1: y + k * 22, x2: 55, y2: y + k * 22, stroke: T, 'stroke-width': 1.5 }));
      }
    }
  };
  const traqueido = (g, cs) => {
    g.appendChild(cs('path', { d: caminho([[85, 14], [100, 44], [100, 176], [85, 206], [70, 176], [70, 44]], true), fill: 'var(--cor-1)', 'fill-opacity': 0.3, stroke: T, 'stroke-width': 1.5, 'stroke-linejoin': 'round' }));
    for (const cy of [70, 100, 130, 160]) g.appendChild(cs('ellipse', { cx: 85, cy, rx: 4, ry: 2.5, fill: 'none', stroke: T, 'stroke-width': 1 }));
  };
  const tubo = (g, cs) => {
    for (const y of [20, 108]) {
      g.appendChild(cs('rect', { x: 120, y, width: 40, height: 82, rx: 4, fill: 'var(--cor-5)', 'fill-opacity': 0.3, stroke: T, 'stroke-width': 1.5 }));
    }
  };
  const placa = (g, cs) => {
    g.appendChild(cs('rect', { x: 118, y: 100, width: 44, height: 10, fill: 'var(--cor-5)', 'fill-opacity': 0.7, stroke: T, 'stroke-width': 1.5 }));
    for (const x of [126, 136, 146, 156]) g.appendChild(cs('circle', { cx: x, cy: 105, r: 1.6, fill: T, stroke: 'none' }));
  };
  const companhia = (g, cs) => {
    g.appendChild(cs('rect', { x: 170, y: 20, width: 24, height: 82, rx: 8, fill: 'var(--cor-3)', 'fill-opacity': 0.3, stroke: T, 'stroke-width': 1.5 }));
    g.appendChild(cs('circle', { cx: 182, cy: 60, r: 7, fill: 'var(--cor-3)', 'fill-opacity': 0.85, stroke: T, 'stroke-width': 1 }));
  };
  const fibra = (g, cs) => {
    g.appendChild(cs('path', { d: caminho([[232, 14], [246, 50], [246, 170], [232, 206], [218, 170], [218, 50]], true), fill: 'var(--cor-4)', 'fill-opacity': 0.35, stroke: T, 'stroke-width': 3.5, 'stroke-linejoin': 'round' }));
  };

  Manual.esquemas.registar('fig-xilema-floema', {
    montar(el, opcoes) {
      const def = {
        titulo: 'Células do xilema e do floema (esquema, sem escala)',
        largura: 300,
        altura: 220,
        partes: [
          { id: 'vaso', rotulo: 'Elemento de vaso', descricao: 'Tubo do xilema formado por células mortas, largas e sem paredes transversais, empilhadas por onde sobe a seiva xilémica (bruta); as paredes têm lenhina.',
            explodir: { dx: -4, dy: 0 }, ancora: { x: 35, y: 50 }, desenhar: vaso },
          { id: 'traqueido', rotulo: 'Traqueído', descricao: 'Células mortas do xilema, estreitas e de extremidades fechadas, com pontuações nas paredes por onde a seiva xilémica (bruta) passa de uma para a seguinte.',
            explodir: { dx: 0, dy: 14 }, ancora: { x: 85, y: 70 }, desenhar: traqueido },
          { id: 'tubo', rotulo: 'Tubo crivoso', descricao: 'Tubo de células vivas sem núcleo, unidas topo a topo no floema, por onde circula a seiva floémica (elaborada); dependem das células de companhia.',
            explodir: { dx: 0, dy: -10 }, ancora: { x: 140, y: 45 }, desenhar: tubo },
          { id: 'placa', rotulo: 'Placa crivosa', descricao: 'Parede transversal com poros entre duas células do tubo crivoso, que deixa passar a seiva floémica (elaborada) de uma para a seguinte.',
            explodir: { dx: -6, dy: 20 }, ancora: { x: 140, y: 105 }, desenhar: placa },
          { id: 'companhia', rotulo: 'Célula de companhia', descricao: 'Célula viva, com núcleo, ao lado de uma célula do tubo crivoso; mantém-no vivo e ajuda a carregar e a descarregar a seiva floémica (elaborada).',
            explodir: { dx: 10, dy: -8 }, ancora: { x: 182, y: 85 }, desenhar: companhia },
          { id: 'fibra', rotulo: 'Fibra', descricao: 'Célula alongada, de paredes muito espessas, que dá sustentação ao xilema e ao floema; não conduz seiva.',
            explodir: { dx: 14, dy: 10 }, ancora: { x: 232, y: 110 }, desenhar: fibra },
        ],
      };
      return Manual.figura.criarEsquema(def).montar(el, opcoes);
    },
  });
})();
