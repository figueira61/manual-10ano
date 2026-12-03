globalThis.Manual = globalThis.Manual || {};
Manual.esquemas = Manual.esquemas || {};

// Figura explodida do sistema digestivo humano (esquema ilustrativo, sem escala, vista de frente): o fígado fica à
// esquerda da figura (lado direito do corpo). A silhueta (cabeça e tronco) é fundo, não uma peça.
(function () {
  const caminho = (pts, fechar) => pts.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join(' ') + (fechar ? ' Z' : '');
  const T = 'var(--texto)';
  const TRACO = { fill: 'none', 'stroke-linejoin': 'round', 'stroke-linecap': 'round' };

  const fundo = (g, cs) => {
    g.appendChild(cs('circle', { cx: 150, cy: 24, r: 20, fill: 'var(--texto-suave)', 'fill-opacity': 0.1, stroke: T, 'stroke-width': 1.5 }));
    g.appendChild(cs('path', { d: caminho([[96, 48], [204, 48], [222, 92], [216, 248], [84, 248], [78, 92]], true), fill: 'var(--texto-suave)', 'fill-opacity': 0.1, stroke: T, 'stroke-width': 1.5, 'stroke-linejoin': 'round' }));
  };
  const boca = (g, cs) => {
    g.appendChild(cs('ellipse', { cx: 150, cy: 26, rx: 13, ry: 7, fill: 'var(--cor-6)', 'fill-opacity': 0.75, stroke: T, 'stroke-width': 1.5 }));
  };
  const esofago = (g, cs) => {
    g.appendChild(cs('rect', { x: 146, y: 36, width: 8, height: 62, rx: 3, fill: 'var(--cor-1)', 'fill-opacity': 0.6, stroke: T, 'stroke-width': 1.5 }));
  };
  const estomago = (g, cs) => {
    g.appendChild(cs('path', { d: caminho([[150, 98], [176, 98], [200, 112], [204, 134], [186, 142], [166, 140], [156, 126], [148, 118]], true), fill: 'var(--cor-2)', 'fill-opacity': 0.55, stroke: T, 'stroke-width': 1.5, 'stroke-linejoin': 'round' }));
  };
  const figado = (g, cs) => {
    g.appendChild(cs('path', { d: caminho([[96, 98], [148, 96], [154, 118], [140, 130], [104, 126], [92, 112]], true), fill: 'var(--cor-5)', 'fill-opacity': 0.6, stroke: T, 'stroke-width': 1.5, 'stroke-linejoin': 'round' }));
  };
  const pancreas = (g, cs) => {
    g.appendChild(cs('rect', { x: 140, y: 144, width: 58, height: 10, rx: 5, fill: 'var(--cor-4)', 'fill-opacity': 0.6, stroke: T, 'stroke-width': 1.5 }));
  };
  const delgado = (g, cs) => {
    // duodeno (a partir da saída do estômago) e ansas do intestino delgado, que acabam junto ao ceco
    const pts = [[120, 170], [180, 170], [180, 180], [120, 180], [120, 190], [180, 190], [180, 200], [120, 200], [120, 210], [108, 222]];
    g.appendChild(cs('path', Object.assign({}, TRACO, { d: caminho(pts), stroke: 'var(--cor-3)', 'stroke-width': 5 })));
    g.appendChild(cs('path', Object.assign({}, TRACO, { d: caminho([[156, 128], [136, 140], [128, 158], [120, 170]]), stroke: 'var(--cor-3)', 'stroke-width': 5 })));
  };
  const grosso = (g, cs) => {
    g.appendChild(cs('path', Object.assign({}, TRACO, { d: caminho([[108, 224], [108, 162], [192, 162], [192, 222], [150, 234]]), stroke: 'var(--cor-6)', 'stroke-width': 7 })));
  };
  const anus = (g, cs) => {
    g.appendChild(cs('circle', { cx: 150, cy: 238, r: 5, fill: 'var(--cor-6)', 'fill-opacity': 0.8, stroke: T, 'stroke-width': 1.5 }));
  };

  Manual.esquemas.registar('fig-tubo-humano', {
    montar(el, opcoes) {
      const def = {
        titulo: 'Sistema digestivo humano (esquema, sem escala)',
        largura: 300,
        altura: 260,
        fundo,
        partes: [
          { id: 'boca', rotulo: 'Boca', descricao: 'Onde o alimento é mastigado (digestão mecânica) e misturado com a saliva, que inicia a digestão dos glícidos (amilase salivar).',
            explodir: { dx: 0, dy: -10 }, ancora: { x: 150, y: 26 }, desenhar: boca },
          { id: 'esofago', rotulo: 'Esófago', descricao: 'Tubo muscular que leva o bolo alimentar da boca ao estômago, por movimentos peristálticos.',
            explodir: { dx: 20, dy: -8 }, ancora: { x: 150, y: 66 }, desenhar: esofago },
          { id: 'estomago', rotulo: 'Estômago', descricao: 'Bolsa muscular onde o alimento é misturado com o suco gástrico (ácido clorídrico e pepsina), que inicia a digestão dos prótidos.',
            explodir: { dx: 24, dy: 0 }, ancora: { x: 180, y: 118 }, desenhar: estomago },
          { id: 'figado', rotulo: 'Fígado', descricao: 'Glândula que produz a bílis, que emulsiona os lípidos no intestino delgado, facilitando a sua digestão.',
            explodir: { dx: -26, dy: -4 }, ancora: { x: 118, y: 112 }, desenhar: figado },
          { id: 'pancreas', rotulo: 'Pâncreas', descricao: 'Glândula que produz o suco pancreático, com enzimas que digerem glícidos, lípidos e prótidos, e o lança no intestino delgado.',
            explodir: { dx: 28, dy: 8 }, ancora: { x: 164, y: 149 }, desenhar: pancreas },
          { id: 'delgado', rotulo: 'Intestino delgado', descricao: 'Local onde se faz a maior parte da digestão química e a absorção dos nutrientes para o sangue, através das vilosidades.',
            explodir: { dx: -6, dy: 8 }, ancora: { x: 150, y: 190 }, desenhar: delgado },
          { id: 'grosso', rotulo: 'Intestino grosso', descricao: 'Absorve a água e os sais minerais que restam e forma as fezes.',
            explodir: { dx: -26, dy: 14 }, ancora: { x: 108, y: 200 }, desenhar: grosso },
          { id: 'anus', rotulo: 'Ânus', descricao: 'Abertura final do tubo digestivo, por onde saem as fezes (egestão).',
            explodir: { dx: 0, dy: 12 }, ancora: { x: 150, y: 238 }, desenhar: anus },
        ],
      };
      return Manual.figura.criarEsquema(def).montar(el, opcoes);
    },
  });
})();
