globalThis.Manual = globalThis.Manual || {};

// Geradores de Biologia e Geologia — Geologia, tema «Geologia e métodos» (conteudos/bg/geologia-metodos.js).
// Subtemas: subsistemas, ciclo-rochas, raciocinio-tempo, tectonica (ids <subtema>-<tipo>).
//
// Dois tipos de gerador (spec §7):
// - numéricos (datação e taxa de expansão), com valores só de Manual.dadosGeologia e cálculos de Manual.geologia;
// - de corpus, com situações escritas à mão. Cada situação tem a sua fonte de verdade (campo certo) e ainda os
//   atributos de que a verificação independente (regra 5) deduz a resposta por outro caminho: a natureza do que intervém
//   (subsistemas), as trocas de matéria (sistemas), as propriedades da amostra de mão (chave de identificação), as
//   etapas do ciclo (processo), o tempo e a área de vida do fóssil, etc.
//
// Regra 18 (não se adivinha pela forma). As opções de escolha são sempre um conjunto que não depende de qual é a certa:
// - grelha 2 × 2 de duas situações binárias (cada uma com o valor certo e o da confusão típica), com o corpus
//   espelhado (cada confusão aparece nos dois sentidos), ou
// - um vocabulário fixo de 4 opções (ou 5, com uma omitida ao acaso), com as respostas equilibradas no corpus.
// Assim, a probabilidade de cada opção mostrada ser a certa é a mesma para todas (≈ 1/4), seja qual for o adivinho
// que só olha para as opções. Os textos de cada vocabulário têm comprimentos parecidos (0,8 a 1,25 da média) e o
// mesmo padrão de frase.
//
// Datação sem logaritmos (spec §9.2): n inteiro de 1 a 5; com o ⁴⁰K (ramificado: também dá ⁴⁰Ca) e com o ¹⁴C só a fração
// de pai; o ⁸⁷Rb não entra (com n ≥ 1 daria mais do que a idade da Terra). Nunca se pedem idades exatas de limites da
// escala do tempo (a carta da ICS e os manuais diferem; p. ex. a base do Cretácico, 143,1 ou 145 Ma).
// Manual.dadosGeologia e Manual.geologia só são lidos dentro de gerar (carregam depois deste ficheiro).
(function () {
  const G = Manual.geradores;
  const A = G.ajudas;
  const Geo = () => Manual.geologia;
  const D = () => Manual.dadosGeologia;
  const inteiro = (rng, a, b) => Manual.aleatorio.inteiro(rng, a, b);
  const escolher = (rng, l) => l[inteiro(rng, 0, l.length - 1)];
  const tentar = (construir) => A.tentar(construir, 'geologia-metodos');
  const maiuscula = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  const txt = (s) => '\\text{' + s + '}';

  function registar(def) {
    return G.registar(Object.assign({ disciplina: 'bg', tema: 'geologia-metodos', id: def.subtema + '-' + def.tipo }, def));
  }

  // Todos os códigos de erro deste ficheiro, por gerador (a leitura estática dos testes de códigos e do snapshot do
  // painel só vê «codigo: '…'»; muitos códigos daqui são escolhidos em tabelas).
  const CODIGOS = [
    { codigo: 'incluiu_a_geosfera_sem_intervir' }, { codigo: 'incluiu_a_atmosfera_sem_intervir' }, { codigo: 'incluiu_a_hidrosfera_sem_intervir' }, { codigo: 'incluiu_a_biosfera_sem_intervir' }, { codigo: 'trocou_os_dois_subsistemas_da_interacao' }, { codigo: 'nao_reconheceu_a_interacao' },
    { codigo: 'geosfera_como_biosfera' }, { codigo: 'biosfera_como_geosfera' }, { codigo: 'atmosfera_como_biosfera' }, { codigo: 'biosfera_como_atmosfera' }, { codigo: 'hidrosfera_como_biosfera' }, { codigo: 'biosfera_como_hidrosfera' }, { codigo: 'atmosfera_como_hidrosfera' }, { codigo: 'hidrosfera_como_atmosfera' }, { codigo: 'hidrosfera_como_geosfera' }, { codigo: 'geosfera_como_hidrosfera' }, { codigo: 'atmosfera_como_geosfera' }, { codigo: 'geosfera_como_atmosfera' }, { codigo: 'errou_os_dois_elementos' },
    { codigo: 'aberto_como_fechado' }, { codigo: 'fechado_como_aberto' }, { codigo: 'trocou_aberto_com_fechado' },
    { codigo: 'marmore_como_calcario' }, { codigo: 'calcario_como_marmore' }, { codigo: 'marmore_como_quartzito' }, { codigo: 'quartzito_como_marmore' }, { codigo: 'granito_como_gnaisse' }, { codigo: 'gnaisse_como_granito' }, { codigo: 'arenito_como_conglomerado' }, { codigo: 'conglomerado_como_arenito' }, { codigo: 'arenito_como_quartzito' }, { codigo: 'quartzito_como_arenito' }, { codigo: 'xisto_como_argilito' }, { codigo: 'argilito_como_xisto' }, { codigo: 'basalto_como_argilito' }, { codigo: 'argilito_como_basalto' }, { codigo: 'errou_as_duas_amostras' },
    { codigo: 'trocou_o_processo_pela_cristalizacao' }, { codigo: 'trocou_o_processo_pela_meteorizacao' }, { codigo: 'trocou_o_processo_pela_diagenese' }, { codigo: 'trocou_o_processo_pelo_metamorfismo' }, { codigo: 'trocou_o_processo_pela_fusao' }, { codigo: 'nao_reconheceu_o_processo' },
    { codigo: 'intrusiva_como_extrusiva' }, { codigo: 'extrusiva_como_intrusiva' }, { codigo: 'trocou_intrusiva_com_extrusiva' },
    { codigo: 'inverteu_o_principio_da_intersecao' }, { codigo: 'inverteu_o_principio_da_inclusao' }, { codigo: 'inverteu_o_principio_da_sobreposicao' }, { codigo: 'rejeitou_uma_relacao_de_idade_correta' }, { codigo: 'tomou_um_corte_por_sobreposicao' }, { codigo: 'tomou_a_sobreposicao_por_um_corte' }, { codigo: 'tomou_um_corte_por_inclusao' }, { codigo: 'errou_as_duas_relacoes_de_idade' },
    { codigo: 'usou_o_denominador_como_numero_de_meias_vidas' }, { codigo: 'multiplicou_a_meia_vida_pela_fracao_de_pai' }, { codigo: 'usou_a_razao_filho_pai_como_numero_de_meias_vidas' }, { codigo: 'dividiu_a_meia_vida_pelo_numero_de_meias_vidas' }, { codigo: 'contou_uma_meia_vida_a_mais' },
    { codigo: 'fossil_de_idade_como_facies' }, { codigo: 'fossil_de_facies_como_idade' }, { codigo: 'trocou_fossil_de_idade_com_facies' }, { codigo: 'datacao_relativa_como_numerica' }, { codigo: 'datacao_numerica_como_relativa' }, { codigo: 'trocou_datacao_relativa_com_numerica' }, { codigo: 'interpretou_como_agua_pouco_funda' }, { codigo: 'interpretou_como_lama_que_secou' }, { codigo: 'interpretou_como_mar_quente' }, { codigo: 'interpretou_como_erupcao_submarina' }, { codigo: 'interpretou_como_glaciar' }, { codigo: 'nao_aplicou_o_atualismo' },
    { codigo: 'situou_no_proterozoico' }, { codigo: 'situou_no_paleozoico' }, { codigo: 'situou_no_mesozoico' }, { codigo: 'situou_no_cenozoico' }, { codigo: 'nao_situou_o_acontecimento' },
    { codigo: 'tomou_o_limite_por_divergente' }, { codigo: 'tomou_o_limite_por_subduccao' }, { codigo: 'tomou_o_limite_por_colisao' }, { codigo: 'tomou_o_limite_por_transformante' }, { codigo: 'nao_reconheceu_o_tipo_de_limite' },
    { codigo: 'deu_km_por_ma_como_cm_por_ano' }, { codigo: 'somou_os_dois_lados_da_dorsal' }, { codigo: 'deu_a_velocidade_de_um_so_lado' }, { codigo: 'tratou_cm_por_ano_como_km_por_ma' }, { codigo: 'usou_a_abertura_total_como_velocidade_de_um_lado' },
    { codigo: 'classificou_como_argumento_morfologico' }, { codigo: 'classificou_como_argumento_paleontologico' }, { codigo: 'classificou_como_argumento_litologico' }, { codigo: 'classificou_como_argumento_paleoclimatico' }, { codigo: 'nao_reconheceu_o_tipo_de_argumento' }, { codigo: 'prova_da_deriva_como_da_expansao' }, { codigo: 'prova_da_expansao_como_da_deriva' }, { codigo: 'trocou_deriva_com_expansao' },
  ].map((c) => c.codigo);

  // ---------------------------------------------------------------- números em texto
  const dec = (x) => String(x).replace('.', ',');
  // inteiros com espaço nos milhares a partir de 10 000 (como no texto da página)
  const milhares = (v) => (Math.abs(v) >= 10000 ? String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : String(v));
  const numTxt = (v) => (Number.isInteger(v) ? milhares(v) : dec(v));
  // notação científica em LaTeX (1{,}25 \times 10^{9}), mantissa com até 4 algarismos
  function cient(x) {
    let e = Math.floor(Math.log10(x));
    let m = Number((x / 10 ** e).toPrecision(4));
    if (m >= 10) { m /= 10; e += 1; }
    return A.tex(m, 3) + ' \\times 10^{' + e + '}';
  }
  const anosTxt = (v) => (v < 1e6 ? milhares(v) + ' anos' : '$' + cient(v) + '$ anos');

  // ---------------------------------------------------------------- escolha: grelha 2 × 2 e V/F de uma situação
  // Uma situação do corpus tem: id, texto, certo (fonte de verdade) e errado (a confusão típica).
  // cfg: texto(v1, v2) da opção; parte(k, s) explica o erro na situação k (0 ou 1); codigo(s) do erro de uma situação;
  // codigoDuplo(s1, s2) do erro nas duas; verificar(s) dá o valor certo pelo método independente.
  function grelha(rng, ex, s1, s2, cfg) {
    const certo = [s1.certo, s2.certo];
    const conf = [s1.errado, s2.errado];
    const erros = [];
    for (const m1 of [certo[0], conf[0]]) for (const m2 of [certo[1], conf[1]]) {
      const e1 = m1 !== certo[0], e2 = m2 !== certo[1];
      if (!e1 && !e2) continue;
      const texto = cfg.texto(m1, m2);
      const partes = [e1 ? cfg.parte(0, s1) : '', e2 ? cfg.parte(1, s2) : ''].filter(Boolean);
      erros.push({
        codigo: e1 && e2 ? cfg.codigoDuplo(s1, s2) : cfg.codigo(e1 ? s1 : s2),
        texto,
        explicacao: 'Escolheste «' + texto.replace(/\.$/, '') + '». ' + partes.join(' '),
      });
    }
    return A.fecharTexto(rng, ex, cfg.texto(certo[0], certo[1]), erros, cfg.texto(cfg.verificar(s1), cfg.verificar(s2)));
  }

  // Duas situações diferentes, equilibradas pelo valor certo (cada valor com a mesma probabilidade).
  function porValor(rng, corpus) {
    const valores = [...new Set(corpus.map((e) => JSON.stringify(e.certo)))];
    const v = escolher(rng, valores);
    return escolher(rng, corpus.filter((e) => JSON.stringify(e.certo) === v));
  }
  function duas(rng, corpus) {
    const s1 = porValor(rng, corpus);
    let s2 = porValor(rng, corpus);
    for (let i = 0; i < 50 && s2.id === s1.id; i++) s2 = porValor(rng, corpus);
    return s2.id === s1.id ? null : [s1, s2];
  }

  // V/F de uma situação: metade das vezes a afirmação diz o valor certo, metade a confusão típica.
  // cfg: frase(s, valor); erroFalsa(s, valor) e erroVerdadeira(s) → { codigo, explicacao }; verificar(s).
  function vfUma(rng, ex, s, cfg) {
    const verdadeira = rng() < 0.5;
    const afirma = verdadeira ? s.certo : (cfg.falso ? cfg.falso(rng, s) : s.errado);
    const erro = verdadeira ? cfg.erroVerdadeira(s) : cfg.erroFalsa(s, afirma);
    return Object.assign(ex, {
      enunciado: ex.enunciado + cfg.frase(s, afirma),
      correta: verdadeira,
      errosTipicos: [erro],
      dados: Object.assign({ id: s.id, afirma }, ex.dados),
      verificacao: Object.assign({}, ex.verificacao, { valor: JSON.stringify(cfg.verificar(s)) === JSON.stringify(afirma) }),
    });
  }
  const respondeuFalso = (texto) => 'Respondeste falso, mas é verdade. ' + texto;
  const ORD = ['primeiro', 'segundo'];
  const ORDF = ['primeira', 'segunda'];

  // ================================================================ subsistemas
  // A mesma definição de cada subsistema da página (conteudos/bg/geologia-metodos.js, quadro dos subsistemas).
  const DEFINICOES = {
    geosfera: 'a parte rochosa e metálica da Terra: rochas, minerais e solo da superfície e todo o interior',
    atmosfera: 'a camada de gases que envolve a Terra',
    hidrosfera: 'toda a água da Terra, líquida e sólida',
    biosfera: 'o conjunto de todos os seres vivos',
  };
  const SUBSISTEMAS = ['geosfera', 'atmosfera', 'hidrosfera', 'biosfera']; // ordem do quadro da página
  // Natureza do que intervém → subsistema, pelas definições (o método independente da verificação).
  const NATUREZA = { rocha: 'geosfera', gas: 'atmosfera', agua: 'hidrosfera', 'ser-vivo': 'biosfera' };
  const NATUREZA_TXT = { rocha: 'material rochoso', gas: 'gás', agua: 'água', 'ser-vivo': 'ser vivo' };
  const ordenar = (l) => l.slice().sort((a, b) => SUBSISTEMAS.indexOf(a) - SUBSISTEMAS.indexOf(b));

  // Interações com dois subsistemas (3 por par, os 6 pares). intervem: [o quê, natureza]; certo: o par (fonte de verdade).
  const INTERACOES = [
    { id: 'vulcao-gases', texto: 'Durante uma erupção, um vulcão lança para o ar grandes quantidades de dióxido de carbono e de dióxido de enxofre.', intervem: [['o magma', 'rocha'], ['os gases lançados para o ar', 'gas']], porque: 'o magma liberta gases, que passam a fazer parte da atmosfera' },
    { id: 'dunas', texto: 'Num deserto, o vento arranca grãos de areia e acumula-os em dunas.', intervem: [['o vento (ar em movimento)', 'gas'], ['a areia', 'rocha']], porque: 'o vento transporta e acumula a areia, que é material da geosfera' },
    { id: 'termoclastia', texto: 'Num deserto, o ar aquece muito de dia e arrefece muito de noite, e as rochas, que dilatam e contraem, acabam por estalar.', intervem: [['o ar, quente ou frio', 'gas'], ['as rochas', 'rocha']], porque: 'as variações de temperatura do ar fragmentam as rochas (meteorização)' },
    { id: 'rio-seixos', texto: 'Um rio de montanha arrasta seixos e areia e deposita-os na planície, a jusante.', intervem: [['a água do rio', 'agua'], ['os seixos e a areia', 'rocha']], porque: 'a água do rio erode, transporta e deposita fragmentos de rocha' },
    { id: 'gruta', texto: 'A água da chuva que se infiltra num maciço calcário dissolve lentamente a rocha e abre grutas.', intervem: [['a água infiltrada', 'agua'], ['o calcário', 'rocha']], porque: 'a água dissolve o calcário, que é uma rocha' },
    { id: 'glaciar', texto: 'Um glaciar desce lentamente um vale de montanha e risca e desgasta as rochas do fundo.', intervem: [['o gelo do glaciar', 'agua'], ['as rochas do vale', 'rocha']], porque: 'o gelo, que é água no estado sólido, desgasta as rochas' },
    { id: 'raizes', texto: 'As raízes de uma árvore crescem nas fendas de um granito e acabam por partir a rocha.', intervem: [['as raízes da árvore', 'ser-vivo'], ['o granito', 'rocha']], porque: 'as raízes, de um ser vivo, desagregam a rocha' },
    { id: 'minhocas', texto: 'As minhocas escavam galerias e misturam o solo, que fica mais arejado e mais fértil.', intervem: [['as minhocas', 'ser-vivo'], ['o solo', 'rocha']], porque: 'as minhocas, seres vivos, revolvem o solo, que pertence à geosfera' },
    { id: 'liquenes', texto: 'Os líquenes que cobrem uma rocha libertam ácidos que a vão alterando lentamente.', intervem: [['os líquenes', 'ser-vivo'], ['a rocha', 'rocha']], porque: 'os líquenes, seres vivos, alteram quimicamente a rocha' },
    { id: 'evaporacao', texto: 'Com a energia do Sol, a água do mar evapora-se e o vapor de água sobe no ar.', intervem: [['a água do mar', 'agua'], ['o vapor de água no ar', 'gas']], porque: 'a água líquida passa a vapor, que faz parte da atmosfera' },
    { id: 'ondas-vento', texto: 'Um vento forte e persistente sopra sobre o oceano e levanta ondas altas.', intervem: [['o vento', 'gas'], ['a água do oceano', 'agua']], porque: 'o ar em movimento transfere energia para a água e forma as ondas' },
    { id: 'chuva', texto: 'O vapor de água do ar condensa em gotas, que caem como chuva e enchem um lago.', intervem: [['o vapor de água do ar', 'gas'], ['a água do lago', 'agua']], porque: 'o vapor da atmosfera condensa e a chuva passa a fazer parte da hidrosfera' },
    { id: 'fotossintese', texto: 'As folhas de uma árvore retiram dióxido de carbono do ar e libertam oxigénio.', intervem: [['a árvore', 'ser-vivo'], ['os gases do ar', 'gas']], porque: 'na fotossíntese, a árvore troca gases com a atmosfera' },
    { id: 'ave-planar', texto: 'Uma ave de rapina sobe nas correntes de ar quente e plana durante horas, quase sem bater as asas.', intervem: [['a ave', 'ser-vivo'], ['as correntes de ar', 'gas']], porque: 'a ave usa o movimento do ar para voar' },
    { id: 'respiracao', texto: 'Num estábulo fechado, os animais respiram e o ar fica mais pobre em oxigénio e mais rico em dióxido de carbono.', intervem: [['os animais', 'ser-vivo'], ['o ar do estábulo', 'gas']], porque: 'na respiração, os animais retiram oxigénio do ar e libertam dióxido de carbono' },
    { id: 'peixe', texto: 'Um peixe retira pelas brânquias o oxigénio dissolvido na água de um rio.', intervem: [['o peixe', 'ser-vivo'], ['a água do rio, com o oxigénio dissolvido', 'agua']], porque: 'o peixe usa o oxigénio dissolvido na água do rio' },
    { id: 'castores', texto: 'Uma família de castores constrói uma barragem de troncos que represa a água de um ribeiro.', intervem: [['os castores', 'ser-vivo'], ['a água do ribeiro', 'agua']], porque: 'os castores, seres vivos, mudam o curso da água' },
    { id: 'algas-lago', texto: 'As algas de um lago multiplicam-se tanto que a água fica verde, turva e pobre em oxigénio.', intervem: [['as algas', 'ser-vivo'], ['a água do lago', 'agua']], porque: 'as algas, seres vivos, alteram a água do lago' },
  ];
  for (const e of INTERACOES) e.certo = ordenar(e.intervem.map((x) => NATUREZA[x[1]]));
  const textoPar = (par) => 'A ' + par[0] + ' e a ' + par[1] + '.';
  const fraseFalta = (s, par) => {
    const extra = par.filter((x) => !s.certo.includes(x));
    const falta = s.certo.filter((x) => !par.includes(x));
    const certo = ' Interagem a ' + s.certo[0] + ' e a ' + s.certo[1] + ', porque ' + s.porque + '.';
    return (extra.length === 2
      ? 'Neste fenómeno não intervêm a ' + extra[0] + ' nem a ' + extra[1] + '.'
      : 'Neste fenómeno não intervém a ' + extra[0] + ' e falta a ' + falta[0] + '.') + certo;
  };
  const CODIGO_EXTRA = {
    geosfera: 'incluiu_a_geosfera_sem_intervir', atmosfera: 'incluiu_a_atmosfera_sem_intervir',
    hidrosfera: 'incluiu_a_hidrosfera_sem_intervir', biosfera: 'incluiu_a_biosfera_sem_intervir',
  };
  const codigoPar = (s, par) => {
    const extra = par.filter((x) => !s.certo.includes(x));
    return extra.length === 2 ? 'trocou_os_dois_subsistemas_da_interacao' : CODIGO_EXTRA[extra[0]];
  };
  const verificarPar = (s) => ordenar(s.intervem.map((x) => NATUREZA[x[1]]));
  const passosPar = (s) => [
    { passo: 'Ver o que intervém', porque: maiuscula(s.intervem.map((x) => x[0] + ' (' + NATUREZA_TXT[x[1]] + ') ' + (/^(os|as) /.test(x[0]) ? 'pertencem' : 'pertence') + ' à ' + NATUREZA[x[1]]).join('; ')) + '.' },
    { passo: 'Descrever a interação', porque: maiuscula(s.porque) + ': interagem a ' + s.certo[0] + ' e a ' + s.certo[1] + '.' },
  ];
  const calculoPar = (s) => s.intervem.map((x) => txt(NATUREZA_TXT[x[1]]) + ' \\Rightarrow ' + txt(NATUREZA[x[1]])).join(';\\ ');

  registar({
    subtema: 'subsistemas', tipo: 'interacao', nome: 'Subsistemas que interagem num fenómeno',
    formatos: ['escolha', 'vf'], corpus: INTERACOES, definicoes: DEFINICOES, codigos: CODIGOS,
    gerar(semente, { formato, rng }) {
      return tentar(() => {
        const s = porValor(rng, INTERACOES);
        const ex = {
          enunciado: s.texto + ' ',
          resolucao: passosPar(s),
          dados: {},
          verificacao: { passo: 'Classificar o que intervém pelas definições dos subsistemas', calculo: calculoPar(s) },
          esquema: { id: 'fig-subsistemas' },
        };
        if (formato === 'vf') {
          return vfUma(rng, ex, s, {
            falso: (r) => escolher(r, paresDe().filter((p) => JSON.stringify(p) !== JSON.stringify(s.certo))),
            frase: (x, par) => 'Neste fenómeno, os dois subsistemas que interagem diretamente são a ' + par[0] + ' e a ' + par[1] + '.',
            erroFalsa: (x, par) => ({ codigo: codigoPar(x, par), explicacao: fraseFalta(x, par) }),
            erroVerdadeira: (x) => ({ codigo: 'nao_reconheceu_a_interacao', explicacao: respondeuFalso(maiuscula(x.porque) + ': interagem a ' + x.certo[0] + ' e a ' + x.certo[1] + '.') }),
            verificar: verificarPar,
          });
        }
        // grelha: cada membro do par certo com um dos outros dois subsistemas (ao acaso), cruzados
        const outros = SUBSISTEMAS.filter((x) => !s.certo.includes(x));
        const [w, z] = rng() < 0.5 ? outros : outros.slice().reverse();
        const erros = [];
        for (const a of [s.certo[0], w]) for (const b of [s.certo[1], z]) {
          if (a === s.certo[0] && b === s.certo[1]) continue;
          const par = ordenar([a, b]);
          const texto = textoPar(par);
          erros.push({ codigo: codigoPar(s, par), texto, explicacao: 'Escolheste «' + texto.replace(/\.$/, '') + '». ' + fraseFalta(s, par) });
        }
        ex.enunciado += 'Que dois subsistemas interagem diretamente neste fenómeno?';
        ex.dados = { id: s.id };
        return A.fecharTexto(rng, ex, textoPar(s.certo), erros, textoPar(verificarPar(s)));
      });
    },
    verificarIndependente(p) {
      const s = INTERACOES.find((e) => e.id === p.dados.id);
      if (!s) return false;
      const par = verificarPar(s);
      if (p.formato === 'vf') return p.correta === (JSON.stringify(par) === JSON.stringify(p.dados.afirma));
      return A.chave(p.opcoes[p.correta]) === A.chave(textoPar(par));
    },
    limites(p) {
      return INTERACOES.some((e) => e.id === p.dados.id);
    },
  });
  function paresDe() {
    const r = [];
    for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) r.push([SUBSISTEMAS[i], SUBSISTEMAS[j]]);
    return r;
  }

  // Elementos do Sistema Terra: o subsistema certo e a confusão típica, com o corpus espelhado (cada par de
  // subsistemas aparece nos dois sentidos, 2 vezes cada). natureza: o que o elemento é (método independente).
  const ELEMENTOS = [
    { id: 'calcario-conchas', texto: 'um calcário formado por conchas marinhas', certo: 'geosfera', errado: 'biosfera', natureza: 'rocha', porque: 'é uma rocha, e os restos das conchas já não são seres vivos' },
    { id: 'carvao', texto: 'o carvão formado por restos de plantas antigas', certo: 'geosfera', errado: 'biosfera', natureza: 'rocha', porque: 'é uma rocha, embora se tenha formado a partir de seres vivos' },
    { id: 'coral-vivo', texto: 'um coral vivo, preso às rochas de um recife', certo: 'biosfera', errado: 'geosfera', natureza: 'ser-vivo', porque: 'é um ser vivo, embora esteja preso a uma rocha' },
    { id: 'minhoca', texto: 'uma minhoca que vive no solo', certo: 'biosfera', errado: 'geosfera', natureza: 'ser-vivo', porque: 'é um ser vivo; o solo onde vive é que é da geosfera' },
    { id: 'oxigenio-algas', texto: 'o oxigénio libertado pelas algas na fotossíntese', certo: 'atmosfera', errado: 'biosfera', natureza: 'gas', porque: 'é um gás do ar, embora seja produzido por seres vivos' },
    { id: 'co2-expirado', texto: 'o dióxido de carbono expirado por um animal', certo: 'atmosfera', errado: 'biosfera', natureza: 'gas', porque: 'é um gás que passa a fazer parte do ar' },
    { id: 'ave', texto: 'uma ave de rapina a planar no céu', certo: 'biosfera', errado: 'atmosfera', natureza: 'ser-vivo', porque: 'é um ser vivo; o ar onde voa é que é da atmosfera' },
    { id: 'bacterias-vento', texto: 'as bactérias vivas transportadas pelo vento', certo: 'biosfera', errado: 'atmosfera', natureza: 'ser-vivo', porque: 'são seres vivos, mesmo quando andam no ar' },
    { id: 'peixe-rio', texto: 'um peixe de um rio', certo: 'biosfera', errado: 'hidrosfera', natureza: 'ser-vivo', porque: 'é um ser vivo; a água onde vive é que é da hidrosfera' },
    { id: 'plancton', texto: 'as algas microscópicas que flutuam no mar', certo: 'biosfera', errado: 'hidrosfera', natureza: 'ser-vivo', porque: 'são seres vivos, mesmo que vivam na água' },
    { id: 'agua-recife', texto: 'a água do mar de um recife de coral', certo: 'hidrosfera', errado: 'biosfera', natureza: 'agua', porque: 'é água líquida, embora esteja cheia de seres vivos' },
    { id: 'agua-charco', texto: 'a água de um charco cheio de girinos', certo: 'hidrosfera', errado: 'biosfera', natureza: 'agua', porque: 'é água líquida; os girinos que lá vivem é que são da biosfera' },
    { id: 'vapor-ar', texto: 'o vapor de água que existe no ar', certo: 'atmosfera', errado: 'hidrosfera', natureza: 'gas', porque: 'é um gás do ar; a hidrosfera é a água líquida e sólida' },
    { id: 'vapor-transpiracao', texto: 'o vapor de água libertado pelas folhas na transpiração', certo: 'atmosfera', errado: 'hidrosfera', natureza: 'gas', porque: 'é um gás que passa a fazer parte do ar' },
    { id: 'chuva-ribeiro', texto: 'a água da chuva que já corre num ribeiro', certo: 'hidrosfera', errado: 'atmosfera', natureza: 'agua', porque: 'é água líquida, embora tenha caído das nuvens' },
    { id: 'neve-serra', texto: 'a neve acumulada no cimo de uma serra', certo: 'hidrosfera', errado: 'atmosfera', natureza: 'agua', porque: 'é água no estado sólido, embora tenha caído do céu' },
    { id: 'aquifero', texto: 'a água subterrânea de um aquífero', certo: 'hidrosfera', errado: 'geosfera', natureza: 'agua', porque: 'é água líquida, embora esteja entre os poros das rochas' },
    { id: 'gelo-glaciar', texto: 'o gelo de um glaciar de montanha', certo: 'hidrosfera', errado: 'geosfera', natureza: 'agua', porque: 'é água no estado sólido, embora assente nas rochas da montanha' },
    { id: 'sal-gema', texto: 'o sal-gema formado pela evaporação da água do mar', certo: 'geosfera', errado: 'hidrosfera', natureza: 'rocha', porque: 'é uma rocha, embora se tenha formado a partir da água do mar' },
    { id: 'areia-rio', texto: 'a areia do fundo de um rio', certo: 'geosfera', errado: 'hidrosfera', natureza: 'rocha', porque: 'são fragmentos de rocha, embora estejam debaixo de água' },
    { id: 'co2-vulcao', texto: 'o dióxido de carbono libertado por um vulcão', certo: 'atmosfera', errado: 'geosfera', natureza: 'gas', porque: 'é um gás que passa a fazer parte do ar, embora venha do magma' },
    { id: 'vapor-fumarola', texto: 'o vapor de água que sai de uma fumarola', certo: 'atmosfera', errado: 'geosfera', natureza: 'gas', porque: 'é um gás que passa a fazer parte do ar, embora venha do interior da Terra' },
    { id: 'cinzas-solo', texto: 'as cinzas vulcânicas já depositadas no solo', certo: 'geosfera', errado: 'atmosfera', natureza: 'rocha', porque: 'são fragmentos de rocha, embora tenham andado no ar' },
    { id: 'duna', texto: 'a areia de uma duna formada pelo vento', certo: 'geosfera', errado: 'atmosfera', natureza: 'rocha', porque: 'são grãos de rocha, embora o vento os tenha transportado' },
  ];
  const CODIGO_ELEMENTO = {
    geosfera_como_biosfera: 'geosfera>biosfera', biosfera_como_geosfera: 'biosfera>geosfera',
    atmosfera_como_biosfera: 'atmosfera>biosfera', biosfera_como_atmosfera: 'biosfera>atmosfera',
    hidrosfera_como_biosfera: 'hidrosfera>biosfera', biosfera_como_hidrosfera: 'biosfera>hidrosfera',
    atmosfera_como_hidrosfera: 'atmosfera>hidrosfera', hidrosfera_como_atmosfera: 'hidrosfera>atmosfera',
    hidrosfera_como_geosfera: 'hidrosfera>geosfera', geosfera_como_hidrosfera: 'geosfera>hidrosfera',
    atmosfera_como_geosfera: 'atmosfera>geosfera', geosfera_como_atmosfera: 'geosfera>atmosfera',
  };
  const codigoElemento = (s) => Object.keys(CODIGO_ELEMENTO).find((k) => CODIGO_ELEMENTO[k] === s.certo + '>' + s.errado);

  registar({
    subtema: 'subsistemas', tipo: 'elemento', nome: 'Subsistema a que pertence cada elemento',
    formatos: ['escolha', 'vf'], corpus: ELEMENTOS, definicoes: DEFINICOES,
    gerar(semente, { formato, rng }) {
      return tentar(() => {
        const criterio = { passo: 'Lembrar as definições', porque: 'A geosfera é ' + DEFINICOES.geosfera + '; a atmosfera, ' + DEFINICOES.atmosfera + '; a hidrosfera, ' + DEFINICOES.hidrosfera + '; a biosfera, ' + DEFINICOES.biosfera + '.' };
        const classifica = (s) => maiuscula(s.texto) + ' é da ' + s.certo + ', porque ' + s.porque + '.';
        if (formato === 'vf') {
          const s = escolher(rng, ELEMENTOS);
          return vfUma(rng, {
            enunciado: '',
            resolucao: [criterio, { passo: 'Classificar o elemento', porque: classifica(s) }],
            dados: {},
            verificacao: { passo: 'Ver o que é o elemento e aplicar a definição', calculo: txt(NATUREZA_TXT[s.natureza]) + ' \\Rightarrow ' + txt(NATUREZA[s.natureza]) },
            esquema: { id: 'fig-subsistemas' },
          }, s, {
            frase: (x, v) => maiuscula(x.texto) + ' pertence à ' + v + '.',
            erroFalsa: (x) => ({ codigo: codigoElemento(x), explicacao: classifica(x) + ' Não é da ' + x.errado + '.' }),
            erroVerdadeira: (x) => ({ codigo: codigoElemento(x), explicacao: respondeuFalso(classifica(x)) }),
            verificar: (x) => NATUREZA[x.natureza],
          });
        }
        const par = duas(rng, ELEMENTOS);
        if (!par) return null;
        const [s1, s2] = par;
        return grelha(rng, {
          enunciado: 'Considera dois elementos do Sistema Terra. O primeiro é ' + s1.texto + '; o segundo é ' + s2.texto + '. A que subsistema pertence cada um?',
          resolucao: [criterio, { passo: 'Classificar o primeiro', porque: classifica(s1) }, { passo: 'Classificar o segundo', porque: classifica(s2) }],
          dados: { ids: [s1.id, s2.id] },
          verificacao: { passo: 'Ver o que é cada elemento e aplicar as definições', calculo: [s1, s2].map((s) => txt(NATUREZA_TXT[s.natureza]) + ' \\Rightarrow ' + txt(NATUREZA[s.natureza])).join(';\\ ') },
          esquema: { id: 'fig-subsistemas' },
        }, s1, s2, {
          texto: (a, b) => 'O primeiro é da ' + a + '; o segundo, da ' + b + '.',
          parte: (k, s) => 'O ' + ORD[k] + ', ' + s.texto + ', é da ' + s.certo + ' e não da ' + s.errado + ', porque ' + s.porque + '.',
          codigo: codigoElemento,
          codigoDuplo: () => 'errou_os_dois_elementos',
          verificar: (s) => NATUREZA[s.natureza],
        });
      });
    },
    verificarIndependente(p) {
      const es = (p.dados.ids || [p.dados.id]).map((id) => ELEMENTOS.find((e) => e.id === id));
      if (es.some((e) => !e)) return false;
      const v = es.map((e) => NATUREZA[e.natureza]);
      if (p.formato === 'vf') return p.correta === (v[0] === p.dados.afirma);
      return p.opcoes[p.correta] === 'O primeiro é da ' + v[0] + '; o segundo, da ' + v[1] + '.';
    },
    limites(p) {
      const ids = p.dados.ids || [p.dados.id];
      return ids.every((id) => ELEMENTOS.some((e) => e.id === id)) && new Set(ids).size === ids.length;
    },
  });

  // Sistemas abertos e fechados (pelas trocas com a vizinhança). materia: troca matéria? (método independente).
  // fabricado: objeto feito pelo ser humano. As palavras «fechado», «tapado», «selado» aparecem nos dois tipos, e há
  // objetos fabricados abertos e sistemas naturais fechados, para que nenhum atalho resolva o item.
  const SISTEMAS = [
    { id: 'terra', texto: 'a Terra no seu todo', certo: 'fechado', materia: false, fabricado: false, porque: 'troca energia com o espaço (recebe a radiação do Sol e emite radiação), mas as trocas de matéria são desprezáveis' },
    { id: 'inclusao-fluida', texto: 'uma gota de água presa dentro de um cristal de quartzo', certo: 'fechado', materia: false, fabricado: false, porque: 'aquece e arrefece com a rocha, mas o cristal não deixa a água entrar nem sair' },
    { id: 'bolha-gelo', texto: 'uma bolha de ar antigo presa no gelo de um glaciar', certo: 'fechado', materia: false, fabricado: false, porque: 'troca calor com o gelo à volta, mas o ar não sai nem entra' },
    { id: 'lata', texto: 'uma lata de refrigerante, ainda por abrir, a arrefecer no frigorífico', certo: 'fechado', materia: false, fabricado: true, porque: 'perde energia (calor) para o frigorífico, mas não troca matéria' },
    { id: 'lampada', texto: 'uma lâmpada de incandescência acesa', certo: 'fechado', materia: false, fabricado: true, porque: 'recebe energia elétrica e emite luz e calor, mas o vidro selado não deixa entrar nem sair matéria' },
    { id: 'garrafa', texto: 'uma garrafa de água bem tapada, deixada ao sol', certo: 'fechado', materia: false, fabricado: true, porque: 'recebe energia do Sol, mas a água não sai nem entra' },
    { id: 'frasco', texto: 'um frasco de compota fechado, a aquecer em banho-maria', certo: 'fechado', materia: false, fabricado: true, porque: 'recebe calor da água, mas a tampa não deixa entrar nem sair matéria' },
    { id: 'lago', texto: 'um lago', certo: 'aberto', materia: true, fabricado: false, porque: 'recebe água da chuva e dos rios e perde-a por evaporação, e troca energia' },
    { id: 'planta', texto: 'uma planta', certo: 'aberto', materia: true, fabricado: false, porque: 'absorve água e dióxido de carbono, liberta oxigénio e vapor de água, e recebe a energia do Sol' },
    { id: 'corpo', texto: 'o corpo humano', certo: 'aberto', materia: true, fabricado: false, porque: 'come, bebe, respira e liberta calor' },
    { id: 'hidrosfera', texto: 'a hidrosfera', certo: 'aberto', materia: true, fabricado: false, porque: 'troca água com a atmosfera (evaporação e chuva) e com os outros subsistemas' },
    { id: 'panela-pressao', texto: 'uma panela de pressão fechada ao lume, com a válvula a deixar sair vapor', certo: 'aberto', materia: true, fabricado: true, porque: 'recebe calor do lume e perde vapor de água pela válvula' },
    { id: 'aquario', texto: 'um aquário tapado, com uma bomba que lhe junta ar de fora', certo: 'aberto', materia: true, fabricado: true, porque: 'recebe ar do exterior pela bomba e troca calor' },
    { id: 'vela', texto: 'uma vela acesa', certo: 'aberto', materia: true, fabricado: true, porque: 'consome oxigénio do ar e liberta dióxido de carbono, vapor de água, luz e calor' },
    { id: 'motor', texto: 'o motor de um automóvel a trabalhar', certo: 'aberto', materia: true, fabricado: true, porque: 'recebe combustível e ar e liberta gases de escape e calor' },
  ];
  const tipoSistema = (s) => (s.materia ? 'aberto' : 'fechado'); // tabela da página: aberto troca matéria e energia
  for (const s of SISTEMAS) s.errado = s.certo === 'aberto' ? 'fechado' : 'aberto';
  const CODIGO_SISTEMA = { aberto: 'aberto_como_fechado', fechado: 'fechado_como_aberto' };

  registar({
    subtema: 'subsistemas', tipo: 'sistema', nome: 'Sistema aberto ou fechado (trocas de matéria e de energia)',
    formatos: ['escolha', 'vf'], corpus: SISTEMAS,
    gerar(semente, { formato, rng }) {
      return tentar(() => {
        const criterio = { passo: 'Lembrar o critério', porque: 'Um sistema **fechado** troca energia com a vizinhança, mas não troca matéria; um sistema **aberto** troca matéria e energia.' };
        const classifica = (s) => maiuscula(s.texto) + ' é um sistema ' + s.certo + ', porque ' + s.porque + '.';
        const calc = (s) => txt('troca matéria? ' + (s.materia ? 'sim' : 'não')) + ' \\Rightarrow ' + txt(tipoSistema(s));
        if (formato === 'vf') {
          const s = porValor(rng, SISTEMAS);
          return vfUma(rng, {
            enunciado: '',
            resolucao: [criterio, { passo: 'Ver as trocas', porque: classifica(s) }],
            dados: {},
            verificacao: { passo: 'Ver se troca matéria com a vizinhança', calculo: calc(s) },
          }, s, {
            frase: (x, v) => maiuscula(x.texto) + ' é um sistema ' + v + '.',
            erroFalsa: (x) => ({ codigo: CODIGO_SISTEMA[x.certo], explicacao: classifica(x) }),
            erroVerdadeira: (x) => ({ codigo: CODIGO_SISTEMA[x.certo], explicacao: respondeuFalso(classifica(x)) }),
            verificar: tipoSistema,
          });
        }
        const par = duas(rng, SISTEMAS);
        if (!par) return null;
        const [s1, s2] = par;
        return grelha(rng, {
          enunciado: 'Considera dois sistemas. O primeiro é ' + s1.texto + '; o segundo é ' + s2.texto + '. Classifica cada um como aberto ou fechado, pelas trocas de matéria e de energia com a vizinhança.',
          resolucao: [criterio, { passo: 'Classificar o primeiro', porque: classifica(s1) }, { passo: 'Classificar o segundo', porque: classifica(s2) }],
          dados: { ids: [s1.id, s2.id] },
          verificacao: { passo: 'Ver se cada um troca matéria com a vizinhança', calculo: calc(s1) + ';\\ ' + calc(s2) },
        }, s1, s2, {
          texto: (a, b) => 'O primeiro é ' + a + '; o segundo, ' + b + '.',
          parte: (k, s) => 'O ' + ORD[k] + ', ' + s.texto + ', é ' + s.certo + ', porque ' + s.porque + '.',
          codigo: (s) => CODIGO_SISTEMA[s.certo],
          codigoDuplo: (a, b) => (a.certo === b.certo ? CODIGO_SISTEMA[a.certo] : 'trocou_aberto_com_fechado'),
          verificar: tipoSistema,
        });
      });
    },
    verificarIndependente(p) {
      const es = (p.dados.ids || [p.dados.id]).map((id) => SISTEMAS.find((e) => e.id === id));
      if (es.some((e) => !e)) return false;
      const v = es.map(tipoSistema);
      if (p.formato === 'vf') return p.correta === (v[0] === p.dados.afirma);
      return p.opcoes[p.correta] === 'O primeiro é ' + v[0] + '; o segundo, ' + v[1] + '.';
    },
    limites(p) {
      const ids = p.dados.ids || [p.dados.id];
      return ids.every((id) => SISTEMAS.some((e) => e.id === id)) && new Set(ids).size === ids.length;
    },
  });

  // ================================================================ ciclo-rochas
  // Amostras de mão (quadro da atividade prática da página): a rocha certa e a confusão típica, em pares espelhados.
  // chave: propriedades observadas, de que a chave de identificação (método independente) deduz a rocha.
  const AMOSTRAS = [
    { id: 'marmore-calcario', texto: 'branca, com cristais de calcite visíveis e engrenados, com aspeto de açúcar, e faz efervescência com ácido clorídrico diluído', certo: 'mármore', errado: 'calcário', chave: { efervescencia: true, cristais: true }, porque: 'faz efervescência (tem calcite) e os cristais veem-se, porque recristalizaram; num calcário, o grão é fino e não se veem cristais' },
    { id: 'calcario-marmore', texto: 'bege, de grão fino, sem cristais visíveis, com conchas fósseis, e faz efervescência com ácido clorídrico diluído', certo: 'calcário', errado: 'mármore', chave: { efervescencia: true, cristais: false }, porque: 'faz efervescência (tem calcite), mas o grão é fino, sem cristais visíveis, e tem fósseis; no mármore veem-se cristais de calcite' },
    { id: 'marmore-quartzito', texto: 'clara, de cristais engrenados e sem orientação, que se risca com um canivete e faz efervescência com o ácido', certo: 'mármore', errado: 'quartzito', chave: { efervescencia: true, cristais: true }, porque: 'faz efervescência e risca-se com um canivete, como a calcite; o quartzito não faz efervescência e risca o vidro' },
    { id: 'quartzito-marmore', texto: 'clara e muito dura, risca o vidro, tem os grãos de quartzo soldados e não faz efervescência com o ácido', certo: 'quartzito', errado: 'mármore', chave: { efervescencia: false, graos: 'soldados' }, porque: 'não faz efervescência e risca o vidro, como o quartzo; o mármore faz efervescência e risca-se com um canivete' },
    { id: 'granito-gnaisse', texto: 'clara, com cristais grandes de quartzo, feldspato e mica, engrenados e sem qualquer orientação', certo: 'granito', errado: 'gnaisse', chave: { efervescencia: false, cristais: true, foliacao: null }, porque: 'os minerais estão engrenados sem orientação; no gnaisse estão alinhados em bandas' },
    { id: 'gnaisse-granito', texto: 'feita de quartzo, feldspato e mica, alinhados em bandas claras e escuras alternadas', certo: 'gnaisse', errado: 'granito', chave: { foliacao: 'bandas' }, porque: 'os minerais estão alinhados em bandas (foliação), o que mostra metamorfismo; no granito não têm orientação' },
    { id: 'arenito-conglomerado', texto: 'áspera ao tato, como uma lixa, com grãos de areia visíveis (menos de 2 mm) colados por um cimento', certo: 'arenito', errado: 'conglomerado', chave: { graos: 'areia' }, porque: 'os grãos são de areia, com menos de 2 mm; o conglomerado tem seixos com mais de 2 mm' },
    { id: 'conglomerado-arenito', texto: 'formada por seixos arredondados com mais de 2 mm, unidos por um cimento de grão fino', certo: 'conglomerado', errado: 'arenito', chave: { graos: 'seixos' }, porque: 'os fragmentos são seixos com mais de 2 mm; o arenito tem grãos de areia, com menos de 2 mm' },
    { id: 'arenito-quartzito', texto: 'feita de grãos de areia colados por um cimento, que larga grãos quando se esfrega e parte à volta dos grãos', certo: 'arenito', errado: 'quartzito', chave: { graos: 'areia' }, porque: 'os grãos estão só colados por um cimento e a rocha parte à volta deles; no quartzito estão soldados' },
    { id: 'quartzito-arenito', texto: 'feita de grãos de quartzo soldados uns aos outros, que parte através dos grãos e risca o vidro', certo: 'quartzito', errado: 'arenito', chave: { graos: 'soldados' }, porque: 'os grãos estão soldados e a rocha parte através deles, o que mostra metamorfismo; no arenito estão só colados' },
    { id: 'xisto-argilito', texto: 'cinzenta, com um brilho acetinado das micas orientadas, e parte em placas finas', certo: 'xisto', errado: 'argilito', chave: { foliacao: 'placas' }, porque: 'tem foliação bem marcada e micas orientadas, o que mostra metamorfismo; o argilito é baço e sem foliação' },
    { id: 'argilito-xisto', texto: 'de grão muito fino, suave ao tato e sem brilho, que se risca com facilidade e cheira a barro quando humedecida', certo: 'argilito', errado: 'xisto', chave: { finoMole: true }, porque: 'é baça, mole e cheira a barro, sem micas orientadas; o xisto tem foliação e brilho acetinado' },
    { id: 'basalto-argilito', texto: 'escura, de grão muito fino, sem cristais visíveis, com pequenas bolhas (vesículas), e não se risca com facilidade', certo: 'basalto', errado: 'argilito', chave: { finoMole: false }, porque: 'é dura e tem vesículas, as bolhas deixadas pelos gases da lava; o argilito é mole e cheira a barro' },
    { id: 'calcario-marmore-2', texto: 'cinzenta, de grão fino e baço, sem cristais visíveis, que se risca com um canivete e faz efervescência com o ácido', certo: 'calcário', errado: 'mármore', chave: { efervescencia: true, cristais: false }, porque: 'faz efervescência, mas não tem cristais visíveis; no mármore a calcite recristalizou em cristais que se veem' },
    { id: 'marmore-calcario-2', texto: 'branca com veios cinzentos, de cristais engrenados que brilham à luz, e faz efervescência com o ácido', certo: 'mármore', errado: 'calcário', chave: { efervescencia: true, cristais: true }, porque: 'faz efervescência e tem cristais de calcite visíveis e engrenados; no calcário o grão é fino' },
    { id: 'granito-gnaisse-2', texto: 'rosada, com cristais de feldspato, quartzo e mica de vários milímetros, misturados sem orientação', certo: 'granito', errado: 'gnaisse', chave: { efervescencia: false, cristais: true, foliacao: null }, porque: 'os cristais estão misturados sem orientação; num gnaisse estariam alinhados em bandas' },
    { id: 'gnaisse-granito-2', texto: 'de grão grosseiro, com faixas claras de quartzo e feldspato a alternar com faixas escuras de mica', certo: 'gnaisse', errado: 'granito', chave: { foliacao: 'bandas' }, porque: 'os minerais estão separados em bandas claras e escuras (foliação); no granito não há orientação' },
    { id: 'conglomerado-arenito-2', texto: 'com seixos de quartzo do tamanho de uma noz, arredondados, colados por areia e cimento', certo: 'conglomerado', errado: 'arenito', chave: { graos: 'seixos' }, porque: 'tem seixos muito maiores do que 2 mm; o arenito só tem grãos de areia' },
    { id: 'arenito-conglomerado-2', texto: 'amarelada, com grãos de areia de 1 mm, todos do mesmo tamanho, colados por um cimento', certo: 'arenito', errado: 'conglomerado', chave: { graos: 'areia' }, porque: 'os grãos são de areia, com menos de 2 mm; o conglomerado tem seixos maiores' },
    { id: 'xisto-argilito-2', texto: 'escura, com micas orientadas na mesma direção, e separa-se em lâminas finas e brilhantes', certo: 'xisto', errado: 'argilito', chave: { foliacao: 'placas' }, porque: 'as micas orientadas dão foliação e brilho, o que mostra metamorfismo; o argilito é baço' },
    { id: 'argilito-xisto-2', texto: 'acastanhada, de grão invisível, baça e macia, que se desfaz em lama quando se molha muito', certo: 'argilito', errado: 'xisto', chave: { finoMole: true }, porque: 'é baça, macia e de argila, sem micas orientadas; o xisto tem foliação e brilho acetinado' },
    { id: 'basalto-argilito-2', texto: 'negra, dura e pesada, de grão tão fino que não se distinguem cristais, sem cheiro a barro', certo: 'basalto', errado: 'argilito', chave: { finoMole: false }, porque: 'é dura e pesada, de lava arrefecida depressa; o argilito é mole e cheira a barro' },
    { id: 'argilito-basalto-2', texto: 'escura, de grão muito fino, macia, que se risca com a unha e cheira a barro quando humedecida', certo: 'argilito', errado: 'basalto', chave: { finoMole: true }, porque: 'é macia e cheira a barro, como a argila; o basalto é duro e não se risca com a unha' },
    { id: 'argilito-basalto', texto: 'cinzenta-escura, de grão muito fino, que se risca com facilidade e cheira a barro quando humedecida', certo: 'argilito', errado: 'basalto', chave: { finoMole: true }, porque: 'é mole e cheira a barro, sem vesículas; o basalto é duro e pode ter vesículas' },
  ];
  // Chave de identificação das amostras de mão (pela ordem do quadro da página): foliação, efervescência, grãos, cristais,
  // e, nas de grão muito fino sem cristais, a dureza (o argilito risca-se com facilidade; o basalto não).
  function identificar(c) {
    if (c.foliacao === 'bandas') return 'gnaisse';
    if (c.foliacao === 'placas') return 'xisto';
    if (c.efervescencia) return c.cristais ? 'mármore' : 'calcário';
    if (c.graos === 'seixos') return 'conglomerado';
    if (c.graos === 'areia') return 'arenito';
    if (c.graos === 'soldados') return 'quartzito';
    if (c.cristais) return 'granito';
    if (c.finoMole === true) return 'argilito';
    if (c.finoMole === false) return 'basalto';
    return null;
  }
  const CODIGO_AMOSTRA = {
    marmore_como_calcario: 'mármore>calcário', calcario_como_marmore: 'calcário>mármore', marmore_como_quartzito: 'mármore>quartzito',
    quartzito_como_marmore: 'quartzito>mármore', granito_como_gnaisse: 'granito>gnaisse', gnaisse_como_granito: 'gnaisse>granito',
    arenito_como_conglomerado: 'arenito>conglomerado', conglomerado_como_arenito: 'conglomerado>arenito', arenito_como_quartzito: 'arenito>quartzito',
    quartzito_como_arenito: 'quartzito>arenito', xisto_como_argilito: 'xisto>argilito', argilito_como_xisto: 'argilito>xisto',
    basalto_como_argilito: 'basalto>argilito', argilito_como_basalto: 'argilito>basalto',
  };
  const codigoAmostra = (s) => Object.keys(CODIGO_AMOSTRA).find((k) => CODIGO_AMOSTRA[k] === s.certo + '>' + s.errado);

  registar({
    subtema: 'ciclo-rochas', tipo: 'amostra', nome: 'Identificar rochas em amostras de mão',
    formatos: ['escolha', 'vf'], corpus: AMOSTRAS,
    gerar(semente, { formato, rng }) {
      return tentar(() => {
        const ordem = { passo: 'Observar pela ordem da atividade', porque: 'Vê a foliação (placas ou bandas), a efervescência com o ácido, o tamanho e o arranjo dos grãos ou dos cristais e a dureza (risca o vidro? risca-se com um canivete?).' };
        const identifica = (s, quem) => quem + ' é um ' + s.certo + ': ' + s.porque + '.';
        const calc = (s) => txt('chave') + ' \\Rightarrow ' + txt(identificar(s.chave));
        if (formato === 'vf') {
          const s = escolher(rng, AMOSTRAS);
          return vfUma(rng, {
            enunciado: 'Uma amostra de mão é ' + s.texto + '. ',
            resolucao: [ordem, { passo: 'Identificar a rocha', porque: identifica(s, 'A amostra') }],
            dados: {},
            verificacao: { passo: 'Seguir a chave de identificação do quadro (foliação, efervescência, grãos, cristais, dureza)', calculo: calc(s) },
          }, s, {
            frase: (x, v) => 'É um ' + v + '.',
            erroFalsa: (x) => ({ codigo: codigoAmostra(x), explicacao: identifica(x, 'A amostra') + ' Não é um ' + x.errado + '.' }),
            erroVerdadeira: (x) => ({ codigo: codigoAmostra(x), explicacao: respondeuFalso(identifica(x, 'A amostra')) }),
            verificar: (x) => identificar(x.chave),
          });
        }
        const par = duas(rng, AMOSTRAS);
        if (!par) return null;
        const [s1, s2] = par;
        return grelha(rng, {
          enunciado: 'Observas duas amostras de mão. A amostra 1 é ' + s1.texto + '. A amostra 2 é ' + s2.texto + '. Que rocha é cada uma?',
          resolucao: [ordem, { passo: 'Identificar a amostra 1', porque: identifica(s1, 'A amostra 1') }, { passo: 'Identificar a amostra 2', porque: identifica(s2, 'A amostra 2') }],
          dados: { ids: [s1.id, s2.id] },
          verificacao: { passo: 'Seguir a chave de identificação do quadro (foliação, efervescência, grãos, cristais, dureza)', calculo: calc(s1) + ';\\ ' + calc(s2) },
        }, s1, s2, {
          texto: (a, b) => 'A amostra 1 é um ' + a + '; a amostra 2, um ' + b + '.',
          parte: (k, s) => 'A amostra ' + (k + 1) + ' é um ' + s.certo + ', não um ' + s.errado + ', porque ' + s.porque + '.',
          codigo: codigoAmostra,
          codigoDuplo: () => 'errou_as_duas_amostras',
          verificar: (s) => identificar(s.chave),
        });
      });
    },
    verificarIndependente(p) {
      const es = (p.dados.ids || [p.dados.id]).map((id) => AMOSTRAS.find((e) => e.id === id));
      if (es.some((e) => !e)) return false;
      const v = es.map((e) => identificar(e.chave));
      if (v.some((x) => !x)) return false;
      if (p.formato === 'vf') return p.correta === (v[0] === p.dados.afirma);
      return p.opcoes[p.correta] === 'A amostra 1 é um ' + v[0] + '; a amostra 2, um ' + v[1] + '.';
    },
    limites(p) {
      const ids = p.dados.ids || [p.dados.id];
      return ids.every((id) => AMOSTRAS.some((e) => e.id === id)) && new Set(ids).size === ids.length;
    },
  });

  // Processos do ciclo das rochas (os nomes do esquema bg-ciclo-rochas). As opções são 4 dos 5 processos: a certa e 3
  // dos outros 4, ao acaso (os textos têm comprimentos parecidos e não repetem palavras dos enunciados, como «magma»,
  // «superfície» ou «temperatura», para que a opção certa não ecoe o enunciado).
  const PROCESSOS = {
    cristalizacao: { opcao: 'Consolidação, com formação de cristais.', curto: 'arrefecimento e cristalização', faz: 'O arrefecimento e a cristalização transformam magma em rocha magmática.' },
    meteorizacao: { opcao: 'Meteorização e erosão dos materiais.', curto: 'meteorização e erosão', faz: 'A meteorização e a erosão desagregam uma rocha à superfície e dão sedimentos soltos.' },
    diagenese: { opcao: 'Diagénese: compactação e cimentação.', curto: 'diagénese', faz: 'A diagénese transforma sedimentos soltos em rocha sedimentar.' },
    metamorfismo: { opcao: 'Metamorfismo, no estado sólido.', curto: 'metamorfismo', faz: 'O metamorfismo transforma uma rocha noutra, no estado sólido, com o aumento de pressão e de temperatura.' },
    fusao: { opcao: 'Fusão, com passagem a estado líquido.', curto: 'fusão', faz: 'A fusão transforma uma rocha em magma.' },
  };
  const ID_PROCESSOS = Object.keys(PROCESSOS);
  // Setas do ciclo (as do esquema bg-ciclo-rochas): [de, para, processo]. Método independente da verificação.
  const SETAS = [
    ['magma', 'magmatica', 'cristalizacao'], ['magmatica', 'sedimentos', 'meteorizacao'], ['sedimentar', 'sedimentos', 'meteorizacao'],
    ['metamorfica', 'sedimentos', 'meteorizacao'], ['sedimentos', 'sedimentar', 'diagenese'], ['magmatica', 'metamorfica', 'metamorfismo'],
    ['sedimentar', 'metamorfica', 'metamorfismo'], ['metamorfica', 'magma', 'fusao'], ['magmatica', 'magma', 'fusao'], ['sedimentar', 'magma', 'fusao'],
  ];
  const processoDe = (s) => (SETAS.find((x) => x[0] === s.etapas[0] && x[1] === s.etapas[1]) || [])[2];
  const ETAPA_TXT = { magma: 'magma', magmatica: 'rocha magmática', sedimentos: 'sedimentos', sedimentar: 'rocha sedimentar', metamorfica: 'rocha metamórfica' };
  const TRANSFORMACOES = [
    { id: 'granito-areia', de: 'um granito exposto numa encosta', para: 'areia e argila que a chuva arrasta encosta abaixo', etapas: ['magmatica', 'sedimentos'], certo: 'meteorizacao', porque: 'a chuva e as variações de temperatura alteram e desagregam o granito, e a água arrasta os fragmentos' },
    { id: 'xisto-fragmentos', de: 'um xisto à superfície de uma serra', para: 'fragmentos soltos, acumulados no sopé da vertente', etapas: ['metamorfica', 'sedimentos'], certo: 'meteorizacao', porque: 'o gelo e a água partem o xisto e a gravidade leva os fragmentos para baixo' },
    { id: 'arriba-praia', de: 'o calcário de uma arriba batida pelas ondas', para: 'blocos e areia espalhados pela praia', etapas: ['sedimentar', 'sedimentos'], certo: 'meteorizacao', porque: 'as ondas e a água do mar desgastam a arriba e dão fragmentos soltos' },
    { id: 'areia-arenito', de: 'areia acumulada no fundo do mar', para: 'arenito', etapas: ['sedimentos', 'sedimentar'], certo: 'diagenese', porque: 'a areia é compactada pelo peso dos sedimentos de cima e os grãos são cimentados' },
    { id: 'lama-argilito', de: 'lama depositada no fundo de um lago', para: 'argilito', etapas: ['sedimentos', 'sedimentar'], certo: 'diagenese', porque: 'a lama perde a água e é compactada, até ficar rocha' },
    { id: 'conchas-calcario', de: 'conchas acumuladas num fundo marinho', para: 'calcário', etapas: ['sedimentos', 'sedimentar'], certo: 'diagenese', porque: 'os restos das conchas são compactados e cimentados por calcite' },
    { id: 'calcario-marmore', de: 'um calcário', para: 'mármore', etapas: ['sedimentar', 'metamorfica'], certo: 'metamorfismo', porque: 'com o aumento de pressão e de temperatura, a calcite recristaliza sem fundir' },
    { id: 'argilito-xisto', de: 'um argilito, apertado numa colisão de placas', para: 'xisto', etapas: ['sedimentar', 'metamorfica'], certo: 'metamorfismo', porque: 'a pressão dirigida orienta os minerais em planos (foliação), no estado sólido' },
    { id: 'granito-gnaisse', de: 'um granito, a grande pressão e temperatura', para: 'gnaisse', etapas: ['magmatica', 'metamorfica'], certo: 'metamorfismo', porque: 'os minerais alinham-se em bandas, sem que a rocha funda' },
    { id: 'gnaisse-magma', de: 'um gnaisse, aquecido até temperaturas muito altas', para: 'magma', etapas: ['metamorfica', 'magma'], certo: 'fusao', porque: 'a rocha funde, total ou parcialmente' },
    { id: 'xisto-magma', de: 'um xisto na raiz de uma cadeia de montanhas, a temperaturas muito altas', para: 'magma', etapas: ['metamorfica', 'magma'], certo: 'fusao', porque: 'a rocha funde e dá material rochoso fundido' },
    { id: 'granito-magma', de: 'um granito na base da crosta, aquecido muito acima do normal', para: 'magma', etapas: ['magmatica', 'magma'], certo: 'fusao', porque: 'a rocha funde e volta a ser magma' },
    { id: 'magma-granito', de: 'magma rico em sílica que arrefece devagar dentro da crosta', para: 'granito', etapas: ['magma', 'magmatica'], certo: 'cristalizacao', porque: 'o magma arrefece e os minerais cristalizam' },
    { id: 'lava-basalto', de: 'lava que escorre pela encosta de um vulcão', para: 'basalto', etapas: ['magma', 'magmatica'], certo: 'cristalizacao', porque: 'a lava arrefece depressa e cristaliza em cristais muito pequenos' },
    { id: 'magma-gabro', de: 'magma pobre em sílica que arrefece em profundidade', para: 'gabro', etapas: ['magma', 'magmatica'], certo: 'cristalizacao', porque: 'o magma arrefece devagar e os cristais crescem' },
  ];
  for (const s of TRANSFORMACOES) s.texto = s.de + ' → ' + s.para;
  const CODIGO_PROCESSO = {
    cristalizacao: 'trocou_o_processo_pela_cristalizacao', meteorizacao: 'trocou_o_processo_pela_meteorizacao',
    diagenese: 'trocou_o_processo_pela_diagenese', metamorfismo: 'trocou_o_processo_pelo_metamorfismo', fusao: 'trocou_o_processo_pela_fusao',
  };
  // «um granito na base da crosta, aquecido …, transforma-se»: fecha-se o aposto com uma vírgula
  const sujeito = (de) => de + (de.includes(',') ? ',' : '');
  const explicaProcesso = (s) => 'Aqui, ' + sujeito(s.de) + ' passa a ' + s.para + ' por ' + PROCESSOS[s.certo].curto + ', porque ' + s.porque + '.';

  registar({
    subtema: 'ciclo-rochas', tipo: 'processo', nome: 'Processo que liga duas etapas do ciclo das rochas',
    formatos: ['escolha', 'vf'], corpus: TRANSFORMACOES,
    gerar(semente, { formato, rng }) {
      return tentar(() => {
        const s = porValor(rng, TRANSFORMACOES);
        const ex = {
          enunciado: 'No ciclo das rochas, ' + sujeito(s.de) + ' transforma-se em ' + s.para + '. ',
          resolucao: [
            { passo: 'Identificar as etapas', porque: 'Passa-se de ' + ETAPA_TXT[s.etapas[0]] + ' a ' + ETAPA_TXT[s.etapas[1]] + '.' },
            { passo: 'Nomear o processo', porque: PROCESSOS[s.certo].faz + ' ' + explicaProcesso(s) },
          ],
          dados: {},
          verificacao: { passo: 'Procurar a seta do ciclo das rochas entre as duas etapas', calculo: txt(ETAPA_TXT[s.etapas[0]]) + ' \\to ' + txt(ETAPA_TXT[s.etapas[1]]) + '\\ :\\ ' + txt(PROCESSOS[processoDe(s)].curto) },
          esquema: { id: 'bg-ciclo-rochas', opcoes: { processo: s.certo } },
        };
        if (formato === 'vf') {
          return vfUma(rng, ex, s, {
            falso: (r, x) => escolher(r, ID_PROCESSOS.filter((q) => q !== x.certo)),
            frase: (x, q) => 'Esta transformação dá-se por ' + PROCESSOS[q].curto + '.',
            erroFalsa: (x, q) => ({ codigo: CODIGO_PROCESSO[q], explicacao: PROCESSOS[q].faz + ' ' + explicaProcesso(x) }),
            erroVerdadeira: (x) => ({ codigo: 'nao_reconheceu_o_processo', explicacao: respondeuFalso(explicaProcesso(x)) }),
            verificar: processoDe,
          });
        }
        const outros = Manual.aleatorio.baralhar(rng, ID_PROCESSOS.filter((q) => q !== s.certo)).slice(0, 3);
        const erros = outros.map((q) => ({
          codigo: CODIGO_PROCESSO[q],
          texto: PROCESSOS[q].opcao,
          explicacao: 'Escolheste «' + PROCESSOS[q].opcao.replace(/\.$/, '') + '». ' + PROCESSOS[q].faz + ' ' + explicaProcesso(s),
        }));
        ex.enunciado += 'Que processo provoca esta transformação?';
        ex.dados = { id: s.id };
        return A.fecharTexto(rng, ex, PROCESSOS[s.certo].opcao, erros, PROCESSOS[processoDe(s)].opcao);
      });
    },
    verificarIndependente(p) {
      const s = TRANSFORMACOES.find((e) => e.id === p.dados.id);
      const q = s && processoDe(s);
      if (!q) return false;
      if (p.formato === 'vf') return p.correta === (q === p.dados.afirma);
      return p.opcoes[p.correta] === PROCESSOS[q].opcao;
    },
    limites(p) {
      return TRANSFORMACOES.some((e) => e.id === p.dados.id);
    },
  });

  // Textura e arrefecimento das rochas magmáticas. textura: a textura de uma amostra → intrusiva ou extrusiva
  // (verificação: os cristais veem-se?); local: onde arrefeceu o magma → os cristais veem-se ou não (verificação: a
  // profundidade). As cores estão equilibradas (há intrusivas escuras e extrusivas claras).
  const TEXTURAS = [
    { id: 'granito-claro', texto: 'uma rocha clara, com cristais de quartzo, feldspato e mica de vários milímetros, bem visíveis', cristais: true },
    { id: 'granito-rosado', texto: 'uma rocha rosada, com cristais grandes de feldspato e de quartzo, visíveis à vista desarmada', cristais: true },
    { id: 'granular-clara', texto: 'uma rocha clara de textura granular, com cristais engrenados de 1 a 2 cm', cristais: true },
    { id: 'gabro-escuro', texto: 'uma rocha escura, com cristais grandes, visíveis à vista desarmada, e sem vesículas', cristais: true },
    { id: 'gabro-granular', texto: 'uma rocha escura de textura granular, com cristais engrenados de vários milímetros', cristais: true },
    { id: 'gabro-pesado', texto: 'uma rocha escura e pesada, em que se distinguem bem os cristais de cada mineral', cristais: true },
    { id: 'basalto-negro', texto: 'uma rocha negra, de grão tão fino que não se distinguem cristais à vista desarmada', cristais: false },
    { id: 'basalto-vesiculas', texto: 'uma rocha escura, de grão muito fino, com muitas pequenas bolhas (vesículas)', cristais: false },
    { id: 'obsidiana', texto: 'um vidro vulcânico negro e brilhante, sem cristais, que parte em superfícies curvas', cristais: false },
    { id: 'riolito', texto: 'uma rocha clara, de grão muito fino, sem cristais visíveis à vista desarmada', cristais: false },
    { id: 'pomes', texto: 'uma rocha clara e leve, cheia de vesículas, sem cristais visíveis, que flutua na água', cristais: false },
    { id: 'riolito-bandas', texto: 'uma rocha clara, de grão invisível à vista desarmada, com bandas finas de escoamento da lava', cristais: false },
  ];
  for (const s of TEXTURAS) { s.certo = s.cristais ? 'intrusiva' : 'extrusiva'; s.errado = s.cristais ? 'extrusiva' : 'intrusiva'; }
  const LOCAIS = [
    { id: 'macico', texto: 'magma que solidificou a vários quilómetros de profundidade, num grande maciço', superficie: false },
    { id: 'milhares-anos', texto: 'magma que arrefeceu durante milhares de anos no interior da crosta, sem chegar à superfície', superficie: false },
    { id: 'raiz-montanhas', texto: 'magma rico em sílica que cristalizou em profundidade, por baixo de uma cadeia de montanhas', superficie: false },
    { id: 'base-crosta', texto: 'magma pobre em sílica que arrefeceu lentamente na base da crosta oceânica', superficie: false },
    { id: 'camara', texto: 'magma que ficou retido na câmara magmática de um vulcão e aí solidificou muito devagar', superficie: false },
    { id: 'escoada', texto: 'lava que escorreu pela encosta de um vulcão e solidificou em poucos dias', superficie: true },
    { id: 'submarina', texto: 'lava que saiu no fundo do mar e arrefeceu em contacto com a água fria', superficie: true },
    { id: 'piroclasto', texto: 'lava lançada ao ar numa erupção, que solidificou antes de cair', superficie: true },
    { id: 'cratera', texto: 'lava rica em sílica que solidificou à superfície, junto à cratera', superficie: true },
    { id: 'ao-ar', texto: 'uma escoada de lava que solidificou à superfície, em contacto com o ar', superficie: true },
  ];
  for (const s of LOCAIS) { s.certo = s.superficie ? 'não se veem' : 'veem-se'; s.errado = s.superficie ? 'veem-se' : 'não se veem'; }
  const tipoTextura = (s) => (s.cristais ? 'intrusiva' : 'extrusiva');
  const cristaisDe = (s) => (s.superficie ? 'não se veem' : 'veem-se');
  const intrusivaDe = (ctx, s) => (ctx === 'textura' ? s.cristais : !s.superficie);
  const CODIGO_ARREF = { true: 'intrusiva_como_extrusiva', false: 'extrusiva_como_intrusiva' };
  const OPCAO_ARREF = {
    textura: (a, b) => 'A primeira é ' + a + '; a segunda, ' + b + '.',
    local: (a, b) => 'Na primeira, os cristais ' + a + '; na segunda, ' + b + '.',
  };
  function explicaArref(ctx, s) {
    if (ctx === 'textura') {
      return s.cristais
        ? 'Os cristais veem-se à vista desarmada: o magma arrefeceu devagar, em profundidade, e os cristais tiveram tempo para crescer. É intrusiva.'
        : 'Não se veem cristais: a lava arrefeceu depressa, à superfície, e os cristais ficaram muito pequenos ou nem se formaram. É extrusiva.';
    }
    return s.superficie
      ? 'A lava arrefeceu depressa, à superfície: os cristais ficam muito pequenos e não se veem à vista desarmada (rocha extrusiva).'
      : 'O magma arrefeceu devagar, em profundidade: os cristais crescem e veem-se à vista desarmada (rocha intrusiva).';
  }

  registar({
    subtema: 'ciclo-rochas', tipo: 'arrefecimento', nome: 'Textura e velocidade de arrefecimento (intrusiva ou extrusiva)',
    formatos: ['escolha', 'vf'], contextos: ['textura', 'local'], corpus: { textura: TEXTURAS, local: LOCAIS },
    gerar(semente, { formato, contexto, rng }) {
      return tentar(() => {
        const corpus = contexto === 'textura' ? TEXTURAS : LOCAIS;
        const criterio = { passo: 'Lembrar a relação', porque: 'Quanto mais devagar arrefece o magma, maiores ficam os cristais. **Intrusivas**: arrefecem devagar, em profundidade, e os cristais veem-se à vista desarmada. **Extrusivas**: arrefecem depressa, à superfície, e os cristais não se veem (ou nem se formam).' };
        const calc = (s) => (contexto === 'textura'
          ? txt('cristais visíveis? ' + (s.cristais ? 'sim' : 'não')) + ' \\Rightarrow ' + txt(tipoTextura(s))
          : txt(s.superficie ? 'à superfície' : 'em profundidade') + ' \\Rightarrow ' + txt('cristais ' + cristaisDe(s)));
        const verif = contexto === 'textura' ? tipoTextura : cristaisDe;
        const passoVer = contexto === 'textura' ? 'Ver se os cristais são visíveis' : 'Ver onde arrefeceu o magma';
        if (formato === 'vf') {
          const s = porValor(rng, corpus);
          return vfUma(rng, {
            enunciado: contexto === 'textura' ? 'Uma rocha magmática é ' + s.texto + '. ' : 'Uma rocha magmática formou-se a partir de ' + s.texto + '. ',
            resolucao: [criterio, { passo: 'Aplicar à rocha', porque: explicaArref(contexto, s) }],
            dados: { contexto },
            verificacao: { passo: passoVer, calculo: calc(s) },
          }, s, {
            frase: (x, v) => (contexto === 'textura' ? 'É uma rocha ' + v + '.' : 'Os seus cristais ' + v + ' à vista desarmada.'),
            erroFalsa: (x) => ({ codigo: CODIGO_ARREF[intrusivaDe(contexto, x)], explicacao: explicaArref(contexto, x) }),
            erroVerdadeira: (x) => ({ codigo: CODIGO_ARREF[intrusivaDe(contexto, x)], explicacao: respondeuFalso(explicaArref(contexto, x)) }),
            verificar: verif,
          });
        }
        const par = duas(rng, corpus);
        if (!par) return null;
        const [s1, s2] = par;
        const enunciado = contexto === 'textura'
          ? 'Observas duas rochas magmáticas. A primeira é ' + s1.texto + '. A segunda é ' + s2.texto + '. Pela textura, cada uma é intrusiva ou extrusiva?'
          : 'Duas rochas magmáticas formaram-se assim. A primeira, a partir de ' + s1.texto + '; a segunda, a partir de ' + s2.texto + '. Os cristais de cada uma veem-se à vista desarmada?';
        return grelha(rng, {
          enunciado,
          resolucao: [criterio, { passo: 'A primeira', porque: explicaArref(contexto, s1) }, { passo: 'A segunda', porque: explicaArref(contexto, s2) }],
          dados: { contexto, ids: [s1.id, s2.id] },
          verificacao: { passo: passoVer + ' em cada uma', calculo: calc(s1) + ';\\ ' + calc(s2) },
        }, s1, s2, {
          texto: OPCAO_ARREF[contexto],
          parte: (k, s) => 'Na ' + ORDF[k] + ' rocha, ' + explicaArref(contexto, s).replace(/^./, (c) => c.toLowerCase()),
          codigo: (s) => CODIGO_ARREF[intrusivaDe(contexto, s)],
          codigoDuplo: (a, b) => (intrusivaDe(contexto, a) === intrusivaDe(contexto, b) ? CODIGO_ARREF[intrusivaDe(contexto, a)] : 'trocou_intrusiva_com_extrusiva'),
          verificar: verif,
        });
      });
    },
    verificarIndependente(p) {
      const corpus = p.dados.contexto === 'textura' ? TEXTURAS : LOCAIS;
      const es = (p.dados.ids || [p.dados.id]).map((id) => corpus.find((e) => e.id === id));
      if (es.some((e) => !e)) return false;
      const v = es.map(p.dados.contexto === 'textura' ? tipoTextura : cristaisDe);
      if (p.formato === 'vf') return p.correta === (v[0] === p.dados.afirma);
      return p.opcoes[p.correta] === OPCAO_ARREF[p.dados.contexto](v[0], v[1]);
    },
    limites(p) {
      const corpus = p.dados.contexto === 'textura' ? TEXTURAS : LOCAIS;
      const ids = p.dados.ids || [p.dados.id];
      return ids.every((id) => corpus.some((e) => e.id === id)) && new Set(ids).size === ids.length;
    },
  });

  // ================================================================ raciocinio-tempo
  // Corte geológico gerado (Manual.geologia.gerarCorte), mostrado no enunciado em bg-estratos no modo 'so-ver'.
  // Pergunta-se a relação de idade entre elementos com uma relação direta (relacoesCorte) e o princípio que a mostra.
  //
  // Só se oferecem afirmações coerentes com os tipos dos elementos. Cada par de tipos tem duas relações possíveis
  // (ORIENTACOES), e a afirmação errada é sempre a outra relação do mesmo par de tipos:
  // - camada + falha: a falha corta a camada (interseção) ou a camada cobre a falha (sobreposição);
  // - camada + intrusão: a intrusão atravessa a camada (interseção) ou a camada tem fragmentos dela (inclusão);
  // - falha + intrusão: uma corta a outra (interseção, nos dois sentidos);
  // - discordância + falha ou intrusão: a discordância trunca a estrutura ou a estrutura atravessa a discordância
  //   (interseção, nos dois sentidos);
  // - camada + discordância: a camada está por baixo ou por cima da superfície de erosão (sobreposição, nos dois sentidos;
  //   nunca se oferece a interseção, que também se podia defender para a camada truncada por baixo).
  // A camada que cobre uma intrusão sem ter fragmentos dela fica de fora (seria sobreposição contra inclusão).
  // Sorteia-se primeiro o par de tipos e depois a relação (1/2 cada): assim, quem vê os tipos não sabe qual das duas
  // afirmações coerentes é a certa, e tem de ler a figura.
  // escolha: dois pares do mesmo corte, e as 4 opções são as combinações {certa, outra} × {certa, outra}.
  // vf: um par, e a afirmação é a relação certa ou a outra, por igual.
  const PRINCIPIOS = { sobreposicao: 'sobreposição', intersecao: 'interseção', inclusao: 'inclusão' };
  const DIZ = {
    sobreposicao: 'o que se formou por cima é mais recente do que o que está por baixo',
    intersecao: 'quem corta é mais recente do que o que é cortado',
    inclusao: 'os fragmentos incluídos numa rocha são mais antigos do que a rocha que os contém',
  };
  // «mais antigo» → «mais recente», pelo par de tipos: o princípio de cada relação possível.
  const ORIENTACOES = {
    'camada<falha': 'intersecao', 'falha<camada': 'sobreposicao',
    'camada<intrusao': 'intersecao', 'intrusao<camada': 'inclusao',
    'intrusao<falha': 'intersecao', 'falha<intrusao': 'intersecao',
    'falha<discordancia': 'intersecao', 'discordancia<falha': 'intersecao',
    'intrusao<discordancia': 'intersecao', 'discordancia<intrusao': 'intersecao',
    'camada<discordancia': 'sobreposicao', 'discordancia<camada': 'sobreposicao',
  };
  const FAMILIAS = [
    ['camada<falha', 'falha<camada'], ['camada<intrusao', 'intrusao<camada'], ['intrusao<falha', 'falha<intrusao'],
    ['falha<discordancia', 'discordancia<falha'], ['intrusao<discordancia', 'discordancia<intrusao'], ['camada<discordancia', 'discordancia<camada'],
  ];
  // Código do erro de quem toma a relação certa (chave «mais antigo<mais recente») pela outra do mesmo par de tipos.
  const CODIGO_RELACAO = {
    'camada<falha': 'tomou_um_corte_por_sobreposicao', 'falha<camada': 'tomou_a_sobreposicao_por_um_corte',
    'camada<intrusao': 'tomou_um_corte_por_inclusao', 'intrusao<camada': 'inverteu_o_principio_da_inclusao',
    'intrusao<falha': 'inverteu_o_principio_da_intersecao', 'falha<intrusao': 'inverteu_o_principio_da_intersecao',
    'falha<discordancia': 'inverteu_o_principio_da_intersecao', 'discordancia<falha': 'inverteu_o_principio_da_intersecao',
    'intrusao<discordancia': 'inverteu_o_principio_da_intersecao', 'discordancia<intrusao': 'inverteu_o_principio_da_intersecao',
    'camada<discordancia': 'inverteu_o_principio_da_sobreposicao', 'discordancia<camada': 'inverteu_o_principio_da_sobreposicao',
  };
  const curtaEl = (e) => (e.tipo === 'camada' ? 'camada de ' + e.rocha : e.tipo === 'intrusao' ? 'intrusão de ' + e.rocha : e.tipo === 'falha' ? 'falha' : 'discordância');
  const nomeEl = (e) => e.rotulo + ' (' + curtaEl(e) + ')';
  // Frase da relação direta entre o mais antigo (a) e o mais recente (b), pelo princípio pr.
  function relacaoTxt(a, b, pr) {
    if (pr === 'intersecao') return 'a ' + curtaEl(b) + ' ' + b.rotulo + ' corta a ' + curtaEl(a) + ' ' + a.rotulo;
    if (pr === 'inclusao') return 'a ' + curtaEl(b) + ' ' + b.rotulo + ' tem fragmentos da ' + curtaEl(a) + ' ' + a.rotulo;
    if (b.tipo === 'discordancia') return 'a discordância ' + b.rotulo + ' é a superfície de erosão que está por cima da ' + curtaEl(a) + ' ' + a.rotulo;
    if (a.tipo === 'discordancia') return 'a ' + curtaEl(b) + ' ' + b.rotulo + ' depositou-se sobre a superfície de erosão (discordância) ' + a.rotulo;
    return 'a ' + curtaEl(b) + ' ' + b.rotulo + ' formou-se por cima da ' + curtaEl(a) + ' ' + a.rotulo + ', sem ser cortada por ela';
  }
  // Os quatro tipos de elemento são femininos (camada, falha, intrusão, discordância): «mais antiga».
  const afirmacaoCorte = (velho, novo, pr) => velho.rotulo + ' é mais antiga do que ' + novo.rotulo + ' (' + PRINCIPIOS[pr] + ')';
  const chaveRel = (velho, novo) => velho.tipo + '<' + novo.tipo;
  // Princípio de uma relação direta lido só dos campos dos elementos (método independente da verificação).
  function principioDe(a, b) {
    if ((b.corta || []).includes(a.id) || (b.atravessa || []).includes(a.id)) return 'intersecao';
    if ((b.inclusoes || []).includes(a.id)) return 'inclusao';
    if (b.tipo === 'discordancia' && (a.coberta === b.id)) return 'intersecao';
    return 'sobreposicao';
  }
  // Relação certa de um par (pela ordem completa do corte) e a afirmação coerente oposta (o outro sentido do par de tipos).
  function certaEOutra(corte, idA, idB) {
    const el = (id) => corte.elementos.find((e) => e.id === id);
    const { ordem } = Geo().ordemCorte(corte);
    const a = el(idA), b = el(idB);
    const velho = ordem.indexOf(a.id) < ordem.indexOf(b.id) ? a : b;
    const novo = velho === a ? b : a;
    return { velho, novo, pr: principioDe(velho, novo), outraPr: ORIENTACOES[chaveRel(novo, velho)] };
  }
  // Pares do corte com uma só relação direta, cujo sentido é a chave pedida (e com o princípio que essa chave tem).
  function paresCom(corte, chave) {
    const todas = Geo().relacoesCorte(corte);
    const tipoDe = (id) => corte.elementos.find((e) => e.id === id).tipo;
    return todas.filter((x) => tipoDe(x[0]) + '<' + tipoDe(x[1]) === chave && x[2] === ORIENTACOES[chave]
      && todas.filter((y) => new Set([x[0], x[1], y[0], y[1]]).size === 2).length === 1);
  }
  const sortearRelacao = (rng) => escolher(rng, escolher(rng, FAMILIAS));

  registar({
    subtema: 'raciocinio-tempo', tipo: 'corte', nome: 'Ordem de elementos num corte geológico e princípio usado',
    formatos: ['escolha', 'vf'], rotulos: PRINCIPIOS, orientacoes: ORIENTACOES,
    gerar(semente, { formato, rng }) {
      return tentar(() => {
        const chaves = formato === 'vf' ? [sortearRelacao(rng)] : [sortearRelacao(rng), sortearRelacao(rng)];
        let corte, sementeCorte, rels;
        for (let k = 0; k < 4000 && !rels; k++) {
          sementeCorte = inteiro(rng, 1, 2147483646);
          corte = Geo().gerarCorte(Manual.aleatorio.criar(sementeCorte));
          const c1 = paresCom(corte, chaves[0]);
          if (!c1.length) continue;
          const r1 = escolher(rng, c1);
          if (chaves.length === 1) { rels = [r1]; break; }
          // o segundo par é outro par (pode partilhar um elemento com o primeiro)
          const c2b = paresCom(corte, chaves[1]).filter((x) => new Set([x[0], x[1], r1[0], r1[1]]).size > 2);
          if (c2b.length) rels = [r1, escolher(rng, c2b)];
        }
        if (!rels) return null;
        const el = (id) => corte.elementos.find((e) => e.id === id);
        const pares = rels.map((r) => [el(r[0]), el(r[1])].sort((x, y) => (x.rotulo < y.rotulo ? -1 : 1)));
        const { ordem } = Geo().ordemCorte(corte);
        const info = rels.map((r) => ({ velho: el(r[0]), novo: el(r[1]), pr: r[2], outraPr: ORIENTACOES[chaveRel(el(r[1]), el(r[0]))] }));
        const verif = pares.map(([a, b]) => certaEOutra(corte, a.id, b.id));
        const explica = (i) => maiuscula(relacaoTxt(i.velho, i.novo, i.pr)) + ': pelo princípio da ' + PRINCIPIOS[i.pr] + ', ' + i.velho.rotulo + ' é mais antiga do que ' + i.novo.rotulo + '.';
        const tipos = {};
        const rotulos = {};
        for (const [a, b] of pares) { tipos[a.rotulo] = a.tipo; tipos[b.rotulo] = b.tipo; rotulos[a.id] = a.rotulo; rotulos[b.id] = b.rotulo; }
        const ex = {
          enunciado: '',
          resolucao: info.map((i, k) => ({ passo: 'Par ' + pares[k][0].rotulo + ' e ' + pares[k][1].rotulo, porque: explica(i) + ' ' + maiuscula(DIZ[i.pr]) + '.' })),
          dados: { sementeCorte, pares: pares.map(([a, b]) => [a.id, b.id]), rotulos, tipos },
          verificacao: { passo: 'Pela ordem completa do corte, do mais antigo para o mais recente (as letras pela ordem), e pelo campo que liga cada par', calculo: ordem.map((id) => el(id).rotulo).join(' \\to ') + '\\ ;\\ ' + verif.map((v) => txt(PRINCIPIOS[v.pr])).join(',\\ ') },
          figuraEnunciado: { id: 'bg-estratos', opcoes: { semente: sementeCorte, modo: 'so-ver' } },
          esquema: { id: 'bg-estratos', opcoes: { semente: sementeCorte } },
        };
        if (formato === 'vf') {
          const i = info[0];
          const verdadeira = rng() < 0.5;
          const [x, y, pp] = verdadeira ? [i.velho, i.novo, i.pr] : [i.novo, i.velho, i.outraPr];
          ex.enunciado = 'No corte geológico da figura, considera ' + nomeEl(pares[0][0]) + ' e ' + nomeEl(pares[0][1]) + '. Pelo princípio da ' + PRINCIPIOS[pp] + ', ' + x.rotulo + ' é mais antiga do que ' + y.rotulo + '.';
          ex.correta = verdadeira;
          ex.errosTipicos = [verdadeira
            ? { codigo: 'rejeitou_uma_relacao_de_idade_correta', explicacao: respondeuFalso(explica(i)) }
            : { codigo: CODIGO_RELACAO[chaveRel(i.velho, i.novo)], explicacao: 'É ao contrário. ' + explica(i) }];
          ex.dados.afirma = [x.id, y.id, pp];
          const v = verif[0];
          ex.verificacao.valor = x.id === v.velho.id && pp === v.pr;
          return ex;
        }
        const slot = (i, certa) => (certa ? afirmacaoCorte(i.velho, i.novo, i.pr) : afirmacaoCorte(i.novo, i.velho, i.outraPr));
        const texto = (c1, c2) => slot(info[0], c1) + '; ' + slot(info[1], c2) + '.';
        const erros = [];
        for (const c1 of [true, false]) for (const c2 of [true, false]) {
          if (c1 && c2) continue;
          const t = texto(c1, c2);
          const partes = [c1 ? '' : 'No primeiro par, é ao contrário. ' + explica(info[0]), c2 ? '' : 'No segundo par, é ao contrário. ' + explica(info[1])].filter(Boolean);
          erros.push({
            codigo: !c1 && !c2 ? 'errou_as_duas_relacoes_de_idade' : CODIGO_RELACAO[chaveRel(c1 ? info[1].velho : info[0].velho, c1 ? info[1].novo : info[0].novo)],
            texto: t,
            explicacao: 'Escolheste «' + t.replace(/\.$/, '') + '». ' + partes.join(' '),
          });
        }
        ex.enunciado = 'No corte geológico da figura, considera dois pares de elementos com uma relação de idade direta. Primeiro par: '
          + nomeEl(pares[0][0]) + ' e ' + nomeEl(pares[0][1]) + '. Segundo par: ' + nomeEl(pares[1][0]) + ' e ' + nomeEl(pares[1][1])
          + '. Em cada par, qual é o elemento mais antigo, e por que princípio?';
        const textoV = afirmacaoCorte(verif[0].velho, verif[0].novo, verif[0].pr) + '; ' + afirmacaoCorte(verif[1].velho, verif[1].novo, verif[1].pr) + '.';
        return A.fecharTexto(rng, ex, texto(true, true), erros, textoV);
      });
    },
    verificarIndependente(p) {
      const d = p.dados;
      const corte = Geo().gerarCorte(Manual.aleatorio.criar(d.sementeCorte));
      const el = (id) => corte.elementos.find((e) => e.id === id);
      if (d.pares.some(([a, b]) => !el(a) || !el(b) || el(a).rotulo !== d.rotulos[a] || el(b).rotulo !== d.rotulos[b])) return false;
      const v = d.pares.map(([a, b]) => certaEOutra(corte, a, b));
      if (p.formato === 'vf') return p.correta === (d.afirma[0] === v[0].velho.id && d.afirma[1] === v[0].novo.id && d.afirma[2] === v[0].pr);
      return p.opcoes[p.correta] === v.map((x) => afirmacaoCorte(x.velho, x.novo, x.pr)).join('; ') + '.';
    },
    limites(p) {
      const d = p.dados;
      const ids = d.pares.flat();
      return Number.isInteger(d.sementeCorte) && d.sementeCorte > 0 && d.pares.every(([a, b]) => a !== b)
        && (d.pares.length === 1 || new Set(ids).size >= 3) && p.figuraEnunciado.opcoes.modo === 'so-ver';
    },
  });

  // Datação radiométrica com n inteiro de 1 a 5 (spec §9.2). Amostras plausíveis para cada par (a idade nunca passa
  // da idade da Terra): ¹⁴C em restos de seres vivos (até 5 meias-vidas, ≈ 28 650 anos); ⁴⁰K em rochas vulcânicas
  // (até 3, 3750 Ma); ²³⁵U em zircões (até 4, 2816 Ma) e num basalto lunar (5, 3520 Ma); ²³⁸U num meteorito (1, 4470 Ma).
  // Razão filho/pai = 2ⁿ − 1 só com um filho único que se acumula na rocha: nunca com o ⁴⁰K (ramificado) nem com o ¹⁴C.
  const AMOSTRAS_DATACAO = [
    { par: 'C-14', ns: [1, 2, 3, 4, 5], razao: false, unidade: 'anos', de: 'do carvão', em: 'Num pedaço de carvão de uma fogueira pré-histórica', tinha: 'que a madeira tinha quando a árvore morreu' },
    { par: 'C-14', ns: [1, 2, 3, 4, 5], razao: false, unidade: 'anos', de: 'do osso', em: 'Num osso de mamute', tinha: 'que o osso tinha quando o animal morreu' },
    { par: 'K-40', ns: [1, 2, 3], razao: false, unidade: 'Ma', de: 'da escoada', em: 'Numa escoada de basalto', tinha: 'que a rocha tinha quando se formou' },
    { par: 'K-40', ns: [1, 2, 3], razao: false, unidade: 'Ma', de: 'da camada de cinzas', em: 'Numa camada de cinzas vulcânicas', tinha: 'que as cinzas tinham quando se formaram' },
    { par: 'U-235', ns: [1, 2, 3, 4], razao: true, unidade: 'Ma', de: 'do cristal', em: 'Num cristal de zircão de um granito', tinha: 'que o cristal tinha quando se formou' },
    { par: 'U-235', ns: [1, 2, 3, 4], razao: true, unidade: 'Ma', de: 'do cristal', em: 'Num cristal de zircão de um gnaisse', tinha: 'que o cristal tinha quando se formou' },
    { par: 'U-235', ns: [5], razao: true, unidade: 'Ma', de: 'da rocha', em: 'Num basalto trazido da Lua pelas missões Apollo', tinha: 'que a rocha tinha quando se formou' },
    { par: 'U-238', ns: [1], razao: true, unidade: 'Ma', de: 'do meteorito', em: 'Num meteorito encontrado na Antártida', tinha: 'que o meteorito tinha quando se formou' },
  ];
  const fracTex = (n) => '\\tfrac{1}{' + 2 ** n + '}';
  const valorUnid = (anos, u) => (u === 'Ma' ? anos / 1e6 : anos);
  // valor de um erro como se mostra: inteiro, ou com uma casa (Ma) / às unidades (anos), com «≈»
  function valorErro(v, u) {
    const r = u === 'Ma' ? Math.round(v * 10) / 10 : Math.round(v);
    return { valor: r, texto: (Math.abs(r - v) > 1e-9 ? '≈ ' : '') + numTxt(r) + ' ' + u };
  }

  registar({
    subtema: 'raciocinio-tempo', tipo: 'datacao', nome: 'Idade radiométrica pelo número de meias-vidas',
    formatos: ['numerica'], contextos: ['fracao', 'razao'],
    gerar(semente, { formato, contexto, rng }) {
      return tentar(() => {
        const am = escolher(rng, AMOSTRAS_DATACAO.filter((x) => contexto === 'fracao' || x.razao));
        const n = escolher(rng, am.ns);
        const mv = D().meiasVidas[am.par];
        const T = mv.anos;
        const u = am.unidade;
        const anos = Geo().idadeRadiometrica(am.par, n);
        const resposta = valorUnid(anos, u);
        const r = Geo().razaoFilhoPai(n);
        const mvTxt = anosTxt(T);
        const passoN = contexto === 'fracao'
          ? { passo: 'Número de meias-vidas', porque: 'Em cada meia-vida, a quantidade de isótopo-pai cai para metade: ao fim de $n$ meias-vidas resta $\\tfrac{1}{2^n}$.', calculo: fracTex(n) + ' = \\tfrac{1}{2^{' + n + '}} \\Rightarrow n = ' + n }
          : { passo: 'Fração de isótopo-pai que resta', porque: 'Cada núcleo de pai que decai dá um núcleo de filho. Se há ' + r + ' ' + (r === 1 ? 'núcleo' : 'núcleos') + ' de filho por cada núcleo de pai, de cada ' + (r + 1) + ' núcleos de pai iniciais resta 1.', calculo: '\\dfrac{1}{1 + ' + r + '} = ' + fracTex(n) + ' = \\tfrac{1}{2^{' + n + '}} \\Rightarrow n = ' + n };
        const tAnos = T >= 1e6 ? cient(anos) : A.tex(anos, 0);
        const passoT = { passo: 'Idade', porque: 'A idade é o número de meias-vidas a multiplicar pela meia-vida, $t = n \\times$ meia-vida' + (u === 'Ma' ? '; em milhões de anos, divide-se por $10^{6}$.' : '.'), calculo: 't = ' + (n === 1 ? '' : n + ' \\times ') + (T >= 1e6 ? cient(T) : A.tex(T, 0)) + (n === 1 ? '' : ' = ' + tAnos) + '\\ ' + txt('anos') + (u === 'Ma' ? ' = ' + A.tex(resposta, 1) + '\\ ' + txt('Ma') : '') };
        const enunciado = contexto === 'fracao'
          ? am.em + ' resta $' + fracTex(n) + '$ do ' + mv.pai + ' ' + am.tinha + '. A meia-vida do ' + mv.pai + ' é de ' + mvTxt + '. '
          : am.em + ', por cada núcleo de ' + mv.pai + ' há ' + r + ' ' + (r === 1 ? 'núcleo' : 'núcleos') + ' de ' + mv.filho + ' (razão filho/pai = ' + r + '). Supõe que, quando se formou, não tinha ' + mv.filho + '. A meia-vida do ' + mv.pai + ' é de ' + mvTxt + '. ';
        const pede = u === 'Ma' ? 'Calcula a idade ' + am.de + ', em milhões de anos (Ma).' : 'Calcula a idade ' + am.de + ', em anos.';
        const extra = am.par === 'U-238'
          ? [{ passo: 'Comparar', porque: 'É uma rocha extraterrestre muito antiga, perto da idade do Sistema Solar (≈ ' + dec((D().escalaTempo[0].inicioMa / 1000).toFixed(2)) + ' Ga, a idade dos meteoritos mais primitivos, que é a que se dá à Terra).' }]
          : am.ns[0] === 5 ? [{ passo: 'Comparar', porque: 'As rochas da Lua são muito antigas: a sua datação radiométrica ajuda a reconstituir a história do Sistema Solar.' }] : [];
        const ex = {
          enunciado: enunciado + pede,
          resolucao: [passoN, passoT].concat(extra),
          dados: { contexto, par: am.par, n, unidade: u, amostra: am.em },
          esquema: { id: 'bg-decaimento', opcoes: { par: am.par, n } },
        };
        const mostra = (v) => valorErro(valorUnid(v, u), u);
        const erros = [];
        const add = (codigo, anosErr, frase) => {
          const m = mostra(anosErr);
          erros.push({ codigo, valor: m.valor, explicacao: frase(m.texto) });
        };
        const certoTxt = numTxt(resposta) + ' ' + u;
        if (contexto === 'fracao') {
          add('usou_o_denominador_como_numero_de_meias_vidas', 2 ** n * T, (t) => 'Usaste $n = ' + 2 ** n + '$, o denominador da fração, e obtiveste ' + t + '. Mas $' + fracTex(n) + ' = \\tfrac{1}{2^{' + n + '}}$: ' + (n === 1 ? 'passou 1 meia-vida' : 'passaram ' + n + ' meias-vidas') + ', e a idade é ' + certoTxt + '.');
          if (1 / 2 ** n >= 0.02 * n) add('multiplicou_a_meia_vida_pela_fracao_de_pai', T / 2 ** n, (t) => 'Multiplicaste a meia-vida pela fração de pai e obtiveste ' + t + '. A fração serve para contar as meias-vidas ($n = ' + n + '$); a idade é $n \\times$ meia-vida, ' + certoTxt + '.');
        } else {
          add('usou_o_denominador_como_numero_de_meias_vidas', (r + 1) * T, (t) => 'Usaste $n = ' + (r + 1) + '$, o denominador da fração $\\tfrac{1}{' + (r + 1) + '}$, e obtiveste ' + t + '. Mas $\\tfrac{1}{' + (r + 1) + '} = \\tfrac{1}{2^{' + n + '}}$: $n = ' + n + '$ e a idade é ' + certoTxt + '.');
          if (n >= 2) add('usou_a_razao_filho_pai_como_numero_de_meias_vidas', r * T, (t) => 'Tomaste a razão filho/pai (' + r + ') pelo número de meias-vidas e obtiveste ' + t + '. A razão diz quantos filhos há por cada pai: resta $\\tfrac{1}{' + (r + 1) + '}$ do pai, logo $n = ' + n + '$ e a idade é ' + certoTxt + '.');
        }
        if (n >= 2) add('dividiu_a_meia_vida_pelo_numero_de_meias_vidas', T / n, (t) => 'Dividiste a meia-vida por ' + n + ' e obtiveste ' + t + '. Cada meia-vida que passa soma tempo: a idade é $' + n + ' \\times$ meia-vida, ' + certoTxt + '.');
        // com n = 1 (e com n = 2 na razão), contar uma meia-vida a mais dá o mesmo valor que outro erro: junta-se à explicação dele
        const igual = erros.find((e) => Math.abs(e.valor - mostra((n + 1) * T).valor) < 1e-9);
        if (igual) igual.explicacao += ' É também o que dá contar ' + (n + 1) + ' meias-vidas em vez de ' + n + '.';
        else add('contou_uma_meia_vida_a_mais', (n + 1) * T, (t) => 'Contaste ' + (n + 1) + ' meias-vidas e obtiveste ' + t + '. De 1 a $' + fracTex(n) + '$ a quantidade de pai cai para metade ' + n + ' ' + (n === 1 ? 'vez' : 'vezes') + ': $n = ' + n + '$ e a idade é ' + certoTxt + '.');
        // verificação: metades sucessivas até à fração (ou até a razão 2ᵏ − 1), sem a fórmula
        const passos = [];
        let f = 1, k = 0;
        const alvo = contexto === 'fracao' ? 1 / 2 ** n : 1 / (r + 1);
        while (f > alvo + 1e-12 && k < 10) { f /= 2; k++; passos.push(fracTex(k)); }
        const verificacao = {
          passo: 'Contar as metades, uma a uma, desde 1 até à fração de pai que resta, e somar uma meia-vida por cada uma',
          calculo: '1 \\to ' + passos.join(' \\to ') + '\\ (' + k + '\\ ' + txt(k === 1 ? 'metade' : 'metades') + ')',
          valor: valorUnid(k * T, u),
        };
        const tol = { toleranciaRelativa: 0.001 };
        return A.fechar(rng, formato, ex, Object.assign({ resposta, unidade: u, erros, verificacao }, tol));
      });
    },
    verificarIndependente(p) {
      const d = p.dados;
      const mv = Manual.dadosGeologia.meiasVidas[d.par];
      if (!mv) return false;
      // fração de pai pela leitura do enunciado (\tfrac{1}{N} ou razão filho/pai = R)
      const m = p.enunciado.match(d.contexto === 'fracao' ? /\\tfrac\{1\}\{(\d+)\}/ : /razão filho\/pai = (\d+)/);
      if (!m) return false;
      const denominador = d.contexto === 'fracao' ? Number(m[1]) : Number(m[1]) + 1;
      let k = 0, q = denominador;
      while (q > 1 && q % 2 === 0) { q /= 2; k++; }
      if (q !== 1) return false;
      const anos = k * mv.anos;
      return A.confere(p, d.unidade === 'Ma' ? anos / 1e6 : anos);
    },
    limites(p) {
      const d = p.dados;
      const idadeMa = Manual.geologia.idadeRadiometrica(d.par, d.n) / 1e6;
      return Number.isInteger(d.n) && d.n >= 1 && d.n <= 5 && d.par !== 'Rb-87'
        && !(d.contexto === 'razao' && (d.par === 'K-40' || d.par === 'C-14'))
        && idadeMa <= Manual.dadosGeologia.escalaTempo[0].inicioMa;
    },
  });

  // Fósseis, datação relativa ou numérica, e atualismo (inclui a datação de rochas extraterrestres).
  // fosseis: duracao ('curta' | 'longa') e distribuicao ('ampla' | 'restrita') → idade se curta e ampla; fácies se
  // longa num ambiente restrito. datacao: quer ('anos' | 'ordem') → numérica ou relativa. atualismo: a evidência →
  // a conclusão pelo quadro do atualismo da página.
  const FOSSEIS = [
    { id: 'trilobites', texto: 'espécies de trilobites que viveram poucos milhões de anos e se espalharam por mares de todo o mundo', duracao: 'curta', distribuicao: 'ampla' },
    { id: 'amonites', texto: 'espécies de amonites que existiram pouco tempo, no Mesozoico, e se espalharam por quase todos os mares', duracao: 'curta', distribuicao: 'ampla' },
    { id: 'graptolitos', texto: 'graptólitos, pequenos animais coloniais que flutuavam nos mares do Paleozoico, cada espécie durante pouco tempo', duracao: 'curta', distribuicao: 'ampla' },
    { id: 'foraminiferos', texto: 'foraminíferos (seres unicelulares com carapaça) de espécies que duraram pouco e viviam em mares de todo o mundo', duracao: 'curta', distribuicao: 'ampla' },
    { id: 'amonite-1ma', texto: 'uma espécie de amonite que só existiu cerca de um milhão de anos e se encontra em rochas marinhas de vários continentes', duracao: 'curta', distribuicao: 'ampla' },
    { id: 'corais', texto: 'corais de recife, que existem há centenas de milhões de anos, mas só em mares quentes, pouco fundos e de águas limpas', duracao: 'longa', distribuicao: 'restrita' },
    { id: 'fetos', texto: 'fetos arborescentes, plantas de florestas pantanosas de clima quente e húmido, que existem desde o Paleozoico', duracao: 'longa', distribuicao: 'restrita' },
    { id: 'lingulas', texto: 'língulas, animais de concha que vivem há mais de 400 milhões de anos, sempre em lodos de zonas litorais pouco fundas', duracao: 'longa', distribuicao: 'restrita' },
    { id: 'ostras', texto: 'ostras, que existem há mais de 200 milhões de anos e vivem fixas em fundos marinhos pouco profundos, junto à costa', duracao: 'longa', distribuicao: 'restrita' },
    { id: 'estromatolitos', texto: 'estromatólitos, construídos por bactérias desde há mais de 3000 milhões de anos, só em águas pouco fundas e muito salgadas', duracao: 'longa', distribuicao: 'restrita' },
  ];
  for (const s of FOSSEIS) { s.certo = s.duracao === 'curta' ? 'idade' : 'fácies'; s.errado = s.certo === 'idade' ? 'fácies' : 'idade'; }
  const tipoFossil = (s) => (s.duracao === 'curta' && s.distribuicao === 'ampla' ? 'idade' : 'fácies');
  const DATACOES = [
    { id: 'pedreira', texto: 'ordenar, do mais antigo para o mais recente, os estratos de uma pedreira', quer: 'ordem' },
    { id: 'filao-falha', texto: 'saber se um filão é mais antigo ou mais recente do que a falha que o corta', quer: 'ordem' },
    { id: 'amonites-continentes', texto: 'dar a mesma idade a dois estratos de continentes diferentes, com as mesmas amonites', quer: 'ordem' },
    { id: 'era-trilobites', texto: 'saber em que era se depositou um estrato, pelas trilobites que contém', quer: 'ordem' },
    { id: 'discordancia', texto: 'saber qual de dois estratos separados por uma discordância tem maior idade', quer: 'ordem' },
    { id: 'escoada', texto: 'saber há quanto tempo, em anos, se formou uma escoada de basalto que cobre um estrato com fósseis', quer: 'anos' },
    { id: 'meteorito', texto: 'determinar a idade de um meteorito encontrado na Antártida, em milhões de anos', quer: 'anos' },
    { id: 'lua', texto: 'medir a idade, em anos, de uma rocha trazida da Lua pelas missões Apollo', quer: 'anos' },
    { id: 'mamute', texto: 'saber há quantos anos viveu um mamute, a partir do ¹⁴C dos seus ossos fósseis', quer: 'anos' },
    { id: 'terra', texto: 'estimar a idade da Terra, em anos, a partir dos meteoritos mais primitivos', quer: 'anos' },
  ];
  for (const s of DATACOES) { s.certo = s.quer === 'anos' ? 'numérica' : 'relativa'; s.errado = s.certo === 'numérica' ? 'relativa' : 'numérica'; }
  const tipoDatacao = (s) => (s.quer === 'anos' ? 'numérica' : 'relativa');
  // Conclusões do atualismo (quadro da página), com textos de comprimento parecido e sem as palavras das evidências
  // («ondulação», «vale», «corais», «almofadas»…), para que a opção certa não ecoe o enunciado.
  const CONCLUSOES = {
    'agua-pouco-funda': { opcao: 'Depósito em água pouco funda e agitada.', frase: 'deposição de areia em água pouco funda, com ondulação', atual: 'a água das praias e dos rios pouco fundos ondula a areia do fundo' },
    'lama-seca': { opcao: 'Lama exposta ao ar, que secou ao sol.', frase: 'lama exposta ao ar, que secou ao sol', atual: 'a lama que seca ao sol abre fendas em polígonos' },
    'mar-quente': { opcao: 'Mar quente, pouco fundo e de águas limpas.', frase: 'um mar quente, pouco fundo e de águas limpas', atual: 'os corais atuais vivem em mares quentes, pouco fundos e de águas limpas' },
    'erupcao-submarina': { opcao: 'Erupção de lava debaixo de água, no mar.', frase: 'uma erupção de lava debaixo de água', atual: 'a lava que sai debaixo de água arrefece em formas arredondadas, como almofadas' },
    glaciar: { opcao: 'Erosão e polimento por um glaciar.', frase: 'um glaciar a escavar e a polir o vale', atual: 'os glaciares atuais escavam vales em U e riscam e polem as rochas' },
  };
  const EVIDENCIA = { ondulacao: 'agua-pouco-funda', dessecacao: 'lama-seca', corais: 'mar-quente', almofadas: 'erupcao-submarina', 'vale-u': 'glaciar' };
  const ATUALISMO = [
    { id: 'ondulacao-1', texto: 'marcas de ondulação na superfície de um arenito antigo', evidencia: 'ondulacao' },
    { id: 'ondulacao-2', texto: 'pequenas cristas de areia, paralelas e regulares, conservadas numa camada de arenito', evidencia: 'ondulacao' },
    { id: 'dessecacao-1', texto: 'fendas de dessecação, em polígonos, num argilito', evidencia: 'dessecacao' },
    { id: 'dessecacao-2', texto: 'fendas em forma de polígonos, cheias de areia, no topo de uma camada de argila endurecida', evidencia: 'dessecacao' },
    { id: 'corais-1', texto: 'fósseis de corais num calcário', evidencia: 'corais' },
    { id: 'corais-2', texto: 'um calcário cheio de restos de corais de recife', evidencia: 'corais' },
    { id: 'almofadas-1', texto: 'basalto em almofadas («pillow lavas»)', evidencia: 'almofadas' },
    { id: 'almofadas-2', texto: 'escoadas de basalto em forma de almofadas arredondadas, empilhadas umas sobre as outras', evidencia: 'almofadas' },
    { id: 'vale-u-1', texto: 'um vale em U, com rochas polidas e estriadas', evidencia: 'vale-u' },
    { id: 'vale-u-2', texto: 'rochas polidas e riscadas por estrias paralelas, no fundo de um vale de montanha', evidencia: 'vale-u' },
  ];
  // fonte de verdade escrita em cada situação (a verificação usa o quadro EVIDENCIA)
  const VERDADE_ATUALISMO = { 'ondulacao-1': 'agua-pouco-funda', 'ondulacao-2': 'agua-pouco-funda', 'dessecacao-1': 'lama-seca', 'dessecacao-2': 'lama-seca', 'corais-1': 'mar-quente', 'corais-2': 'mar-quente', 'almofadas-1': 'erupcao-submarina', 'almofadas-2': 'erupcao-submarina', 'vale-u-1': 'glaciar', 'vale-u-2': 'glaciar' };
  for (const s of ATUALISMO) s.certo = VERDADE_ATUALISMO[s.id];
  const ROTULOS_ATUALISMO = {};
  for (const k of Object.keys(CONCLUSOES)) ROTULOS_ATUALISMO[k] = CONCLUSOES[k].opcao;
  const CODIGO_ATUALISMO = {
    'agua-pouco-funda': 'interpretou_como_agua_pouco_funda', 'lama-seca': 'interpretou_como_lama_que_secou', 'mar-quente': 'interpretou_como_mar_quente',
    'erupcao-submarina': 'interpretou_como_erupcao_submarina', glaciar: 'interpretou_como_glaciar',
  };
  const CODIGO_FOSSIL = { idade: 'fossil_de_idade_como_facies', 'fácies': 'fossil_de_facies_como_idade' };
  const CODIGO_DATACAO = { relativa: 'datacao_relativa_como_numerica', 'numérica': 'datacao_numerica_como_relativa' };
  const OPCAO_METODOS = {
    fosseis: (a, b) => 'O primeiro é um fóssil de ' + a + '; o segundo, de ' + b + '.',
    datacao: (a, b) => 'A primeira pede datação ' + a + '; a segunda, ' + b + '.',
  };
  function explicaMetodo(ctx, s) {
    if (ctx === 'fosseis') {
      return s.certo === 'idade'
        ? 'São de espécies que viveram pouco tempo e se espalharam por uma grande área: fósseis de idade, que servem para datar e correlacionar estratos.'
        : 'São de seres que viveram muito tempo, mas só num ambiente particular: fósseis de fácies, que indicam o ambiente em que a rocha se formou.';
    }
    if (ctx === 'datacao') {
      return s.certo === 'numérica'
        ? 'Quer-se a idade em anos: só a datação numérica (radiométrica) a dá, também em rochas extraterrestres, como os meteoritos e as rochas da Lua.'
        : 'Quer-se saber o que é mais antigo ou mais recente: é datação relativa, pelos princípios do raciocínio geológico e pelos fósseis de idade.';
    }
    const c = CONCLUSOES[s.certo];
    return 'Pelo atualismo, procura-se o processo atual que deixa as mesmas marcas: ' + c.atual + '. Logo, ali houve ' + c.frase + '.';
  }

  registar({
    subtema: 'raciocinio-tempo', tipo: 'metodos', nome: 'Fósseis de idade e de fácies, datação relativa e numérica, atualismo',
    formatos: ['escolha', 'vf'], contextos: ['fosseis', 'datacao', 'atualismo'],
    corpus: { fosseis: FOSSEIS, datacao: DATACOES, atualismo: ATUALISMO }, rotulos: ROTULOS_ATUALISMO,
    gerar(semente, { formato, contexto, rng }) {
      return tentar(() => {
        const criterio = {
          fosseis: { passo: 'Lembrar a diferença', porque: '**Fósseis de idade**: espécies que viveram pouco tempo e numa grande área (datam e correlacionam). **Fósseis de fácies**: seres que viveram muito tempo, mas só num ambiente particular (indicam o paleoambiente).' },
          datacao: { passo: 'Lembrar a diferença', porque: 'A **datação relativa** ordena os acontecimentos, sem anos; a **datação numérica** (radiométrica) dá a idade em anos, a partir do decaimento de isótopos radioativos.' },
          atualismo: { passo: 'Aplicar o atualismo', porque: 'Os processos que hoje observamos atuaram também no passado: «o presente é a chave do passado».' },
        }[contexto];
        const verif = contexto === 'fosseis' ? tipoFossil : contexto === 'datacao' ? tipoDatacao : (s) => EVIDENCIA[s.evidencia];
        const calc = (s) => (contexto === 'fosseis'
          ? txt('tempo de vida ' + s.duracao + ', área ' + s.distribuicao) + ' \\Rightarrow ' + txt(tipoFossil(s))
          : contexto === 'datacao' ? txt(s.quer === 'anos' ? 'idade em anos' : 'ordem') + ' \\Rightarrow ' + txt(tipoDatacao(s))
            : txt('evidência') + ' \\Rightarrow ' + txt(CONCLUSOES[EVIDENCIA[s.evidencia]].frase));
        const passoVer = contexto === 'fosseis' ? 'Ver quanto tempo viveu e em que área' : contexto === 'datacao' ? 'Ver o que se quer saber' : 'Procurar no quadro do atualismo o processo atual que deixa esta marca';
        if (contexto === 'atualismo') {
          const s = porValor(rng, ATUALISMO);
          const ex = {
            enunciado: 'Numa região, um geólogo observa ' + s.texto + '. ',
            resolucao: [criterio, { passo: 'Interpretar a evidência', porque: explicaMetodo(contexto, s) }],
            dados: { contexto },
            verificacao: { passo: passoVer, calculo: calc(s) },
          };
          if (formato === 'vf') {
            return vfUma(rng, ex, s, {
              falso: (r, x) => escolher(r, Object.keys(CONCLUSOES).filter((c) => c !== x.certo)),
              frase: (x, c) => 'Pelo princípio do atualismo, conclui que ali houve ' + CONCLUSOES[c].frase + '.',
              erroFalsa: (x, c) => ({ codigo: CODIGO_ATUALISMO[c], explicacao: 'Essa conclusão viria de outra marca, porque ' + CONCLUSOES[c].atual + '. ' + explicaMetodo(contexto, x) }),
              erroVerdadeira: (x) => ({ codigo: 'nao_aplicou_o_atualismo', explicacao: respondeuFalso(explicaMetodo(contexto, x)) }),
              verificar: verif,
            });
          }
          const outros = Manual.aleatorio.baralhar(rng, Object.keys(CONCLUSOES).filter((c) => c !== s.certo)).slice(0, 3);
          const erros = outros.map((c) => ({
            codigo: CODIGO_ATUALISMO[c],
            texto: CONCLUSOES[c].opcao,
            explicacao: 'Escolheste «' + CONCLUSOES[c].opcao.replace(/\.$/, '') + '». Essa conclusão viria de outra marca, porque ' + CONCLUSOES[c].atual + '. ' + explicaMetodo(contexto, s),
          }));
          ex.enunciado += 'Pelo princípio do atualismo, que conclusão tira?';
          ex.dados.id = s.id;
          return A.fecharTexto(rng, ex, CONCLUSOES[s.certo].opcao, erros, CONCLUSOES[verif(s)].opcao);
        }
        const corpus = contexto === 'fosseis' ? FOSSEIS : DATACOES;
        const codigos = contexto === 'fosseis' ? CODIGO_FOSSIL : CODIGO_DATACAO;
        const duplo = contexto === 'fosseis' ? 'trocou_fossil_de_idade_com_facies' : 'trocou_datacao_relativa_com_numerica';
        if (formato === 'vf') {
          const s = porValor(rng, corpus);
          return vfUma(rng, {
            enunciado: '',
            resolucao: [criterio, { passo: 'Aplicar', porque: explicaMetodo(contexto, s) }],
            dados: { contexto },
            verificacao: { passo: passoVer, calculo: calc(s) },
          }, s, {
            frase: (x, v) => (contexto === 'fosseis' ? 'Os fósseis de ' + x.texto + ' são fósseis de ' + v + '.' : 'Para ' + x.texto + ', usa-se a datação ' + v + '.'),
            erroFalsa: (x) => ({ codigo: codigos[x.certo], explicacao: explicaMetodo(contexto, x) }),
            erroVerdadeira: (x) => ({ codigo: codigos[x.certo], explicacao: respondeuFalso(explicaMetodo(contexto, x)) }),
            verificar: verif,
          });
        }
        const par = duas(rng, corpus);
        if (!par) return null;
        const [s1, s2] = par;
        const enunciado = contexto === 'fosseis'
          ? 'Considera dois fósseis. O primeiro é de ' + s1.texto + '; o segundo é de ' + s2.texto + '. Que tipo de fóssil é cada um?'
          : 'Uma equipa de geólogos tem duas tarefas. A primeira é ' + s1.texto + '; a segunda é ' + s2.texto + '. Que tipo de datação pede cada tarefa?';
        return grelha(rng, {
          enunciado,
          resolucao: [criterio, { passo: 'O primeiro caso', porque: explicaMetodo(contexto, s1) }, { passo: 'O segundo caso', porque: explicaMetodo(contexto, s2) }],
          dados: { contexto, ids: [s1.id, s2.id] },
          verificacao: { passo: passoVer + ', em cada caso', calculo: calc(s1) + ';\\ ' + calc(s2) },
        }, s1, s2, {
          texto: OPCAO_METODOS[contexto],
          parte: (k, s) => (contexto === 'fosseis' ? 'O ' + ORD[k] + ' fóssil é de ' + s.certo + ', não de ' + s.errado + '. ' : 'A ' + ORDF[k] + ' tarefa pede datação ' + s.certo + ', não ' + s.errado + '. ') + explicaMetodo(contexto, s),
          codigo: (s) => codigos[s.certo],
          codigoDuplo: (a, b) => (a.certo === b.certo ? codigos[a.certo] : duplo),
          verificar: verif,
        });
      });
    },
    verificarIndependente(p) {
      const ctx = p.dados.contexto;
      if (ctx === 'atualismo') {
        const s = ATUALISMO.find((e) => e.id === p.dados.id);
        if (!s) return false;
        const c = EVIDENCIA[s.evidencia];
        if (p.formato === 'vf') return p.correta === (c === p.dados.afirma);
        return p.opcoes[p.correta] === CONCLUSOES[c].opcao;
      }
      const corpus = ctx === 'fosseis' ? FOSSEIS : DATACOES;
      const es = (p.dados.ids || [p.dados.id]).map((id) => corpus.find((e) => e.id === id));
      if (es.some((e) => !e)) return false;
      const v = es.map(ctx === 'fosseis' ? tipoFossil : tipoDatacao);
      if (p.formato === 'vf') return p.correta === (v[0] === p.dados.afirma);
      return p.opcoes[p.correta] === OPCAO_METODOS[ctx](v[0], v[1]);
    },
    limites(p) {
      const ctx = p.dados.contexto;
      const corpus = ctx === 'fosseis' ? FOSSEIS : ctx === 'datacao' ? DATACOES : ATUALISMO;
      const ids = p.dados.ids || [p.dados.id];
      return ids.every((id) => corpus.some((e) => e.id === id)) && new Set(ids).size === ids.length;
    },
  });

  // Escala do tempo geológico: em que divisão (o éon Proterozoico ou uma das três eras do Fanerozoico) se situa um
  // acontecimento. Os acontecimentos vêm de Manual.dadosGeologia.escalaTempo (sem as idades entre parênteses; sem os
  // genéricos «glaciações» e «trilobites» e sem as frases que não são um acontecimento). Nunca se pedem idades de limites.
  const DIVISOES = ['Proterozoico', 'Paleozoico', 'Mesozoico', 'Cenozoico'];
  // Sem quase-duplicados: fica um acontecimento de cada par parecido.
  const EXCLUIR = /^termina|^glaciações$|^trilobites$|^diversificação dos animais com partes duras|^Pangeia formada|^era dos dinossauros|^abertura do Atlântico Central|^colisão da Índia|^radiação dos mamíferos/;
  // Fonte de verdade (regra 19): a divisão de cada unidade da carta, escrita à mão.
  const DIVISAO_DA_UNIDADE = {
    Proterozoico: 'Proterozoico',
    Paleozoico: 'Paleozoico', 'Câmbrico': 'Paleozoico', 'Ordovícico': 'Paleozoico', 'Silúrico': 'Paleozoico', 'Devónico': 'Paleozoico', 'Carbónico': 'Paleozoico', 'Pérmico': 'Paleozoico',
    Mesozoico: 'Mesozoico', 'Triásico': 'Mesozoico', 'Jurássico': 'Mesozoico', 'Cretácico': 'Mesozoico',
    Cenozoico: 'Cenozoico', 'Paleogénico': 'Cenozoico', 'Neogénico': 'Cenozoico', 'Quaternário': 'Cenozoico',
  };
  function acontecimentos() {
    const esc = D().escalaTempo;
    const r = [];
    for (const u of esc) {
      const div = DIVISAO_DA_UNIDADE[u.nome];
      if (!div) continue;
      for (const ev of u.eventos) {
        if (EXCLUIR.test(ev)) continue;
        const texto = ev.replace(/\s*\(≈?\s*[\d,]+ Ma\)/g, '').replace(/: (desaparecem|aparecem)/, ', em que $1').replace(/: /, ', com ');
        r.push({ id: (u.nome + '-' + texto).toLowerCase().replace(/[^a-z0-9à-ÿ]+/g, '-').slice(0, 60), texto, certo: div, unidade: u.nome, original: ev });
      }
    }
    return r;
  }
  // Divisão de um acontecimento pelo tempo (método independente): a unidade em que está o evento e a divisão que a contém.
  function divisaoPeloTempo(s) {
    const esc = D().escalaTempo;
    const u = esc.find((x) => x.eventos.includes(s.original));
    const div = esc.find((x) => DIVISOES.includes(x.nome) && x.inicioMa >= u.inicioMa && x.fimMa <= u.fimMa);
    return div && div.nome;
  }
  const CODIGO_DIVISAO = { Proterozoico: 'situou_no_proterozoico', Paleozoico: 'situou_no_paleozoico', Mesozoico: 'situou_no_mesozoico', Cenozoico: 'situou_no_cenozoico' };
  const SOBRE_DIVISAO = {
    Proterozoico: 'o Proterozoico é o éon antes do Fanerozoico (Pré-Câmbrico), com seres vivos quase só microscópicos e moles',
    Paleozoico: 'o Paleozoico é a primeira era do Fanerozoico, da «explosão» do Câmbrico até à extinção do fim do Pérmico',
    Mesozoico: 'o Mesozoico é a era dos dinossauros, entre a extinção do fim do Pérmico e a do fim do Cretácico',
    Cenozoico: 'o Cenozoico é a era mais recente, depois da extinção do fim do Cretácico',
  };
  const ondeEsta = (s) => (s.unidade === s.certo ? 'É um acontecimento do ' + s.certo + '.' : 'É um acontecimento do ' + s.unidade + ', um período do ' + s.certo + '.');
  let cacheAcont = null;
  const ACONTECIMENTOS = () => (cacheAcont = cacheAcont || acontecimentos());

  const defEscala = registar({
    subtema: 'raciocinio-tempo', tipo: 'escala', nome: 'Posição de um acontecimento na escala do tempo geológico',
    formatos: ['escolha', 'vf'],
    gerar(semente, { formato, rng }) {
      return tentar(() => {
        const s = porValor(rng, ACONTECIMENTOS());
        const ex = {
          enunciado: '',
          resolucao: [
            { passo: 'Lembrar a escala', porque: 'Do mais antigo para o mais recente: o Proterozoico (éon do Pré-Câmbrico) e, no Fanerozoico, as eras Paleozoico, Mesozoico e Cenozoico.' },
            { passo: 'Situar o acontecimento', porque: ondeEsta(s) },
          ],
          dados: {},
          verificacao: { passo: 'Procurar o acontecimento na Carta Cronoestratigráfica e ver que divisão contém essa unidade', calculo: txt(s.unidade) + ' \\subseteq ' + txt(divisaoPeloTempo(s)) },
        };
        if (formato === 'vf') {
          ex.enunciado = 'Considera este acontecimento: ' + s.texto + '. ';
          const r = vfUma(rng, ex, s, {
            falso: (rr, x) => escolher(rr, DIVISOES.filter((v) => v !== x.certo)),
            frase: (x, v) => 'Situa-se no ' + v + '.',
            erroFalsa: (x, v) => ({ codigo: CODIGO_DIVISAO[v], explicacao: maiuscula(SOBRE_DIVISAO[v]) + '. ' + ondeEsta(x) }),
            erroVerdadeira: (x) => ({ codigo: 'nao_situou_o_acontecimento', explicacao: respondeuFalso(ondeEsta(x)) }),
            verificar: divisaoPeloTempo,
          });
          return r;
        }
        const erros = DIVISOES.filter((v) => v !== s.certo).map((v) => ({
          codigo: CODIGO_DIVISAO[v],
          texto: 'No ' + v + '.',
          explicacao: 'Escolheste «No ' + v + '». ' + maiuscula(SOBRE_DIVISAO[v]) + '. ' + ondeEsta(s),
        }));
        ex.enunciado = 'Em que divisão da escala do tempo geológico se situa este acontecimento: ' + s.texto + '?';
        ex.dados.id = s.id;
        return A.fecharTexto(rng, ex, 'No ' + s.certo + '.', erros, 'No ' + divisaoPeloTempo(s) + '.');
      });
    },
    verificarIndependente(p) {
      const s = ACONTECIMENTOS().find((e) => e.id === p.dados.id);
      if (!s) return false;
      const v = divisaoPeloTempo(s);
      if (p.formato === 'vf') return p.correta === (v === p.dados.afirma);
      return p.opcoes[p.correta] === 'No ' + v + '.';
    },
    limites(p) {
      return ACONTECIMENTOS().some((e) => e.id === p.dados.id);
    },
  });
  // o corpus lê Manual.dadosGeologia, que carrega depois deste ficheiro: só se constrói quando é pedido
  Object.defineProperty(defEscala, 'corpus', { get: ACONTECIMENTOS, enumerable: true });

  // ================================================================ tectonica
  // Tipo de limite a partir das estruturas e dos fenómenos. movimento e mergulha (método independente):
  // afastam → divergente; aproximam e uma mergulha → subducção; aproximam sem mergulho → colisão; deslizam → transformante.
  const LIMITES = {
    divergente: { opcao: 'Divergente, com as placas a afastar-se.', curto: 'divergente', faz: 'num limite divergente as placas afastam-se: forma-se um rifte e uma dorsal, com vulcanismo basáltico e litosfera oceânica nova', esquema: 'divergente' },
    subduccao: { opcao: 'Convergente, com subducção de uma placa.', curto: 'convergente com subducção', faz: 'num limite convergente com subducção uma placa oceânica mergulha: há uma fossa, sismos cada vez mais profundos e vulcões explosivos', esquema: 'oceanica-continental' },
    colisao: { opcao: 'Convergente, com colisão de continentes.', curto: 'convergente com colisão de continentes', faz: 'numa colisão continental nenhuma placa mergulha muito: formam-se montanhas com dobras e falhas, com muitos sismos e quase sem vulcões', esquema: 'continental-continental' },
    transformante: { opcao: 'Transformante, com as placas a deslizar.', curto: 'transformante', faz: 'num limite transformante as placas deslizam lado a lado: há sismos pouco profundos, sem vulcões, e não se cria nem se destrói litosfera', esquema: 'transformante' },
  };
  const ROTULOS_LIMITES = {};
  for (const k of Object.keys(LIMITES)) ROTULOS_LIMITES[k] = LIMITES[k].opcao;
  const LIMITES_CORPUS = [
    { id: 'dorsal-atlantica', texto: 'No fundo do Atlântico há uma cordilheira submarina com um vale central; as rochas do fundo são mais recentes junto ao vale e há vulcanismo basáltico e sismos pouco profundos.', movimento: 'afastam', mergulha: false, certo: 'divergente' },
    { id: 'islandia', texto: 'Na Islândia, a ilha é rasgada por fissuras paralelas por onde sai lava basáltica, e os sismos são pouco profundos.', movimento: 'afastam', mergulha: false, certo: 'divergente' },
    { id: 'rifte-africano', texto: 'No leste de África, um vale estreito e comprido abre-se no continente, com vulcões e sismos pouco profundos.', movimento: 'afastam', mergulha: false, certo: 'divergente' },
    { id: 'mar-vermelho', texto: 'No Mar Vermelho, um vale submarino separa a Arábia de África, e no seu fundo forma-se crosta oceânica nova.', movimento: 'afastam', mergulha: false, certo: 'divergente' },
    { id: 'andes', texto: 'Ao largo do Chile há uma fossa muito funda; os sismos são cada vez mais profundos para o interior e há uma cordilheira com vulcões explosivos.', movimento: 'aproximam', mergulha: true, certo: 'subduccao' },
    { id: 'marianas', texto: 'No Pacífico ocidental, uma fossa com mais de 10 km de profundidade fica ao lado de um arco de ilhas vulcânicas, as Marianas.', movimento: 'aproximam', mergulha: true, certo: 'subduccao' },
    { id: 'japao', texto: 'No Japão há uma fossa ao largo da costa, sismos cada vez mais profundos por baixo das ilhas e muitos vulcões explosivos.', movimento: 'aproximam', mergulha: true, certo: 'subduccao' },
    { id: 'cascades', texto: 'Na costa oeste da América do Norte, uma pequena placa oceânica desce por baixo do continente; há uma fossa e vulcões como o Monte Santa Helena.', movimento: 'aproximam', mergulha: true, certo: 'subduccao' },
    { id: 'himalaias', texto: 'Nos Himalaias, as rochas estão dobradas e cortadas por falhas, a crosta é muito espessa, há muitos sismos e quase nenhum vulcão; no topo há rochas com fósseis marinhos.', movimento: 'aproximam', mergulha: false, certo: 'colisao' },
    { id: 'alpes', texto: 'Nos Alpes há montanhas altas, com estratos muito dobrados e falhas, sismos frequentes e nenhum vulcão ativo.', movimento: 'aproximam', mergulha: false, certo: 'colisao' },
    { id: 'zagros', texto: 'Nos montes Zagros, no Irão, a Arábia avança contra a Ásia; os estratos estão dobrados, há muitos sismos e não há vulcões nem fossa.', movimento: 'aproximam', mergulha: false, certo: 'colisao' },
    { id: 'santo-andre', texto: 'Na Califórnia, a falha de Santo André desloca na horizontal rios e estradas; há sismos pouco profundos e nenhum vulcão.', movimento: 'deslizam', mergulha: false, certo: 'transformante' },
    { id: 'gloria', texto: 'Entre os Açores e Gibraltar, ao longo da falha Glória, há sismos pouco profundos numa falha retilínea, sem vulcões, sem fossa e sem dorsal.', movimento: 'deslizam', mergulha: false, certo: 'transformante' },
    { id: 'anatolia', texto: 'Na Turquia, a falha da Anatólia do Norte desloca as margens na horizontal ao longo de centenas de quilómetros, com sismos fortes e pouco profundos e sem vulcões.', movimento: 'deslizam', mergulha: false, certo: 'transformante' },
    { id: 'falhas-dorsal', texto: 'No fundo do Atlântico, falhas perpendiculares à dorsal deslocam o vale central em segmentos; ao longo delas há sismos pouco profundos, mas não se cria nem se destrói crosta.', movimento: 'deslizam', mergulha: false, certo: 'transformante' },
  ];
  const tipoLimite = (s) => (s.movimento === 'afastam' ? 'divergente' : s.movimento === 'deslizam' ? 'transformante' : s.mergulha ? 'subduccao' : 'colisao');
  const CODIGO_LIMITE = { divergente: 'tomou_o_limite_por_divergente', subduccao: 'tomou_o_limite_por_subduccao', colisao: 'tomou_o_limite_por_colisao', transformante: 'tomou_o_limite_por_transformante' };
  const explicaLimite = (s) => 'Aqui, ' + LIMITES[s.certo].faz + '.';

  registar({
    subtema: 'tectonica', tipo: 'limite', nome: 'Tipo de limite de placas pelas estruturas e pelos fenómenos',
    formatos: ['escolha', 'vf'], corpus: LIMITES_CORPUS, rotulos: ROTULOS_LIMITES,
    gerar(semente, { formato, rng }) {
      return tentar(() => {
        const s = porValor(rng, LIMITES_CORPUS);
        const ex = {
          enunciado: s.texto + ' ',
          resolucao: [
            { passo: 'Ler as estruturas e os fenómenos', porque: 'Rifte e dorsal: as placas afastam-se. Fossa e sismos cada vez mais profundos: uma placa mergulha. Montanhas dobradas sem vulcões: colisão. Falha com deslocamento horizontal e sem vulcões: deslizamento.' },
            { passo: 'Classificar o limite', porque: explicaLimite(s) },
          ],
          dados: {},
          verificacao: { passo: 'Pelo movimento das placas (e se uma mergulha)', calculo: txt('placas que ' + (s.movimento === 'afastam' ? 'se afastam' : s.movimento === 'deslizam' ? 'deslizam' : 'se aproximam') + (s.movimento === 'aproximam' ? (s.mergulha ? ', com mergulho' : ', sem mergulho') : '')) + ' \\Rightarrow ' + txt(LIMITES[tipoLimite(s)].curto) },
          esquema: { id: 'bg-limites', opcoes: { tipo: LIMITES[s.certo].esquema } },
        };
        if (formato === 'vf') {
          return vfUma(rng, ex, s, {
            falso: (r, x) => escolher(r, Object.keys(LIMITES).filter((t) => t !== x.certo)),
            frase: (x, t) => 'Este limite é ' + LIMITES[t].curto + '.',
            erroFalsa: (x, t) => ({ codigo: CODIGO_LIMITE[t], explicacao: maiuscula(LIMITES[t].faz) + '. ' + explicaLimite(x) }),
            erroVerdadeira: (x) => ({ codigo: 'nao_reconheceu_o_tipo_de_limite', explicacao: respondeuFalso(explicaLimite(x)) }),
            verificar: tipoLimite,
          });
        }
        const erros = Object.keys(LIMITES).filter((t) => t !== s.certo).map((t) => ({
          codigo: CODIGO_LIMITE[t],
          texto: LIMITES[t].opcao,
          explicacao: 'Escolheste «' + LIMITES[t].opcao.replace(/\.$/, '') + '». Mas ' + LIMITES[t].faz + '. ' + explicaLimite(s),
        }));
        ex.enunciado += 'Que tipo de limite de placas é este?';
        ex.dados.id = s.id;
        return A.fecharTexto(rng, ex, LIMITES[s.certo].opcao, erros, LIMITES[tipoLimite(s)].opcao);
      });
    },
    verificarIndependente(p) {
      const s = LIMITES_CORPUS.find((e) => e.id === p.dados.id);
      if (!s) return false;
      const t = tipoLimite(s);
      if (p.formato === 'vf') return p.correta === (t === p.dados.afirma);
      return p.opcoes[p.correta] === LIMITES[t].opcao;
    },
    limites(p) {
      return LIMITES_CORPUS.some((e) => e.id === p.dados.id);
    },
  });

  // Taxa de expansão (Manual.geologia.taxaExpansao: 1 km/Ma = 0,1 cm/ano). A velocidade de um lado fica entre 2 cm/ano
  // e metade de 15 cm/ano, para que a abertura total (os dois lados) fique na gama de Manual.dadosGeologia.expansao.
  // A distância é v × 10 × t (km), inteira; a idade é inteira (Ma), até 180 Ma (fundos oceânicos com menos de 200 Ma).
  registar({
    subtema: 'tectonica', tipo: 'expansao', nome: 'Idade do fundo oceânico e taxa de expansão',
    formatos: ['numerica'], contextos: ['taxa', 'abertura', 'idade'],
    gerar(semente, { formato, contexto, rng }) {
      return tentar(() => {
        const [min, max] = D().expansao.cmPorAno;
        const v = A.entre(rng, min, max / 2, 0.5);
        const t = inteiro(rng, 4, 180);
        const dist = A.limpo(v * 10 * t);
        if (dist > 6000 || dist < 50) return null;
        const kmMa = A.limpo(dist / t);
        const vt = (x) => A.tex(x, 2);
        const conv = { passo: 'Converter km/Ma em cm/ano', porque: '1 km = 100 000 cm e 1 Ma = 1 000 000 de anos, logo 1 km/Ma = 0,1 cm/ano (e 1 cm/ano = 10 km/Ma).' };
        let ex, resposta, erros, verificacao, unidade, tolerancia;
        if (contexto === 'taxa' || contexto === 'abertura') {
          const total = contexto === 'abertura';
          const D2 = total ? A.limpo(2 * dist) : dist;
          resposta = total ? A.limpo(2 * v) : v;
          unidade = 'cm/ano';
          tolerancia = 0.05;
          ex = {
            enunciado: total
              ? 'De um lado e do outro de uma dorsal, duas rochas do fundo oceânico têm a mesma idade, ' + t + ' Ma, e estão a ' + numTxt(D2) + ' km uma da outra. Calcula a velocidade de abertura do oceano (os dois lados juntos), em cm/ano.'
              : 'Uma rocha do fundo oceânico, a ' + numTxt(dist) + ' km do eixo da dorsal, tem ' + t + ' Ma. Calcula a velocidade média com que se afastou da dorsal, em cm/ano.',
            resolucao: [
              { passo: 'Velocidade em km/Ma', porque: total ? 'As duas rochas formaram-se juntas, no eixo da dorsal, e afastaram-se uma da outra durante ' + t + ' Ma: a abertura é a distância entre elas a dividir pela idade.' : 'A rocha formou-se no eixo da dorsal e afastou-se dele durante ' + t + ' Ma: a velocidade é a distância a dividir pela idade.', calculo: 'v = \\dfrac{' + A.tex(D2) + '\\ ' + txt('km') + '}{' + t + '\\ ' + txt('Ma') + '} = ' + vt(total ? 2 * kmMa : kmMa) + '\\ ' + txt('km/Ma') },
              Object.assign({}, conv, { calculo: vt(total ? 2 * kmMa : kmMa) + '\\ ' + txt('km/Ma') + ' = ' + vt(resposta) + '\\ ' + txt('cm/ano') }),
            ],
          };
          erros = [
            { codigo: 'deu_km_por_ma_como_cm_por_ano', valor: A.limpo(total ? 2 * kmMa : kmMa), explicacao: 'Calculaste ' + numTxt(A.limpo(total ? 2 * kmMa : kmMa)) + ' km/Ma e deste-o como cm/ano. Como 1 km/Ma = 0,1 cm/ano, ' + numTxt(A.limpo(total ? 2 * kmMa : kmMa)) + ' km/Ma = ' + numTxt(resposta) + ' cm/ano.' },
            total
              ? { codigo: 'deu_a_velocidade_de_um_so_lado', valor: v, explicacao: 'Obtiveste ' + numTxt(v) + ' cm/ano, a velocidade de um só lado (dividiste metade da distância pela idade). A pergunta é a abertura total, com os dois lados juntos: ' + numTxt(resposta) + ' cm/ano.' }
              : { codigo: 'somou_os_dois_lados_da_dorsal', valor: A.limpo(2 * v), explicacao: 'Duplicaste a velocidade (' + numTxt(A.limpo(2 * v)) + ' cm/ano), como se fosse a abertura total do oceano. A pergunta é a velocidade desta rocha, de um só lado: ' + numTxt(resposta) + ' cm/ano.' },
          ];
          const mm = A.limpo(D2 / t);
          verificacao = { passo: 'Passar tudo a milímetros e anos: ' + numTxt(D2) + ' km = ' + numTxt(D2) + ' × 10⁶ mm e ' + t + ' Ma = ' + t + ' × 10⁶ anos', calculo: '\\dfrac{' + A.tex(D2) + ' \\times 10^{6}\\ ' + txt('mm') + '}{' + t + ' \\times 10^{6}\\ ' + txt('anos') + '} = ' + vt(mm) + '\\ ' + txt('mm/ano') + ' = ' + vt(mm / 10) + '\\ ' + txt('cm/ano'), valor: mm / 10 };
        } else {
          const X = A.limpo(2 * v);
          resposta = t;
          unidade = 'Ma';
          tolerancia = 0.5;
          ex = {
            enunciado: 'Uma dorsal abre a ' + numTxt(X) + ' cm/ano (abertura total, com os dois lados juntos). Calcula a idade de uma rocha do fundo oceânico que está a ' + numTxt(dist) + ' km do eixo da dorsal, em milhões de anos (Ma).',
            resolucao: [
              { passo: 'Velocidade de um lado', porque: 'Cada lado afasta-se do eixo com metade da abertura total.', calculo: 'v = \\dfrac{' + vt(X) + '}{2} = ' + vt(v) + '\\ ' + txt('cm/ano') },
              Object.assign({}, conv, { passo: 'Converter cm/ano em km/Ma', calculo: vt(v) + '\\ ' + txt('cm/ano') + ' = ' + vt(10 * v) + '\\ ' + txt('km/Ma') }),
              { passo: 'Idade', porque: 'O tempo é a distância a dividir pela velocidade.', calculo: 't = \\dfrac{' + A.tex(dist) + '\\ ' + txt('km') + '}{' + vt(10 * v) + '\\ ' + txt('km/Ma') + '} = ' + t + '\\ ' + txt('Ma') },
            ],
          };
          erros = [
            { codigo: 'tratou_cm_por_ano_como_km_por_ma', valor: A.limpo(10 * t), explicacao: 'Dividiste os km pela velocidade em cm/ano, como se fosse km/Ma, e obtiveste ' + numTxt(A.limpo(10 * t)) + ' Ma. Converte primeiro: ' + numTxt(v) + ' cm/ano = ' + numTxt(A.limpo(10 * v)) + ' km/Ma, e a idade é ' + t + ' Ma.' },
            { codigo: 'usou_a_abertura_total_como_velocidade_de_um_lado', valor: A.limpo(t / 2), explicacao: 'Usaste a abertura total (' + numTxt(X) + ' cm/ano) como velocidade de um lado e obtiveste ' + numTxt(A.limpo(t / 2)) + ' Ma. A rocha afasta-se do eixo a metade: ' + numTxt(v) + ' cm/ano, e a idade é ' + t + ' Ma.' },
          ];
          // verificação: quanto anda a rocha num milhão de anos (em mm/ano × 10⁶) e quantos milhões de anos cabem na distância
          const mmAno = 10 * v;
          verificacao = { passo: 'Em 1 Ma a rocha afasta-se ' + numTxt(mmAno) + ' mm/ano × 10⁶ anos = ' + numTxt(mmAno) + ' km; conta-se quantas vezes isso cabe na distância', calculo: '\\dfrac{' + A.tex(dist) + '}{' + vt(mmAno) + '} = ' + A.tex(dist / mmAno) + '\\ ' + txt('Ma'), valor: dist / mmAno };
        }
        ex.dados = { contexto, v, t, dist };
        ex.esquema = { id: 'fig-dorsal-subduccao' };
        return A.fechar(rng, formato, ex, { resposta, tolerancia, unidade, erros, verificacao });
      });
    },
    verificarIndependente(p) {
      const d = p.dados;
      // outro caminho: em mm/ano, e só com os números do enunciado
      const nums = p.enunciado.replace(/(\d) (\d{3})/g, '$1$2').match(/\d+(,\d+)?/g).map((x) => Number(x.replace(',', '.')));
      if (d.contexto === 'idade') {
        const [X, dist] = nums;
        return A.confere(p, dist / ((X / 2) * 10));
      }
      const [t, D2] = d.contexto === 'abertura' ? nums : [nums[1], nums[0]];
      return A.confere(p, (D2 / t) / 10);
    },
    limites(p) {
      const d = p.dados;
      const [min, max] = Manual.dadosGeologia.expansao.cmPorAno;
      return d.v >= min && d.v <= max / 2 && Number.isInteger(d.t) && d.t > 0 && d.t <= 180 && Math.abs(Manual.geologia.taxaExpansao(d.dist, d.t) - d.v) < 1e-9;
    },
  });

  // Argumentos de Wegener (4 tipos, opções fixas) e provas da Deriva Continental ou da Expansão dos Fundos Oceânicos.
  // usa ('forma' | 'fosseis' | 'rochas' | 'clima') → tipo de argumento; fundoOceanico → Expansão dos Fundos Oceânicos.
  const TIPOS_ARG = { forma: 'morfológico', fosseis: 'paleontológico', rochas: 'litológico', clima: 'paleoclimático' };
  const ARGUMENTOS = [
    { id: 'costas', texto: 'o encaixe das linhas de costa da América do Sul e de África, como peças de um puzzle', usa: 'forma' },
    { id: 'plataforma', texto: 'o encaixe ainda melhor dos continentes quando se usa o limite da plataforma continental', usa: 'forma' },
    { id: 'america-norte', texto: 'o encaixe do contorno da costa leste da América do Norte no da costa noroeste de África', usa: 'forma' },
    { id: 'mesosaurus', texto: 'os fósseis do réptil de água doce Mesosaurus no Brasil e na África do Sul', usa: 'fosseis' },
    { id: 'glossopteris', texto: 'os fósseis da planta Glossopteris na América do Sul, em África, na Índia, na Austrália e na Antártida', usa: 'fosseis' },
    { id: 'lystrosaurus', texto: 'os fósseis do réptil terrestre Lystrosaurus em África, na Índia e na Antártida', usa: 'fosseis' },
    { id: 'apalaches', texto: 'a continuação dos Apalaches, na América do Norte, nas montanhas da Escócia e da Escandinávia', usa: 'rochas' },
    { id: 'brasil-africa', texto: 'as rochas iguais e com a mesma idade no nordeste do Brasil e na costa oeste de África', usa: 'rochas' },
    { id: 'cabo-argentina', texto: 'as montanhas antigas da África do Sul que continuam na Argentina quando se juntam os continentes', usa: 'rochas' },
    { id: 'glaciares', texto: 'os depósitos de glaciares com cerca de 300 Ma na América do Sul, em África e na Índia, hoje em zonas tropicais', usa: 'clima' },
    { id: 'carvao-antartida', texto: 'as jazidas de carvão, formadas em florestas de clima quente, na Antártida', usa: 'clima' },
    { id: 'estrias', texto: 'as estrias deixadas por glaciares antigos em rochas de zonas hoje tropicais de África', usa: 'clima' },
  ];
  for (const s of ARGUMENTOS) s.certo = TIPOS_ARG[s.usa];
  const tipoArg = (s) => TIPOS_ARG[s.usa];
  const PORQUE_ARG = {
    'morfológico': 'tem a ver com a forma dos continentes',
    'paleontológico': 'usa fósseis dos mesmos seres vivos em continentes hoje separados',
    'litológico': 'usa rochas e montanhas que continuam de um continente para o outro',
    'paleoclimático': 'mostra como era o clima, diferente do atual nesse lugar',
  };
  const CODIGO_ARG = { 'morfológico': 'classificou_como_argumento_morfologico', 'paleontológico': 'classificou_como_argumento_paleontologico', 'litológico': 'classificou_como_argumento_litologico', 'paleoclimático': 'classificou_como_argumento_paleoclimatico' };
  const TEORIAS = { dc: 'Deriva Continental', efo: 'Expansão dos Fundos Oceânicos' };
  const PROVAS = [
    { id: 'mesosaurus', texto: 'a existência de fósseis de Mesosaurus no Brasil e na África do Sul', fundoOceanico: false },
    { id: 'glossopteris', texto: 'a existência de fósseis de Glossopteris em vários continentes do sul', fundoOceanico: false },
    { id: 'costas', texto: 'o encaixe das linhas de costa da América do Sul e de África', fundoOceanico: false },
    { id: 'apalaches', texto: 'a continuação dos Apalaches nas montanhas da Escócia e da Escandinávia', fundoOceanico: false },
    { id: 'glaciares', texto: 'a existência de depósitos de glaciares antigos em zonas hoje tropicais', fundoOceanico: false },
    { id: 'idade-fundo', texto: 'o aumento da idade das rochas do fundo com a distância à dorsal, igual dos dois lados', fundoOceanico: true },
    { id: 'faixas-magneticas', texto: 'a existência de faixas de polaridade magnética normal e inversa, paralelas à dorsal e simétricas', fundoOceanico: true },
    { id: 'sedimentos', texto: 'o aumento da espessura dos sedimentos do fundo com a distância à dorsal', fundoOceanico: true },
    { id: 'idade-maxima', texto: 'a idade dos fósseis mais antigos dos sedimentos do fundo oceânico, menos de 200 Ma, muito menor do que nos continentes', fundoOceanico: true },
    { id: 'microfosseis', texto: 'a idade dos microfósseis na base dos sedimentos do fundo, cada vez maior com a distância à dorsal', fundoOceanico: true },
    { id: 'rifte', texto: 'a subida de magma no vale central das dorsais, onde se forma crosta oceânica nova', fundoOceanico: true },
  ];
  for (const s of PROVAS) { s.certo = s.fundoOceanico ? TEORIAS.efo : TEORIAS.dc; s.errado = s.fundoOceanico ? TEORIAS.dc : TEORIAS.efo; }
  const teoriaDe = (s) => (s.fundoOceanico ? TEORIAS.efo : TEORIAS.dc);
  const CODIGO_TEORIA = { [TEORIAS.dc]: 'prova_da_deriva_como_da_expansao', [TEORIAS.efo]: 'prova_da_expansao_como_da_deriva' };
  const explicaTeoria = (s) => (s.fundoOceanico
    ? 'É uma observação do fundo oceânico, feita a partir dos anos 1960: uma prova da Expansão dos Fundos Oceânicos (Hess).'
    : 'É uma observação dos continentes, um dos argumentos de Wegener a favor da Deriva Continental.');
  const OPCAO_TEORIA = (a, b) => 'A primeira é da ' + a + '; a segunda, da ' + b + '.';

  registar({
    subtema: 'tectonica', tipo: 'argumento', nome: 'Argumentos de Wegener e provas da Expansão dos Fundos Oceânicos',
    formatos: ['escolha', 'vf'], contextos: ['wegener', 'teoria'], corpus: { wegener: ARGUMENTOS, teoria: PROVAS },
    gerar(semente, { formato, contexto, rng }) {
      return tentar(() => {
        if (contexto === 'wegener') {
          const s = porValor(rng, ARGUMENTOS);
          const explica = (x) => 'É um argumento ' + x.certo + ', porque ' + PORQUE_ARG[x.certo] + '.';
          const ex = {
            enunciado: '',
            resolucao: [
              { passo: 'Lembrar os quatro tipos', porque: 'Morfológico (a forma dos continentes), paleontológico (fósseis), litológico (rochas e montanhas) e paleoclimático (o clima antigo).' },
              { passo: 'Classificar', porque: explica(s) },
            ],
            dados: { contexto },
            verificacao: { passo: 'Ver o que o argumento usa', calculo: txt({ forma: 'forma', fosseis: 'fósseis', rochas: 'rochas', clima: 'clima' }[s.usa]) + ' \\Rightarrow ' + txt(tipoArg(s)) },
          };
          if (formato === 'vf') {
            return vfUma(rng, ex, s, {
              falso: (r, x) => escolher(r, Object.values(TIPOS_ARG).filter((t) => t !== x.certo)),
              frase: (x, t) => 'Wegener usou como argumento ' + t + ' ' + x.texto + '.',
              erroFalsa: (x, t) => ({ codigo: CODIGO_ARG[t], explicacao: 'Um argumento ' + t + ' ' + PORQUE_ARG[t] + '. ' + explica(x) }),
              erroVerdadeira: (x) => ({ codigo: 'nao_reconheceu_o_tipo_de_argumento', explicacao: respondeuFalso(explica(x)) }),
              verificar: tipoArg,
            });
          }
          const erros = Object.values(TIPOS_ARG).filter((t) => t !== s.certo).map((t) => ({
            codigo: CODIGO_ARG[t],
            texto: 'Argumento ' + t + '.',
            explicacao: 'Escolheste «Argumento ' + t + '». Um argumento ' + t + ' ' + PORQUE_ARG[t] + '. ' + explica(s),
          }));
          ex.enunciado = 'Que tipo de argumento de Wegener é este: ' + s.texto + '?';
          ex.dados.id = s.id;
          return A.fecharTexto(rng, ex, 'Argumento ' + s.certo + '.', erros, 'Argumento ' + tipoArg(s) + '.');
        }
        const criterio = { passo: 'Lembrar as duas etapas', porque: 'Wegener (Deriva Continental) usou observações dos continentes: forma, fósseis, rochas e clima antigo. Hess (Expansão dos Fundos Oceânicos) usou observações do fundo oceânico: idade das rochas, sedimentos e paleomagnetismo.' };
        const calc = (s) => txt(s.fundoOceanico ? 'fundo oceânico' : 'continentes') + ' \\Rightarrow ' + txt(teoriaDe(s));
        if (formato === 'vf') {
          const s = porValor(rng, PROVAS);
          return vfUma(rng, {
            enunciado: '',
            resolucao: [criterio, { passo: 'Classificar', porque: explicaTeoria(s) }],
            dados: { contexto },
            verificacao: { passo: 'Ver onde se fez a observação', calculo: calc(s) },
          }, s, {
            frase: (x, t) => maiuscula(x.texto) + ' é uma prova da ' + t + '.',
            erroFalsa: (x) => ({ codigo: CODIGO_TEORIA[x.certo], explicacao: explicaTeoria(x) }),
            erroVerdadeira: (x) => ({ codigo: CODIGO_TEORIA[x.certo], explicacao: respondeuFalso(explicaTeoria(x)) }),
            verificar: teoriaDe,
          });
        }
        const par = duas(rng, PROVAS);
        if (!par) return null;
        const [s1, s2] = par;
        return grelha(rng, {
          enunciado: 'Considera duas observações. A primeira é ' + s1.texto + '; a segunda é ' + s2.texto + '. A que etapa do mobilismo pertence cada uma: à Deriva Continental ou à Expansão dos Fundos Oceânicos?',
          resolucao: [criterio, { passo: 'A primeira', porque: explicaTeoria(s1) }, { passo: 'A segunda', porque: explicaTeoria(s2) }],
          dados: { contexto, ids: [s1.id, s2.id] },
          verificacao: { passo: 'Ver onde se fez cada observação', calculo: calc(s1) + ';\\ ' + calc(s2) },
        }, s1, s2, {
          texto: OPCAO_TEORIA,
          parte: (k, s) => 'A ' + ORDF[k] + ' observação é da ' + s.certo + '. ' + explicaTeoria(s),
          codigo: (s) => CODIGO_TEORIA[s.certo],
          codigoDuplo: (a, b) => (a.certo === b.certo ? CODIGO_TEORIA[a.certo] : 'trocou_deriva_com_expansao'),
          verificar: teoriaDe,
        });
      });
    },
    verificarIndependente(p) {
      if (p.dados.contexto === 'wegener') {
        const s = ARGUMENTOS.find((e) => e.id === p.dados.id);
        if (!s) return false;
        if (p.formato === 'vf') return p.correta === (tipoArg(s) === p.dados.afirma);
        return p.opcoes[p.correta] === 'Argumento ' + tipoArg(s) + '.';
      }
      const es = (p.dados.ids || [p.dados.id]).map((id) => PROVAS.find((e) => e.id === id));
      if (es.some((e) => !e)) return false;
      const v = es.map(teoriaDe);
      if (p.formato === 'vf') return p.correta === (v[0] === p.dados.afirma);
      return p.opcoes[p.correta] === OPCAO_TEORIA(v[0], v[1]);
    },
    limites(p) {
      const corpus = p.dados.contexto === 'wegener' ? ARGUMENTOS : PROVAS;
      const ids = p.dados.ids || [p.dados.id];
      return ids.every((id) => corpus.some((e) => e.id === id)) && new Set(ids).size === ids.length;
    },
  });
})();
