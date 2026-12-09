globalThis.Manual = globalThis.Manual || {};
Manual.esquemas = Manual.esquemas || {};

// Figura explodida do coração de um anfíbio (esquema ilustrativo, sem escala): 3 cavidades, duas aurículas e um
// ventrículo onde os dois tipos de sangue se misturam. Direita e esquerda são as do animal (na figura, a direita do
// animal fica à esquerda de quem olha). Os vasos e as setas do sentido do sangue são decoração fixa.
(function () {
  const T = 'var(--texto)';
  const V = 'var(--cor-1)';
  const A = 'var(--cor-2)';

  const seta = (g, cs, x1, y1, x2, y2, cor, w) => {
    const d = Math.hypot(x2 - x1, y2 - y1); const ux = (x2 - x1) / d; const uy = (y2 - y1) / d;
    const bx = x2 - 9 * ux; const by = y2 - 9 * uy;
    g.appendChild(cs('line', { x1, y1, x2: bx, y2: by, stroke: cor, 'stroke-width': w, 'stroke-linecap': 'round' }));
    g.appendChild(cs('path', { d: 'M' + x2 + ' ' + y2 + ' L' + (bx - 5 * uy) + ' ' + (by + 5 * ux) + ' L' + (bx + 5 * uy) + ' ' + (by - 5 * ux) + ' Z', fill: cor, stroke: 'none' }));
  };
  const texto = (g, cs, x, y, t, ancora) => {
    const e = cs('text', { x, y, 'font-size': 10, fill: T, 'text-anchor': ancora || 'start' });
    e.textContent = t;
    g.appendChild(e);
  };
  const fundo = (g, cs) => {
    seta(g, cs, 30, 30, 68, 56, V, 5);
    texto(g, cs, 4, 20, 'veias cavas');
    seta(g, cs, 270, 30, 232, 56, A, 5);
    texto(g, cs, 296, 20, 'veias pulmonares', 'end');
    seta(g, cs, 100, 100, 106, 122, V, 4);
    seta(g, cs, 200, 100, 194, 122, A, 4);
    seta(g, cs, 232, 165, 292, 165, 'var(--cor-3)', 5);
    texto(g, cs, 244, 128, 'aorta e');
    texto(g, cs, 244, 140, 'artérias');
    texto(g, cs, 244, 152, 'pulmonares');
  };
  const auriculaDireita = (g, cs) => {
    g.appendChild(cs('ellipse', { cx: 100, cy: 70, rx: 42, ry: 28, fill: V, 'fill-opacity': 0.45, stroke: T, 'stroke-width': 2 }));
  };
  const auriculaEsquerda = (g, cs) => {
    g.appendChild(cs('ellipse', { cx: 200, cy: 70, rx: 42, ry: 28, fill: A, 'fill-opacity': 0.45, stroke: T, 'stroke-width': 2 }));
  };
  const ventriculo = (g, cs) => {
    g.appendChild(cs('ellipse', { cx: 150, cy: 162, rx: 80, ry: 42, fill: 'var(--cor-3)', 'fill-opacity': 0.4, stroke: T, 'stroke-width': 2.5 }));
    // mistura dos dois tipos de sangue
    [[112, 150, V], [188, 150, A], [130, 172, A], [170, 172, V], [150, 160, V], [150, 182, A], [128, 156, V], [172, 156, A]].forEach(([cx, cy, cor]) => {
      g.appendChild(cs('circle', { cx, cy, r: 5, fill: cor, 'fill-opacity': 0.85, stroke: 'none' }));
    });
  };

  Manual.esquemas.registar('fig-coracao-anfibio', {
    montar(el, opcoes) {
      const def = {
        titulo: 'Coração de anfíbio, com três cavidades (esquema, sem escala)',
        largura: 300,
        altura: 220,
        fundo,
        partes: [
          { id: 'auricula-direita', rotulo: 'Aurícula direita', descricao: 'Cavidade que recebe o sangue venoso vindo do corpo pelas veias cavas (o da pele, já oxigenado, chega também por aqui) e o envia para o ventrículo.',
            explodir: { dx: -14, dy: -16 }, ancora: { x: 90, y: 68 }, desenhar: auriculaDireita },
          { id: 'auricula-esquerda', rotulo: 'Aurícula esquerda', descricao: 'Cavidade que recebe o sangue arterial vindo dos pulmões, pelas veias pulmonares, e o envia para o ventrículo.',
            explodir: { dx: 14, dy: -16 }, ancora: { x: 210, y: 68 }, desenhar: auriculaEsquerda },
          { id: 'ventriculo', rotulo: 'Ventrículo', descricao: 'Única cavidade de saída: o sangue venoso e o arterial misturam-se um pouco aqui, por isso a circulação é dupla incompleta.',
            explodir: { dx: 0, dy: 16 }, ancora: { x: 150, y: 190 }, desenhar: ventriculo },
        ],
      };
      return Manual.figura.criarEsquema(def).montar(el, opcoes);
    },
  });
})();
