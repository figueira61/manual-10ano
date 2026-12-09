globalThis.Manual = globalThis.Manual || {};
Manual.esquemas = Manual.esquemas || {};

// Figura explodida do coração de um anfíbio (esquema ilustrativo, sem escala): 3 cavidades, duas aurículas e um
// ventrículo. Direita e esquerda são as do animal (na figura, a direita do animal fica à esquerda de quem olha).
(function () {
  const T = 'var(--texto)';

  const auriculaDireita = (g, cs) => {
    g.appendChild(cs('ellipse', { cx: 85, cy: 58, rx: 56, ry: 38, fill: 'var(--cor-1)', 'fill-opacity': 0.45, stroke: T, 'stroke-width': 2 }));
  };
  const auriculaEsquerda = (g, cs) => {
    g.appendChild(cs('ellipse', { cx: 215, cy: 58, rx: 56, ry: 38, fill: 'var(--cor-2)', 'fill-opacity': 0.45, stroke: T, 'stroke-width': 2 }));
  };
  const ventriculo = (g, cs) => {
    g.appendChild(cs('ellipse', { cx: 150, cy: 150, rx: 110, ry: 56, fill: 'var(--cor-3)', 'fill-opacity': 0.6, stroke: T, 'stroke-width': 2.5 }));
  };

  Manual.esquemas.registar('fig-coracao-anfibio', {
    montar(el, opcoes) {
      const def = {
        titulo: 'Coração de anfíbio, com três cavidades (esquema, sem escala)',
        largura: 300,
        altura: 220,
        partes: [
          { id: 'auricula-direita', rotulo: 'Aurícula direita', descricao: 'Cavidade que recebe o sangue venoso vindo do corpo e o envia para o ventrículo.',
            explodir: { dx: -14, dy: -16 }, ancora: { x: 70, y: 56 }, desenhar: auriculaDireita },
          { id: 'auricula-esquerda', rotulo: 'Aurícula esquerda', descricao: 'Cavidade que recebe o sangue arterial vindo dos pulmões e da pele e o envia para o ventrículo.',
            explodir: { dx: 14, dy: -16 }, ancora: { x: 230, y: 56 }, desenhar: auriculaEsquerda },
          { id: 'ventriculo', rotulo: 'Ventrículo', descricao: 'Única cavidade de saída: o sangue venoso e o arterial misturam-se um pouco aqui, por isso a circulação é dupla incompleta.',
            explodir: { dx: 0, dy: 16 }, ancora: { x: 150, y: 160 }, desenhar: ventriculo },
        ],
      };
      return Manual.figura.criarEsquema(def).montar(el, opcoes);
    },
  });
})();
