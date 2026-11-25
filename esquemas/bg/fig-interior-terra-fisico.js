globalThis.Manual = globalThis.Manual || {};
Manual.esquemas = Manual.esquemas || {};

// Figura explodida do modelo físico da estrutura interna da Terra, no mesmo setor (de 30° a 150°) da figura composicional.
// Raios dos núcleos à escala, a partir de Manual.dadosGeologia; a litosfera e a astenosfera desenham-se com o dobro da
// espessura (à escala, a litosfera teria menos de 3 px). Partes: litosfera, astenosfera, mesosfera, núcleo externo
// (líquido) e núcleo interno (sólido). Na vista explodida, cada camada sobe um pouco mais do que a de baixo.
(function () {
  const C = [160, 188]; // centro da Terra
  const R = 175; // raio da superfície, em px
  const A0 = 30;
  const A1 = 150;
  const EXAGERO = 2; // fator de espessura da litosfera e da astenosfera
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
  const caminho = (pts) => pts.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join(' ') + ' Z';
  // Coroa circular entre os raios ri e re; com ri = 0 é um setor que começa no centro.
  const setor = (ri, re) => caminho(ri > 0 ? arcoPts(re, A0, A1).concat(arcoPts(ri, A1, A0)) : [C].concat(arcoPts(re, A0, A1)));
  const km = (v) => String(v).replace('.', ',') + ' km';

  Manual.esquemas.registar('fig-interior-terra-fisico', {
    montar(el, opcoes) {
      const D = Manual.dadosGeologia;
      const T = D.camadas.raioKm;
      const escala = R / T; // px por km
      const raio = (profKm) => r2(R - profKm * escala);
      const rLito = r2(R - EXAGERO * D.camadas.litosferaKm * escala);
      const rAsteno = r2(R - EXAGERO * D.camadas.astenosferaKm.base[1] * escala); // desenha-se a base mais funda da gama
      const rG = raio(D.descontinuidades.gutenberg);
      const rL = raio(D.descontinuidades.lehmann);
      const camada = (cls, ri, re, cor, opac) => (g, cs) => {
        g.appendChild(cs('path', { class: cls, d: setor(ri, re), fill: 'var(' + cor + ')', 'fill-opacity': opac, stroke: 'var(--texto)', 'stroke-width': 1, 'stroke-linejoin': 'round' }));
      };
      const ancora = (r, graus) => { const p = ponto(r, graus); return { x: p[0], y: p[1] }; };
      const a0 = D.camadas.astenosferaKm.topo;
      const [b0, b1] = D.camadas.astenosferaKm.base;
      const baseTxt = 'cerca de ' + b0 + '–' + km(b1);

      const def = {
        titulo: 'Modelo físico da estrutura interna da Terra (raios à escala; litosfera e astenosfera com o dobro da espessura)',
        largura: 320,
        altura: 200,
        partes: [
          { id: 'litosfera', rotulo: 'Litosfera',
            descricao: 'Camada rígida formada pela crosta e pela parte de cima do manto superior, até cerca de ' + km(D.camadas.litosferaKm) + ' de profundidade (é mais fina sob as dorsais). Está dividida em placas litosféricas, que se movem por cima da astenosfera.',
            explodir: { dx: 0, dy: -44 }, ancora: ancora((R + rLito) / 2, 112), desenhar: camada('camada-litosfera', rLito, R, '--cor-3', 0.75) },
          { id: 'astenosfera', rotulo: 'Astenosfera',
            descricao: 'Por baixo da litosfera, de cerca de ' + km(a0) + ' até ' + baseTxt + ' de profundidade (o valor da base varia conforme a fonte e o lugar). As rochas estão perto do ponto de fusão (uma pequena parte está fundida) e comportam-se de forma plástica: por isso a litosfera pode deslocar-se por cima dela.',
            explodir: { dx: 0, dy: -32 }, ancora: ancora((rLito + rAsteno) / 2, 68), desenhar: camada('camada-astenosfera', rAsteno, rLito, '--cor-2', 0.7) },
          { id: 'mesosfera', rotulo: 'Mesosfera',
            descricao: 'Vai da base da astenosfera (' + baseTxt + ') até à descontinuidade de Gutenberg, a cerca de ' + km(D.descontinuidades.gutenberg) + '. As rochas são sólidas e mais rígidas do que as da astenosfera, por causa da pressão elevada. No desenho, a litosfera e a astenosfera têm o dobro da espessura, por isso a mesosfera parece começar mais abaixo do que na realidade.',
            explodir: { dx: 0, dy: -20 }, ancora: ancora((rAsteno + rG) / 2, 118), desenhar: camada('camada-mesosfera', rG, rAsteno, '--cor-2', 0.3) },
          { id: 'nucleo-externo', rotulo: 'Núcleo externo',
            descricao: 'Vai de cerca de ' + km(D.descontinuidades.gutenberg) + ' a cerca de ' + km(D.descontinuidades.lehmann) + ' e está no estado líquido: as ondas S não o atravessam. Os movimentos desta liga de ferro e níquel líquida geram o campo magnético terrestre.',
            explodir: { dx: 0, dy: -10 }, ancora: ancora((rG + rL) / 2, 122), desenhar: camada('camada-nucleo-externo', rL, rG, '--cor-5', 0.5) },
          { id: 'nucleo-interno', rotulo: 'Núcleo interno',
            descricao: 'Vai de cerca de ' + km(D.descontinuidades.lehmann) + ' até ao centro da Terra, a ' + km(T) + ' de profundidade. Está no estado sólido, apesar da temperatura muito elevada, por causa da enorme pressão.',
            explodir: { dx: 0, dy: 0 }, ancora: ancora(rL / 2, 90), desenhar: camada('camada-nucleo-interno', 0, rL, '--cor-5', 0.9) },
        ],
      };
      return Manual.figura.criarEsquema(def).montar(el, opcoes);
    },
  });
})();
