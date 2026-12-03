globalThis.Manual = globalThis.Manual || {};
Manual.esquemas = Manual.esquemas || {};

// Figura explodida do sistema digestivo da minhoca (esquema ilustrativo, sem escala): tubo completo, com boca à esquerda
// e ânus à direita. O corpo, com os segmentos, é fundo (não é uma peça).
(function () {
  const caminho = (pts, fechar) => pts.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join(' ') + (fechar ? ' Z' : '');
  const T = 'var(--texto)';

  const fundo = (g, cs) => {
    g.appendChild(cs('rect', { x: 8, y: 50, width: 284, height: 60, rx: 28, fill: 'var(--cor-6)', 'fill-opacity': 0.14, stroke: T, 'stroke-width': 1.5 }));
    tubo(g, cs);
    for (let x = 40; x < 270; x += 20) {
      g.appendChild(cs('path', { d: caminho([[x, 54], [x, 106]]), fill: 'none', stroke: 'var(--texto-suave)', 'stroke-width': 0.8, 'stroke-dasharray': '2 3' }));
    }
  };
  const tubo = (g, cs) => {
    g.appendChild(cs('path', { d: caminho([[20, 80], [280, 80]]), fill: 'none', stroke: 'var(--cor-4)', 'stroke-width': 3, 'stroke-linecap': 'round' }));
  };
  const boca = (g, cs) => {
    g.appendChild(cs('ellipse', { cx: 20, cy: 80, rx: 8, ry: 10, fill: 'var(--cor-6)', 'fill-opacity': 0.75, stroke: T, 'stroke-width': 1.5 }));
  };
  const faringe = (g, cs) => {
    g.appendChild(cs('rect', { x: 32, y: 68, width: 34, height: 24, rx: 8, fill: 'var(--cor-1)', 'fill-opacity': 0.55, stroke: T, 'stroke-width': 1.5 }));
  };
  const papo = (g, cs) => {
    g.appendChild(cs('ellipse', { cx: 92, cy: 80, rx: 20, ry: 16, fill: 'var(--cor-5)', 'fill-opacity': 0.5, stroke: T, 'stroke-width': 1.5 }));
  };
  const moela = (g, cs) => {
    g.appendChild(cs('ellipse', { cx: 140, cy: 80, rx: 18, ry: 15, fill: 'var(--cor-2)', 'fill-opacity': 0.65, stroke: T, 'stroke-width': 3 }));
  };
  const intestino = (g, cs) => {
    g.appendChild(cs('rect', { x: 166, y: 72, width: 100, height: 16, rx: 5, fill: 'var(--cor-4)', 'fill-opacity': 0.45, stroke: T, 'stroke-width': 1.5 }));
  };
  const anus = (g, cs) => {
    g.appendChild(cs('ellipse', { cx: 280, cy: 80, rx: 8, ry: 10, fill: 'var(--cor-6)', 'fill-opacity': 0.75, stroke: T, 'stroke-width': 1.5 }));
  };

  Manual.esquemas.registar('fig-tubo-minhoca', {
    montar(el, opcoes) {
      const def = {
        titulo: 'Sistema digestivo da minhoca (esquema, sem escala)',
        largura: 300,
        altura: 160,
        fundo,
        partes: [
          { id: 'boca', rotulo: 'Boca', descricao: 'Abertura de entrada do tubo digestivo, que é completo: tem boca e ânus, e o alimento segue num só sentido.',
            explodir: { dx: -6, dy: -30 }, ancora: { x: 20, y: 80 }, desenhar: boca },
          { id: 'faringe', rotulo: 'Faringe', descricao: 'Região muscular que aspira o alimento e o encaminha para o papo.',
            explodir: { dx: 0, dy: 30 }, ancora: { x: 49, y: 80 }, desenhar: faringe },
          { id: 'papo', rotulo: 'Papo', descricao: 'Dilatação do tubo digestivo onde o alimento fica armazenado temporariamente.',
            explodir: { dx: 0, dy: -30 }, ancora: { x: 92, y: 80 }, desenhar: papo },
          { id: 'moela', rotulo: 'Moela', descricao: 'Câmara de paredes musculosas que tritura o alimento, ajudada por pequenas partículas de terra (digestão mecânica).',
            explodir: { dx: 0, dy: 30 }, ancora: { x: 140, y: 80 }, desenhar: moela },
          { id: 'intestino', rotulo: 'Intestino', descricao: 'Tubo onde as enzimas digerem o alimento (digestão extracelular) e onde os nutrientes são absorvidos para o sangue.',
            explodir: { dx: 0, dy: -30 }, ancora: { x: 216, y: 80 }, desenhar: intestino },
          { id: 'anus', rotulo: 'Ânus', descricao: 'Abertura de saída do tubo digestivo, por onde são eliminados os resíduos não digeridos.',
            explodir: { dx: 6, dy: 30 }, ancora: { x: 280, y: 80 }, desenhar: anus },
        ],
      };
      return Manual.figura.criarEsquema(def).montar(el, opcoes);
    },
  });
})();
