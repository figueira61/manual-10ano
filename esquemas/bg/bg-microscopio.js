globalThis.Manual = globalThis.Manual || {};
Manual.esquemas = Manual.esquemas || {};

// Esquema bg-microscopio: a imagem de uma célula num campo de visão circular, à ampliação escolhida. A aluna escolhe a
// objetiva (ocular e objetivas de Manual.dadosBiologia.microscopio) e o tipo de célula (tamanho médio das gamas de
// Manual.dadosBiologia.dimensoes). O texto dá a ampliação total (ocular × objetiva, Manual.biologia.ampliacaoTotal), o
// campo de visão em mm (campoMm), o tamanho da imagem em mm e a dimensão real em µm (Manual.biologia.dimensaoRealUm:
// imagem em mm ÷ ampliação, ×1000 para µm). O desenho mostra a célula com o tamanho certo em relação ao campo.
// Sem animação: respeita prefers-reduced-motion.
// Opções: { objetiva: uma das objetivas, celula: 'bacteria' | 'celulaAnimal' | 'celulaVegetal', modo: 'so-ver' }. No modo
// 'so-ver' (figura de enunciado) só se desenha o campo com a célula: sem controlos nem valores calculados.
Manual.esquemas.registar('bg-microscopio', {
  montar(el, opcoes) {
    opcoes = opcoes || {};
    const NS = 'http://www.w3.org/2000/svg';
    const B = Manual.biologia;
    const D = Manual.dadosBiologia;
    const M = D.microscopio;
    const soVer = opcoes.modo === 'so-ver';
    const f1 = (v) => Math.round(v * 10) / 10;
    const fmt = (v) => String(Math.round(v * 1e6) / 1e6).replace('.', ',');
    const CELULAS = [
      { id: 'bacteria', nome: 'bactéria' },
      { id: 'celulaAnimal', nome: 'célula animal' },
      { id: 'celulaVegetal', nome: 'célula vegetal' },
    ];
    const tamanho = (id) => (D.dimensoes[id][0] + D.dimensoes[id][1]) / 2; // µm, média da gama
    const est = {
      objetiva: M.objetivas.includes(opcoes.objetiva) ? opcoes.objetiva : M.objetivas[2],
      celula: CELULAS.some((c) => c.id === opcoes.celula) ? opcoes.celula : 'celulaAnimal',
    };

    function criar(tag, classe, texto) {
      const e = document.createElement(tag);
      if (classe) e.className = classe;
      if (texto !== undefined) e.textContent = texto;
      return e;
    }
    function fonte(classe, t) {
      const d = criar('details', 'esq-legenda esq-fonte');
      d.appendChild(criar('summary', '', 'Fonte'));
      d.appendChild(criar('p', classe, t));
      return d;
    }
    function svgEl(nome, atributos, pai) {
      const e = document.createElementNS(NS, nome);
      for (const k in atributos) e.setAttribute(k, atributos[k]);
      if (pai) pai.appendChild(e);
      return e;
    }
    const ouvintes = [];
    const ouvir = (alvo, tipo, fn) => { alvo.addEventListener(tipo, fn); ouvintes.push([alvo, tipo, fn]); };

    el.textContent = '';
    const raiz = criar('div', 'esq-microscopio');
    el.appendChild(raiz);
    const botoesObj = new Map(), botoesCel = new Map();
    if (!soVer) {
      const z1 = criar('div', 'esq-controlos');
      z1.appendChild(criar('span', '', 'Objetiva: '));
      M.objetivas.forEach((o) => {
        const b = criar('button', 'botao micro-objetiva', o + '×');
        b.type = 'button';
        ouvir(b, 'click', () => { est.objetiva = o; atualizar(); });
        botoesObj.set(o, b);
        z1.appendChild(b);
      });
      raiz.appendChild(z1);
      const z2 = criar('div', 'esq-controlos');
      z2.appendChild(criar('span', '', 'Célula: '));
      CELULAS.forEach((c) => {
        const b = criar('button', 'botao micro-celula', c.nome);
        b.type = 'button';
        ouvir(b, 'click', () => { est.celula = c.id; atualizar(); });
        botoesCel.set(c.id, b);
        z2.appendChild(b);
      });
      raiz.appendChild(z2);
    }

    const W = 320, H = 190, CX = 160, CY = 95, RC = 86;
    const svg = svgEl('svg', Object.assign({ viewBox: '0 0 ' + W + ' ' + H, width: '100%', class: 'microscopio-svg' }, { role: 'img' }), raiz);
    svg.style.maxWidth = '520px';
    svg.style.height = 'auto';
    svg.style.display = 'block';
    svg.style.margin = '8px auto';
    const resumo = criar('p', 'esq-resumo');
    resumo.setAttribute('aria-live', 'polite');
    raiz.appendChild(resumo);
    const zonaTexto = criar('div');
    raiz.appendChild(zonaTexto);

    function desenharCelula(raio) {
      // raio = meia-dimensão da célula no desenho (a dimensão real vale 2 × raio)
      const grupo = svgEl('g', { class: 'micro-celula-desenho' }, svg);
      const traco = { stroke: 'var(--texto)', 'stroke-width': Math.min(1, Math.max(0.3, raio / 10)) };
      const peca = (nome, at) => svgEl(nome, Object.assign({}, traco, at), grupo);
      if (est.celula === 'bacteria') {
        peca('rect', { x: f1(CX - raio * 1.0), y: f1(CY - raio * 0.5), width: f1(raio * 2), height: f1(raio), rx: f1(raio * 0.5), fill: 'var(--cor-6)', 'fill-opacity': 0.6 });
      } else if (est.celula === 'celulaAnimal') {
        peca('circle', { cx: CX, cy: CY, r: f1(raio), fill: 'var(--cor-2)', 'fill-opacity': 0.35 });
        peca('circle', { cx: f1(CX - raio * 0.1), cy: f1(CY - raio * 0.05), r: f1(raio * 0.35), fill: 'var(--cor-5)', 'fill-opacity': 0.6 });
      } else {
        peca('rect', { x: f1(CX - raio), y: f1(CY - raio * 0.8), width: f1(raio * 2), height: f1(raio * 1.6), rx: f1(raio * 0.15), fill: 'var(--cor-3)', 'fill-opacity': 0.35 });
        peca('rect', { x: f1(CX - raio * 0.2), y: f1(CY - raio * 0.55), width: f1(raio * 1.0), height: f1(raio * 1.1), rx: f1(raio * 0.3), fill: 'var(--cor-1)', 'fill-opacity': 0.3 });
        peca('circle', { cx: f1(CX - raio * 0.55), cy: f1(CY - raio * 0.3), r: f1(raio * 0.22), fill: 'var(--cor-5)', 'fill-opacity': 0.6 });
      }
    }

    function atualizar() {
      const obj = est.objetiva;
      const ampl = B.ampliacaoTotal(M.ocular, obj);
      const campo = M.campoMm[obj];
      const real = tamanho(est.celula);
      const imagem = (real * ampl) / 1000; // mm
      const dimReal = B.dimensaoRealUm(imagem, ampl);
      const raio = (RC * real) / (campo * 1000); // meia-dimensão no desenho = (dimensão ÷ diâmetro do campo) × raio do campo
      const visivel = raio >= 1.5;
      const nomeCel = CELULAS.find((c) => c.id === est.celula).nome;
      botoesObj.forEach((b, o) => b.setAttribute('aria-pressed', o === obj ? 'true' : 'false'));
      botoesCel.forEach((b, c) => b.setAttribute('aria-pressed', c === est.celula ? 'true' : 'false'));

      svg.textContent = '';
      svgEl('rect', { x: 0, y: 0, width: W, height: H, fill: 'none' }, svg);
      svgEl('circle', { class: 'micro-campo', cx: CX, cy: CY, r: RC, fill: 'var(--cor-1)', 'fill-opacity': 0.08, stroke: 'var(--texto)', 'stroke-width': 1.5 }, svg);
      if (visivel) desenharCelula(raio);
      const t = svgEl('text', { x: CX, y: CY + RC - 6, 'text-anchor': 'middle', 'font-size': 9, fill: 'var(--texto-suave)' }, svg);
      t.textContent = 'campo de visão do microscópio';
      svg.setAttribute('aria-label', 'Campo de visão circular do microscópio com ' + (visivel ? 'uma ' + nomeCel : 'uma ' + nomeCel + ' (demasiado pequena para se ver)') + '.');

      resumo.textContent = soVer ? 'Campo de visão do microscópio com uma ' + nomeCel + '.'
        : 'Ampliação total ' + fmt(ampl) + '×; campo de ' + fmt(campo) + ' mm; ' + nomeCel + ' com ' + fmt(dimReal) + ' µm'
          + (visivel ? '.' : ' (demasiado pequena para se ver com esta objetiva).');

      zonaTexto.textContent = '';
      if (soVer) return;
      const dl = criar('dl', 'painel-valores');
      const linha = (r, v) => { dl.appendChild(criar('dt', '', r)); dl.appendChild(criar('dd', '', v)); };
      linha('Ocular', M.ocular + '×');
      linha('Objetiva', obj + '×');
      linha('Ampliação total', M.ocular + '× × ' + obj + '× = ' + fmt(ampl) + '×');
      linha('Campo de visão', fmt(campo) + ' mm');
      linha('Imagem medida', fmt(imagem) + ' mm (' + nomeCel + ' na imagem ampliada)');
      linha('Dimensão real', fmt(dimReal) + ' µm (' + fmt(imagem) + ' mm ÷ ' + fmt(ampl) + ' = ' + fmt(imagem / ampl) + ' mm = ' + fmt(dimReal) + ' µm)');
      zonaTexto.appendChild(dl);
      zonaTexto.appendChild(criar('p', 'esq-legenda', 'Dimensão real = dimensão da imagem ÷ ampliação total. A imagem mede-se em mm e a dimensão real dá-se em µm: 1 mm = 1000 µm. '
        + 'O esquema usa o tamanho médio da gama de cada célula: ' + CELULAS.map((c) => c.nome + ' ' + D.dimensoes[c.id][0] + '–' + D.dimensoes[c.id][1] + ' µm').join('; ') + '. '
        + 'A ' + fmt(ampl) + '× a ' + nomeCel + ' ocupa ≈ ' + fmt(Math.round((real / (campo * 1000)) * 1000) / 10) + ' % do diâmetro do campo. '
        + 'Com uma objetiva maior, a ampliação cresce e o campo de visão diminui.'));
      zonaTexto.appendChild(fonte('microscopio-fonte', D.fontes.microscopio));
    }

    atualizar();

    return {
      destruir() {
        ouvintes.forEach(([a, t, fn]) => a.removeEventListener(t, fn));
        ouvintes.length = 0;
        el.textContent = '';
      },
    };
  },
});
