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
      + 'um ser com efeitos opostos fica incerto; os decompositores não mudam.';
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
    const W = 320;
    const R = 7;
    const pos = new Map();
    let H;
    if (soVer) {
      const lin = Math.ceil(seres.length / 3);
      seres.forEach((s, i) => { pos.set(s.id, [W / 6 + (i % 3) * (W / 3), 22 + Math.floor(i / 3) * 62]); });
      H = 22 + (lin - 1) * 62 + 34;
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
      const passo = 52;
      linhas.forEach((lin, n) => {
        const y = 18 + (maxN - n) * passo;
        const slot = W / lin.length;
        lin.forEach((s, i) => pos.set(s.id, [slot * (i + 0.5), y + (lin.length > 4 && i % 2 ? 10 : 0)]));
      });
      let yFim = 18 + maxN * passo + 34;
      if (decomp.length) {
        const y = 18 + maxN * passo + 46;
        const slot = W / decomp.length;
        decomp.forEach((s, i) => pos.set(s.id, [slot * (i + 0.5), y]));
        yFim = y + 34;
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
        const b = criar('button', 'teia-ser', s.nome);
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

    function nomeEmLinhas(nome) {
      if (nome.length <= 14) return [nome];
      const cand = [];
      for (let i = 1; i < nome.length - 1; i++) if (nome[i] === ' ' || nome[i] === '-') cand.push(i);
      if (!cand.length) return [nome];
      const m = nome.length / 2;
      const k = cand.reduce((a, b) => (Math.abs(b - m) < Math.abs(a - m) ? b : a));
      return [nome.slice(0, nome[k] === ' ' ? k : k + 1), nome.slice(k + 1)];
    }
    function seta(a, b) {
      const dx = b[0] - a[0], dy = b[1] - a[1];
      const d = Math.hypot(dx, dy) || 1;
      const ux = dx / d, uy = dy / d;
      const p0 = [a[0] + ux * (R + 1), a[1] + uy * (R + 1)];
      const p1 = [b[0] - ux * (R + 1), b[1] - uy * (R + 1)];
      svgEl('path', { class: 'teia-ligacao', d: 'M' + f1(p0[0]) + ' ' + f1(p0[1]) + ' L' + f1(p1[0]) + ' ' + f1(p1[1]), fill: 'none', stroke: 'var(--texto-suave)', 'stroke-width': 0.9 }, svg);
      const L = 5, A = 2.4;
      const bx = p1[0] - ux * L, by = p1[1] - uy * L;
      svgEl('path', { class: 'teia-ponta', d: 'M' + f1(p1[0]) + ' ' + f1(p1[1]) + ' L' + f1(bx - uy * A) + ' ' + f1(by + ux * A) + ' L' + f1(bx + uy * A) + ' ' + f1(by - ux * A) + ' Z', fill: 'var(--texto-suave)', stroke: 'none' }, svg);
    }

    function atualizar() {
      const efeitos = !soVer && est.retirado && est.sel !== null ? B.efeitoRemocao(teia, est.sel) : null;
      svg.textContent = '';
      teia.ligacoes.forEach(([p, q]) => {
        if (est.retirado && (p === est.sel || q === est.sel)) return;
        seta(pos.get(p), pos.get(q));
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
        if (!soVer) ouvir(c, 'click', () => escolher(s.id));
        nomeEmLinhas(s.nome).forEach((l, i) => {
          const t = svgEl('text', { x: f1(x), y: f1(y + R + 8 + i * 7.5), 'text-anchor': 'middle', 'font-size': 6.5, fill: 'var(--texto)' }, g);
          t.textContent = l;
        });
        if (retirado) {
          const t = svgEl('text', { x: f1(x), y: f1(y + 2.5), 'text-anchor': 'middle', 'font-size': 8, fill: 'var(--texto)' }, g);
          t.textContent = '✕';
        } else if (ef) {
          const t = svgEl('text', { x: f1(x), y: f1(y + 3), 'text-anchor': 'middle', 'font-size': 8, 'font-weight': 'bold', fill: 'var(--texto)' }, g);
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
          const b = criar('button', 'teia-retirar', est.retirado ? 'Repor ' + sel.nome : 'Retirar ' + sel.nome + ' da teia');
          b.type = 'button';
          ouvir(b, 'click', () => { est.retirado = !est.retirado; atualizar(); });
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
        + (soVer ? '' : 'Os produtores estão em baixo; cada nível de cima é consumidor de uma ordem a mais; os decompositores ficam à parte. ')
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
        ouvintes.forEach(([a, t, fn]) => a.removeEventListener(t, fn));
        ouvintes.length = 0;
        el.textContent = '';
      },
    };
  },
});
