globalThis.Manual = globalThis.Manual || {};
Manual.esquemas = Manual.esquemas || {};

// Figura explodida do coração de um mamífero (esquema ilustrativo, sem escala): 4 cavidades, duas aurículas e dois
// ventrículos, sem mistura de sangue. Direita e esquerda são as do animal (na figura, a direita do animal fica à
// esquerda de quem olha).
(function () {
  const T = 'var(--texto)';

  const auriculaDireita = (g, cs) => {
    g.appendChild(cs('ellipse', { cx: 82, cy: 52, rx: 50, ry: 30, fill: 'var(--cor-1)', 'fill-opacity': 0.45, stroke: T, 'stroke-width': 2 }));
  };
  const auriculaEsquerda = (g, cs) => {
    g.appendChild(cs('ellipse', { cx: 218, cy: 52, rx: 50, ry: 30, fill: 'var(--cor-2)', 'fill-opacity': 0.45, stroke: T, 'stroke-width': 2 }));
  };
  const ventriculoDireito = (g, cs) => {
    g.appendChild(cs('ellipse', { cx: 92, cy: 150, rx: 58, ry: 56, fill: 'var(--cor-1)', 'fill-opacity': 0.75, stroke: T, 'stroke-width': 2.5 }));
  };
  const ventriculoEsquerdo = (g, cs) => {
    g.appendChild(cs('ellipse', { cx: 208, cy: 150, rx: 58, ry: 56, fill: 'var(--cor-2)', 'fill-opacity': 0.75, stroke: T, 'stroke-width': 4 }));
  };

  Manual.esquemas.registar('fig-coracao-mamifero', {
    montar(el, opcoes) {
      const def = {
        titulo: 'Coração de mamífero, com quatro cavidades (esquema, sem escala)',
        largura: 300,
        altura: 220,
        partes: [
          { id: 'auricula-direita', rotulo: 'Aurícula direita', descricao: 'Recebe o sangue venoso vindo do corpo, pelas veias cavas, e envia-o para o ventrículo direito.',
            explodir: { dx: -14, dy: -16 }, ancora: { x: 66, y: 48 }, desenhar: auriculaDireita },
          { id: 'auricula-esquerda', rotulo: 'Aurícula esquerda', descricao: 'Recebe o sangue arterial vindo dos pulmões, pelas veias pulmonares, e envia-o para o ventrículo esquerdo.',
            explodir: { dx: 14, dy: -16 }, ancora: { x: 234, y: 48 }, desenhar: auriculaEsquerda },
          { id: 'ventriculo-direito', rotulo: 'Ventrículo direito', descricao: 'Bombeia o sangue venoso para os pulmões pela artéria pulmonar, que sai deste ventrículo e leva sangue venoso.',
            explodir: { dx: -14, dy: 16 }, ancora: { x: 80, y: 160 }, desenhar: ventriculoDireito },
          { id: 'ventriculo-esquerdo', rotulo: 'Ventrículo esquerdo', descricao: 'Bombeia o sangue arterial para todo o corpo pela aorta; tem a parede mais espessa e o sangue nunca se mistura com o do lado direito.',
            explodir: { dx: 14, dy: 16 }, ancora: { x: 220, y: 160 }, desenhar: ventriculoEsquerdo },
        ],
      };
      return Manual.figura.criarEsquema(def).montar(el, opcoes);
    },
  });
})();
