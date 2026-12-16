globalThis.Manual = globalThis.Manual || {};

// Geradores de Português — tema «Gramática», subtemas das frases: funcoes-sintaticas, oracoes e coesao-anafora
// (conteudos/port/gramatica.js). Ids <subtema>-<tipo>.
//
// Todos de corpus (spec §7): o item sorteia uma frase, uma oração ou um texto de Manual.portugues (frases, complexas, anaforas) e as
// opções são sorteadas. O motor é o de gramatica-palavras.js: cada entrada tem o valor certo, os distratores permitidos e a anotação
// (`dados`) de que a verificação independente volta a deduzir a resposta pelas funções de Manual.portugues (funcaoDe, classeDe,
// contarOracoes) ou pela anotação, sem ler o campo `certo` da entrada.
//
// Regra 18: em cada contexto as opções são sempre as de um alfabeto fixo de 4 (ou 5) valores, comum a todas as entradas do contexto
// (cada contexto é um grupo de confusões reais), com a mesma gloss de poucas palavras; o valor certo sorteia-se primeiro (uniforme).
// Um sinal que não leva conteúdo linguístico (formatação, comprimento) fica fora do enunciado, não é isentado.
//
// Cautelas (revisão linguística):
//  - nunca são alvo os constituintes `ambiguo` (viajar para Paris, viver em Évora); o destaque, a negrito, ocorre uma só vez na frase
//    (as frases onde se repetiria saem); um sujeito nulo só aparece como opção de resposta, nunca destacado;
//  - a primeira oração de uma coordenação («coordenada») nunca é resposta nem opção: só se pergunta pela oração que traz o conector;
//  - nenhuma frase com locução verbal que inclua um infinitivo (vou vestir, vai chover, está a chover, podes ficar, vai ganhar) entra
//    nos itens de orações: não aparece nenhuma oração não finita;
//  - o número de orações usa só orações das `complexas` (um texto de três frases: frases complexas inteiras, 2 orações, e primeiras
//    orações que são frases simples, 1 oração), porque todas as complexas têm 2 orações e a resposta seria sempre a mesma;
//  - «explicativa» (coordenada) e «causal» (subordinada): o código segue o sentido do erro (explicativa_como_causal: era explicativa e
//    escolheu causal), e os conectores decidem como na página («que», «pois» / «porque», «como»…); a coordenada conclusiva «logo
//    jantámos» (c03: «logo» como advérbio de tempo) sai, para «logo» não parecer conector conclusivo;
//  - consecutivas: o conector é «tão … que» (ou «tanto … que»), como na página.
(function () {
  const G = Manual.geradores;
  const A = G.ajudas;
  const P = () => Manual.portugues;
  const inteiro = (rng, a, b) => Manual.aleatorio.inteiro(rng, a, b);
  const escolher = (rng, l) => l[inteiro(rng, 0, l.length - 1)];
  const baralhar = (rng, l) => Manual.aleatorio.baralhar(rng, l);
  const tentar = (construir) => A.tentar(construir, 'gramatica-frases');
  const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  const minus = (t) => t.charAt(0).toLowerCase() + t.slice(1);
  const semPonto = (t) => t.replace(/\.$/, '');
  const sem = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '');
  const txt = (s) => '\\text{' + String(s).replace(/%/g, '\\%').replace(/[«»]/g, '') + '}';
  const semPont = (t) => t.replace(/[,.;:!?]+$/, '');
  const lista = (xs) => (xs.length <= 1 ? xs.join('') : xs.slice(0, -1).join(', ') + ' e ' + xs[xs.length - 1]);
  const escapa = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const contaPalavra = (texto, alvo) => (texto.match(new RegExp('(?<![\\p{L}\\p{N}])' + escapa(alvo) + '(?![\\p{L}\\p{N}])', 'giu')) || []).length;
  // Destaque embebido na frase citada: «Em «O Pedro ofereceu **um livro** à Rita.»…»
  function marca(texto, alvo) {
    if (contaPalavra(texto, alvo) !== 1) return null;
    const i = texto.indexOf(alvo);
    return i < 0 ? null : texto.slice(0, i) + '**' + alvo + '**' + texto.slice(i + alvo.length);
  }

  // Atributos de forma do alvo na frase: posição (início, meio, fim) e vírgula junto dele. Servem para estratificar a amostragem e para o
  // teste dos adivinhos (regra 18); não são critério linguístico.
  function atrs(texto, alvo) {
    const i = texto.indexOf(alvo);
    const fim = i + alvo.length;
    return {
      posicao: i === 0 ? 'ini' : /^[.?!]?$/.test(texto.slice(fim)) ? 'fim' : 'meio',
      virgula: texto.slice(Math.max(0, i - 2), i) === ', ' || texto[fim] === ',' ? 'v' : 'n',
    };
  }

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
  // Um só destaque «**…**» dentro da frase citada e o seu texto ocorre uma só vez nessa frase. Sem destaque (sujeito nulo, número de
  // orações): nenhum «**».
  function destaqueUnico(enunciado, semDestaque) {
    if (enunciado.includes('$')) return false;
    const m = [...enunciado.matchAll(/\*\*([^*]+)\*\*/g)];
    if (semDestaque) return m.length === 0;
    if (m.length !== 1) return false;
    const q = enunciado.match(/«([^»]*\*\*[^»]*)»/);
    return !!q && contaPalavra(q[1].replace(/\*\*/g, ''), m[0][1]) === 1;
  }

  // ---------------------------------------------------------------- motor (o mesmo de gramatica-palavras.js)
  function registarClasse(o) {
    const n = o.nOpcoes || 4;
    const cache = {};
    const comVf = o.formatos.includes('vf');
    const comEscolha = o.formatos.includes('escolha');
    const prepara = (ctx) => {
      const E = o.entradas(ctx);
      for (const e of E) {
        e.vfInv = new Set(comVf ? o.valores(ctx).filter((a) => !destaqueUnico(o.vfEnunciado(ctx, e, a), o.semDestaque)) : []);
        e.escInv = !comEscolha || !destaqueUnico(o.enunciado(ctx, e), o.semDestaque);
        e.estrato = o.estrato ? o.estrato(ctx, e) : (Object.values(e.attrs || {}).join('|') || 'x');
      }
      // Estratos (regra 18): cada entrada tem atributos de forma (posição do alvo, vírgulas, nº de palavras) que não são critério
      // linguístico. Sorteia-se primeiro um estrato, igual para todas as respostas, e só entram os estratos em que todas as respostas
      // existem: assim nenhum atributo aponta a resposta. As entradas dos estratos que ficam de fora não se usam.
      const dv = (e) => (e.eligVf || e.elig).filter((a) => !e.vfInv.has(a));
      const vd = (e) => !e.soEscolha && !e.vfInv.has(e.certo);
      const eo = (e) => !e.soVf && !e.escInv && e.elig.length >= n - 1;
      const estratos = [...new Set(E.map((e) => e.estrato))].sort();
      const valsEsc = [...new Set(E.filter(eo).map((e) => e.certo))];
      const afV = (() => {
        const Q = E.filter((e) => !e.soEscolha);
        const verd = new Set(Q.filter(vd).map((e) => e.certo));
        const falsas = new Set(Q.flatMap((e) => dv(e)));
        return [...verd].filter((a) => falsas.has(a));
      })();
      // cada resposta tem de ter pelo menos MIN_CELULA entradas no estrato (senão uma só frase dominaria os itens)
      const MIN_CELULA = 3;
      const n_ = (fn) => E.filter(fn).length;
      const sEsc = comEscolha ? estratos.filter((st) => valsEsc.every((v) => n_((e) => eo(e) && e.estrato === st && e.certo === v) >= MIN_CELULA)) : [];
      const sVf = comVf ? estratos.filter((st) => afV.every((a) => n_((e) => e.estrato === st && vd(e) && e.certo === a) >= MIN_CELULA
        && n_((e) => e.estrato === st && !e.soEscolha && e.certo !== a && dv(e).includes(a)) >= MIN_CELULA)) : [];
      for (const e of E) {
        e.foraEsc = !(eo(e) && sEsc.includes(e.estrato));
        e.foraVf = !(sVf.includes(e.estrato) && !e.soEscolha && ((vd(e) && afV.includes(e.certo)) || dv(e).some((a) => afV.includes(a))));
      }
      E.sEsc = sEsc.length ? sEsc : estratos;
      E.sVf = sVf.length ? sVf : estratos;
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
        const estrato = escolher(rng, formato === 'vf' ? E.sVf : E.sEsc);
        return tentar(() => {
          const base = (e) => ({
            resolucao: [{ passo: o.criterio(ctx, e)[0], porque: o.criterio(ctx, e)[1] }, { passo: o.aplica(ctx, e)[0], porque: o.aplica(ctx, e)[1] }],
            dados: Object.assign({ contexto: ctx }, e.dados),
          });
          if (formato === 'vf') {
            const A_ = afirmaveis(ctx);
            const a = A_[semente % A_.length];
            const verdadeira = Math.floor(semente / A_.length) % 2 === 0;
            const cand = E.filter((e) => e.estrato === estrato && !e.soEscolha && (verdadeira ? verdVf(e) && e.certo === a : e.certo !== a && distVf(e).includes(a)));
            if (!cand.length) return null;
            const e = escolher(rng, cand);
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
          const vals = [...new Set(E.filter((x) => escOk(x) && x.estrato === estrato).map((e) => e.certo))].sort();
          const v = vals[semente % vals.length];
          const e = escolher(rng, E.filter((x) => escOk(x) && x.estrato === estrato && x.certo === v));
          const enunciado = o.enunciado(ctx, e);
          const ds = baralhar(rng, e.elig).slice(0, n - 1);
          const textos = [v].concat(ds).map((x) => o.texto(ctx, x));
          if (!opcoesBoas(textos, enunciado)) return null;
          const erros = ds.map((d) => ({
            codigo: o.codigo(ctx, e, d), texto: o.texto(ctx, d),
            explicacao: 'Escolheste «' + semPonto(o.texto(ctx, d)).split(' (')[0] + '». ' + o.explicaErro(ctx, e, d),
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

  // ---------------------------------------------------------------- nomes e códigos
  // Código de erro: <certo>_como_<escolhido> (o que era, tomado por quê). Os que já estão nos mini-quizes da página mantêm o seu nome.
  const SLUG = {
    'modificador do nome restritivo': 'modificador_restritivo', 'modificador do nome apositivo': 'modificador_apositivo',
    'coordenada copulativa': 'copulativa', 'coordenada adversativa': 'adversativa', 'coordenada disjuntiva': 'disjuntiva',
    'coordenada conclusiva': 'conclusiva', 'coordenada explicativa': 'explicativa',
    'subordinada substantiva completiva': 'completiva', 'subordinada substantiva relativa': 'relativa_substantiva',
    'subordinada adjetiva relativa restritiva': 'restritiva', 'subordinada adjetiva relativa explicativa': 'explicativa_adjetiva',
  };
  const ALIAS = {
    'modificador do nome apositivo>modificador do nome restritivo': 'modificador_apositivo_como_restritivo',
    'modificador do nome apositivo>complemento do nome': 'modificador_apositivo_como_complemento_do_nome',
    'complemento do adjetivo>complemento do nome': 'complemento_do_adjetivo_como_complemento_do_nome',
    'subordinada adjetiva relativa restritiva>subordinada substantiva relativa': 'restritiva_como_substantiva_relativa',
    'subordinada adjetiva relativa restritiva>subordinada adjetiva relativa explicativa': 'restritiva_como_explicativa',
    'subordinada adjetiva relativa restritiva>subordinada substantiva completiva': 'adjetiva_relativa_como_completiva',
    'subordinada substantiva completiva>subordinada adjetiva relativa restritiva': 'completiva_como_relativa_restritiva',
    'elipse>pronominal': 'elipse_como_anafora_pronominal',
  };
  const slug = (v) => SLUG[v] || (/^subordinada adverbial /.test(v) ? v.replace('subordinada adverbial ', '') : sem(v).replace(/ /g, '_'));
  const codPar = (c, d) => ALIAS[c + '>' + d] || slug(c) + '_como_' + slug(d);

  // Definições copiadas da página (conteudos/port/gramatica.js), uma por valor (o 1.º passo da resolução).
  const FUN = (nome) => P().FUNCOES.find((f) => f.nome === nome);
  const dFun = (nome) => FUN(nome).definicao;

  // ================================================================ funcoes-sintaticas
  // Contextos em que a vírgula é o critério ensinado (apositivo, adjetiva explicativa): o estrato só usa a posição do alvo.
  const ESTRATO_SEM_VIRGULA = ['grupo', 'mr-ma', 'subordinadas'];
  const estratoDe = (ctx, e) => (ESTRATO_SEM_VIRGULA.includes(ctx) ? e.attrs.posicao : Object.values(e.attrs || {}).join('|') || 'x');
  const F = {
    suj: 'sujeito', voc: 'vocativo', mf: 'modificador de frase', cd: 'complemento direto', ci: 'complemento indireto', obl: 'complemento oblíquo',
    ag: 'complemento agente da passiva', ps: 'predicativo do sujeito', pcd: 'predicativo do complemento direto', mgv: 'modificador do grupo verbal',
    cn: 'complemento do nome', ca: 'complemento do adjetivo', mr: 'modificador do nome restritivo', ma: 'modificador do nome apositivo',
  };
  const GLOSA_F = {
    'sujeito': 'concorda com o verbo em pessoa e número',
    'vocativo': 'nomeia quem ouve, entre vírgulas',
    'modificador de frase': 'comenta a frase toda',
    'complemento direto': 'substitui-se por «o», «a», «os» ou «as»',
    'complemento indireto': 'substitui-se por «lhe»',
    'complemento oblíquo': 'o verbo exige a preposição',
    'complemento agente da passiva': 'passa a sujeito na ativa',
    'predicativo do sujeito': 'concorda com o sujeito da frase',
    'predicativo do complemento direto': 'concorda com o complemento direto',
    'modificador do grupo verbal': 'diz quando, onde ou como',
    'complemento do nome': 'selecionado pelo nome',
    'complemento do adjetivo': 'o adjetivo pede-o',
    'modificador do nome restritivo': 'sem vírgulas',
    'modificador do nome apositivo': 'isolado por vírgula',
  };
  // Cada contexto é um grupo de 4 confusões reais. Os distratores são sempre os outros 3 do grupo, por isso nenhuma opção só aparece
  // com certas outras (o conjunto de opções não aponta a resposta).
  const CTX_F = {
    complemento: [F.cd, F.ci, F.obl, F.mgv],
    predicativo: [F.ps, F.pcd, F.cd, F.mgv],
    frase: [F.suj, F.voc, F.mf, F.mgv],
    passiva: [F.ag, F.suj, F.obl, F.cd],
    // As vírgulas são o critério que a página ensina para o apositivo («entre vírgulas»): neste contexto o estrato só usa a posição (ver
    // ESTRATO_SEM_VIRGULA) e o teste isenta o adivinho por vírgula, com a razão escrita (DEFATR).
    grupo: [F.cn, F.ca, F.mr, F.ma],
  };
  // Alvos que ficam fora, cada um com a razão: «muito» (O Pedro tem estudado muito) responde a «Quanto?», e a página só dá «Quando?»,
  // «Onde?» e «Como?» como critério do modificador do grupo verbal; fica por isso entre o modificador do grupo verbal e o de frase.
  const ALVO_FORA = ['muito'];
  const passiva = (fr) => !!fr.passiva || fr.constituintes.some((k) => k.funcao === F.ag);
  const alvosDe = (ctx) => {
    const r = [];
    const alf = CTX_F[ctx];
    for (const fr of P().frases) {
      const todos = ctx === 'grupo' ? fr.constituintes.flatMap((k) => k.internos || []) : fr.constituintes;
      for (const k of todos) {
        if (k.ambiguo || !alf.includes(k.funcao)) continue;
        const alvo = semPont(k.t);
        if (ALVO_FORA.includes(alvo)) continue;
        if (ctx === 'passiva' && (k.funcao === F.suj ? !passiva(fr) : k.funcao !== F.ag && passiva(fr))) continue;
        const m = marca(fr.texto, alvo);
        if (m) r.push({ fr, k, alvo, m });
      }
    }
    return r;
  };
  const eFun = (ctx) => alvosDe(ctx).map(({ fr, k, alvo, m }) => ({
    certo: k.funcao, elig: CTX_F[ctx].filter((x) => x !== k.funcao), fr, k, alvo, marcada: m, materia: fr.texto, attrs: atrs(fr.texto, alvo), dados: { id: fr.id, alvo },
  }));
  const textoF = (ctx, v) => cap(v) + ' (' + GLOSA_F[v] + ')';
  const explicaErroF = (ctx, e, d) => cap(d) + ': ' + minus(dFun(d)) + ' Aqui, «' + e.alvo + '» é ' + e.certo + '. ' + e.k.teste;
  const aplicaF = (ctx, e) => ['Aplicar o teste', 'Em «' + e.alvo + '»: ' + e.k.teste];

  registarClasse({
    subtema: 'funcoes-sintaticas', tipo: 'funcao', nome: 'Função sintática do constituinte destacado',
    formatos: ['escolha', 'vf'], contextos: Object.keys(CTX_F), estrato: estratoDe,
    entradas: eFun,
    texto: textoF,
    valores: (ctx) => CTX_F[ctx],
    enunciado: (ctx, e) => 'Em «' + e.marcada + '», qual é a função sintática da expressão destacada?',
    vfEnunciado: (ctx, e, a) => 'Em «' + e.marcada + '», a expressão destacada é ' + a + '.',
    criterio: (ctx, e) => ['Definição de ' + e.certo, dFun(e.certo)],
    aplica: aplicaF,
    explicaCerto: (ctx, e) => 'Em «' + e.alvo + '» a função é ' + e.certo + '. ' + e.k.teste,
    explicaErro: explicaErroF,
    codigo: (ctx, e, d) => codPar(e.certo, d),
    codigoVerdadeira: () => 'funcao_verdadeira_dada_como_falsa',
    recalcula: (ctx, dados) => P().funcaoDe(dados.id, dados.alvo),
    elegivel: (ctx, dados, x) => CTX_F[ctx].includes(x),
    passoVer: () => 'Procurar o constituinte na análise da frase',
  });

  // ---------------------------------------------------------------- tipo de sujeito (o sujeito nulo só é opção, nunca destacado)
  const TIPOS_SUJ = ['simples', 'composto', 'nulo subentendido', 'nulo indeterminado', 'nulo expletivo'];
  const GLOSA_S = {
    simples: 'um grupo nominal, com que o verbo concorda', composto: 'dois grupos nominais ligados entre si', 'nulo subentendido': 'a terminação do verbo mostra-o',
    'nulo indeterminado': 'não se sabe quem pratica a ação', 'nulo expletivo': 'verbo de fenómeno natural, sem sujeito',
  };
  // Critério: a linha da página «Tipo de sujeito» (como reconheces).
  const CRIT_S = {
    simples: 'um só grupo nominal, com que o verbo concorda',
    composto: 'dois ou mais grupos nominais ligados, com que o verbo concorda (verbo no plural)',
    'nulo subentendido': 'não está escrito, mas a terminação do verbo mostra qual é («nós»)',
    'nulo indeterminado': 'verbo na 3.ª pessoa do plural, sem ninguém que se identifique como sujeito',
    'nulo expletivo': 'verbo de fenómeno da natureza, que não tem sujeito',
  };
  const SUJ_NULO = { subentendido: 'nulo subentendido', indeterminado: 'nulo indeterminado', expletivo: 'nulo expletivo' };
  const tipoSujeito = (fr) => {
    if (fr.sujeitoNulo) return SUJ_NULO[fr.sujeitoNulo];
    const s = fr.constituintes.find((k) => k.funcao === F.suj);
    if (!s) return null;
    return /^(o|a|os|as) [^,]+ e (o|a|os|as) /i.test(semPont(s.t)) ? 'composto' : 'simples';
  };
  registarClasse({
    subtema: 'funcoes-sintaticas', tipo: 'sujeito', nome: 'Tipo de sujeito de uma frase', semDestaque: true,
    formatos: ['escolha', 'vf'], nOpcoes: 5,
    entradas() {
      return P().frases.filter((fr) => tipoSujeito(fr)).map((fr) => {
        const certo = tipoSujeito(fr);
        return { certo, elig: TIPOS_SUJ.filter((x) => x !== certo), fr, materia: fr.texto, attrs: {}, dados: { id: fr.id } };
      });
    },
    texto: (ctx, v) => 'Sujeito ' + v + ' (' + GLOSA_S[v] + ')',
    valores: () => TIPOS_SUJ,
    enunciado: (ctx, e) => 'Que tipo de sujeito tem a frase «' + e.fr.texto + '»?',
    vfEnunciado: (ctx, e, a) => 'A frase «' + e.fr.texto + '» tem sujeito ' + a + '.',
    criterio: (ctx, e) => ['Tipos de sujeito', CRIT_S[e.certo]],
    aplica: (ctx, e) => ['Reconhecer o sujeito', 'Na frase «' + e.fr.texto + '» o sujeito é ' + e.certo + ': ' + GLOSA_S[e.certo] + '.'],
    explicaCerto: (ctx, e) => 'A frase «' + e.fr.texto + '» tem sujeito ' + e.certo + ' (' + GLOSA_S[e.certo] + ').',
    explicaErro: (ctx, e, d) => 'Sujeito ' + d + ': ' + CRIT_S[d] + '. Na frase «' + e.fr.texto + '» o sujeito é ' + e.certo + ': ' + CRIT_S[e.certo] + '.',
    codigo: (ctx, e, d) => 'sujeito_' + sem(e.certo).replace(/ /g, '_') + '_como_sujeito_' + sem(d).replace(/ /g, '_'),
    codigoVerdadeira: () => 'tipo_de_sujeito_verdadeiro_dado_como_falso',
    recalcula: (ctx, dados) => tipoSujeito(P().frases.find((f) => f.id === dados.id)),
    elegivel: (ctx, dados, x) => TIPOS_SUJ.includes(x),
    passoVer: () => 'Procurar o sujeito na análise da frase',
  });

  // ---------------------------------------------------------------- pares difíceis (só V/F: «é A, e não B»)
  const PARES = {
    'cd-ci': [F.cd, F.ci], 'obl-mgv': [F.obl, F.mgv], 'ps-cd': [F.ps, F.cd], 'mf-mgv': [F.mf, F.mgv],
    'cn-mr': [F.cn, F.mr], 'mr-ma': [F.mr, F.ma],
  };
  registarClasse({
    subtema: 'funcoes-sintaticas', tipo: 'par', nome: 'Distinguir funções que se confundem',
    formatos: ['vf'], contextos: Object.keys(PARES), estrato: estratoDe,
    entradas(ctx) {
      const [a, b] = PARES[ctx];
      const interno = ctx === 'cn-mr' || ctx === 'mr-ma';
      const r = [];
      for (const fr of P().frases) {
        const todos = interno ? fr.constituintes.flatMap((k) => k.internos || []) : fr.constituintes;
        for (const k of todos) {
          if (k.ambiguo || ![a, b].includes(k.funcao)) continue;
          const alvo = semPont(k.t);
          if (ALVO_FORA.includes(alvo)) continue;
          const m = marca(fr.texto, alvo);
          if (m) r.push({ certo: k.funcao, elig: [a, b].filter((x) => x !== k.funcao), fr, k, alvo, marcada: m, materia: fr.texto, attrs: atrs(fr.texto, alvo), dados: { id: fr.id, alvo } });
        }
      }
      return r;
    },
    texto: (ctx, v) => cap(v),
    valores: (ctx) => PARES[ctx],
    vfEnunciado: (ctx, e, a) => 'Em «' + e.marcada + '», a expressão destacada é ' + a + ', e não ' + PARES[ctx].find((x) => x !== a) + '.',
    criterio: (ctx, e) => ['Definição de ' + e.certo, dFun(e.certo)],
    aplica: aplicaF,
    explicaCerto: (ctx, e) => 'Em «' + e.alvo + '» a função é ' + e.certo + '. ' + e.k.teste,
    explicaErro: explicaErroF,
    codigo: (ctx, e, d) => codPar(e.certo, d),
    codigoVerdadeira: () => 'par_de_funcoes_verdadeiro_dado_como_falso',
    recalcula: (ctx, dados) => P().funcaoDe(dados.id, dados.alvo),
    elegivel: (ctx, dados, x) => PARES[ctx].includes(x),
    passoVer: () => 'Procurar o constituinte na análise da frase',
  });

  // ---------------------------------------------------------------- constituinte que desempenha a função (spec §7; só escolha)
  // «Na frase «…», qual é o constituinte que desempenha a função de X?» As opções são os outros constituintes da mesma frase, tal como
  // aparecem nela (sem a pontuação final). Só entram frases com 4 constituintes que servem de opção (todos com função, nenhum ambíguo, nenhum
  // cujas `alternativas` incluam a função pedida, nenhum cujo texto ocorra duas vezes). A posição do constituinte certo entre as 4 opções
  // (pela ordem da frase) sorteia-se, depois da função pedida, uniforme entre as posições em que ela aparece. As frases vêm de
  // `transferencias()` (esquemas/port/calculo-portugues-frases.js): oito modelos, cada um em nove ordens naturais, com o número de palavras
  // de cada constituinte num quadrado latino, para que nem a função, nem a posição, nem o tamanho da resposta a apontem.
  const NOP_K = 4;
  const opcoesK = (fr) => fr.constituintes.filter((k) => k.funcao && !k.ambiguo && contaPalavra(fr.texto, semPont(k.t)) === 1);
  let entradasCacheK = null;
  const entradasK = () => {
    if (entradasCacheK) return entradasCacheK;
    const r = [];
    for (const fr of P().frases) {
      const ops = opcoesK(fr);
      if (ops.length !== NOP_K) continue;
      ops.forEach((k, rank) => {
        if (ops.some((o) => o !== k && ((o.alternativas || []).includes(k.funcao) || o.funcao === k.funcao))) return;
        if (ops.some((o) => o !== k && (semPont(o.t).includes(semPont(k.t)) || semPont(k.t).includes(semPont(o.t))))) return;
        r.push({
          certo: semPont(k.t), elig: ops.filter((o) => o !== k).map((o) => semPont(o.t)), fr, k, rank, ops, materia: fr.texto, attrs: { posicao: rank },
          dados: { id: fr.id, funcao: k.funcao, alvo: k.t },
        });
      });
    }
    entradasCacheK = r;
    return r;
  };
  const textoK = (k) => semPont(k.t);
  // Traços de forma da resposta: posição na frase, número de palavras (até 5) e posto por comprimento entre as 4 opções.
  const tracosK = (x) => [['p', x.rank], ['n', Math.min(5, x.certo.split(' ').length)], ['c', x.elig.filter((t) => t.length < x.certo.length).length]];
  let pesosCacheK = null;
  function pesosK(E) {
    if (pesosCacheK && pesosCacheK.E === E) return pesosCacheK.w;
    const w = new Map(E.map((x) => [x, 1]));
    for (let it = 0; it < 400; it++) {
      const alvo = new Map();
      for (const x of E) for (const [t, v] of tracosK(x)) {
        const k = x.k.funcao + '|' + t + '|' + v;
        alvo.set(k, (alvo.get(k) || 0) + w.get(x));
      }
      const porX = {};
      for (const x of E) porX[x.k.funcao] = (porX[x.k.funcao] || 0) + w.get(x);
      const nVals = {};
      for (const k of alvo.keys()) { const g = k.split('|').slice(0, 2).join('|'); nVals[g] = (nVals[g] || 0) + 1; }
      for (const x of E) {
        let f = 1;
        for (const [t, v] of tracosK(x)) {
          const k = x.k.funcao + '|' + t + '|' + v;
          const g = x.k.funcao + '|' + t;
          const p = alvo.get(k) / porX[x.k.funcao];
          f *= Math.pow((1 / nVals[g]) / p, 0.3);
        }
        w.set(x, Math.min(40, Math.max(0.02, w.get(x) * f)));
      }
    }
    pesosCacheK = { E, w };
    return w;
  }
  const defK = registar({
    subtema: 'funcoes-sintaticas', tipo: 'constituinte', nome: 'Constituinte que desempenha uma função', formatos: ['escolha'], contextos: ['frase'], nOpcoes: NOP_K,
    gerar(semente, { rng }) {
      const E = entradasK();
      // Sorteia-se a função pedida (uniforme) e depois a frase, com pesos (pesosK) que igualam, para cada função, a posição da resposta na
      // frase, o seu número de palavras e o seu posto por comprimento: nem a função nem a forma da resposta a apontam (o sujeito, por exemplo,
      // não está sempre à frente nem é sempre o mais curto).
      const funcoesK = [...new Set(E.map((x) => x.k.funcao))].sort();
      const X0 = funcoesK[inteiro(rng, 0, funcoesK.length - 1)];
      const doX = E.filter((x) => x.k.funcao === X0);
      const ranks = [...new Set(doX.map((x) => x.rank))].sort();
      const r0 = ranks[inteiro(rng, 0, ranks.length - 1)];
      const e = escolher(rng, doX.filter((x) => x.rank === r0));
      const X = e.k.funcao;
      const enunciado = 'Na frase «' + e.fr.texto + '», qual é o constituinte que desempenha a função de ' + X + '?';
      const textos = [textoK(e.k)].concat(e.ops.filter((o) => o !== e.k).map(textoK));
      const erros = e.ops.filter((o) => o !== e.k).map((o) => ({
        codigo: codPar(o.funcao, X), texto: textoK(o),
        explicacao: 'Escolheste «' + textoK(o) + '», mas essa expressão é ' + o.funcao + ', não ' + X + '. ' + o.teste + ' O ' + X + ' é «' + textoK(e.k) + '»: ' + e.k.teste,
      }));
      const r = A.escolhaDeErros(rng, textos[0], erros, NOP_K);
      return Object.assign({
        enunciado,
        resolucao: [
          { passo: 'Definição de ' + X, porque: dFun(X) },
          { passo: 'Aplicar o teste', porque: 'Em «' + textoK(e.k) + '»: ' + e.k.teste },
        ],
        dados: { contexto: 'frase', id: e.fr.id, funcao: X, alvo: e.k.t },
        verificacao: { passo: 'Procurar a função de cada constituinte na análise da frase', calculo: txt(textoK(e.k)), valor: r.opcoes.findIndex((t) => A.chave(t) === A.chave(textos[0])) },
      }, r);
    },
    verificarIndependente(p) {
      const { id, funcao, alvo } = p.dados;
      let f;
      try { f = P().funcaoDe(id, alvo); } catch (err) { return false; }
      const fr = P().frases.find((x) => x.id === id);
      if (!fr || f !== funcao || p.opcoes[p.correta] !== semPont(alvo)) return false;
      return p.opcoes.every((t, i) => {
        if (i === p.correta) return true;
        const k = fr.constituintes.find((c) => semPont(c.t) === t);
        return !!k && !!k.funcao && !k.ambiguo && k.funcao !== funcao && !(k.alternativas || []).includes(funcao);
      }) && new Set(p.opcoes).size === p.opcoes.length;
    },
    limites(p) { try { return P().funcaoDe(p.dados.id, p.dados.alvo) === p.dados.funcao; } catch (err) { return false; } },
  });
  defK.texto = (ctx, v) => v;
  defK.valoresDe = () => [...new Set(entradasK().map((e) => e.certo))].sort();
  soLeitura(defK, 'corpus', () => ({ frase: entradasK() }));
  soLeitura(defK, 'codigos', () => [...new Set(entradasK().flatMap((e) => e.ops.filter((o) => o !== e.k).map((o) => codPar(o.funcao, e.k.funcao))))]);

  // ================================================================ oracoes
  // ---------------------------------------------------------------- orações: tipos e glosses
  const T = {
    cop: 'coordenada copulativa', adv: 'coordenada adversativa', dis: 'coordenada disjuntiva', con: 'coordenada conclusiva', exp: 'coordenada explicativa',
    comp: 'subordinada substantiva completiva', rel: 'subordinada substantiva relativa', res: 'subordinada adjetiva relativa restritiva',
    aex: 'subordinada adjetiva relativa explicativa',
    cau: 'subordinada adverbial causal', fin: 'subordinada adverbial final', tem: 'subordinada adverbial temporal',
    cce: 'subordinada adverbial concessiva', cnd: 'subordinada adverbial condicional', cns: 'subordinada adverbial consecutiva',
    cmp: 'subordinada adverbial comparativa',
  };
  const GLOSA_T = {
    [T.cop]: 'junta duas ideias', [T.adv]: 'opõe uma ideia à outra', [T.dis]: 'dá uma alternativa', [T.con]: 'a conclusão do que se disse',
    [T.exp]: 'justifica o que se disse',
    [T.comp]: 'completa o verbo', [T.rel]: 'não tem antecedente', [T.res]: 'sem vírgula', [T.aex]: 'isolada por vírgula',
    [T.cau]: 'indica a causa do facto', [T.fin]: 'indica o objetivo da ação', [T.tem]: 'indica o tempo', [T.cce]: 'admite um obstáculo',
    [T.cnd]: 'indica a condição', [T.cns]: 'indica a consequência', [T.cmp]: 'compara duas coisas',
  };
  // O 1.º passo da resolução copia uma frase da página (subtema «Divisão e classificação de orações»).
  const CRIT_T = {
    [T.cop]: 'Na coordenação, as orações têm o mesmo estatuto: nenhuma depende da outra, e ligam-se por conectores.',
    [T.adv]: 'Na coordenação, as orações têm o mesmo estatuto: nenhuma depende da outra, e ligam-se por conectores.',
    [T.dis]: 'Na coordenação, as orações têm o mesmo estatuto: nenhuma depende da outra, e ligam-se por conectores.',
    [T.con]: 'Na coordenação, as orações têm o mesmo estatuto: nenhuma depende da outra, e ligam-se por conectores.',
    [T.exp]: 'A explicativa (com «que» ou «pois») justifica o que acabaste de dizer, muitas vezes uma ordem, e vem sempre depois; não passa para o início da frase.',
    [T.comp]: 'A completiva é introduzida por «que» ou «se», conjunções que ligam a oração ao verbo da subordinante.',
    [T.rel]: 'A relativa (a «subordinada substantiva relativa») é introduzida por um pronome relativo, como «quem», e não tem antecedente.',
    [T.res]: 'A restritiva não tem vírgula e restringe o antecedente: sem ela, não se sabe de que coisa se fala.',
    [T.aex]: 'A explicativa vem isolada por vírgula (entre vírgulas, ou entre vírgula e ponto final) e só acrescenta uma informação sobre o antecedente.',
    [T.cau]: 'A causal indica a causa de um facto da subordinante e pode vir antes.',
    [T.cns]: 'A consecutiva vem quase sempre com uma palavra de intensidade na subordinante, o correlativo: «tão … que», «tanto … que» ou «tal … que».',
  };
  const CRIT_ADV = 'Fazem o papel de um advérbio: indicam a causa, o fim, o tempo, a concessão, a condição, a consequência ou a comparação em relação à subordinante.';
  const critT = (t) => CRIT_T[t] || CRIT_ADV;

  // Orações com locução verbal que inclui um infinitivo saem dos itens (não aparece nenhuma oração não finita).
  const temLocucao = (c) => c.oracoes.some((q) => /\s\S*(r|ndo)$/.test(q.verbo));
  // c03 («Chegámos a casa e jantámos logo»): «logo» é advérbio de tempo, mas a página lista «logo» como conector conclusivo.
  const FORA_ORACOES = ['c03'];
  const complexasBoas = () => P().complexas.filter((c) => !temLocucao(c) && !FORA_ORACOES.includes(c.id));
  const CTX_T = {
    // A coordenada disjuntiva (um só exemplo utilizável) fica fora dos itens: ver o relatório. Na adjetiva explicativa as vírgulas são o
    // critério da página, por isso `subordinadas` não estratifica pela vírgula (ESTRATO_SEM_VIRGULA).
    coordenadas: [T.cop, T.adv, T.con, T.exp],
    subordinadas: [T.comp, T.rel, T.res, T.aex],
    'adverbiais-a': [T.cau, T.fin, T.cns, T.cmp],
    'adverbiais-b': [T.tem, T.cce, T.cnd, T.cau],
    pares: [T.exp, T.cau, T.con, T.adv],
  };
  const clausulas = (tipos) => {
    const r = [];
    for (const c of complexasBoas()) for (const q of c.oracoes) {
      if (q.conector === null || !tipos.includes(q.tipo)) continue;
      const alvo = semPont(q.t);
      const m = marca(c.texto, alvo);
      if (m) r.push({ c, q, alvo, marcada: m });
    }
    return r;
  };
  const nomeT = (t) => 'uma oração ' + t;
  const explicaErroT = (ctx, e, d) => cap(d) + ': ' + GLOSA_T[d] + '. Aqui, «' + e.alvo + '» é ' + e.certo + ' (introduzida por «' + e.q.conector + '»): ' + GLOSA_T[e.certo] + '. '
    + critT(e.certo);
  const aplicaConector = (e) => ['Aplicar o critério', 'A oração «' + e.alvo + '» é ' + e.certo + ': o conector é «' + e.q.conector + '»'
    + (e.certo === T.cns ? ', com «tão … que» (ou «tanto … que»).' : '.')];
  const textoT = (ctx, v) => cap(v) + ' (' + GLOSA_T[v] + ')';
  const eT = (ctx) => clausulas(CTX_T[ctx]).map((x) => ({
    certo: x.q.tipo, elig: CTX_T[ctx].filter((t) => t !== x.q.tipo), c: x.c, q: x.q, alvo: x.alvo, marcada: x.marcada, materia: x.c.texto, attrs: atrs(x.c.texto, x.alvo),
    dados: { id: x.c.id, alvo: x.alvo },
  }));

  registarClasse({
    subtema: 'oracoes', tipo: 'classificacao', nome: 'Classificação da oração destacada',
    formatos: ['escolha', 'vf'], contextos: Object.keys(CTX_T), estrato: estratoDe,
    entradas: eT,
    texto: textoT,
    valores: (ctx) => CTX_T[ctx],
    enunciado: (ctx, e) => 'Em «' + e.marcada + '», como se classifica a oração destacada?',
    vfEnunciado: (ctx, e, a) => 'Em «' + e.marcada + '», a oração destacada é ' + nomeT(a) + '.',
    criterio: (ctx, e) => ['Como se reconhece: ' + e.certo, critT(e.certo)],
    aplica: (ctx, e) => aplicaConector(e),
    explicaCerto: (ctx, e) => 'A oração «' + e.alvo + '» é ' + e.certo + ' (introduzida por «' + e.q.conector + '»).',
    explicaErro: explicaErroT,
    codigo: (ctx, e, d) => codPar(e.certo, d),
    codigoVerdadeira: () => 'classificacao_verdadeira_dada_como_falsa',
    recalcula: (ctx, dados) => P().classeDe(dados.id, dados.alvo),
    elegivel: (ctx, dados, x) => CTX_T[ctx].includes(x),
    passoVer: () => 'Procurar a oração na análise da frase',
  });

  // ---------------------------------------------------------------- conector e valor (só V/F: o conector destacado e o tipo da oração que introduz)
  const CTX_C = CTX_T;
  registarClasse({
    subtema: 'oracoes', tipo: 'conector', nome: 'Palavra que introduz a oração e tipo de oração',
    formatos: ['vf'], contextos: Object.keys(CTX_C), estrato: estratoDe,
    entradas(ctx) {
      const r = [];
      for (const c of complexasBoas()) for (const q of c.oracoes) {
        if (q.conector === null || !CTX_C[ctx].includes(q.tipo)) continue;
        // o conector abre a oração e ocorre uma só vez na frase (como palavra ou expressão)
        if (!q.t.toLowerCase().startsWith(q.conector.toLowerCase()) || contaPalavra(c.texto, q.conector) !== 1) continue;
        const i = c.texto.indexOf(q.t);
        const conector = q.t.slice(0, q.conector.length);
        const marcada = c.texto.slice(0, i) + '**' + conector + '**' + c.texto.slice(i + conector.length);
        r.push({ certo: q.tipo, elig: CTX_C[ctx].filter((t) => t !== q.tipo), c, q, alvo: semPont(q.t), conector, marcada, materia: c.texto, attrs: atrs(c.texto, semPont(q.t)), dados: { id: c.id, alvo: semPont(q.t) } });
      }
      return r;
    },
    texto: (ctx, v) => cap(v),
    valores: (ctx) => CTX_C[ctx],
    vfEnunciado: (ctx, e, a) => 'Em «' + e.marcada + '», a expressão destacada introduz ' + nomeT(a) + '.',
    criterio: (ctx, e) => ['Como se reconhece: ' + e.certo, critT(e.certo)],
    aplica: (ctx, e) => ['Ligar a palavra à oração', 'A palavra «' + e.conector + '» introduz a oração «' + e.alvo + '», que é ' + e.certo + (e.certo === T.cns ? ', com «tão … que» (ou «tanto … que»).' : '.')],
    explicaCerto: (ctx, e) => 'A palavra «' + e.conector + '» introduz a oração «' + e.alvo + '», que é ' + e.certo + '.',
    explicaErro: explicaErroT,
    codigo: (ctx, e, d) => codPar(e.certo, d),
    codigoVerdadeira: () => 'conector_verdadeiro_dado_como_falso',
    recalcula: (ctx, dados) => P().classeDe(dados.id, dados.alvo),
    elegivel: (ctx, dados, x) => CTX_C[ctx].includes(x),
    passoVer: () => 'Procurar a oração na análise da frase',
  });

  // ---------------------------------------------------------------- número de orações (só escolha; só orações das `complexas`)
  // Todas as complexas têm 2 orações; para o número variar, o texto junta 3 frases, cada uma uma complexa inteira (2 orações) ou só a sua
  // primeira oração, quando ela é uma frase simples (1 oração). A resposta é a soma; o comprimento do texto fica numa faixa estreita
  // para não deixar adivinhar pelo tamanho, e nenhuma frase pode dominar os itens (pesos).
  const NUM = { 3: 'Três', 4: 'Quatro', 5: 'Cinco', 6: 'Seis' };
  const VALS_N = [3, 4, 5, 6];
  const textoN = (v) => NUM[v] + ' orações.';
  // Primeiras orações que podem aparecer sozinhas como frase (cada uma é uma afirmação completa e não muda de sentido ao ficar só). Ficam
  // de fora, com a razão: c15 «Queres chá.» (pergunta, passaria a afirmação), c17 «Penso.» (só faz sentido com «logo existo»), as
  // imperativas c22, c25, c26, c27 e c59 (a coordenada explicativa e a final dependem delas), e as das relativas restritivas c41 a c46 (sem a
  // restritiva já não se sabe de que coisa se fala).
  const TRUNCAR_OK = [
    'c01', 'c02', 'c04', 'c05', 'c06', 'c07', 'c08', 'c09', 'c10', 'c11', 'c12', 'c13', 'c16', 'c18', 'c19', 'c20', 'c47', 'c48', 'c49', 'c50', 'c51',
    'c52', 'c54', 'c56', 'c57', 'c58', 'c60', 'c66', 'c82', 'c83', 'c84', 'c85', 'c86', 'c87', 'c88',
    'c93', 'c94', 'c95', 'c96', 'c97', 'c98', 'c99', 'c100',
  ];
  const primeiraOk = (c) => TRUNCAR_OK.includes(c.id) && c.oracoes[0].conector === null && !/\s\S*(r|ndo)$/.test(c.oracoes[0].verbo);
  const fragmento = (c) => c.oracoes[0].t.replace(/[,;]$/, '') + '.';
  // só entram frases sem vírgulas (o número de vírgulas não aponta a resposta)
  const partesN = () => {
    const bons = complexasBoas();
    return {
      inteiras: bons.filter((c) => !/,/.test(c.texto)).map((c) => ({ id: c.id, n: 'inteira', texto: c.texto })),
      primeiras: bons.filter((c) => primeiraOk(c) && !/,/.test(fragmento(c))).map((c) => ({ id: c.id, n: 'primeira', texto: fragmento(c) })),
    };
  };
  // o comprimento do texto cai sempre numa de 3 faixas de 5 letras, sorteada antes e igual para todos os números: o tamanho não aponta a resposta
  const FAIXAS_N = [62, 72, 82];
  const LARG_N = 10;
  const contaN = (partes) => partes.reduce((s, p) => s + (p.n === 'inteira' ? P().contarOracoes(p.id) : 1), 0);
  const verbosDe = (p) => { const c = P().complexas.find((x) => x.id === p.id); return p.n === 'inteira' ? c.oracoes.map((q) => q.verbo) : [c.oracoes[0].verbo]; };
  const chaveParte = (p) => p.id + ':' + p.n;
  // Monta um texto de 3 frases (v - 3 inteiras e as outras primeiras orações) na faixa de comprimento; `pesos` serve para que nenhuma frase
  // domine os itens (a faixa estreita deixa poucas combinações possíveis).
  function montaN(rng, v, faixa, pools, pesos) {
    const cheias = v - 3;
    const ids = new Set();
    const partes = [];
    const tipos = baralhar(rng, [0, 1, 2].map((i) => (i < cheias ? 'inteira' : 'primeira')));
    for (const t of tipos) {
      const pool = t === 'inteira' ? pools.inteiras : pools.primeiras;
      const tot = pool.reduce((s, p) => s + (pesos[chaveParte(p)] || 1), 0);
      let r = rng() * tot;
      let p = pool[pool.length - 1];
      for (const q of pool) { r -= pesos[chaveParte(q)] || 1; if (r <= 0) { p = q; break; } }
      if (ids.has(p.id)) return null;
      ids.add(p.id);
      partes.push(p);
    }
    const texto = partes.map((p) => p.texto).join(' ');
    return texto.length >= faixa && texto.length < faixa + LARG_N ? partes : null;
  }
  // Os pesos vêm da tabela PESOS_N (abaixo), calculada fora da app por simulação com sementes fixas: cada parte é usada em proporção
  // inversa à frequência com que o comprimento a deixa entrar, até o uso ficar próximo do uniforme. A simulação custava cerca de 6 s no
  // 1.º item; agora só corre em `tools/gerar-pesos-n.js` e no teste que compara o resultado com a tabela (falha se o corpus mudar sem
  // regenerar: `node tools/gerar-pesos-n.js`).
  const calcularPesosN = () => {
    const pools = partesN();
    const todas = pools.inteiras.concat(pools.primeiras).map(chaveParte);
    const pesos = {};
    for (let it = 0; it < 6; it++) {
      const rng = Manual.aleatorio.criar(7001 + it);
      const uso = {};
      let n = 0;
      for (let k = 0; k < 40000 && n < 4000; k++) {
        const v = VALS_N[k % VALS_N.length];
        const partes = montaN(rng, v, FAIXAS_N[k % FAIXAS_N.length], pools, pesos);
        if (!partes) continue;
        n++;
        for (const p of partes) uso[chaveParte(p)] = (uso[chaveParte(p)] || 0) + 1;
      }
      const media = Object.values(uso).reduce((a, b) => a + b, 0) / todas.length;
      for (const k of todas) pesos[k] = Math.min(60, Math.max(0.05, (pesos[k] || 1) * Math.pow(media / Math.max(uso[k] || 0, 1), 0.8)));
    }
    return pesos;
  };
  // PESOS_N:INICIO (gerado por tools/gerar-pesos-n.js; não editar à mão)
  const PESOS_N = {
    'c01:inteira': 8.420693968481851,
    'c01:primeira': 0.2744934210864299,
    'c02:inteira': 9.895892139208275,
    'c02:primeira': 0.2811147677562223,
    'c04:inteira': 11.020344355220237,
    'c04:primeira': 0.26157287186365985,
    'c05:inteira': 5.516600952344311,
    'c05:primeira': 0.28878036396695633,
    'c06:inteira': 9.310312110879622,
    'c06:primeira': 0.3108586313017619,
    'c07:primeira': 0.2708029076790526,
    'c08:primeira': 0.2680363893064526,
    'c09:primeira': 0.22796540817769329,
    'c100:primeira': 0.2823322223024163,
    'c10:primeira': 0.287290612353848,
    'c11:primeira': 0.29038515697505485,
    'c12:primeira': 0.24640136628931578,
    'c13:primeira': 0.2685993823322078,
    'c15:inteira': 5.256961638883057,
    'c16:primeira': 0.2874600298139793,
    'c18:primeira': 0.26862670762339663,
    'c19:primeira': 0.2439038395584,
    'c20:primeira': 0.266706390284644,
    'c28:inteira': 5.59534725789989,
    'c29:inteira': 7.20199190499634,
    'c30:inteira': 7.532949412798892,
    'c32:inteira': 5.923152209669992,
    'c33:inteira': 9.975285479890726,
    'c34:inteira': 4.946959391077883,
    'c35:inteira': 10.21236564324573,
    'c36:inteira': 5.607416312346488,
    'c37:inteira': 4.765263257885389,
    'c38:inteira': 6.085431177417062,
    'c39:inteira': 5.625599381722352,
    'c40:inteira': 5.495706822699541,
    'c41:inteira': 9.293188339680714,
    'c42:inteira': 8.633866315476862,
    'c43:inteira': 10.618011347579449,
    'c44:inteira': 7.438617137971121,
    'c45:inteira': 6.286183807025881,
    'c46:inteira': 7.633512157188721,
    'c47:primeira': 0.279233873818338,
    'c48:primeira': 0.3025079495823394,
    'c49:primeira': 0.27065906135591733,
    'c50:primeira': 0.26823904908680773,
    'c51:primeira': 0.2582032935773049,
    'c52:inteira': 7.339477540427923,
    'c52:primeira': 0.26353322359524356,
    'c54:inteira': 8.00835595155117,
    'c54:primeira': 0.29395857189990987,
    'c56:inteira': 8.689159445259488,
    'c56:primeira': 0.3011061016447833,
    'c57:inteira': 8.338721204097597,
    'c57:primeira': 0.26315835626225675,
    'c58:inteira': 7.6981954667861086,
    'c58:primeira': 0.28913211661043026,
    'c59:inteira': 8.880335393568673,
    'c60:inteira': 60,
    'c60:primeira': 0.28511418330769944,
    'c66:inteira': 14.877708628494002,
    'c66:primeira': 0.2900591171976246,
    'c75:inteira': 6.894756465890598,
    'c76:inteira': 7.116962168009952,
    'c77:inteira': 6.277996649983095,
    'c78:inteira': 12.055257830315128,
    'c79:inteira': 10.920554363331426,
    'c80:inteira': 15.108521274312755,
    'c81:inteira': 10.435753489828551,
    'c82:primeira': 0.2713105751386439,
    'c83:primeira': 0.28930739460348,
    'c84:primeira': 0.2988748088394719,
    'c85:primeira': 0.3048909037988889,
    'c86:primeira': 0.28635816120277297,
    'c87:primeira': 0.2762661106394868,
    'c88:primeira': 0.249473945190769,
    'c91:inteira': 5.125029994328368,
    'c92:inteira': 4.650903672434593,
    'c93:primeira': 0.25254741161649774,
    'c94:primeira': 0.3392921099277532,
    'c95:primeira': 0.31662175535174175,
    'c96:primeira': 0.3294895537740319,
    'c97:primeira': 0.25489311076775173,
    'c98:primeira': 0.317316670311371,
    'c99:primeira': 0.30838830550913243,
  };
  // PESOS_N:FIM
  const pesosN = () => PESOS_N;
  const defN = registar({
    subtema: 'oracoes', tipo: 'numero', nome: 'Número de orações de um texto', formatos: ['escolha'], contextos: ['texto'], nOpcoes: 4,
    gerar(semente, { rng }) {
      const v = VALS_N[semente % VALS_N.length];
      const faixa = FAIXAS_N[inteiro(rng, 0, FAIXAS_N.length - 1)];
      const pools = partesN();
      const pesos = pesosN();
      const uma = () => {
        const partes = montaN(rng, v, faixa, pools, pesos);
        if (!partes) return null;
        const texto = partes.map((p) => p.texto).join(' ');
        const enunciado = 'Quantas orações tem o texto «' + texto + '»?';
        const ds = baralhar(rng, VALS_N.filter((x) => x !== v));
        const textos = [v].concat(ds).map(textoN);
        if (!opcoesBoas(textos, enunciado)) return null;
        const verbos = partes.map((p, i) => 'frase ' + (i + 1) + ': ' + lista(verbosDe(p)) + ' (' + verbosDe(p).length + (verbosDe(p).length === 1 ? ' oração)' : ' orações)'));
        // a explicação depende do sentido e do tamanho do erro (1, 2 ou 3 de diferença)
        const explicaN = (d) => {
          const g = Math.abs(d - v);
          return (d < v
            ? 'Faltou contar ' + g + (g === 1 ? ' verbo' : ' verbos')
            : 'Contaste ' + g + (g === 1 ? ' oração a mais' : ' orações a mais'))
            + ': cada oração tem um verbo, e há ' + v + ' verbos, por isso ' + v + ' orações (' + verbos.join('; ') + ').';
        };
        const erros = ds.map((d) => ({
          codigo: d < v ? 'oracoes_contadas_a_menos' : 'oracoes_contadas_a_mais', texto: textoN(d),
          explicacao: 'Escolheste «' + semPonto(textoN(d)) + '». ' + explicaN(d),
        }));
        const r = A.escolhaDeErros(rng, textos[0], erros, 4);
        return Object.assign({
          enunciado,
          resolucao: [
            { passo: 'Procurar os verbos', porque: 'Para dividir uma frase em orações, procura os verbos: cada oração tem um verbo principal (nas frases dos exercícios, um verbo com tempo e pessoa).' },
            { passo: 'Contar as orações', porque: 'Há ' + v + ' orações: ' + verbos.join('; ') + '.' },
          ],
          dados: { contexto: 'texto', partes: partes.map((p) => ({ id: p.id, n: p.n })) },
          verificacao: { passo: 'Contar os verbos finitos de cada frase', calculo: txt(textoN(v)), valor: r.opcoes.findIndex((t) => A.chave(t) === A.chave(textos[0])) },
        }, r);
      };
      return tentar(() => { for (let k = 0; k < 60; k++) { const r = uma(); if (r) return r; } return null; });
    },
    verificarIndependente(p) {
      let v;
      try { v = contaN(p.dados.partes); } catch (err) { return false; }
      if (!VALS_N.includes(v) || p.opcoes[p.correta] !== textoN(v)) return false;
      return p.opcoes.every((t, i) => i === p.correta || VALS_N.some((x) => x !== v && textoN(x) === t));
    },
    limites(p) { try { return VALS_N.includes(contaN(p.dados.partes)); } catch (err) { return false; } },
  });
  defN.texto = (ctx, v) => textoN(v);
  defN.valoresDe = () => VALS_N;
  soLeitura(defN, 'pesosCalculados', calcularPesosN);
  soLeitura(defN, 'pesosTabela', () => PESOS_N);
  soLeitura(defN, 'codigos', () => ['oracoes_contadas_a_menos', 'oracoes_contadas_a_mais']);

  // ================================================================ coesao-anafora
  // Fora de todos os itens: «habitação» é sinónimo de «casa» para o corpus, mas, mais geral, também serviria à hiperonímia.
  const AN_FORA = { 'an-sin-3': '«habitação» podia passar por hiperónimo de «casa»' };
  const anas = () => P().anaforas.filter((a) => !a.catafora);
  const unica = (a) => contaPalavra(a.texto, a.expressao) === 1;
  const primeiraFrase = (a) => semPont(a.texto.split(/(?<=[.?!])\s+/)[0]);
  const ROLES = ['sujeito', 'complemento', 'frase'];
  const GLOSA_R = { sujeito: 'O sujeito da primeira frase (concorda com o verbo)', complemento: 'O complemento direto da primeira frase (sem preposição)', frase: 'A primeira frase toda (o facto que ela conta)' };
  const NOME_R = { sujeito: 'o sujeito da primeira frase', complemento: 'o complemento direto da primeira frase', frase: 'a primeira frase toda' };
  // O papel vem da anotação `papelAntecedente` do corpus (escrita à mão), não se deduz do texto.
  const NOME_PAPEL = { 'sujeito': 'sujeito', 'complemento direto': 'complemento', frase: 'frase' };
  const papel = (a) => NOME_PAPEL[a.papelAntecedente] || null;
  const CRIT_ANA = 'A anáfora é a expressão que retoma algo que já foi dito; aquilo que ela retoma chama-se antecedente.';
  // Os dois erros «frase tomada por sujeito/complemento» são os do mini-quiz da página (coesao-anafora-q06): um só código por erro. Todos os
  // itens com antecedente «frase» são expressões nominais, como no quiz. O erro «sujeito tomado por complemento» (q01) fala do pronome e o
  // gerador também serve a sinonímia, hiperonímia e repetição, por isso mantém o código próprio.
  const ALIAS_ANT = { 'frase>sujeito': 'expressao_nominal_como_retoma_do_sujeito', 'frase>complemento': 'expressao_nominal_como_retoma_do_complemento' };
  // Na elipse a expressão é a forma verbal, e quem retoma o antecedente é o sujeito nulo (como diz a página).
  const retoma = (e) => (e.a.tipo === 'elipse' ? 'O sujeito nulo de «' + e.a.expressao + '» retoma «' + e.a.antecedente + '»' : 'A expressão «' + e.a.expressao + '» retoma «' + e.a.antecedente + '»');
  const anaMarca = (a) => marca(a.texto, a.expressao);

  registarClasse({
    subtema: 'coesao-anafora', tipo: 'antecedente', nome: 'Antecedente de uma expressão anafórica',
    formatos: ['escolha', 'vf'], nOpcoes: 3,
    entradas() {
      return anas().filter((a) => !AN_FORA[a.id] && papel(a) && unica(a)).map((a) => ({
        certo: papel(a), elig: ROLES.filter((r) => r !== papel(a)), a, marcada: anaMarca(a), materia: a.texto + ' ' + a.antecedente, attrs: {}, dados: { id: a.id },
      }));
    },
    texto: (ctx, v) => GLOSA_R[v],
    valores: () => ROLES,
    enunciado: (ctx, e) => 'Em «' + e.marcada + '», o que retoma a expressão destacada?',
    vfEnunciado: (ctx, e, a) => 'Em «' + e.marcada + '», a expressão destacada retoma ' + NOME_R[a] + '.',
    criterio: () => ['O que é uma anáfora', CRIT_ANA],
    aplica: (ctx, e) => ['Encontrar o antecedente', retoma(e) + ', que é ' + NOME_R[e.certo] + '.'],
    explicaCerto: (ctx, e) => retoma(e) + ', que é ' + NOME_R[e.certo] + '.',
    explicaErro: (ctx, e, d) => retoma(e) + ', que é ' + NOME_R[e.certo] + ', e não ' + NOME_R[d] + '.',
    codigo: (ctx, e, d) => ALIAS_ANT[e.certo + '>' + d] || 'antecedente_' + e.certo + '_como_' + d,
    codigoVerdadeira: () => 'antecedente_verdadeiro_dado_como_falso',
    recalcula: (ctx, dados) => papel(P().anaforas.find((x) => x.id === dados.id)),
    elegivel: (ctx, dados, x) => ROLES.includes(x),
    passoVer: () => 'Procurar o antecedente no corpus de anáforas',
  });

  // ---------------------------------------------------------------- tipo de anáfora
  const TA = { pron: 'pronominal', rep: 'repetição', sin: 'sinonímia', hiper: 'hiperonímia', hipo: 'hiponímia', nom: 'expressão nominal', eli: 'elipse' };
  const CTX_A = { forma: [TA.pron, TA.rep, TA.eli, TA.nom], sentido: [TA.sin, TA.hiper, TA.hipo, TA.rep] };
  const NOME_A = {
    pronominal: 'anáfora pronominal', 'repetição': 'anáfora por repetição', 'sinonímia': 'anáfora por sinonímia', 'hiperonímia': 'anáfora por hiperonímia',
    'hiponímia': 'anáfora por hiponímia', 'expressão nominal': 'anáfora por expressão nominal', elipse: 'anáfora por elipse (sujeito nulo)',
  };
  const GLOSA_A = {
    pronominal: 'um pronome retoma o antecedente', 'repetição': 'repete a mesma palavra do antecedente', 'sinonímia': 'palavra de sentido igual',
    'hiperonímia': 'palavra de sentido mais geral', 'hiponímia': 'palavra de sentido mais específico', 'expressão nominal': 'um grupo nominal resume a frase',
    elipse: 'o sujeito nulo não se escreve',
  };
  // Critério: a linha do quadro «Como se retoma o antecedente» da página.
  const CRIT_A = {
    pronominal: 'um pronome (ele, ela, eles…) retoma o antecedente', 'repetição': 'repete-se a mesma palavra ou expressão',
    'sinonímia': 'usa-se uma palavra de sentido igual ou muito próximo', 'hiperonímia': 'usa-se uma palavra de sentido mais geral (hiperónimo)',
    'hiponímia': 'usa-se uma palavra de sentido mais específico (hipónimo)', 'expressão nominal': 'um grupo nominal resume uma frase ou uma oração inteira',
    elipse: 'o sujeito não se escreve (sujeito nulo): é ele que retoma o antecedente, e a forma verbal destacada mostra-o',
  };
  registarClasse({
    subtema: 'coesao-anafora', tipo: 'tipo', nome: 'Tipo de anáfora',
    formatos: ['escolha', 'vf'], contextos: Object.keys(CTX_A),
    entradas(ctx) {
      return anas().filter((a) => !AN_FORA[a.id] && unica(a) && CTX_A[ctx].includes(a.tipo)).map((a) => ({
        certo: a.tipo, elig: CTX_A[ctx].filter((t) => t !== a.tipo), a, marcada: anaMarca(a), materia: a.texto + ' ' + a.antecedente, attrs: {}, dados: { id: a.id },
      }));
    },
    texto: (ctx, v) => cap(NOME_A[v].replace(' (sujeito nulo)', '')) + ' (' + GLOSA_A[v] + ')',
    valores: (ctx) => CTX_A[ctx],
    enunciado: (ctx, e) => 'Em «' + e.marcada + '», que tipo de anáfora é a expressão destacada?',
    vfEnunciado: (ctx, e, a) => 'Em «' + e.marcada + '», a expressão destacada é uma ' + NOME_A[a] + '.',
    criterio: (ctx, e) => ['Como se retoma o antecedente', CRIT_A[e.certo]],
    aplica: (ctx, e) => ['Comparar com o antecedente', retoma(e) + ': é ' + NOME_A[e.certo] + '.'],
    explicaCerto: (ctx, e) => retoma(e) + ': é ' + NOME_A[e.certo] + '.',
    explicaErro: (ctx, e, d) => 'Na ' + NOME_A[d] + ': ' + CRIT_A[d] + '. Aqui ' + retoma(e).replace(/^A expressão /, '').replace(/^O sujeito nulo/, 'o sujeito nulo') + ' e é ' + NOME_A[e.certo] + ': ' + CRIT_A[e.certo] + '.',
    codigo: (ctx, e, d) => codPar(e.certo, d),
    codigoVerdadeira: () => 'tipo_de_anafora_verdadeiro_dado_como_falso',
    recalcula: (ctx, dados) => P().anaforas.find((x) => x.id === dados.id).tipo,
    elegivel: (ctx, dados, x) => Object.values(TA).includes(x),
    passoVer: () => 'Procurar o tipo de anáfora no corpus',
  });

  // ---------------------------------------------------------------- anáfora ou catáfora (só V/F)
  // A direção deduz-se das posições do antecedente e da expressão no texto (não do campo `catafora`).
  const direcao = (a) => (a.texto.indexOf(a.antecedente) < a.texto.indexOf(a.expressao) ? 'antes' : 'depois');
  registarClasse({
    subtema: 'coesao-anafora', tipo: 'direcao', nome: 'Anáfora ou catáfora',
    formatos: ['vf'], contextos: ['relacao', 'ordem'],
    entradas(ctx) {
      return P().anaforas.filter((a) => unica(a) && !AN_FORA[a.id]).map((a) => {
        const certo = ctx === 'relacao' ? (direcao(a) === 'antes' ? 'anáfora' : 'catáfora') : direcao(a);
        const alf = ctx === 'relacao' ? ['anáfora', 'catáfora'] : ['antes', 'depois'];
        return { certo, elig: alf.filter((x) => x !== certo), a, marcada: anaMarca(a), materia: a.texto + ' ' + a.antecedente, attrs: {}, dados: { id: a.id } };
      });
    },
    texto: (ctx, v) => cap(v),
    valores: (ctx) => (ctx === 'relacao' ? ['anáfora', 'catáfora'] : ['antes', 'depois']),
    vfEnunciado: (ctx, e, a) => (ctx === 'relacao'
      ? 'Em «' + e.marcada + '», a expressão destacada é uma ' + a + '.'
      : 'Em «' + e.marcada + '», aquilo a que a expressão destacada se refere vem ' + a + ' dela.'),
    criterio: (ctx, e) => (e.certo === 'catáfora' || e.certo === 'depois'
      ? ['Catáfora', 'Na catáfora, a expressão antecipa uma referência que só aparece depois, ao contrário da anáfora, que retoma o que veio antes.']
      : ['O que é uma anáfora', CRIT_ANA]),
    aplica: (ctx, e) => ['Situar o que a expressão retoma', 'Aquilo a que «' + e.a.expressao + '» se refere, «' + e.a.antecedente + '», vem ' + direcao(e.a) + ' dela: é ' + (direcao(e.a) === 'antes' ? 'uma anáfora' : 'uma catáfora') + '.'],
    explicaCerto: (ctx, e) => 'Aquilo a que «' + e.a.expressao + '» se refere, «' + e.a.antecedente + '», vem ' + direcao(e.a) + ' dela: é ' + (direcao(e.a) === 'antes' ? 'uma anáfora' : 'uma catáfora') + '.',
    explicaErro: (ctx, e) => 'Aquilo a que «' + e.a.expressao + '» se refere, «' + e.a.antecedente + '», vem ' + direcao(e.a) + ' dela: é ' + (direcao(e.a) === 'antes' ? 'uma anáfora' : 'uma catáfora') + '.',
    codigo: (ctx, e, d) => (ctx === 'relacao' ? (e.certo === 'anáfora' ? 'anafora_como_catafora' : 'catafora_como_anafora') : 'antecedente_' + e.certo + '_como_' + d),
    codigoVerdadeira: (ctx) => (ctx === 'relacao' ? 'anafora_ou_catafora_verdadeira_dada_como_falsa' : 'ordem_do_antecedente_verdadeira_dada_como_falsa'),
    recalcula: (ctx, dados) => {
      const a = P().anaforas.find((x) => x.id === dados.id);
      return ctx === 'relacao' ? (direcao(a) === 'antes' ? 'anáfora' : 'catáfora') : direcao(a);
    },
    elegivel: () => true,
    passoVer: () => 'Comparar as posições do antecedente e da expressão no texto',
  });

  // Códigos de erro emitidos por este ficheiro e que saem de tabelas, escritos por extenso (o painel e os testes leem-nos de forma
  // estática). O texto de cada um está em EXCECOES (js/painel.js). Os que já estão escritos nas páginas não se repetem aqui.
  const CODIGOS_ESCRITOS = [
    { codigo: 'adversativa_como_causal' },
    { codigo: 'adversativa_como_conclusiva' },
    { codigo: 'adversativa_como_copulativa' },
    { codigo: 'adversativa_como_explicativa' },
    { codigo: 'anafora_como_catafora' },
    { codigo: 'anafora_ou_catafora_verdadeira_dada_como_falsa' },
    { codigo: 'antecedente_antes_como_depois' },
    { codigo: 'antecedente_complemento_como_frase' },
    { codigo: 'antecedente_complemento_como_sujeito' },
    { codigo: 'antecedente_depois_como_antes' },
    { codigo: 'antecedente_sujeito_como_complemento' },
    { codigo: 'antecedente_sujeito_como_frase' },
    { codigo: 'antecedente_verdadeiro_dado_como_falso' },
    { codigo: 'causal_como_adversativa' },
    { codigo: 'causal_como_comparativa' },
    { codigo: 'causal_como_concessiva' },
    { codigo: 'causal_como_conclusiva' },
    { codigo: 'causal_como_condicional' },
    { codigo: 'causal_como_consecutiva' },
    { codigo: 'causal_como_explicativa' },
    { codigo: 'causal_como_final' },
    { codigo: 'causal_como_temporal' },
    { codigo: 'classificacao_verdadeira_dada_como_falsa' },
    { codigo: 'comparativa_como_causal' },
    { codigo: 'comparativa_como_consecutiva' },
    { codigo: 'comparativa_como_final' },
    { codigo: 'complemento_agente_da_passiva_como_complemento_direto' },
    { codigo: 'complemento_agente_da_passiva_como_complemento_obliquo' },
    { codigo: 'complemento_agente_da_passiva_como_sujeito' },
    { codigo: 'complemento_direto_como_complemento_agente_da_passiva' },
    { codigo: 'complemento_direto_como_predicativo_do_complemento_direto' },
    { codigo: 'complemento_direto_como_predicativo_do_sujeito' },
    { codigo: 'complemento_direto_como_sujeito' },
    { codigo: 'complemento_do_adjetivo_como_modificador_apositivo' },
    { codigo: 'complemento_do_adjetivo_como_modificador_restritivo' },
    { codigo: 'complemento_do_nome_como_complemento_do_adjetivo' },
    { codigo: 'complemento_do_nome_como_modificador_apositivo' },
    { codigo: 'complemento_do_nome_como_modificador_restritivo' },
    { codigo: 'complemento_indireto_como_complemento_direto' },
    { codigo: 'complemento_indireto_como_complemento_obliquo' },
    { codigo: 'complemento_indireto_como_modificador_do_grupo_verbal' },
    { codigo: 'complemento_indireto_como_sujeito' },
    { codigo: 'complemento_obliquo_como_complemento_agente_da_passiva' },
    { codigo: 'complemento_obliquo_como_complemento_indireto' },
    { codigo: 'complemento_obliquo_como_sujeito' },
    { codigo: 'completiva_como_explicativa_adjetiva' },
    { codigo: 'concessiva_como_causal' },
    { codigo: 'concessiva_como_condicional' },
    { codigo: 'concessiva_como_temporal' },
    { codigo: 'conclusiva_como_causal' },
    { codigo: 'condicional_como_causal' },
    { codigo: 'condicional_como_concessiva' },
    { codigo: 'condicional_como_temporal' },
    { codigo: 'conector_verdadeiro_dado_como_falso' },
    { codigo: 'copulativa_como_adversativa' },
    { codigo: 'copulativa_como_conclusiva' },
    { codigo: 'copulativa_como_explicativa' },
    { codigo: 'elipse_como_expressao_nominal' },
    { codigo: 'explicativa_adjetiva_como_completiva' },
    { codigo: 'explicativa_adjetiva_como_relativa_substantiva' },
    { codigo: 'explicativa_adjetiva_como_restritiva' },
    { codigo: 'explicativa_como_adversativa' },
    { codigo: 'explicativa_como_causal' },
    { codigo: 'explicativa_como_conclusiva' },
    { codigo: 'explicativa_como_copulativa' },
    { codigo: 'expressao_nominal_como_elipse' },
    { codigo: 'expressao_nominal_como_pronominal' },
    { codigo: 'expressao_nominal_como_repeticao' },
    { codigo: 'final_como_causal' },
    { codigo: 'final_como_comparativa' },
    { codigo: 'final_como_consecutiva' },
    { codigo: 'funcao_verdadeira_dada_como_falsa' },
    { codigo: 'hiperonimia_como_hiponimia' },
    { codigo: 'hiperonimia_como_repeticao' },
    { codigo: 'hiperonimia_como_sinonimia' },
    { codigo: 'modificador_apositivo_como_complemento_do_adjetivo' },
    { codigo: 'modificador_de_frase_como_sujeito' },
    { codigo: 'modificador_do_grupo_verbal_como_complemento_direto' },
    { codigo: 'modificador_do_grupo_verbal_como_complemento_indireto' },
    { codigo: 'modificador_do_grupo_verbal_como_complemento_obliquo' },
    { codigo: 'modificador_do_grupo_verbal_como_modificador_de_frase' },
    { codigo: 'modificador_do_grupo_verbal_como_predicativo_do_complemento_direto' },
    { codigo: 'modificador_do_grupo_verbal_como_predicativo_do_sujeito' },
    { codigo: 'modificador_do_grupo_verbal_como_sujeito' },
    { codigo: 'modificador_do_grupo_verbal_como_vocativo' },
    { codigo: 'modificador_restritivo_como_complemento_do_adjetivo' },
    { codigo: 'modificador_restritivo_como_complemento_do_nome' },
    { codigo: 'modificador_restritivo_como_modificador_apositivo' },
    { codigo: 'ordem_do_antecedente_verdadeira_dada_como_falsa' },
    { codigo: 'par_de_funcoes_verdadeiro_dado_como_falso' },
    { codigo: 'predicativo_do_complemento_direto_como_complemento_direto' },
    { codigo: 'predicativo_do_complemento_direto_como_modificador_do_grupo_verbal' },
    { codigo: 'predicativo_do_complemento_direto_como_predicativo_do_sujeito' },
    { codigo: 'predicativo_do_sujeito_como_predicativo_do_complemento_direto' },
    { codigo: 'pronominal_como_elipse' },
    { codigo: 'pronominal_como_expressao_nominal' },
    { codigo: 'pronominal_como_repeticao' },
    { codigo: 'relativa_substantiva_como_completiva' },
    { codigo: 'relativa_substantiva_como_explicativa_adjetiva' },
    { codigo: 'relativa_substantiva_como_restritiva' },
    { codigo: 'repeticao_como_elipse' },
    { codigo: 'repeticao_como_expressao_nominal' },
    { codigo: 'repeticao_como_hiperonimia' },
    { codigo: 'repeticao_como_hiponimia' },
    { codigo: 'repeticao_como_pronominal' },
    { codigo: 'repeticao_como_sinonimia' },
    { codigo: 'sujeito_como_complemento_agente_da_passiva' },
    { codigo: 'sujeito_como_complemento_direto' },
    { codigo: 'sujeito_como_complemento_indireto' },
    { codigo: 'sujeito_como_complemento_obliquo' },
    { codigo: 'sujeito_como_modificador_de_frase' },
    { codigo: 'sujeito_como_modificador_do_grupo_verbal' },
    { codigo: 'sujeito_como_vocativo' },
    { codigo: 'sujeito_composto_como_sujeito_nulo_expletivo' },
    { codigo: 'sujeito_composto_como_sujeito_nulo_indeterminado' },
    { codigo: 'sujeito_composto_como_sujeito_nulo_subentendido' },
    { codigo: 'sujeito_composto_como_sujeito_simples' },
    { codigo: 'sujeito_nulo_expletivo_como_sujeito_composto' },
    { codigo: 'sujeito_nulo_expletivo_como_sujeito_nulo_indeterminado' },
    { codigo: 'sujeito_nulo_expletivo_como_sujeito_nulo_subentendido' },
    { codigo: 'sujeito_nulo_expletivo_como_sujeito_simples' },
    { codigo: 'sujeito_nulo_indeterminado_como_sujeito_composto' },
    { codigo: 'sujeito_nulo_indeterminado_como_sujeito_nulo_expletivo' },
    { codigo: 'sujeito_nulo_indeterminado_como_sujeito_nulo_subentendido' },
    { codigo: 'sujeito_nulo_indeterminado_como_sujeito_simples' },
    { codigo: 'sujeito_nulo_subentendido_como_sujeito_composto' },
    { codigo: 'sujeito_nulo_subentendido_como_sujeito_nulo_expletivo' },
    { codigo: 'sujeito_nulo_subentendido_como_sujeito_nulo_indeterminado' },
    { codigo: 'sujeito_nulo_subentendido_como_sujeito_simples' },
    { codigo: 'sujeito_simples_como_sujeito_composto' },
    { codigo: 'sujeito_simples_como_sujeito_nulo_expletivo' },
    { codigo: 'sujeito_simples_como_sujeito_nulo_indeterminado' },
    { codigo: 'sujeito_simples_como_sujeito_nulo_subentendido' },
    { codigo: 'temporal_como_causal' },
    { codigo: 'temporal_como_concessiva' },
    { codigo: 'temporal_como_condicional' },
    { codigo: 'tipo_de_anafora_verdadeiro_dado_como_falso' },
    { codigo: 'tipo_de_sujeito_verdadeiro_dado_como_falso' },
    { codigo: 'vocativo_como_modificador_de_frase' },
    { codigo: 'vocativo_como_modificador_do_grupo_verbal' },
    { codigo: 'vocativo_como_sujeito' },
  ];
  void CODIGOS_ESCRITOS;
})();
