globalThis.Manual = globalThis.Manual || {};
Manual.esquemas = Manual.esquemas || {};

// Esquema bg-epicentro: determinação gráfica do epicentro com a dromocrónica GLOBAL (intervalo S–P em minutos, spec §9.1;
// nunca o nomograma local, que é para a magnitude). Três passos:
//   1. lê o intervalo S–P em três sismogramas simplificados (leitura a 0,1 min);
//   2. na curva tempo–distância (Manual.dadosGeologia.dromocronica, com fonte), obtém a distância de cada estação ao
//      epicentro (Manual.geologia.distanciaDeSP);
//   3. traça no mapa esquemático três círculos com esses raios; o epicentro é o ponto onde se cruzam (o ponto marcado é o
//      que fica mais perto dos três círculos, por mínimos quadrados).
// Tudo o que o desenho mostra está também em texto. Sem animação: respeita prefers-reduced-motion.
// Opções: { passo: 1 | 2 | 3, estacoes: [{ nome, xKm, yKm }] (três, dentro do mapa), epicentro: { xKm, yKm }, modo: 'so-ver',
//   dromocronicaKm: alcance do eixo da dromocrónica (para fixar a gama nos enunciados), leitura: 'exata' (só testes) }.
// No modo 'so-ver' (figura de enunciado) mostra só os dados: mapa com as estações e a escala, sismogramas com o S–P e a
// dromocrónica, sem passos, sem distâncias, sem círculos e sem o epicentro.
(function () {
  // Mapa esquemático: 6000 km × 4000 km.
  const LX = 6000, LY = 4000;
  const padrao = {
    estacoes: [{ nome: 'A', xKm: 1700, yKm: 1500 }, { nome: 'B', xKm: 4200, yKm: 1600 }, { nome: 'C', xKm: 3300, yKm: 2900 }],
    epicentro: { xKm: 3000, yKm: 2000 },
  };
  const noMapa = (p) => p && Number.isFinite(p.xKm) && Number.isFinite(p.yKm) && p.xKm >= 0 && p.xKm <= LX && p.yKm >= 0 && p.yKm <= LY;

  Manual.esquemas.registar('bg-epicentro', {
    padrao,
    montar(el, opcoes) {
      opcoes = opcoes || {};
      const NS = 'http://www.w3.org/2000/svg';
      const G = Manual.geologia;
      const D = Manual.dadosGeologia;
      const soVer = opcoes.modo === 'so-ver';
      const estacoes = (Array.isArray(opcoes.estacoes) && opcoes.estacoes.length === 3 && opcoes.estacoes.every(noMapa) ? opcoes.estacoes : padrao.estacoes)
        .map((s, i) => ({ nome: String(s.nome || 'ABC'[i]), xKm: s.xKm, yKm: s.yKm }));
      const E = noMapa(opcoes.epicentro) ? opcoes.epicentro : padrao.epicentro;
      const est = { passo: [1, 2, 3].includes(opcoes.passo) ? opcoes.passo : 1 };
      const f1 = (v) => Math.round(v * 10) / 10;
      const num = (v) => Number(v).toLocaleString('pt-PT', { maximumFractionDigits: 1 });
      const km10 = (v) => (Math.round(v / 10) * 10).toLocaleString('pt-PT');

      // Dados de cada estação: S–P lido no sismograma (a 0,1 min) e a distância que a dromocrónica dá para esse S–P.
      // leitura: 'exata' (só para testes e auditoria) usa o S–P sem arredondar, para separar o erro do método do da leitura.
      const exata = opcoes.leitura === 'exata';
      estacoes.forEach((s) => {
        const d = Math.hypot(s.xKm - E.xKm, s.yKm - E.yKm);
        const sp0 = G.spDeDistancia(d);
        if (sp0 === null) throw new Error('bg-epicentro: estação fora da dromocrónica');
        s.sp = exata ? sp0 : Math.round(sp0 * 10) / 10;
        s.raio = G.distanciaDeSP(s.sp);
      });
      // Ponto mais perto dos três círculos: mínimos quadrados (Gauss–Newton) com vários arranques (o centro das estações e as
      // interseções de cada par de círculos); fica o de menor resíduo, para não cair num mínimo errado.
      const residuo = (x, y) => estacoes.reduce((a, s) => a + (Math.hypot(x - s.xKm, y - s.yKm) - s.raio) ** 2, 0);
      function gaussNewton(x, y) {
        for (let it = 0; it < 60; it++) {
          let a = 0, b = 0, c = 0, g1 = 0, g2 = 0;
          estacoes.forEach((s) => {
            const d = Math.hypot(x - s.xKm, y - s.yKm) || 1;
            const ux = (x - s.xKm) / d, uy = (y - s.yKm) / d, e = d - s.raio;
            a += ux * ux; b += ux * uy; c += uy * uy; g1 += ux * e; g2 += uy * e;
          });
          const det = a * c - b * b;
          if (Math.abs(det) < 1e-12) break;
          const dx = (c * g1 - b * g2) / det, dy = (a * g2 - b * g1) / det;
          x -= dx; y -= dy;
          if (Math.hypot(dx, dy) < 1e-6) break;
        }
        return { xKm: x, yKm: y };
      }
      // interseções de dois círculos (ou, se não se cortam, o ponto entre eles na reta dos centros)
      function cortes(s, t) {
        const d = Math.hypot(t.xKm - s.xKm, t.yKm - s.yKm);
        if (!d) return [];
        const ux = (t.xKm - s.xKm) / d, uy = (t.yKm - s.yKm) / d;
        const a = (d * d + s.raio * s.raio - t.raio * t.raio) / (2 * d);
        const h2 = s.raio * s.raio - a * a;
        const bx = s.xKm + a * ux, by = s.yKm + a * uy;
        if (h2 <= 0) return [{ x: bx, y: by }];
        const h = Math.sqrt(h2);
        return [{ x: bx - h * uy, y: by + h * ux }, { x: bx + h * uy, y: by - h * ux }];
      }
      function intersecao() {
        const arranques = [{ x: estacoes.reduce((a, s) => a + s.xKm, 0) / 3, y: estacoes.reduce((a, s) => a + s.yKm, 0) / 3 }];
        for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) arranques.push(...cortes(estacoes[i], estacoes[j]));
        let melhor = null, rMelhor = Infinity;
        arranques.forEach((q) => {
          const r = gaussNewton(q.x, q.y);
          const e = residuo(r.xKm, r.yKm);
          if (Number.isFinite(e) && e < rMelhor) { rMelhor = e; melhor = r; }
        });
        return melhor;
      }
      const P = intersecao();

      function criar(tag, classe, texto) {
        const e = document.createElement(tag);
        if (classe) e.className = classe;
        if (texto !== undefined) e.textContent = texto;
        return e;
      }
      // Fonte (texto longo) num <details> fechado, com o resumo «Fonte».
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
      const novoSvg = (W, H, classe, interativo) => {
        const s = svgEl('svg', Object.assign({ viewBox: '0 0 ' + W + ' ' + H, width: '100%', class: classe },
          interativo ? { role: 'group', tabindex: '0' } : { role: 'img' }), raiz);
        s.style.maxWidth = '520px';
        s.style.height = 'auto';
        s.style.display = 'block';
        s.style.margin = '8px auto';
        return s;
      };
      const texto = (svg, x, y, t, ancora, tam, extra) => {
        const e = svgEl('text', Object.assign({ x: f1(x), y: f1(y), 'text-anchor': ancora || 'middle', 'font-size': tam || 8, fill: 'var(--texto)' }, extra), svg);
        e.textContent = t;
        return e;
      };
      const caminho = (pts) => pts.map((p, k) => (k ? 'L' : 'M') + f1(p[0]) + ' ' + f1(p[1])).join(' ');

      el.textContent = '';
      const raiz = criar('div', 'esq-epicentro');
      el.appendChild(raiz);

      const PASSOS = ['1. Ler S–P', '2. Distâncias', '3. Círculos e epicentro'];
      let botoes = [];
      if (!soVer) {
        const zP = criar('div', 'esq-controlos');
        zP.setAttribute('role', 'group');
        zP.setAttribute('aria-label', 'Passos da determinação do epicentro');
        raiz.appendChild(zP);
        botoes = PASSOS.map((t, i) => {
          const b = criar('button', 'btn', t);
          b.type = 'button';
          ouvir(b, 'click', () => { est.passo = i + 1; atualizar(); });
          zP.appendChild(b);
          return b;
        });
      }

      // ---------------------------------------------------------------- mapa
      const WM = 320, ESC = WM / LX, HM = f1(LY * ESC);
      const mapa = novoSvg(WM, HM, 'epicentro-mapa', !soVer);
      mapa.setAttribute('data-px-por-km', String(ESC));
      const mx = (xKm) => xKm * ESC, my = (yKm) => yKm * ESC;

      // círculo de raio r (km) à volta de uma estação, só a parte dentro do mapa
      function circulo(s) {
        const N = 180, pts = [];
        for (let i = 0; i < N; i++) {
          const a = (i / N) * 2 * Math.PI;
          const x = s.xKm + s.raio * Math.cos(a), y = s.yKm + s.raio * Math.sin(a);
          pts.push({ x, y, dentro: x >= 0 && x <= LX && y >= 0 && y <= LY });
        }
        const ini = pts.findIndex((p) => !p.dentro);
        const ordem = ini < 0 ? pts.concat([pts[0]]) : pts.slice(ini).concat(pts.slice(0, ini));
        let d = '', aberto = false;
        ordem.forEach((p) => {
          if (!p.dentro) { aberto = false; return; }
          d += (aberto ? ' L' : (d ? ' M' : 'M')) + f1(mx(p.x)) + ' ' + f1(my(p.y));
          aberto = true;
        });
        return d;
      }

      function desenharMapa() {
        mapa.textContent = '';
        svgEl('rect', { x: 0, y: 0, width: WM, height: HM, fill: 'var(--cor-3)', 'fill-opacity': 0.08, stroke: 'var(--borda)', 'stroke-width': 1 }, mapa);
        for (let x = 1000; x < LX; x += 1000) svgEl('line', { x1: f1(mx(x)), y1: 0, x2: f1(mx(x)), y2: HM, stroke: 'var(--cor-grelha)', 'stroke-width': 0.6 }, mapa);
        for (let y = 1000; y < LY; y += 1000) svgEl('line', { x1: 0, y1: f1(my(y)), x2: WM, y2: f1(my(y)), stroke: 'var(--cor-grelha)', 'stroke-width': 0.6 }, mapa);
        // escala
        const yE = HM - 8;
        svgEl('path', { class: 'escala', d: 'M8 ' + f1(yE - 3) + ' V' + f1(yE) + ' H' + f1(8 + mx(1000)) + ' V' + f1(yE - 3), fill: 'none', stroke: 'var(--texto)', 'stroke-width': 1.2 }, mapa);
        texto(mapa, 8 + mx(1000) / 2, yE - 5, '1000 km', 'middle', 7);
        const cores = ['var(--cor-1)', 'var(--cor-4)', 'var(--cor-5)'];
        if (!soVer && est.passo >= 3) {
          estacoes.forEach((s, i) => svgEl('path', { class: 'circulo-estacao', 'data-estacao': s.nome, 'data-raio-km': String(s.raio), d: circulo(s), fill: 'none', stroke: cores[i], 'stroke-width': 1.6 }, mapa));
          // estrela no ponto de interseção
          const cx = mx(P.xKm), cy = my(P.yKm), pts = [];
          for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 5, r = k % 2 ? 2.6 : 6.5; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
          svgEl('path', { class: 'epicentro-intersecao', 'data-x-km': String(f1(P.xKm)), 'data-y-km': String(f1(P.yKm)), d: caminho(pts) + ' Z', fill: 'var(--cor-6)', stroke: 'var(--texto)', 'stroke-width': 0.8 }, mapa);
          texto(mapa, Math.min(WM - 46, cx + 9), cy + 3, 'epicentro', 'start', 8, { 'font-weight': 'bold' });
        }
        estacoes.forEach((s, i) => {
          svgEl('circle', { class: 'estacao', 'data-estacao': s.nome, 'data-x-km': String(s.xKm), 'data-y-km': String(s.yKm), cx: f1(mx(s.xKm)), cy: f1(my(s.yKm)), r: 4, fill: cores[i], stroke: 'var(--texto)', 'stroke-width': 1 }, mapa);
          const xl = mx(s.xKm) > WM - 20 ? mx(s.xKm) - 7 : mx(s.xKm) + 7;
          texto(mapa, xl, Math.max(10, my(s.yKm) - 5), s.nome, mx(s.xKm) > WM - 20 ? 'end' : 'start', 9, { 'font-weight': 'bold' });
        });
        const nomes = estacoes.map((s) => s.nome).join(', ');
        mapa.setAttribute('aria-label', 'Mapa esquemático com três estações sismográficas (' + nomes + '); escala: 1000 km.'
          + (soVer ? '' : est.passo >= 3 ? ' Os três círculos cruzam-se num ponto: o epicentro.' : '')
          + (soVer ? '' : ' Setas: passo anterior ou seguinte.'));
      }

      // ---------------------------------------------------------------- sismogramas
      const tJanela = Math.ceil(0.5 + Math.max(...estacoes.map((s) => s.sp)) + 1.2);
      const WS = 320, HS = 3 * 46 + 22;
      const sism = novoSvg(WS, HS, 'epicentro-sismogramas', false);
      const XS0 = 22, XS1 = 314;
      const sx = (t) => XS0 + (t / tJanela) * (XS1 - XS0);
      function desenharSismogramas() {
        sism.textContent = '';
        for (let t = 0; t <= tJanela; t++) {
          svgEl('line', { x1: f1(sx(t)), y1: 2, x2: f1(sx(t)), y2: HS - 18, stroke: 'var(--cor-grelha)', 'stroke-width': 0.6 }, sism);
          texto(sism, sx(t), HS - 9, String(t), 'middle', 7);
        }
        texto(sism, XS1, HS - 2, 'tempo (min)', 'end', 7, { fill: 'var(--texto-suave)' });
        estacoes.forEach((s, i) => {
          const y0 = 4 + i * 46, yc = y0 + 28;
          texto(sism, 4, yc + 3, s.nome, 'start', 9, { 'font-weight': 'bold' });
          const tP = 0.5, tS = tP + s.sp;
          const pts = [];
          for (let x = XS0; x <= XS1; x += 0.8) {
            const t = ((x - XS0) / (XS1 - XS0)) * tJanela;
            let a = 0.6 * Math.sin(t * 37 + i);
            if (t >= tP) a += 6 * Math.exp(-(t - tP) * 1.2) * Math.sin((t - tP) * 60);
            if (t >= tS) a += 13 * Math.exp(-(t - tS) * 0.9) * Math.sin((t - tS) * 42);
            pts.push([x, yc - Math.max(-15, Math.min(15, a))]);
          }
          svgEl('path', { class: 'sismograma', d: caminho(pts), fill: 'none', stroke: 'var(--texto)', 'stroke-width': 0.8 }, sism);
          [[tP, 'P', 'var(--cor-1)'], [tS, 'S', 'var(--cor-2)']].forEach(([t, nome, cor]) => {
            svgEl('line', { class: 'chegada-' + nome.toLowerCase(), x1: f1(sx(t)), y1: y0 + 9, x2: f1(sx(t)), y2: y0 + 44, stroke: cor, 'stroke-width': 1.4 }, sism);
            texto(sism, sx(t) + (nome === 'P' ? -3 : 3), y0 + 16, nome, nome === 'P' ? 'end' : 'start', 8, { fill: cor, 'font-weight': 'bold' });
          });
          svgEl('path', { class: 'intervalo-sp', d: 'M' + f1(sx(tP)) + ' ' + (y0 + 8) + ' H' + f1(sx(tS)), fill: 'none', stroke: 'var(--texto-suave)', 'stroke-width': 0.8 }, sism);
          texto(sism, Math.min(XS1 - 28, Math.max(XS0 + 28, (sx(tP) + sx(tS)) / 2)), y0 + 5, 'S–P = ' + num(s.sp) + ' min', 'middle', 7);
        });
        sism.setAttribute('aria-label', 'Sismogramas simplificados das estações: ' + estacoes.map((s) => s.nome + ', S–P = ' + num(s.sp) + ' min').join('; ') + '.');
      }

      // ---------------------------------------------------------------- dromocrónica
      const tabela = D.dromocronica;
      const dFim = tabela[tabela.length - 1].distanciaKm;
      const dxAuto = Math.max(2000, Math.ceil((Math.max(...estacoes.map((s) => s.raio)) + 300) / 1000) * 1000);
      const dxPedido = Number.isFinite(opcoes.dromocronicaKm) ? Math.ceil(opcoes.dromocronicaKm / 1000) * 1000 : 0;
      const DX = Math.min(dFim, Math.max(dxAuto, dxPedido));
      const tCurva = (d, k) => {
        for (let i = 1; i < tabela.length; i++) {
          const a = tabela[i - 1], b = tabela[i];
          if (d <= b.distanciaKm) return a[k] + ((b[k] - a[k]) * (d - a.distanciaKm)) / (b.distanciaKm - a.distanciaKm);
        }
        return tabela[tabela.length - 1][k];
      };
      const TY = Math.ceil(tCurva(DX, 'tS_min'));
      const WD = 320, HD = 210, XD0 = 30, XD1 = 312, YD0 = 14, YD1 = 182;
      const dx = (d) => XD0 + (d / DX) * (XD1 - XD0), dy = (t) => YD1 - (t / TY) * (YD1 - YD0);
      const drom = novoSvg(WD, HD, 'epicentro-dromocronica', false);
      function desenharDromocronica() {
        drom.textContent = '';
        const passoD = DX <= 3000 ? 500 : 1000;
        for (let d = 0; d <= DX + 0.1; d += passoD) {
          svgEl('line', { x1: f1(dx(d)), y1: YD0, x2: f1(dx(d)), y2: YD1, stroke: 'var(--cor-grelha)', 'stroke-width': 0.6 }, drom);
          if (d % 1000 === 0) texto(drom, Math.min(dx(d), XD1 - 8), YD1 + 10, String(d), 'middle', 7);
        }
        const passoT = TY <= 12 ? 1 : 2;
        for (let t = 0; t <= TY; t += passoT) {
          svgEl('line', { x1: XD0, y1: f1(dy(t)), x2: XD1, y2: f1(dy(t)), stroke: 'var(--cor-grelha)', 'stroke-width': 0.6 }, drom);
          texto(drom, XD0 - 3, dy(t) + 3, String(t), 'end', 7);
        }
        svgEl('path', { d: 'M' + XD0 + ' ' + YD0 + ' V' + YD1 + ' H' + XD1, fill: 'none', stroke: 'var(--cor-eixos)', 'stroke-width': 1.2 }, drom);
        texto(drom, XD1, HD - 2, 'distância epicentral (km)', 'end', 8);
        texto(drom, 2, 8, 'tempo de chegada (min)', 'start', 8);
        [['tP_min', 'P', 'var(--cor-1)'], ['tS_min', 'S', 'var(--cor-2)']].forEach(([k, nome, cor]) => {
          const pts = tabela.filter((p) => p.distanciaKm < DX).map((p) => [dx(p.distanciaKm), dy(p[k])]).concat([[dx(DX), dy(tCurva(DX, k))]]);
          svgEl('path', { class: 'curva-' + nome.toLowerCase(), d: caminho(pts), fill: 'none', stroke: cor, 'stroke-width': 2 }, drom);
          texto(drom, dx(DX) - 4, dy(tCurva(DX, k)) - 5, 'onda ' + nome, 'end', 8, { fill: cor, 'font-weight': 'bold' });
        });
        if (!soVer && est.passo >= 2) {
          estacoes.forEach((s) => {
            const x = dx(s.raio), yP = dy(tCurva(s.raio, 'tP_min')), yS = dy(tCurva(s.raio, 'tS_min'));
            svgEl('path', { class: 'leitura-dromocronica', 'data-estacao': s.nome, d: 'M' + f1(x) + ' ' + f1(yS) + ' V' + f1(yP), fill: 'none', stroke: 'var(--texto)', 'stroke-width': 2 }, drom);
            svgEl('path', { d: 'M' + f1(x) + ' ' + f1(yP) + ' V' + YD1, fill: 'none', stroke: 'var(--texto-suave)', 'stroke-width': 0.8, 'stroke-dasharray': '2 2' }, drom);
            texto(drom, x - 3, yS - 3, s.nome, 'end', 8, { 'font-weight': 'bold' });
          });
        }
        drom.setAttribute('aria-label', 'Curva tempo–distância global (dromocrónica) das ondas P e S, de 0 a ' + DX + ' km. É um modelo.'
          + (!soVer && est.passo >= 2 ? ' Leituras: ' + estacoes.map((s) => s.nome + ' a ≈ ' + km10(s.raio) + ' km').join('; ') + '.' : ''));
      }

      const resumo = criar('p', 'esq-resumo');
      resumo.setAttribute('aria-live', 'polite');
      const zonaTexto = criar('div');
      // ordem visual: passos, mapa, sismogramas, dromocrónica, resumo, texto
      raiz.appendChild(resumo);
      raiz.appendChild(zonaTexto);

      function atualizar() {
        botoes.forEach((b, i) => b.setAttribute('aria-pressed', i + 1 === est.passo ? 'true' : 'false'));
        desenharMapa();
        desenharSismogramas();
        desenharDromocronica();
        const sps = estacoes.map((s) => s.nome + ': ' + num(s.sp) + ' min').join('; ');
        if (soVer) resumo.textContent = 'Estações ' + estacoes.map((s) => s.nome).join(', ') + '. Intervalos S–P: ' + sps + '.';
        else if (est.passo === 1) resumo.textContent = 'Passo 1: em cada sismograma, lê o intervalo S–P (' + sps + ').';
        else if (est.passo === 2) resumo.textContent = 'Passo 2: na dromocrónica, ' + estacoes.map((s) => s.nome + ' fica a ≈ ' + km10(s.raio) + ' km').join(', ') + ' do epicentro.';
        else resumo.textContent = 'Passo 3: os três círculos cruzam-se num ponto: é o epicentro.';

        zonaTexto.textContent = '';
        const dl = criar('dl', 'painel-valores');
        const linha = (r, v) => { dl.appendChild(criar('dt', '', r)); dl.appendChild(criar('dd', '', v)); };
        estacoes.forEach((s) => linha('Estação ' + s.nome, 'S–P = ' + num(s.sp) + ' min'
          + (!soVer && est.passo >= 2 ? ' → distância ao epicentro ≈ ' + km10(s.raio) + ' km (dromocrónica)' : '')));
        if (!soVer && est.passo >= 3) linha('Epicentro', 'no ponto onde os três círculos se cruzam (★)');
        zonaTexto.appendChild(dl);
        if (!soVer) {
          zonaTexto.appendChild(criar('p', 'esq-legenda', '1. Em cada sismograma, mede o intervalo S–P (as ondas S chegam depois das P). '
            + '2. Na dromocrónica, procura a distância a que a separação vertical entre as curvas S e P é igual a esse intervalo. '
            + '3. Com centro em cada estação, traça um círculo com esse raio (usa a escala do mapa). O epicentro fica onde os três círculos se cruzam.'));
        }
        zonaTexto.appendChild(criar('p', 'esq-legenda', 'Usa-se a curva tempo–distância global (dromocrónica), com o intervalo S–P em minutos. '
          + 'É um modelo; não é o nomograma de Richter dos sismos locais (S–P em segundos), que serve para a magnitude.'));
        zonaTexto.appendChild(fonte('epicentro-fonte', D.fontes.dromocronica));
      }

      if (!soVer) {
        ouvir(mapa, 'keydown', (ev) => {
          const d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[ev.key];
          if (!d) return;
          ev.preventDefault();
          est.passo = Math.min(3, Math.max(1, est.passo + d));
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
})();
