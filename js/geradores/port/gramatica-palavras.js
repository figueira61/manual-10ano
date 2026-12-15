globalThis.Manual = globalThis.Manual || {};

// Geradores de Português — tema «Gramática», subtemas das palavras: origem-portugues, processos-fonologicos e etimo-semantica
// (conteudos/port/gramatica.js). Ids <subtema>-<tipo>.
//
// Todos de corpus (spec §7): o item sorteia uma entrada de Manual.portugues (fonologia, pares, semantica, origem) e as opções são
// sorteadas. Cada gerador usa o mesmo motor (registarClasse): uma entrada tem o valor certo (`certo`), os valores errados que são
// erros típicos reais (`elig`) e a anotação (`dados`) de que a verificação independente (regra 5) volta a deduzir a resposta pelas
// funções de Manual.portugues (processosDe, temProcesso, pares, origem, semantica), sem ler o campo `certo` da entrada.
//
// Regra 18 (não se adivinha pela forma): as opções são sempre valores de um alfabeto pequeno e comum a todas as entradas (processos,
// períodos, capitais, étimos…), nunca textos próprios de cada entrada; o valor certo sorteia-se primeiro (uniforme), só depois a
// entrada e os distratores. Cada opção repete uma frase comum (comprimentos na banda 0,8–1,25). Em V/F sorteia-se primeiro o valor
// afirmado, depois se é verdadeiro (metade das vezes) e só depois a entrada: um valor afirmado é verdadeiro e falso por igual.
//
// Cautelas (revisão linguística): nenhum item distingue o galego-português do português antigo pelas datas (as cantigas e o
// galego-português ficam fora dos itens; as datas dos períodos são «a confirmar com o manual»); «restrição» nunca é a resposta
// certa (só há um exemplo, «homem», que nunca é alvo); a paragoge, a ditongação e a redução vocálica não têm exemplo no corpus e
// nunca são resposta certa nem distrator (a ditongação e a redução vocálica podiam passar por alternativa certa em «cheio», «noite»
// ou «mão»); nenhum distrator de processo está na cadeia da palavra (luna- > lua tem síncope e nasalização); o destaque, a negrito
// e entre aspas, aparece uma só vez no enunciado; as categorias «substrato» de cerveja, carro e bico ainda estão por confirmar com
// o manual e não entram nos itens.
(function () {
  const G = Manual.geradores;
  const A = G.ajudas;
  const P = () => Manual.portugues;
  const inteiro = (rng, a, b) => Manual.aleatorio.inteiro(rng, a, b);
  const escolher = (rng, l) => l[inteiro(rng, 0, l.length - 1)];
  const baralhar = (rng, l) => Manual.aleatorio.baralhar(rng, l);
  const tentar = (construir) => A.tentar(construir, 'gramatica-palavras');
  const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  const minus = (t) => t.charAt(0).toLowerCase() + t.slice(1);
  const semPonto = (t) => t.replace(/\.$/, '');
  const sem = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '');
  const txt = (s) => '\\text{' + String(s).replace(/%/g, '\\%').replace(/[«»]/g, '') + '}';
  const dest = (t) => '«**' + t + '**»';
  const lista = (xs) => (xs.length <= 1 ? xs.join('') : xs.slice(0, -1).join(', ') + ' e ' + xs[xs.length - 1]);

  function registar(def) {
    return G.registar(Object.assign({ disciplina: 'port', tema: 'gramatica', id: def.subtema + '-' + def.tipo }, def));
  }
  const soLeitura = (def, nome, get) => Object.defineProperty(def, nome, { get, enumerable: true });

  // ---------------------------------------------------------------- verificações de forma comuns a todos os itens
  const QUALIF = /(?<!\p{L})(só|apenas|também|todos|nenhum|mas)(?!\p{L})/u;
  const MAIS = /(?<!\p{L})(todas|nenhuma|sempre|nunca)(?!\p{L})/u;
  const palavrasDe = (t) => new Set(t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').match(/[a-z0-9]{3,}/g) || []);
  const VAZIAS = new Set(('que com dos das por para uma uns umas num numa nos nas aos sem mais muito pouco cada este esta esse essa isto '
    + 'qual quais como onde quando seu sua seus suas ele ela eles elas ser sao foi era ter tem tinha sobre entre ate desde pela pelo pelas '
    + 'pelos ao primeiro primeira segundo segunda outro outra ainda tambem nao sim muitos muitas').split(' '));
  const conteudo = (t) => new Set([...palavrasDe(t)].filter((w) => !VAZIAS.has(w) && !/^\d+$/.test(w)).map((w) => w.slice(0, 5)));

  // Opções com comprimentos de 0,8 a 1,25 da média das outras, sem qualificadores de um lado só, nenhuma contida noutra, e a certa
  // (índice 0 antes de baralhar) nunca é a única a partilhar um radical de 5 letras com o enunciado.
  function opcoesBoas(opcoes, enunciado) {
    const L = opcoes.map((o) => o.length);
    for (let i = 0; i < L.length; i++) {
      const outras = L.filter((y, j) => j !== i);
      const r = L[i] / (outras.reduce((a, b) => a + b, 0) / outras.length);
      if (r < 0.8 || r > 1.25) return false;
    }
    for (const re of [QUALIF, MAIS]) {
      const n = opcoes.filter((o) => re.test(o)).length;
      if (n !== 0 && n !== opcoes.length) return false;
    }
    for (let i = 0; i < opcoes.length; i++) for (let j = 0; j < opcoes.length; j++) {
      if (i !== j && opcoes[i].includes(semPonto(opcoes[j]))) return false;
    }
    const E = conteudo(enunciado);
    const partilha = opcoes.map((o) => [...conteudo(o)].some((k) => E.has(k)));
    return !(partilha[0] && partilha.filter(Boolean).length === 1);
  }
  // Um só destaque «**…**» e o seu texto aparece uma só vez no enunciado.
  function destaqueUnico(enunciado) {
    const m = [...enunciado.matchAll(/«\*\*([^*]+)\*\*»/g)];
    if (m.length !== 1 || enunciado.includes('$')) return false;
    const alvo = m[0][1];
    let n = 0;
    for (let i = enunciado.indexOf(alvo); i >= 0; i = enunciado.indexOf(alvo, i + 1)) n++;
    return n === 1;
  }

  // ---------------------------------------------------------------- motor
  // o: subtema, tipo, nome, formatos, contextos, nOpcoes, entradas(ctx) → [{ certo, elig, dados, materia, attrs, soVf?, soEscolha?, eligVf? }],
  // texto(ctx, valor) opção, valores(ctx) → todos os valores possíveis, enunciado(ctx, e), vfEnunciado(ctx, e, a), criterio(ctx, e) → [passo, porque],
  // aplica(ctx, e) → [passo, porque], explicaErro(ctx, e, d), explicaCerto(ctx, e), codigo(ctx, e, d), codigoVerdadeira(ctx, e),
  // recalcula(ctx, dados) → valor certo pela anotação (Manual.portugues), elegivel(ctx, dados, valor) → o valor é um distrator permitido,
  // passoVer(ctx).
  function registarClasse(o) {
    const n = o.nOpcoes || 4;
    const cache = {};
    const comVf = o.formatos.includes('vf');
    const comEscolha = o.formatos.includes('escolha');
    // Cada entrada sabe em que afirmações e perguntas o destaque ficaria repetido (vfInv, escInv): esses casos saem da amostragem à partida,
    // para o valor afirmado não ficar «só falso» (ou «só verdadeiro») só por causa de uma entrada rejeitada.
    const prepara = (ctx) => {
      const E = o.entradas(ctx);
      for (const e of E) {
        e.vfInv = new Set(comVf ? o.valores(ctx).filter((a) => !destaqueUnico(o.vfEnunciado(ctx, e, a))) : []);
        e.escInv = !comEscolha || !destaqueUnico(o.enunciado(ctx, e));
      }
      return E;
    };
    const entradas = (ctx) => (cache[ctx] = cache[ctx] || prepara(ctx));
    const distVf = (e) => (e.eligVf || e.elig).filter((a) => !e.vfInv.has(a));
    const verdVf = (e) => !e.soEscolha && !e.vfInv.has(e.certo);
    const escOk = (e) => !e.soVf && !e.escInv && e.elig.length >= n - 1;
    const afirmaveis = (ctx) => {
      const E = entradas(ctx).filter((e) => !e.soEscolha);
      const verd = new Set(E.filter(verdVf).map((e) => e.certo));
      const falsas = new Set(E.flatMap((e) => distVf(e)));
      return [...verd].filter((a) => falsas.has(a)).sort();
    };
    const def = registar({
      subtema: o.subtema, tipo: o.tipo, nome: o.nome, formatos: o.formatos, contextos: o.contextos, nOpcoes: n,
      gerar(semente, { formato, contexto, rng }) {
        const ctx = contexto;
        const E = entradas(ctx);
        return tentar(() => {
          const base = (e) => ({
            resolucao: [{ passo: o.criterio(ctx, e)[0], porque: o.criterio(ctx, e)[1] }, { passo: o.aplica(ctx, e)[0], porque: o.aplica(ctx, e)[1] }],
            dados: Object.assign({ contexto: ctx }, e.dados),
          });
          if (formato === 'vf') {
            // o valor afirmado e a verdade repartem-se por igual pelas sementes seguidas (o aluno não vê a semente): assim
            // o valor afirmado é verdadeiro e falso por igual, sem o acaso de um sorteio curto
            const A_ = afirmaveis(ctx);
            const a = A_[semente % A_.length];
            const verdadeira = Math.floor(semente / A_.length) % 2 === 0;
            const cand = E.filter((e) => !e.soEscolha && (verdadeira ? verdVf(e) && e.certo === a : e.certo !== a && distVf(e).includes(a)));
            if (!cand.length) return null;
            // `estrato` (opcional): o valor do estrato (aqui, o hífen do étimo, que se vê no enunciado) não pode dizer se a afirmação é
            // verdadeira. Em 3 de 4 sorteios escolhe-se primeiro um estrato que exista nas afirmações verdadeiras e nas falsas deste valor
            // (por igual), e só depois a entrada; no outro sorteio escolhe-se entre todas, para as entradas de um estrato só de um lado
            // continuarem a sair. Sem estrato, escolhe-se entre todas como antes.
            const estratosDe = (l) => new Set(l.filter((x) => x.estrato !== undefined).map((x) => x.estrato));
            let pool = cand;
            if (estratosDe(cand).size > 1 && inteiro(rng, 0, 3) > 0) {
              const dosDois = E.filter((x) => !x.soEscolha && (verdadeira ? x.certo !== a && distVf(x).includes(a) : verdVf(x) && x.certo === a));
              const comuns = [...estratosDe(cand)].filter((t) => estratosDe(dosDois).has(t)).sort();
              if (comuns.length) { const t = comuns[inteiro(rng, 0, comuns.length - 1)]; pool = cand.filter((x) => x.estrato === t); }
            }
            const e = escolher(rng, pool);
            const enunciado = o.vfEnunciado(ctx, e, a);
            const erro = verdadeira
              ? { codigo: o.codigoVerdadeira(ctx, e), explicacao: 'Respondeste falso, mas é verdade. ' + o.explicaCerto(ctx, e) }
              : { codigo: o.codigo(ctx, e, a), explicacao: o.explicaErro(ctx, e, a) };
            const ex = base(e);
            ex.dados.afirma = a;
            return Object.assign(ex, {
              enunciado, correta: verdadeira, errosTipicos: [erro],
              verificacao: { passo: o.passoVer(ctx), calculo: txt(o.texto(ctx, o.recalcula(ctx, e.dados))), valor: o.recalcula(ctx, e.dados) === a },
            });
          }
          const vals = [...new Set(E.filter(escOk).map((e) => e.certo))].sort();
          const v = vals[semente % vals.length];
          const e = escolher(rng, E.filter((x) => escOk(x) && x.certo === v));
          const enunciado = o.enunciado(ctx, e);
          const ds = baralhar(rng, e.elig).slice(0, n - 1);
          const textos = [v].concat(ds).map((x) => o.texto(ctx, x));
          if (!opcoesBoas(textos, enunciado)) return null;
          const erros = ds.map((d) => ({
            codigo: o.codigo(ctx, e, d), texto: o.texto(ctx, d),
            explicacao: 'Escolheste «' + semPonto(o.texto(ctx, d)) + '». ' + o.explicaErro(ctx, e, d),
          }));
          const ex = Object.assign(base(e), { enunciado, verificacao: { passo: o.passoVer(ctx), calculo: txt(o.texto(ctx, o.recalcula(ctx, e.dados))) } });
          const r = A.escolhaDeErros(rng, textos[0], erros, n);
          return Object.assign(ex, r, { verificacao: Object.assign(ex.verificacao, { valor: r.opcoes.findIndex((t) => A.chave(t) === A.chave(textos[0])) }) });
        });
      },
      verificarIndependente(p) {
        const ctx = p.dados.contexto;
        let v;
        try { v = o.recalcula(ctx, p.dados); } catch (err) { return false; }
        if (v === null || v === undefined) return false;
        if (p.formato === 'vf') return p.correta === (v === p.dados.afirma);
        const certa = o.texto(ctx, v);
        if (p.opcoes[p.correta] !== certa || p.opcoes.filter((t) => t === certa).length !== 1) return false;
        const valores = o.valores(ctx);
        return p.opcoes.every((t, i) => {
          if (i === p.correta) return true;
          const x = valores.find((y) => o.texto(ctx, y) === t);
          return x !== undefined && x !== v && o.elegivel(ctx, p.dados, x);
        });
      },
      limites(p) {
        const ctx = p.dados.contexto;
        try { return o.recalcula(ctx, p.dados) !== undefined && (p.formato !== 'vf' || o.valores(ctx).includes(p.dados.afirma)); } catch (err) { return false; }
      },
    });
    soLeitura(def, 'corpus', () => (o.contextos ? Object.fromEntries(o.contextos.map((c) => [c, entradas(c)])) : entradas(null)));
    def.texto = o.texto;
    def.valoresDe = o.valores;
    soLeitura(def, 'codigos', () => {
      const r = new Set();
      for (const c of (o.contextos || [null])) {
        const afirm = comVf ? afirmaveis(c) : [];
        for (const e of entradas(c)) {
          if (escOk(e)) for (const d of e.elig) r.add(o.codigo(c, e, d));
          if (!e.soEscolha) for (const d of distVf(e)) if (afirm.includes(d)) r.add(o.codigo(c, e, d));
          if (comVf && verdVf(e) && afirm.includes(e.certo)) r.add(o.codigoVerdadeira(c, e));
        }
      }
      return [...r];
    });
    return def;
  }

  // ---------------------------------------------------------------- processos fonológicos: grupos e distratores
  // Os distratores de um processo são os outros processos do seu grupo (a spec §4 divide-os em inserção e supressão, e alteração), só os
  // que têm exemplo no corpus (para nenhuma opção ser sempre errada) e nunca um processo da cadeia da palavra.
  const GRUPO_POS = ['prótese', 'epêntese', 'síncope', 'apócope'];
  const GRUPO_ALT = ['sonorização', 'palatalização', 'vocalização', 'assimilação', 'dissimilação', 'metátese', 'nasalização', 'desnasalização', 'crase'];
  const GRUPO_USO = ['prótese', 'epêntese', 'síncope', 'apócope', 'aférese', 'sinérese', 'monotongação'];
  // Distratores que a definição da própria página torna defensáveis para uma palavra, e por isso nunca saem como opção nem como
  // afirmação falsa (revisão da Task 6):
  //  - a assimilação («um som torna-se semelhante a outro som vizinho») serve à letra à sonorização intervocálica (lupu- > lobo), à
  //    nasalização (a vogal torna-se semelhante à consoante nasal vizinha) e à palatalização (filiu- > filho); o inverso vale igual;
  //  - a síncope («queda de um som no interior da palavra») serve à letra a ouro > oro e roupa > ropa, em que cai a semivogal;
  //  - muito (multu- > muito): a nasalização é defensável para quem ouve a vogal nasal de «muito»;
  //  - fé, pé e lã (fide- > fé, pede- > pé, lana- > lã): quem descreve fee > fé como queda do -e final ouve a apócope (o corpus analisa
  //    mese > mês como apócope).
  const EXCLUI_DO_PROCESSO = {
    'sonorização': ['assimilação'],
    'nasalização': ['assimilação'],
    'palatalização': ['assimilação'],
    'assimilação': ['sonorização', 'nasalização', 'palatalização'],
  };
  const EXCLUI_DA_PALAVRA = { 'uso-oro': ['síncope'], 'uso-ropa': ['síncope'], muito: ['nasalização'], fe: ['apócope'], pe: ['apócope'], la: ['apócope'] };
  const excluidos = (id, cadeia) => new Set(cadeia.flatMap((p) => EXCLUI_DO_PROCESSO[p] || []).concat(EXCLUI_DA_PALAVRA[id] || []));
  // Na escolha a assimilação nem sequer entra como opção (nem como resposta): com as exclusões acima, uma opção só podia coexistir com
  // as outras três em certos conjuntos, e isso deixava adivinhar a resposta pelo conjunto de opções. Fica em V/F (comAssim).
  // `ref`: os processos com que o distrator não pode ser confundido (só o certo numa etapa; toda a cadeia numa afirmação sobre a cadeia).
  const poolEvolucao = (c, id, chain, comAssim, ref) => (GRUPO_POS.includes(c) ? GRUPO_POS : GRUPO_ALT).filter((x) => x !== c && !chain.includes(x) && !excluidos(id, ref).has(x) && (comAssim || x !== 'assimilação'));
  const poolUso = (c, id) => GRUPO_USO.filter((x) => x !== c && !excluidos(id, [c]).has(x));
  const elegivelProc = (dados, x, grupo, ref) => !P().temProcesso(dados.id, x) && grupo.includes(x) && !excluidos(dados.id, ref(dados)).has(x);
  const dProc = (nome) => P().PROCESSOS.find((p) => p.nome === nome).definicao;
  const codProc = (c, d) => sem(c).replace(/ /g, '_') + '_como_' + sem(d).replace(/ /g, '_');
  const textoProc = (ctx, v) => 'O processo que ocorre é a ' + v + '.';
  const evolucao = () => P().fonologia.filter((e) => !e.uso);
  const forma = (e) => e.cadeia[0].de + ' > ' + e.cadeia[e.cadeia.length - 1].para;
  const COD_CADEIA = { conjunto: 'processo_fora_da_cadeia_dado_como_verdadeiro', processo: 'processo_fora_da_cadeia_dado_como_verdadeiro' };
  const COD_CADEIA_V = { conjunto: 'processo_verdadeiro_dado_como_falso', processo: 'processo_verdadeiro_dado_como_falso' };
  const ETAPA = 'Uma mesma palavra pode passar por **vários processos**, um a seguir ao outro.';

  // Explicação de um distrator de processo: a definição do processo escolhido e a do certo.
  const explicaProc = (c, d, onde) => cap(d) + ': ' + minus(dProc(d)) + ' Aqui, ' + onde + ', ocorre a ' + c + ': ' + minus(dProc(c));
  const aplicaProc = (c, onde) => ['Reconhecer o processo', 'Em ' + onde + ' ocorre a ' + c + ': ' + minus(dProc(c))];
  const criterioProc = (c, multi) => ['Definição de ' + c, dProc(c) + (multi ? ' ' + ETAPA : '')];
  const valoresProc = () => GRUPO_POS.concat(GRUPO_ALT, GRUPO_USO).filter((x, i, l) => l.indexOf(x) === i);

  // ================================================================ origem-portugues
  const FONTE_PAG = 'Página «Origem e evolução do português» (conteudos/port/gramatica.js)';
  // Períodos: só os quatro do português (o galego-português e a romanização ficam fora dos itens; as datas são a confirmar com o manual).
  const PER_IDS = ['port-antigo', 'port-medio', 'port-classico', 'port-moderno'];
  const periodos = () => PER_IDS.map((id) => P().origem.find((x) => x.id === id));
  const CANTIGAS = /cantigas/;
  // Marcos que as datas da própria página tornam defensáveis para dois períodos ficam fora dos itens (nenhum item os usa nem como certos
  // nem como falsos): Os Lusíadas (1572) cai no séc. XVI, em que o português médio (séc. XIV ao XVI) e o clássico (séc. XVI ao XVIII) se
  // sobrepõem. Cada marco que fica cai sem dúvida num só período pelas datas da página (séc. XV, séc. XVII, séc. XX…).
  const MARCO_AMBIGUO = /Lusíadas|\(15\d\d\)/;
  const slugPer = (nome) => sem(nome.replace('Português ', '')).toLowerCase();
  const codPer = (c, d) => 'portugues_' + slugPer(c) + '_como_' + slugPer(d);
  const datas = (p) => 'do ' + p.inicio + (p.fim === 'atualidade' ? ' à atualidade' : ' ao ' + p.fim);
  const CRITERIO_PER = ['Os períodos do português', 'As datas são aproximadas e variam de manual para manual (a confirmar com o manual), e os períodos sobrepõem-se em parte.'];

  registarClasse({
    subtema: 'origem-portugues', tipo: 'periodo', nome: 'Período do português a que pertence um marco',
    formatos: ['escolha', 'vf'], contextos: ['marco'],
    entradas() {
      const ps = periodos();
      const nomes = ps.map((p) => p.nome);
      return ps.flatMap((p) => p.marcos.filter((m) => !CANTIGAS.test(m) && !MARCO_AMBIGUO.test(m)).map((m) => ({
        certo: p.nome, elig: nomes.filter((x) => x !== p.nome), marco: m, per: p, materia: m, attrs: { posicao: nomes.indexOf(p.nome) },
        dados: { marco: m },
      })));
    },
    texto: (ctx, v) => v,
    valores: () => periodos().map((p) => p.nome),
    enunciado: (ctx, e) => 'Em que período do português se situa o marco ' + dest(e.marco) + '?',
    vfEnunciado: (ctx, e, a) => 'O marco ' + dest(e.marco) + ' pertence ao ' + minus(a) + '.',
    criterio: () => CRITERIO_PER,
    aplica: (ctx, e) => ['Situar o marco', 'O marco «' + e.marco + '» é do ' + minus(e.certo) + ' (' + datas(e.per) + ', datas a confirmar com o manual).'],
    explicaCerto: (ctx, e) => 'O marco «' + e.marco + '» é do ' + minus(e.certo) + ' (' + datas(e.per) + ', datas a confirmar com o manual).',
    explicaErro: (ctx, e, d) => 'O marco «' + e.marco + '» é do ' + minus(e.certo) + ' (' + datas(e.per) + '), e não do ' + minus(d) + ' (datas a confirmar com o manual).',
    codigo: (ctx, e, d) => codPer(e.certo, d),
    codigoVerdadeira: () => 'periodo_verdadeiro_dado_como_falso',
    recalcula: (ctx, dados) => periodos().find((p) => p.marcos.includes(dados.marco)).nome,
    elegivel: (ctx, dados, x) => periodos().some((p) => p.nome === x),
    passoVer: () => 'Procurar o marco no quadro dos períodos',
  });

  // ---------------------------------------------------------------- origem de uma palavra: árabe, germânico ou latim
  const LINGUAS = ['arabe', 'germanico', 'latim'];
  const TEXTO_LINGUA = { arabe: 'Palavra de origem árabe.', germanico: 'Palavra de origem germânica.', latim: 'Palavra de origem latina.' };
  const COD_LINGUA = { arabe: 'arabe', germanico: 'germanica', latim: 'latina' };
  const DE_LINGUA = { arabe: 'do árabe', germanico: 'de uma língua germânica', latim: 'do latim' };
  const FATO_LINGUA = {
    arabe: 'Os árabes chegaram à Península a partir do século VIII.',
    germanico: 'Os povos germânicos chegaram à Península no século V.',
    latim: 'A base do português continua a ser latina.',
  };
  const linguaDe = (dados) => {
    if (dados.tipo === 'fonologia') return P().fonologia.find((x) => x.id === dados.id && !x.uso) ? 'latim' : null;
    const o = P().origem.find((x) => x.id === dados.id && x.tipo === 'palavra');
    return o ? ({ 'árabe': 'arabe', 'germânico': 'germanico' })[o.lingua] || null : null;
  };
  registarClasse({
    subtema: 'origem-portugues', tipo: 'palavra', nome: 'Origem de uma palavra (árabe, germânico ou latim)',
    formatos: ['escolha', 'vf'], nOpcoes: 3,
    entradas() {
      const mk = (certo, palavra, etimo, dados) => ({ certo, elig: LINGUAS.filter((x) => x !== certo), palavra, etimo, materia: palavra + ' ' + etimo, attrs: {}, dados });
      const ori = P().origem.filter((x) => x.tipo === 'palavra' && ['árabe', 'germânico'].includes(x.lingua))
        .map((x) => mk(x.lingua === 'árabe' ? 'arabe' : 'germanico', x.palavra, x.etimo, { tipo: 'origem', id: x.id }));
      const lat = evolucao().filter((x) => x.id !== 'escola').map((x) => mk('latim', x.palavra, x.etimo, { tipo: 'fonologia', id: x.id }));
      return ori.concat(lat);
    },
    texto: (ctx, v) => TEXTO_LINGUA[v],
    valores: () => LINGUAS,
    enunciado: (ctx, e) => 'De que origem é a palavra ' + dest(e.palavra) + '?',
    vfEnunciado: (ctx, e, a) => 'A palavra ' + dest(e.palavra) + ' é de origem ' + ({ arabe: 'árabe', germanico: 'germânica', latim: 'latina' })[a] + '.',
    criterio: () => ['Os povos que deixaram palavras', 'Os povos germânicos chegaram à Península no século V, com a queda do Império Romano do Ocidente, e os árabes a partir do século VIII. Em nenhum dos dois casos a sua língua substituiu o latim vulgar: deixaram sobretudo palavras, e por isso a base do português continua a ser latina.'],
    aplica: (ctx, e) => ['Identificar a origem', 'A palavra «' + e.palavra + '» vem ' + DE_LINGUA[e.certo] + ' (' + e.etimo + ').'],
    explicaCerto: (ctx, e) => 'A palavra «' + e.palavra + '» vem ' + DE_LINGUA[e.certo] + ' (' + e.etimo + '). ' + FATO_LINGUA[e.certo],
    explicaErro: (ctx, e, d) => 'A palavra «' + e.palavra + '» vem ' + DE_LINGUA[e.certo] + ' (' + e.etimo + '), e não ' + DE_LINGUA[d] + '. ' + FATO_LINGUA[e.certo],
    codigo: (ctx, e, d) => 'palavra_' + COD_LINGUA[e.certo] + '_como_' + COD_LINGUA[d],
    codigoVerdadeira: () => 'origem_verdadeira_dada_como_falsa',
    recalcula: (ctx, dados) => linguaDe(dados),
    elegivel: (ctx, dados, x) => LINGUAS.includes(x),
    passoVer: () => 'Procurar a palavra no corpus de origens',
  });

  // ---------------------------------------------------------------- países de língua oficial portuguesa: capital e continente
  const CONTINENTES = ['África', 'América', 'Europa', 'Ásia'];
  const EM = { 'África': 'em África', 'América': 'na América', Europa: 'na Europa', 'Ásia': 'na Ásia' };
  const paises = () => P().origem.filter((x) => x.tipo === 'pais');
  // Na escolha da capital só entram os países cujo nome não se repete na capital (Brasil/Brasília, Guiné-Bissau/Bissau, São Tomé e
  // Príncipe/São Tomé davam a resposta pelo eco) e que não são Timor-Leste (Díli, de longe a capital mais curta, deixava adivinhar pelo
  // comprimento): as cinco capitais que sobram são as únicas opções, todas podem ser a certa. Em V/F entram os nove países.
  const SO_VF_CAPITAL = ['brasil', 'guine-bissau', 'sao-tome', 'timor-leste'];
  // O artigo guarda-se por país e as contrações saem dele (de + a = da, em + a = na…): «a Guiné-Bissau», «a Guiné Equatorial», «o Brasil».
  const ARTIGO = { brasil: 'o', 'guine-bissau': 'a', 'guine-equatorial': 'a' };
  const artigo = (p) => ARTIGO[p.id] || '';
  const com = (p) => (artigo(p) ? artigo(p) + ' ' : '');
  const Com = (p) => cap(com(p));
  const DE = (p) => ({ o: 'do ', a: 'da ', '': 'de ' })[artigo(p)];
  const COD_PAIS = { capital: 'capital_de_outro_pais', continente: 'pais_em_continente_errado' };
  registarClasse({
    subtema: 'origem-portugues', tipo: 'pais', nome: 'Capital e continente de um país de língua oficial portuguesa',
    formatos: ['escolha', 'vf'], contextos: ['capital', 'continente'],
    entradas(ctx) {
      const ps = paises();
      if (ctx === 'capital') {
        const caps = ps.map((p) => p.capital);
        const seguras = ps.filter((p) => !SO_VF_CAPITAL.includes(p.id)).map((p) => p.capital);
        return ps.map((p) => ({ certo: p.capital, elig: seguras.filter((c) => c !== p.capital), eligVf: caps.filter((c) => c !== p.capital), soVf: SO_VF_CAPITAL.includes(p.id), pais: p, materia: p.nome + ' ' + p.capital, attrs: { continente: p.continente }, dados: { id: p.id } }));
      }
      return ps.map((p) => ({ certo: p.continente, elig: CONTINENTES.filter((c) => c !== p.continente), pais: p, materia: p.nome, attrs: { crioulo: !!p.crioulo, cplp: p.cplp }, dados: { id: p.id } }));
    },
    texto: (ctx, v) => (ctx === 'capital' ? 'A capital é ' + v + '.' : 'O país fica ' + EM[v] + '.'),
    valores: (ctx) => (ctx === 'capital' ? paises().map((p) => p.capital) : CONTINENTES),
    enunciado: (ctx, e) => (ctx === 'capital' ? 'Qual é a capital ' + DE(e.pais) + dest(e.pais.nome) + '?' : 'Em que continente fica ' + com(e.pais) + dest(e.pais.nome) + '?'),
    vfEnunciado: (ctx, e, a) => (ctx === 'capital' ? 'A capital ' + DE(e.pais) + dest(e.pais.nome) + ' é ' + a + '.' : Com(e.pais) + dest(e.pais.nome) + ' fica ' + EM[a] + '.'),
    criterio: () => ['Os países de língua oficial portuguesa', 'O português é língua oficial de nove países, em quatro continentes.'],
    aplica: (ctx, e) => ['Procurar o país no quadro', ctx === 'capital' ? e.pais.nome + ': capital ' + e.pais.capital + ' (' + e.pais.continente + ').' : e.pais.nome + ': ' + e.pais.continente + ' (capital ' + e.pais.capital + ').'],
    explicaCerto: (ctx, e) => (ctx === 'capital' ? 'A capital ' + DE(e.pais) + e.pais.nome + ' é ' + e.pais.capital + '.' : Com(e.pais) + e.pais.nome + ' fica ' + EM[e.pais.continente] + '.'),
    explicaErro: (ctx, e, d) => {
      if (ctx === 'capital') { const o = paises().find((p) => p.capital === d); return d + ' é a capital ' + DE(o) + o.nome + '; a capital ' + DE(e.pais) + e.pais.nome + ' é ' + e.pais.capital + '.'; }
      return Com(e.pais) + e.pais.nome + ' fica ' + EM[e.pais.continente] + ', e não ' + EM[d] + '.';
    },
    codigo: (ctx) => COD_PAIS[ctx],
    codigoVerdadeira: () => 'dado_do_pais_verdadeiro_dado_como_falso',
    recalcula: (ctx, dados) => {
      const p = paises().find((x) => x.id === dados.id);
      return ctx === 'capital' ? p.capital : p.continente;
    },
    elegivel: (ctx, dados, x) => (ctx === 'capital' ? paises().some((p) => p.capital === x) : CONTINENTES.includes(x)),
    passoVer: (ctx) => (ctx === 'capital' ? 'Procurar a capital no quadro dos países' : 'Procurar o continente no quadro dos países'),
  });

  // ================================================================ processos-fonologicos
  // ---------------------------------------------------------------- processo numa etapa do étimo à palavra
  const entradaEtapa = (e, k, c, elig, extra) => Object.assign({
    certo: c, elig, e, k, multi: e.cadeia.length > 1, passo: e.cadeia[k],
    materia: e.etimo + ' ' + e.palavra + ' ' + e.cadeia.map((s) => s.de + ' ' + s.para).join(' '),
    // sem atributos: o enunciado é o mesmo para qualquer etapa e não diz quantas etapas a palavra tem
    attrs: {},
  }, extra);
  const passoTexto = (x) => '«**' + x.passo.de + ' > ' + x.passo.para + '**»';
  const ondeEtapa = (x) => 'na passagem ' + x.passo.de + ' > ' + x.passo.para;
  // O hífen à esquerda marca o étimo e, com ele, os processos que partem dele (0,431 na escolha). Por isso as opções da escolha e o falso de V/F
  // de uma etapa saem só de processos que também são a resposta certa de outra etapa com o mesmo tipo de lado esquerdo (com ou sem hífen).
  const formaEtapa = (st) => (st.de.endsWith('-') ? 'etimo' : 'intermedia');
  const certosPorForma = () => {
    const m = {};
    for (const e of evolucao()) for (const st of e.cadeia) (m[formaEtapa(st)] = m[formaEtapa(st)] || new Set()).add(st.processo);
    return m;
  };
  registarClasse({
    subtema: 'processos-fonologicos', tipo: 'evolucao', nome: 'Processo que ocorre na passagem do étimo à palavra',
    formatos: ['escolha', 'vf'],
    entradas() {
      const r = [];
      const mesmaForma = certosPorForma();
      for (const e of evolucao()) {
        const chain = e.cadeia.map((s) => s.processo);
        e.cadeia.forEach((s, k) => {
          const ok = mesmaForma[formaEtapa(s)];
          const elig = poolEvolucao(s.processo, e.id, chain, false, [s.processo]).filter((x) => ok.has(x));
          const eligVf = poolEvolucao(s.processo, e.id, chain, true, [s.processo]).filter((x) => ok.has(x));
          // Na escolha só entram etapas que partem do étimo (a forma com hífen); as etapas entre formas intermédias ficam só em V/F,
          // porque o hífen à esquerda da etapa deixava adivinhar a resposta (0,431).
          if (eligVf.length >= 3) r.push(entradaEtapa(e, k, s.processo, elig, { eligVf, soVf: s.processo === 'assimilação' || !s.de.endsWith('-'), dados: { id: e.id, passo: k } }));
        });
      }
      return r;
    },
    texto: textoProc,
    valores: valoresProc,
    // Um só modelo para qualquer etapa de qualquer palavra: o enunciado não diz (nem deixa adivinhar) quantas etapas há.
    enunciado: (ctx, x) => 'Na passagem de ' + passoTexto(x) + ', que processo fonológico ocorre?',
    vfEnunciado: (ctx, x, a) => 'Na passagem de ' + passoTexto(x) + ' ocorre a ' + a + '.',
    criterio: (ctx, x) => criterioProc(x.certo, x.multi),
    aplica: (ctx, x) => aplicaProc(x.certo, '«' + x.passo.de + ' > ' + x.passo.para + '»'),
    explicaCerto: (ctx, x) => cap(x.certo) + ': ' + minus(dProc(x.certo)),
    explicaErro: (ctx, x, d) => explicaProc(x.certo, d, ondeEtapa(x)),
    codigo: (ctx, x, d) => codProc(x.certo, d),
    codigoVerdadeira: () => 'processo_verdadeiro_dado_como_falso',
    recalcula: (ctx, dados) => P().processosDe(dados.id)[dados.passo],
    elegivel: (ctx, dados, x) => elegivelProc(dados, x, GRUPO_POS.concat(GRUPO_ALT), (d) => [P().processosDe(d.id)[d.passo]]),
    passoVer: () => 'Procurar o processo na cadeia do étimo à palavra',
  });

  // ---------------------------------------------------------------- ordem e conjunto de processos de uma cadeia
  // «conjunto»: dois processos «ocorrem a X e a Y» (um da cadeia, outro certo ou fora dela). «processo»: a palavra toda, «ocorre a X».
  // Nenhum afirma que a lista de processos é completa (a cadeia do corpus é parcial); o falso usa um processo fora da cadeia e das exclusões.
  // Só em V/F: com os processos de uma cadeia nunca há quatro opções todas falsas e todas possíveis. (O contexto «ordem», com dois
  // processos da mesma cadeia por ordem trocada, saiu: a ordem adivinhava-se pelo par de processos, 0,965.)
  registarClasse({
    subtema: 'processos-fonologicos', tipo: 'conjunto', nome: 'Processos de uma palavra: quais ocorrem',
    formatos: ['vf'], contextos: ['conjunto', 'processo'],
    entradas(ctx) {
      const r = [];
      if (ctx === 'processo') {
        for (const e of evolucao()) {
          const chain = e.cadeia.map((st) => st.processo);
          const base = { soVf: true, e, cadeia: chain, materia: e.etimo + ' ' + e.palavra + ' ' + chain.join(' '), attrs: {}, estrato: e.cadeia[0].de.endsWith('-') };
          chain.forEach((c, k) => {
            const elig = poolEvolucao(c, e.id, chain, true, chain);
            if (elig.length >= 3) r.push(Object.assign({ certo: c, elig, dados: { id: e.id, k } }, base));
          });
        }
        return r;
      }
      for (const e of evolucao().filter((x) => x.cadeia.length >= 2)) {
        const chain = e.cadeia.map((st) => st.processo);
        const n = chain.length;
        const base = { soVf: true, e, cadeia: chain, materia: e.etimo + ' ' + e.palavra + ' ' + chain.join(' '), attrs: {} };
        for (let k = 0; k < n; k++) {
          const elig = poolEvolucao(chain[k], e.id, chain, true, chain);
          if (elig.length >= 3) for (let m = 0; m < n; m++) if (m !== k) r.push(Object.assign({ certo: chain[k], elig, dado: chain[m], dados: { id: e.id, k, m } }, base));
        }
      }
      return r;
    },
    texto: textoProc,
    valores: valoresProc,
    vfEnunciado: (ctx, x, a) => (ctx === 'processo'
      ? 'Na passagem de «**' + forma(x.e) + '**» ocorre a ' + a + '.'
      : 'Na passagem de «**' + forma(x.e) + '**» ocorrem a ' + x.dado + ' e a ' + a + '.'),
    criterio: (ctx, x) => ['Vários processos, um a seguir ao outro', ETAPA],
    aplica: (ctx, x) => ['Seguir a cadeia do étimo à palavra', 'De ' + x.e.etimo + ' a ' + x.e.palavra + ' ocorrem, por esta ordem: ' + lista(x.cadeia) + '.'],
    explicaCerto: (ctx, x) => 'De ' + x.e.etimo + ' a ' + x.e.palavra + ' ocorrem, por esta ordem: ' + lista(x.cadeia) + '.',
    explicaErro: (ctx, x, d) => (ctx === 'conjunto'
      ? 'A ' + d + ' não ocorre na passagem de ' + x.e.etimo + ' a ' + x.e.palavra + '. Ocorrem, por esta ordem: ' + lista(x.cadeia) + '. ' + cap(d) + ': ' + minus(dProc(d))
      : 'A ' + d + ' não está entre os processos anotados na passagem de ' + x.e.etimo + ' a ' + x.e.palavra + '. Anotados: ' + lista(x.cadeia) + '. ' + cap(d) + ': ' + minus(dProc(d))),
    codigo: (ctx) => COD_CADEIA[ctx],
    codigoVerdadeira: (ctx) => COD_CADEIA_V[ctx],
    recalcula: (ctx, dados) => {
      const chain = P().processosDe(dados.id);
      return chain[dados.k];
    },
    elegivel: (ctx, dados, x) => elegivelProc(dados, x, GRUPO_POS.concat(GRUPO_ALT), (d) => P().processosDe(d.id)),
    passoVer: () => 'Procurar o processo na cadeia do étimo à palavra',
  });

  // ---------------------------------------------------------------- processo no uso (fala corrente)
  registarClasse({
    subtema: 'processos-fonologicos', tipo: 'uso', nome: 'Processo fonológico na fala corrente',
    formatos: ['escolha', 'vf'],
    entradas() {
      return P().fonologia.filter((e) => e.uso).map((e) => {
        const c = e.cadeia[0].processo;
        return { certo: c, elig: poolUso(c, e.id), e, materia: e.padrao + ' ' + e.fala, attrs: {}, dados: { id: e.id } };
      });
    },
    texto: textoProc,
    valores: valoresProc,
    enunciado: (ctx, x) => 'Que processo fonológico ocorre na mudança «**' + x.e.padrao + ' > ' + x.e.fala + '**», frequente na fala corrente?',
    vfEnunciado: (ctx, x, a) => 'Na mudança «**' + x.e.padrao + ' > ' + x.e.fala + '**», frequente na fala corrente, ocorre a ' + a + '.',
    criterio: (ctx, x) => criterioProc(x.certo, false),
    aplica: (ctx, x) => aplicaProc(x.certo, '«' + x.e.padrao + ' > ' + x.e.fala + '»'),
    explicaCerto: (ctx, x) => cap(x.certo) + ': ' + minus(dProc(x.certo)),
    explicaErro: (ctx, x, d) => explicaProc(x.certo, d, 'na mudança ' + x.e.padrao + ' > ' + x.e.fala),
    codigo: (ctx, x, d) => codProc(x.certo, d),
    codigoVerdadeira: () => 'processo_na_fala_verdadeiro_dado_como_falso',
    recalcula: (ctx, dados) => P().processosDe(dados.id)[0],
    elegivel: (ctx, dados, x) => elegivelProc(dados, x, GRUPO_USO, (d) => P().processosDe(d.id)),
    passoVer: () => 'Procurar o processo da mudança na fala',
  });

  // ================================================================ etimo-semantica
  const divergentes = () => P().pares.filter((x) => x.tipo === 'divergentes');
  const palavraVia = (par, via) => par.palavras.find((x) => x.via === via);
  const CRIT_DIV = 'São palavras que vêm do mesmo étimo e que ficaram com formas e sentidos diferentes.';
  const CRIT_CONV = 'São palavras que vêm de étimos diferentes e que ficaram com a mesma forma.';
  const CRIT_ETIMO = 'O étimo de uma palavra é a palavra de que ela vem (a sua origem).';
  const CRIT_MUDA = 'Ao longo do tempo, o sentido de uma palavra pode alargar-se (fica mais geral), restringir-se (fica mais específico) ou mudar (passa a ser outro, sem ficar mais geral nem mais específico).';
  const CRIT_VIA = 'Isto acontece porque o étimo chegou ao português por dois caminhos: a via popular, a das palavras usadas pelo povo na fala, que mudaram muito (processos fonológicos); e a via erudita, a das palavras trazidas mais tarde do latim pelas pessoas cultas, que ficaram mais próximas do étimo.';
  const CRIT_VALOR = 'Conhecer o étimo ajuda a perceber o valor semântico da palavra, isto é, o sentido que ela tem hoje e o que tinha antes.';
  const classeTexto = { divergentes: 'divergentes', convergentes: 'convergentes' };
  const nomesPar = (par) => (par.tipo === 'divergentes'
    ? par.palavras.map((x) => x.palavra).join(' e ')
    : lista(par.palavras.map((x) => x.palavra + ' (' + x.sentido + ')')));
  const etimosPar = (par) => lista(par.etimos);
  const semanticaAlvo = () => P().semantica.filter((x) => x.mudanca !== 'restrição');
  const MUDANCAS = ['alargamento', 'mudança'];
  // «mudança» é a mudança de sentido em sentido estrito (a palavra passa a ter outro sentido), que não é alargamento nem restrição:
  // dizer só «houve mudança de sentido» seria verdadeiro também para um alargamento.
  const FRASE_MUDA = { alargamento: 'O sentido alargou-se: ficou mais geral.', 'mudança': 'O sentido passou a ser outro, sem se alargar nem se restringir.' };

  // ---------------------------------------------------------------- divergentes ou convergentes, étimo, mudança de sentido (só V/F)
  registarClasse({
    subtema: 'etimo-semantica', tipo: 'classe', nome: 'Palavras divergentes ou convergentes e mudança de sentido',
    formatos: ['vf'], contextos: ['classe', 'mudanca'],
    entradas(ctx) {
      if (ctx === 'classe') {
        return P().pares.filter((x) => x.id !== 'vao').map((par) => ({
          certo: par.tipo, elig: ['divergentes', 'convergentes'].filter((x) => x !== par.tipo), par, materia: nomesPar(par) + ' ' + etimosPar(par),
          attrs: { nPalavras: par.palavras.length }, dados: { id: par.id },
        }));
      }
      return semanticaAlvo().map((s) => ({
        certo: s.mudanca, elig: MUDANCAS.filter((x) => x !== s.mudanca), s, materia: s.palavra + ' ' + s.etimo + ' ' + s.sentidoEtimo + ' ' + s.sentidoAtual,
        attrs: {}, dados: { id: s.id },
      }));
    },
    texto: (ctx, v) => v,
    valores: (ctx) => (ctx === 'classe' ? ['divergentes', 'convergentes'] : MUDANCAS),
    vfEnunciado: (ctx, x, a) => {
      if (ctx === 'classe') return 'As palavras ' + dest(nomesPar(x.par)) + ', ' + (x.par.etimos.length === 1 ? 'do étimo ' : 'dos étimos ') + etimosPar(x.par) + ', são ' + classeTexto[a] + '.';
      return 'O étimo ' + x.s.etimo + ' significava «' + x.s.sentidoEtimo + '» e hoje ' + dest(x.s.palavra) + ' designa «' + x.s.sentidoAtual + '». ' + FRASE_MUDA[a];
    },
    criterio: (ctx, x) => {
      if (ctx === 'classe') return ['Divergentes e convergentes', CRIT_DIV + ' ' + CRIT_CONV];
      return ['Como mudam os sentidos', CRIT_MUDA];
    },
    aplica: (ctx, x) => {
      if (ctx === 'classe') return ['Contar os étimos', x.certo === 'divergentes' ? 'As palavras vêm do mesmo étimo, ' + x.par.etimos[0] + ', e têm formas diferentes: são divergentes.' : 'As palavras vêm de étimos diferentes (' + etimosPar(x.par) + ') e têm a mesma forma: são convergentes.'];
      return ['Comparar os dois sentidos', 'De «' + x.s.sentidoEtimo + '» a «' + x.s.sentidoAtual + '»: ' + minus(FRASE_MUDA[x.certo])];
    },
    explicaCerto: (ctx, x) => {
      if (ctx === 'classe') return x.certo === 'divergentes' ? 'As palavras vêm do mesmo étimo, ' + x.par.etimos[0] + ', e têm formas diferentes: são divergentes.' : 'As palavras vêm de étimos diferentes (' + etimosPar(x.par) + ') e têm a mesma forma: são convergentes.';
      return FRASE_MUDA[x.certo];
    },
    explicaErro: (ctx, x, a) => {
      if (ctx === 'classe') return x.certo === 'divergentes' ? 'As palavras vêm do mesmo étimo, ' + x.par.etimos[0] + ', e têm formas diferentes: são divergentes, e não convergentes.' : 'As palavras vêm de étimos diferentes (' + etimosPar(x.par) + ') e têm a mesma forma: são convergentes, e não divergentes.';
      return x.certo === 'alargamento' ? 'O sentido ficou mais geral: alargou-se, e não passou a ser outro.' : 'O sentido passou a ser outro, sem ficar mais geral: não se alargou.';
    },
    codigo: (ctx, x, a) => {
      if (ctx === 'classe') return x.certo === 'divergentes' ? 'divergentes_como_convergentes' : 'convergentes_como_divergentes';
      return x.certo === 'alargamento' ? 'alargamento_como_mudanca' : 'mudanca_como_alargamento';
    },
    codigoVerdadeira: () => 'afirmacao_sobre_palavras_dada_como_falsa',
    recalcula: (ctx, dados) => {
      if (ctx === 'classe') return P().pares.find((x) => x.id === dados.id).tipo;
      return P().semantica.find((x) => x.id === dados.id).mudanca;
    },
    elegivel: () => true,
    passoVer: (ctx) => (ctx === 'classe' ? 'Comparar os étimos das palavras' : 'Procurar a mudança de sentido no quadro'),
  });

  // ---------------------------------------------------------------- via popular e via erudita do mesmo étimo
  const VIAS = ['popular', 'erudita'];
  const outraVia = (v) => (v === 'popular' ? 'erudita' : 'popular');
  const frasePar = (par) => 'O étimo ' + par.etimos[0] + ' deu «' + palavraVia(par, 'popular').palavra + '» (via popular) e «' + palavraVia(par, 'erudita').palavra + '» (via erudita).';
  // O erro típico é trocar a via de uma palavra pela da outra do mesmo par (cheio/pleno, direito/direto…), por isso a afirmação falsa
  // troca sempre as duas vias dentro do par; nunca se usam palavras de outros pares (que se adivinhavam pela semelhança das letras).
  registarClasse({
    subtema: 'etimo-semantica', tipo: 'via', nome: 'Via popular ou erudita de uma palavra do par',
    formatos: ['vf'], contextos: ['forma', 'par'],
    entradas(ctx) {
      const r = [];
      for (const par of divergentes()) {
        for (const w of par.palavras) {
          const o = par.palavras.find((x) => x !== w);
          const comum = { certo: w.via, elig: [outraVia(w.via)], par, w, o, materia: par.palavras.map((x) => x.palavra).join(' ') + ' ' + par.etimos[0], attrs: {} };
          r.push(ctx === 'forma' ? Object.assign({ dados: { id: par.id, palavra: w.palavra } }, comum) : Object.assign({ dados: { id: par.id, primeira: w.palavra } }, comum));
        }
      }
      return r;
    },
    texto: (ctx, v) => v,
    valores: () => VIAS,
    vfEnunciado: (ctx, x, a) => (ctx === 'forma'
      ? 'A palavra ' + dest(x.w.palavra) + ' é a forma ' + a + ' do étimo ' + x.par.etimos[0] + '.'
      : 'As palavras ' + dest(x.w.palavra + ' e ' + x.o.palavra) + ' vêm do mesmo étimo, ' + x.par.etimos[0] + ', e a primeira é a forma ' + a + '.'),
    criterio: () => ['Via popular e via erudita', CRIT_VIA],
    aplica: (ctx, x) => ['Procurar o par no quadro', frasePar(x.par)],
    explicaCerto: (ctx, x) => frasePar(x.par),
    explicaErro: (ctx, x, d) => 'As vias estão trocadas: «' + x.w.palavra + '» é a forma ' + x.certo + ', e não a ' + d + '. ' + frasePar(x.par),
    codigo: (ctx, x, d) => x.certo + '_como_' + d,
    codigoVerdadeira: () => 'via_verdadeira_dada_como_falsa',
    recalcula: (ctx, dados) => {
      const par = P().pares.find((x) => x.id === dados.id);
      return par.palavras.find((x) => x.palavra === (dados.palavra || dados.primeira)).via;
    },
    elegivel: () => true,
    passoVer: () => 'Procurar a palavra no quadro dos pares',
  });

  // ---------------------------------------------------------------- valor semântico pelo étimo: o sentido atual de uma palavra
  registarClasse({
    subtema: 'etimo-semantica', tipo: 'valor', nome: 'Sentido atual de uma palavra a partir do sentido do étimo',
    formatos: ['escolha', 'vf'],
    entradas() {
      // fora as palavras que se repetem no próprio enunciado (estar, rival, palavra): o destaque não se pode repetir, e um sentido
      // que nunca fosse o certo seria uma opção sempre errada
      const alvo = semanticaAlvo().filter((s) => !sem(s.etimo + ' ' + s.sentidoEtimo + ' ' + s.sentidoAtual).toLowerCase().includes(sem(s.palavra).toLowerCase()));
      const sens = alvo.map((s) => s.sentidoAtual);
      return alvo.map((s) => ({
        certo: s.sentidoAtual, elig: sens.filter((x) => x !== s.sentidoAtual), s, materia: s.palavra + ' ' + s.etimo + ' ' + s.sentidoEtimo + ' ' + s.sentidoAtual,
        attrs: { mudanca: s.mudanca }, dados: { id: s.id },
      }));
    },
    texto: (ctx, v) => 'Hoje, a palavra designa ' + v + '.',
    valores: () => semanticaAlvo().map((s) => s.sentidoAtual),
    enunciado: (ctx, x) => 'O étimo ' + x.s.etimo + ' significava «' + x.s.sentidoEtimo + '». Que sentido tem hoje a palavra ' + dest(x.s.palavra) + '?',
    vfEnunciado: (ctx, x, a) => 'O étimo ' + x.s.etimo + ' significava «' + x.s.sentidoEtimo + '». Hoje, a palavra ' + dest(x.s.palavra) + ' designa «' + a + '».',
    criterio: () => ['O valor semântico', CRIT_VALOR],
    aplica: (ctx, x) => ['Comparar o étimo com a palavra', 'O étimo ' + x.s.etimo + ' significava «' + x.s.sentidoEtimo + '» e hoje «' + x.s.palavra + '» designa «' + x.s.sentidoAtual + '».'],
    explicaCerto: (ctx, x) => 'Hoje, «' + x.s.palavra + '» designa «' + x.s.sentidoAtual + '».',
    explicaErro: (ctx, x, d) => '«' + d + '» é o sentido atual de «' + semanticaAlvo().find((s) => s.sentidoAtual === d).palavra + '»; hoje, «' + x.s.palavra + '» designa «' + x.certo + '».',
    codigo: () => 'sentido_de_outra_palavra',
    codigoVerdadeira: () => 'sentido_verdadeiro_dado_como_falso',
    recalcula: (ctx, dados) => P().semantica.find((x) => x.id === dados.id).sentidoAtual,
    elegivel: (ctx, dados, x) => P().semantica.some((s) => s.sentidoAtual === x && s.mudanca !== 'restrição'),
    passoVer: () => 'Procurar a palavra no quadro de evolução do sentido',
  });

  // Códigos de erro emitidos por este ficheiro e que saem de tabelas (pares de processos, de períodos e de origens), escritos por
  // extenso: o painel e os testes leem-nos de forma estática. O texto de cada um está em EXCECOES (js/painel.js). Os códigos que já
  // estão escritos nas páginas (conteudos/port/gramatica.js) ou noutro sítio deste ficheiro não se repetem aqui.
  const CODIGOS_ESCRITOS = [
    { codigo: 'aferese_como_epentese' },
    { codigo: 'aferese_como_monotongacao' },
    { codigo: 'aferese_como_sinerese' },
    { codigo: 'afirmacao_sobre_palavras_dada_como_falsa' },
    { codigo: 'apocope_como_aferese' },
    { codigo: 'apocope_como_epentese' },
    { codigo: 'apocope_como_monotongacao' },
    { codigo: 'apocope_como_protese' },
    { codigo: 'apocope_como_sinerese' },
    { codigo: 'assimilacao_como_crase' },
    { codigo: 'assimilacao_como_desnasalizacao' },
    { codigo: 'assimilacao_como_dissimilacao' },
    { codigo: 'assimilacao_como_metatese' },
    { codigo: 'assimilacao_como_vocalizacao' },
    { codigo: 'capital_de_outro_pais' },
    { codigo: 'crase_como_assimilacao' },
    { codigo: 'crase_como_desnasalizacao' },
    { codigo: 'crase_como_nasalizacao' },
    { codigo: 'crase_como_palatalizacao' },
    { codigo: 'crase_como_sonorizacao' },
    { codigo: 'crase_como_vocalizacao' },
    { codigo: 'dado_do_pais_verdadeiro_dado_como_falso' },
    { codigo: 'desnasalizacao_como_assimilacao' },
    { codigo: 'desnasalizacao_como_crase' },
    { codigo: 'desnasalizacao_como_palatalizacao' },
    { codigo: 'desnasalizacao_como_sonorizacao' },
    { codigo: 'desnasalizacao_como_vocalizacao' },
    { codigo: 'dissimilacao_como_metatese' },
    { codigo: 'dissimilacao_como_nasalizacao' },
    { codigo: 'dissimilacao_como_palatalizacao' },
    { codigo: 'epentese_como_aferese' },
    { codigo: 'epentese_como_apocope' },
    { codigo: 'epentese_como_monotongacao' },
    { codigo: 'epentese_como_protese' },
    { codigo: 'epentese_como_sincope' },
    { codigo: 'epentese_como_sinerese' },
    { codigo: 'erudita_como_popular' },
    { codigo: 'metatese_como_dissimilacao' },
    { codigo: 'metatese_como_nasalizacao' },
    { codigo: 'metatese_como_palatalizacao' },
    { codigo: 'metatese_como_sonorizacao' },
    { codigo: 'metatese_como_vocalizacao' },
    { codigo: 'monotongacao_como_aferese' },
    { codigo: 'monotongacao_como_apocope' },
    { codigo: 'monotongacao_como_epentese' },
    { codigo: 'monotongacao_como_protese' },
    { codigo: 'monotongacao_como_sinerese' },
    { codigo: 'nasalizacao_como_crase' },
    { codigo: 'nasalizacao_como_dissimilacao' },
    { codigo: 'nasalizacao_como_metatese' },
    { codigo: 'nasalizacao_como_palatalizacao' },
    { codigo: 'nasalizacao_como_sonorizacao' },
    { codigo: 'nasalizacao_como_vocalizacao' },
    { codigo: 'origem_verdadeira_dada_como_falsa' },
    { codigo: 'pais_em_continente_errado' },
    { codigo: 'palatalizacao_como_crase' },
    { codigo: 'palatalizacao_como_desnasalizacao' },
    { codigo: 'palatalizacao_como_dissimilacao' },
    { codigo: 'palatalizacao_como_metatese' },
    { codigo: 'palatalizacao_como_nasalizacao' },
    { codigo: 'palavra_arabe_como_germanica' },
    { codigo: 'palavra_arabe_como_latina' },
    { codigo: 'palavra_germanica_como_latina' },
    { codigo: 'palavra_latina_como_germanica' },
    { codigo: 'periodo_verdadeiro_dado_como_falso' },
    { codigo: 'popular_como_erudita' },
    { codigo: 'portugues_antigo_como_classico' },
    { codigo: 'portugues_antigo_como_medio' },
    { codigo: 'portugues_antigo_como_moderno' },
    { codigo: 'portugues_classico_como_antigo' },
    { codigo: 'portugues_classico_como_medio' },
    { codigo: 'portugues_classico_como_moderno' },
    { codigo: 'portugues_moderno_como_antigo' },
    { codigo: 'portugues_moderno_como_classico' },
    { codigo: 'portugues_moderno_como_medio' },
    { codigo: 'processo_fora_da_cadeia_dado_como_verdadeiro' },
    { codigo: 'processo_na_fala_verdadeiro_dado_como_falso' },
    { codigo: 'processo_verdadeiro_dado_como_falso' },
    { codigo: 'protese_como_aferese' },
    { codigo: 'protese_como_apocope' },
    { codigo: 'protese_como_epentese' },
    { codigo: 'protese_como_monotongacao' },
    { codigo: 'protese_como_sincope' },
    { codigo: 'protese_como_sinerese' },
    { codigo: 'sentido_verdadeiro_dado_como_falso' },
    { codigo: 'sincope_como_aferese' },
    { codigo: 'sincope_como_apocope' },
    { codigo: 'sincope_como_epentese' },
    { codigo: 'sincope_como_monotongacao' },
    { codigo: 'sincope_como_protese' },
    { codigo: 'sincope_como_sinerese' },
    { codigo: 'sinerese_como_aferese' },
    { codigo: 'sinerese_como_apocope' },
    { codigo: 'sinerese_como_epentese' },
    { codigo: 'sinerese_como_monotongacao' },
    { codigo: 'sinerese_como_protese' },
    { codigo: 'sinerese_como_sincope' },
    { codigo: 'sonorizacao_como_crase' },
    { codigo: 'sonorizacao_como_desnasalizacao' },
    { codigo: 'sonorizacao_como_dissimilacao' },
    { codigo: 'sonorizacao_como_metatese' },
    { codigo: 'sonorizacao_como_nasalizacao' },
    { codigo: 'sonorizacao_como_palatalizacao' },
    { codigo: 'sonorizacao_como_vocalizacao' },
    { codigo: 'via_verdadeira_dada_como_falsa' },
    { codigo: 'vocalizacao_como_crase' },
    { codigo: 'vocalizacao_como_desnasalizacao' },
    { codigo: 'vocalizacao_como_dissimilacao' },
    { codigo: 'vocalizacao_como_metatese' },
    { codigo: 'vocalizacao_como_nasalizacao' },
  ];
  void CODIGOS_ESCRITOS;
})();
