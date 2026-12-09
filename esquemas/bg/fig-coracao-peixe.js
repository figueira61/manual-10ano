globalThis.Manual = globalThis.Manual || {};
Manual.esquemas = Manual.esquemas || {};

// Figura explodida do coração de um peixe (esquema ilustrativo, sem escala): 2 cavidades, uma aurícula e um ventrículo,
// com sangue só venoso (circulação simples).
(function () {
  const T = 'var(--texto)';

  const auricula = (g, cs) => {
    g.appendChild(cs('ellipse', { cx: 190, cy: 62, rx: 62, ry: 40, fill: 'var(--cor-1)', 'fill-opacity': 0.45, stroke: T, 'stroke-width': 2 }));
  };
  const ventriculo = (g, cs) => {
    g.appendChild(cs('ellipse', { cx: 130, cy: 148, rx: 80, ry: 58, fill: 'var(--cor-1)', 'fill-opacity': 0.75, stroke: T, 'stroke-width': 2.5 }));
  };

  Manual.esquemas.registar('fig-coracao-peixe', {
    montar(el, opcoes) {
      const def = {
        titulo: 'Coração de peixe, com duas cavidades (esquema, sem escala)',
        largura: 300,
        altura: 220,
        partes: [
          { id: 'auricula', rotulo: 'Aurícula', descricao: 'Cavidade de paredes finas que recebe o sangue venoso vindo do corpo e o envia para o ventrículo.',
            explodir: { dx: 14, dy: -18 }, ancora: { x: 205, y: 60 }, desenhar: auricula },
          { id: 'ventriculo', rotulo: 'Ventrículo', descricao: 'Cavidade de paredes musculosas que bombeia o sangue venoso para as brânquias; o sangue passa uma só vez pelo coração em cada volta (circulação simples).',
            explodir: { dx: -14, dy: 18 }, ancora: { x: 110, y: 160 }, desenhar: ventriculo },
        ],
      };
      return Manual.figura.criarEsquema(def).montar(el, opcoes);
    },
  });
})();
