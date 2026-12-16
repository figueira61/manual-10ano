globalThis.Manual = globalThis.Manual || {};
Manual.esquemas = Manual.esquemas || {};

// Esquema pt-funcoes: quadro de funções sintáticas. Mostra uma frase do corpus (Manual.portugues.frases) partida em
// constituintes (botões). A aluna escolhe uma função na paleta e toca num constituinte (ou o contrário); «Verificar»
// mostra, por constituinte, certo ou errado, a função certa e o teste do corpus. O verbo (núcleo do predicado) não se marca.
// As funções dentro de um grupo nominal ou adjetival (internos) marcam-se num segundo nível, ao «abrir» o grupo.
// Constituintes ambíguos (ambiguo: true): aceita-se a função preferida e qualquer uma das alternativas.
// Teclado: setas na paleta e nos constituintes, Enter marca; estado também em texto e em aria-pressed.
// Opções: { modo: 'so-ver', fraseId, nivel: 1|2|3, semente }. No modo 'so-ver' mostra-se só a frase, sem paleta,
// sem «Verificar» e sem nenhum nome de função.
Manual.esquemas.registar('pt-funcoes', {
  montar(el, opcoes) {
    opcoes = opcoes || {};
    const P = Manual.portugues;
    const soVer = opcoes.modo === 'so-ver';
    const rng = Manual.aleatorio.criar(Number.isFinite(opcoes.semente) ? Math.floor(opcoes.semente) >>> 0 : Manual.aleatorio.novaSemente());
    let nivel = [1, 2, 3].includes(opcoes.nivel) ? opcoes.nivel : 0; // 0 = todos
    let frase = null;
    const marcas = new Map(); // chave 'i' ou 'i.j' -> nome da função
    const abertos = new Set(); // índices de grupos abertos
    let selFuncao = null;
    let selChave = null;
    let verificado = false;

    function criar(tag, classe, texto) {
      const e = document.createElement(tag);
      if (classe) e.className = classe;
      if (texto !== undefined) e.textContent = texto;
      return e;
    }
    const ouvintes = [];
    const ouvir = (alvo, tipo, fn) => { alvo.addEventListener(tipo, fn); ouvintes.push([alvo, tipo, fn]); };
    function limparOuvintes(desde) {
      ouvintes.splice(desde).forEach(([a, t, fn]) => a.removeEventListener(t, fn));
    }

    // Botão com setas (grupo = função que devolve os irmãos) e Enter (ação).
    function ligar(b, grupo, acao) {
      ouvir(b, 'click', acao);
      ouvir(b, 'keydown', (ev) => {
        if (ev.key === 'Enter') { if (ev.preventDefault) ev.preventDefault(); acao(); return; }
        if (!grupo) return;
        const lista = grupo();
        const k = lista.indexOf(b);
        let alvo = null;
        if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') alvo = lista[(k + 1) % lista.length];
        else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') alvo = lista[(k - 1 + lista.length) % lista.length];
        else if (ev.key === 'Home') alvo = lista[0];
        else if (ev.key === 'End') alvo = lista[lista.length - 1];
        if (!alvo) return;
        if (ev.preventDefault) ev.preventDefault();
        alvo.focus();
      });
    }

    el.textContent = '';
    const raiz = criar('div', 'pt-funcoes');
    el.appendChild(raiz);
    const zonaFiltro = criar('div', 'esq-controlos pt-filtro');
    const zonaFrase = criar('div', 'pt-frase');
    zonaFrase.setAttribute('role', 'group');
    zonaFrase.setAttribute('tabindex', '-1');
    zonaFrase.setAttribute('aria-label', 'Frase dividida em constituintes');
    const zonaPaleta = criar('div', 'esq-controlos pt-paleta');
    zonaPaleta.setAttribute('role', 'group');
    zonaPaleta.setAttribute('aria-label', 'Funções sintáticas');
    const zonaAcoes = criar('div', 'esq-controlos');
    const resumo = criar('p', 'esq-resumo');
    resumo.setAttribute('aria-live', 'polite');
    const nota = criar('p', 'esq-legenda pt-nota');
    const botoesNivel = new Map();
    const botoesPaleta = new Map();
    let ligacoesFrase = 0; // início dos ouvintes da frase atual
    const botoesConst = []; // botões de constituintes visíveis, por ordem

    if (!soVer) {
      if (!opcoes.fraseId) {
        [[0, 'Todos os níveis'], [1, 'Nível 1: frases curtas'], [2, 'Nível 2: complementos e vocativos'], [3, 'Nível 3: passivas, predicativos e grupos']].forEach(([n, t]) => {
          const b = criar('button', 'botao pt-nivel', t);
          b.type = 'button';
          ouvir(b, 'click', () => { nivel = n; atualizarNivel(); novaFrase(); });
          botoesNivel.set(n, b);
          zonaFiltro.appendChild(b);
        });
        raiz.appendChild(zonaFiltro);
      }
    }
    raiz.appendChild(zonaFrase);
    if (!soVer) {
      P.FUNCOES.filter((f) => f.nome !== 'predicado').forEach((f) => { // o verbo não se marca: «predicado» nunca é resposta
        const b = criar('button', 'botao pt-funcao', f.nome);
        b.type = 'button';
        b.setAttribute('aria-pressed', 'false');
        ligar(b, () => Array.from(botoesPaleta.values()), () => escolherFuncao(f.nome));
        botoesPaleta.set(f.nome, b);
        zonaPaleta.appendChild(b);
      });
      raiz.appendChild(zonaPaleta);
      const bv = criar('button', 'botao pt-verificar', 'Verificar');
      bv.type = 'button';
      ouvir(bv, 'click', verificar);
      const bo = criar('button', 'botao pt-outra', 'Outra frase');
      bo.type = 'button';
      ouvir(bo, 'click', novaFrase);
      zonaAcoes.appendChild(bv);
      zonaAcoes.appendChild(bo);
      raiz.appendChild(zonaAcoes);
      raiz.appendChild(resumo);
    }
    raiz.appendChild(nota);

    function atualizarNivel() {
      botoesNivel.forEach((b, n) => b.setAttribute('aria-pressed', n === nivel ? 'true' : 'false'));
    }
    const norm = (t) => t.replace(/[,.;:!?]+$/, '');
    // Frases `gerada` (as ordens da transferência) servem só aos geradores: no quadro seriam a mesma frase reordenada.
    const sorteaveis = () => P.frases.filter((f) => !f.gerada);
    const aceites = (k) => [k.funcao].concat(k.ambiguo ? (k.alternativas || []) : []);

    function textoMarca(base, chave) {
      const m = marcas.get(chave);
      return m ? base + ' — ' + m : base;
    }

    function criarBotaoConst(k, chave, pai) {
      const b = criar('button', 'botao pt-const', textoMarca(k.t, chave));
      b.type = 'button';
      b.setAttribute('aria-pressed', marcas.has(chave) ? 'true' : 'false');
      b.setAttribute('data-chave', chave);
      ligar(b, () => botoesConst.slice(), () => tocarConst(chave));
      botoesConst.push(b);
      pai.appendChild(b);
      return b;
    }

    function desenharFrase() {
      limparOuvintes(ligacoesFrase);
      botoesConst.length = 0;
      zonaFrase.textContent = '';
      nota.textContent = '';
      verificado = false;
      frase.constituintes.forEach((k, i) => {
        const item = criar('div', 'pt-item');
        if (soVer) {
          item.appendChild(criar('span', k.funcao ? 'pt-const-texto' : 'pt-verbo', k.t));
        } else if (!k.funcao) {
          item.appendChild(criar('span', 'pt-verbo', k.t));
        } else {
          criarBotaoConst(k, String(i), item);
          if (k.internos && k.internos.length) {
            const aberto = abertos.has(i);
            const ba = criar('button', 'botao pt-abrir', aberto ? 'fechar grupo' : 'abrir grupo');
            ba.type = 'button';
            ba.setAttribute('aria-expanded', aberto ? 'true' : 'false');
            ba.setAttribute('aria-label', (aberto ? 'fechar' : 'abrir') + ' grupo «' + norm(k.t) + '»');
            ligar(ba, null, () => {
              if (abertos.has(i)) { abertos.delete(i); if (selChave !== null && String(selChave).startsWith(i + '.')) selChave = null; } else abertos.add(i);
              desenharFrase();
              const novo = zonaFrase.querySelectorAll('.pt-item')[i].querySelector('.pt-abrir');
              if (novo) novo.focus();
            });
            item.appendChild(ba);
            if (aberto) {
              const caixa = criar('div', 'pt-internos');
              k.internos.forEach((n, j) => {
                const sub = criar('div', 'pt-interno');
                criarBotaoConst(n, i + '.' + j, sub);
                caixa.appendChild(sub);
              });
              item.appendChild(caixa);
            }
          }
        }
        item.setAttribute('data-item', String(i));
        zonaFrase.appendChild(item);
      });
      atualizarEstado();
    }

    function atualizarEstado() {
      botoesPaleta.forEach((b, nome) => b.setAttribute('aria-pressed', nome === selFuncao ? 'true' : 'false'));
      botoesConst.forEach((b) => {
        const chave = b.getAttribute('data-chave');
        const k = obter(chave);
        const m = marcas.get(chave);
        b.textContent = (chave === selChave && !m ? k.t + ' (selecionado)' : textoMarca(k.t, chave));
        b.setAttribute('aria-pressed', m ? 'true' : 'false');
      });
      if (soVer) return;
      if (selFuncao) resumo.textContent = 'Função escolhida: ' + selFuncao + '. Toca num constituinte da frase.';
      else if (selChave !== null) resumo.textContent = 'Constituinte selecionado: «' + obter(selChave).t.replace(/[,.;:!?]+$/, '') + '». Escolhe uma função.';
      else if (!verificado) resumo.textContent = 'Escolhe uma função e toca num constituinte, ou o contrário.';
    }

    function obter(chave) {
      const [i, j] = String(chave).split('.');
      const k = frase.constituintes[Number(i)];
      return j === undefined ? k : k.internos[Number(j)];
    }

    function limparVerificacao() {
      if (!verificado) return;
      verificado = false;
      raiz.querySelectorAll('.pt-fb').forEach((p) => p.parentNode.removeChild(p));
      nota.textContent = '';
    }

    function marcar(chave, nome) {
      limparVerificacao();
      marcas.set(chave, nome);
      selFuncao = null;
      selChave = null;
      atualizarEstado();
    }
    function escolherFuncao(nome) {
      if (selChave !== null) { marcar(selChave, nome); return; }
      selFuncao = selFuncao === nome ? null : nome;
      atualizarEstado();
    }
    function tocarConst(chave) {
      if (selFuncao) { marcar(chave, selFuncao); return; }
      selChave = selChave === chave ? null : chave;
      atualizarEstado();
    }

    function verificar() {
      limparVerificacao();
      verificado = true;
      let certas = 0, total = 0;
      botoesConst.forEach((b) => {
        const chave = b.getAttribute('data-chave');
        const k = obter(chave);
        const m = marcas.get(chave);
        const ok = !!m && aceites(k).includes(m);
        total += 1;
        if (ok) certas += 1;
        let t = ok ? 'Certo: ' + m + '.' : (m ? 'Errado: marcaste «' + m + '»; a função certa é «' + k.funcao + '».' : 'Sem marca: a função certa é «' + k.funcao + '».');
        if (k.ambiguo) {
          const outras = aceites(k).filter((a) => a !== m && (ok || a !== k.funcao));
          if (outras.length) t += ' Aqui também se aceita ' + outras.map((a) => '«' + a + '»').join(' ou ') + '.';
        }
        t += ' Teste: ' + k.teste;
        const p = criar('p', 'pt-fb ' + (ok ? 'pt-certo' : 'pt-errado'), t);
        b.parentNode.appendChild(p);
      });
      resumo.textContent = total ? 'Acertaste ' + certas + ' de ' + total + '.' : 'Nesta frase só há o verbo: não há constituintes para marcar.';
      const nulos = { subentendido: 'Sujeito nulo subentendido.', indeterminado: 'Sujeito nulo indeterminado.', expletivo: 'Sujeito nulo expletivo: o verbo não tem sujeito.' };
      nota.textContent = frase.sujeitoNulo ? nulos[frase.sujeitoNulo] : '';
    }

    function fixarFrase(f) {
      frase = f;
      marcas.clear();
      abertos.clear();
      selFuncao = null;
      selChave = null;
      verificado = false;
      resumo.textContent = '';
      desenharFrase();
    }
    function novaFrase() {
      const pool = sorteaveis().filter((f) => !nivel || f.nivel === nivel);
      if (!pool.length) pool.push(...sorteaveis());
      const outras = pool.length > 1 ? pool.filter((f) => !frase || f.id !== frase.id) : pool;
      fixarFrase(outras[Math.floor(rng() * outras.length)]);
      if (!soVer) (botoesConst[0] || zonaFrase).focus();
    }

    ligacoesFrase = ouvintes.length;
    atualizarNivel();
    const inicial = opcoes.fraseId ? P.frases.find((f) => f.id === opcoes.fraseId) : null;
    if (inicial) fixarFrase(inicial);
    else {
      const pool = sorteaveis().filter((f) => !nivel || f.nivel === nivel);
      if (!pool.length) pool.push(...sorteaveis());
      fixarFrase(pool[Math.floor(rng() * pool.length)]);
    }

    return {
      destruir() {
        ouvintes.forEach(([a, t, fn]) => a.removeEventListener(t, fn));
        ouvintes.length = 0;
        el.textContent = '';
      },
    };
  },
});
