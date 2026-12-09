globalThis.Manual = globalThis.Manual || {};
Manual.esquemas = Manual.esquemas || {};

// Figura explodida do coração de um mamífero (esquema ilustrativo, sem escala): 4 cavidades, duas aurículas e dois
// ventrículos, sem mistura de sangue. Direita e esquerda são as do animal (na figura, a direita do animal fica à
// esquerda de quem olha). Os vasos e as setas do sentido do sangue são decoração fixa.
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
    // veias cavas -> aurícula direita -> ventrículo direito -> artéria pulmonar (sangue venoso)
    seta(g, cs, 40, 30, 90, 64, V, 5);
    texto(g, cs, 4, 20, 'veias cavas');
    seta(g, cs, 115, 107, 115, 124, V, 4);
    seta(g, cs, 76, 166, 14, 166, V, 5);
    texto(g, cs, 4, 140, 'artéria');
    texto(g, cs, 4, 152, 'pulmonar');
    // veias pulmonares -> aurícula esquerda -> ventrículo esquerdo -> aorta (sangue arterial)
    seta(g, cs, 262, 30, 232, 62, A, 5);
    texto(g, cs, 296, 20, 'veias pulmonares', 'end');
    seta(g, cs, 205, 107, 205, 124, A, 4);
    seta(g, cs, 238, 166, 292, 166, A, 5);
    texto(g, cs, 262, 152, 'aorta');
    // legenda das cores
    g.appendChild(cs('rect', { x: 104, y: 3, width: 8, height: 8, fill: V, stroke: 'none' }));
    texto(g, cs, 115, 11, 'venoso');
    g.appendChild(cs('rect', { x: 160, y: 3, width: 8, height: 8, fill: A, stroke: 'none' }));
    texto(g, cs, 171, 11, 'arterial');
  };
  const auriculaDireita = (g, cs) => {
    g.appendChild(cs('ellipse', { cx: 115, cy: 80, rx: 38, ry: 26, fill: V, 'fill-opacity': 0.45, stroke: T, 'stroke-width': 2 }));
  };
  const auriculaEsquerda = (g, cs) => {
    g.appendChild(cs('ellipse', { cx: 205, cy: 80, rx: 38, ry: 26, fill: A, 'fill-opacity': 0.45, stroke: T, 'stroke-width': 2 }));
  };
  const ventriculoDireito = (g, cs) => {
    g.appendChild(cs('ellipse', { cx: 118, cy: 163, rx: 42, ry: 42, fill: V, 'fill-opacity': 0.75, stroke: T, 'stroke-width': 2 }));
  };
  const ventriculoEsquerdo = (g, cs) => {
    // parede visivelmente mais espessa
    g.appendChild(cs('ellipse', { cx: 202, cy: 163, rx: 40, ry: 40, fill: A, 'fill-opacity': 0.75, stroke: T, 'stroke-width': 9 }));
  };

  Manual.esquemas.registar('fig-coracao-mamifero', {
    montar(el, opcoes) {
      const def = {
        titulo: 'Coração de mamífero, com quatro cavidades (esquema, sem escala)',
        largura: 300,
        altura: 220,
        fundo,
        partes: [
          { id: 'auricula-direita', rotulo: 'Aurícula direita', descricao: 'Recebe o sangue venoso vindo do corpo, pelas veias cavas, e envia-o para o ventrículo direito.',
            explodir: { dx: -14, dy: -16 }, ancora: { x: 105, y: 78 }, desenhar: auriculaDireita },
          { id: 'auricula-esquerda', rotulo: 'Aurícula esquerda', descricao: 'Recebe o sangue arterial vindo dos pulmões, pelas veias pulmonares, e envia-o para o ventrículo esquerdo.',
            explodir: { dx: 14, dy: -16 }, ancora: { x: 215, y: 78 }, desenhar: auriculaEsquerda },
          { id: 'ventriculo-direito', rotulo: 'Ventrículo direito', descricao: 'Bombeia o sangue venoso para os pulmões pela artéria pulmonar, que sai deste ventrículo e leva sangue venoso.',
            explodir: { dx: -14, dy: 16 }, ancora: { x: 112, y: 168 }, desenhar: ventriculoDireito },
          { id: 'ventriculo-esquerdo', rotulo: 'Ventrículo esquerdo', descricao: 'Bombeia o sangue arterial para todo o corpo pela aorta; tem a parede mais espessa e o sangue nunca se mistura com o do lado direito.',
            explodir: { dx: 14, dy: 16 }, ancora: { x: 208, y: 168 }, desenhar: ventriculoEsquerdo },
        ],
      };
      return Manual.figura.criarEsquema(def).montar(el, opcoes);
    },
  });
})();
