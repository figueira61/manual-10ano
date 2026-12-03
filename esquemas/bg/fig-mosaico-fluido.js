globalThis.Manual = globalThis.Manual || {};
Manual.esquemas = Manual.esquemas || {};

// Figura explodida do modelo do mosaico fluido (corte da membrana, esquema sem escala): bicamada de fosfolípidos com
// as cabeças (círculos) viradas para os meios aquosos e as caudas para o interior, proteínas, colesterol e glicocálix.
(function () {
  const caminho = (pts, fechar) => pts.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join(' ') + (fechar ? ' Z' : '');
  const T = 'var(--texto)';
  const TRACO = { fill: 'none', 'stroke-linejoin': 'round', 'stroke-linecap': 'round' };
  const XS = []; // posições (x) dos fosfolípidos (sem os que as proteínas de membrana tapam)
  for (let k = 0; k < 23; k++) {
    const x = 14 + 12 * k;
    if ((x >= 78 && x <= 108) || (x >= 226 && x <= 254)) continue;
    XS.push(x);
  }
  const Y_CIMA = 70; const Y_BAIXO = 150;

  const cabecas = (g, cs) => {
    for (const x of XS) {
      g.appendChild(cs('circle', { cx: x, cy: Y_CIMA, r: 5, fill: 'var(--cor-2)', 'fill-opacity': 0.85, stroke: T, 'stroke-width': 1 }));
      g.appendChild(cs('circle', { cx: x, cy: Y_BAIXO, r: 5, fill: 'var(--cor-2)', 'fill-opacity': 0.85, stroke: T, 'stroke-width': 1 }));
    }
  };
  const caudas = (g, cs) => {
    for (const x of XS) {
      for (const dx of [-2, 2]) {
        g.appendChild(cs('path', Object.assign({}, TRACO, { d: caminho([[x + dx, Y_CIMA + 5], [x + dx, 108]]), stroke: 'var(--cor-5)', 'stroke-width': 1.5 })));
        g.appendChild(cs('path', Object.assign({}, TRACO, { d: caminho([[x + dx, Y_BAIXO - 5], [x + dx, 112]]), stroke: 'var(--cor-5)', 'stroke-width': 1.5 })));
      }
    }
  };
  const integral = (g, cs) => {
    g.appendChild(cs('rect', { x: 80, y: 54, width: 26, height: 112, rx: 10, fill: 'var(--cor-3)', 'fill-opacity': 0.7, stroke: T, 'stroke-width': 1.5 }));
  };
  const periferica = (g, cs) => {
    g.appendChild(cs('ellipse', { cx: 190, cy: 52, rx: 22, ry: 11, fill: 'var(--cor-4)', 'fill-opacity': 0.7, stroke: T, 'stroke-width': 1.5 }));
  };
  // Colesterol: o grupo OH (círculo) fica junto às cabeças polares, o anel e a cauda entre as caudas dos fosfolípidos.
  const colesterol = (g, cs) => {
    for (const [x, y, virado] of [[150, 92, false], [176, 128, true]]) {
      const v = virado ? -1 : 1;
      const py = (dy) => y + v * dy;
      g.appendChild(cs('circle', { cx: x, cy: py(-10), r: 3, fill: 'var(--cor-6)', stroke: T, 'stroke-width': 1 }));
      g.appendChild(cs('path', Object.assign({}, TRACO, { d: caminho([[x - 4, py(-6)], [x + 4, py(-6)], [x + 6, py(2)], [x, py(8)], [x - 6, py(2)]], true), stroke: 'var(--cor-6)', 'stroke-width': 1.8 })));
    }
  };
  // Cadeias de glícidos: um tronco com ramos e círculos nas pontas.
  const cadeia = (g, cs, x, y0) => {
    g.appendChild(cs('path', Object.assign({}, TRACO, { d: caminho([[x, y0], [x, y0 - 14], [x - 6, y0 - 22]]), stroke: 'var(--cor-1)', 'stroke-width': 1.5 })));
    g.appendChild(cs('path', Object.assign({}, TRACO, { d: caminho([[x, y0 - 14], [x + 6, y0 - 22]]), stroke: 'var(--cor-1)', 'stroke-width': 1.5 })));
    for (const [cx, cy] of [[x - 6, y0 - 24], [x + 6, y0 - 24], [x, y0 - 14]]) {
      g.appendChild(cs('circle', { cx, cy, r: 3, fill: 'var(--cor-1)', 'fill-opacity': 0.85, stroke: T, 'stroke-width': 0.8 }));
    }
  };
  const glicolipido = (g, cs) => { cadeia(g, cs, 134, Y_CIMA - 5); };
  const glicoproteina = (g, cs) => { cadeia(g, cs, 93, 54); };
  const canal = (g, cs) => {
    for (const x of [228, 244]) {
      g.appendChild(cs('rect', { x, y: 54, width: 12, height: 112, rx: 5, fill: 'var(--cor-3)', 'fill-opacity': 0.7, stroke: T, 'stroke-width': 1.5 }));
    }
    g.appendChild(cs('path', Object.assign({}, TRACO, { d: caminho([[242, 60], [242, 160]]), stroke: 'var(--cor-1)', 'stroke-width': 2, 'stroke-dasharray': '3 3' })));
  };

  Manual.esquemas.registar('fig-mosaico-fluido', {
    montar(el, opcoes) {
      const def = {
        titulo: 'Modelo do mosaico fluido (corte da membrana, esquema sem escala)',
        largura: 300,
        altura: 200,
        partes: [
          { id: 'cabecas', rotulo: 'Cabeça hidrofílica', descricao: 'Parte polar do fosfolípido, com fosfato, que atrai a água e fica virada para os meios aquosos, dentro e fora da célula.',
            explodir: { dx: 0, dy: -18 }, ancora: { x: 26, y: 70 }, desenhar: cabecas },
          { id: 'caudas', rotulo: 'Caudas hidrofóbicas', descricao: 'Duas cadeias de ácidos gordos, apolares, que fogem da água e ficam voltadas para o interior da bicamada.',
            explodir: { dx: 0, dy: 2 }, ancora: { x: 38, y: 100 }, desenhar: caudas },
          { id: 'integral', rotulo: 'Proteína integral', descricao: 'Proteína embutida na bicamada, muitas vezes de lado a lado, que intervém no transporte de substâncias e na receção de sinais.',
            explodir: { dx: -4, dy: 14 }, ancora: { x: 93, y: 140 }, desenhar: integral },
          { id: 'periferica', rotulo: 'Proteína periférica', descricao: 'Proteína ligada a uma das faces da membrana, sem a atravessar, que participa na sinalização e na ligação ao citoesqueleto.',
            explodir: { dx: 0, dy: -22 }, ancora: { x: 190, y: 52 }, desenhar: periferica },
          { id: 'colesterol', rotulo: 'Colesterol', descricao: 'Lípido que se intercala entre os fosfolípidos das membranas animais e regula a sua fluidez, evitando que fique demasiado rígida ou demasiado fluida.',
            explodir: { dx: 4, dy: 16 }, ancora: { x: 150, y: 94 }, desenhar: colesterol },
          { id: 'glicolipido', rotulo: 'Glicolípido', descricao: 'Lípido com uma cadeia de glícidos na face externa da membrana, que faz parte do glicocálix e intervém no reconhecimento entre células.',
            explodir: { dx: -8, dy: -26 }, ancora: { x: 134, y: 52 }, desenhar: glicolipido },
          { id: 'glicoproteina', rotulo: 'Glicoproteína', descricao: 'Proteína com uma cadeia de glícidos na face externa da membrana, que faz parte do glicocálix e atua como recetor ou marcador de reconhecimento.',
            explodir: { dx: -12, dy: -14 }, ancora: { x: 93, y: 36 }, desenhar: glicoproteina },
          { id: 'canal', rotulo: 'Proteína de canal', descricao: 'Proteína transmembranar com um poro aquoso, por onde passam iões e outras moléculas por difusão facilitada, sem gasto de energia.',
            explodir: { dx: 10, dy: 14 }, ancora: { x: 236, y: 140 }, desenhar: canal },
        ],
      };
      return Manual.figura.criarEsquema(def).montar(el, opcoes);
    },
  });
})();
