globalThis.Manual = globalThis.Manual || {};
Manual.esquemas = Manual.esquemas || {};

// Figura explodida de uma dorsal e de uma zona de subducção oceânica–continental, em corte (esquema, sem escala).
// Nível do mar em y = 44: a crista da dorsal (y = 52) fica debaixo de água e o continente (y ≈ 36–44) por cima.
// Da esquerda para a direita: dorsal com rifte (x ≈ 70), placa oceânica que engrossa e envelhece ao afastar-se da dorsal,
// fossa (fundo em (215, 98)), placa em subducção a mergulhar (≈ 35°) sob a placa continental cavalgante, com o arco
// vulcânico por cima. As faixas da crosta escurecem com a idade e as isócronas (linhas pontilhadas) mostram a espessura.
(function () {
  // Interpolação linear num perfil [[x, y], ...].
  const interp = (perfil, x) => {
    for (let k = 1; k < perfil.length; k++) {
      const [x0, y0] = perfil[k - 1]; const [x1, y1] = perfil[k];
      if (x >= x0 && x <= x1) return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
    }
    return x < perfil[0][0] ? perfil[0][1] : perfil[perfil.length - 1][1];
  };
  const r2 = (v) => Math.round(v * 100) / 100;
  const caminho = (pts, fechar) => pts.map((p, i) => (i ? 'L' : 'M') + r2(p[0]) + ' ' + r2(p[1])).join(' ') + (fechar ? ' Z' : '');
  const TRACO = { fill: 'none', 'stroke-width': 2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' };
  const CROSTA = 5; // espessura desenhada da crosta oceânica
  // Fundo do mar (topo da crosta) e base da litosfera oceânica, a cada lado da dorsal.
  const FUNDO_ESQ = [[4, 74], [30, 64], [62, 52]];
  const FUNDO_DIR = [[78, 52], [110, 60], [150, 70], [190, 80], [212, 92]];
  const BASE_ESQ = [[4, 96], [30, 82], [66, 64]];
  const BASE_DIR = [[74, 64], [78, 62], [110, 74], [150, 90], [190, 106], [205, 118]];
  const RIFTE = [[62, 52], [66, 60], [74, 60], [78, 52]];
  const FOSSA = [215, 98];
  const MERGULHO = 0.705; // ≈ tg 35°
  const topoLaje = (x) => FOSSA[1] + MERGULHO * (x - FOSSA[0]);
  const LAJE_TOPO = [FOSSA, [250, topoLaje(250)], [285, topoLaje(285)], [316, topoLaje(316)]];
  const LAJE_BASE = [[316, 118 + MERGULHO * (316 - 205)], [205, 118]];
  const BASE_CAVALGANTE = 124;
  const MAR = 44; // nível do mar
  // Topo da placa cavalgante: sobe da fossa até à costa (y = MAR em x = 250) e continua acima do mar.
  const TOPO_CAV = [FOSSA, [226, 82], [238, 62], [250, MAR], [258, 38], [316, 36]];
  const topoCav = (x) => interp(TOPO_CAV, x);
  const xBaseCavalgante = FOSSA[0] + (BASE_CAVALGANTE - FOSSA[1]) / MERGULHO;

  // Faixa da crosta entre xa e xb, por baixo do fundo do mar.
  const faixaPts = (perfil, xa, xb) => {
    const xs = [xa].concat(perfil.map((p) => p[0]).filter((x) => x > xa && x < xb), [xb]);
    const topo = xs.map((x) => [x, interp(perfil, x)]);
    const base = topo.slice().reverse().map(([x, y]) => [x, y + CROSTA]);
    return topo.concat(base);
  };
  const faixa = (g, cs, perfil, xa, xb, opac) => {
    g.appendChild(cs('path', { class: 'faixa-idade', d: caminho(faixaPts(perfil, xa, xb), true), fill: 'var(--cor-1)', 'fill-opacity': opac, stroke: 'var(--texto)', 'stroke-width': 0.8 }));
  };
  const seta = (g, cs, x0, x1, y, cor) => {
    const s = Math.sign(x1 - x0);
    g.appendChild(cs('path', Object.assign({}, TRACO, { d: caminho([[x0, y], [x1, y]]), stroke: cor })));
    g.appendChild(cs('path', { d: caminho([[x1 + 4 * s, y], [x1 - 3 * s, y - 4], [x1 - 3 * s, y + 4]], true), fill: cor, stroke: cor, 'stroke-width': 1, 'stroke-linejoin': 'round' }));
  };
  const texto = (g, cs, x, y, t) => {
    const e = cs('text', { x, y, 'text-anchor': 'middle', 'font-size': 9, fill: 'var(--texto)', stroke: 'none' });
    e.textContent = t;
    g.appendChild(e);
  };
  const isocrona = (g, cs, x, perfil, base) => {
    g.appendChild(cs('line', { class: 'espessura isocrona', x1: x, y1: r2(interp(perfil, x)), x2: x, y2: r2(interp(base, x)), stroke: 'var(--texto-suave)', 'stroke-width': 1, 'stroke-dasharray': '1.5 2.5' }));
  };

  // Dorsal com rifte: placa à esquerda (que se afasta para a esquerda), vale de rifte e magma que sobe por baixo dele.
  const dorsal = (g, cs) => {
    const corpo = FUNDO_ESQ.map(([x, y]) => [x, y + CROSTA]).concat([[66, 60]], BASE_ESQ.slice().reverse());
    g.appendChild(cs('path', { d: caminho(corpo, true), fill: 'var(--cor-4)', 'fill-opacity': 0.22, stroke: 'var(--texto)', 'stroke-width': 1 }));
    faixa(g, cs, FUNDO_ESQ, 4, 30, 0.35); // simétrica de 110–150 (40 a 66–80 px do eixo)
    g.appendChild(cs('path', { d: caminho([[66, 60], [74, 60], [86, 112], [54, 112]], true), fill: 'var(--cor-2)', 'fill-opacity': 0.6, stroke: 'none' }));
    g.appendChild(cs('path', Object.assign({ class: 'rifte' }, TRACO, { d: caminho(RIFTE), stroke: 'var(--texto)' })));
    seta(g, cs, 58, 36, 38, 'var(--texto)');
    seta(g, cs, 82, 104, 38, 'var(--texto)');
  };
  // Crosta oceânica nova: a mais recente, dos dois lados do rifte (simétrica).
  const crostaNova = (g, cs) => {
    faixa(g, cs, FUNDO_ESQ, 30, 62, 0.15); // simétrica de 78–110 (8 a 40 px do eixo, x = 70)
    faixa(g, cs, FUNDO_DIR, 78, 110, 0.15);
    texto(g, cs, 104, 92, 'mais nova');
  };
  // Placa em subducção: litosfera oceânica à direita da dorsal, cada vez mais espessa e antiga, que mergulha na fossa.
  const placa = (g, cs) => {
    const topo = [[74, 60]].concat(FUNDO_DIR.map(([x, y]) => [x, y + CROSTA]));
    const corpo = topo.concat(LAJE_TOPO, LAJE_BASE, BASE_DIR.slice().reverse().slice(1));
    g.appendChild(cs('path', { class: 'placa-subduccao', d: caminho(corpo, true), fill: 'var(--cor-4)', 'fill-opacity': 0.22, stroke: 'var(--texto)', 'stroke-width': 1 }));
    faixa(g, cs, FUNDO_DIR, 110, 150, 0.35);
    faixa(g, cs, FUNDO_DIR, 150, 190, 0.55);
    faixa(g, cs, FUNDO_DIR, 190, 212, 0.8);
    for (const x of [110, 150, 190]) isocrona(g, cs, x, FUNDO_DIR, BASE_DIR);
    seta(g, cs, 124, 164, 54, 'var(--texto)');
    texto(g, cs, 156, 112, 'mais antiga');
  };
  // Fossa: depressão estreita e funda onde a placa oceânica começa a mergulhar.
  const fossa = (g, cs) => {
    g.appendChild(cs('path', Object.assign({ class: 'fossa' }, TRACO, { d: caminho([[192, interp(FUNDO_DIR, 192)], [212, 92], FOSSA, [226, 82]]), stroke: 'var(--destaque)', 'stroke-width': 3.5 })));
  };
  // Fundo (não é uma peça): o mar, entre o nível do mar e o fundo oceânico, e a placa continental cavalgante.
  const fundo = (g, cs) => {
    const fundoMar = TOPO_CAV.slice(0, 4).reverse().concat([[212, 92]], FUNDO_DIR.slice(0, -1).reverse(), RIFTE.slice().reverse(), FUNDO_ESQ.slice().reverse());
    g.appendChild(cs('path', { class: 'mar', d: caminho([[4, MAR]].concat(fundoMar), true), fill: 'var(--cor-1)', 'fill-opacity': 0.12, stroke: 'none' }));
    g.appendChild(cs('path', Object.assign({ class: 'nivel-mar' }, TRACO, { d: caminho([[4, MAR], [250, MAR]]), stroke: 'var(--cor-1)', 'stroke-width': 1.5 })));
    const t = cs('text', { x: 150, y: MAR - 4, 'text-anchor': 'middle', 'font-size': 9, fill: 'var(--texto-suave)', stroke: 'none' });
    t.textContent = 'nível do mar';
    g.appendChild(t);
    const cav = TOPO_CAV.concat([[316, BASE_CAVALGANTE], [xBaseCavalgante, BASE_CAVALGANTE]]);
    g.appendChild(cs('path', { class: 'placa-cavalgante', d: caminho(cav, true), fill: 'var(--cor-5)', 'fill-opacity': 0.35, stroke: 'var(--texto)', 'stroke-width': 1 }));
  };
  // Arco vulcânico: vulcões na placa continental cavalgante, alimentados pelo magma que nasce por cima da placa em subducção.
  const vulcao = (x0, x1, x2, x3, cume) => [[x0, topoCav(x0)], [x1, cume], [x2, cume], [x3, topoCav(x3)]];
  const arco = (g, cs) => {
    const magma = [[283, topoLaje(283) - 2], [279, 125], [282, 105], [277, 80], [276, 50], [277, 22]];
    g.appendChild(cs('path', Object.assign({ class: 'magma-arco' }, TRACO, { d: caminho(magma), stroke: 'var(--cor-2)', 'stroke-width': 3 })));
    g.appendChild(cs('path', Object.assign({}, TRACO, { d: caminho([[282, 105], [296, 70], [302, 28]]), stroke: 'var(--cor-2)', 'stroke-width': 2.5 })));
    for (const v of [vulcao(264, 275, 279, 290, 20), vulcao(293, 301, 304, 311, 26)]) {
      g.appendChild(cs('path', { class: 'vulcao', d: caminho(v, true), fill: 'var(--cor-5)', 'fill-opacity': 0.85, stroke: 'var(--texto)', 'stroke-width': 1.2, 'stroke-linejoin': 'round' }));
    }
  };
  // Plano de Benioff: plano inclinado onde se localizam os focos dos sismos, ao longo do topo da placa em subducção.
  const benioff = (g, cs) => {
    const linha = (x) => [x, topoLaje(x) + 3];
    g.appendChild(cs('path', Object.assign({ class: 'benioff' }, TRACO, { d: caminho([linha(217), linha(250), linha(285), linha(313)]), stroke: 'var(--cor-6)', 'stroke-dasharray': '6 3' })));
    [[228, -1], [244, 2], [264, -1], [288, 2], [305, 0]].forEach(([x, d]) => {
      g.appendChild(cs('circle', { class: 'foco-sismico', cx: x, cy: r2(topoLaje(x) + 3 + d), r: 2.5, fill: 'var(--cor-6)', stroke: 'var(--texto)', 'stroke-width': 0.6 }));
    });
  };

  Manual.esquemas.registar('fig-dorsal-subduccao', {
    montar(el, opcoes) {
      const def = {
        titulo: 'Dorsal oceânica e zona de subducção, em corte (esquema, sem escala)',
        largura: 320,
        altura: 215,
        fundo,
        partes: [
          { id: 'dorsal', rotulo: 'Dorsal com rifte', descricao: 'Limite divergente: cadeia montanhosa submarina, com o cimo abaixo do nível do mar. As placas afastam-se e, no vale de rifte, ao longo do eixo da dorsal, sobe magma da astenosfera que arrefece e forma crosta oceânica nova. Aqui há vulcanismo e sismos pouco profundos.',
            explodir: { dx: -16, dy: 0 }, ancora: { x: 70, y: 86 }, desenhar: dorsal },
          { id: 'crosta-nova', rotulo: 'Crosta oceânica nova', descricao: 'Crosta basáltica acabada de formar junto ao rifte, dos dois lados da dorsal, de forma simétrica. Quanto mais perto da dorsal, mais recente é a crosta; ao afastar-se, arrefece, fica mais densa e a litosfera engrossa (expansão dos fundos oceânicos).',
            explodir: { dx: 0, dy: -14 }, ancora: { x: 94, y: 58 }, desenhar: crostaNova },
          { id: 'placa', rotulo: 'Placa em subducção', descricao: 'Litosfera oceânica que se afasta da dorsal: é mais antiga, fria, espessa e densa junto à fossa. Por ser mais densa do que a litosfera continental, mergulha por baixo dela para o manto (subducção, num limite convergente).',
            explodir: { dx: 0, dy: 10 }, ancora: { x: 140, y: 80 }, desenhar: placa },
          { id: 'fossa', rotulo: 'Fossa', descricao: 'Depressão estreita e muito funda do fundo oceânico, no sítio onde a placa oceânica começa a mergulhar por baixo da placa cavalgante.',
            explodir: { dx: 0, dy: -16 }, ancora: { x: 214, y: 86 }, desenhar: fossa },
          { id: 'arco', rotulo: 'Arco vulcânico', descricao: 'Cadeia de vulcões na placa que fica por cima (placa cavalgante, aqui continental), paralela à fossa. O magma forma-se no manto por cima da placa em subducção, a grande profundidade, e sobe até à superfície.',
            explodir: { dx: 16, dy: -12 }, ancora: { x: 277, y: 30 }, desenhar: arco },
          { id: 'benioff', rotulo: 'Plano de Benioff', descricao: 'Plano inclinado, ao longo do topo da placa em subducção, onde se localizam os focos (hipocentros) dos sismos: são cada vez mais profundos à medida que se afastam da fossa, para o lado da placa cavalgante.',
            explodir: { dx: 12, dy: 16 }, ancora: { x: 256, y: 131 }, desenhar: benioff },
        ],
      };
      return Manual.figura.criarEsquema(def).montar(el, opcoes);
    },
  });
})();
