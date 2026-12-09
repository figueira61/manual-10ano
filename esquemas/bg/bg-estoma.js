globalThis.Manual = globalThis.Manual || {};
Manual.esquemas = Manual.esquemas || {};

// Esquema bg-estoma: abertura e fecho de um estoma visto de cima, em função da luz, da água no solo e do CO₂ (modelo qualitativo).
// A regra vem de Manual.biologia.estadoEstoma: abre se houver luz, houver água e o CO₂ não for alto; sem água fecha sempre (a falta
// de água sobrepõe-se à luz). Aberto: K⁺ entra nas células-guarda, a água entra por osmose e as células-guarda ficam túrgidas;
// fechado: K⁺ e água saem e as células-guarda ficam flácidas.
// Teclado: nos botões; com o esquema focado, «L» alterna a luz, «A» a água no solo e «C» o CO₂. Sem animação
// (prefers-reduced-motion): o esquema é estático.
// Opções: { luz, aguaSolo, co2Alto (booleanos), semente, modo: 'so-ver' }. A semente escolhe o que as outras opções não fixam.
// No modo 'so-ver' (figura de enunciado) só se mostram as condições e os nomes das células: sem ostíolo, setas, K⁺, água,
// turgescência, estado nem regra.
Manual.esquemas.registar('bg-estoma', {
  montar(el, opcoes) {
    opcoes = opcoes || {};
    const NS = 'http://www.w3.org/2000/svg';
    const B = Manual.biologia;
    const soVer = opcoes.modo === 'so-ver';
    const f1 = (v) => Math.round(v * 10) / 10;

    const rng = Number.isFinite(opcoes.semente) ? Manual.aleatorio.criar(Math.floor(opcoes.semente) >>> 0) : null;
    const sorte = (n) => (rng ? Math.floor(rng() * n) : 0);
    const sLuz = sorte(2), sAgua = sorte(2), sCo2 = sorte(2);
    const est = {
      luz: typeof opcoes.luz === 'boolean' ? opcoes.luz : (rng ? sLuz === 0 : true),
      agua: typeof opcoes.aguaSolo === 'boolean' ? opcoes.aguaSolo : (rng ? sAgua === 0 : true),
      co2: typeof opcoes.co2Alto === 'boolean' ? opcoes.co2Alto : (rng ? sCo2 === 0 : false),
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
    const raiz = criar('div', 'esq-estoma');
    el.appendChild(raiz);
    const botoes = { luz: new Map(), agua: new Map(), co2: new Map() };
    if (!soVer) {
      [['luz', [[true, 'com luz'], [false, 'sem luz']]], ['agua', [[true, 'com água no solo'], [false, 'sem água no solo']]], ['co2', [[false, 'CO₂ baixo'], [true, 'CO₂ alto']]]].forEach(([chave, pares]) => {
        const z = criar('div', 'esq-controlos');
        pares.forEach(([k, t]) => {
          const b = criar('button', 'botao estoma-' + chave, t);
          b.type = 'button';
          ouvir(b, 'click', () => { est[chave] = k; atualizar(); });
          botoes[chave].set(k, b);
          z.appendChild(b);
        });
        raiz.appendChild(z);
      });
    }

    const W = 320, H = 224;
    const svg = svgEl('svg', Object.assign({ viewBox: '0 0 ' + W + ' ' + H, width: '100%', class: 'estoma-svg' },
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
    const texto = (x, y, t, ancora, extra) => {
      const e = svgEl('text', Object.assign({ x, y, 'text-anchor': ancora || 'middle', 'font-size': 9, fill: 'var(--texto)' }, HALO, extra), svg);
      e.textContent = t;
      return e;
    };
    function seta(x1, y1, x2, y2, cor, classe, extra) {
      const d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d;
      const bx = x2 - 7 * ux, by = y2 - 7 * uy;
      return svgEl('path', Object.assign({
        class: classe, fill: cor, stroke: cor, 'stroke-width': 2, 'stroke-linejoin': 'round',
        d: 'M' + f1(x1) + ' ' + f1(y1) + ' L' + f1(bx) + ' ' + f1(by) + ' M' + f1(x2) + ' ' + f1(y2) + ' L' + f1(bx - 3.5 * uy) + ' ' + f1(by + 3.5 * ux) + ' L' + f1(bx + 3.5 * uy) + ' ' + f1(by - 3.5 * ux) + ' Z',
      }, extra), svg);
    }

    const condicoes = () => (est.luz ? 'com luz' : 'sem luz') + ' · ' + (est.agua ? 'com água no solo' : 'sem água no solo') + ' · ' + (est.co2 ? 'CO₂ alto' : 'CO₂ baixo');

    function desenhar() {
      const r = B.estadoEstoma({ luz: est.luz, aguaSolo: est.agua, co2Alto: est.co2 });
      const aberto = r.ostiolo === 'aberto';
      // células anexas (ao lado) e células-guarda; no modo so-ver as guarda ficam num estado neutro
      [10, 230].forEach((x) => svgEl('rect', { x, y: 44, width: 80, height: 132, rx: 14, fill: 'var(--cor-2)', 'fill-opacity': 0.25, stroke: 'var(--cor-eixos)', 'stroke-width': 1.5 }, svg));
      const folga = soVer ? 22 : (aberto ? 30 : 15);
      const rx = soVer ? 17 : (r.turgidas ? 20 : 15);
      const ry = soVer ? 62 : (r.turgidas ? 66 : 60);
      [150 - folga, 150 + folga].forEach((cx) => svgEl('ellipse', Object.assign({ cx, cy: 110, rx, ry, fill: 'var(--cor-3)', 'fill-opacity': 0.35, stroke: 'var(--cor-3)', 'stroke-width': 1.8 }, soVer ? {} : { class: 'estoma-guarda', 'data-turgida': String(r.turgidas) }), svg));
      texto(150, 18, condicoes(), 'middle', { fill: 'var(--texto-suave)' });
      texto(150, 32, 'células-guarda', 'middle');
      texto(50, 194, 'células anexas');
      texto(270, 194, 'células anexas');
      if (soVer) {
        svg.setAttribute('aria-label', 'Estoma visto de cima, com duas células-guarda e células anexas; condições: ' + condicoes() + '.');
        return r;
      }
      // ostíolo
      if (aberto) svgEl('ellipse', { class: 'estoma-ostiolo', 'data-estado': 'aberto', cx: 150, cy: 110, rx: folga - rx, ry: 54, fill: 'var(--cor-5)', 'fill-opacity': 0.5, stroke: 'var(--cor-eixos)', 'stroke-width': 1, 'stroke-dasharray': '3 2' }, svg);
      else svgEl('path', { class: 'estoma-ostiolo', 'data-estado': 'fechado', d: 'M150 60 L150 160', fill: 'none', stroke: 'var(--texto)', 'stroke-width': 2.5, 'stroke-linecap': 'round' }, svg);
      texto(150, 214, 'ostíolo ' + r.ostiolo);
      // K⁺ e água: o sentido vem da regra (entra = para dentro das células-guarda)
      [[150 - folga, -1], [150 + folga, 1]].forEach(([cx, lado]) => {
        const borda = cx + lado * rx; // lado de fora da célula
        const longe = borda + lado * 24;
        [[88, 'K⁺', 'var(--cor-6)', 'estoma-seta-k', r.k], [132, 'H₂O', 'var(--cor-1)', 'estoma-seta-agua', r.agua]].forEach(([y, nome, cor, cl, sentido]) => {
          const entra = sentido === 'entra';
          seta(entra ? longe : borda - lado * 2, y, entra ? borda - lado * 2 : longe, y, cor, cl, { 'data-sentido': sentido });
          texto((borda + longe) / 2, y - 7, nome);
        });
      });
      svg.setAttribute('aria-label', 'Estoma visto de cima, ' + condicoes() + ': ostíolo ' + r.ostiolo + '; K⁺ ' + r.k + ' e água ' + r.agua + ' nas células-guarda, que ficam ' + (r.turgidas ? 'túrgidas' : 'flácidas')
        + '. Teclas: L luz, A água no solo, C CO₂.');
      return r;
    }

    function textoEstoma(r) {
      const dl = criar('dl', 'painel-valores');
      const linha = (rot, v) => { dl.appendChild(criar('dt', '', rot)); dl.appendChild(criar('dd', '', v)); };
      linha('Luz', est.luz ? 'sim' : 'não');
      linha('Água no solo', est.agua ? 'sim' : 'não');
      linha('CO₂', est.co2 ? 'alto' : 'baixo');
      linha('Ostíolo', r.ostiolo);
      linha('K⁺', r.k === 'entra' ? 'entra nas células-guarda' : 'sai das células-guarda');
      linha('Água', r.agua === 'entra' ? 'entra por osmose' : 'sai por osmose');
      linha('Células-guarda', r.turgidas ? 'túrgidas' : 'flácidas');
      zonaTexto.appendChild(dl);
      resumo.textContent = 'Estoma ' + condicoes() + ': ostíolo ' + r.ostiolo + '; K⁺ ' + r.k + ', água ' + r.agua + ' por osmose e células-guarda ' + (r.turgidas ? 'túrgidas' : 'flácidas') + '.';
      zonaTexto.appendChild(criar('p', 'esq-legenda', 'Regra: o estoma abre se houver luz, houver água no solo e o CO₂ não for alto; sem água fecha sempre, porque a falta de água sobrepõe-se à luz.'));
      if (est.luz && !est.agua) zonaTexto.appendChild(criar('p', 'esq-legenda', 'Neste caso há luz, mas sem água o estoma fica fechado.'));
      zonaTexto.appendChild(criar('p', 'esq-legenda', 'Estoma aberto: o K⁺ entra nas células-guarda, a água entra por osmose, as células-guarda ficam túrgidas e afastam-se, abrindo o ostíolo. Estoma fechado: o K⁺ sai, a água sai por osmose, as células-guarda ficam flácidas e o ostíolo fecha.'));
      zonaTexto.appendChild(criar('p', 'esq-legenda', 'Modelo qualitativo: o esquema não tem escala.'));
      zonaTexto.appendChild(fonte('estoma-fonte', Manual.dadosBiologia.fontes.estoma));
    }

    function atualizar() {
      botoes.luz.forEach((b, k) => b.setAttribute('aria-pressed', k === est.luz ? 'true' : 'false'));
      botoes.agua.forEach((b, k) => b.setAttribute('aria-pressed', k === est.agua ? 'true' : 'false'));
      botoes.co2.forEach((b, k) => b.setAttribute('aria-pressed', k === est.co2 ? 'true' : 'false'));
      svg.textContent = '';
      zonaTexto.textContent = '';
      const r = desenhar();
      if (soVer) resumo.textContent = 'Estoma visto de cima, ' + condicoes() + '.';
      else textoEstoma(r);
    }

    if (!soVer) {
      ouvir(svg, 'keydown', (ev) => {
        const chave = { l: 'luz', a: 'agua', c: 'co2' }[String(ev.key).toLowerCase()];
        if (!chave) return;
        ev.preventDefault();
        est[chave] = !est[chave];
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
