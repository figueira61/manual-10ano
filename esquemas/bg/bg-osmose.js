globalThis.Manual = globalThis.Manual || {};
Manual.esquemas = Manual.esquemas || {};

// Esquema bg-osmose: célula animal ou vegetal num meio hipotónico, isotónico ou hipertónico (o meio é sempre o exterior em
// relação ao interior da célula). A aluna escolhe o tipo de célula e o meio (botões ou setas) e vê o movimento da água, o
// estado da célula (texto de Manual.biologia.estadoCelula, a única fonte) e o gráfico da variação de massa contra a
// concentração exterior, com o ponto isotónico (Manual.biologia.pontoIsotonico). O gráfico e as concentrações em mol/dm³ só
// aparecem para a célula vegetal (modelo de tecido de batata ou cenoura em soluções de sacarose; Manual.biologia.variacaoMassa e
// Manual.dadosBiologia.osmose), não medições. A célula animal mostra só o sentido da água e o estado (qualitativo, sem números).
// Teclado: esquerda e direita mudam o meio; cima e baixo mudam o tipo de célula. Sem animação (prefers-reduced-motion).
// Opções: { tipo: 'animal' | 'vegetal', meio: 'hipotonico' | 'isotonico' | 'hipertonico', modo: 'so-ver', cInterior, cExterior }.
// No modo 'so-ver' (figura de enunciado) só se desenha a célula no recipiente: sem meio, sem estado, sem sentido da água,
// sem gráfico e sem ponto isotónico; as concentrações só aparecem se as opções cInterior e cExterior as derem.
Manual.esquemas.registar('bg-osmose', {
  montar(el, opcoes) {
    opcoes = opcoes || {};
    const NS = 'http://www.w3.org/2000/svg';
    const B = Manual.biologia;
    const D = Manual.dadosBiologia;
    const soVer = opcoes.modo === 'so-ver';
    const f1 = (v) => Math.round(v * 10) / 10;
    const num = (v, d) => String(Math.round(v * 10 ** d) / 10 ** d).replace('.', ',').replace('-', '−');
    const MEIOS = ['hipotonico', 'isotonico', 'hipertonico'];
    const NOME_MEIO = { hipotonico: 'hipotónico', isotonico: 'isotónico', hipertonico: 'hipertónico' };
    const AGUA = { entra: 'a água entra na célula', sai: 'a água sai da célula', equilibrio: 'a água entra e sai em igual quantidade (em equilíbrio)' };
    const M = B.modeloOsmose();
    const est = {
      tipo: opcoes.tipo === 'vegetal' ? 'vegetal' : 'animal',
      meio: MEIOS.includes(opcoes.meio) ? opcoes.meio : 'hipotonico',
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
    const raiz = criar('div', 'esq-osmose');
    el.appendChild(raiz);
    const botoesTipo = new Map();
    const botoesMeio = new Map();
    if (!soVer) {
      const z0 = criar('div', 'esq-controlos');
      z0.appendChild(criar('span', '', 'Célula: '));
      [['animal', 'célula animal'], ['vegetal', 'célula vegetal']].forEach(([k, t]) => {
        const b = criar('button', 'botao osmose-tipo', t);
        b.type = 'button';
        ouvir(b, 'click', () => { est.tipo = k; atualizar(); });
        botoesTipo.set(k, b);
        z0.appendChild(b);
      });
      raiz.appendChild(z0);
      const z1 = criar('div', 'esq-controlos');
      z1.appendChild(criar('span', '', 'Meio exterior: '));
      MEIOS.forEach((k) => {
        const b = criar('button', 'botao osmose-meio', 'meio ' + NOME_MEIO[k]);
        b.type = 'button';
        ouvir(b, 'click', () => { est.meio = k; atualizar(); });
        botoesMeio.set(k, b);
        z1.appendChild(b);
      });
      raiz.appendChild(z1);
    }

    const W = 320, H = 152, H_VEG = 290;
    const svg = svgEl('svg', Object.assign({ viewBox: '0 0 ' + W + ' ' + H, width: '100%', class: 'osmose-svg' },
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
    const texto = (x, y, t, ancora, tam, extra, classe) => {
      const e = svgEl('text', Object.assign({ x, y, 'text-anchor': ancora || 'middle', 'font-size': tam || 9, fill: 'var(--texto)' }, HALO, extra, classe ? { class: classe } : {}), svg);
      e.textContent = t;
      return e;
    };

    const CY = 66;
    // Desenha a célula no recipiente. Devolve os limites esquerdo e direito do que se vê da célula (onde chegam as setas).
    function desenharCelula(tipo, estado) {
      const verde = { fill: 'var(--cor-3)', 'fill-opacity': 0.25, stroke: 'var(--cor-3)', 'stroke-width': 1.4 };
      if (tipo === 'animal') {
        const cor = { fill: 'var(--cor-2)', 'fill-opacity': 0.25, stroke: 'var(--cor-2)', 'stroke-width': 1.6 };
        let L = 132, R = 188;
        if (estado === 'lise') {
          svgEl('circle', Object.assign({ cx: 160, cy: CY, r: 38, class: 'osmose-celula', 'stroke-dasharray': '4 3' }, cor), svg);
          L = 122; R = 198;
        } else if (estado === 'enrugada (crenada)') {
          const p = [];
          for (let i = 0; i < 20; i++) {
            const a = (i / 20) * 2 * Math.PI, r = i % 2 === 0 ? 24 : 18;
            p.push((i === 0 ? 'M' : 'L') + f1(160 + r * Math.cos(a)) + ' ' + f1(CY + r * Math.sin(a)));
          }
          svgEl('path', Object.assign({ d: p.join(' ') + ' Z', class: 'osmose-celula' }, cor), svg);
          L = 136; R = 184;
        } else {
          svgEl('circle', Object.assign({ cx: 160, cy: CY, r: 28, class: 'osmose-celula' }, cor), svg);
        }
        svgEl('circle', { cx: 160, cy: CY, r: 7, fill: 'var(--cor-4)', 'fill-opacity': 0.5, stroke: 'var(--cor-4)', 'stroke-width': 1 }, svg);
        return [L, R];
      }
      // célula vegetal: parede (fixa) e protoplasto
      svgEl('rect', { x: 124, y: 26, width: 72, height: 80, fill: 'none', stroke: 'var(--cor-3)', 'stroke-width': 3, class: 'osmose-parede' }, svg);
      const inset = estado === 'túrgida' ? 3 : estado === 'plasmolisada' ? 22 : 9;
      svgEl('rect', Object.assign({ x: 124 + inset + 1.5, y: 26 + inset + 1.5, width: 72 - 2 * inset - 3, height: 80 - 2 * inset - 3, class: 'osmose-celula' }, verde), svg);
      svgEl('circle', { cx: 160, cy: CY, r: 6, fill: 'var(--cor-4)', 'fill-opacity': 0.5, stroke: 'var(--cor-4)', 'stroke-width': 1 }, svg);
      return [124 + inset + 1.5, 196 - inset - 1.5];
    }
    // Seta horizontal (de x1 a x2, a y) com a ponta em x2.
    function seta(x1, x2, y, sentido) {
      const d = x2 > x1 ? -1 : 1;
      return svgEl('path', {
        class: 'osmose-seta', 'data-sentido': sentido, fill: 'none', stroke: 'var(--cor-1)', 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
        d: 'M' + f1(x1) + ' ' + f1(y) + ' L' + f1(x2) + ' ' + f1(y) + ' M' + f1(x2 + d * 5) + ' ' + f1(y - 3.5) + ' L' + f1(x2) + ' ' + f1(y) + ' L' + f1(x2 + d * 5) + ' ' + f1(y + 3.5),
      }, svg);
    }
    function desenharAgua(sentido, L, R) {
      const par = sentido === 'equilibrio';
      const yA = par ? CY - 6 : CY, yB = par ? CY + 6 : CY;
      const dentro = (lado, y) => (lado === 'e' ? seta(L - 46, L - 6, y, sentido) : seta(R + 46, R + 6, y, sentido));
      const fora = (lado, y) => (lado === 'e' ? seta(L + 6, L - 40, y, sentido) : seta(R - 6, R + 40, y, sentido));
      for (const lado of ['e', 'd']) {
        if (sentido === 'entra') dentro(lado, yA);
        else if (sentido === 'sai') fora(lado, yA);
        else { dentro(lado, yA); fora(lado, yB); }
      }
      texto(f1(L - 26), CY - 13, 'H₂O', 'middle', 9);
    }

    const tipoNome = (t) => 'célula ' + t;
    function recipiente(cInt, cExt) {
      svgEl('rect', { x: 16, y: 14, width: 288, height: 110, fill: 'var(--cor-1)', 'fill-opacity': 0.1, stroke: 'var(--cor-eixos)', 'stroke-width': 1.2, class: 'osmose-recipiente' }, svg);
      if (cExt !== null) {
        texto(24, 28, 'meio exterior', 'start', 9, { fill: 'var(--texto-suave)' });
        texto(24, 40, num(cExt, 3) + ' mol/dm³', 'start', 9);
      }
      if (cInt !== null) {
        texto(296, 28, 'interior da célula', 'end', 9, { fill: 'var(--texto-suave)' });
        texto(296, 40, num(cInt, 3) + ' mol/dm³', 'end', 9);
      }
    }

    // Gráfico da variação de massa (%) contra a concentração exterior (mol/dm³): modelo linear de variacaoMassa.
    function grafico(cAtual, dmAtual) {
      const X0 = 40, X1 = 308, YT = 184, YB = 256, YZ = (YT + YB) / 2;
      const N = 24;
      const pares = [];
      for (let i = 0; i <= N; i++) { const c = (M.cMax * i) / N; pares.push({ c, dm: B.variacaoMassa(c, M.cIso, M.k) }); }
      const iso = B.pontoIsotonico(pares);
      const ymax = Math.ceil(Math.max(...pares.map((q) => Math.abs(q.dm))) / 5) * 5;
      const px = (c) => f1(X0 + (c / M.cMax) * (X1 - X0));
      const py = (dm) => f1(YZ - (dm / ymax) * (YZ - YT));
      texto(4, 162, 'tecido vegetal (batata ou cenoura), modelo', 'start', 9);
      texto(4, 174, 'variação de massa (%)', 'start', 9);
      svgEl('path', { class: 'eixo', d: 'M' + X0 + ' ' + YT + ' L' + X0 + ' ' + YB, fill: 'none', stroke: 'var(--cor-eixos)', 'stroke-width': 0.9 }, svg);
      svgEl('path', { class: 'eixo', d: 'M' + X0 + ' ' + YZ + ' L' + X1 + ' ' + YZ, fill: 'none', stroke: 'var(--cor-eixos)', 'stroke-width': 0.9 }, svg);
      [[ymax, '+' + ymax, YT + 3], [0, '0', YZ + 3], [-ymax, '−' + ymax, YB]].forEach(([, t, y]) => texto(X0 - 4, y, t, 'end', 9, { fill: 'var(--texto-suave)' }));
      for (let c = 0; c <= M.cMax + 1e-9; c += 0.2) {
        svgEl('path', { d: 'M' + px(c) + ' ' + YB + ' L' + px(c) + ' ' + (YB + 2.5), fill: 'none', stroke: 'var(--cor-eixos)', 'stroke-width': 0.8 }, svg);
        texto(px(c), YB + 12, num(c, 1), 'middle', 9, { fill: 'var(--texto-suave)' });
      }
      texto((X0 + X1) / 2, YB + 25, 'concentração do meio exterior (mol/dm³)', 'middle', 9);
      svgEl('path', { class: 'osmose-curva', d: pares.map((q, i) => (i ? 'L' : 'M') + px(q.c) + ' ' + py(q.dm)).join(' '), fill: 'none', stroke: 'var(--cor-2)', 'stroke-width': 1.8 }, svg);
      svgEl('circle', { class: 'osmose-iso', 'data-c': String(iso), cx: px(iso), cy: YZ, r: 5.5, fill: 'none', stroke: 'var(--cor-3)', 'stroke-width': 1.8 }, svg);
      texto(px(iso) + 9, YZ - 17, 'ponto isotónico', 'start', 9, { fill: 'var(--cor-3)' });
      texto(px(iso) + 9, YZ - 6, num(iso, 3) + ' mol/dm³', 'start', 9);
      svgEl('circle', { class: 'osmose-ponto', 'data-c': String(cAtual), 'data-dm': String(dmAtual), cx: px(cAtual), cy: py(dmAtual), r: 2.8, fill: 'var(--cor-6)', stroke: 'var(--texto)', 'stroke-width': 0.8 }, svg);
      return iso;
    }

    function atualizar() {
      const tipo = est.tipo;
      botoesTipo.forEach((b, k) => b.setAttribute('aria-pressed', k === tipo ? 'true' : 'false'));
      botoesMeio.forEach((b, k) => b.setAttribute('aria-pressed', k === est.meio ? 'true' : 'false'));
      svg.textContent = '';
      zonaTexto.textContent = '';
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      const dl = criar('dl', 'painel-valores');
      const linha = (r, v) => { dl.appendChild(criar('dt', '', r)); dl.appendChild(criar('dd', '', v)); };
      linha('Célula', tipo);

      if (soVer) {
        const dado = Number.isFinite(opcoes.cInterior) && Number.isFinite(opcoes.cExterior);
        recipiente(dado ? opcoes.cInterior : null, dado ? opcoes.cExterior : null);
        desenharCelula(tipo, tipo === 'animal' ? 'normal' : 'flácida');
        texto(160, 142, tipoNome(tipo), 'middle', 10);
        svg.setAttribute('aria-label', 'Esquema de uma ' + tipoNome(tipo) + ' dentro de um recipiente com solução'
          + (dado ? ', com as concentrações ' + num(opcoes.cInterior, 3) + ' mol/dm³ no interior da célula e ' + num(opcoes.cExterior, 3) + ' mol/dm³ no meio exterior.' : '.'));
        resumo.textContent = (tipo === 'animal' ? 'Célula animal' : 'Célula vegetal') + ' num recipiente com solução.';
        if (dado) { linha('Concentração interior', num(opcoes.cInterior, 3) + ' mol/dm³'); linha('Concentração exterior', num(opcoes.cExterior, 3) + ' mol/dm³'); }
        zonaTexto.appendChild(dl);
        return;
      }

      const cExt = est.meio === 'isotonico' ? M.cIso : M.exemplos[est.meio];
      const meio = B.meioRelativo(M.cIso, cExt);
      const estado = B.estadoCelula(tipo, meio);
      const sentido = B.sentidoAgua(meio);
      const dm = B.variacaoMassa(cExt, M.cIso, M.k);
      const veg = tipo === 'vegetal';
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + (veg ? H_VEG : H));

      recipiente(veg ? M.cIso : null, veg ? cExt : null);
      const [L, R] = desenharCelula(tipo, estado);
      desenharAgua(sentido, L, R);
      texto(160, 142, tipoNome(tipo) + ' em meio ' + NOME_MEIO[meio], 'middle', 10);
      const iso = veg ? grafico(cExt, dm) : null;

      svg.setAttribute('aria-label', 'Esquema de uma ' + tipoNome(tipo) + ' em meio ' + NOME_MEIO[meio] + ': ' + AGUA[sentido] + '; estado da célula: ' + estado
        + '.' + (veg ? ' O gráfico (modelo de tecido vegetal) mostra a variação de massa contra a concentração do meio exterior, com o ponto isotónico em ' + num(iso, 3) + ' mol/dm³.' : '') + ' '
        + 'Setas esquerda e direita: meio; cima e baixo: tipo de célula.');
      resumo.textContent = (tipo === 'animal' ? 'Célula animal' : 'Célula vegetal') + ' em meio ' + NOME_MEIO[meio] + ': ' + AGUA[sentido] + '; estado da célula: ' + estado + '.';

      linha('Meio exterior', NOME_MEIO[meio]);
      linha('Água', AGUA[sentido]);
      linha('Estado da célula', estado);
      if (veg) {
        linha('Concentração exterior', num(cExt, 3) + ' mol/dm³');
        linha('Concentração interior', num(M.cIso, 3) + ' mol/dm³');
        linha('Variação de massa', (dm > 0 ? '+' : '') + num(dm, 1) + ' %');
        linha('Ponto isotónico', num(iso, 3) + ' mol/dm³');
      }
      zonaTexto.appendChild(dl);
      zonaTexto.appendChild(criar('p', 'esq-legenda', '«Hipotónico», «isotónico» e «hipertónico» dizem sempre o meio exterior em relação ao interior da célula.'));
      if (!veg) return;
      zonaTexto.appendChild(criar('p', 'esq-legenda', 'O gráfico é um modelo linear para tecido vegetal (batata ou cenoura em soluções de sacarose): variação de massa = ' + num(M.k, 0) + ' × (concentração isotónica − concentração exterior), em % e mol/dm³; não são medições. '
        + 'No ponto isotónico a variação de massa é nula.'));
      zonaTexto.appendChild(fonte('osmose-fonte', D.fontes.osmose));
    }

    if (!soVer) {
      ouvir(svg, 'keydown', (ev) => {
        const d = { ArrowLeft: ['meio', -1], ArrowRight: ['meio', 1], ArrowUp: ['tipo', -1], ArrowDown: ['tipo', 1] }[ev.key];
        if (!d) return;
        ev.preventDefault();
        if (d[0] === 'meio') est.meio = MEIOS[Math.min(MEIOS.length - 1, Math.max(0, MEIOS.indexOf(est.meio) + d[1]))];
        else est.tipo = d[1] > 0 ? 'vegetal' : 'animal';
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
