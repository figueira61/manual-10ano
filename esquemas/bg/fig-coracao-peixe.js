globalThis.Manual = globalThis.Manual || {};
Manual.esquemas = Manual.esquemas || {};

// Figura explodida do coração de um peixe (esquema ilustrativo, sem escala): 2 cavidades, uma aurícula e um
// ventrículo, com sangue só venoso (circulação simples). Os vasos e as setas do sentido do sangue são decoração fixa.
(function () {
  const T = 'var(--texto)';
  const V = 'var(--cor-1)';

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
    seta(g, cs, 292, 58, 222, 58, V, 5);
    texto(g, cs, 296, 46, 'do corpo', 'end');
    seta(g, cs, 150, 92, 134, 108, V, 4);
    seta(g, cs, 164, 160, 270, 172, V, 5);
    texto(g, cs, 296, 192, 'para as brânquias', 'end');
  };
  const auricula = (g, cs) => {
    g.appendChild(cs('ellipse', { cx: 170, cy: 62, rx: 44, ry: 28, fill: V, 'fill-opacity': 0.45, stroke: T, 'stroke-width': 2 }));
  };
  const ventriculo = (g, cs) => {
    g.appendChild(cs('ellipse', { cx: 110, cy: 150, rx: 62, ry: 44, fill: V, 'fill-opacity': 0.75, stroke: T, 'stroke-width': 2.5 }));
  };

  Manual.esquemas.registar('fig-coracao-peixe', {
    montar(el, opcoes) {
      const def = {
        titulo: 'Coração de peixe, com duas cavidades (esquema, sem escala)',
        largura: 300,
        altura: 220,
        fundo,
        partes: [
          { id: 'auricula', rotulo: 'Aurícula', descricao: 'Cavidade de paredes finas que recebe o sangue venoso vindo do corpo e o envia para o ventrículo.',
            explodir: { dx: 14, dy: -18 }, ancora: { x: 170, y: 60 }, desenhar: auricula },
          { id: 'ventriculo', rotulo: 'Ventrículo', descricao: 'Cavidade de paredes musculosas que bombeia o sangue venoso para as brânquias; o sangue passa uma só vez pelo coração em cada volta (circulação simples).',
            explodir: { dx: -14, dy: 18 }, ancora: { x: 100, y: 155 }, desenhar: ventriculo },
        ],
      };
      return Manual.figura.criarEsquema(def).montar(el, opcoes);
    },
  });
})();
