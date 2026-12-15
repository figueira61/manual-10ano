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
            const A_ = afirmaveis(ctx);
            const a = A_[semente % A_.length];
            const verdadeira = Math.floor(semente / A_.length) % 2 === 0;
            const cand = E.filter((e) => !e.soEscolha && (verdadeira ? verdVf(e) && e.certo === a : e.certo !== a && distVf(e).includes(a)));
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
  const F = {
    suj: 'sujeito', voc: 'vocativo', mf: 'modificador de frase', cd: 'complemento direto', ci: 'complemento indireto', obl: 'complemento oblíquo',
    ag: 'complemento agente da passiva', ps: 'predicativo do sujeito', pcd: 'predicativo do complemento direto', mgv: 'modificador do grupo verbal',
    cn: 'complemento do nome', ca: 'complemento do adjetivo', mr: 'modificador do nome restritivo', ma: 'modificador do nome apositivo',
  };
  const GLOSA_F = {
    'sujeito': 'concorda com o verbo em pessoa e número',
    'vocativo': 'nomeia quem ouve, entre vírgulas',
    'modificador de frase': 'comenta a frase toda',
    'complemento direto': 'substitui-se por «o» ou «a»',
    'complemento indireto': 'substitui-se por «lhe»',
    'complemento oblíquo': 'o verbo exige a preposição',
    'complemento agente da passiva': 'passa a sujeito na ativa',
    'predicativo do sujeito': 'concorda com o sujeito',
    'predicativo do complemento direto': 'concorda com ele',
    'modificador do grupo verbal': 'pode ser eliminado',
    'complemento do nome': 'selecionado pelo nome',
    'complemento do adjetivo': 'o adjetivo pede-o',
    'modificador do nome restritivo': 'sem vírgulas',
    'modificador do nome apositivo': 'entre vírgulas',
  };
  const ART = { 'sujeito': 'o', 'vocativo': 'o', 'modificador de frase': 'o' };
  void ART;
  // Cada contexto é um grupo de 4 confusões reais. Os distratores são sempre os outros 3 do grupo, por isso nenhuma opção só aparece
  // com certas outras (o conjunto de opções não aponta a resposta).
  const CTX_F = {
    complemento: [F.cd, F.ci, F.obl, F.mgv],
    predicativo: [F.ps, F.pcd, F.cd, F.mgv],
    frase: [F.suj, F.voc, F.mf, F.mgv],
    passiva: [F.ag, F.suj, F.obl, F.cd],
    grupo: [F.cn, F.ca, F.mr, F.ma],
  };
  // Alvos que ficam fora, cada um com a razão: «muito» (O Pedro tem estudado muito) responde a «Quanto?», e a página só dá «Quando?»,
  // «Onde?» e «Como?» como critério do modificador do grupo verbal; fica por isso entre o modificador do grupo verbal e o de frase.
  const ALVO_FORA = ['muito'];
  const passiva = (fr) => fr.constituintes.some((k) => k.funcao === F.ag);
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
    certo: k.funcao, elig: CTX_F[ctx].filter((x) => x !== k.funcao), fr, k, alvo, marcada: m, materia: fr.texto, attrs: {}, dados: { id: fr.id, alvo },
  }));
  const textoF = (ctx, v) => cap(v) + ' (' + GLOSA_F[v] + ')';
  const explicaErroF = (ctx, e, d) => cap(d) + ': ' + minus(dFun(d)) + ' Aqui, «' + e.alvo + '» é ' + e.certo + '. ' + e.k.teste;
  const aplicaF = (ctx, e) => ['Aplicar o teste', 'Em «' + e.alvo + '»: ' + e.k.teste];

  registarClasse({
    subtema: 'funcoes-sintaticas', tipo: 'funcao', nome: 'Função sintática do constituinte destacado',
    formatos: ['escolha', 'vf'], contextos: Object.keys(CTX_F),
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
    'mr-ma': [F.mr, F.ma], 'cn-mr': [F.cn, F.mr],
  };
  registarClasse({
    subtema: 'funcoes-sintaticas', tipo: 'par', nome: 'Distinguir funções que se confundem',
    formatos: ['vf'], contextos: Object.keys(PARES),
    entradas(ctx) {
      const [a, b] = PARES[ctx];
      const interno = ctx === 'mr-ma' || ctx === 'cn-mr';
      const r = [];
      for (const fr of P().frases) {
        const todos = interno ? fr.constituintes.flatMap((k) => k.internos || []) : fr.constituintes;
        for (const k of todos) {
          if (k.ambiguo || ![a, b].includes(k.funcao)) continue;
          const alvo = semPont(k.t);
          if (ALVO_FORA.includes(alvo)) continue;
          const m = marca(fr.texto, alvo);
          if (m) r.push({ certo: k.funcao, elig: [a, b].filter((x) => x !== k.funcao), fr, k, alvo, marcada: m, materia: fr.texto, attrs: {}, dados: { id: fr.id, alvo } });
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
    [T.cop]: 'junta duas ideias', [T.adv]: 'opõe duas ideias', [T.dis]: 'dá uma alternativa', [T.con]: 'a conclusão do que se disse',
    [T.exp]: 'justifica o que se disse',
    [T.comp]: 'completa o verbo', [T.rel]: 'não tem antecedente', [T.res]: 'sem vírgula', [T.aex]: 'entre vírgulas',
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
    [T.aex]: 'A explicativa vem entre vírgulas e só acrescenta uma informação sobre o antecedente.',
    [T.cau]: 'Nela, a subordinada exprime a consequência; na causal, a subordinada exprime a causa.',
    [T.cns]: 'Nela, a subordinada exprime a consequência; na causal, a subordinada exprime a causa.',
  };
  const CRIT_ADV = 'Fazem o papel de um advérbio: indicam a causa, o fim, o tempo, a concessão, a condição, a consequência ou a comparação em relação à subordinante.';
  const critT = (t) => CRIT_T[t] || CRIT_ADV;
  // Passo do critério: o que a página diz do conector (consecutivas: «tão … que»).
  const DICA_T = {
    [T.cns]: 'A consecutiva vem quase sempre com uma palavra de intensidade na subordinante, o correlativo: «tão … que», «tanto … que» ou «tal … que».',
  };

  // Orações com locução verbal que inclui um infinitivo saem dos itens (não aparece nenhuma oração não finita).
  const temLocucao = (c) => c.oracoes.some((q) => /\s/.test(q.verbo));
  // c03 («Chegámos a casa e jantámos logo»): «logo» é advérbio de tempo, mas a página lista «logo» como conector conclusivo.
  const FORA_ORACOES = ['c03'];
  const complexasBoas = () => P().complexas.filter((c) => !temLocucao(c) && !FORA_ORACOES.includes(c.id));
  const CTX_T = {
    coordenadas: [T.cop, T.adv, T.dis, T.con, T.exp],
    subordinadas: [T.comp, T.rel, T.res, T.aex],
    'adverbiais-a': [T.cau, T.fin, T.cns, T.cmp],
    'adverbiais-b': [T.tem, T.cce, T.cnd, T.cau],
    pares: [T.exp, T.cau, T.con, T.cns],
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
  const explicaErroT = (ctx, e, d) => cap(d) + ': ' + GLOSA_T[d] + '. Aqui, «' + e.alvo + '» é ' + e.certo + ' (conector «' + e.q.conector + '»): ' + GLOSA_T[e.certo] + '. '
    + (CRIT_T[e.certo] || '') + (DICA_T[e.certo] ? ' ' + DICA_T[e.certo] : '');
  const aplicaConector = (e) => ['Aplicar o critério', 'A oração «' + e.alvo + '» é ' + e.certo + ': o conector é «' + e.q.conector + '»'
    + (DICA_T[e.certo] ? ', com «tão … que» (ou «tanto … que»). ' + DICA_T[e.certo] : '.')];
  const textoT = (ctx, v) => cap(v) + ' (' + GLOSA_T[v] + ')';
  const eT = (ctx) => clausulas(CTX_T[ctx]).map((x) => ({
    certo: x.q.tipo, elig: CTX_T[ctx].filter((t) => t !== x.q.tipo), c: x.c, q: x.q, alvo: x.alvo, marcada: x.marcada, materia: x.c.texto, attrs: {},
    dados: { id: x.c.id, alvo: x.alvo },
  }));

  registarClasse({
    subtema: 'oracoes', tipo: 'classificacao', nome: 'Classificação da oração destacada',
    formatos: ['escolha', 'vf'], contextos: Object.keys(CTX_T),
    entradas: eT,
    texto: textoT,
    valores: (ctx) => CTX_T[ctx],
    enunciado: (ctx, e) => 'Em «' + e.marcada + '», como se classifica a oração destacada?',
    vfEnunciado: (ctx, e, a) => 'Em «' + e.marcada + '», a oração destacada é ' + nomeT(a) + '.',
    criterio: (ctx, e) => ['Como se reconhece: ' + e.certo, critT(e.certo)],
    aplica: (ctx, e) => aplicaConector(e),
    explicaCerto: (ctx, e) => 'A oração «' + e.alvo + '» é ' + e.certo + ' (conector «' + e.q.conector + '»).',
    explicaErro: explicaErroT,
    codigo: (ctx, e, d) => codPar(e.certo, d),
    codigoVerdadeira: () => 'classificacao_verdadeira_dada_como_falsa',
    recalcula: (ctx, dados) => P().classeDe(dados.id, dados.alvo),
    elegivel: (ctx, dados, x) => CTX_T[ctx].includes(x),
    passoVer: () => 'Procurar a oração na análise da frase',
  });

  // ---------------------------------------------------------------- conector e valor (só V/F: o conector destacado e o tipo da oração que introduz)
  const CTX_C = {
    coordenadas: [T.cop, T.adv, T.dis, T.con, T.exp],
    subordinadas: [T.comp, T.rel, T.res, T.aex],
    adverbiais: [T.cau, T.fin, T.tem, T.cce, T.cnd, T.cns, T.cmp],
  };
  registarClasse({
    subtema: 'oracoes', tipo: 'conector', nome: 'Conector e tipo de oração que introduz',
    formatos: ['vf'], contextos: Object.keys(CTX_C),
    entradas(ctx) {
      const r = [];
      for (const c of complexasBoas()) for (const q of c.oracoes) {
        if (q.conector === null || !CTX_C[ctx].includes(q.tipo)) continue;
        // o conector abre a oração e ocorre uma só vez na frase (como palavra ou expressão)
        if (!q.t.toLowerCase().startsWith(q.conector.toLowerCase()) || contaPalavra(c.texto, q.conector) !== 1) continue;
        const i = c.texto.indexOf(q.t);
        const conector = q.t.slice(0, q.conector.length);
        const marcada = c.texto.slice(0, i) + '**' + conector + '**' + c.texto.slice(i + conector.length);
        r.push({ certo: q.tipo, elig: CTX_C[ctx].filter((t) => t !== q.tipo), c, q, alvo: semPont(q.t), conector, marcada, materia: c.texto, attrs: {}, dados: { id: c.id, alvo: semPont(q.t) } });
      }
      return r;
    },
    texto: (ctx, v) => cap(v),
    valores: (ctx) => CTX_C[ctx],
    vfEnunciado: (ctx, e, a) => 'Em «' + e.marcada + '», o conector destacado introduz ' + nomeT(a) + '.',
    criterio: (ctx, e) => ['Como se reconhece: ' + e.certo, critT(e.certo)],
    aplica: (ctx, e) => ['Ligar o conector à oração', 'O conector «' + e.conector + '» introduz a oração «' + e.alvo + '», que é ' + e.certo + (DICA_T[e.certo] ? ', com «tão … que» (ou «tanto … que»). ' + DICA_T[e.certo] : '.')],
    explicaCerto: (ctx, e) => 'O conector «' + e.conector + '» introduz a oração «' + e.alvo + '», que é ' + e.certo + '.',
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
  // para não deixar adivinhar pelo tamanho.
  const NUM = { 3: 'Três', 4: 'Quatro', 5: 'Cinco', 6: 'Seis' };
  const VALS_N = [3, 4, 5, 6];
  const textoN = (v) => NUM[v] + ' orações.';
  const primeiraOk = (c) => {
    const a = c.oracoes[0];
    const b = c.oracoes[1];
    return a.conector === null && !/substantiva|consecutiva|comparativa/.test(b.tipo) && !/\s/.test(a.verbo);
  };
  const fragmento = (c) => c.oracoes[0].t.replace(/[,;]$/, '') + '.';
  const partesN = () => {
    const bons = complexasBoas();
    return {
      inteiras: bons.filter((c) => !/,/.test(c.texto)).map((c) => ({ id: c.id, n: 'inteira', texto: c.texto })),
      primeiras: bons.filter((c) => primeiraOk(c) && !/,/.test(fragmento(c))).map((c) => ({ id: c.id, n: 'primeira', texto: fragmento(c) })),
    };
  };
  // só entram frases sem vírgulas (o número de vírgulas não aponta a resposta); o comprimento do texto cai sempre numa de 4 faixas de 5 letras, sorteada antes e igual para todos os números: o tamanho não aponta a resposta
const FAIXAS_N = [74, 79, 84];
  const contaN = (partes) => partes.reduce((s, p) => s + (p.n === 'inteira' ? P().contarOracoes(p.id) : 1), 0);
  const verbosDe = (p) => { const c = P().complexas.find((x) => x.id === p.id); return p.n === 'inteira' ? c.oracoes.map((q) => q.verbo) : [c.oracoes[0].verbo]; };
  const defN = registar({
    subtema: 'oracoes', tipo: 'numero', nome: 'Número de orações de um texto', formatos: ['escolha'], contextos: ['texto'], nOpcoes: 4,
    gerar(semente, { rng }) {
      const v = VALS_N[semente % VALS_N.length];
      const faixa = FAIXAS_N[inteiro(rng, 0, FAIXAS_N.length - 1)];
      const { inteiras, primeiras } = partesN();
      const uma = () => {
        // três frases em todos os textos (o número de frases não aponta a resposta): v - 3 são complexas inteiras (2 orações) e as outras,
        // a primeira oração de uma complexa (1 oração)
        const cheias = v - 3;
        const ids = new Set();
        const partes = [];
        const tipos = baralhar(rng, [0, 1, 2].map((i) => (i < cheias ? 'inteira' : 'primeira')));
        for (const t of tipos) {
          const p = escolher(rng, t === 'inteira' ? inteiras : primeiras);
          if (ids.has(p.id)) return null;
          ids.add(p.id);
          partes.push(p);
        }
        const texto = partes.map((p) => p.texto).join(' ');
        if (texto.length < faixa || texto.length >= faixa + 5) return null;
        const enunciado = 'Quantas orações tem o texto «' + texto + '»?';
        const ds = baralhar(rng, VALS_N.filter((x) => x !== v));
        const textos = [v].concat(ds).map(textoN);
        if (!opcoesBoas(textos, enunciado)) return null;
        const verbos = partes.map((p, i) => 'frase ' + (i + 1) + ': ' + lista(verbosDe(p)) + ' (' + verbosDe(p).length + (verbosDe(p).length === 1 ? ' oração)' : ' orações)'));
        const erros = ds.map((d) => ({
          codigo: d < v ? 'oracoes_contadas_a_menos' : 'oracoes_contadas_a_mais', texto: textoN(d),
          explicacao: 'Escolheste «' + semPonto(textoN(d)) + '». ' + (d < v ? 'Faltou contar um verbo: ' : 'Contaste mais do que os verbos: ') + 'cada oração tem um verbo, e há ' + v + ' verbos, por isso ' + v + ' orações (' + verbos.join('; ') + ').',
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
  soLeitura(defN, 'codigos', () => ['oracoes_contadas_a_menos', 'oracoes_contadas_a_mais']);

  // ================================================================ coesao-anafora
  // Fora de todos os itens: «habitação» é sinónimo de «casa» para o corpus, mas, mais geral, também serviria à hiperonímia.
  const AN_FORA = { 'an-sin-3': '«habitação» podia passar por hiperónimo de «casa»' };
  // Fora do gerador do antecedente: o antecedente não é nem o sujeito nem o complemento direto da primeira frase («Na praça havia um
  // mercado», «Chegou um comboio atrasado»: sujeito posposto).
  const ROLE_FORA = { 'an-rep-1': 1, 'an-rep-3': 1 };
  const anas = () => P().anaforas.filter((a) => !a.catafora);
  const unica = (a) => contaPalavra(a.texto, a.expressao) === 1;
  const primeiraFrase = (a) => semPont(a.texto.split(/(?<=[.?!])\s+/)[0]);
  const ROLES = ['sujeito', 'complemento', 'frase'];
  const GLOSA_R = { sujeito: 'O sujeito da primeira frase (concorda com o verbo)', complemento: 'O complemento direto da primeira frase (sem preposição)', frase: 'A primeira frase toda (o facto que ela conta)' };
  const NOME_R = { sujeito: 'o sujeito da primeira frase', complemento: 'o complemento direto da primeira frase', frase: 'a primeira frase toda' };
  const papel = (a) => (a.antecedente === primeiraFrase(a) ? 'frase' : a.texto.startsWith(a.antecedente) ? 'sujeito' : 'complemento');
  const CRIT_ANA = 'A anáfora é a expressão que retoma algo que já foi dito; aquilo que ela retoma chama-se antecedente.';
  const anaMarca = (a) => marca(a.texto, a.expressao);

  registarClasse({
    subtema: 'coesao-anafora', tipo: 'antecedente', nome: 'Antecedente de uma expressão anafórica',
    formatos: ['escolha', 'vf'], nOpcoes: 3,
    entradas() {
      return anas().filter((a) => !AN_FORA[a.id] && !ROLE_FORA[a.id] && unica(a)).map((a) => ({
        certo: papel(a), elig: ROLES.filter((r) => r !== papel(a)), a, marcada: anaMarca(a), materia: a.texto + ' ' + a.antecedente, attrs: {}, dados: { id: a.id },
      }));
    },
    texto: (ctx, v) => GLOSA_R[v],
    valores: () => ROLES,
    enunciado: (ctx, e) => 'Em «' + e.marcada + '», o que retoma a expressão destacada?',
    vfEnunciado: (ctx, e, a) => 'Em «' + e.marcada + '», a expressão destacada retoma ' + NOME_R[a] + '.',
    criterio: () => ['O que é uma anáfora', CRIT_ANA],
    aplica: (ctx, e) => ['Encontrar o antecedente', 'A expressão «' + e.a.expressao + '» retoma «' + e.a.antecedente + '», que é ' + NOME_R[e.certo] + '.'],
    explicaCerto: (ctx, e) => 'A expressão «' + e.a.expressao + '» retoma «' + e.a.antecedente + '», que é ' + NOME_R[e.certo] + '.',
    explicaErro: (ctx, e, d) => 'A expressão «' + e.a.expressao + '» retoma «' + e.a.antecedente + '», que é ' + NOME_R[e.certo] + ', e não ' + NOME_R[d] + '.',
    codigo: (ctx, e, d) => 'antecedente_' + e.certo + '_como_' + d,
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
    aplica: (ctx, e) => ['Comparar com o antecedente', 'A expressão «' + e.a.expressao + '» retoma «' + e.a.antecedente + '»: é ' + NOME_A[e.certo] + '.'],
    explicaCerto: (ctx, e) => 'A expressão «' + e.a.expressao + '» retoma «' + e.a.antecedente + '»: é ' + NOME_A[e.certo] + '.',
    explicaErro: (ctx, e, d) => 'Na ' + NOME_A[d] + ': ' + CRIT_A[d] + '. Aqui «' + e.a.expressao + '» retoma «' + e.a.antecedente + '» e é ' + NOME_A[e.certo] + ': ' + CRIT_A[e.certo] + '.',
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
      : 'Em «' + e.marcada + '», o antecedente da expressão destacada vem ' + a + ' dela.'),
    criterio: (ctx, e) => (e.certo === 'catáfora' || e.certo === 'depois'
      ? ['Catáfora', 'Na catáfora, a expressão antecipa uma referência que só aparece depois, ao contrário da anáfora, que retoma o que veio antes.']
      : ['O que é uma anáfora', CRIT_ANA]),
    aplica: (ctx, e) => ['Situar o antecedente', 'O antecedente «' + e.a.antecedente + '» vem ' + direcao(e.a) + ' de «' + e.a.expressao + '»: é ' + (direcao(e.a) === 'antes' ? 'uma anáfora' : 'uma catáfora') + '.'],
    explicaCerto: (ctx, e) => 'O antecedente «' + e.a.antecedente + '» vem ' + direcao(e.a) + ' de «' + e.a.expressao + '»: é ' + (direcao(e.a) === 'antes' ? 'uma anáfora' : 'uma catáfora') + '.',
    explicaErro: (ctx, e) => 'O antecedente «' + e.a.antecedente + '» vem ' + direcao(e.a) + ' de «' + e.a.expressao + '»: é ' + (direcao(e.a) === 'antes' ? 'uma anáfora' : 'uma catáfora') + '.',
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
    { codigo: 'adversativa_como_conclusiva' },
    { codigo: 'adversativa_como_copulativa' },
    { codigo: 'adversativa_como_disjuntiva' },
    { codigo: 'adversativa_como_explicativa' },
    { codigo: 'anafora_como_catafora' },
    { codigo: 'anafora_ou_catafora_verdadeira_dada_como_falsa' },
    { codigo: 'antecedente_antes_como_depois' },
    { codigo: 'antecedente_complemento_como_frase' },
    { codigo: 'antecedente_complemento_como_sujeito' },
    { codigo: 'antecedente_depois_como_antes' },
    { codigo: 'antecedente_frase_como_complemento' },
    { codigo: 'antecedente_frase_como_sujeito' },
    { codigo: 'antecedente_sujeito_como_complemento' },
    { codigo: 'antecedente_sujeito_como_frase' },
    { codigo: 'antecedente_verdadeiro_dado_como_falso' },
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
    { codigo: 'comparativa_como_concessiva' },
    { codigo: 'comparativa_como_condicional' },
    { codigo: 'comparativa_como_consecutiva' },
    { codigo: 'comparativa_como_final' },
    { codigo: 'comparativa_como_temporal' },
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
    { codigo: 'complemento_obliquo_como_complemento_agente_da_passiva' },
    { codigo: 'complemento_obliquo_como_complemento_indireto' },
    { codigo: 'complemento_obliquo_como_sujeito' },
    { codigo: 'completiva_como_explicativa_adjetiva' },
    { codigo: 'concessiva_como_causal' },
    { codigo: 'concessiva_como_comparativa' },
    { codigo: 'concessiva_como_condicional' },
    { codigo: 'concessiva_como_consecutiva' },
    { codigo: 'concessiva_como_final' },
    { codigo: 'concessiva_como_temporal' },
    { codigo: 'conclusiva_como_causal' },
    { codigo: 'conclusiva_como_consecutiva' },
    { codigo: 'conclusiva_como_disjuntiva' },
    { codigo: 'condicional_como_causal' },
    { codigo: 'condicional_como_comparativa' },
    { codigo: 'condicional_como_concessiva' },
    { codigo: 'condicional_como_consecutiva' },
    { codigo: 'condicional_como_final' },
    { codigo: 'condicional_como_temporal' },
    { codigo: 'conector_verdadeiro_dado_como_falso' },
    { codigo: 'consecutiva_como_concessiva' },
    { codigo: 'consecutiva_como_conclusiva' },
    { codigo: 'consecutiva_como_condicional' },
    { codigo: 'consecutiva_como_explicativa' },
    { codigo: 'consecutiva_como_temporal' },
    { codigo: 'copulativa_como_adversativa' },
    { codigo: 'copulativa_como_conclusiva' },
    { codigo: 'copulativa_como_disjuntiva' },
    { codigo: 'copulativa_como_explicativa' },
    { codigo: 'disjuntiva_como_adversativa' },
    { codigo: 'disjuntiva_como_conclusiva' },
    { codigo: 'disjuntiva_como_copulativa' },
    { codigo: 'disjuntiva_como_explicativa' },
    { codigo: 'elipse_como_expressao_nominal' },
    { codigo: 'explicativa_adjetiva_como_completiva' },
    { codigo: 'explicativa_adjetiva_como_relativa_substantiva' },
    { codigo: 'explicativa_adjetiva_como_restritiva' },
    { codigo: 'explicativa_como_adversativa' },
    { codigo: 'explicativa_como_causal' },
    { codigo: 'explicativa_como_conclusiva' },
    { codigo: 'explicativa_como_consecutiva' },
    { codigo: 'explicativa_como_copulativa' },
    { codigo: 'explicativa_como_disjuntiva' },
    { codigo: 'expressao_nominal_como_elipse' },
    { codigo: 'expressao_nominal_como_pronominal' },
    { codigo: 'expressao_nominal_como_repeticao' },
    { codigo: 'final_como_causal' },
    { codigo: 'final_como_comparativa' },
    { codigo: 'final_como_concessiva' },
    { codigo: 'final_como_condicional' },
    { codigo: 'final_como_consecutiva' },
    { codigo: 'final_como_temporal' },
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
    { codigo: 'temporal_como_comparativa' },
    { codigo: 'temporal_como_concessiva' },
    { codigo: 'temporal_como_condicional' },
    { codigo: 'temporal_como_consecutiva' },
    { codigo: 'temporal_como_final' },
    { codigo: 'tipo_de_anafora_verdadeiro_dado_como_falso' },
    { codigo: 'tipo_de_sujeito_verdadeiro_dado_como_falso' },
    { codigo: 'vocativo_como_modificador_de_frase' },
    { codigo: 'vocativo_como_modificador_do_grupo_verbal' },
    { codigo: 'vocativo_como_sujeito' },
  ];
  void CODIGOS_ESCRITOS;
})();
