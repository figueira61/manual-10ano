globalThis.Manual = globalThis.Manual || {};
Manual.esquemas = Manual.esquemas || {};

// Figura explodida de uma célula vegetal (esquema ilustrativo, sem escala). Os textos da membrana, do citoplasma, do RE,
// do Golgi, da mitocôndria e dos ribossomas são iguais aos da célula animal (fig-celula-animal.js): o teste garante que
// não se afastam.
(function () {
  const caminho = (pts, fechar) => pts.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join(' ') + (fechar ? ' Z' : '');
  const T = 'var(--texto)';
  const TRACO = { fill: 'none', 'stroke-linejoin': 'round', 'stroke-linecap': 'round' };

  const parede = (g, cs) => {
    g.appendChild(cs('rect', { x: 6, y: 6, width: 288, height: 228, rx: 4, fill: 'none', stroke: 'var(--cor-5)', 'stroke-width': 6 }));
  };
  const membrana = (g, cs) => {
    g.appendChild(cs('rect', { x: 13, y: 13, width: 274, height: 214, rx: 6, fill: 'none', stroke: T, 'stroke-width': 1.5 }));
  };
  const citoplasma = (g, cs) => {
    g.appendChild(cs('rect', { x: 14, y: 14, width: 272, height: 212, rx: 6, fill: 'var(--cor-2)', 'fill-opacity': 0.14, stroke: 'none' }));
  };
  const involucro = (g, cs) => {
    g.appendChild(cs('circle', { cx: 225, cy: 78, r: 30, fill: 'var(--cor-4)', 'fill-opacity': 0.3, stroke: T, 'stroke-width': 2 }));
    g.appendChild(cs('circle', { cx: 225, cy: 78, r: 26, fill: 'none', stroke: T, 'stroke-width': 1, 'stroke-dasharray': '3 3' }));
  };
  const nucleolo = (g, cs) => {
    g.appendChild(cs('circle', { cx: 229, cy: 74, r: 8, fill: 'var(--cor-4)', 'fill-opacity': 0.85, stroke: T, 'stroke-width': 1 }));
  };
  const reRugoso = (g, cs) => {
    for (const x of [150, 162, 174]) {
      g.appendChild(cs('path', Object.assign({}, TRACO, { d: caminho([[x, 26], [x + 6, 38], [x, 50], [x + 6, 62]]), stroke: 'var(--cor-3)', 'stroke-width': 3 })));
      for (const y of [32, 44, 56]) g.appendChild(cs('circle', { cx: x + 8, cy: y, r: 1.8, fill: T, stroke: 'none' }));
    }
  };
  const reLiso = (g, cs) => {
    for (const y of [130, 142]) {
      g.appendChild(cs('path', Object.assign({}, TRACO, { d: caminho([[190, y], [205, y - 6], [220, y], [235, y - 6], [250, y], [265, y - 6]]), stroke: 'var(--cor-3)', 'stroke-width': 3 })));
    }
    for (const x of [205, 235]) g.appendChild(cs('path', Object.assign({}, TRACO, { d: caminho([[x, 124], [x, 142]]), stroke: 'var(--cor-3)', 'stroke-width': 3 })));
  };
  const golgi = (g, cs) => {
    for (let k = 0; k < 4; k++) {
      const y = 172 + k * 9;
      g.appendChild(cs('path', Object.assign({}, TRACO, { d: caminho([[212, y], [225, y - 4], [255, y - 4], [268, y]]), stroke: 'var(--cor-6)', 'stroke-width': 3.5 })));
    }
  };
  const mitocondria = (g, cs) => {
    for (const [cx, cy, rx, ry] of [[175, 205, 24, 11], [240, 214, 16, 8]]) {
      g.appendChild(cs('ellipse', { cx, cy, rx, ry, fill: 'var(--cor-5)', 'fill-opacity': 0.6, stroke: T, 'stroke-width': 1.5 }));
      const a = cx - rx * 0.6; const b = cx + rx * 0.6; const h = ry * 0.6;
      g.appendChild(cs('path', Object.assign({}, TRACO, { d: caminho([[a, cy - h], [a + (b - a) / 4, cy + h], [a + (b - a) / 2, cy - h], [a + 3 * (b - a) / 4, cy + h], [b, cy - h]]), stroke: T, 'stroke-width': 1 })));
    }
  };
  const ribossomas = (g, cs) => {
    for (const [cx, cy] of [[168, 92], [160, 125], [178, 160], [150, 175], [200, 168]]) {
      g.appendChild(cs('circle', { cx, cy, r: 2.5, fill: T, stroke: 'none' }));
    }
  };
  const vacuolo = (g, cs) => {
    g.appendChild(cs('rect', { x: 30, y: 70, width: 110, height: 120, rx: 26, fill: 'var(--cor-1)', 'fill-opacity': 0.35, stroke: 'var(--cor-1)', 'stroke-width': 1.5 }));
  };
  const cloroplasto = (g, cs) => {
    for (const [cx, cy, rx, ry] of [[62, 42, 26, 13], [60, 210, 24, 11]]) {
      g.appendChild(cs('ellipse', { cx, cy, rx, ry, fill: 'var(--cor-3)', 'fill-opacity': 0.6, stroke: T, 'stroke-width': 1.5 }));
      for (const dx of [-12, 0, 12]) g.appendChild(cs('rect', { x: cx + dx - 4, y: cy - 3, width: 8, height: 6, rx: 1.5, fill: 'var(--cor-3)', 'fill-opacity': 0.95, stroke: T, 'stroke-width': 0.8 }));
    }
  };
  const plasmodesmos = (g, cs) => {
    for (const y of [112, 186]) {
      g.appendChild(cs('rect', { x: 282, y, width: 15, height: 8, rx: 3, fill: 'var(--cor-6)', 'fill-opacity': 0.75, stroke: T, 'stroke-width': 1.2 }));
      g.appendChild(cs('path', Object.assign({}, TRACO, { d: caminho([[285, y + 4], [294, y + 4]]), stroke: T, 'stroke-width': 1 })));
    }
  };

  Manual.esquemas.registar('fig-celula-vegetal', {
    montar(el, opcoes) {
      const def = {
        titulo: 'Célula vegetal (esquema, sem escala)',
        largura: 300,
        altura: 240,
        partes: [
          { id: 'membrana', rotulo: 'Membrana plasmática', descricao: 'Película fina de fosfolípidos e proteínas que limita a célula e controla as trocas de substâncias com o meio exterior, por ser seletivamente permeável.',
            explodir: { dx: 0, dy: 0 }, ancora: { x: 20, y: 120 }, desenhar: membrana },
          { id: 'citoplasma', rotulo: 'Citoplasma', descricao: 'Conteúdo da célula entre a membrana e o núcleo: o citosol, meio gelatinoso, e os organelos nele mergulhados.',
            explodir: { dx: 0, dy: 0 }, ancora: { x: 100, y: 40 }, desenhar: citoplasma },
          { id: 'involucro', rotulo: 'Invólucro nuclear', descricao: 'Dupla membrana com poros que separa o material genético do citoplasma e regula as substâncias que entram e saem do núcleo.',
            explodir: { dx: 20, dy: -8 }, ancora: { x: 225, y: 52 }, desenhar: involucro },
          { id: 'nucleolo', rotulo: 'Nucléolo', descricao: 'Zona densa no interior do núcleo, sem membrana, onde se produzem as subunidades dos ribossomas.',
            explodir: { dx: 16, dy: 12 }, ancora: { x: 229, y: 74 }, desenhar: nucleolo },
          { id: 're-rugoso', rotulo: 'RE rugoso', descricao: 'Rede de sacos achatados cobertos de ribossomas, onde se sintetizam e se transportam proteínas.',
            explodir: { dx: -4, dy: -16 }, ancora: { x: 162, y: 44 }, desenhar: reRugoso },
          { id: 're-liso', rotulo: 'RE liso', descricao: 'Rede de tubos sem ribossomas, onde se sintetizam lípidos e se desintoxica a célula.',
            explodir: { dx: 14, dy: 0 }, ancora: { x: 228, y: 136 }, desenhar: reLiso },
          { id: 'golgi', rotulo: 'Complexo de Golgi', descricao: 'Pilha de sacos achatados que modifica, armazena e empacota proteínas e lípidos em vesículas, para serem exportados ou usados na célula.',
            explodir: { dx: 10, dy: 14 }, ancora: { x: 240, y: 185 }, desenhar: golgi },
          { id: 'mitocondria', rotulo: 'Mitocôndria', descricao: 'Organelo com duas membranas onde ocorre a maior parte da respiração aeróbia (as etapas depois da glicólise), que liberta a energia dos nutrientes e a guarda em ATP.',
            explodir: { dx: -6, dy: 16 }, ancora: { x: 175, y: 205 }, desenhar: mitocondria },
          { id: 'ribossomas', rotulo: 'Ribossomas', descricao: 'Pequenos organelos sem membrana, formados por RNA e proteínas, onde se faz a síntese de proteínas.',
            explodir: { dx: 0, dy: 8 }, ancora: { x: 160, y: 125 }, desenhar: ribossomas },
          { id: 'parede', rotulo: 'Parede celulósica', descricao: 'Revestimento rígido de celulose, por fora da membrana, que dá forma e proteção à célula e impede que rebente em meio hipotónico.',
            explodir: { dx: 0, dy: -8 }, ancora: { x: 110, y: 8 }, desenhar: parede },
          { id: 'vacuolo', rotulo: 'Vacúolo hídrico', descricao: 'Grande vesícula cheia de água e de substâncias dissolvidas, que armazena reservas e mantém a célula túrgida.',
            explodir: { dx: -22, dy: 6 }, ancora: { x: 85, y: 130 }, desenhar: vacuolo },
          { id: 'cloroplasto', rotulo: 'Cloroplasto', descricao: 'Organelo com duas membranas e clorofila, onde ocorre a fotossíntese.',
            explodir: { dx: -20, dy: -14 }, ancora: { x: 62, y: 42 }, desenhar: cloroplasto },
          { id: 'plasmodesmos', rotulo: 'Plasmodesmos', descricao: 'Pequenos canais que atravessam as paredes de células vizinhas e ligam os seus citoplasmas, permitindo a passagem de substâncias.',
            explodir: { dx: 0, dy: 0 }, ancora: { x: 289, y: 116 }, desenhar: plasmodesmos },
        ],
      };
      return Manual.figura.criarEsquema(def).montar(el, opcoes);
    },
  });
})();
