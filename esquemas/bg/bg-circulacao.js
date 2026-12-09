globalThis.Manual = globalThis.Manual || {};
Manual.esquemas = Manual.esquemas || {};

// Esquema bg-circulacao: escolhe-se o animal (peixe, anfíbio, ave ou mamífero) e vê-se o coração (cavidades), os vasos
// principais, a cor do sangue (venoso azul, arterial laranja; no anfíbio, misturado a verde, no ventrículo único) e o texto
// «simples», «dupla incompleta» ou «dupla completa» de Manual.biologia.tipoCirculacao, com o percurso (percursoSangue) e as
// passagens pelo coração (passagensCoracao). A cor de cada vaso vem de Manual.biologia.tipoSangueVaso (a artéria pulmonar
// leva sangue venoso). Esquema ilustrativo, sem escala: a direita do animal fica à esquerda de quem olha.
// Teclado: nos botões dos animais, esquerda, direita, Home e End; com o esquema focado, esquerda e direita mudam de animal.
// Sem animação (prefers-reduced-motion): o esquema é estático.
// Opções: { animal: 'peixe' | 'anfibio' | 'ave' | 'mamifero', semente, modo: 'so-ver' }. A semente escolhe o animal inicial.
// No modo 'so-ver' (figura de enunciado) desenham-se as cavidades e os vasos com os nomes, mas sem cores do sangue, setas,
// legenda, mistura, tipo de circulação nem texto de resultados.
Manual.esquemas.registar('bg-circulacao', {
  montar(el, opcoes) {
    opcoes = opcoes || {};
    const NS = 'http://www.w3.org/2000/svg';
    const B = Manual.biologia;
    const soVer = opcoes.modo === 'so-ver';
    const f1 = (v) => Math.round(v * 10) / 10;
    const ANIMAIS = [['peixe', 'peixe'], ['anfibio', 'anfíbio'], ['ave', 'ave'], ['mamifero', 'mamífero']];
    const ARTIGO = { peixe: 'um', anfibio: 'um', ave: 'uma', mamifero: 'um' };
    const IDS = ANIMAIS.map((a) => a[0]);
    const V = 'var(--cor-1)', A = 'var(--cor-2)', M = 'var(--cor-3)', N = 'var(--cor-eixos)';
    const COR = { venoso: V, arterial: A, misturado: M };

    const rng = Number.isFinite(opcoes.semente) ? Manual.aleatorio.criar(Math.floor(opcoes.semente) >>> 0) : null;
    const sorteado = rng ? IDS[Math.floor(rng() * IDS.length)] : 'peixe';
    const est = { animal: IDS.includes(opcoes.animal) ? opcoes.animal : sorteado };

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
    const ouvir = (alvo, tipo, fn) => { alvo.addEventListener(tipo, fn); ouvintes.push([alvo, tipo, fn]); };

    el.textContent = '';
    const raiz = criar('div', 'esq-circulacao');
    el.appendChild(raiz);
    const botoes = new Map();
    let barra = null;
    if (!soVer) {
      barra = criar('div', 'esq-controlos');
      barra.setAttribute('role', 'group');
      barra.setAttribute('aria-label', 'Animal');
      barra.appendChild(criar('span', '', 'Animal: '));
      ANIMAIS.forEach(([id, nome]) => {
        const b = criar('button', 'botao circ-animal', nome);
        b.type = 'button';
        ouvir(b, 'click', () => { est.animal = id; atualizar(); });
        botoes.set(id, b);
        barra.appendChild(b);
      });
      raiz.appendChild(barra);
    }

    const W = 320, H = 240;
    const svg = svgEl('svg', Object.assign({ viewBox: '0 0 ' + W + ' ' + H, width: '100%', class: 'circ-svg' },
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
    const cor = (tipo) => (soVer ? N : COR[tipo]);
    // Vaso: traço grosso da (x1, y1) à ponta (x2, y2) e, fora do modo so-ver, a cabeça da seta.
    function vaso(id, tipo, x1, y1, x2, y2) {
      const d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d;
      const bx = x2 - 8 * ux, by = y2 - 8 * uy;
      const fim = soVer ? [x2, y2] : [bx, by];
      svgEl('path', Object.assign({
        class: 'circ-vaso', 'data-vaso': id, d: 'M' + f1(x1) + ' ' + f1(y1) + ' L' + f1(fim[0]) + ' ' + f1(fim[1]),
        fill: 'none', stroke: cor(tipo), 'stroke-width': soVer ? 3 : 5, 'stroke-opacity': soVer ? 0.5 : 1,
      }, soVer ? {} : { 'data-sangue': tipo }), svg);
      if (!soVer) {
        svgEl('path', { class: 'circ-seta', d: 'M' + f1(x2) + ' ' + f1(y2) + ' L' + f1(bx - 6 * uy) + ' ' + f1(by + 6 * ux) + ' L' + f1(bx + 6 * uy) + ' ' + f1(by - 6 * ux) + ' Z', fill: cor(tipo), stroke: cor(tipo), 'stroke-width': 1, 'stroke-linejoin': 'round' }, svg);
      }
    }
    // Seta pequena entre cavidades.
    function passagem(x, y1, y2, tipo) {
      if (soVer) return;
      svgEl('path', { class: 'circ-seta', d: 'M' + x + ' ' + y1 + ' L' + x + ' ' + (y2 - 6) + ' M' + x + ' ' + y2 + ' L' + (x - 4) + ' ' + (y2 - 7) + ' L' + (x + 4) + ' ' + (y2 - 7) + ' Z', fill: 'var(--texto)', stroke: 'var(--texto)', 'stroke-width': 1.5, 'stroke-linejoin': 'round' }, svg);
    }
    function camara(id, tipo, cx, cy, rx, ry, tipoSangue, linhas, espessa) {
      svgEl('ellipse', {
        class: 'circ-camara', 'data-camara': id, 'data-tipo': tipo, cx, cy, rx, ry, fill: cor(tipoSangue), 'fill-opacity': soVer ? 0.15 : (tipo === 'ventriculo' ? 0.7 : 0.45),
        stroke: 'var(--texto)', 'stroke-width': espessa ? 4.5 : 2,
      }, svg);
      linhas.forEach((t, i) => texto(cx, f1(cy + (i - (linhas.length - 1) / 2) * 11 + 3), t));
    }
    function legenda(itens) {
      if (soVer) return;
      itens.forEach(([tipo, t], i) => {
        svgEl('rect', { x: 4, y: 98 + i * 14, width: 8, height: 8, fill: COR[tipo], stroke: 'none' }, svg);
        texto(15, 106 + i * 14, t, 'start');
      });
    }
    // Destino ou origem do vaso: dá o sentido do sangue, por isso não se escreve no modo so-ver.
    const sub = (x, y, t) => { if (!soVer) texto(x, y, t, 'middle', { fill: 'var(--texto-suave)' }); };
    // Vasos que entram e saem do coração de dupla circulação (cores pela função tipoSangueVaso; anfíbio: saídas misturadas).
    function vasosDupla(misto) {
      const t = (v) => B.tipoSangueVaso(v);
      vaso('veias-cavas', t('veias-cavas'), 115, 28, 115, 66);
      texto(115, 12, 'veias cavas'); sub(115, 23, 'do corpo');
      vaso('veias-pulmonares', t('veias-pulmonares'), 205, 28, 205, 66);
      texto(205, 12, 'veias pulmonares'); sub(205, 23, 'dos pulmões');
      vaso('arteria-pulmonar', misto ? 'misturado' : t('arteria-pulmonar'), 115, 180, 115, 214);
      if (misto) { texto(115, 226, 'artéria'); sub(115, 237, 'para pulmões e pele'); } else { texto(115, 226, 'artéria pulmonar'); sub(115, 237, 'para os pulmões'); }
      vaso('aorta', misto ? 'misturado' : t('aorta'), 205, 180, 205, 214);
      texto(205, 226, 'aorta'); sub(205, 237, 'para o corpo');
    }

    function peixe() {
      // anel único: ventrículo → brânquias (sangue venoso passa a arterial) → órgãos → aurícula
      const caixa = (cx, cy, nome) => {
        svgEl('rect', { x: cx - 40, y: cy - 14, width: 80, height: 28, rx: 6, fill: 'none', stroke: N, 'stroke-width': 1.5 }, svg);
        texto(cx, cy + 3, nome);
      };
      vaso('ventriculo-branquias', 'venoso', 134, 158, 208, 158);
      vaso('branquias-orgaos', 'arterial', 250, 144, 250, 78);
      vaso('orgaos-auricula', 'venoso', 208, 60, 132, 72);
      caixa(250, 160, 'brânquias');
      caixa(250, 60, 'órgãos');
      camara('auricula', 'auricula', 100, 80, 34, 22, 'venoso', ['aurícula']);
      camara('ventriculo', 'ventriculo', 100, 150, 34, 30, 'venoso', ['ventrículo']);
      passagem(100, 103, 119, 'venoso');
      legenda([['venoso', 'venoso'], ['arterial', 'arterial']]);
    }
    function anfibio() {
      vasosDupla(true);
      camara('auricula-direita', 'auricula', 115, 92, 36, 24, 'venoso', ['aurícula', 'direita']);
      camara('auricula-esquerda', 'auricula', 205, 92, 36, 24, 'arterial', ['aurícula', 'esquerda']);
      camara('ventriculo', 'ventriculo', 160, 150, 80, 34, 'misturado', []);
      texto(160, 141, 'ventrículo');
      passagem(115, 117, 130, 'venoso');
      passagem(205, 117, 130, 'arterial');
      if (!soVer) {
        svgEl('ellipse', { class: 'circ-mistura', 'data-camara': 'ventriculo', cx: 160, cy: 167, rx: 52, ry: 12, fill: 'none', stroke: 'var(--texto)', 'stroke-width': 1.5, 'stroke-dasharray': '4 3' }, svg);
        texto(160, 170, 'mistura de sangue');
      }
      legenda([['venoso', 'venoso'], ['arterial', 'arterial'], ['misturado', 'misturado']]);
    }
    function dupla() {
      vasosDupla(false);
      camara('auricula-direita', 'auricula', 115, 92, 36, 24, 'venoso', ['aurícula', 'direita']);
      camara('auricula-esquerda', 'auricula', 205, 92, 36, 24, 'arterial', ['aurícula', 'esquerda']);
      camara('ventriculo-direito', 'ventriculo', 115, 150, 38, 34, 'venoso', ['ventrículo', 'direito']);
      camara('ventriculo-esquerdo', 'ventriculo', 205, 150, 38, 34, 'arterial', ['ventrículo', 'esquerdo'], true);
      passagem(115, 107, 126, 'venoso');
      passagem(205, 107, 126, 'arterial');
      legenda([['venoso', 'venoso'], ['arterial', 'arterial']]);
    }

    function atualizar() {
      botoes.forEach((b, id) => b.setAttribute('aria-pressed', id === est.animal ? 'true' : 'false'));
      svg.textContent = '';
      zonaTexto.textContent = '';
      const nome = ANIMAIS.find((a) => a[0] === est.animal)[1];
      const t = B.tipoCirculacao(est.animal);
      if (est.animal === 'peixe') peixe(); else if (est.animal === 'anfibio') anfibio(); else dupla();
      svg.setAttribute('aria-label', 'Esquema do coração e dos vasos principais de ' + ARTIGO[est.animal] + ' ' + nome + (soVer ? '' : ' (' + t.circulacao + '). Setas esquerda e direita: animal.'));
      if (soVer) {
        resumo.textContent = 'Esquema do coração e dos vasos principais de ' + ARTIGO[est.animal] + ' ' + nome + '.';
        return;
      }
      const percurso = B.percursoSangue(est.animal);
      const passagens = B.passagensCoracao(est.animal);
      const dl = criar('dl', 'painel-valores');
      const linha = (r, v) => { dl.appendChild(criar('dt', '', r)); dl.appendChild(criar('dd', '', v)); };
      linha('Animal', nome);
      linha('Sistema', t.sistema);
      linha('Circulação', t.circulacao);
      linha('Aurículas', String(t.auriculas));
      linha('Ventrículos', String(t.ventriculos));
      linha('Passagens pelo coração', String(passagens));
      linha('Mistura de sangue', t.mistura ? 'sim, no ventrículo' : 'não');
      linha('Percurso', percurso.join(' → '));
      zonaTexto.appendChild(dl);
      resumo.textContent = nome[0].toUpperCase() + nome.slice(1) + ': circulação ' + t.circulacao + ', ' + t.auriculas + ' aurícula' + (t.auriculas > 1 ? 's' : '') + ' e '
        + t.ventriculos + ' ventrículo' + (t.ventriculos > 1 ? 's' : '') + (t.mistura ? '; o sangue mistura-se no ventrículo' : '') + '.';
      let leg = 'Esquema ilustrativo, sem escala. A direita do animal fica à esquerda de quem olha. Azul: sangue venoso; laranja: sangue arterial.';
      if (t.mistura) leg += ' Verde: sangue misturado (o venoso e o arterial encontram-se no ventrículo único). A pele também oxigena o sangue, que regressa à aurícula direita; só o sangue dos pulmões volta à aurícula esquerda.';
      zonaTexto.appendChild(criar('p', 'esq-legenda', leg));
      const d = criar('details', 'esq-legenda esq-fonte');
      d.appendChild(criar('summary', '', 'Fonte'));
      d.appendChild(criar('p', 'circ-fonte', Manual.dadosBiologia.fontes.circulacao));
      zonaTexto.appendChild(d);
    }

    function mudar(delta, absoluto) {
      const i = absoluto !== undefined ? absoluto : Math.min(IDS.length - 1, Math.max(0, IDS.indexOf(est.animal) + delta));
      est.animal = IDS[i];
      atualizar();
      const b = botoes.get(est.animal);
      if (b && typeof b.focus === 'function') b.focus();
    }
    if (!soVer) {
      ouvir(barra, 'keydown', (ev) => {
        const m = { ArrowLeft: [-1], ArrowRight: [1], Home: [0, 0], End: [0, IDS.length - 1] }[ev.key];
        if (!m) return;
        ev.preventDefault();
        mudar(m[0], m[1]);
      });
      ouvir(svg, 'keydown', (ev) => {
        if (ev.key !== 'ArrowLeft' && ev.key !== 'ArrowRight') return;
        ev.preventDefault();
        est.animal = IDS[Math.min(IDS.length - 1, Math.max(0, IDS.indexOf(est.animal) + (ev.key === 'ArrowRight' ? 1 : -1)))];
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
