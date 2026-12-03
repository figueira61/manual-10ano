globalThis.Manual = globalThis.Manual || {};
Manual.esquemas = Manual.esquemas || {};

// Esquema bg-teia: teia alimentar gerada (Manual.biologia.gerarTeia, de seres reais de Manual.dadosBiologia.teia). As setas
// vão da presa para o predador (sentido da energia). A aluna escolhe um ser (botões, clique no desenho ou setas) e vê o seu
// papel e as ordens de consumo (Manual.biologia.papelNaTeia); «Retirar» mostra o efeito de o tirar da teia nos outros
// seres (Manual.biologia.efeitoRemocao), com a regra escrita. Um ser com efeitos opostos fica «incerto».
// Teclado: Tab para o desenho; setas escolhem o ser; Enter ou espaço retira e repõe; Esc repõe.
// Sem animação: respeita prefers-reduced-motion.
// Opções: { semente: inteiro (a teia é gerarTeia(Manual.aleatorio.criar(semente))), modo: 'so-ver' }. No modo 'so-ver'
// (figura de enunciado) só se desenha a teia com os nomes e as setas: sem papéis, sem efeitos e sem controlos; os seres
// ficam numa grelha, não por níveis.
Manual.esquemas.registar('bg-teia', {
  montar(el, opcoes) {
    opcoes = opcoes || {};
    const NS = 'http://www.w3.org/2000/svg';
    const B = Manual.biologia;
    const soVer = opcoes.modo === 'so-ver';
    const f1 = (v) => Math.round(v * 10) / 10;
    const REGRA = 'Ao retirar um ser: as suas presas aumentam; os seus predadores diminuem; as presas das suas presas diminuem; '
      + 'um ser com efeitos opostos fica incerto; os decompositores não mudam; os restantes não mudam (neste modelo).';
    const EFEITO = { aumenta: 'aumenta ↑', diminui: 'diminui ↓', igual: 'igual (não muda)', incerto: 'incerto (efeitos opostos)' };
    const SIMBOLO = { aumenta: '↑', diminui: '↓', igual: '=', incerto: '?' };
    const COR_EFEITO = { aumenta: 'var(--cor-3)', diminui: 'var(--cor-2)', igual: 'var(--cor-5)', incerto: 'var(--cor-4)' };
    const COR_TIPO = { produtor: 'var(--cor-3)', consumidor: 'var(--cor-5)', decompositor: 'var(--cor-6)' };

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
    // Ouvintes do que se redesenha a cada atualização: largam-se antes de redesenhar.
    const doDesenho = [];
    const ouvirD = (alvo, tipo, fn) => { alvo.addEventListener(tipo, fn); doDesenho.push([alvo, tipo, fn]); };
    const largarD = () => { doDesenho.forEach(([a, t, fn]) => a.removeEventListener(t, fn)); doDesenho.length = 0; };

    const semente = Number.isFinite(opcoes.semente) ? Math.floor(opcoes.semente) : Manual.aleatorio.novaSemente();
    const teia = B.gerarTeia(Manual.aleatorio.criar(semente >>> 0));
    const seres = teia.seres;
    const porId = new Map(seres.map((s) => [s.id, s]));
    const est = { sel: null, retirado: false };

    const ordinal = (os) => os.map((o) => o + '.ª').join(' e ');
    function papelTexto(s) {
      const p = B.papelNaTeia(teia, s.id);
      if (p.papel !== 'consumidor') return p.papel;
      return 'consumidor de ' + ordinal(p.ordens) + ' ordem';
    }

    // ---------------------------------------------------------------- posições
    // Texto do desenho: 9 unidades de altura (≈ 10 px a 375 px de largura); cada nome parte-se em linhas nos espaços e hífenes.
    const W = 320;
    const R = 7;
    const TAM = 9, LH = 9.5, CAR = TAM * 0.6;
    const pos = new Map();
    const largura = new Map(); // largura de cada slot (para partir os nomes)
    let H;
    const linhasDe = (nome, larg) => {
      const max = Math.max(6, Math.floor((larg - 6) / CAR));
      const fr = nome.split(/(?<=[ -])/);
      const r = [];
      let atual = '';
      for (const f of fr) {
        if (atual && (atual + f).trim().length > max) { r.push(atual.trim()); atual = f; } else atual += f;
      }
      if (atual.trim()) r.push(atual.trim());
      return r;
    };
    const ALTO = (n) => R + 4 + n * LH; // do centro ao fim das n linhas do nome
    if (soVer) {
      // grelha de 3 colunas; a coluna do meio desce para as setas não ficarem alinhadas com os seres
      const lin = Math.ceil(seres.length / 3);
      seres.forEach((s, i) => {
        pos.set(s.id, [W / 6 + (i % 3) * (W / 3), 18 + Math.floor(i / 3) * 70 + (i % 3 === 1 ? 26 : 0)]);
        largura.set(s.id, W / 3);
      });
      H = 18 + (lin - 1) * 70 + 26 + ALTO(3) + 4;
    } else {
      const nivel = new Map();
      for (const s of seres) {
        const p = B.papelNaTeia(teia, s.id);
        nivel.set(s.id, s.tipo === 'produtor' ? 0 : s.tipo === 'consumidor' ? Math.min(...p.ordens) : -1);
      }
      const maxN = Math.max(...nivel.values());
      const linhas = [];
      for (let n = 0; n <= maxN; n++) linhas.push(seres.filter((s) => nivel.get(s.id) === n));
      const decomp = seres.filter((s) => nivel.get(s.id) < 0);
      const passo = 74;
      linhas.forEach((lin, n) => {
        const y = 18 + (maxN - n) * passo;
        const slot = W / lin.length;
        // ligações dentro de um nível (consumidor que come consumidor do mesmo nível não ocorre), mas os seres alternam em altura se forem muitos
        lin.forEach((s, i) => { pos.set(s.id, [slot * (i + 0.5), y + (lin.length > 3 && i % 2 ? 14 : 0)]); largura.set(s.id, slot); });
      });
      let yFim = 18 + maxN * passo + ALTO(3) + 18;
      if (decomp.length) {
        const y = 18 + maxN * passo + ALTO(3) + 34;
        const slot = W / decomp.length;
        decomp.forEach((s, i) => { pos.set(s.id, [slot * (i + 0.5), y]); largura.set(s.id, slot); });
        yFim = y + ALTO(3) + 4;
      }
      H = yFim;
    }

    // ---------------------------------------------------------------- estrutura
    el.textContent = '';
    const raiz = criar('div', 'esq-teia');
    el.appendChild(raiz);
    const zB = criar('div', 'esq-controlos teia-seres');
    const botoes = new Map();
    if (!soVer) {
      raiz.appendChild(zB);
      seres.forEach((s) => {
        const b = criar('button', 'botao teia-ser', s.nome);
        b.type = 'button';
        ouvir(b, 'click', () => escolher(s.id));
        botoes.set(s.id, b);
        zB.appendChild(b);
      });
    }
    const svg = svgEl('svg', Object.assign({ viewBox: '0 0 ' + W + ' ' + H, width: '100%', class: 'teia-svg' },
      soVer ? { role: 'img' } : { role: 'group', tabindex: '0' }), raiz);
    svg.style.maxWidth = '520px';
    svg.style.height = 'auto';
    svg.style.display = 'block';
    svg.style.margin = '8px auto';
    const zAcao = criar('div', 'esq-controlos');
    if (!soVer) raiz.appendChild(zAcao);
    const resumo = criar('p', 'esq-resumo');
    resumo.setAttribute('aria-live', 'polite');
    raiz.appendChild(resumo);
    const zonaTexto = criar('div');
    raiz.appendChild(zonaTexto);

    // ---------------------------------------------------------------- estado
    function escolher(id) { est.sel = id; est.retirado = false; atualizar(); }
    function mover(d) {
      const i = est.sel === null ? (d > 0 ? -1 : 0) : seres.findIndex((s) => s.id === est.sel);
      est.sel = seres[(i + d + seres.length) % seres.length].id;
      est.retirado = false;
      atualizar();
    }

    const distSeg = (p, a, b) => {
      const dx = b[0] - a[0], dy = b[1] - a[1];
      const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1)));
      return Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dy));
    };
    // Percurso de uma seta da presa à ponta (A → B): direto, ou com um desvio se passasse perto de outro ser.
    function percurso(ida, fim) {
      const A = pos.get(ida), Bp = pos.get(fim);
      const outros = seres.filter((x) => x.id !== ida && x.id !== fim).map((x) => pos.get(x.id));
      const livre = (pts) => pts.slice(1).every((q, k) => outros.every((o) => distSeg(o, pts[k], q) >= R + 3));
      if (livre([A, Bp])) return [A, Bp];
      const dx = Bp[0] - A[0], dy = Bp[1] - A[1], d = Math.hypot(dx, dy) || 1;
      const nx = -dy / d, ny = dx / d;
      for (let off = 14; off <= 70; off += 6) {
        for (const sg of [1, -1]) {
          const m = [(A[0] + Bp[0]) / 2 + sg * nx * off, (A[1] + Bp[1]) / 2 + sg * ny * off];
          if (m[0] < 6 || m[0] > W - 6 || m[1] < 6 || m[1] > H - 6) continue;
          if (livre([A, m, Bp])) return [A, m, Bp];
        }
      }
      return [A, Bp];
    }
    function seta(ida, fim) {
      const pts = percurso(ida, fim);
      const u = (P, Q) => { const d = Math.hypot(Q[0] - P[0], Q[1] - P[1]) || 1; return [(Q[0] - P[0]) / d, (Q[1] - P[1]) / d]; };
      const u0 = u(pts[0], pts[1]), u1 = u(pts[pts.length - 2], pts[pts.length - 1]);
      const p0 = [pts[0][0] + u0[0] * (R + 1), pts[0][1] + u0[1] * (R + 1)];
      const p1 = [pts[pts.length - 1][0] - u1[0] * (R + 1), pts[pts.length - 1][1] - u1[1] * (R + 1)];
      const meio = pts.slice(1, -1);
      const d = [p0].concat(meio, [p1]).map((q, k) => (k ? 'L' : 'M') + f1(q[0]) + ' ' + f1(q[1])).join(' ');
      svgEl('path', { class: 'teia-ligacao', d, fill: 'none', stroke: 'var(--texto-suave)', 'stroke-width': 0.9 }, svg);
      const L = 5, Aw = 2.4;
      const bx = p1[0] - u1[0] * L, by = p1[1] - u1[1] * L;
      svgEl('path', { class: 'teia-ponta', d: 'M' + f1(p1[0]) + ' ' + f1(p1[1]) + ' L' + f1(bx - u1[1] * Aw) + ' ' + f1(by + u1[0] * Aw) + ' L' + f1(bx + u1[1] * Aw) + ' ' + f1(by - u1[0] * Aw) + ' Z', fill: 'var(--texto-suave)', stroke: 'none' }, svg);
    }

    function atualizar() {
      largarD();
      const efeitos = !soVer && est.retirado && est.sel !== null ? B.efeitoRemocao(teia, est.sel) : null;
      svg.textContent = '';
      teia.ligacoes.forEach(([p, q]) => {
        if (est.retirado && (p === est.sel || q === est.sel)) return;
        seta(p, q);
      });
      seres.forEach((s) => {
        const [x, y] = pos.get(s.id);
        const retirado = est.retirado && s.id === est.sel;
        const ef = efeitos && !retirado ? efeitos[s.id] : null;
        const g = svgEl('g', { class: 'teia-no' + (s.id === est.sel ? ' teia-escolhido' : '') }, svg);
        const c = svgEl('circle', {
          cx: f1(x), cy: f1(y), r: R, class: 'teia-circulo',
          fill: soVer ? 'none' : ef ? COR_EFEITO[ef] : retirado ? 'none' : COR_TIPO[s.tipo],
          'fill-opacity': soVer ? 1 : 0.55,
          stroke: 'var(--texto)', 'stroke-width': s.id === est.sel ? 2 : 0.9,
        }, g);
        if (retirado) c.setAttribute('stroke-dasharray', '2 2');
        if (!soVer) ouvirD(c, 'click', () => escolher(s.id));
        linhasDe(s.nome, largura.get(s.id)).forEach((l, i) => {
          const t = svgEl('text', { x: f1(x), y: f1(y + R + 9 + i * LH), 'text-anchor': 'middle', 'font-size': TAM, fill: 'var(--texto)' }, g);
          t.textContent = l;
        });
        if (retirado) {
          const t = svgEl('text', { x: f1(x), y: f1(y + 2.5), 'text-anchor': 'middle', 'font-size': 9, fill: 'var(--texto)' }, g);
          t.textContent = '✕';
        } else if (ef) {
          const t = svgEl('text', { x: f1(x), y: f1(y + 3), 'text-anchor': 'middle', 'font-size': 9, 'font-weight': 'bold', fill: 'var(--texto)' }, g);
          t.textContent = SIMBOLO[ef];
        }
      });

      const lig = teia.ligacoes.map(([p, q]) => porId.get(p).nome + ' → ' + porId.get(q).nome).join('; ');
      svg.setAttribute('aria-label', 'Teia alimentar com ' + seres.length + ' seres. As setas vão da presa para o predador: ' + lig + '.'
        + (soVer ? '' : ' Setas: escolher um ser; Enter: retirar ou repor.'));

      zonaTexto.textContent = '';
      zAcao.textContent = '';
      const sel = est.sel === null ? null : porId.get(est.sel);
      if (!soVer) {
        botoes.forEach((b, id) => b.setAttribute('aria-pressed', id === est.sel ? 'true' : 'false'));
        if (sel) {
          const b = criar('button', 'botao teia-retirar', est.retirado ? 'Repor ' + sel.nome : 'Retirar ' + sel.nome + ' da teia');
          b.type = 'button';
          ouvirD(b, 'click', () => { est.retirado = !est.retirado; atualizar(); });
          zAcao.appendChild(b);
        }
      }
      resumo.textContent = soVer ? 'Teia alimentar com ' + seres.length + ' seres.'
        : sel ? 'Ser escolhido: ' + sel.nome + (est.retirado ? ' (retirado da teia).' : '.') : 'Escolhe um ser para ver o seu papel na teia.';

      if (!soVer && sel) {
        const dl = criar('dl', 'painel-valores');
        const linha = (r, v) => { dl.appendChild(criar('dt', '', r)); dl.appendChild(criar('dd', '', v)); };
        linha('Ser', sel.nome);
        linha('Papel', papelTexto(sel));
        const presas = teia.ligacoes.filter((l) => l[1] === sel.id).map((l) => porId.get(l[0]).nome);
        const preds = teia.ligacoes.filter((l) => l[0] === sel.id).map((l) => porId.get(l[1]).nome);
        linha('Alimenta-se de', presas.length ? presas.join(', ') : (sel.tipo === 'decompositor' ? 'matéria morta (decompõe-a)' : 'não se alimenta de outros seres (produz o seu alimento)'));
        linha('É comido por', preds.length ? preds.join(', ') : 'nenhum ser desta teia');
        zonaTexto.appendChild(dl);
      }
      if (efeitos) {
        const ul = criar('ul', 'teia-efeitos');
        seres.filter((s) => s.id !== est.sel).forEach((s) => ul.appendChild(criar('li', 'teia-efeito', s.nome + ': ' + EFEITO[efeitos[s.id]])));
        zonaTexto.appendChild(criar('p', 'esq-legenda', 'Efeito de retirar ' + sel.nome + ' (a população de cada ser):'));
        zonaTexto.appendChild(ul);
      }
      if (!soVer) zonaTexto.appendChild(criar('p', 'esq-legenda teia-regra', REGRA));
      zonaTexto.appendChild(criar('p', 'esq-legenda', 'As setas vão da presa para o predador (sentido da energia). '
        + (soVer ? '' : 'Os produtores estão em baixo; cada ser fica no nível da sua ordem de consumo mais baixa; os decompositores ficam à parte e recebem matéria morta de todos os níveis. ')
        + 'Este é um modelo simplificado de seres reais.'));
      zonaTexto.appendChild(fonte('teia-fonte', Manual.dadosBiologia.fontes.teia));
    }

    if (!soVer) {
      ouvir(svg, 'keydown', (ev) => {
        if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') { ev.preventDefault(); mover(1); }
        else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') { ev.preventDefault(); mover(-1); }
        else if ((ev.key === 'Enter' || ev.key === ' ') && est.sel !== null) { ev.preventDefault(); est.retirado = !est.retirado; atualizar(); }
        else if (ev.key === 'Escape' && est.retirado) { ev.preventDefault(); est.retirado = false; atualizar(); }
      });
    }

    atualizar();

    return {
      destruir() {
        largarD();
        ouvintes.forEach(([a, t, fn]) => a.removeEventListener(t, fn));
        ouvintes.length = 0;
        el.textContent = '';
      },
    };
  },
});
