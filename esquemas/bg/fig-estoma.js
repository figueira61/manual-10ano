globalThis.Manual = globalThis.Manual || {};
Manual.esquemas = Manual.esquemas || {};

// Figura explodida de um estoma visto de cima (esquema ilustrativo, sem escala): duas células-guarda, o ostíolo
// entre elas, as células anexas ao lado e os cloroplastos das células-guarda.
(function () {
  const T = 'var(--texto)';

  const guarda = (g, cs) => {
    for (const cx of [120, 180]) {
      g.appendChild(cs('ellipse', { cx, cy: 110, rx: 24, ry: 82, fill: 'var(--cor-3)', 'fill-opacity': 0.3, stroke: T, 'stroke-width': 2 }));
    }
    // parede mais espessa do lado do ostíolo
    for (const x of [143, 157]) g.appendChild(cs('line', { x1: x, y1: 60, x2: x, y2: 160, stroke: T, 'stroke-width': 4, 'stroke-linecap': 'round' }));
  };
  const ostiolo = (g, cs) => {
    g.appendChild(cs('ellipse', { cx: 150, cy: 110, rx: 4, ry: 52, fill: 'var(--cor-5)', 'fill-opacity': 0.5, stroke: T, 'stroke-width': 1, 'stroke-dasharray': '3 2' }));
  };
  const anexa = (g, cs) => {
    for (const x of [40, 204]) {
      g.appendChild(cs('rect', { x, y: 36, width: 56, height: 148, rx: 14, fill: 'var(--cor-2)', 'fill-opacity': 0.25, stroke: T, 'stroke-width': 1.5 }));
    }
  };
  const cloroplasto = (g, cs) => {
    for (const cx of [112, 188]) {
      for (const cy of [80, 105, 130]) {
        g.appendChild(cs('ellipse', { cx, cy, rx: 8, ry: 5, fill: 'var(--cor-3)', 'fill-opacity': 0.85, stroke: T, 'stroke-width': 1 }));
      }
    }
  };

  Manual.esquemas.registar('fig-estoma', {
    montar(el, opcoes) {
      const def = {
        titulo: 'Estoma visto de cima (esquema, sem escala)',
        largura: 300,
        altura: 220,
        partes: [
          { id: 'guarda', rotulo: 'Célula-guarda', descricao: 'Cada uma das duas células em forma de rim que rodeiam o ostíolo; a parede do lado do ostíolo é mais espessa e, quando a célula fica túrgida, curva-se e abre-o.',
            explodir: { dx: 0, dy: -14 }, ancora: { x: 112, y: 170 }, desenhar: guarda },
          { id: 'ostiolo', rotulo: 'Ostíolo', descricao: 'Abertura entre as células-guarda, por onde entram o CO₂ e saem o O₂ e o vapor de água.',
            explodir: { dx: 0, dy: 14 }, ancora: { x: 150, y: 96 }, desenhar: ostiolo },
          { id: 'anexa', rotulo: 'Célula anexa', descricao: 'Célula da epiderme ao lado das células-guarda, que as apoia nas trocas de água e de iões quando o estoma abre ou fecha.',
            explodir: { dx: 14, dy: 0 }, ancora: { x: 232, y: 60 }, desenhar: anexa },
          { id: 'cloroplasto', rotulo: 'Cloroplasto', descricao: 'Organelo com clorofila que existe nas células-guarda (nas outras células da epiderme não há), onde ocorre a fotossíntese.',
            explodir: { dx: -14, dy: 0 }, ancora: { x: 188, y: 80 }, desenhar: cloroplasto },
        ],
      };
      return Manual.figura.criarEsquema(def).montar(el, opcoes);
    },
  });
})();
