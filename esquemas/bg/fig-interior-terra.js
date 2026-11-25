globalThis.Manual = globalThis.Manual || {};
Manual.esquemas = Manual.esquemas || {};

// Figura explodida do modelo composicional da estrutura interna da Terra: um setor (de 30° a 150°) com o centro em baixo.
// Raios à escala a partir de Manual.dadosGeologia (raio médio, limite entre os mantos, Gutenberg e Lehmann); só a crosta tem a espessura
// exagerada, para se ver (à escala teria menos de 1 px). Partes: crosta continental (à esquerda) e oceânica (à direita),
// manto superior e inferior, núcleo externo e interno e as três descontinuidades. Na vista explodida, cada camada sobe
// um pouco mais do que a de baixo e as descontinuidades ficam no intervalo entre as duas camadas que separam.
(function () {
  const C = [160, 188]; // centro da Terra
  const R = 175; // raio da superfície, em px
  const A0 = 30;
  const A1 = 150;
  const r2 = (v) => Math.round(v * 100) / 100;
  const ponto = (r, graus) => {
    const a = (graus * Math.PI) / 180;
    return [r2(C[0] + r * Math.cos(a)), r2(C[1] - r * Math.sin(a))];
  };
  const arcoPts = (r, de, ate) => {
    const pts = [];
    const n = Math.max(2, Math.ceil(Math.abs(ate - de) / 3));
    for (let k = 0; k <= n; k++) pts.push(ponto(r, de + ((ate - de) * k) / n));
    return pts;
  };
  const caminho = (pts, fechar) => pts.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join(' ') + (fechar ? ' Z' : '');
  // Coroa circular entre os raios ri e re, do ângulo a ao b; com ri = 0 é um setor que começa no centro.
  const setor = (ri, re, a, b) => caminho(ri > 0 ? arcoPts(re, a, b).concat(arcoPts(ri, b, a)) : [C].concat(arcoPts(re, a, b)), true);
  const km = (v) => String(v).replace('.', ',') + ' km';
  const gama = (g) => g[0] + '–' + g[1] + ' km';

  Manual.esquemas.registar('fig-interior-terra', {
    montar(el, opcoes) {
      const D = Manual.dadosGeologia;
      const T = D.camadas.raioKm;
      const raio = (profKm) => r2(R * (T - profKm) / T);
      const rG = raio(D.descontinuidades.gutenberg);
      const rL = raio(D.descontinuidades.lehmann);
      const r670 = raio(D.camadas.mantoSuperiorKm);
      // Crosta desenhada com espessura exagerada: a continental é mais espessa e sobe um pouco acima da oceânica.
      const CONT = { base: R - 7, topo: R + 2 };
      const OCE = { base: R - 3, topo: R };
      const MOHO = arcoPts(CONT.base, A1, 90).concat(arcoPts(OCE.base, 90, A0));

      const camada = (cls, d, cor, opac) => (g, cs) => {
        g.appendChild(cs('path', { class: cls, d, fill: 'var(' + cor + ')', 'fill-opacity': opac, stroke: 'var(--texto)', 'stroke-width': 1, 'stroke-linejoin': 'round' }));
      };
      const limite = (cls, pts, texto) => (g, cs) => {
        g.appendChild(cs('path', { class: cls, d: caminho(pts), fill: 'none', stroke: 'var(--errado)', 'stroke-width': 2.5, 'stroke-dasharray': '6 3', 'stroke-linecap': 'round' }));
        if (texto) {
          const topo = Math.min(...pts.map((p) => p[1]));
          const t = cs('text', { x: C[0], y: r2(topo - 4), 'text-anchor': 'middle', 'font-size': 9, fill: 'var(--texto)', stroke: 'none' });
          t.textContent = texto;
          g.appendChild(t);
        }
      };
      const ancora = (r, graus) => { const p = ponto(r, graus); return { x: p[0], y: p[1] }; };
      const mohoTxt = 'cerca de ' + gama(D.descontinuidades.moho.oceano) + ' de profundidade sob os oceanos e ' + gama(D.descontinuidades.moho.continente) + ' sob os continentes';

      const def = {
        titulo: 'Modelo composicional da estrutura interna da Terra (raios à escala; crosta com espessura exagerada)',
        largura: 320,
        altura: 200,
        partes: [
          { id: 'crosta-continental', rotulo: 'Crosta continental',
            descricao: 'Camada mais superficial sob os continentes, formada sobretudo por rochas de composição granítica, menos densas. É mais espessa do que a crosta oceânica: a sua base (a descontinuidade de Mohorovičić) fica a ' + gama(D.descontinuidades.moho.continente) + ' de profundidade.',
            explodir: { dx: -12, dy: -58 }, ancora: ancora(CONT.base + 4.5, 128), desenhar: camada('camada-crosta-continental', setor(CONT.base, CONT.topo, 90, A1), '--cor-3', 0.75) },
          { id: 'crosta-oceanica', rotulo: 'Crosta oceânica',
            descricao: 'Camada mais superficial sob os oceanos, formada sobretudo por rochas basálticas, mais densas do que as da crosta continental. É fina: a descontinuidade de Mohorovičić fica a ' + gama(D.descontinuidades.moho.oceano) + ' de profundidade.',
            explodir: { dx: 12, dy: -58 }, ancora: ancora(OCE.base + 1.5, 50), desenhar: camada('camada-crosta-oceanica', setor(OCE.base, OCE.topo, A0, 90), '--cor-1', 0.7) },
          { id: 'manto-superior', rotulo: 'Manto superior',
            descricao: 'Vai da descontinuidade de Mohorovičić até cerca de ' + km(D.camadas.mantoSuperiorKm) + ' de profundidade. É formado por rochas sólidas ricas em ferro e magnésio (peridotito).',
            explodir: { dx: 0, dy: -42 }, ancora: ancora((OCE.base + r670) / 2, 100),
            desenhar: camada('camada-manto-superior', caminho(arcoPts(OCE.base, A0, 90).concat(arcoPts(CONT.base, 90, A1), arcoPts(r670, A1, A0)), true), '--cor-2', 0.3) },
          { id: 'manto-inferior', rotulo: 'Manto inferior',
            descricao: 'Vai de cerca de ' + km(D.camadas.mantoSuperiorKm) + ' até à descontinuidade de Gutenberg, a cerca de ' + km(D.descontinuidades.gutenberg) + '. As rochas são sólidas e cada vez mais densas, por causa do aumento da pressão.',
            explodir: { dx: 0, dy: -32 }, ancora: ancora((r670 + rG) / 2, 122), desenhar: camada('camada-manto-inferior', setor(rG, r670, A0, A1), '--cor-2', 0.55) },
          { id: 'nucleo-externo', rotulo: 'Núcleo externo',
            descricao: 'Vai de cerca de ' + km(D.descontinuidades.gutenberg) + ' a cerca de ' + km(D.descontinuidades.lehmann) + '. É formado por uma liga de ferro e níquel no estado líquido: as ondas S não o atravessam.',
            explodir: { dx: 0, dy: -16 }, ancora: ancora((rG + rL) / 2, 122), desenhar: camada('camada-nucleo-externo', setor(rL, rG, A0, A1), '--cor-5', 0.5) },
          { id: 'nucleo-interno', rotulo: 'Núcleo interno',
            descricao: 'Vai de cerca de ' + km(D.descontinuidades.lehmann) + ' até ao centro da Terra, a ' + km(T) + ' de profundidade. É formado por ferro e níquel no estado sólido, por causa da pressão muito elevada.',
            explodir: { dx: 0, dy: 0 }, ancora: ancora(rL / 2, 90), desenhar: camada('camada-nucleo-interno', setor(0, rL, A0, A1), '--cor-5', 0.9) },
          { id: 'moho', rotulo: 'Descontinuidade de Mohorovičić',
            descricao: 'Separa a crosta do manto: aí a velocidade das ondas P e S aumenta bruscamente. Fica a ' + mohoTxt + '.',
            explodir: { dx: 0, dy: -50 }, ancora: ancora(OCE.base, 72), desenhar: limite('limite-moho', MOHO) },
          { id: 'gutenberg', rotulo: 'Descontinuidade de Gutenberg',
            descricao: 'Separa o manto do núcleo, a cerca de ' + km(D.descontinuidades.gutenberg) + ' de profundidade: as ondas S deixam de se propagar (o núcleo externo é líquido) e a velocidade das ondas P diminui bruscamente.',
            explodir: { dx: 0, dy: -24 }, ancora: ancora(rG, 58), desenhar: limite('limite-gutenberg', arcoPts(rG, A0, A1), km(D.descontinuidades.gutenberg)) },
          { id: 'lehmann', rotulo: 'Descontinuidade de Lehmann',
            descricao: 'Separa o núcleo externo (líquido) do núcleo interno (sólido), a cerca de ' + km(D.descontinuidades.lehmann) + ' de profundidade: aí a velocidade das ondas P aumenta.',
            explodir: { dx: 0, dy: -8 }, ancora: ancora(rL, 48), desenhar: limite('limite-lehmann', arcoPts(rL, A0, A1), km(D.descontinuidades.lehmann)) },
        ],
      };
      return Manual.figura.criarEsquema(def).montar(el, opcoes);
    },
  });
})();
