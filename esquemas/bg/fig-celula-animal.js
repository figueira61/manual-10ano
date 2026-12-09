globalThis.Manual = globalThis.Manual || {};
Manual.esquemas = Manual.esquemas || {};

// Figura explodida de uma célula animal (esquema ilustrativo, sem escala; o RE e o Golgi são simplificados).
// Os textos da membrana, do citoplasma, do RE, do Golgi, da mitocôndria e dos ribossomas são iguais aos da célula vegetal
// (fig-celula-vegetal.js): o teste garante que não se afastam.
(function () {
  const caminho = (pts, fechar) => pts.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join(' ') + (fechar ? ' Z' : '');
  const T = 'var(--texto)';
  const TRACO = { fill: 'none', 'stroke-linejoin': 'round', 'stroke-linecap': 'round' };

  const membrana = (g, cs) => {
    g.appendChild(cs('ellipse', { cx: 150, cy: 120, rx: 140, ry: 110, fill: 'none', stroke: T, 'stroke-width': 3 }));
  };
  const citoplasma = (g, cs) => {
    g.appendChild(cs('ellipse', { cx: 150, cy: 120, rx: 136, ry: 106, fill: 'var(--cor-2)', 'fill-opacity': 0.14, stroke: 'none' }));
  };
  const involucro = (g, cs) => {
    g.appendChild(cs('circle', { cx: 112, cy: 118, r: 42, fill: 'var(--cor-4)', 'fill-opacity': 0.3, stroke: T, 'stroke-width': 2 }));
    g.appendChild(cs('circle', { cx: 112, cy: 118, r: 37, fill: 'none', stroke: T, 'stroke-width': 1, 'stroke-dasharray': '3 3' }));
  };
  const nucleolo = (g, cs) => {
    g.appendChild(cs('circle', { cx: 120, cy: 114, r: 11, fill: 'var(--cor-4)', 'fill-opacity': 0.85, stroke: T, 'stroke-width': 1 }));
  };
  const reRugoso = (g, cs) => {
    for (const y of [60, 72, 84]) {
      g.appendChild(cs('path', Object.assign({}, TRACO, { d: caminho([[160, y], [185, y - 6], [210, y], [235, y - 6]]), stroke: 'var(--cor-3)', 'stroke-width': 3 })));
      for (const x of [172, 197, 222]) g.appendChild(cs('circle', { cx: x, cy: y - 6, r: 1.8, fill: T, stroke: 'none' }));
    }
  };
  const reLiso = (g, cs) => {
    for (const y of [105, 120]) {
      g.appendChild(cs('path', Object.assign({}, TRACO, { d: caminho([[165, y], [180, y - 8], [195, y], [210, y - 8], [225, y]]), stroke: 'var(--cor-3)', 'stroke-width': 3 })));
    }
    for (const x of [180, 210]) g.appendChild(cs('path', Object.assign({}, TRACO, { d: caminho([[x, 97], [x, 120]]), stroke: 'var(--cor-3)', 'stroke-width': 3 })));
  };
  const golgi = (g, cs) => {
    for (let k = 0; k < 4; k++) {
      const y = 184 + k * 9;
      g.appendChild(cs('path', Object.assign({}, TRACO, { d: caminho([[95, y], [108, y - 4], [140, y - 4], [153, y]]), stroke: 'var(--cor-6)', 'stroke-width': 3.5 })));
    }
  };
  const mitocondria = (g, cs) => {
    for (const [cx, cy, rx, ry] of [[200, 200, 24, 12], [235, 165, 18, 9]]) {
      g.appendChild(cs('ellipse', { cx, cy, rx, ry, fill: 'var(--cor-5)', 'fill-opacity': 0.6, stroke: T, 'stroke-width': 1.5 }));
      const a = cx - rx * 0.6; const b = cx + rx * 0.6; const h = ry * 0.6;
      g.appendChild(cs('path', Object.assign({}, TRACO, { d: caminho([[a, cy - h], [a + (b - a) / 4, cy + h], [a + (b - a) / 2, cy - h], [a + 3 * (b - a) / 4, cy + h], [b, cy - h]]), stroke: T, 'stroke-width': 1 })));
    }
  };
  const lisossoma = (g, cs) => {
    for (const [cx, cy, r] of [[48, 158, 9], [58, 182, 7]]) {
      g.appendChild(cs('circle', { cx, cy, r, fill: 'var(--cor-1)', 'fill-opacity': 0.6, stroke: T, 'stroke-width': 1.5 }));
      g.appendChild(cs('circle', { cx: cx - 2, cy: cy - 1, r: 1.3, fill: T, stroke: 'none' }));
      g.appendChild(cs('circle', { cx: cx + 2, cy: cy + 2, r: 1.3, fill: T, stroke: 'none' }));
    }
  };
  const ribossomas = (g, cs) => {
    for (const [cx, cy] of [[172, 152], [188, 135], [212, 172], [255, 128], [100, 40], [34, 112], [168, 178]]) {
      g.appendChild(cs('circle', { cx, cy, r: 2.5, fill: T, stroke: 'none' }));
    }
  };
  const centriolos = (g, cs) => {
    g.appendChild(cs('rect', { x: 56, y: 48, width: 22, height: 8, rx: 3, fill: 'var(--cor-2)', 'fill-opacity': 0.7, stroke: T, 'stroke-width': 1.2 }));
    g.appendChild(cs('rect', { x: 66, y: 60, width: 8, height: 22, rx: 3, fill: 'var(--cor-2)', 'fill-opacity': 0.7, stroke: T, 'stroke-width': 1.2 }));
  };

  Manual.esquemas.registar('fig-celula-animal', {
    montar(el, opcoes) {
      const def = {
        titulo: 'Célula animal (esquema, sem escala)',
        largura: 300,
        altura: 240,
        partes: [
          { id: 'membrana', rotulo: 'Membrana plasmática', descricao: 'Película fina de fosfolípidos e proteínas que limita a célula e controla as trocas de substâncias com o meio exterior, por ser seletivamente permeável.',
            explodir: { dx: 0, dy: 0 }, ancora: { x: 150, y: 10 }, desenhar: membrana },
          { id: 'citoplasma', rotulo: 'Citoplasma', descricao: 'Conteúdo da célula entre a membrana e o núcleo: o citosol, meio gelatinoso, e os organelos nele mergulhados.',
            explodir: { dx: 0, dy: 0 }, ancora: { x: 130, y: 52 }, desenhar: citoplasma },
          { id: 'involucro', rotulo: 'Invólucro nuclear', descricao: 'Dupla membrana com poros que separa o material genético do citoplasma e regula as substâncias que entram e saem do núcleo.',
            explodir: { dx: -22, dy: -6 }, ancora: { x: 80, y: 90 }, desenhar: involucro },
          { id: 'nucleolo', rotulo: 'Nucléolo', descricao: 'Zona densa no interior do núcleo, sem membrana, onde se produzem as subunidades dos ribossomas.',
            explodir: { dx: -16, dy: 6 }, ancora: { x: 120, y: 114 }, desenhar: nucleolo },
          { id: 're-rugoso', rotulo: 'RE rugoso', descricao: 'Rede de sacos achatados cobertos de ribossomas, onde se sintetizam e se transportam proteínas.',
            explodir: { dx: 26, dy: -22 }, ancora: { x: 198, y: 70 }, desenhar: reRugoso },
          { id: 're-liso', rotulo: 'RE liso', descricao: 'Rede de tubos sem ribossomas, onde se sintetizam lípidos e se desintoxica a célula.',
            explodir: { dx: 30, dy: 2 }, ancora: { x: 195, y: 112 }, desenhar: reLiso },
          { id: 'golgi', rotulo: 'Complexo de Golgi', descricao: 'Pilha de sacos achatados que modifica, armazena e empacota proteínas e lípidos em vesículas, para serem exportados ou usados na célula.',
            explodir: { dx: -12, dy: 26 }, ancora: { x: 124, y: 196 }, desenhar: golgi },
          { id: 'mitocondria', rotulo: 'Mitocôndria', descricao: 'Organelo com duas membranas onde ocorre a maior parte da respiração aeróbia (as etapas depois da glicólise), que liberta a energia dos nutrientes e a guarda em ATP.',
            explodir: { dx: 24, dy: 22 }, ancora: { x: 200, y: 200 }, desenhar: mitocondria },
          { id: 'lisossoma', rotulo: 'Lisossoma', descricao: 'Vesícula com enzimas hidrolíticas que fazem a digestão intracelular de substâncias e de organelos velhos.',
            explodir: { dx: -26, dy: 16 }, ancora: { x: 48, y: 158 }, desenhar: lisossoma },
          { id: 'ribossomas', rotulo: 'Ribossomas', descricao: 'Pequenos organelos sem membrana, formados por RNA e proteínas, onde se faz a síntese de proteínas.',
            explodir: { dx: 8, dy: -12 }, ancora: { x: 172, y: 152 }, desenhar: ribossomas },
          { id: 'centriolos', rotulo: 'Centríolos', descricao: 'Par de pequenos cilindros de microtúbulos, perpendiculares entre si, que organizam o fuso acromático na divisão celular.',
            explodir: { dx: -22, dy: -20 }, ancora: { x: 66, y: 56 }, desenhar: centriolos },
        ],
      };
      return Manual.figura.criarEsquema(def).montar(el, opcoes);
    },
  });
})();
