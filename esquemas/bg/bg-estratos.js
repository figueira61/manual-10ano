globalThis.Manual = globalThis.Manual || {};
Manual.esquemas = Manual.esquemas || {};

// Esquema bg-estratos: datação relativa num corte geológico gerado (Manual.geologia.gerarCorte): camadas, uma falha e/ou
// uma intrusão e, por vezes, uma discordância, cada elemento com uma letra sorteada. A aluna ordena os elementos do mais
// antigo para o mais recente e, ao verificar, vê o princípio aplicado em cada passo (sobreposição, interseção, inclusão)
// ou, se errar, o princípio que violou: o do primeiro par consecutivo da ordem certa que inverteu (Manual.geologia.ordemCorte).
//
// O desenho é «realista»: reconstrói a história do corte pela ordem certa. Cada camada deposita-se plana sobre a
// superfície do momento; a falha (normal) parte tudo o que existe e desce o bloco do lado para onde inclina; a intrusão
// (filão) atravessa o que existe até à superfície; antes de uma camada assentar sobre uma falha ou uma intrusão, a erosão
// aplana a superfície (linha ondulada). Se o corte não tiver aí uma discordância com letra, a superfície de erosão
// desenha-se na mesma, sem letra, e o texto di-lo.
//
// Ordenar funciona só pelo teclado: Tab ou setas para escolher um elemento, Enter (ou espaço) para o pegar, setas para o
// mudar de lugar, Enter (ou Esc) para o largar; o botão «Verificar» corrige. Também há botões ↑/↓ e arrastar com o rato.
// Sem animação: respeita prefers-reduced-motion.
//
// Opções: { semente: inteiro (o corte é gerarCorte(Manual.aleatorio.criar(semente))), modo: 'so-ver' }. No modo
// 'so-ver' (figura de enunciado) só se desenha o corte com as letras: sem ordenação e sem nada que revele a ordem (as
// letras e a legenda vêm por ordem alfabética).
Manual.esquemas.registar('bg-estratos', {
  montar(el, opcoes) {
    opcoes = opcoes || {};
    const NS = 'http://www.w3.org/2000/svg';
    const G = Manual.geologia;
    const soVer = opcoes.modo === 'so-ver';
    const NOME = { sobreposicao: 'princípio da sobreposição', intersecao: 'princípio da interseção', inclusao: 'princípio da inclusão' };
    const COR_ROCHA = { arenito: 'var(--cor-5)', 'calcário': 'var(--cor-3)', argilito: 'var(--cor-4)', conglomerado: 'var(--cor-6)', siltito: 'var(--cor-2)' };
    const f1 = (v) => Math.round(v * 10) / 10;

    function criar(tag, classe, texto) {
      const e = document.createElement(tag);
      if (classe) e.className = classe;
      if (texto !== undefined) e.textContent = texto;
      return e;
    }
    function svgEl(nome, atributos, pai) {
      const e = document.createElementNS(NS, nome);
      for (const k in atributos) e.setAttribute(k, atributos[k]);
      if (pai) pai.appendChild(e);
      return e;
    }
    const ouvintes = [];
    const ouvir = (alvo, tipo, fn, lista) => { alvo.addEventListener(tipo, fn); (lista || ouvintes).push([alvo, tipo, fn]); };
    const largarOuvintes = (lista) => { lista.forEach(([a, t, fn]) => a.removeEventListener(t, fn)); lista.length = 0; };

    // ---------------------------------------------------------------- estado

    const est = { corte: null, porId: null, lista: [], pegado: null, arrastado: null };
    function novoCorte(semente) {
      est.corte = G.gerarCorte(Manual.aleatorio.criar(semente >>> 0));
      est.porId = new Map(est.corte.elementos.map((e) => [e.id, e]));
      // lista inicial: por ordem alfabética das letras (nunca já ordenada)
      est.lista = est.corte.elementos.slice().sort((a, b) => (a.rotulo < b.rotulo ? -1 : 1)).map((e) => e.id);
      if (est.lista.every((id, i) => id === est.corte.ordem[i])) [est.lista[0], est.lista[1]] = [est.lista[1], est.lista[0]];
      est.pegado = null;
    }
    const sementeInicial = Number.isFinite(opcoes.semente) ? Math.floor(opcoes.semente) : Manual.aleatorio.novaSemente();
    novoCorte(sementeInicial);

    const elem = (id) => est.porId.get(id);
    function descricao(e) {
      if (e.tipo === 'camada') {
        const frag = (e.inclusoes || []).map((id) => elem(id)).filter(Boolean).map((x) => 'fragmentos de ' + x.rocha);
        return 'camada de ' + e.rocha + (frag.length ? ' com ' + frag.join(' e ') : '');
      }
      if (e.tipo === 'falha') return 'falha';
      if (e.tipo === 'intrusao') return 'intrusão de ' + e.rocha + ' (filão)';
      return 'superfície de erosão (discordância)';
    }
    const curta = (e) => (e.tipo === 'camada' ? 'camada de ' + e.rocha : e.tipo === 'intrusao' ? 'intrusão de ' + e.rocha : e.tipo === 'falha' ? 'falha' : 'discordância');
    const nome = (e) => e.rotulo + ' (' + curta(e) + ')';

    // ---------------------------------------------------------------- geometria do corte

    // A altura da viewBox ajusta-se a cada corte (sem faixa vazia por cima): YB é a base do corte e H = YB + 2.
    // Camadas de 52 unidades: mesmo a mais erodida (52 − 17) fica com ≥ 40 px numa figura de 375 px de largura.
    const W = 320;
    let H = 216, YB = 214;
    const X0 = 2, X1 = 318;
    const T = 52; // espessura de cada camada
    const D = 12; // rejeito da falha (descida do bloco)
    const E = 3; // erosão extra ao aplanar
    const XC = 150, KF = 0.35, KD = -0.45, MEIO_FILAO = 6; // a falha e o filão inclinam para lados opostos: cruzam-se bem

    // Recorte de um polígono pelo semiplano f(p) ≥ 0 (f linear; Sutherland–Hodgman com um só plano).
    function cortarPoligono(pts, f) {
      const r = [];
      for (let i = 0; i < pts.length; i++) {
        const P = pts[i], Q = pts[(i + 1) % pts.length];
        const fp = f(P), fq = f(Q);
        if (fp >= 0) r.push(P);
        if ((fp >= 0) !== (fq >= 0)) { const t = fp / (fp - fq); r.push([P[0] + t * (Q[0] - P[0]), P[1] + t * (Q[1] - P[1])]); }
      }
      return r.length >= 3 ? r : null;
    }
    // Recorte de uma linha poligonal: devolve os troços que ficam em f(p) ≥ 0.
    function cortarLinha(pts, f) {
      const r = [];
      let atual = f(pts[0]) >= 0 ? [pts[0]] : null;
      for (let i = 1; i < pts.length; i++) {
        const P = pts[i - 1], Q = pts[i];
        const fp = f(P), fq = f(Q);
        if ((fp >= 0) !== (fq >= 0)) {
          const t = fp / (fp - fq);
          const X = [P[0] + t * (Q[0] - P[0]), P[1] + t * (Q[1] - P[1])];
          if (atual) { atual.push(X); r.push(atual); atual = null; } else atual = [X];
        }
        if (fq >= 0 && atual) atual.push(Q);
      }
      if (atual && atual.length >= 2) r.push(atual);
      return r.filter((l) => l.length >= 2);
    }
    function cortarItens(itens, f) {
      const r = [];
      for (const it of itens) {
        if (it.forma === 'poligono') { const p = cortarPoligono(it.pts, f); if (p) r.push(Object.assign({}, it, { pts: p })); }
        else cortarLinha(it.pts, f).forEach((l) => r.push(Object.assign({}, it, { pts: l })));
      }
      return r;
    }
    // Troços de uma linha poligonal que ficam fora de um polígono convexo (o filão interrompe uma falha mais antiga).
    function foraDeConvexo(pts, poli) {
      const cx = poli.reduce((a, p) => a + p[0], 0) / poli.length, cy = poli.reduce((a, p) => a + p[1], 0) / poli.length;
      const lados = poli.map((A, i) => {
        const B = poli[(i + 1) % poli.length];
        const g = (p) => (B[0] - A[0]) * (p[1] - A[1]) - (B[1] - A[1]) * (p[0] - A[0]);
        const sinal = g([cx, cy]) >= 0 ? 1 : -1;
        return (p) => sinal * g(p); // ≥ 0 dentro
      });
      const r = [];
      for (let i = 1; i < pts.length; i++) {
        const P = pts[i - 1], Q = pts[i];
        let t0 = 0, t1 = 1;
        for (const f of lados) {
          const a = f(P), b = f(Q);
          if (a < 0 && b < 0) { t0 = 1; t1 = 0; break; }
          if (a < 0) t0 = Math.max(t0, a / (a - b));
          else if (b < 0) t1 = Math.min(t1, a / (a - b));
        }
        const em = (t) => [P[0] + t * (Q[0] - P[0]), P[1] + t * (Q[1] - P[1])];
        if (t0 >= t1) { r.push([P, Q]); continue; }
        if (t0 > 0.001) r.push([P, em(t0)]);
        if (t1 < 0.999) r.push([em(t1), Q]);
      }
      return r;
    }
    const dentro = (itens) => cortarItens(cortarItens(itens, (p) => YB - p[1]), (p) => X1 - p[0]);

    // Reconstrói o corte pela ordem cronológica e devolve os itens a desenhar (por ordem de pintura).
    function construir(corte) {
      const ordem = corte.ordem.map((id) => elem(id));
      const temFalha = ordem.some((e) => e.tipo === 'falha');
      // 1.ª passagem: só os níveis (para pôr o cruzamento da falha com o filão na parte que sobrevive à erosão)
      // e a altura do corte. Níveis relativos à base (0); as mesmas regras de erosão da 2.ª passagem.
      let S = 0, degrau = 0, perturbado = false;
      const topoDe = {};
      for (const e of ordem) {
        if (e.tipo === 'camada') {
          if (perturbado) { S += degrau + E; degrau = 0; perturbado = false; }
          S -= T;
        } else if (e.tipo === 'discordancia') {
          S += (perturbado ? degrau : 0) + E + 2; degrau = 0; perturbado = false;
        } else { topoDe[e.id] = S; perturbado = true; if (e.tipo === 'falha') degrau = D; }
      }
      // a superfície final do bloco que não desce é o ponto mais alto: fica 6 unidades abaixo do topo da viewBox
      YB = -S + 6;
      H = YB + 2;
      const topos = Object.values(topoDe).map((v) => YB + v);
      const yc = (YB + Math.max(...topos) + D + E) / 2;
      const xf = (y) => XC + KF * (y - yc);
      const xd = (y) => XC + KD * (y - yc);

      // 2.ª passagem: a história
      let itens = [];
      S = YB; degrau = 0; perturbado = false;
      const linhaOndulada = (y) => {
        const pts = [];
        for (let x = X0, k = 0; x <= X1 + 0.01; x += 7.5, k++) pts.push([x, y + (k % 2 ? -1.3 : 0)]);
        return pts;
      };
      function erodir(yE, extra) {
        itens = cortarItens(itens, (p) => p[1] - yE);
        itens.push(Object.assign({ forma: 'linha', pts: linhaOndulada(yE) }, extra));
        S = yE; degrau = 0; perturbado = false;
      }
      for (const e of ordem) {
        if (e.tipo === 'camada') {
          if (perturbado) erodir(S + degrau + E, { classe: 'erosao-sem-letra', sob: e.id });
          const base = S;
          // as camadas não se sobrepõem a nada: pintam-se primeiro (o resto corta-as ou limita-as)
          itens.unshift({ forma: 'poligono', el: e.id, classe: 'camada', pts: [[X0, base - T], [X1, base - T], [X1, base], [X0, base]] });
          S -= T;
          (e.inclusoes || []).forEach(() => {
            const x0 = xd(base);
            [-22, -10, 9, 21].forEach((dx, k) => {
              const cx = x0 + dx * 1.2, cy = base - 7 - (k % 2) * 6, r = 3.6;
              const hex = [];
              for (let a = 0; a < 6; a++) hex.push([cx + r * Math.cos((a * Math.PI) / 3), cy + r * Math.sin((a * Math.PI) / 3)]);
              itens.push({ forma: 'poligono', el: e.id, classe: 'fragmento', pts: hex });
            });
          });
        } else if (e.tipo === 'discordancia') {
          erodir(S + (perturbado ? degrau : 0) + E + 2, { classe: 'erosao-discordancia', el: e.id });
        } else if (e.tipo === 'falha') {
          const lado = (p) => p[0] - xf(p[1]); // > 0: bloco do lado para onde a falha inclina (teto), que desce
          const esq = cortarItens(itens, (p) => -lado(p));
          const dir = cortarItens(itens, lado).map((it) => Object.assign({}, it, { pts: it.pts.map(([x, y]) => [x + KF * D, y + D]) }));
          itens = dentro(esq.concat(dir));
          itens.push({ forma: 'linha', el: e.id, classe: 'falha', pts: [[xf(YB), YB], [xf(S), S]] });
          degrau = D;
          perturbado = true;
        } else {
          const topo = temFalha && degrau && xd(S) > xf(S) ? S + degrau : S;
          const filao = [[xd(YB) - MEIO_FILAO, YB], [xd(YB) + MEIO_FILAO, YB], [xd(topo) + MEIO_FILAO, topo], [xd(topo) - MEIO_FILAO, topo]];
          // a falha mais antiga fica interrompida pelo filão (a pintura é por categoria, não pela história)
          itens = itens.flatMap((it) => (it.classe === 'falha' ? foraDeConvexo(it.pts, filao).map((p) => Object.assign({}, it, { pts: p })) : [it]));
          itens.push({ forma: 'poligono', el: e.id, classe: 'intrusao', pts: filao });
          perturbado = true;
        }
      }
      return itens;
    }

    // Extensão vertical de um polígono convexo na vertical x (null se não a cruza).
    function faixaEm(pts, x) {
      const ys = [];
      for (let i = 0; i < pts.length; i++) {
        const P = pts[i], Q = pts[(i + 1) % pts.length];
        if ((P[0] - x) * (Q[0] - x) <= 0 && P[0] !== Q[0]) ys.push(P[1] + ((x - P[0]) * (Q[1] - P[1])) / (Q[0] - P[0]));
      }
      return ys.length ? [Math.min(...ys), Math.max(...ys)] : null;
    }
    // Ponto onde fica a letra de cada elemento.
    function posicaoLetra(e, itens) {
      const meus = itens.filter((it) => it.el === e.id && it.classe !== 'fragmento');
      if (e.tipo === 'camada') {
        for (const x of [24, 40, 56, 296, 280]) {
          let melhor = null;
          meus.forEach((it) => { const f = faixaEm(it.pts, x); if (f && (!melhor || f[1] - f[0] > melhor[1] - melhor[0])) melhor = f; });
          if (melhor && melhor[1] - melhor[0] >= 13) return [x, (melhor[0] + melhor[1]) / 2];
        }
        const p = meus[0].pts;
        return [p.reduce((a, q) => a + q[0], 0) / p.length, p.reduce((a, q) => a + q[1], 0) / p.length];
      }
      if (e.tipo === 'intrusao') {
        const area = (p) => Math.abs(p.reduce((a, q, i) => { const r = p[(i + 1) % p.length]; return a + q[0] * r[1] - r[0] * q[1]; }, 0)) / 2;
        const p = meus.slice().sort((a, b) => area(b.pts) - area(a.pts))[0].pts;
        const ys = p.map((q) => q[1]);
        const y = (Math.min(...ys) + Math.max(...ys)) / 2;
        const f = (() => { const xs = p.map((q) => q[0]); return (Math.min(...xs) + Math.max(...xs)) / 2; })();
        return [f, y];
      }
      if (e.tipo === 'falha') {
        const topo = meus.map((it) => it.pts).flat().sort((a, b) => a[1] - b[1])[0];
        return [topo[0] - 10, topo[1] + 11];
      }
      // discordância: por cima da linha, à direita
      const pts = meus.map((it) => it.pts).flat().filter((q) => q[0] > 215 && q[0] < 260);
      const y = pts.length ? Math.min(...pts.map((q) => q[1])) : meus[0].pts[0][1];
      return [238, y - 8];
    }

    // ---------------------------------------------------------------- DOM

    el.textContent = '';
    const raiz = criar('div', 'esq-estratos');
    el.appendChild(raiz);
    const svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, width: '100%', role: 'img', class: 'estratos-svg' }, raiz);
    svg.style.maxWidth = '520px';
    svg.style.height = 'auto';
    svg.style.display = 'block';
    svg.style.margin = '8px auto';
    const zLegenda = criar('div');
    raiz.appendChild(zLegenda);

    function desenhar() {
      const corte = est.corte;
      const itens = construir(corte);
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      svg.textContent = '';
      // Ordem de pintura fixa por categoria e, dentro dela, pela letra: o DOM não guarda a história do corte.
      // (Funciona porque as camadas nunca se sobrepõem, o filão pinta por cima do que atravessa e a falha mais antiga
      // do que o filão já vem interrompida por ele.)
      const CAT = { camada: 0, 'erosao-sem-letra': 1, 'erosao-discordancia': 1, intrusao: 2, fragmento: 2, falha: 3 };
      const letraDe = (it) => (elem(it.el || it.sob) || {}).rotulo || '';
      itens.sort((a, b) => CAT[a.classe] - CAT[b.classe] || (letraDe(a) < letraDe(b) ? -1 : letraDe(a) > letraDe(b) ? 1 : 0));
      const caminho = (pts, fechado) => pts.map((p, k) => (k ? 'L' : 'M') + f1(p[0]) + ' ' + f1(p[1])).join(' ') + (fechado ? ' Z' : '');
      const tracosFalha = itens.filter((it) => it.classe === 'falha');
      for (const it of itens.filter((x) => x.classe !== 'falha')) {
        const e = it.el ? elem(it.el) : null;
        if (it.forma === 'poligono') {
          const intr = it.classe === 'intrusao' || it.classe === 'fragmento';
          const cor = intr ? 'var(--cor-1)' : COR_ROCHA[e.rocha] || 'var(--cor-2)';
          svgEl('path', { class: it.classe, d: caminho(it.pts, true), fill: cor, 'fill-opacity': intr ? 0.85 : 0.35,
            stroke: 'var(--texto)', 'stroke-width': intr ? 1.4 : 0.6, 'stroke-linejoin': 'round' }, svg);
        } else {
          const atr = { class: it.classe, d: caminho(it.pts), fill: 'none', stroke: 'var(--texto)', 'stroke-width': 1.8, 'stroke-linejoin': 'round' };
          if (it.sob && !soVer) atr['data-sob'] = it.sob; // id interno: só fora do modo so-ver (testes)
          svgEl('path', atr, svg);
        }
      }
      // a falha (todos os troços num só caminho), por cima, com traço grosso
      if (tracosFalha.length) {
        svgEl('path', { class: 'falha', d: tracosFalha.map((it) => caminho(it.pts)).join(' '), fill: 'none', stroke: 'var(--texto)',
          'stroke-width': 3.2, 'stroke-linecap': 'round' }, svg);
      }
      // letras por ordem alfabética (no desenho e para leitores de ecrã), nunca pela ordem do corte
      const porLetra = corte.elementos.slice().sort((a, b) => (a.rotulo < b.rotulo ? -1 : 1));
      for (const e of porLetra) {
        const [x, y] = posicaoLetra(e, itens).map(f1);
        const cx = Math.min(W - 8, Math.max(8, x)), cy = Math.min(H - 8, Math.max(9, y));
        svgEl('circle', { class: 'estratos-letra', cx, cy, r: 6.5, fill: 'var(--superficie)', stroke: 'var(--texto)', 'stroke-width': 0.8 }, svg);
        const t = svgEl('text', { x: cx, y: f1(cy + 3.2), 'text-anchor': 'middle', 'font-size': 9, 'font-weight': 700, fill: 'var(--texto)' }, svg);
        t.textContent = e.rotulo;
      }

      // legenda e notas (por ordem alfabética)
      const semLetra = itens.filter((it) => it.classe === 'erosao-sem-letra').map((it) => it.sob).filter((s, i, l) => l.indexOf(s) === i);
      // A nota visível (e no aria-label) só identifica a linha, em so-ver e antes de «Verificar»: interpretá-la daria um
      // par da ordem. A interpretação fica guardada e só aparece no feedback depois de «Verificar».
      const notas = semLetra.map((id) => 'Linha ondulada logo abaixo de ' + elem(id).rotulo + ': superfície de erosão (sem letra).');
      est.interpretacao = semLetra.map((id) => {
        const c = elem(id);
        const truncados = corte.elementos.filter((x) => x.coberta === id).map((x) => x.rotulo + ' (' + curta(x) + ')');
        return 'A linha ondulada logo abaixo de ' + c.rotulo + ' é uma superfície de erosão sem letra: a erosão aplanou o topo de '
          + truncados.join(' e ') + (truncados.length > 1 ? ', que ficam truncadas' : ', que fica truncada') + ' por ela, antes de ' + c.rotulo + ' se depositar. Não é um elemento a ordenar.';
      });
      zLegenda.textContent = '';
      const ul = criar('ul', 'estratos-legenda');
      porLetra.forEach((e) => ul.appendChild(criar('li', '', e.rotulo + ': ' + descricao(e))));
      zLegenda.appendChild(ul);
      notas.forEach((n) => zLegenda.appendChild(criar('p', 'esq-legenda estratos-nota', n)));
      svg.setAttribute('aria-label', 'Corte geológico com ' + corte.elementos.length + ' elementos identificados por letras. '
        + porLetra.map((e) => e.rotulo + ': ' + descricao(e)).join('; ') + '.' + (notas.length ? ' ' + notas.join(' ') : ''));
    }

    desenhar();

    if (soVer) {
      return { destruir() { largarOuvintes(ouvintes); el.textContent = ''; } };
    }

    // ---------------------------------------------------------------- ordenação (só no modo normal)

    raiz.appendChild(criar('p', 'esq-legenda', 'Ordena os elementos do mais antigo (posição 1) para o mais recente. Teclado: setas para '
      + 'escolher um elemento, Enter para o pegar, setas para o mudar de lugar e Enter para o largar. Também podes usar ↑/↓ ou arrastar.'));
    const lista = criar('ol', 'estratos-lista');
    lista.setAttribute('aria-label', 'Elementos do corte, do mais antigo para o mais recente');
    raiz.appendChild(lista);
    const zBotoes = criar('div', 'esq-controlos');
    raiz.appendChild(zBotoes);
    const bVerificar = criar('button', 'btn', 'Verificar');
    bVerificar.type = 'button';
    const bNovo = criar('button', 'btn', 'Novo corte');
    bNovo.type = 'button';
    zBotoes.appendChild(bVerificar);
    zBotoes.appendChild(bNovo);
    const resumo = criar('p', 'esq-resumo');
    resumo.setAttribute('aria-live', 'polite');
    raiz.appendChild(resumo);
    const zPassos = criar('div');
    raiz.appendChild(zPassos);

    const ouvintesLista = [];
    let itensLi = [];
    function mostrarLista(focar) {
      largarOuvintes(ouvintesLista);
      lista.textContent = '';
      const n = est.lista.length;
      itensLi = est.lista.map((id, i) => {
        const e = elem(id);
        const li = criar('li', 'estratos-item' + (est.pegado === id ? ' estratos-pegado' : ''));
        li.setAttribute('tabindex', '0');
        li.setAttribute('draggable', 'true');
        li.setAttribute('data-rotulo', e.rotulo);
        li.setAttribute('aria-label', 'Posição ' + (i + 1) + ' de ' + n + ': ' + e.rotulo + ', ' + descricao(e) + (est.pegado === id ? ' (pegado)' : ''));
        li.appendChild(criar('span', 'estratos-texto', (i + 1) + '. ' + e.rotulo + ' — ' + descricao(e)));
        const sobe = criar('button', 'btn btn-pequeno', '↑');
        sobe.type = 'button';
        sobe.setAttribute('aria-label', 'Subir ' + e.rotulo);
        sobe.setAttribute('tabindex', '-1');
        if (i === 0) sobe.disabled = true;
        const desce = criar('button', 'btn btn-pequeno', '↓');
        desce.type = 'button';
        desce.setAttribute('aria-label', 'Descer ' + e.rotulo);
        desce.setAttribute('tabindex', '-1');
        if (i === n - 1) desce.disabled = true;
        li.appendChild(sobe);
        li.appendChild(desce);
        lista.appendChild(li);
        ouvir(sobe, 'click', () => mover(id, -1, false), ouvintesLista);
        ouvir(desce, 'click', () => mover(id, 1, false), ouvintesLista);
        ouvir(li, 'keydown', (ev) => aoTecla(ev, id, i), ouvintesLista);
        ouvir(li, 'dragstart', (ev) => { est.arrastado = id; if (ev.dataTransfer) ev.dataTransfer.setData('text/plain', e.rotulo); }, ouvintesLista);
        ouvir(li, 'dragend', () => { est.arrastado = null; }, ouvintesLista);
        ouvir(li, 'dragover', (ev) => { if (est.arrastado) ev.preventDefault(); }, ouvintesLista);
        ouvir(li, 'drop', (ev) => {
          ev.preventDefault();
          const de = est.lista.indexOf(est.arrastado);
          est.arrastado = null;
          if (de < 0 || de === i) return;
          const [x] = est.lista.splice(de, 1);
          est.lista.splice(i, 0, x);
          anunciar(elem(x).rotulo + ' na posição ' + (i + 1) + ' de ' + n + '.');
          mostrarLista(x);
        }, ouvintesLista);
        return { li, id };
      });
      if (focar) { const f = itensLi.find((x) => x.id === focar); if (f) f.li.focus(); }
    }
    function anunciar(t) { resumo.textContent = t; zPassos.textContent = ''; }
    function mover(id, d, manterPegado) {
      const i = est.lista.indexOf(id), j = i + d;
      if (j < 0 || j >= est.lista.length) return;
      [est.lista[i], est.lista[j]] = [est.lista[j], est.lista[i]];
      if (!manterPegado) est.pegado = null;
      anunciar(elem(id).rotulo + ' na posição ' + (j + 1) + ' de ' + est.lista.length + '.');
      mostrarLista(id);
    }
    function aoTecla(ev, id, i) {
      const d = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 }[ev.key];
      if (d) {
        ev.preventDefault();
        if (est.pegado === id) mover(id, d, true);
        else { const j = Math.min(est.lista.length - 1, Math.max(0, i + d)); itensLi[j].li.focus(); }
        return;
      }
      if (ev.key === 'Enter' || ev.key === ' ' || (ev.key === 'Escape' && est.pegado === id)) {
        ev.preventDefault();
        if (ev.key === 'Escape' && ev.stopPropagation) ev.stopPropagation();
        const r = elem(id).rotulo;
        if (est.pegado === id) {
          est.pegado = null;
          anunciar('Largaste ' + r + ' na posição ' + (est.lista.indexOf(id) + 1) + '.');
        } else {
          est.pegado = id;
          anunciar('Pegaste em ' + r + ' (posição ' + (i + 1) + '). Usa as setas para o mudar de lugar e Enter para o largar.');
        }
        mostrarLista(id);
      }
    }

    // explicação de uma relação [a mais antigo, b mais recente, princípio]
    function porque(a, b, p) {
      const A = nome(a), B = nome(b);
      if (p === 'inclusao') return B + ' contém fragmentos de ' + A + ', por isso ' + A + ' já existia quando ' + B + ' se formou';
      if (p === 'intersecao') return (b.tipo === 'discordancia' ? 'a superfície de erosão ' + B + ' trunca ' + A : B + ' corta ' + A) + ', por isso é mais recente';
      if (a.tipo === 'falha' || a.tipo === 'intrusao') return B + ' assenta sobre ' + A + ', já aplanada pela erosão: o que está por cima é mais recente';
      if (b.tipo === 'discordancia') return B + ' é uma superfície de erosão no topo de ' + A + ': formou-se depois dela';
      if (a.tipo === 'discordancia') return B + ' depositou-se sobre a superfície de erosão ' + A;
      return B + ' está por cima de ' + A + ': numa sequência não deformada, o que está por cima é mais recente';
    }

    function verificar() {
      est.pegado = null;
      const corte = est.corte;
      const { ordem, principios } = G.ordemCorte(corte);
      const pos = new Map(est.lista.map((id, i) => [id, i]));
      zPassos.textContent = '';
      let violado = null;
      for (let i = 1; i < ordem.length; i++) {
        if (pos.get(ordem[i]) < pos.get(ordem[i - 1]) && (!violado || pos.get(ordem[i]) < violado.pos)) violado = { i, pos: pos.get(ordem[i]) };
      }
      if (!violado) {
        resumo.textContent = 'Certo! Do mais antigo para o mais recente: ' + ordem.map((id) => elem(id).rotulo).join(', ') + '.';
        const ol = criar('ol', 'estratos-passos');
        principios.forEach((p, i) => {
          const e = elem(p.id);
          const why = i === 0 ? 'é o elemento da base, o primeiro a formar-se' : porque(elem(ordem[i - 1]), e, p.principio);
          ol.appendChild(criar('li', 'estratos-passo', e.rotulo + ' — ' + descricao(e) + ': ' + NOME[p.principio] + ' (' + why + ').'));
        });
        zPassos.appendChild(criar('p', 'esq-subtitulo', 'Princípio aplicado em cada passo'));
        zPassos.appendChild(ol);
      } else {
        const a = elem(ordem[violado.i - 1]), b = elem(ordem[violado.i]);
        const p = principios[violado.i].principio;
        resumo.textContent = 'Errado: ' + a.rotulo + ' tem de ficar antes de ' + b.rotulo + ' — ' + NOME[p] + ': ' + porque(a, b, p) + '.';
      }
      (est.interpretacao || []).forEach((t) => zPassos.appendChild(criar('p', 'esq-legenda estratos-interpretacao', t)));
      mostrarLista(null);
    }
    ouvir(bVerificar, 'click', verificar);
    ouvir(bNovo, 'click', () => {
      novoCorte(Manual.aleatorio.novaSemente());
      desenhar();
      anunciar('Novo corte com ' + est.corte.elementos.length + ' elementos.');
      mostrarLista(null);
    });

    mostrarLista(null);
    resumo.textContent = 'Corte com ' + est.corte.elementos.length + ' elementos. Ordena-os e carrega em «Verificar».';

    return {
      destruir() {
        largarOuvintes(ouvintesLista);
        largarOuvintes(ouvintes);
        el.textContent = '';
      },
    };
  },
});
