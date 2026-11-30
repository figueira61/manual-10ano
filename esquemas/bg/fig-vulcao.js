globalThis.Manual = globalThis.Manual || {};
Manual.esquemas = Manual.esquemas || {};

// Figura explodida de um vulcão em corte (esquema ilustrativo, sem escala). O solo fica em y = 170; o cone principal
// vai de (40, 170) a (270, 170), com o bordo da cratera em y = 62. A chaminé principal liga a câmara magmática ao fundo
// da cratera; a secundária sai da câmara e chega ao cone adventício, no flanco direito (onde está também a fumarola);
// a escoada de lava desce pelo flanco esquerdo e a nuvem de piroclastos sobe da cratera.
(function () {
  const r2 = (v) => Math.round(v * 100) / 100;
  const caminho = (pts, fechar) => pts.map((p, i) => (i ? 'L' : 'M') + r2(p[0]) + ' ' + r2(p[1])).join(' ') + (fechar ? ' Z' : '');
  const TRACO = { fill: 'none', 'stroke-width': 2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' };
  const SOLO = 170;
  const CAMARA = { cx: 150, cy: 196, rx: 58, ry: 16 };
  // Flancos do cone principal (t = 0 no bordo da cratera, t = 1 no sopé).
  const flancoEsq = (t) => [125 - 85 * t, 62 + 108 * t];
  const flancoDir = (t) => [175 + 95 * t, 62 + 108 * t];
  const ADV = { base0: flancoDir(0.36), cume: [[219, 90], [225, 90]], base1: flancoDir(0.6) };

  // Fundo (não é uma peça): rochas da crosta por baixo do vulcão e a linha do solo.
  const fundo = (g, cs) => {
    g.appendChild(cs('rect', { class: 'substrato', x: 4, y: SOLO, width: 292, height: 50, fill: 'var(--texto-suave)', 'fill-opacity': 0.12, stroke: 'none' }));
    g.appendChild(cs('path', Object.assign({}, TRACO, { d: caminho([[4, SOLO], [296, SOLO]]), stroke: 'var(--texto)', 'stroke-width': 1.5 })));
  };
  // Cone vulcânico: edifício principal, com o entalhe da cratera.
  const cone = (g, cs) => {
    g.appendChild(cs('path', { class: 'cone', d: caminho([[40, SOLO], [125, 62], [138, 74], [162, 74], [175, 62], [270, SOLO]], true), fill: 'var(--cor-5)', 'fill-opacity': 0.45, stroke: 'var(--texto)', 'stroke-width': 1.5, 'stroke-linejoin': 'round' }));
    // camadas alternadas de lava e piroclastos no interior do cone
    for (const t of [0.45, 0.72]) {
      const a = flancoEsq(t); const b = flancoDir(t);
      g.appendChild(cs('path', Object.assign({}, TRACO, { d: caminho([[a[0] + 4, a[1]], [138, a[1] - 14], [162, a[1] - 14], [b[0] - 4, b[1]]]), stroke: 'var(--texto-suave)', 'stroke-width': 1, 'stroke-dasharray': '4 3' })));
    }
  };
  // Cone adventício: pequeno cone no flanco direito, com uma cratera pequena no cimo.
  const coneAdventicio = (g, cs) => {
    g.appendChild(cs('path', { class: 'cone-adventicio', d: caminho([ADV.base0, ADV.cume[0], [222, 93], ADV.cume[1], ADV.base1], true), fill: 'var(--cor-5)', 'fill-opacity': 0.7, stroke: 'var(--texto)', 'stroke-width': 1.5, 'stroke-linejoin': 'round' }));
  };
  // Câmara magmática: reservatório de magma por baixo do vulcão.
  const camara = (g, cs) => {
    g.appendChild(cs('ellipse', Object.assign({ class: 'camara' }, CAMARA, { fill: 'var(--cor-2)', 'fill-opacity': 0.85, stroke: 'var(--texto)', 'stroke-width': 1.5 })));
  };
  // Chaminé principal: da câmara (y = 188, dentro da elipse) ao fundo da cratera (y = 74).
  const chaminePrincipal = (g, cs) => {
    g.appendChild(cs('path', { class: 'chamine-principal', d: caminho([[145, 74], [155, 74], [155, 188], [145, 188]], true), fill: 'var(--cor-2)', 'fill-opacity': 0.9, stroke: 'var(--texto)', 'stroke-width': 1 }));
  };
  // Chaminé secundária: da câmara até à cratera do cone adventício.
  const chamineSecundaria = (g, cs) => {
    g.appendChild(cs('path', { class: 'chamine-secundaria', d: caminho([[181, 190], [224, 92], [218, 92], [175, 190]], true), fill: 'var(--cor-2)', 'fill-opacity': 0.9, stroke: 'var(--texto)', 'stroke-width': 1 }));
  };
  // Cratera: abertura em funil no topo da chaminé principal.
  const cratera = (g, cs) => {
    g.appendChild(cs('path', { class: 'cratera', d: caminho([[125, 62], [138, 74], [162, 74], [175, 62]], true), fill: 'var(--cor-2)', 'fill-opacity': 0.3, stroke: 'var(--texto)', 'stroke-width': 2, 'stroke-linejoin': 'round' }));
  };
  // Escoada de lava: faixa sobre o flanco esquerdo (normal para fora (−0,786; −0,619)), que se espalha no sopé.
  const lava = (g, cs) => {
    const ts = [0.02, 0.25, 0.5, 0.75, 0.97];
    const n = [-0.786, -0.619];
    const dentro = ts.map(flancoEsq);
    const fora = ts.map((t) => { const p = flancoEsq(t); return [p[0] + 4 * n[0], p[1] + 4 * n[1]]; }).reverse();
    g.appendChild(cs('path', { class: 'lava', d: caminho(dentro.concat([[40, SOLO], [14, SOLO], [14, SOLO - 4], [36, SOLO - 4]], fora), true), fill: 'var(--cor-6)', 'fill-opacity': 0.85, stroke: 'var(--texto)', 'stroke-width': 1, 'stroke-linejoin': 'round' }));
  };
  // Nuvem de piroclastos: cinzas por cima da cratera, com alguns fragmentos maiores (bombas).
  const nuvem = (g, cs) => {
    for (const [cx, cy, r] of [[132, 38, 12], [150, 27, 15], [170, 36, 12], [150, 47, 9]]) {
      g.appendChild(cs('circle', { class: 'piroclastos', cx, cy, r, fill: 'var(--texto-suave)', 'fill-opacity': 0.55, stroke: 'var(--texto)', 'stroke-width': 0.8 }));
    }
    for (const [cx, cy] of [[112, 46], [118, 22], [190, 26], [186, 50], [150, 6]]) {
      g.appendChild(cs('circle', { cx, cy, r: 2.2, fill: 'var(--texto)', stroke: 'none' }));
    }
  };
  // Fumarola: saída de gases numa fenda do flanco direito, perto do sopé.
  const fumarola = (g, cs) => {
    const v = flancoDir(0.85);
    g.appendChild(cs('path', Object.assign({}, TRACO, { d: caminho([[v[0] - 2, v[1] + 1], [v[0] - 6, v[1] + 10]]), stroke: 'var(--texto)', 'stroke-width': 1.5 })));
    g.appendChild(cs('circle', { cx: r2(v[0]), cy: r2(v[1]), r: 2.2, fill: 'var(--texto)', stroke: 'none' }));
    for (const dx of [0, 7]) {
      const p0 = [v[0] + dx, v[1] - 3];
      g.appendChild(cs('path', Object.assign({ class: 'fumarola-gases' }, TRACO, { d: caminho([p0, [p0[0] + 5, p0[1] - 6], [p0[0] + 1, p0[1] - 12], [p0[0] + 7, p0[1] - 18], [p0[0] + 3, p0[1] - 24]]), stroke: 'var(--texto-suave)', 'stroke-width': 1.5 })));
    }
  };

  Manual.esquemas.registar('fig-vulcao', {
    montar(el, opcoes) {
      const def = {
        titulo: 'Vulcão em corte (esquema, sem escala)',
        largura: 300,
        altura: 225,
        fundo,
        partes: [
          { id: 'cone', rotulo: 'Cone vulcânico', descricao: 'Edifício vulcânico principal, à superfície, formado pela acumulação de camadas de lava e de piroclastos expelidos em erupções sucessivas, à volta da chaminé principal. A forma depende do tipo de atividade: as erupções efusivas, de lavas fluidas, dão cones baixos e largos; as explosivas, de lavas viscosas, dão cones mais altos e íngremes.',
            explodir: { dx: 0, dy: 0 }, ancora: { x: 96, y: 140 }, desenhar: cone },
          { id: 'cone-adventicio', rotulo: 'Cone adventício', descricao: 'Cone mais pequeno, formado no flanco do cone principal, onde chega uma chaminé secundária. Também se chama cone secundário ou parasita.',
            explodir: { dx: 24, dy: -10 }, ancora: { x: 224, y: 106 }, desenhar: coneAdventicio },
          { id: 'camara', rotulo: 'Câmara magmática', descricao: 'Reservatório de magma no interior da crosta, por baixo do vulcão. O magma sobe porque é menos denso do que as rochas à volta e por causa da pressão dos gases dissolvidos.',
            explodir: { dx: 0, dy: 26 }, ancora: { x: 118, y: 198 }, desenhar: camara },
          { id: 'chamine-principal', rotulo: 'Chaminé principal', descricao: 'Conduta por onde o magma sobe da câmara magmática até à cratera, no topo do cone vulcânico.',
            explodir: { dx: 0, dy: 12 }, ancora: { x: 150, y: 132 }, desenhar: chaminePrincipal },
          { id: 'chamine-secundaria', rotulo: 'Chaminé secundária', descricao: 'Conduta que parte da câmara magmática e leva o magma até ao flanco do vulcão, onde se forma um cone adventício.',
            explodir: { dx: 14, dy: 14 }, ancora: { x: 196, y: 150 }, desenhar: chamineSecundaria },
          { id: 'cratera', rotulo: 'Cratera', descricao: 'Abertura em forma de funil no topo da chaminé principal, por onde saem a lava, os piroclastos e os gases.',
            explodir: { dx: 0, dy: -16 }, ancora: { x: 150, y: 66 }, desenhar: cratera },
          { id: 'lava', rotulo: 'Escoada de lava', descricao: 'Lava (magma que chegou à superfície e perdeu parte dos gases) que corre pelo flanco do vulcão e, ao arrefecer, forma rochas magmáticas extrusivas, como o basalto. As lavas básicas, pouco viscosas, formam escoadas mais longas.',
            explodir: { dx: -16, dy: -6 }, ancora: { x: 77, y: 114 }, desenhar: lava },
          { id: 'piroclastos', rotulo: 'Nuvem de piroclastos', descricao: 'Fragmentos de lava e de rocha projetados na erupção, com os gases: cinzas (os mais finos), lapilli e bombas vulcânicas (os maiores). É mais abundante nas erupções explosivas, de lavas ácidas e viscosas.',
            explodir: { dx: 0, dy: -24 }, ancora: { x: 150, y: 27 }, desenhar: nuvem },
          { id: 'fumarola', rotulo: 'Fumarola', descricao: 'Saída de gases e de vapor de água, a temperatura elevada, por fendas do solo: é uma manifestação de vulcanismo secundário, como os géiseres e as nascentes termais.',
            explodir: { dx: 22, dy: 4 }, ancora: { x: 272, y: 136 }, desenhar: fumarola },
        ],
      };
      return Manual.figura.criarEsquema(def).montar(el, opcoes);
    },
  });
})();
