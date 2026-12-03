globalThis.Manual = globalThis.Manual || {};
Manual.esquemas = Manual.esquemas || {};

// Esquema bg-fotossintese-fases: as duas fases da fotossíntese ligadas por ATP, NADPH, ADP, Pi e NADP⁺.
// A fase fotoquímica (tilacoides) recebe luz e H₂O e liberta O₂; forma ATP e NADPH, que seguem para a fase química (estroma);
// esta recebe CO₂ e forma glicose, e devolve ADP + Pi + NADP⁺. A aluna liga ou desliga a luz e o CO₂ (botões, ou as teclas
// L e C com o esquema focado) e vê o que falta e o que se acumula: sem luz faltam ATP e NADPH e a fixação de CO₂ para;
// sem CO₂ acumulam-se ATP e NADPH e a fase química para (e a fase fotoquímica abranda, por falta de NADP⁺).
// O balanço por glicose vem de Manual.biologia.balancoFotossintese. Sem animação (prefers-reduced-motion).
// Opções: { luz: boolean, co2: boolean, modo: 'so-ver' }. No modo 'so-ver' (figura de enunciado) as caixas chamam-se «fase 1» e
// «fase 2», só as duas setas entre elas têm letra, e não há nomes de moléculas, de locais nem estados.
Manual.esquemas.registar('bg-fotossintese-fases', {
  montar(el, opcoes) {
    opcoes = opcoes || {};
    const NS = 'http://www.w3.org/2000/svg';
    const B = Manual.biologia;
    const D = Manual.dadosBiologia;
    const soVer = opcoes.modo === 'so-ver';
    const f1 = (v) => Math.round(v * 10) / 10;
    const est = { luz: opcoes.luz !== false, co2: opcoes.co2 !== false };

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
    const raiz = criar('div', 'esq-fases');
    el.appendChild(raiz);
    let bLuz = null, bCo2 = null;
    if (!soVer) {
      const z = criar('div', 'esq-controlos');
      z.appendChild(criar('span', '', 'Presença de: '));
      bLuz = criar('button', 'botao fases-luz', 'Luz');
      bCo2 = criar('button', 'botao fases-co2', 'CO₂');
      for (const [b, k] of [[bLuz, 'luz'], [bCo2, 'co2']]) {
        b.type = 'button';
        ouvir(b, 'click', () => { est[k] = !est[k]; atualizar(); });
        z.appendChild(b);
      }
      raiz.appendChild(z);
    }

    const W = 320, H = 280;
    const svg = svgEl('svg', Object.assign({ viewBox: '0 0 ' + W + ' ' + H, width: '100%', class: 'fases-svg' },
      soVer ? { role: 'img' } : { role: 'group', tabindex: '0' }), raiz);
    svg.style.maxWidth = '520px';
    svg.style.height = 'auto';
    svg.style.display = 'block';
    svg.style.margin = '8px auto';
    const resumo = criar('p', 'esq-resumo');
    resumo.setAttribute('aria-live', 'polite');
    raiz.appendChild(resumo);
    const zonaTexto = criar('div');
    raiz.appendChild(zonaTexto);

    const HALO = { stroke: 'var(--fundo)', 'stroke-width': 3, 'stroke-linejoin': 'round', 'paint-order': 'stroke' };
    const texto = (x, y, t, ancora, tam, extra) => {
      const e = svgEl('text', Object.assign({ x, y, 'text-anchor': ancora || 'middle', 'font-size': tam || 9, fill: 'var(--texto)' }, HALO, extra), svg);
      e.textContent = t;
      return e;
    };
    // Seta (horizontal ou vertical) de (x1, y1) a (x2, y2) com a ponta em (x2, y2).
    // ativo: 'sim' (traço cheio), 'lento' (traço longo) ou 'nao' (pontilhado, esbatido).
    function fluxo(id, x1, y1, x2, y2, cor, ativo) {
      const dx = Math.sign(x2 - x1), dy = Math.sign(y2 - y1);
      const cab = dx !== 0
        ? ' M' + f1(x2 - dx * 5) + ' ' + f1(y2 - 3.5) + ' L' + f1(x2) + ' ' + f1(y2) + ' L' + f1(x2 - dx * 5) + ' ' + f1(y2 + 3.5)
        : ' M' + f1(x2 - 3.5) + ' ' + f1(y2 - dy * 5) + ' L' + f1(x2) + ' ' + f1(y2) + ' L' + f1(x2 + 3.5) + ' ' + f1(y2 - dy * 5);
      const estilo = ativo === 'sim' ? {} : ativo === 'lento' ? { 'stroke-dasharray': '7 3' } : { 'stroke-dasharray': '2 4', opacity: 0.55 };
      return svgEl('path', Object.assign({
        class: 'fluxo', 'data-fluxo': id, 'data-ativo': ativo, fill: 'none', stroke: cor, 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
        d: 'M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2 + cab,
      }, estilo), svg);
    }
    function caixa(y, linhas, estado) {
      svgEl('rect', Object.assign({ class: 'fases-caixa', x: 70, y, width: 180, height: 80, rx: 0, fill: 'var(--cor-3)', 'fill-opacity': 0.12, stroke: 'var(--cor-3)', 'stroke-width': 1.6 },
        estado === 'nao' ? { 'stroke-dasharray': '4 3' } : {}), svg);
      linhas.forEach((t, i) => { if (t) texto(160, y + 18 + i * 13, t, 'middle', i === 0 ? 10 : 9, i === 3 ? { fill: 'var(--cor-6)' } : {}); });
    }

    function atualizar() {
      const { luz, co2 } = est;
      if (bLuz) { bLuz.setAttribute('aria-pressed', luz ? 'true' : 'false'); bCo2.setAttribute('aria-pressed', co2 ? 'true' : 'false'); }
      // estado dos fluxos (no modo so-ver estão todos ativos)
      const a = soVer ? { luz: 'sim', h2o: 'sim', o2: 'sim', atpnadph: 'sim', adp: 'sim', co2: 'sim', glicose: 'sim' } : {
        luz: luz ? 'sim' : 'nao',
        h2o: !luz ? 'nao' : co2 ? 'sim' : 'lento',
        o2: !luz ? 'nao' : co2 ? 'sim' : 'lento',
        atpnadph: luz ? 'sim' : 'nao',
        adp: luz && co2 ? 'sim' : 'nao',
        co2: luz && co2 ? 'sim' : 'nao',
        glicose: luz && co2 ? 'sim' : 'nao',
      };
      svg.textContent = '';
      const p1 = soVer ? ['fase 1', '', '', ''] : ['fase fotoquímica', 'tilacoide', 'fotólise da água',
        !luz ? 'parada' : !co2 ? 'abranda: falta NADP⁺' : ''];
      const p2 = soVer ? ['fase 2', '', '', ''] : ['fase química', 'estroma', 'ciclo de Calvin',
        !luz ? 'parada: faltam ATP e NADPH' : !co2 ? 'parada: falta CO₂' : ''];
      caixa(20, p1, soVer ? 'sim' : !luz ? 'nao' : 'sim');
      caixa(190, p2, soVer ? 'sim' : luz && co2 ? 'sim' : 'nao');

      fluxo('luz', 10, 40, 66, 40, 'var(--cor-5)', a.luz);
      fluxo('h2o', 10, 70, 66, 70, 'var(--cor-1)', a.h2o);
      fluxo('o2', 254, 55, 310, 55, 'var(--cor-3)', a.o2);
      fluxo('atp-nadph', 110, 100, 110, 188, 'var(--cor-2)', a.atpnadph);
      fluxo('adp-nadp', 210, 188, 210, 102, 'var(--cor-4)', a.adp);
      fluxo('co2', 10, 224, 66, 224, 'var(--cor-1)', a.co2);
      fluxo('glicose', 254, 224, 310, 224, 'var(--cor-5)', a.glicose);
      if (soVer) {
        texto(104, 146, 'A', 'end', 10);
        texto(216, 146, 'B', 'start', 10);
      } else {
        texto(38, 33, 'luz', 'middle', 9);
        texto(38, 63, 'H₂O', 'middle', 9);
        texto(282, 48, 'O₂', 'middle', 9);
        texto(104, 144, 'ATP + NADPH', 'end', 9);
        if (!luz) texto(104, 157, 'faltam', 'end', 9, { fill: 'var(--cor-6)' });
        else if (!co2) texto(104, 157, 'acumulam-se', 'end', 9, { fill: 'var(--cor-6)' });
        texto(216, 144, 'ADP + Pi + NADP⁺', 'start', 9);
        texto(38, 217, 'CO₂', 'middle', 9);
        texto(282, 217, 'glicose', 'middle', 9);
      }

      zonaTexto.textContent = '';
      const dl = criar('dl', 'painel-valores');
      const linha = (r, v) => { dl.appendChild(criar('dt', '', r)); dl.appendChild(criar('dd', '', v)); };
      if (soVer) {
        svg.setAttribute('aria-label', 'Esquema de duas fases ligadas: a fase 1 em cima e a fase 2 em baixo. A seta A desce da fase 1 até à fase 2 e a seta B sobe da fase 2 até à fase 1. '
          + 'Entram duas setas na fase 1 e uma na fase 2; saem uma da fase 1 e uma da fase 2.');
        resumo.textContent = 'Duas fases ligadas por duas setas, A (da fase 1 até à fase 2) e B (da fase 2 até à fase 1).';
        return;
      }
      const atp = !luz ? 'faltam' : !co2 ? 'acumulam-se' : 'produzem-se na fase fotoquímica e gastam-se na fase química';
      const fotoq = !luz ? 'para: sem luz não há fotólise da água nem O₂'
        : !co2 ? 'abranda: esgota-se o NADP⁺ que recebe os eletrões e o ADP + Pi não volta'
          : 'em curso: fotólise da água, liberta O₂ e forma ATP e NADPH';
      const quim = !luz ? 'a fixação de CO₂ para' : !co2 ? 'a fase química para' : 'em curso: fixa CO₂ e forma glicose';
      linha('Luz', luz ? 'presente' : 'ausente');
      linha('CO₂', co2 ? 'presente' : 'ausente');
      linha('ATP e NADPH', atp);
      linha('Fase fotoquímica', fotoq);
      linha('Fase química', quim);
      zonaTexto.appendChild(dl);
      const bal = B.balancoFotossintese(1);
      zonaTexto.appendChild(criar('p', 'esq-legenda', 'Por cada glicose formada, a fase química fixa ' + bal.co2 + ' CO₂ e gasta ' + bal.atp + ' ATP e ' + bal.nadph + ' NADPH.'));
      zonaTexto.appendChild(fonte('fases-fonte', D.fontes.fotossintese));
      const frase = !luz ? (co2 ? 'Sem luz: ' : 'Sem luz e sem CO₂: ') + 'faltam ATP e NADPH e a fixação de CO₂ para.'
        : !co2 ? 'Sem CO₂: acumulam-se ATP e NADPH e a fase química para (a fase fotoquímica abranda por falta de NADP⁺).'
          : 'Com luz e CO₂: a fase fotoquímica forma ATP, NADPH e O₂; a fase química gasta ATP e NADPH, fixa CO₂ e forma glicose, e devolve ADP, Pi e NADP⁺.';
      resumo.textContent = frase;
      svg.setAttribute('aria-label', 'Esquema das duas fases da fotossíntese. ' + frase + ' Teclas L e C ligam e desligam a luz e o CO₂.');
    }

    if (!soVer) {
      ouvir(svg, 'keydown', (ev) => {
        const k = String(ev.key).toLowerCase();
        if (k !== 'l' && k !== 'c') return;
        ev.preventDefault();
        if (k === 'l') est.luz = !est.luz; else est.co2 = !est.co2;
        atualizar();
      });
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
