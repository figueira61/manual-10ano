globalThis.Manual = globalThis.Manual || {};
Manual.esquemas = Manual.esquemas || {};

// Figura explodida de um corte transversal de folha (esquema ilustrativo, sem escala). A página superior está em cima:
// na nervura o xilema fica do lado da página superior e o floema do lado da página inferior.
(function () {
  const T = 'var(--texto)';
  const X0 = 20, X1 = 280;

  const cuticula = (g, cs) => {
    g.appendChild(cs('rect', { x: X0, y: 12, width: X1 - X0, height: 6, rx: 3, fill: 'var(--cor-5)', 'fill-opacity': 0.6, stroke: T, 'stroke-width': 1 }));
    g.appendChild(cs('rect', { x: X0, y: 192, width: X1 - X0, height: 6, rx: 3, fill: 'var(--cor-5)', 'fill-opacity': 0.6, stroke: T, 'stroke-width': 1 }));
  };
  const faixa = (g, cs, y, h) => {
    g.appendChild(cs('rect', { x: X0, y, width: X1 - X0, height: h, fill: 'var(--cor-2)', 'fill-opacity': 0.3, stroke: T, 'stroke-width': 1 }));
    for (let x = X0 + 20; x < X1; x += 20) g.appendChild(cs('line', { x1: x, y1: y, x2: x, y2: y + h, stroke: T, 'stroke-width': 0.6 }));
  };
  const epidermeSup = (g, cs) => faixa(g, cs, 20, 22);
  const epidermeInf = (g, cs) => faixa(g, cs, 168, 22);
  const palicada = (g, cs) => {
    for (let x = X0 + 2; x + 11 <= X1; x += 13) {
      g.appendChild(cs('rect', { x, y: 44, width: 11, height: 54, rx: 4, fill: 'var(--cor-3)', 'fill-opacity': 0.6, stroke: T, 'stroke-width': 0.8 }));
    }
  };
  const lacunoso = (g, cs) => {
    for (const [cx, cy, rx, ry] of [[45, 118, 14, 10], [80, 140, 16, 11], [60, 155, 12, 8], [110, 118, 14, 10], [120, 150, 14, 9], [150, 128, 12, 9], [155, 156, 14, 8], [185, 112, 12, 9], [255, 140, 14, 10], [250, 112, 12, 9], [100, 105, 8, 5]]) {
      g.appendChild(cs('ellipse', { cx, cy, rx, ry, fill: 'var(--cor-3)', 'fill-opacity': 0.3, stroke: T, 'stroke-width': 0.8 }));
    }
    g.appendChild(cs('circle', { cx: 220, cy: 135, r: 30, fill: 'none', stroke: 'var(--cor-4)', 'stroke-width': 2, 'stroke-dasharray': '4 3' }));
  };
  const xilema = (g, cs) => {
    for (const [cx, cy] of [[212, 124], [228, 124], [220, 117]]) {
      g.appendChild(cs('circle', { cx, cy, r: 6, fill: 'var(--cor-1)', 'fill-opacity': 0.8, stroke: T, 'stroke-width': 1 }));
    }
  };
  const floema = (g, cs) => {
    for (const [cx, cy] of [[211, 148], [220, 154], [229, 148]]) {
      g.appendChild(cs('circle', { cx, cy, r: 5, fill: 'var(--cor-5)', 'fill-opacity': 0.7, stroke: T, 'stroke-width': 1 }));
    }
  };
  const estoma = (g, cs) => {
    for (const cx of [62, 82]) {
      g.appendChild(cs('ellipse', { cx, cy: 179, rx: 9, ry: 10, fill: 'var(--cor-3)', 'fill-opacity': 0.8, stroke: T, 'stroke-width': 1 }));
    }
  };

  Manual.esquemas.registar('fig-folha', {
    montar(el, opcoes) {
      const def = {
        titulo: 'Corte transversal de folha (esquema, sem escala)',
        largura: 300,
        altura: 220,
        partes: [
          { id: 'cuticula', rotulo: 'Cutícula', descricao: 'Camada de cera, impermeável, sobre a epiderme; reduz a perda de água por evaporação.',
            explodir: { dx: 0, dy: -26 }, ancora: { x: 262, y: 15 }, desenhar: cuticula },
          { id: 'epiderme-sup', rotulo: 'Epiderme superior', descricao: 'Camada de células vivas justapostas, sem cloroplastos, que protege a face superior da folha e deixa passar a luz.',
            explodir: { dx: 0, dy: -16 }, ancora: { x: 40, y: 31 }, desenhar: epidermeSup },
          { id: 'palicada', rotulo: 'Parênquima em paliçada', descricao: 'Células alongadas e muito juntas, cheias de cloroplastos, perto da luz: é onde se faz a maior parte da fotossíntese.',
            explodir: { dx: 0, dy: -6 }, ancora: { x: 100, y: 74 }, desenhar: palicada },
          { id: 'lacunoso', rotulo: 'Parênquima lacunoso', descricao: 'Células arredondadas, com cloroplastos e grandes espaços entre elas, por onde circulam os gases (CO₂, O₂ e vapor de água).',
            explodir: { dx: -14, dy: 6 }, ancora: { x: 100, y: 138 }, desenhar: lacunoso },
          { id: 'xilema', rotulo: 'Xilema', descricao: 'Tecido condutor da nervura que leva a seiva xilémica (bruta) às células da folha; fica do lado da página superior.',
            explodir: { dx: 28, dy: -12 }, ancora: { x: 220, y: 115 }, desenhar: xilema },
          { id: 'floema', rotulo: 'Floema', descricao: 'Tecido condutor da nervura que recolhe a seiva floémica (elaborada) formada na folha; fica do lado da página inferior.',
            explodir: { dx: 28, dy: 12 }, ancora: { x: 220, y: 160 }, desenhar: floema },
          { id: 'epiderme-inf', rotulo: 'Epiderme inferior', descricao: 'Camada de células vivas que protege a face inferior da folha; tem mais estomas do que a superior.',
            explodir: { dx: 0, dy: 16 }, ancora: { x: 160, y: 180 }, desenhar: epidermeInf },
          { id: 'estoma', rotulo: 'Estoma', descricao: 'Abertura da epiderme entre duas células-guarda, por onde entram o CO₂ e saem o O₂ e o vapor de água.',
            explodir: { dx: -16, dy: 26 }, ancora: { x: 72, y: 179 }, desenhar: estoma },
        ],
      };
      return Manual.figura.criarEsquema(def).montar(el, opcoes);
    },
  });
})();
