globalThis.Manual = globalThis.Manual || {};
Manual.esquemas = Manual.esquemas || {};

// Esquema bg-seiva: dois separadores (modelos qualitativos, sem unidades).
// «Xilema»: a transpiração (baixa, média, alta) e a água no solo dão a tensão na coluna de água e a velocidade de subida da
// seiva xilémica (bruta), com a pressão radicular à parte (Manual.biologia.subidaSeiva). Sem água no solo o fluxo para e a
// tensão sobe ao máximo (regra de subidaSeiva).
// «Floema (Münch)»: cenários fonte → dreno que são todos pares válidos de Manual.biologia.sentidoFloema (4 do catálogo e 2 com
// um fruto a uma altura explícita, abaixo ou acima da folha); mostra os passos do fluxo de massa e o sentido (desce ou sobe).
// Teclado: nos botões dos separadores, esquerda, direita, Home e End; com o esquema focado, esquerda e direita mudam de
// separador, cima e baixo mudam a transpiração (xilema) ou o cenário (floema) e «S» alterna a água no solo.
// Sem animação (prefers-reduced-motion): o esquema é estático.
// Opções: { separador: 'xilema' | 'floema', transpiracao, aguaSolo, cenario (índice), semente, modo: 'so-ver' }. A semente
// escolhe o estado inicial que as outras opções não fixam. No modo 'so-ver' (figura de enunciado) só se desenha a planta com os
// nomes dos órgãos: sem tensão, velocidade, setas, pressão radicular, fonte, dreno, sentido nem passos.
Manual.esquemas.registar('bg-seiva', {
  montar(el, opcoes) {
    opcoes = opcoes || {};
    const NS = 'http://www.w3.org/2000/svg';
    const B = Manual.biologia;
    const soVer = opcoes.modo === 'so-ver';
    const f1 = (v) => Math.round(v * 10) / 10;
    const SEPARADORES = ['xilema', 'floema'];
    const TRANSP = ['baixa', 'media', 'alta'];
    const NOME_TRANSP = { baixa: 'baixa', media: 'média', alta: 'alta' };
    const ROTULO_TRANSP = { baixa: 'transpiração baixa', media: 'transpiração média', alta: 'transpiração alta' };
    // Alturas só para o desenho dos casos do catálogo (a ordem vem do catálogo de sentidoFloema, não destas alturas).
    const ORGAOS = {
      'folha-adulta': { nome: 'folha adulta', h: 1, fem: true },
      raiz: { nome: 'raiz', h: -0.25, fem: true },
      tuberculo: { nome: 'tubérculo', h: -0.1, fem: false },
      'gomo-apical': { nome: 'gomo apical', h: 2, fem: false },
    };
    const folha = { orgao: 'folha adulta', altura: 1 };
    const CENARIOS = [
      { rotulo: 'folha adulta → raiz', f: 'folha-adulta', d: 'raiz' },
      { rotulo: 'folha adulta → tubérculo', f: 'folha-adulta', d: 'tuberculo' },
      { rotulo: 'folha adulta → gomo apical', f: 'folha-adulta', d: 'gomo-apical' },
      { rotulo: 'tubérculo → gomo apical', f: 'tuberculo', d: 'gomo-apical' },
      { rotulo: 'folha adulta → fruto (abaixo da folha)', f: folha, d: { orgao: 'fruto', altura: 0.5 } },
      { rotulo: 'folha adulta → fruto (acima da folha)', f: folha, d: { orgao: 'fruto', altura: 1.5 } },
    ];
    const infoOrgao = (o) => (typeof o === 'string' ? ORGAOS[o] : { nome: o.orgao, h: o.altura, fem: o.orgao !== 'fruto' });
    const comArtigo = (o) => (o.fem ? 'a ' : 'o ') + o.nome;

    // estado inicial: opções primeiro; a semente decide o resto
    const rng = Number.isFinite(opcoes.semente) ? Manual.aleatorio.criar(Math.floor(opcoes.semente) >>> 0) : null;
    const sorte = (n) => (rng ? Math.floor(rng() * n) : 0);
    const sSep = sorte(2), sTransp = sorte(3), sSolo = sorte(2), sCen = sorte(CENARIOS.length);
    const est = {
      sep: opcoes.separador === 'xilema' || opcoes.separador === 'floema' ? opcoes.separador : (rng ? SEPARADORES[sSep] : 'xilema'),
      transp: TRANSP.includes(opcoes.transpiracao) ? opcoes.transpiracao : (rng ? TRANSP[sTransp] : 'media'),
      solo: typeof opcoes.aguaSolo === 'boolean' ? opcoes.aguaSolo : (rng ? sSolo === 0 : true),
      cen: Number.isInteger(opcoes.cenario) && opcoes.cenario >= 0 && opcoes.cenario < CENARIOS.length ? opcoes.cenario : (rng ? sCen : 0),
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
    const raiz = criar('div', 'esq-seiva');
    el.appendChild(raiz);
    const botoesSep = new Map(), botoesTransp = new Map(), botoesSolo = new Map(), botoesCen = [];
    let barra = null, zonaXilema = null, zonaFloema = null;
    if (!soVer) {
      barra = criar('div', 'esq-controlos');
      barra.setAttribute('role', 'tablist');
      barra.setAttribute('aria-label', 'Separadores');
      [['xilema', 'Xilema'], ['floema', 'Floema (Münch)']].forEach(([k, t]) => {
        const b = criar('button', 'botao seiva-separador', t);
        b.type = 'button';
        b.setAttribute('role', 'tab');
        ouvir(b, 'click', () => { est.sep = k; atualizar(); });
        botoesSep.set(k, b);
        barra.appendChild(b);
      });
      raiz.appendChild(barra);
      zonaXilema = criar('div');
      const z1 = criar('div', 'esq-controlos');
      TRANSP.forEach((k) => {
        const b = criar('button', 'botao seiva-transp', ROTULO_TRANSP[k]);
        b.type = 'button';
        ouvir(b, 'click', () => { est.transp = k; atualizar(); });
        botoesTransp.set(k, b);
        z1.appendChild(b);
      });
      zonaXilema.appendChild(z1);
      const z2 = criar('div', 'esq-controlos');
      [[true, 'solo com água'], [false, 'sem água no solo']].forEach(([k, t]) => {
        const b = criar('button', 'botao seiva-solo', t);
        b.type = 'button';
        ouvir(b, 'click', () => { est.solo = k; atualizar(); });
        botoesSolo.set(k, b);
        z2.appendChild(b);
      });
      zonaXilema.appendChild(z2);
      raiz.appendChild(zonaXilema);
      zonaFloema = criar('div', 'esq-controlos');
      CENARIOS.forEach((c, i) => {
        const b = criar('button', 'botao seiva-cenario', c.rotulo);
        b.type = 'button';
        ouvir(b, 'click', () => { est.cen = i; atualizar(); });
        botoesCen.push(b);
        zonaFloema.appendChild(b);
      });
      raiz.appendChild(zonaFloema);
    }

    const W = 320, H = 230;
    const svg = svgEl('svg', Object.assign({ viewBox: '0 0 ' + W + ' ' + H, width: '100%', class: 'seiva-svg' },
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
    // Seta de (x1, y1) para (x2, y2) num só path (haste e cabeça).
    function seta(x1, y1, x2, y2, cor, classe, extra) {
      const d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d;
      const bx = x2 - 7 * ux, by = y2 - 7 * uy;
      return svgEl('path', Object.assign({
        class: classe, fill: cor, stroke: cor, 'stroke-width': 2, 'stroke-linejoin': 'round',
        d: 'M' + f1(x1) + ' ' + f1(y1) + ' L' + f1(bx) + ' ' + f1(by) + ' M' + f1(x2) + ' ' + f1(y2) + ' L' + f1(bx - 3.5 * uy) + ' ' + f1(by + 3.5 * ux) + ' L' + f1(bx + 3.5 * uy) + ' ' + f1(by - 3.5 * ux) + ' Z',
      }, extra), svg);
    }

    // ---------- separador «Xilema» ----------
    function xilema() {
      const r = B.subidaSeiva({ transpiracao: est.transp, aguaSolo: est.solo });
      const nivel = TRANSP.indexOf(est.transp) + 1;
      const YS = 172;
      svg.setAttribute('aria-label', 'Esquema de uma planta: folha, caule com xilema e raiz no solo, com ' + (est.solo ? 'água' : 'o solo seco') + '; transpiração ' + NOME_TRANSP[est.transp] + '.'
        + (soVer ? '' : ' Tensão ' + r.tensao + ' de 3 e velocidade de subida ' + r.velocidade + ' de 3. Setas esquerda e direita: separador; cima e baixo: transpiração; S: água no solo.'));
      // solo, caule, folha e raiz
      svgEl('path', { d: 'M8 ' + YS + ' L312 ' + YS, fill: 'none', stroke: 'var(--cor-eixos)', 'stroke-width': 1, 'stroke-dasharray': '4 3' }, svg);
      svgEl('rect', { x: 144, y: 60, width: 12, height: YS - 60, fill: 'var(--cor-1)', 'fill-opacity': 0.18, stroke: 'var(--cor-eixos)', 'stroke-width': 1.2 }, svg);
      svgEl('ellipse', { cx: 150, cy: 44, rx: 42, ry: 16, fill: 'var(--cor-3)', 'fill-opacity': 0.35, stroke: 'var(--cor-3)', 'stroke-width': 1.5 }, svg);
      svgEl('path', { d: 'M150 ' + YS + ' L150 205 M150 182 L120 200 M150 182 L180 200', fill: 'none', stroke: 'var(--cor-5)', 'stroke-width': 2, 'stroke-linecap': 'round' }, svg);
      texto(150, 47, 'folha');
      texto(162, 118, 'xilema', 'start');
      texto(190, 208, 'raiz', 'start');
      texto(8, 166, 'solo', 'start', { fill: 'var(--texto-suave)' });
      // água no solo (condição)
      if (est.solo) [[30, 206], [64, 214], [236, 184], [266, 198], [292, 212], [214, 214]].forEach(([x, y]) => svgEl('circle', { cx: x, cy: y, r: 3, fill: 'var(--cor-1)', 'fill-opacity': 0.7, stroke: 'none' }, svg));
      texto(8, 226, est.solo ? 'água no solo' : 'solo seco', 'start', { fill: 'var(--texto-suave)' });
      // transpiração (condição): setas de vapor de água por cima da folha
      for (let k = 0; k < nivel; k++) seta(114 + k * 36, 26, 114 + k * 36, 8, 'var(--cor-6)', 'seiva-vapor');
      texto(200, 18, 'transpiração', 'start');
      if (soVer) return r;
      // subida da seiva: uma seta por nível de velocidade
      for (let k = 0; k < r.velocidade; k++) seta(150, 164 - k * 36, 150, 140 - k * 36, 'var(--cor-1)', 'seiva-seta-xilema', { 'data-sentido': 'sobe' });
      // pressão radicular (à parte): só quando é relevante
      if (r.pressaoRadicularRelevante) {
        seta(112, 206, 112, 182, 'var(--cor-2)', 'seiva-pressao-radicular');
        texto(104, 194, 'pressão radicular', 'end');
      }
      // medidores de tensão e de velocidade
      [['tensão', 214, r.tensao, 'var(--cor-6)', 'seiva-barra-tensao'], ['velocidade', 286, r.velocidade, 'var(--cor-1)', 'seiva-barra-velocidade']].forEach(([nome, cx, n, cor, cl]) => {
        texto(cx, 44, nome);
        texto(cx, 56, n + '/3');
        svgEl('rect', { x: cx - 7, y: 62, width: 14, height: 100, fill: 'none', stroke: 'var(--cor-eixos)', 'stroke-width': 1 }, svg);
        if (n > 0) svgEl('rect', { class: cl, 'data-nivel': String(n), x: cx - 7, y: f1(162 - (100 * n) / 3), width: 14, height: f1((100 * n) / 3), fill: cor, 'fill-opacity': 0.8, stroke: 'none' }, svg);
      });
      return r;
    }

    function textoXilema(r) {
      const dl = criar('dl', 'painel-valores');
      const linha = (rot, v) => { dl.appendChild(criar('dt', '', rot)); dl.appendChild(criar('dd', '', v)); };
      linha('Transpiração', NOME_TRANSP[est.transp]);
      linha('Água no solo', est.solo ? 'sim' : 'não');
      linha('Tensão no xilema', r.tensao + ' de 3');
      linha('Velocidade da subida', r.velocidade + ' de 3');
      linha('Pressão radicular', r.pressaoRadicularRelevante ? 'relevante' : 'pouco relevante');
      zonaTexto.appendChild(dl);
      resumo.textContent = 'Xilema, transpiração ' + NOME_TRANSP[est.transp] + ', ' + (est.solo ? 'solo com água' : 'sem água no solo') + ': tensão ' + r.tensao + ' de 3, velocidade de subida '
        + r.velocidade + ' de 3, pressão radicular ' + (r.pressaoRadicularRelevante ? 'relevante' : 'pouco relevante') + '.';
      if (!est.solo) zonaTexto.appendChild(criar('p', 'esq-legenda', 'Sem água no solo o fluxo para (velocidade 0) e a tensão no xilema sobe ao máximo: a coluna de água deixa de ser reposta, mas continua a ser puxada pela transpiração.'));
      zonaTexto.appendChild(criar('p', 'esq-legenda', 'A seiva xilémica (bruta), água com sais minerais, sobe pelo xilema porque a transpiração cria tensão na coluna de água, que se mantém contínua pela coesão entre as moléculas de água e pela adesão às paredes dos vasos (teoria da tensão-coesão-adesão). A pressão radicular empurra a seiva por baixo, mas só conta quando quase não há transpiração (de noite, com o solo húmido).'));
      zonaTexto.appendChild(criar('p', 'esq-legenda', 'Modelo qualitativo: níveis de 0 a 3, sem unidades, não são medições.'));
      zonaTexto.appendChild(fonte('seiva-fonte', Manual.dadosBiologia.fontes.seiva));
    }

    // ---------- separador «Floema (Münch)» ----------
    function floema() {
      const c = CENARIOS[est.cen];
      const sentido = B.sentidoFloema(c.f, c.d); // só pares válidos: nunca lança
      const fo = infoOrgao(c.f), dr = infoOrgao(c.d);
      const py = (h) => f1(205 - (h + 0.3) * 76);
      const yf = py(fo.h), yd = py(dr.h);
      const XS = 64, XD = 206, XT = 120;
      svg.setAttribute('aria-label', 'Esquema de uma planta com o caule e dois órgãos: ' + fo.nome + ' e ' + dr.nome + '.'
        + (soVer ? '' : ' Fonte: ' + fo.nome + '; dreno: ' + dr.nome + '; a seiva floémica (elaborada) ' + sentido + '. Setas esquerda e direita: separador; cima e baixo: cenário.'));
      svgEl('path', { d: 'M8 ' + py(0) + ' L312 ' + py(0), fill: 'none', stroke: 'var(--cor-eixos)', 'stroke-width': 1, 'stroke-dasharray': '4 3' }, svg);
      texto(312, f1(py(0) - 4), 'solo', 'end', { fill: 'var(--texto-suave)' });
      svgEl('rect', { x: XT - 4, y: 24, width: 8, height: 181, fill: 'var(--cor-5)', 'fill-opacity': 0.3, stroke: 'var(--cor-eixos)', 'stroke-width': 1 }, svg);
      const organo = (x, y, o, papel, cor, classe) => {
        svgEl('path', { d: 'M' + (x < XT ? x + 12 : x - 12) + ' ' + y + ' L' + (x < XT ? XT - 4 : XT + 4) + ' ' + y, fill: 'none', stroke: 'var(--cor-eixos)', 'stroke-width': 1.5 }, svg);
        svgEl('circle', { class: classe, 'data-y': String(y), cx: x, cy: y, r: 12, fill: soVer ? 'var(--cor-eixos)' : cor, 'fill-opacity': soVer ? 0.15 : 0.45, stroke: soVer ? 'var(--cor-eixos)' : cor, 'stroke-width': 1.8 }, svg);
        if (y > 120) { // por cima do círculo
          texto(x, y - 17, o.nome);
          if (!soVer) texto(x, y - 28, '(' + papel + ')', 'middle', { fill: 'var(--texto-suave)' });
        } else {
          texto(x, y + 25, o.nome);
          if (!soVer) texto(x, y + 36, '(' + papel + ')', 'middle', { fill: 'var(--texto-suave)' });
        }
      };
      organo(XS, yf, fo, 'fonte', 'var(--cor-2)', 'floema-fonte');
      organo(XD, yd, dr, 'dreno', 'var(--cor-1)', 'floema-dreno');
      if (soVer) {
        resumo.textContent = 'Esquema de uma planta com ' + comArtigo(fo) + ' e ' + comArtigo(dr) + ', ' + (fo.fem && dr.fem ? 'ligadas' : 'ligados') + ' pelo caule.';
        return;
      }
      seta(XT + 14, yf, XT + 14, yd, 'var(--texto)', 'floema-seta', { 'data-sentido': sentido });
      const dl = criar('dl', 'painel-valores');
      const linha = (rot, v) => { dl.appendChild(criar('dt', '', rot)); dl.appendChild(criar('dd', '', v)); };
      linha('Fonte', fo.nome);
      linha('Dreno', dr.nome);
      linha('Sentido do fluxo', sentido);
      zonaTexto.appendChild(dl);
      const ol = criar('ol', 'floema-passos');
      [
        '1. Na fonte (' + fo.nome + '), a sacarose entra nos tubos crivosos do floema por transporte ativo (com as células de companhia).',
        '2. A água entra por osmose, vinda do xilema, porque o interior dos tubos ficou mais concentrado.',
        '3. A pressão sobe nos tubos da fonte e o fluxo de massa leva a seiva floémica (elaborada) para o dreno: neste cenário, ' + sentido + '.',
        '4. No dreno (' + dr.nome + ') há descarga: a sacarose sai do floema (é usada ou armazenada), a água sai por osmose e a pressão desce.',
      ].forEach((t) => ol.appendChild(criar('li', 'floema-passo', t)));
      zonaTexto.appendChild(ol);
      resumo.textContent = 'Floema, ' + c.rotulo + ': a seiva floémica (elaborada) ' + sentido + ', da fonte (' + fo.nome + ') para o dreno (' + dr.nome + ').';
      zonaTexto.appendChild(criar('p', 'esq-legenda', 'O fluxo de massa vai sempre da fonte para o dreno, em qualquer sentido; o sentido depende de onde estão a fonte e o dreno. Nos cenários do fruto a altura é a do cenário (fruto a 0,5 m, abaixo da folha, ou a 1,5 m, acima; folha a 1 m).'));
      zonaTexto.appendChild(criar('p', 'esq-legenda', 'Modelo qualitativo: o esquema não tem escala.'));
      zonaTexto.appendChild(fonte('seiva-fonte', Manual.dadosBiologia.fontes.floema));
    }

    function atualizar() {
      botoesSep.forEach((b, k) => b.setAttribute('aria-selected', k === est.sep ? 'true' : 'false'));
      botoesTransp.forEach((b, k) => b.setAttribute('aria-pressed', k === est.transp ? 'true' : 'false'));
      botoesSolo.forEach((b, k) => b.setAttribute('aria-pressed', k === est.solo ? 'true' : 'false'));
      botoesCen.forEach((b, i) => b.setAttribute('aria-pressed', i === est.cen ? 'true' : 'false'));
      if (zonaXilema) zonaXilema.style.display = est.sep === 'xilema' ? '' : 'none';
      if (zonaFloema) zonaFloema.style.display = est.sep === 'floema' ? '' : 'none';
      svg.textContent = '';
      zonaTexto.textContent = '';
      if (est.sep === 'xilema') {
        const r = xilema();
        if (soVer) resumo.textContent = 'Esquema de uma planta com folha, caule (xilema) e raiz no solo.';
        else textoXilema(r);
      } else floema();
    }

    function mudarSep(delta, absoluto) {
      const i = absoluto !== undefined ? absoluto : Math.min(SEPARADORES.length - 1, Math.max(0, SEPARADORES.indexOf(est.sep) + delta));
      est.sep = SEPARADORES[i];
      atualizar();
      const b = botoesSep.get(est.sep);
      if (b && typeof b.focus === 'function') b.focus();
    }
    if (!soVer) {
      ouvir(barra, 'keydown', (ev) => {
        const m = { ArrowLeft: [-1], ArrowRight: [1], Home: [0, 0], End: [0, SEPARADORES.length - 1] }[ev.key];
        if (!m) return;
        ev.preventDefault();
        mudarSep(m[0], m[1]);
      });
      ouvir(svg, 'keydown', (ev) => {
        if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') {
          ev.preventDefault();
          est.sep = SEPARADORES[Math.min(SEPARADORES.length - 1, Math.max(0, SEPARADORES.indexOf(est.sep) + (ev.key === 'ArrowRight' ? 1 : -1)))];
          atualizar();
        } else if (ev.key === 'ArrowUp' || ev.key === 'ArrowDown') {
          ev.preventDefault();
          const d = ev.key === 'ArrowDown' ? 1 : -1;
          if (est.sep === 'xilema') est.transp = TRANSP[Math.min(TRANSP.length - 1, Math.max(0, TRANSP.indexOf(est.transp) + d))];
          else est.cen = Math.min(CENARIOS.length - 1, Math.max(0, est.cen + d));
          atualizar();
        } else if ((ev.key === 's' || ev.key === 'S') && est.sep === 'xilema') {
          ev.preventDefault();
          est.solo = !est.solo;
          atualizar();
        }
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
