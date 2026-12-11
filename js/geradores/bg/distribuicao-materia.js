globalThis.Manual = globalThis.Manual || {};

// Geradores de Biologia e Geologia — Biologia, tema «Distribuição de matéria» (conteudos/bg/distribuicao-materia.js).
// Subtemas: tecidos-condutores, transporte-plantas e transporte-animais (ids <subtema>-<tipo>).
//
// Dois tipos de gerador (spec §7), como na 4B (js/geradores/bg/obtencao-materia.js):
// - de corpus (célula do xilema e do floema, localização dos tecidos, plantas avasculares e vasculares, mecanismo que explica uma
//   observação, efeito de uma condição na subida da seiva, sentido do fluxo no floema, resultados e variáveis das atividades,
//   sistema e circulação de um animal, vaso sanguíneo), com a fonte de verdade de cada situação (campo certo) e os atributos de
//   que a verificação independente (regra 5) deduz a resposta por outro caminho;
// - numéricos e de dados: passagens do sangue pelo coração (Manual.biologia.passagensCoracao), leitura de uma análise ao sangue
//   (Manual.biologia.foraDoNormal) e figuras em modo «exercicio» (as figuras explodidas não têm modo so-ver: escondem os rótulos
//   e destacam uma parte).
//
// Regra 18 (não se adivinha pela forma): as opções de escolha são sempre uma grelha 2 × 2 de duas situações binárias (cada uma com
// o valor certo e a sua confusão típica); as confusões formam famílias (pares de valores) e sorteia-se a família, depois o sentido
// (qual dos dois é o certo) e só depois a situação. As opções repetem uma frase comum, para que os comprimentos fiquem na banda
// 0,8–1,25. Cada valor de cada família é certo em alguma situação (nenhuma opção é sempre certa ou sempre errada).
//
// Valores: o sangue vem de Manual.dadosBiologia.sangue (eritrócitos de cada sexo, leucócitos, plaquetas, com a mesma formatação da
// página: milhares só a partir de 10 000); o nível de transpiração do modelo da seiva é o de Manual.biologia.subidaSeiva; o sentido
// do floema é o de Manual.biologia.sentidoFloema; a circulação de cada animal é a de Manual.biologia.tipoCirculacao e
// passagensCoracao. A artéria pulmonar leva sangue venoso. Xilema = «seiva xilémica (bruta)»; floema = «seiva floémica (elaborada)».
// Manual.dadosBiologia e Manual.biologia só são lidos dentro das funções (carregam depois deste ficheiro no index.html).
(function () {
  const G = Manual.geradores;
  const A = G.ajudas;
  const Bio = () => Manual.biologia;
  const DB = () => Manual.dadosBiologia;
  const inteiro = (rng, a, b) => Manual.aleatorio.inteiro(rng, a, b);
  const escolher = (rng, l) => l[inteiro(rng, 0, l.length - 1)];
  const tentar = (construir) => A.tentar(construir, 'distribuicao-materia');
  const maiuscula = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  // '%' e outros caracteres especiais de LaTeX não podem aparecer crus dentro de \text{…}
  const txt = (s) => '\\text{' + String(s).replace(/%/g, '\\%').replace(/₂/g, '}_2\\text{').replace(/₃/g, '}_3\\text{').replace(/⁺/g, '}^+\\text{') + '}';
  // rótulos em português dos identificadores internos que aparecem na caixa de verificação
  const ROT = {
    monocotiledonea: 'monocotiledónea', dicotiledonea: 'dicotiledónea',
    anfibio: 'anfíbio', mamifero: 'mamífero', peixe: 'peixe', ave: 'ave', inseto: 'inseto', minhoca: 'minhoca',
    arteria: 'artéria', veia: 'veia', capilar: 'capilar',
    'arteria-pulmonar': 'artéria pulmonar', aorta: 'aorta', 'veias-pulmonares': 'veias pulmonares', 'veias-cavas': 'veias cavas',
    eritrocitos: 'eritrócitos', leucocitos: 'leucócitos', plaquetas: 'plaquetas',
  };
  const rot = (x) => (Object.prototype.hasOwnProperty.call(ROT, x) ? ROT[x] : String(x));
  const dec = (x) => String(x).replace('.', ',');
  const ORD = ['primeiro', 'segundo'];
  // milhares como na página: espaço só a partir de 10 000
  const milhares = (n) => (n >= 10000 ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : String(n));
  const um = (x) => dec(x.toFixed(1));

  function registar(def) {
    return G.registar(Object.assign({ disciplina: 'bg', tema: 'distribuicao-materia', id: def.subtema + '-' + def.tipo }, def));
  }
  const soLeitura = (def, nome, get) => Object.defineProperty(def, nome, { get, enumerable: true });

  // ---------------------------------------------------------------- sorteio equilibrado e grelha 2 × 2
  const familia = (e) => [e.certo, e.errado].sort().join('|');
  // Família de confusões ao acaso, depois o sentido (qual dos dois valores é o certo), depois a situação.
  function porFamilia(rng, corpus) {
    const f = escolher(rng, [...new Set(corpus.map(familia))]);
    const dentro = corpus.filter((e) => familia(e) === f);
    const c = escolher(rng, [...new Set(dentro.map((e) => e.certo))]);
    return escolher(rng, dentro.filter((e) => e.certo === c));
  }

  // Uma situação tem: id, texto, certo (fonte de verdade) e errado (a confusão típica).
  // cfg: texto(v1, v2) da opção; parte(k, s) explica o erro na situação k; codigo(s); codigoDuplo(s1, s2); verificar(s).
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

  // V/F de uma situação: metade das vezes a afirmação diz o valor certo, metade a confusão típica.
  function vfUma(rng, ex, s, cfg) {
    const verdadeira = rng() < 0.5;
    const afirma = verdadeira ? s.certo : s.errado;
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

  // Gerador de duas situações (escolha: grelha 2 × 2) e de uma (V/F) com corpus escrito. o:
  //   situacoes(ctx) → corpus; criterio(ctx) → 1.º passo da resolução; explica(ctx, s) → porquê do valor certo;
  //   enunciado2(ctx, s1, s2); enunciado1(ctx, s) (se acabar em vírgula, continua(ctx) é verdadeiro e a afirmação começa por minúscula); clausula(ctx, valor) → frase do valor («a célula é um tubo crivoso»), da qual
  //   saem as opções («No primeiro caso, …; no segundo, ….») e a afirmação de V/F; codigos: tabela 'certo>errado' → código (e
  //   `codigo` da situação, se tiver um próprio); duplo(ctx) → código do erro nas duas situações; verificar(ctx, s) → valor pelo
  //   método independente; calc(ctx, s) e passoVer(ctx) → verificação; figura(ctx, s[]) → figuraEnunciado.
  function registarGrelha(o) {
    const achar = (ctx, id) => o.situacoes(ctx).find((e) => e.id === id);
    const molde = (ctx, a, b) => 'No primeiro caso, ' + o.clausula(ctx, a) + '; no segundo, ' + o.clausula(ctx, b) + '.';
    const codigo = (ctx, s) => s.codigo || o.codigos[s.certo + '>' + s.errado];
    const duplo = (ctx) => (typeof o.duplo === 'function' ? o.duplo(ctx) : o.duplo);
    const parte = (ctx, k, s) => 'No ' + ORD[k] + ' caso, ' + o.clausula(ctx, s.certo) + '. ' + o.explica(ctx, s);
    const def = registar({
      subtema: o.subtema, tipo: o.tipo, nome: o.nome, formatos: ['escolha', 'vf'], contextos: o.contextos, molde,
      gerar(semente, { formato, contexto, rng }) {
        const ctx = contexto;
        const corpus = o.situacoes(ctx);
        return tentar(() => {
          if (formato === 'vf') {
            const s = porFamilia(rng, corpus);
            const ex = {
              enunciado: o.enunciado1(ctx, s),
              resolucao: [o.criterio(ctx), { passo: 'Aplicar a este caso', porque: o.explica(ctx, s) }],
              dados: { contexto: ctx },
              verificacao: { passo: o.passoVer(ctx), calculo: o.calc(ctx, s) },
            };
            const fg = o.figura && o.figura(ctx, [s]);
            if (fg) ex.figuraEnunciado = fg;
            return vfUma(rng, ex, s, {
              frase: (x, v) => (o.continua && o.continua(ctx) ? o.clausula(ctx, v) : maiuscula(o.clausula(ctx, v))) + '.',
              erroFalsa: (x) => ({ codigo: codigo(ctx, x), explicacao: o.explica(ctx, x) }),
              erroVerdadeira: (x) => ({ codigo: codigo(ctx, x), explicacao: respondeuFalso(o.explica(ctx, x)) }),
              verificar: (x) => o.verificar(ctx, x),
            });
          }
          const s1 = porFamilia(rng, corpus);
          let s2 = porFamilia(rng, corpus);
          for (let i = 0; i < 80 && s2.id === s1.id; i++) s2 = porFamilia(rng, corpus);
          if (s2.id === s1.id) return null;
          const ex = {
            enunciado: o.enunciado2(ctx, s1, s2),
            resolucao: [o.criterio(ctx), { passo: 'O ' + ORD[0] + ' caso', porque: o.explica(ctx, s1) }, { passo: 'O ' + ORD[1] + ' caso', porque: o.explica(ctx, s2) }],
            dados: { contexto: ctx, ids: [s1.id, s2.id] },
            verificacao: { passo: o.passoVer(ctx) + ', em cada caso', calculo: o.calc(ctx, s1) + ';\\ ' + o.calc(ctx, s2) },
          };
          const fg = o.figura && o.figura(ctx, [s1, s2]);
          if (fg) ex.figuraEnunciado = fg;
          return grelha(rng, ex, s1, s2, {
            texto: (a, b) => molde(ctx, a, b),
            parte: (k, s) => parte(ctx, k, s),
            codigo: (s) => codigo(ctx, s),
            codigoDuplo: (a, b) => (codigo(ctx, a) === codigo(ctx, b) ? codigo(ctx, a) : duplo(ctx)),
            verificar: (s) => o.verificar(ctx, s),
          });
        });
      },
      verificarIndependente(p) {
        const ctx = p.dados.contexto;
        const es = (p.dados.ids || [p.dados.id]).map((id) => achar(ctx, id));
        if (es.some((e) => !e)) return false;
        const v = es.map((e) => o.verificar(ctx, e));
        if (v.some((x) => x === null || x === undefined)) return false;
        if (p.formato === 'vf') return p.correta === (v[0] === p.dados.afirma);
        return p.opcoes[p.correta] === molde(ctx, v[0], v[1]);
      },
      limites(p) {
        const ctx = p.dados.contexto;
        const ids = p.dados.ids || [p.dados.id];
        return ids.every((id) => !!achar(ctx, id)) && new Set(ids).size === ids.length;
      },
    });
    soLeitura(def, 'corpus', () => (o.contextos ? Object.fromEntries(o.contextos.map((c) => [c, o.situacoes(c)])) : o.situacoes(null)));
    soLeitura(def, 'codigos', () => {
      const r = new Set();
      for (const c of (o.contextos || [null])) {
        const cs = o.situacoes(c).map((s) => codigo(c, s));
        cs.forEach((x) => r.add(x));
        if (new Set(cs).size > 1) r.add(duplo(c));
      }
      return [...r];
    });
    return def;
  }

  const PAGINA = 'conteudos/bg/distribuicao-materia.js';
  const FONTE_TEC = 'Página «Plantas e tecidos condutores» (' + PAGINA + '), de Campbell Biology (Urry et al.), cap. 35 e 36';
  const FONTE_PLA = 'Página «Transporte nas plantas» (' + PAGINA + '), de Campbell Biology (Urry et al.), cap. 36';
  const FONTE_ANI = 'Página «Transporte nos animais» (' + PAGINA + '), de Campbell Biology (Urry et al.), cap. 42';
  const sit = (fonte) => (id, texto, certo, errado, atributos) => Object.assign({ id, texto, certo, errado, fonte }, atributos);

  // Códigos de erro emitidos por este ficheiro e que saem de tabelas, escritos por extenso (o painel e os testes leem-nos de
  // forma estática, porque os códigos acima saem de tabelas): ver o texto de cada um em EXCECOES (js/painel.js). Os códigos já
  // escritos noutros ficheiros (a página do tema e os geradores anteriores) não se repetem aqui.
  const CODIGOS_ESCRITOS = [
    { codigo: 'vizinho_do_percurso_nao_reconhecido' },
    { codigo: 'passo_longe_do_percurso' },
    { codigo: 'passo_do_percurso_saltado' },
    { codigo: 'passo_seguinte_como_anterior' },
    { codigo: 'passo_anterior_como_seguinte' },
    { codigo: 'plaquetas_abaixo_do_normal_pelo_maximo' },
    { codigo: 'leucocitos_acima_do_normal_pelo_minimo' },
    { codigo: 'eritrocitos_acima_do_normal_pelo_minimo' },
    { codigo: 'eritrocitos_abaixo_do_normal_pelo_maximo' },
    { codigo: 'plaquetas_com_a_funcao_dos_leucocitos' },
    { codigo: 'plaquetas_com_a_funcao_dos_eritrocitos' },
    { codigo: 'leucocitos_com_a_funcao_das_plaquetas' },
    { codigo: 'leucocitos_com_a_funcao_dos_eritrocitos' },
    { codigo: 'eritrocitos_com_a_funcao_das_plaquetas' },
    { codigo: 'eritrocitos_com_a_funcao_dos_leucocitos' },
    { codigo: 'errou_o_componente_nas_duas_analises' },
    { codigo: 'acucar_conduzido_pelo_xilema' },
    { codigo: 'anfibio_com_circulacao_dupla_completa' },
    { codigo: 'arteria_como_capilar' },
    { codigo: 'arteria_como_veia' },
    { codigo: 'avascular_com_crescimento_em_altura' },
    { codigo: 'capilar_como_arteria' },
    { codigo: 'capilar_como_veia' },
    { codigo: 'caule_com_xilema_e_floema_alternados' },
    { codigo: 'caule_como_folha' },
    { codigo: 'celula_de_companhia_como_elemento_de_vaso' },
    { codigo: 'celula_de_companhia_como_tubo_crivoso' },
    { codigo: 'dupla_completa_como_circulacao_simples' },
    { codigo: 'dupla_completa_como_dupla_incompleta' },
    { codigo: 'errou_a_pressao_radicular_das_duas_plantas' },
    { codigo: 'errou_a_subida_da_seiva_das_duas_plantas' },
    { codigo: 'errou_as_duas_celulas' },
    { codigo: 'errou_as_duas_circulacoes' },
    { codigo: 'errou_as_duas_plantas' },
    { codigo: 'errou_as_duas_plantas_avasculares_ou_vasculares' },
    { codigo: 'errou_o_porte_das_duas_plantas' },
    { codigo: 'errou_o_sangue_dos_dois_vasos' },
    { codigo: 'errou_o_sentido_do_floema_nos_dois_casos' },
    { codigo: 'errou_o_tecido_das_duas_experiencias' },
    { codigo: 'errou_os_dois_mecanismos' },
    { codigo: 'errou_os_dois_orgaos' },
    { codigo: 'errou_os_dois_sistemas_de_transporte' },
    { codigo: 'errou_os_dois_tipos_de_vaso' },
    { codigo: 'feixes_em_anel_como_monocotiledonea' },
    { codigo: 'fibra_como_elemento_de_vaso' },
    { codigo: 'floema_com_seiva_bruta' },
    { codigo: 'floema_como_xilema' },
    { codigo: 'folha_como_caule' },
    { codigo: 'planta_avascular_como_vascular' },
    { codigo: 'planta_vascular_como_avascular' },
    { codigo: 'pressao_radicular_como_fluxo_de_massa' },
    { codigo: 'pressao_radicular_como_tensao_da_transpiracao' },
    { codigo: 'pressao_radicular_ignorada_com_transpiracao_baixa' },
    { codigo: 'seiva_para_com_solo_humido' },
    { codigo: 'sistema_fechado_como_aberto' },
    { codigo: 'solo_seco_com_subida_da_seiva' },
    { codigo: 'tubo_crivoso_como_celula_de_companhia' },
    { codigo: 'tubo_crivoso_como_elemento_de_vaso' },
    { codigo: 'vascular_so_pequena_e_em_sitios_humidos' },
    { codigo: 'veia_como_arteria' },
    { codigo: 'veia_como_capilar' },
    { codigo: 'veias_pulmonares_com_sangue_venoso' },
    { codigo: 'xilema_com_seiva_elaborada' },
    { codigo: 'xilema_como_floema' },
    { codigo: 'xilema_movido_por_fluxo_de_massa' },
  ];

  // ================================================================ tecidos-condutores
  // ---------------------------------------------------------------- célula do xilema e do floema pela descrição
  // papel: tubo-morto (elemento de vaso: célula morta que forma o conduto da seiva xilémica), tubo-vivo (tubo crivoso: célula viva sem
  // núcleo do floema), ajuda (célula de companhia: célula viva com núcleo ao lado de um tubo crivoso) ou sustenta (fibra: só dá
  // sustentação, não forma conduto). Os textos não usam os nomes das opções.
  const ce = sit(FONTE_TEC);
  const CELULAS = [
    ce('vaso-roseira', 'uma célula larga de uma roseira, morta, de parede lenhificada, empilhada topo a topo com outras', 'vaso', 'crivoso', { papel: 'tubo-morto' }),
    ce('vaso-videira', 'uma célula do caule de uma videira que perdeu o citoplasma e o núcleo e ficou oca', 'vaso', 'companhia', { papel: 'tubo-morto' }),
    ce('vaso-carvalho', 'uma célula alongada de um carvalho, vazia e de parede impregnada de lenhina, que faz parte de um conduto por onde sobe a água com sais minerais', 'vaso', 'fibra', { papel: 'tubo-morto' }),
    ce('vaso-feijoeiro', 'uma célula de um caule de feijoeiro, vazia e de parede rija, por cujo interior sobe a seiva xilémica (bruta)', 'vaso', 'crivoso', { papel: 'tubo-morto' }),
    ce('crivoso-aboboreira', 'uma célula do floema de uma aboboreira, viva mas sem núcleo, ligada à vizinha por uma parede com poros', 'crivoso', 'vaso', { papel: 'tubo-vivo' }),
    ce('crivoso-faia', 'uma célula alongada do floema de uma faia, unida topo a topo a outras por paredes perfuradas, por onde passa a seiva com sacarose', 'crivoso', 'vaso', { papel: 'tubo-vivo' }),
    ce('crivoso-sem-nucleo', 'uma célula viva e alongada do floema, que perdeu o núcleo e depende de uma célula vizinha para se manter', 'crivoso', 'companhia', { papel: 'tubo-vivo' }),
    ce('crivoso-citoplasma', 'uma célula do floema com citoplasma mas sem núcleo, atravessada pela seiva elaborada', 'crivoso', 'companhia', { papel: 'tubo-vivo' }),
    ce('companhia-nucleo', 'uma célula pequena do floema, com núcleo, encostada a uma célula longa que não tem núcleo', 'companhia', 'crivoso', { papel: 'ajuda' }),
    ce('companhia-viva', 'uma célula viva e com núcleo, ao lado de uma célula do floema sem núcleo, a quem fornece o que ela precisa', 'companhia', 'crivoso', { papel: 'ajuda' }),
    ce('companhia-carrega', 'uma célula do caule de uma aboboreira que ajuda a carregar e a descarregar a seiva floémica (elaborada) numa célula vizinha viva, sem núcleo', 'companhia', 'vaso', { papel: 'ajuda' }),
    ce('companhia-mantem', 'uma célula do floema de um feijoeiro que mantém viva a célula vizinha, a qual não tem núcleo', 'companhia', 'vaso', { papel: 'ajuda' }),
    ce('fibra-linho', 'uma célula estreita e comprida do caule de um linho, de parede muito espessa, que serve apenas de sustentação', 'fibra', 'vaso', { papel: 'sustenta' }),
    ce('fibra-afilada', 'uma célula alongada, de extremidades afiladas e parede rija, que reforça os tecidos à sua volta e não conduz seiva nenhuma', 'fibra', 'vaso', { papel: 'sustenta' }),
    ce('fibra-juta', 'uma célula do caule de uma planta de juta, de parede muito espessa, que dá resistência ao caule e não forma nenhum conduto para a seiva', 'fibra', 'vaso', { papel: 'sustenta' }),
    ce('fibra-xilema', 'uma célula que, junto ao xilema, dá sustentação mas não transporta a seiva', 'fibra', 'vaso', { papel: 'sustenta' }),
  ];
  const NOME_CEL = { vaso: 'um elemento de vaso', crivoso: 'um tubo crivoso', companhia: 'uma célula de companhia', fibra: 'uma fibra' };
  const CEL_DE = { 'tubo-morto': 'vaso', 'tubo-vivo': 'crivoso', ajuda: 'companhia', sustenta: 'fibra' };
  const EXPLICA_CEL = {
    vaso: 'É um elemento de vaso: célula morta, de parede lenhificada, que ao morrer fica oca e se empilha topo a topo com outras, sem paredes transversais, formando o tubo por onde sobe a seiva xilémica (bruta).',
    crivoso: 'É um tubo crivoso: célula viva do floema, sem núcleo, unida às vizinhas por placas crivosas, com poros por onde passa a seiva floémica (elaborada).',
    companhia: 'É uma célula de companhia: célula viva, com núcleo, que fica ao lado de um tubo crivoso e o mantém vivo, ajudando a carregar e a descarregar a seiva.',
    fibra: 'É uma fibra: dá sustentação ao tecido e não forma um tubo para a seiva.',
  };
  registarGrelha({
    subtema: 'tecidos-condutores', tipo: 'celula', nome: 'Célula do xilema e do floema pela descrição (elemento de vaso, tubo crivoso, célula de companhia ou fibra)',
    situacoes: () => CELULAS,
    criterio: () => ({ passo: 'Lembrar as células dos tecidos condutores', porque: 'Os **elementos de vaso** e os **traqueídos** são **células mortas**, de **parede lenhificada** (a lenhina é rija e impermeável): ao morrerem ficam ocas, e o seu interior vazio é o tubo por onde sobe a seiva xilémica (bruta). Os **tubos crivosos** são **células vivas, sem núcleo**, unidas topo a topo; a parede entre duas células tem poros e chama-se **placa crivosa**, e é por ela que passa a seiva floémica (elaborada). Como não têm núcleo, os tubos crivosos dependem das **células de companhia**, células vivas com núcleo que ficam ao lado de cada tubo: mantêm-no vivo e ajudam a carregar e a descarregar a seiva. As **fibras** dão sustentação e o **parênquima** guarda reservas.' }),
    explica: (ctx, s) => EXPLICA_CEL[s.certo],
    enunciado2: (ctx, s1, s2) => 'Considera duas células de uma planta vascular. A primeira é ' + s1.texto + '; a segunda é ' + s2.texto + '. Que célula é cada uma?',
    enunciado1: (ctx, s) => 'Considera esta célula de uma planta vascular: ' + s.texto + '. ',
    clausula: (ctx, v) => 'a célula descrita é ' + NOME_CEL[v],
    codigos: {
      'vaso>crivoso': 'elemento_de_vaso_como_tubo_crivoso', 'crivoso>vaso': 'tubo_crivoso_como_elemento_de_vaso',
      'vaso>fibra': 'elemento_de_vaso_como_fibra', 'fibra>vaso': 'fibra_como_elemento_de_vaso',
      'vaso>companhia': 'elemento_de_vaso_como_celula_de_companhia', 'companhia>vaso': 'celula_de_companhia_como_elemento_de_vaso',
      'crivoso>companhia': 'tubo_crivoso_como_celula_de_companhia', 'companhia>crivoso': 'celula_de_companhia_como_tubo_crivoso',
    },
    duplo: 'errou_as_duas_celulas',
    verificar: (ctx, s) => CEL_DE[s.papel],
    passoVer: () => 'Ver se a célula é viva ou morta e se forma o tubo da seiva',
    calc: (ctx, s) => txt({ 'tubo-morto': 'morta e forma o tubo da seiva xilémica', 'tubo-vivo': 'viva, sem núcleo, em tubo', ajuda: 'viva, com núcleo, ao lado de um tubo', sustenta: 'só de sustentação' }[s.papel]) + ' \\Rightarrow ' + txt(NOME_CEL[CEL_DE[s.papel]].replace(/^(um|uma) /, '')),
  });

  // ---------------------------------------------------------------- localização dos tecidos: planta (mono ou dicotiledónea) e órgão
  // planta: feixes dispersos (monocotiledónea) ou em anel (dicotiledónea). orgao: raiz (xilema e floema alternados), caule (feixes,
  // xilema para dentro) e folha (nervura com o xilema para a página superior).
  const lo = sit(FONTE_TEC);
  const PLANTAS = [
    lo('planta-espalhados', 'um corte transversal de um caule em que os feixes de xilema e de floema estão espalhados por toda a secção', 'monocotiledonea', 'dicotiledonea', { feixes: 'dispersos' }),
    lo('planta-milho', 'o caule de uma planta de milho, onde cada feixe com xilema e floema fica disperso entre os restantes, sem ordem em círculo', 'monocotiledonea', 'dicotiledonea', { feixes: 'dispersos' }),
    lo('planta-cana', 'um caule de cana-de-açúcar, cujos feixes condutores se distribuem pelo tecido do centro à periferia', 'monocotiledonea', 'dicotiledonea', { feixes: 'dispersos' }),
    lo('planta-bambu', 'um corte de caule de bambu, com os feixes de xilema e de floema dispersos no parênquima', 'monocotiledonea', 'dicotiledonea', { feixes: 'dispersos' }),
    lo('planta-palmeira', 'o caule de uma palmeira, em que os feixes condutores se espalham por todo o interior sem desenhar uma coroa', 'monocotiledonea', 'dicotiledonea', { feixes: 'dispersos' }),
    lo('planta-trigo', 'um caule de trigo, com feixes condutores salpicados por toda a secção', 'monocotiledonea', 'dicotiledonea', { feixes: 'dispersos' }),
    lo('planta-anel', 'um corte de caule em que os feixes de xilema e de floema formam um anel perto da periferia', 'dicotiledonea', 'monocotiledonea', { feixes: 'anel' }),
    lo('planta-girassol', 'o caule do girassol, onde os feixes condutores ficam em círculo, em redor de um centro largo de parênquima', 'dicotiledonea', 'monocotiledonea', { feixes: 'anel' }),
    lo('planta-feijoeiro', 'um caule de feijoeiro, com os feixes condutores alinhados numa coroa', 'dicotiledonea', 'monocotiledonea', { feixes: 'anel' }),
    lo('planta-tomateiro', 'o corte do caule de tomateiro, com feixes de xilema e de floema organizados num anel regular, perto da periferia', 'dicotiledonea', 'monocotiledonea', { feixes: 'anel' }),
    lo('planta-roseira', 'o caule de uma roseira, em que os feixes condutores desenham uma circunferência regular', 'dicotiledonea', 'monocotiledonea', { feixes: 'anel' }),
    lo('planta-ervilheira', 'um caule de ervilheira, com os feixes condutores colocados em volta do centro, a meio caminho da periferia', 'dicotiledonea', 'monocotiledonea', { feixes: 'anel' }),
  ];
  const ORGAOS = [
    lo('orgao-estrela', 'um corte em que o xilema forma uma estrela no centro e o floema fica entre os braços dessa estrela', 'raiz', 'caule', { posicao: 'alternados' }),
    lo('orgao-alternados', 'um corte com um cilindro central em que o xilema e o floema ocupam posições alternadas', 'raiz', 'caule', { posicao: 'alternados' }),
    lo('orgao-pelos', 'um corte coberto de pelos absorventes, com uma endoderme a rodear o cilindro central', 'raiz', 'caule', { posicao: 'alternados' }),
    lo('orgao-endoderme', 'um corte de uma estrutura subterrânea, com os dois tecidos condutores alternados no centro', 'raiz', 'caule', { posicao: 'alternados' }),
    lo('orgao-feixes-lado', 'um corte em que cada feixe tem o xilema do lado de dentro e o floema do lado de fora, juntos', 'caule', 'raiz', { posicao: 'feixes' }),
    lo('orgao-feixes-centro', 'um corte em que o xilema e o floema estão lado a lado em feixes, com o xilema voltado para o centro', 'caule', 'raiz', { posicao: 'feixes' }),
    lo('orgao-feixes-dispersos', 'um corte de uma estrutura com feixes de xilema e de floema espalhados por toda a secção', 'caule', 'folha', { posicao: 'feixes' }),
    lo('orgao-feixes-anel', 'um corte com os feixes condutores em anel, entre o córtex e o centro', 'caule', 'folha', { posicao: 'feixes' }),
    lo('orgao-superior', 'um corte com uma nervura em que o xilema fica voltado para a página superior e o floema para a inferior', 'folha', 'caule', { posicao: 'pagina' }),
    lo('orgao-luz', 'um corte em que, numa nervura, o xilema fica por cima, do lado da luz, e o floema por baixo', 'folha', 'caule', { posicao: 'pagina' }),
    lo('orgao-estomas', 'um corte com estomas na epiderme inferior e uma nervura com o xilema virado para cima', 'folha', 'caule', { posicao: 'pagina' }),
    lo('orgao-palicada', 'um corte com parênquima em paliçada e, na nervura, o floema voltado para baixo', 'folha', 'caule', { posicao: 'pagina' }),
  ];
  const NOME_PLANTA = { monocotiledonea: 'uma monocotiledónea', dicotiledonea: 'uma dicotiledónea' };
  const NOME_ORGAO = { raiz: 'a raiz', caule: 'o caule', folha: 'a folha' };
  const EXPLICA_PLANTA = {
    monocotiledonea: 'Os feixes de xilema e de floema estão dispersos por todo o caule, sem formarem um anel: é uma monocotiledónea.',
    dicotiledonea: 'Os feixes de xilema e de floema formam um anel no caule: é uma dicotiledónea.',
  };
  const EXPLICA_ORGAO = {
    raiz: 'Na raiz, o xilema forma uma estrela de vasos no cilindro central e o floema fica entre os braços: os dois tecidos são alternados.',
    caule: 'No caule, o xilema e o floema ficam juntos em feixes: em anel nas dicotiledóneas e dispersos nas monocotiledóneas.',
    folha: 'Na folha, o xilema e o floema ficam nas nervuras, com o xilema voltado para a página superior e o floema para a inferior.',
  };
  const PLANTA_DE = { dispersos: 'monocotiledonea', anel: 'dicotiledonea' };
  const ORGAO_DE = { alternados: 'raiz', feixes: 'caule', pagina: 'folha' };
  registarGrelha({
    subtema: 'tecidos-condutores', tipo: 'localizacao', nome: 'Localização dos tecidos condutores (raiz, caule e folha; monocotiledónea ou dicotiledónea)', contextos: ['planta', 'orgao'],
    situacoes: (ctx) => (ctx === 'planta' ? PLANTAS : ORGAOS),
    criterio: () => ({ passo: 'Lembrar a disposição dos tecidos condutores', porque: 'O xilema e o floema percorrem a raiz, o caule e as folhas, mas a sua disposição muda de órgão para órgão e de grupo de plantas para grupo: **Raiz** (dicotiledónea): no cilindro central, o xilema forma uma estrela de vasos e o floema fica entre os braços: os dois tecidos são **alternados**. **Caule** de dicotiledónea: em **feixes em anel**; em cada feixe, o xilema fica do lado de dentro (voltado para o centro) e o floema do lado de fora (voltado para a epiderme). **Caule** de monocotiledónea: em **feixes dispersos** por todo o caule, sem formarem um anel; cada feixe tem xilema e floema juntos. **Folha**: nas **nervuras**; em cada nervura, o xilema fica voltado para a **página superior** e o floema para a página inferior.' }),
    explica: (ctx, s) => (ctx === 'planta' ? EXPLICA_PLANTA[s.certo] : EXPLICA_ORGAO[s.certo]),
    enunciado2: (ctx, s1, s2) => (ctx === 'planta'
      ? 'Considera dois cortes transversais. O primeiro é ' + s1.texto + '; o segundo é ' + s2.texto + '. De que tipo de planta é cada caule?'
      : 'Considera dois cortes transversais de órgãos de plantas vasculares. O primeiro é ' + s1.texto + '; o segundo é ' + s2.texto + '. De que órgão é cada corte?'),
    enunciado1: (ctx, s) => (ctx === 'planta' ? 'Considera este corte transversal: ' + s.texto + '. ' : 'Considera este corte transversal de um órgão de uma planta vascular: ' + s.texto + '. '),
    clausula: (ctx, v) => (ctx === 'planta' ? 'o caule é de ' + NOME_PLANTA[v] : 'o órgão é ' + NOME_ORGAO[v]),
    codigos: {
      'monocotiledonea>dicotiledonea': 'feixes_dispersos_como_dicotiledonea', 'dicotiledonea>monocotiledonea': 'feixes_em_anel_como_monocotiledonea',
      'raiz>caule': 'raiz_com_feixes_como_no_caule', 'caule>raiz': 'caule_com_xilema_e_floema_alternados',
      'caule>folha': 'caule_como_folha', 'folha>caule': 'folha_como_caule',
    },
    duplo: (ctx) => (ctx === 'planta' ? 'errou_as_duas_plantas' : 'errou_os_dois_orgaos'),
    verificar: (ctx, s) => (ctx === 'planta' ? PLANTA_DE[s.feixes] : ORGAO_DE[s.posicao]),
    passoVer: (ctx) => (ctx === 'planta' ? 'Ver se os feixes estão dispersos ou em anel' : 'Ver como estão dispostos o xilema e o floema'),
    calc: (ctx, s) => (ctx === 'planta'
      ? txt(s.feixes === 'anel' ? 'feixes em anel' : 'feixes dispersos') + ' \\Rightarrow ' + txt(s.feixes === 'anel' ? 'dicotiledónea' : 'monocotiledónea')
      : txt({ alternados: 'xilema e floema alternados', feixes: 'xilema e floema em feixes', pagina: 'xilema para a página superior' }[s.posicao]) + ' \\Rightarrow ' + txt(ORGAO_DE[s.posicao])),
  });

  // ---------------------------------------------------------------- plantas avasculares e vasculares
  // tecidos: com ou sem xilema e floema (sem: avascular, de célula a célula por difusão e osmose; com: vascular). Consequência: sem
  // tecidos condutores, a planta é pequena e vive em sítios húmidos; com eles, pode crescer em altura e viver em sítios mais secos.
  const av = sit(FONTE_TEC);
  const TIPOS = [
    av('avasc-almofada', 'um musgo que forma almofadas verdes num muro húmido, com poucos centímetros de altura', 'avascular', 'vascular', { tecidos: 'sem' }),
    av('avasc-tapete', 'um tapete verde de musgo à sombra, junto de uma ribeira, com menos de dois centímetros de altura', 'avascular', 'vascular', { tecidos: 'sem' }),
    av('avasc-celula', 'uma planta em que a água e os sais minerais passam de célula a célula por difusão e por osmose', 'avascular', 'vascular', { tecidos: 'sem' }),
    av('avasc-turfeira', 'um musgo de uma turfeira, que absorve a água por toda a superfície, sem xilema nem floema', 'avascular', 'vascular', { tecidos: 'sem' }),
    av('avasc-gruta', 'uma planta rasteira da entrada de uma gruta húmida, que não tem tecidos condutores', 'avascular', 'vascular', { tecidos: 'sem' }),
    av('avasc-seca', 'um musgo de pequeno porte que fica seco nos dias sem chuva e retoma a atividade quando volta a humidade', 'avascular', 'vascular', { tecidos: 'sem' }),
    av('vasc-feto', 'um feto com frondes de dois metros, onde a água sobe pelo xilema e o açúcar circula no floema', 'vascular', 'avascular', { tecidos: 'com' }),
    av('vasc-sobreiro', 'um sobreiro com vários metros de altura num montado seco', 'vascular', 'avascular', { tecidos: 'com' }),
    av('vasc-pinheiro', 'uma gimnospérmica, como um pinheiro, em que a água sobe do solo até à copa pelo xilema', 'vascular', 'avascular', { tecidos: 'com' }),
    av('vasc-roseira', 'uma angiospérmica, como uma roseira, cujos açúcares circulam no floema', 'vascular', 'avascular', { tecidos: 'com' }),
    av('vasc-erva', 'uma erva do prado que cresce em terreno seco e tem xilema e floema', 'vascular', 'avascular', { tecidos: 'com' }),
    av('vasc-palmeira', 'uma palmeira de vários metros, com feixes de xilema e de floema ao longo do tronco', 'vascular', 'avascular', { tecidos: 'com' }),
  ];
  const PORTE = [
    av('porte-sem-tecidos', 'uma planta que não tem xilema nem floema', 'pequena', 'grande', { tecidos: 'sem' }),
    av('porte-celula', 'uma planta em que a água só passa de célula a célula', 'pequena', 'grande', { tecidos: 'sem' }),
    av('porte-musgo', 'um musgo que absorve a água por toda a superfície', 'pequena', 'grande', { tecidos: 'sem' }),
    av('porte-difusao', 'uma planta que leva as substâncias de célula em célula, por difusão e por osmose', 'pequena', 'grande', { tecidos: 'sem' }),
    av('porte-sem-vasos', 'uma planta de um muro húmido, sem tecidos condutores', 'pequena', 'grande', { tecidos: 'sem' }),
    av('porte-turfa', 'uma planta que vive encostada à superfície do solo, sem xilema e sem floema', 'pequena', 'grande', { tecidos: 'sem' }),
    av('porte-xilema-floema', 'uma planta que tem xilema e floema', 'grande', 'pequena', { tecidos: 'com' }),
    av('porte-vasos', 'uma planta em que a água sobe do solo à copa pelo xilema', 'grande', 'pequena', { tecidos: 'com' }),
    av('porte-pinheiro', 'um pinheiro, com tecidos condutores', 'grande', 'pequena', { tecidos: 'com' }),
    av('porte-gimnospermica', 'uma gimnospérmica, em que os açúcares circulam no floema', 'grande', 'pequena', { tecidos: 'com' }),
    av('porte-angiospermica', 'uma angiospérmica, com xilema e floema a percorrer o caule e as folhas', 'grande', 'pequena', { tecidos: 'com' }),
    av('porte-condutores', 'uma planta com tecidos condutores, como o xilema', 'grande', 'pequena', { tecidos: 'com' }),
  ];
  const NOME_TIPO = { avascular: 'avascular', vascular: 'vascular' };
  const NOME_PORTE = { pequena: 'a planta fica pequena e vive em sítios húmidos', grande: 'a planta cresce em altura e vive em sítios mais secos' };
  const EXPLICA_TIPO = {
    avascular: 'Não tem tecidos condutores: a água e os sais minerais passam de célula a célula por difusão e por osmose. É uma planta avascular, como os musgos.',
    vascular: 'Tem tecidos condutores, o xilema e o floema, que levam as substâncias a longas distâncias. É uma planta vascular (fetos, gimnospérmicas e angiospérmicas).',
  };
  const EXPLICA_PORTE = {
    pequena: 'Sem tecidos condutores, a água só passa de célula a célula: por isso a planta é pequena e vive em sítios húmidos.',
    grande: 'Com tecidos condutores, as substâncias chegam a longas distâncias: por isso a planta pode crescer em altura e viver em sítios mais secos.',
  };
  registarGrelha({
    subtema: 'tecidos-condutores', tipo: 'avascular', nome: 'Plantas avasculares e vasculares (tipo de planta e consequências para o porte e o meio)', contextos: ['tipo', 'porte'],
    situacoes: (ctx) => (ctx === 'tipo' ? TIPOS : PORTE),
    criterio: () => ({ passo: 'Lembrar as plantas avasculares e vasculares', porque: 'As plantas **avasculares**, como os musgos, não têm tecidos condutores: a água e os sais minerais passam de célula a célula por difusão e por osmose, e por isso estas plantas são pequenas e vivem em sítios húmidos. As plantas **vasculares** (fetos, gimnospérmicas e angiospérmicas) têm **tecidos condutores**, o **xilema** e o **floema**, que levam as substâncias a longas distâncias; por isso podem crescer em altura e viver em sítios mais secos.' }),
    explica: (ctx, s) => (ctx === 'tipo' ? EXPLICA_TIPO[s.certo] : EXPLICA_PORTE[s.certo]),
    enunciado2: (ctx, s1, s2) => (ctx === 'tipo'
      ? 'Considera duas plantas. A primeira é ' + s1.texto + '; a segunda é ' + s2.texto + '. Que tipo de planta é cada uma?'
      : 'Considera duas plantas. A primeira é ' + s1.texto + '; a segunda é ' + s2.texto + '. O que se pode dizer do porte e do meio onde vive cada uma?'),
    continua: (ctx) => ctx === 'porte',
    enunciado1: (ctx, s) => (ctx === 'tipo' ? 'Considera esta planta: ' + s.texto + '. ' : 'Considera esta planta: ' + s.texto + '. Quanto ao porte e ao meio onde vive, '),
    clausula: (ctx, v) => (ctx === 'tipo' ? 'a planta é ' + NOME_TIPO[v] : NOME_PORTE[v]),
    codigos: {
      'avascular>vascular': 'planta_avascular_como_vascular', 'vascular>avascular': 'planta_vascular_como_avascular',
      'pequena>grande': 'avascular_com_crescimento_em_altura', 'grande>pequena': 'vascular_so_pequena_e_em_sitios_humidos',
    },
    duplo: (ctx) => (ctx === 'tipo' ? 'errou_as_duas_plantas_avasculares_ou_vasculares' : 'errou_o_porte_das_duas_plantas'),
    verificar: (ctx, s) => (ctx === 'tipo' ? (s.tecidos === 'sem' ? 'avascular' : 'vascular') : (s.tecidos === 'sem' ? 'pequena' : 'grande')),
    passoVer: () => 'Ver se a planta tem xilema e floema',
    calc: (ctx, s) => txt(s.tecidos === 'sem' ? 'sem tecidos condutores' : 'com xilema e floema') + ' \\Rightarrow ' + txt(ctx === 'tipo' ? (s.tecidos === 'sem' ? 'avascular' : 'vascular') : (s.tecidos === 'sem' ? 'pequena, em sítios húmidos' : 'cresce em altura, em sítios mais secos')),
  });

  // ---------------------------------------------------------------- figura: tecido assinalado numa figura explodida (V/F)
  // As figuras explodidas não têm modo so-ver: em modo «exercicio» escondem os rótulos e destacam uma parte (o tecido). A figura
  // não diz qual é o tecido; o nome do órgão vem do enunciado. Cada afirmação é verdadeira para um dos tecidos e falsa para o outro.
  const FIGURAS = {
    raiz: { id: 'fig-raiz', orgao: 'uma raiz de dicotiledónea' },
    'caule-dicotiledonea': { id: 'fig-caule-dicotiledonea', orgao: 'um caule de dicotiledónea' },
    'caule-monocotiledonea': { id: 'fig-caule-monocotiledonea', orgao: 'um caule de monocotiledónea' },
    folha: { id: 'fig-folha', orgao: 'uma folha' },
  };
  const FORMAS = {
    'e-xilema': { texto: 'A parte assinalada é o xilema.', tecido: 'xilema' },
    'e-floema': { texto: 'A parte assinalada é o floema.', tecido: 'floema' },
    'seiva-bruta': { texto: 'A parte assinalada conduz a seiva xilémica (bruta).', tecido: 'xilema' },
    'seiva-elaborada': { texto: 'A parte assinalada conduz a seiva floémica (elaborada).', tecido: 'floema' },
  };
  const CODIGO_FIGURA = { xilema: { e: 'xilema_como_floema', s: 'xilema_com_seiva_elaborada' }, floema: { e: 'floema_como_xilema', s: 'floema_com_seiva_bruta' } };
  const EXPLICA_TECIDO = {
    xilema: 'A parte assinalada é o xilema: tecido de células mortas que conduz a seiva xilémica (bruta), da raiz para as folhas.',
    floema: 'A parte assinalada é o floema: tecido de tubos crivosos e células de companhia que conduz a seiva floémica (elaborada).',
  };
  const POSICAO_TECIDO = {
    raiz: { xilema: 'forma a estrela de vasos no centro', floema: 'fica entre os braços da estrela do xilema' },
    'caule-dicotiledonea': { xilema: 'fica do lado de dentro de cada feixe, voltado para o centro', floema: 'fica do lado de fora de cada feixe, voltado para a epiderme' },
    'caule-monocotiledonea': { xilema: 'fica no feixe, mais para o interior do caule', floema: 'fica no feixe, ao lado do xilema, mais para fora' },
    folha: { xilema: 'fica na nervura, voltado para a página superior', floema: 'fica na nervura, voltado para a página inferior' },
  };
  registar({
    subtema: 'tecidos-condutores', tipo: 'figura', nome: 'Tecido condutor assinalado numa figura (xilema ou floema)', formatos: ['vf'], contextos: Object.keys(FIGURAS),
    codigos: ['xilema_como_floema', 'floema_como_xilema', 'xilema_com_seiva_elaborada', 'floema_com_seiva_bruta'],
    gerar(semente, { contexto, rng }) {
      return tentar(() => {
        const F = FIGURAS[contexto];
        const destacar = escolher(rng, ['xilema', 'floema']);
        const forma = escolher(rng, Object.keys(FORMAS));
        const verdadeira = FORMAS[forma].tecido === destacar;
        const c = CODIGO_FIGURA[destacar][forma.startsWith('e-') ? 'e' : 's'];
        const resumo = 'Na figura, o ' + destacar + ' ' + POSICAO_TECIDO[contexto][destacar] + '.';
        return {
          enunciado: 'A figura mostra um corte transversal de ' + F.orgao + '. A parte assinalada é um dos dois tecidos condutores. ' + FORMAS[forma].texto,
          figuraEnunciado: { id: F.id, opcoes: { modo: 'exercicio', destacar } },
          resolucao: [
            { passo: 'Situar a parte assinalada', porque: resumo },
            { passo: 'Dizer que tecido é', porque: EXPLICA_TECIDO[destacar] },
          ],
          dados: { contexto, forma, afirma: forma },
          correta: verdadeira,
          errosTipicos: [{ codigo: c, explicacao: (verdadeira ? 'Respondeste falso, mas é verdade. ' : '') + EXPLICA_TECIDO[destacar] }],
          verificacao: { passo: 'Ver que tecido é a parte assinalada e que seiva conduz', calculo: txt(destacar) + ' \\Rightarrow ' + txt(destacar === 'xilema' ? 'seiva xilémica (bruta)' : 'seiva floémica (elaborada)'), valor: verdadeira },
        };
      });
    },
    verificarIndependente(p) {
      const t = p.figuraEnunciado.opcoes.destacar;
      const f = FORMAS[p.dados.forma];
      if (!f || !['xilema', 'floema'].includes(t)) return false;
      const conduz = f.texto.includes('xilémica') ? 'xilema' : f.texto.includes('floémica') ? 'floema' : f.texto.includes('xilema') ? 'xilema' : 'floema';
      return p.correta === (conduz === t);
    },
    limites(p) {
      const F = FIGURAS[p.dados.contexto];
      return !!F && p.figuraEnunciado.id === F.id && p.figuraEnunciado.opcoes.modo === 'exercicio' && Object.keys(p.figuraEnunciado.opcoes).sort().join() === 'destacar,modo' && !!FORMAS[p.dados.forma];
    },
  });

  // ================================================================ transporte-plantas
  // ---------------------------------------------------------------- mecanismo que explica uma observação
  // mecanismo (certo): pressão radicular (iões no xilema, água por osmose, só com transpiração baixa e solo húmido), tensão-coesão-adesão
  // (a transpiração cria tensão na coluna de água) ou fluxo de massa (seiva floémica da fonte para o dreno).
  const mc = sit(FONTE_PLA);
  const MECANISMOS = [
    mc('gutacao', 'gotas de água nas margens das folhas de um morangueiro, de manhã cedo, com o ar muito húmido e os estomas fechados', 'pressao', 'tensao', { mecanismo: 'pressao' }),
    mc('exsudacao', 'a seiva que sai pelo corte de um caule de videira feito de madrugada, com o solo muito húmido e quase sem transpiração', 'pressao', 'massa', { mecanismo: 'pressao' }),
    mc('tomateiro', 'um tomateiro regado ao fim da tarde que, de manhã cedo, tem gotas de água nas pontas das folhas', 'pressao', 'tensao', { mecanismo: 'pressao' }),
    mc('poda', 'a seiva que sobe e escorre do tronco de uma videira podada ao fim do inverno, com a terra encharcada e muito pouca transpiração', 'pressao', 'massa', { mecanismo: 'pressao' }),
    mc('arvore-alta', 'a água que chega a mais de 30 m numa árvore alta, ao meio-dia de um dia quente e com vento', 'tensao', 'pressao', { mecanismo: 'tensao' }),
    mc('ventoinha', 'o corante que sobe mais depressa num caule de aipo posto em frente de uma ventoinha do que num caule em ar calmo e húmido', 'tensao', 'massa', { mecanismo: 'tensao' }),
    mc('sequoia', 'a água que chega ao topo de uma sequoia de mais de cem metros, onde a transpiração das folhas é muito intensa', 'tensao', 'pressao', { mecanismo: 'tensao' }),
    mc('ramo-cortado', 'a coluna de água contínua dentro dos vasos mortos de um ramo cortado, que avança sem nenhuma bomba até às folhas, mesmo sem a raiz', 'tensao', 'massa', { mecanismo: 'tensao' }),
    mc('afidio', 'a gota de seiva rica em sacarose que sai do estilete cortado de um afídio, que se alimentava de um tubo crivoso de um ramo', 'massa', 'tensao', { mecanismo: 'massa' }),
    mc('malpighi', 'o açúcar que se acumula acima de um anel de casca retirado de um ramo, do lado das folhas', 'massa', 'pressao', { mecanismo: 'massa' }),
    mc('munch', 'o líquido com sacarose que, num modelo de duas câmaras com membrana semipermeável, passa da câmara concentrada para a outra por um tubo de ligação', 'massa', 'tensao', { mecanismo: 'massa' }),
    mc('folha-raiz', 'a sacarose que sai de uma folha adulta e chega à raiz em crescimento, que a consome, pelos tubos crivosos', 'massa', 'pressao', { mecanismo: 'massa' }),
  ];
  const NOME_MEC = { pressao: 'pela pressão radicular', tensao: 'pela tensão-coesão-adesão', massa: 'pelo fluxo de massa' };
  const EXPLICA_MEC = {
    pressao: 'Os iões depositados no xilema fazem entrar água por osmose e a água acumulada empurra a seiva xilémica (bruta): é a pressão radicular, que só conta com transpiração baixa e solo húmido.',
    tensao: 'A transpiração cria tensão na coluna de água do xilema, a coesão mantém a coluna contínua e a adesão liga-a às paredes dos vasos: é a tensão-coesão-adesão, e não a pressão radicular.',
    massa: 'A seiva floémica (elaborada) é empurrada pela pressão criada na fonte, onde a sacarose é carregada e a água entra por osmose, até ao dreno: é o fluxo de massa.',
  };
  registarGrelha({
    subtema: 'transporte-plantas', tipo: 'mecanismo', nome: 'Mecanismo que explica uma observação (pressão radicular, tensão-coesão-adesão ou fluxo de massa)',
    situacoes: () => MECANISMOS,
    criterio: () => ({ passo: 'Lembrar os três modelos', porque: '**Pressão radicular.** Os iões que a raiz absorve por transporte ativo e deposita no xilema fazem entrar água por osmose, e a água acumulada empurra a seiva xilémica (bruta) para cima. A pressão radicular tem limites: só é relevante com **transpiração baixa** (de noite ou com ar húmido) e **solo húmido**; é pequena e **não explica** a subida da seiva nas plantas altas; e de dia, com transpiração alta, o xilema está sob tensão e não sob pressão. **Tensão-coesão-adesão.** Explica a subida da seiva xilémica (bruta) nas plantas altas sem gasto de energia das células do xilema, que estão **mortas**. 1) A **transpiração** (evaporação da água pelos estomas das folhas) faz perder água às células da folha e cria uma **tensão**, uma sucção, na coluna de água do xilema. 2) A **coesão**, atração entre as próprias moléculas de água, mantém a coluna contínua, por isso a tensão puxa a coluna inteira. 3) A **adesão**, atração entre a água e as paredes dos vasos, ajuda a coluna a não descer nem partir. Quanto maior a transpiração (luz, vento, ar seco), maior a tensão e mais rápida a subida. Quando o **solo seco** deixa de repor a água, a tensão sobe até ao máximo e o fluxo para. **Seiva floémica (elaborada): fluxo de massa.** Segundo a hipótese do **fluxo de massa**, ou de Münch, a seiva floémica (elaborada) desloca-se de uma **fonte** (onde se produz ou se liberta açúcar, como uma folha adulta ou um órgão de reserva que mobiliza reservas) para um **dreno** (onde o açúcar se consome ou se guarda, como uma raiz em crescimento, um fruto ou um tubérculo que armazena reservas), por diferença de pressão.' }),
    explica: (ctx, s) => EXPLICA_MEC[s.certo],
    enunciado2: (ctx, s1, s2) => 'Considera duas observações. A primeira é ' + s1.texto + '; a segunda é ' + s2.texto + '. Que mecanismo explica cada uma?',
    enunciado1: (ctx, s) => 'Considera esta observação: ' + s.texto + '. ',
    clausula: (ctx, v) => 'a observação explica-se ' + NOME_MEC[v],
    codigos: {
      'pressao>tensao': 'pressao_radicular_como_tensao_da_transpiracao', 'tensao>pressao': 'pressao_radicular_como_forca_principal',
      'massa>tensao': 'floema_movido_pela_tensao_da_transpiracao', 'tensao>massa': 'xilema_movido_por_fluxo_de_massa',
      'massa>pressao': 'floema_movido_pela_pressao_radicular', 'pressao>massa': 'pressao_radicular_como_fluxo_de_massa',
    },
    duplo: 'errou_os_dois_mecanismos',
    verificar: (ctx, s) => s.mecanismo,
    passoVer: () => 'Ver que seiva se move e em que condições',
    calc: (ctx, s) => txt({ pressao: 'seiva xilémica empurrada, solo húmido e pouca transpiração', tensao: 'seiva xilémica puxada pela transpiração', massa: 'seiva floémica da fonte para o dreno' }[s.mecanismo]) + ' \\Rightarrow ' + txt({ pressao: 'pressão radicular', tensao: 'tensão-coesão-adesão', massa: 'fluxo de massa' }[s.mecanismo]),
  });

  // ---------------------------------------------------------------- efeito de uma condição na subida da seiva (modelo)
  // Cada fator que favorece a transpiração (sol intenso, vento, ar seco) soma um ponto: 0 ou 1 ponto → baixa, 2 → média, 3 → alta
  // (modelo declarado; Manual.biologia.subidaSeiva dá a tensão, a velocidade e a relevância da pressão radicular). Com o solo seco o
  // fluxo para (velocidade 0); a pressão radicular só é relevante com transpiração baixa e solo húmido.
  const NIVEL_PONTOS = ['baixa', 'baixa', 'media', 'alta'];
  const FATORES = {
    luz: ['pouca luz', 'muita luz'], vento: ['sem vento', 'com vento'], ar: ['muita humidade no ar', 'pouca humidade no ar'], solo: ['sem água no solo', 'com água no solo'],
  };
  const PLANTAS_SEIVA = ['uma videira', 'um feijoeiro', 'um tomateiro', 'um girassol', 'uma roseira', 'uma macieira', 'um pessegueiro', 'uma couve'];
  function entradaSeiva(m, planta, sufixo) {
    const luz = m & 1, vento = (m >> 1) & 1, ar = (m >> 2) & 1, solo = (m >> 3) & 1;
    const pontos = luz + vento + ar;
    const t = Bio().subidaSeiva({ transpiracao: NIVEL_PONTOS[pontos], aguaSolo: !!solo });
    const id = 'seiva-l' + luz + 'v' + vento + 'a' + ar + 's' + solo + sufixo;
    const texto = planta + ' num dia com ' + FATORES.luz[luz] + ', ' + FATORES.vento[vento] + ', ' + FATORES.ar[ar] + ' e ' + FATORES.solo[solo];
    return { id, texto, fonte: FONTE_PLA, luz: FATORES.luz[luz], vento: FATORES.vento[vento], ar: FATORES.ar[ar], solo: FATORES.solo[solo], pontos, aguaSolo: !!solo, sobe: t.velocidade > 0, relevante: t.pressaoRadicularRelevante };
  }
  const SEIVA = {};
  function corpusSeiva(ctx) {
    if (SEIVA[ctx]) return SEIVA[ctx];
    let base;
    if (ctx === 'subida') {
      // as 16 combinações de (luz, vento, humidade do ar, água no solo)
      base = [];
      for (let m = 0; m < 16; m++) base.push(entradaSeiva(m, 'uma planta', ''));
    } else {
      // 8 com a pressão radicular relevante (solo com água e 0 ou 1 ponto, cada combinação com duas plantas) e 8 sem ela (solo com água e
      // ≥ 2 pontos, ou sem água); a planta de cada situação não está ligada à resposta (cada uma aparece uma vez em cada lado)
      const REL = [0, 1, 2, 4].map((k) => 8 + k);
      const IRR = [8 + 3, 8 + 5, 8 + 6, 8 + 7, 0, 1 + 2 + 4, 1, 2 + 4];
      base = [];
      REL.concat(REL).forEach((m, k) => base.push(entradaSeiva(m, PLANTAS_SEIVA[k], '-' + k)));
      IRR.forEach((m, k) => base.push(entradaSeiva(m, PLANTAS_SEIVA[(k + 3) % 8], '-' + (k + 8))));
    }
    SEIVA[ctx] = base.map(({ sobe, relevante, ...resto }) => Object.assign(resto, ctx === 'subida'
      ? { certo: sobe ? 'sobe' : 'para', errado: sobe ? 'para' : 'sobe' }
      : Object.assign({ certo: relevante ? 'relevante' : 'irrelevante', errado: relevante ? 'irrelevante' : 'relevante' }, !relevante && !resto.aguaSolo ? { codigo: 'pressao_radicular_com_solo_seco' } : {})));
    return SEIVA[ctx];
  }
  const REGRA_SEIVA = 'Neste modelo (qualitativo, não são medições), cada fator que favorece a transpiração (muita luz, vento, pouca humidade no ar) soma um ponto: com 0 ou 1 ponto a transpiração é baixa, com 2 é média e com 3 é alta. ';
  const CLAUSULA_SEIVA = {
    sobe: 'a seiva xilémica (bruta) continua a subir', para: 'a seiva xilémica (bruta) deixa de subir',
    relevante: 'a pressão radicular é relevante', irrelevante: 'a pressão radicular não é relevante',
  };
  const EXPLICA_SEIVA = {
    sobe: (s) => 'O solo está húmido, por isso a raiz repõe a água que a transpiração tira do xilema e a seiva xilémica (bruta) continua a subir (nível ' + NIVEL_PONTOS[s.pontos].replace('media', 'média') + ' de transpiração).',
    para: (s) => 'O solo está seco e deixa de repor a água: a tensão sobe até ao máximo e o fluxo para' + (s.pontos >= 1 ? ', mesmo com condições que favorecem a transpiração.' : '.'),
    relevante: (s) => 'A transpiração é baixa (' + s.pontos + (s.pontos === 1 ? ' ponto' : ' pontos') + ') e o solo está húmido: é a única situação em que a pressão radicular é relevante.',
    irrelevante: (s) => (s.aguaSolo
      ? 'O solo está húmido, mas a transpiração é ' + NIVEL_PONTOS[s.pontos].replace('media', 'média') + ' (' + s.pontos + ' pontos): o xilema está sob tensão e a pressão radicular não conta.'
      : 'O solo está seco: sem água a pressão radicular não conta (só é relevante com transpiração baixa e solo húmido).'),
  };
  registarGrelha({
    subtema: 'transporte-plantas', tipo: 'transpiracao', nome: 'Efeito do ambiente na subida da seiva xilémica e na pressão radicular (modelo)', contextos: ['subida', 'pressao'],
    situacoes: (ctx) => corpusSeiva(ctx),
    criterio: (ctx) => (ctx === 'subida'
      ? { passo: 'Lembrar o papel da água no solo', porque: 'Quanto maior a transpiração (luz, vento, ar seco), maior a tensão e mais rápida a subida. Quando o **solo seco** deixa de repor a água, a tensão sobe até ao máximo e o fluxo para.' }
      : { passo: 'Lembrar os limites da pressão radicular', porque: 'A pressão radicular tem limites: só é relevante com **transpiração baixa** (de noite ou com ar húmido) e **solo húmido**; é pequena e **não explica** a subida da seiva nas plantas altas; e de dia, com transpiração alta, o xilema está sob tensão e não sob pressão. Quanto maior a transpiração (luz, vento, ar seco), maior a tensão e mais rápida a subida.' }),
    explica: (ctx, s) => EXPLICA_SEIVA[s.certo](s),
    enunciado2: (ctx, s1, s2) => (ctx === 'pressao' ? REGRA_SEIVA : '') + 'Considera duas plantas. A primeira é ' + s1.texto + '; a segunda é ' + s2.texto + '. ' + (ctx === 'subida' ? 'O que acontece à seiva xilémica (bruta) em cada uma?' : 'A pressão radicular é relevante em cada uma?'),
    enunciado1: (ctx, s) => (ctx === 'pressao' ? REGRA_SEIVA : '') + 'Considera ' + s.texto + '. ',
    clausula: (ctx, v) => CLAUSULA_SEIVA[v],
    codigos: {
      'sobe>para': 'seiva_para_com_solo_humido', 'para>sobe': 'solo_seco_com_subida_da_seiva',
      'relevante>irrelevante': 'pressao_radicular_ignorada_com_transpiracao_baixa', 'irrelevante>relevante': 'pressao_radicular_como_forca_principal',
    },
    duplo: (ctx) => (ctx === 'subida' ? 'errou_a_subida_da_seiva_das_duas_plantas' : 'errou_a_pressao_radicular_das_duas_plantas'),
    verificar: (ctx, s) => {
      // pelo nível de transpiração dos pontos e pela água do solo (não por s.sobe nem s.relevante)
      const nivel = s.pontos >= 3 ? 'alta' : s.pontos === 2 ? 'media' : 'baixa';
      const solo = s.solo === 'com água no solo';
      if (ctx === 'subida') return solo ? 'sobe' : 'para';
      return solo && nivel === 'baixa' ? 'relevante' : 'irrelevante';
    },
    passoVer: (ctx) => (ctx === 'subida' ? 'Ver se o solo repõe a água' : 'Contar os pontos de transpiração e ver a água do solo'),
    calc: (ctx, s) => txt(s.solo + ', ' + s.pontos + (s.pontos === 1 ? ' ponto' : ' pontos')) + ' \\Rightarrow ' + txt(CLAUSULA_SEIVA[ctx === 'subida' ? (s.aguaSolo ? 'sobe' : 'para') : (s.aguaSolo && s.pontos <= 1 ? 'relevante' : 'irrelevante')].replace('xilémica (bruta) ', 'xilémica ')),
  });

  // ---------------------------------------------------------------- sentido do fluxo no floema
  // casos: pares fonte → dreno do catálogo de Manual.biologia.sentidoFloema; alturas: cenários { orgao, altura } (o sentido é para o
  // dreno: sobe se fica mais alto do que a fonte, desce se mais baixo). O sentido nunca é universal.
  const fl = sit(FONTE_PLA);
  const CASOS_FLOEMA = [
    fl('fr-feijoeiro', 'num feijoeiro em crescimento, a fonte é uma folha adulta, que faz fotossíntese, e o dreno é a raiz, que consome açúcar', 'desce', 'sobe', { origem: 'folha-adulta', destino: 'raiz', cenario: 0 }),
    fl('fr-ervilheira', 'numa ervilheira jovem, a seiva floémica sai de uma folha adulta e chega à raiz em crescimento', 'desce', 'sobe', { origem: 'folha-adulta', destino: 'raiz', cenario: 0 }),
    fl('fr-girassol', 'num girassol em desenvolvimento, o açúcar formado na parte aérea é consumido pela raiz', 'desce', 'sobe', { origem: 'folha-adulta', destino: 'raiz', cenario: 0 }),
    fl('ft-batateira', 'numa batateira no verão, as folhas adultas produzem açúcar e o tubérculo guarda-o como reserva', 'desce', 'sobe', { origem: 'folha-adulta', destino: 'tuberculo', cenario: 1 }),
    fl('ft-ervas', 'numa planta de batata no fim da primavera, a folha adulta é a fonte e o tubérculo, que armazena reservas, é o dreno', 'desce', 'sobe', { origem: 'folha-adulta', destino: 'tuberculo', cenario: 1 }),
    fl('ft-campo', 'num campo de batatas em julho, o açúcar da parte aérea vai encher o tubérculo que se está a formar', 'desce', 'sobe', { origem: 'folha-adulta', destino: 'tuberculo', cenario: 1 }),
    fl('fg-macieira', 'numa macieira, as folhas adultas produzem açúcar e o gomo apical, que se alonga, consome-o', 'sobe', 'desce', { origem: 'folha-adulta', destino: 'gomo-apical', cenario: 2 }),
    fl('fg-tomateiro', 'num tomateiro em crescimento, o açúcar das folhas adultas segue para o gomo apical, onde se formam folhas novas', 'sobe', 'desce', { origem: 'folha-adulta', destino: 'gomo-apical', cenario: 2 }),
    fl('fg-freixo', 'num freixo em plena atividade, a folha adulta é a fonte e o gomo apical, em desenvolvimento, é o dreno', 'sobe', 'desce', { origem: 'folha-adulta', destino: 'gomo-apical', cenario: 2 }),
    fl('tg-batateira', 'numa batateira na primavera, o tubérculo mobiliza as reservas e o gomo apical cresce', 'sobe', 'desce', { origem: 'tuberculo', destino: 'gomo-apical', cenario: 3 }),
    fl('tg-armazem', 'num tubérculo de batata guardado, que na primavera brota e alimenta o gomo apical com as suas reservas', 'sobe', 'desce', { origem: 'tuberculo', destino: 'gomo-apical', cenario: 3 }),
    fl('tg-horta', 'numa horta, um tubérculo velho dá as reservas ao gomo apical que rompe e se alonga', 'sobe', 'desce', { origem: 'tuberculo', destino: 'gomo-apical', cenario: 3 }),
  ];
  // cenários com alturas explícitas (em metros, medidas desde o solo); fonte e dreno em cada situação
  const CENARIOS_ALTURA = [
    ['alt-1', 'uma folha adulta a 12 m do solo (fonte) e uma raiz ao nível do solo, a 0 m (dreno)', 'folha', 12, 'raiz', 0],
    ['alt-2', 'uma folha adulta a 8 m do solo (fonte) e um fruto a 3 m do solo (dreno)', 'folha', 8, 'fruto', 3],
    ['alt-3', 'uma folha adulta a 1 m do solo (fonte) e uma raiz aérea a 5 m do solo, numa figueira (dreno)', 'folha', 1, 'raiz', 5],
    ['alt-4', 'uma folha adulta a 30 m do solo (fonte) e um fruto a 28 m do solo, na mesma árvore (dreno)', 'folha', 30, 'fruto', 28],
    ['alt-5', 'uma folha adulta a 2 m do solo (fonte) e um fruto a 6 m do solo, numa trepadeira (dreno)', 'folha', 2, 'fruto', 6],
    ['alt-6', 'uma folha adulta a 18 m do solo (fonte) e um gomo apical de um ramo lateral a 11 m do solo (dreno)', 'folha', 18, 'gomo', 11],
    ['alt-7', 'uma folha adulta a 20 m do solo (fonte) e um gomo apical a 25 m do solo (dreno)', 'folha', 20, 'gomo', 25],
    ['alt-8', 'uma raiz de reserva a 0 m (fonte) e um gomo apical a 3 m do solo (dreno)', 'raiz', 0, 'gomo', 3],
    ['alt-9', 'uma folha adulta a 15 m do solo (fonte) e um fruto pendurado a 7 m do solo (dreno)', 'folha', 15, 'fruto', 7],
    ['alt-10', 'um tubérculo ao nível do solo, a 0 m, que mobiliza as reservas (fonte), e um gomo apical a 9 m do solo (dreno)', 'tuberculo', 0, 'gomo', 9],
    ['alt-11', 'uma folha adulta a 3 m do solo (fonte) e um tubérculo ao nível do solo, a 0 m (dreno)', 'folha', 3, 'tuberculo', 0],
    ['alt-12', 'uma folha adulta a 10 m do solo (fonte) e uma raiz de reserva ao nível do solo, a 0 m (dreno)', 'folha', 10, 'raiz', 0],
  ];
  const sentidoAlturas = (c) => Bio().sentidoFloema({ orgao: c[2], altura: c[3] }, { orgao: c[4], altura: c[5] });
  let cacheFloema = null;
  const corpusFloema = (ctx) => {
    if (ctx === 'casos') return CASOS_FLOEMA;
    if (!cacheFloema) {
      cacheFloema = CENARIOS_ALTURA.map((c) => {
        const certo = sentidoAlturas(c);
        return fl(c[0], c[1], certo, certo === 'sobe' ? 'desce' : 'sobe', { orgaoFonte: c[2], alturaFonte: c[3], orgaoDreno: c[4], alturaDreno: c[5] });
      });
    }
    return cacheFloema;
  };
  const CLAUSULA_FLOEMA = { desce: 'a seiva floémica (elaborada) desce', sobe: 'a seiva floémica (elaborada) sobe' };
  const NOME_ORGAO_FL = { 'folha-adulta': 'a folha adulta', tuberculo: 'o tubérculo', raiz: 'a raiz', 'gomo-apical': 'o gomo apical' };
  registarGrelha({
    subtema: 'transporte-plantas', tipo: 'floema', nome: 'Sentido do fluxo da seiva floémica entre a fonte e o dreno', contextos: ['casos', 'alturas'],
    situacoes: (ctx) => corpusFloema(ctx),
    criterio: () => ({ passo: 'Lembrar que o sentido depende da fonte e do dreno', porque: 'A seiva floémica (elaborada) vai da fonte para o dreno, e a fonte e o dreno mudam com a planta e com a época: por isso o sentido depende de onde estão a fonte e o dreno e não é um «para baixo» fixo. De uma folha adulta para a raiz, o fluxo desce; de uma folha adulta para o gomo apical, sobe. Um tubérculo é dreno quando guarda reservas e fonte quando as mobiliza.' }),
    explica: (ctx, s) => (ctx === 'casos'
      ? 'A fonte é ' + NOME_ORGAO_FL[s.origem] + ' e o dreno é ' + NOME_ORGAO_FL[s.destino] + ': a seiva vai da fonte para o dreno, por isso ' + s.certo + '.'
      : 'O dreno fica a ' + s.alturaDreno + ' m e a fonte a ' + s.alturaFonte + ' m: a seiva vai da fonte para o dreno, que fica ' + (s.certo === 'sobe' ? 'mais alto' : 'mais baixo') + ', por isso ' + s.certo + '.'),
    enunciado2: (ctx, s1, s2) => 'Considera dois casos. No primeiro, ' + s1.texto + '. No segundo, ' + s2.texto + '. Em que sentido vai a seiva floémica (elaborada) em cada caso?',
    enunciado1: (ctx, s) => 'Considera este caso: ' + s.texto + '. ',
    clausula: (ctx, v) => CLAUSULA_FLOEMA[v],
    codigos: { 'sobe>desce': 'floema_sempre_para_a_raiz', 'desce>sobe': 'trocou_fonte_com_dreno' },
    duplo: 'errou_o_sentido_do_floema_nos_dois_casos',
    figura: (ctx, ss) => (ctx === 'casos' && ss.length === 1 ? { id: 'bg-seiva', opcoes: { separador: 'floema', cenario: ss[0].cenario, modo: 'so-ver' } } : undefined),
    verificar: (ctx, s) => (ctx === 'casos' ? Bio().sentidoFloema(s.origem, s.destino) : (s.alturaDreno > s.alturaFonte ? 'sobe' : 'desce')),
    passoVer: () => 'Ver onde estão a fonte e o dreno',
    calc: (ctx, s) => (ctx === 'casos'
      ? txt(NOME_ORGAO_FL[s.origem].replace(/^(a|o) /, '') + ' para ' + NOME_ORGAO_FL[s.destino].replace(/^(a|o) /, '')) + ' \\Rightarrow ' + txt(s.certo)
      : A.tex(s.alturaFonte) + ' \\to ' + A.tex(s.alturaDreno) + ' \\Rightarrow ' + txt(s.certo)),
  });

  // ---------------------------------------------------------------- atividades: variáveis e resultados (corante no xilema e modelo de Münch)
  const ex = sit(FONTE_PLA);
  const VARIAVEIS = [
    ex('v-ventoinha', 'o ar, calmo e húmido ou seco com ventoinha, a que cada caule de aipo fica sujeito', 'independente', 'dependente', { papel: 'varia' }),
    ex('v-concentracao', 'a diferença de concentração de sacarose entre as duas câmaras do modelo de Münch, que o investigador define em cada montagem', 'independente', 'controlada', { papel: 'varia' }),
    ex('v-altura', 'a altura atingida pelo corante, em centímetros, medida em cada caule passado um tempo fixo, depois de o cortar', 'dependente', 'independente', { papel: 'mede' }),
    ex('v-nivel', 'a subida do nível do líquido na câmara A, medida no fim do ensaio', 'dependente', 'controlada', { papel: 'mede' }),
    ex('v-tempo-corante', 'o tempo que o corante dissolvido na câmara A demora a chegar à câmara B, medido em cada montagem', 'dependente', 'independente', { papel: 'mede' }),
    ex('v-especie', 'a espécie e o tamanho dos caules usados, iguais em todos os copos da atividade do corante, e a sua origem', 'controlada', 'independente', { papel: 'fixa' }),
    ex('v-membrana', 'o tubo de diálise que serve de membrana, o mesmo em todas as montagens do modelo de Münch e do mesmo lote', 'controlada', 'dependente', { papel: 'fixa' }),
    ex('v-temperatura', 'a temperatura da sala, mantida igual durante toda a atividade com o corante, do início ao fim', 'controlada', 'independente', { papel: 'fixa' }),
    ex('v-folhas', 'o número de folhas de cada caule, o mesmo em todos os copos da atividade do corante', 'controlada', 'dependente', { papel: 'fixa' }),
    ex('v-volume-camaras', 'o volume de cada câmara, igual em todas as montagens do modelo de Münch', 'controlada', 'independente', { papel: 'fixa' }),
    ex('v-sacarose-b', 'a concentração de sacarose da câmara B, que se faz variar de montagem para montagem para ver o efeito no fluxo', 'independente', 'dependente', { papel: 'varia' }),
    ex('v-tubo', 'o comprimento e o diâmetro do tubo de ligação, iguais em todas as montagens do modelo de Münch', 'controlada', 'independente', { papel: 'fixa' }),
  ];
  const TECIDO_RES = [
    ex('r-corante-feixes', 'depois de um tempo, o corante aparece só na parte interna de cada feixe condutor de um talo de aipo', 'xilema', 'floema', { tecido: 'xilema' }),
    ex('r-corante-ventoinha', 'o corante sobe mais depressa no caule posto em frente da ventoinha do que no caule em ar calmo e húmido', 'xilema', 'floema', { tecido: 'xilema' }),
    ex('r-corante-corte', 'ao cortar o caule em fatias finas, vê-se o corante em pontos coloridos de células de paredes lenhificadas', 'xilema', 'floema', { tecido: 'xilema' }),
    ex('r-anel-agua', 'num ramo a que se retirou um anel de casca, as folhas continuam a receber água e sais minerais', 'xilema', 'floema', { tecido: 'xilema', codigo: 'agua_e_sais_conduzidos_pelo_floema' }),
    ex('r-corante-folhas', 'o corante chega às folhas de um talo de aipo mergulhado em água corada, sem que nenhum anel de casca tenha sido retirado', 'xilema', 'floema', { tecido: 'xilema' }),
    ex('r-anel-acucar', 'acima do anel de casca retirado a um caule, do lado das folhas, acumula-se açúcar', 'floema', 'xilema', { tecido: 'floema' }),
    ex('r-anel-raizes', 'num ramo com anel de casca, as raízes, que ficam sem receber açúcar, acabam por morrer', 'floema', 'xilema', { tecido: 'floema' }),
    ex('r-afidio', 'a seiva sai em gotas pelo estilete cortado de um afídio, empurrada pela pressão, e é rica em sacarose', 'floema', 'xilema', { tecido: 'floema' }),
    ex('r-munch', 'no modelo de Münch, com a câmara A mais concentrada em sacarose, o corante avança pelo tubo para a câmara B', 'floema', 'xilema', { tecido: 'floema' }),
    ex('r-folha-raiz', 'a sacarose produzida numa folha adulta chega à raiz, que a consome, pelos tubos crivosos', 'floema', 'xilema', { tecido: 'floema' }),
    ex('r-casca', 'depois de retirar a casca a um caule, as folhas acima do anel acumulam açúcar e a raiz abaixo fica sem ele', 'floema', 'xilema', { tecido: 'floema' }),
    ex('r-tubo-crivoso', 'o corante e a sacarose passam de uma célula viva sem núcleo para a seguinte através de poros', 'floema', 'xilema', { tecido: 'floema' }),
  ];
  const PAPEL_VAR = { varia: 'independente', mede: 'dependente', fixa: 'controlada' };
  const EXPLICA_VAR = {
    independente: 'É a variável que o investigador faz variar de propósito para ver o efeito: é a variável independente.',
    dependente: 'É o que se mede para ver o efeito da variável independente, e muda em resposta a ela: é a variável dependente.',
    controlada: 'Mantém-se igual em todos os ensaios, para que só a variável independente possa explicar o resultado: é uma variável controlada.',
  };
  const EXPLICA_RES = {
    xilema: 'O corante e a água com sais minerais sobem no xilema, que conduz a seiva xilémica (bruta): o resultado mostra que é o xilema.',
    floema: 'O açúcar é conduzido pelo floema, que conduz a seiva floémica (elaborada), da fonte para o dreno: o resultado mostra que é o floema.',
  };
  registarGrelha({
    subtema: 'transporte-plantas', tipo: 'experiencia', nome: 'Atividades do corante e do modelo de Münch: variáveis e resultados', contextos: ['variaveis', 'resultados'],
    situacoes: (ctx) => (ctx === 'variaveis' ? VARIAVEIS : TECIDO_RES),
    criterio: (ctx) => (ctx === 'variaveis'
      ? { passo: 'Lembrar os três tipos de variáveis', porque: 'Atividade do corante. A **variável independente** é a condição de transpiração (ar calmo e húmido, ou ar seco com ventoinha). A **variável dependente** é a altura atingida pelo corante, em centímetros, passado um tempo fixo. As **variáveis controladas** são a espécie e o tamanho dos caules (por exemplo, talos de aipo com folhas), o número de folhas, o volume e a concentração do corante, o tempo e a temperatura. Modelo de Münch. A **variável independente** é a diferença de concentração de sacarose entre A e B. A **variável dependente** é o tempo que o corante dissolvido em A demora a chegar a B e a subida do nível do líquido em A. As **variáveis controladas** são o volume de cada câmara, a membrana (o mesmo tubo de diálise), o comprimento e o diâmetro do tubo de ligação, a temperatura e o volume de água do recipiente.' }
      : { passo: 'Lembrar o que as experiências provam', porque: 'No **anel de Malpighi** retira-se do caule um anel de casca, que leva o floema mas deixa o xilema: a planta continua a receber água e sais minerais, o açúcar acumula-se acima do anel, do lado das folhas, e as raízes, sem açúcar, acabam por morrer; mostra que o açúcar é conduzido pelo floema, das folhas para a raiz. O corante aparece em pontos ou riscas coloridos nos feixes de xilema, e só aí: o xilema conduz a seiva xilémica (bruta).' }),
    explica: (ctx, s) => (ctx === 'variaveis' ? EXPLICA_VAR[s.certo] : EXPLICA_RES[s.certo]),
    enunciado2: (ctx, s1, s2) => (ctx === 'variaveis'
      ? 'Numa atividade experimental sobre o transporte nas plantas (o corante no xilema ou o modelo de Münch), considera duas variáveis. A primeira é ' + s1.texto + '; a segunda é ' + s2.texto + '. Que tipo de variável é cada uma?'
      : 'Em duas experiências sobre o transporte nas plantas, observou-se o seguinte. Na primeira, ' + s1.texto + '. Na segunda, ' + s2.texto + '. Que tecido conduz a substância seguida em cada experiência?'),
    enunciado1: (ctx, s) => (ctx === 'variaveis'
      ? 'Numa atividade experimental sobre o transporte nas plantas (o corante no xilema ou o modelo de Münch), considera esta variável: ' + s.texto + '. '
      : 'Numa experiência sobre o transporte nas plantas, observou-se que ' + s.texto + '. '),
    clausula: (ctx, v) => (ctx === 'variaveis' ? 'a variável é ' + v : 'a substância é conduzida pelo ' + v),
    codigos: {
      'independente>dependente': 'independente_como_dependente', 'dependente>independente': 'dependente_como_independente',
      'independente>controlada': 'independente_como_controlada', 'controlada>independente': 'controlada_como_independente',
      'dependente>controlada': 'dependente_como_controlada', 'controlada>dependente': 'controlada_como_dependente',
      'xilema>floema': 'corante_conduzido_pelo_floema', 'floema>xilema': 'acucar_conduzido_pelo_xilema',
    },
    duplo: (ctx) => (ctx === 'variaveis' ? 'errou_os_dois_tipos_de_variavel' : 'errou_o_tecido_das_duas_experiencias'),
    verificar: (ctx, s) => (ctx === 'variaveis' ? PAPEL_VAR[s.papel] : s.tecido),
    passoVer: (ctx) => (ctx === 'variaveis' ? 'Ver o que o investigador faz com a variável' : 'Ver que substância se segue e por onde passa'),
    calc: (ctx, s) => (ctx === 'variaveis'
      ? txt({ varia: 'o investigador faz variar', mede: 'mede-se', fixa: 'mantém-se igual' }[s.papel]) + ' \\Rightarrow ' + txt(PAPEL_VAR[s.papel])
      : txt(s.tecido === 'xilema' ? 'corante e água com sais' : 'açúcar e sacarose') + ' \\Rightarrow ' + txt(s.tecido)),
  });

  // ================================================================ transporte-animais
  // ---------------------------------------------------------------- sistema aberto ou fechado; circulação simples, dupla incompleta ou completa
  // animal: chave de Manual.dadosBiologia.circulacao (inseto, minhoca, peixe, anfibio, ave, mamifero); a verificação lê
  // Manual.biologia.tipoCirculacao(animal): sistema (aberto/fechado) e circulacao (simples, dupla incompleta, dupla completa).
  const an = sit(FONTE_ANI);
  const SISTEMAS = [
    an('s-gafanhoto', 'um gafanhoto, cujo coração é um tubo dorsal que lança a hemolinfa para espaços entre os órgãos', 'aberto', 'fechado', { animal: 'inseto' }),
    an('s-abelha', 'uma abelha de um cortiço', 'aberto', 'fechado', { animal: 'inseto' }),
    an('s-borboleta', 'uma borboleta, cujo fluido circulante é incolor ou amarelado', 'aberto', 'fechado', { animal: 'inseto' }),
    an('s-mosca', 'uma mosca-doméstica', 'aberto', 'fechado', { animal: 'inseto' }),
    an('s-formiga', 'uma formiga, cuja hemolinfa banha diretamente as células', 'aberto', 'fechado', { animal: 'inseto' }),
    an('s-escaravelho', 'um escaravelho do solo', 'aberto', 'fechado', { animal: 'inseto' }),
    an('s-minhoca', 'uma minhoca, com um vaso dorsal e um vaso ventral ligados por vasos laterais contráteis', 'fechado', 'aberto', { animal: 'minhoca' }),
    an('s-minhoca-terra', 'uma minhoca-vermelha de um monte de composto', 'fechado', 'aberto', { animal: 'minhoca' }),
    an('s-truta', 'uma truta, que respira por brânquias', 'fechado', 'aberto', { animal: 'peixe' }),
    an('s-ra', 'uma rã-verde de uma lagoa', 'fechado', 'aberto', { animal: 'anfibio' }),
    an('s-cegonha', 'uma cegonha-branca', 'fechado', 'aberto', { animal: 'ave' }),
    an('s-coelho', 'um coelho-bravo', 'fechado', 'aberto', { animal: 'mamifero' }),
    an('s-golfinho', 'um golfinho-comum, que vive no mar', 'fechado', 'aberto', { animal: 'mamifero' }),
  ];
  const CIRCULACOES = [
    an('c-truta', 'uma truta, que vive num rio de águas frias', 'simples', 'dupla incompleta', { animal: 'peixe' }),
    an('c-carapau', 'um carapau do oceano Atlântico', 'simples', 'dupla incompleta', { animal: 'peixe' }),
    an('c-tubarao', 'um tubarão, que nada em mar aberto', 'simples', 'dupla incompleta', { animal: 'peixe' }),
    an('c-sargo', 'um sargo, que vive junto à costa', 'simples', 'dupla incompleta', { animal: 'peixe' }),
    an('c-ra', 'uma rã-verde de uma lagoa', 'dupla incompleta', 'simples', { animal: 'anfibio' }),
    an('c-salamandra', 'uma salamandra-de-pintas-amarelas de um bosque húmido', 'dupla incompleta', 'dupla completa', { animal: 'anfibio' }),
    an('c-sapo', 'um sapo-comum de um jardim', 'dupla incompleta', 'simples', { animal: 'anfibio' }),
    an('c-tritao', 'um tritão-de-ventre-laranja de um charco', 'dupla incompleta', 'dupla completa', { animal: 'anfibio' }),
    an('c-cegonha', 'uma cegonha-branca de um ninho no alto de um poste', 'dupla completa', 'dupla incompleta', { animal: 'ave' }),
    an('c-aguia', 'uma águia-de-asa-redonda', 'dupla completa', 'dupla incompleta', { animal: 'ave' }),
    an('c-pinguim', 'um pinguim, que passa muito tempo na água', 'dupla completa', 'dupla incompleta', { animal: 'ave' }),
    an('c-morcego', 'um morcego, que voa de noite', 'dupla completa', 'dupla incompleta', { animal: 'mamifero' }),
    an('c-golfinho', 'um golfinho-comum, que vive no mar', 'dupla completa', 'dupla incompleta', { animal: 'mamifero' }),
    an('c-coelho', 'um coelho-bravo', 'dupla completa', 'dupla incompleta', { animal: 'mamifero' }),
  ];
  const NOME_SISTEMA = { aberto: 'o sistema de transporte é aberto', fechado: 'o sistema de transporte é fechado' };
  const NOME_CIRC = { simples: 'a circulação é simples', 'dupla incompleta': 'a circulação é dupla incompleta', 'dupla completa': 'a circulação é dupla completa' };
  const EXPLICA_SISTEMA = {
    aberto: 'No sistema aberto, como o do inseto, a hemolinfa sai dos vasos para as lacunas e banha diretamente as células.',
    fechado: 'No sistema fechado, como o da minhoca e o dos vertebrados, o sangue circula sempre dentro de vasos.',
  };
  const EXPLICA_CIRC = {
    simples: 'O peixe tem um coração com uma aurícula e um ventrículo, só com sangue venoso: o sangue passa uma só vez pelo coração em cada volta, é circulação simples.',
    'dupla incompleta': 'O anfíbio tem duas aurículas e um ventrículo, onde o sangue venoso e o arterial se misturam um pouco: o sangue passa duas vezes pelo coração em cada volta, é circulação dupla incompleta.',
    'dupla completa': 'A ave e o mamífero têm duas aurículas e dois ventrículos, sem mistura de sangue: o sangue passa duas vezes pelo coração em cada volta, é circulação dupla completa.',
  };
  registarGrelha({
    subtema: 'transporte-animais', tipo: 'circulacao', nome: 'Sistema de transporte e circulação de um animal (aberto ou fechado; simples, dupla incompleta ou completa)', contextos: ['sistema', 'circulacao'],
    situacoes: (ctx) => (ctx === 'sistema' ? SISTEMAS : CIRCULACOES),
    criterio: (ctx) => (ctx === 'sistema'
      ? { passo: 'Lembrar o sistema aberto e o fechado', porque: 'No **sistema aberto**, como o do **inseto**, o coração dorsal (um tubo) bombeia a **hemolinfa** para fora dos vasos, para espaços entre os órgãos chamados **lacunas**, onde ela banha diretamente as células; depois volta ao coração. No **sistema fechado**, como o da **minhoca**, o sangue circula sempre dentro de vasos (um vaso dorsal e um vaso ventral, ligados por vasos laterais contráteis, por vezes chamados «corações»), e as trocas fazem-se através da parede dos vasos mais finos.' }
      : { passo: 'Lembrar a circulação nos vertebrados', porque: 'Na **circulação simples**, o sangue passa **uma só vez** pelo coração em cada volta. Na **circulação dupla**, passa **duas vezes**: percorre a **circulação pulmonar** (coração → pulmões → coração, onde se oxigena) e a **circulação sistémica** (coração → corpo → coração). É **incompleta** quando o sangue venoso (pobre em O₂) e o arterial (rico em O₂) se misturam no coração, e **completa** quando não se misturam. O peixe, que vive na água, tem circulação simples; o anfíbio, que também respira pela pele, tem circulação dupla incompleta; a ave e o mamífero, endotérmicos (mantêm a temperatura do corpo) e muito ativos, precisam de muito O₂ e têm circulação dupla completa, sem mistura de sangue.' }),
    explica: (ctx, s) => (ctx === 'sistema' ? EXPLICA_SISTEMA[s.certo] : EXPLICA_CIRC[s.certo]),
    enunciado2: (ctx, s1, s2) => 'Considera dois animais. O primeiro é ' + s1.texto + '; o segundo é ' + s2.texto + '. ' + (ctx === 'sistema' ? 'Que sistema de transporte tem cada um?' : 'Que circulação tem cada um?'),
    enunciado1: (ctx, s) => 'Considera este animal: ' + s.texto + '. ',
    clausula: (ctx, v) => (ctx === 'sistema' ? NOME_SISTEMA[v] : NOME_CIRC[v]),
    codigos: {
      'aberto>fechado': 'inseto_com_sistema_fechado', 'fechado>aberto': 'sistema_fechado_como_aberto',
      'simples>dupla incompleta': 'peixe_com_circulacao_dupla', 'dupla incompleta>simples': 'dupla_incompleta_como_circulacao_simples',
      'dupla incompleta>dupla completa': 'anfibio_com_circulacao_dupla_completa', 'dupla completa>dupla incompleta': 'dupla_completa_como_dupla_incompleta',
    },
    duplo: (ctx) => (ctx === 'sistema' ? 'errou_os_dois_sistemas_de_transporte' : 'errou_as_duas_circulacoes'),
    figura: (ctx, ss) => (ctx === 'circulacao' && ss.length === 1 && ['peixe', 'anfibio', 'ave', 'mamifero'].includes(ss[0].animal) ? { id: 'bg-circulacao', opcoes: { animal: ss[0].animal, modo: 'so-ver' } } : undefined),
    verificar: (ctx, s) => {
      const t = Bio().tipoCirculacao(s.animal);
      return ctx === 'sistema' ? t.sistema : t.circulacao;
    },
    passoVer: (ctx) => (ctx === 'sistema' ? 'Ler o sistema de transporte do animal' : 'Ler o tipo de circulação do animal'),
    calc: (ctx, s) => txt(rot(s.animal)) + ' \\Rightarrow ' + txt(ctx === 'sistema' ? 'sistema ' + Bio().tipoCirculacao(s.animal).sistema : 'circulação ' + Bio().tipoCirculacao(s.animal).circulacao),
  });

  // ---------------------------------------------------------------- passagens do sangue pelo coração em n voltas (numérico)
  // Uma volta é o percurso completo até o sangue regressar ao ponto de partida. Peixe: 1 passagem por volta; anfíbio, ave e mamífero:
  // 2 (Manual.biologia.passagensCoracao). Cavidades (aurículas + ventrículos) de dadosBiologia.circulacao.
  const GRUPOS = { simples: ['peixe'], dupla: ['anfibio', 'ave', 'mamifero'] };
  const CODIGO_UMA_PASSAGEM = { anfibio: 'dupla_incompleta_como_circulacao_simples', ave: 'dupla_completa_como_circulacao_simples', mamifero: 'dupla_completa_como_circulacao_simples' };
  const NOME_GRUPO = { peixe: 'um peixe', anfibio: 'um anfíbio', ave: 'uma ave', mamifero: 'um mamífero' };
  registar({
    subtema: 'transporte-animais', tipo: 'percurso', nome: 'Passagens do sangue pelo coração em n voltas completas', formatos: ['numerica'], contextos: ['simples', 'dupla'],
    codigos: ['peixe_com_circulacao_dupla', 'dupla_incompleta_como_circulacao_simples', 'dupla_completa_como_circulacao_simples', 'contou_as_cavidades_em_vez_das_passagens', 'somou_as_voltas_em_vez_de_multiplicar'],
    gerar(semente, { formato, contexto, rng }) {
      return tentar(() => {
        const a = escolher(rng, GRUPOS[contexto]);
        const n = inteiro(rng, 2, 6);
        const por = Bio().passagensCoracao(a);
        const resposta = por * n;
        const c = DB().circulacao[a];
        const cav = c.auriculas + c.ventriculos;
        const erros = [];
        if (por === 1) erros.push({ codigo: 'peixe_com_circulacao_dupla', valor: 2 * n, explicacao: 'Respondeste ' + 2 * n + ': contaste duas passagens por volta, como na circulação dupla. No peixe a circulação é simples, e o sangue passa uma só vez pelo coração em cada volta: ' + n + ' × 1 = ' + resposta + '.' });
        else erros.push({ codigo: CODIGO_UMA_PASSAGEM[a], valor: n, explicacao: 'Respondeste ' + n + ': contaste uma só passagem por volta, como na circulação simples. ' + (a === 'anfibio' ? 'Na circulação dupla incompleta do anfíbio' : 'Na circulação dupla completa d' + (a === 'ave' ? 'a ave' : 'o mamífero')) + ', o sangue passa duas vezes pelo coração em cada volta: ' + n + ' × 2 = ' + resposta + '.' });
        erros.push({ codigo: 'contou_as_cavidades_em_vez_das_passagens', valor: cav * n, explicacao: 'Respondeste ' + cav * n + ': contaste as ' + cav + ' cavidades do coração (aurículas e ventrículos) em cada volta, em vez das passagens do sangue. Em cada volta o sangue passa ' + por + (por === 1 ? ' vez' : ' vezes') + ' pelo coração: ' + n + ' × ' + por + ' = ' + resposta + '.' });
        erros.push({ codigo: 'somou_as_voltas_em_vez_de_multiplicar', valor: n + por, explicacao: 'Respondeste ' + (n + por) + ': somaste as ' + n + ' voltas ' + (por === 1 ? 'à única passagem' : 'às ' + por + ' passagens') + ' de uma volta, em vez de multiplicares. Em cada volta o sangue passa ' + por + (por === 1 ? ' vez' : ' vezes') + ' pelo coração: ' + n + ' × ' + por + ' = ' + resposta + '.' });
        const ex2 = {
          enunciado: 'Considera ' + NOME_GRUPO[a] + '. Numa volta completa, o sangue percorre todo o seu trajeto e regressa ao ponto de partida. Quantas vezes passa pelo coração um eritrócito que dá ' + n + ' voltas completas?',
          resolucao: [
            { passo: 'Ver as passagens por volta', porque: 'Na circulação ' + c.circulacao + ', o sangue passa ' + (por === 1 ? 'uma só vez' : 'duas vezes') + ' pelo coração em cada volta (' + c.auriculas + (c.auriculas === 1 ? ' aurícula' : ' aurículas') + ' e ' + c.ventriculos + (c.ventriculos === 1 ? ' ventrículo' : ' ventrículos') + ').' },
            { passo: 'Multiplicar pelo número de voltas', porque: 'Com ' + n + ' voltas, multiplica-se o número de passagens por volta por ' + n + '.', calculo: n + ' \\times ' + por + ' = ' + resposta },
          ],
          dados: { contexto, animal: a, n },
        };
        return A.fechar(rng, formato, ex2, {
          resposta, tolerancia: 0, unidade: 'passagens', erros,
          verificacao: { passo: 'Multiplicar as passagens do sangue pelo coração em cada volta pelo número de voltas', calculo: txt(rot(a) + ': ') + Bio().passagensCoracao(a) + ' \\times ' + n + ' = ' + Bio().passagensCoracao(a) * n, valor: Bio().passagensCoracao(a) * n },
        });
      });
    },
    verificarIndependente(p) {
      const { animal, n } = p.dados;
      const circ = Bio().tipoCirculacao(animal).circulacao;
      return A.confere(p, (circ === 'simples' ? 1 : 2) * n);
    },
    limites(p) {
      const { contexto, animal, n } = p.dados;
      return Number.isInteger(n) && n >= 2 && n <= 6 && GRUPOS[contexto].includes(animal) && p.tolerancia === 0;
    },
  });

  // ---------------------------------------------------------------- leitura de uma análise ao sangue
  // O sexo vem do contexto (cada item diz o sexo). Cada análise tem no máximo um valor fora do normal (ou nenhum). As opções
  // são conclusões com «porque» (todas); cada opção errada é um erro típico: comparar só com o máximo ou só com o mínimo, usar o
  // intervalo do outro sexo ou de outro componente, ou dar por normal sem comparar com os limites.
  const SANGUE_CASOS = ['er-baixo', 'er-alto', 'leu-baixo', 'leu-alto', 'plaq-baixo', 'plaq-alto', 'normal', 'lacuna'];
  const comp = { er: 'os eritrócitos', leu: 'os leucócitos', plaq: 'as plaquetas' };
  const arredQ = (v, p) => Math.round(v / p) * p;
  function sortearSangue(rng, sexo, forcado) {
    const S = DB().sangue;
    const [eLo, eHi] = S.eritrocitos[sexo];
    const [oLo, oHi] = S.eritrocitos[sexo === 'mulher' ? 'homem' : 'mulher'];
    const [lLo, lHi] = S.leucocitos;
    const [pLo, pHi] = S.plaquetas;
    const d1 = (a, b) => Math.round((a + (b - a) * rng()) * 10) / 10;
    const caso = forcado || escolher(rng, SANGUE_CASOS);
    const v = { er: d1(eLo + 0.1, eHi - 0.1), leu: arredQ(lLo + 800 + (lHi - lLo - 1600) * rng(), 100), plaq: arredQ(pLo + 20000 + (pHi - pLo - 40000) * rng(), 5000) };
    if (caso === 'er-baixo') v.er = d1(eLo - 0.8, eLo - 0.2);
    if (caso === 'er-alto') v.er = d1(eHi + 0.2, eHi + 0.8);
    if (caso === 'leu-baixo') v.leu = arredQ(lLo - 1500 + 1000 * rng(), 100);
    if (caso === 'leu-alto') v.leu = arredQ(lHi + 800 + 4000 * rng(), 100);
    if (caso === 'plaq-baixo') v.plaq = arredQ(pLo - 70000 + 40000 * rng(), 5000);
    if (caso === 'plaq-alto') v.plaq = arredQ(pHi + 30000 + 100000 * rng(), 5000);
    if (caso === 'lacuna') {
      // normal para este sexo, fora do intervalo do outro
      const faixas = [];
      if (eLo < oLo) faixas.push([eLo, Math.min(eHi, oLo - 0.1)]);
      if (eHi > oHi) faixas.push([Math.max(eLo, oHi + 0.1), eHi]);
      const f = escolher(rng, faixas);
      v.er = d1(f[0], f[1]);
    }
    v.er = Math.round(v.er * 10) / 10;
    return v;
  }
  const veredito = (g, valor, sexo) => Bio().foraDoNormal(g, valor, sexo);
  const intervaloTxt = (g, sexo) => {
    const S = DB().sangue;
    return g === 'er' ? um(S.eritrocitos[sexo][0]) + '–' + um(S.eritrocitos[sexo][1]) : milhares(S[g === 'leu' ? 'leucocitos' : 'plaquetas'][0]) + '–' + milhares(S[g === 'leu' ? 'leucocitos' : 'plaquetas'][1]);
  };
  const valorTxt = (g, x) => (g === 'er' ? um(x) : milhares(x));
  const NOME_GRANDEZA = { er: 'eritrocitos', leu: 'leucocitos', plaq: 'plaquetas' };
  const veredAnti = { baixo: 'abaixo', alto: 'acima' };
  // conclusões (todas com «porque», com o mesmo molde e comprimentos parecidos)
  const frase = (g, ver, valor, lim) => 'Para o intervalo de referência, ' + comp[g] + ' estão ' + veredAnti[ver] + ' do normal, porque ' + valorTxt(g, valor) + (ver === 'baixo' ? ' é menor do que ' : ' é maior do que ') + valorTxt(g, lim) + '.';
  const NORMAL_CERTO = 'Para o intervalo de referência, os três valores estão normais, porque cada um fica entre o mínimo e o máximo.';
  const NORMAL_MAX = 'Para o intervalo de referência, os três valores estão normais, porque cada um fica abaixo do respetivo máximo.';
  const NORMAL_MIN = 'Para o intervalo de referência, os três valores estão normais, porque cada um fica acima do respetivo mínimo.';
  function itemSangue(rng, sexo) {
    const S = DB().sangue;
    const v = sortearSangue(rng, sexo);
    const lim = { er: S.eritrocitos[sexo], leu: S.leucocitos, plaq: S.plaquetas };
    const ver = { er: veredito('eritrocitos', v.er, sexo), leu: veredito('leucocitos', v.leu), plaq: veredito('plaquetas', v.plaq) };
    const fora = ['er', 'leu', 'plaq'].filter((g) => ver[g] !== 'normal');
    if (fora.length > 1) return null;
    const outro = sexo === 'mulher' ? 'homem' : 'mulher';
    const verOutro = veredito('eritrocitos', v.er, outro);
    // opção certa
    let certa, codigoCerto;
    if (!fora.length) { certa = NORMAL_CERTO; codigoCerto = null; }
    else certa = frase(fora[0], ver[fora[0]], v[fora[0]], ver[fora[0]] === 'baixo' ? lim[fora[0]][0] : lim[fora[0]][1]);
    const pool = [];
    const add = (codigo, texto, explicacao) => { if (texto !== certa) pool.push({ codigo, texto, explicacao }); };
    const S2 = (g) => 'Os valores de referência dos ' + (g === 'er' ? 'eritrócitos d' + (sexo === 'mulher' ? 'as mulheres' : 'os homens') : g === 'leu' ? 'leucócitos' : 'plaquetas');
    // dar tudo por normal, de três maneiras (uma só aparece: a de que o caso precisa)
    const normais = [];
    const temBaixo = fora.length && ver[fora[0]] === 'baixo', temAlto = fora.length && ver[fora[0]] === 'alto';
    if (fora.length) normais.push({ codigo: 'valores_normais_sem_comparar_com_os_limites', texto: NORMAL_CERTO, explicacao: 'Deste por normais os três valores sem comparar cada um com o seu intervalo: ' + valorTxt(fora[0], v[fora[0]]) + ' ' + (temBaixo ? 'é menor do que o mínimo, ' : 'é maior do que o máximo, ') + valorTxt(fora[0], temBaixo ? lim[fora[0]][0] : lim[fora[0]][1]) + ', e por isso ' + comp[fora[0]] + ' estão ' + veredAnti[ver[fora[0]]] + ' do normal.' });
    if (temBaixo) normais.push({ codigo: 'todos_normais_por_olhar_so_o_maximo', texto: NORMAL_MAX, explicacao: 'Só olhaste ao máximo de cada intervalo; um valor também está fora do normal se ficar abaixo do mínimo, como ' + comp[fora[0]] + ' (' + valorTxt(fora[0], v[fora[0]]) + ' é menor do que ' + valorTxt(fora[0], lim[fora[0]][0]) + ').' });
    if (temAlto) normais.push({ codigo: 'todos_normais_por_olhar_so_o_minimo', texto: NORMAL_MIN, explicacao: 'Só olhaste ao mínimo de cada intervalo; um valor também está fora do normal se passar o máximo, como ' + comp[fora[0]] + ' (' + valorTxt(fora[0], v[fora[0]]) + ' é maior do que ' + valorTxt(fora[0], lim[fora[0]][1]) + ').' });
    // erro do outro sexo (só quando muda o veredito dos eritrócitos)
    const outroNormal = [];
    if (verOutro !== ver.er) {
      if (verOutro === 'normal') outroNormal.push({ codigo: 'eritrocitos_com_o_intervalo_do_outro_sexo', texto: NORMAL_CERTO, explicacao: 'Usaste o intervalo dos eritrócitos d' + (outro === 'mulher' ? 'as mulheres' : 'os homens') + ', ' + intervaloTxt('er', outro) + ', e não o d' + (sexo === 'mulher' ? 'as mulheres' : 'os homens') + ', ' + intervaloTxt('er', sexo) + ': ' + um(v.er) + ' está fora do normal para o sexo da análise.' });
      else add('eritrocitos_com_o_intervalo_do_outro_sexo', frase('er', verOutro, v.er, verOutro === 'baixo' ? DB().sangue.eritrocitos[outro][0] : DB().sangue.eritrocitos[outro][1]), 'Usaste o intervalo dos eritrócitos d' + (outro === 'mulher' ? 'as mulheres' : 'os homens') + ', ' + intervaloTxt('er', outro) + ', e não o d' + (sexo === 'mulher' ? 'as mulheres' : 'os homens') + ', ' + intervaloTxt('er', sexo) + ': para o sexo da análise ' + (ver.er === 'normal' ? 'o valor é normal' : 'a conclusão é outra') + '.');
    }
    // comparar só com um limite
    if (ver.er === 'normal') {
      add('eritrocitos_abaixo_do_normal_pelo_maximo', frase('er', 'baixo', v.er, lim.er[1]), 'Comparaste ' + um(v.er) + ' com o máximo do intervalo, ' + um(lim.er[1]) + '. Um valor só está abaixo do normal se ficar abaixo do mínimo, ' + um(lim.er[0]) + '.');
      add('eritrocitos_acima_do_normal_pelo_minimo', frase('er', 'alto', v.er, lim.er[0]), 'Comparaste ' + um(v.er) + ' com o mínimo do intervalo, ' + um(lim.er[0]) + '. Um valor só está acima do normal se passar o máximo, ' + um(lim.er[1]) + '.');
    }
    if (ver.leu === 'normal') {
      add('leucocitos_abaixo_do_normal_pelo_maximo', frase('leu', 'baixo', v.leu, lim.leu[1]), 'Comparaste ' + milhares(v.leu) + ' com o máximo do intervalo, ' + milhares(lim.leu[1]) + '. Um valor só está abaixo do normal se ficar abaixo do mínimo, ' + milhares(lim.leu[0]) + '.');
      add('leucocitos_acima_do_normal_pelo_minimo', frase('leu', 'alto', v.leu, lim.leu[0]), 'Comparaste ' + milhares(v.leu) + ' com o mínimo do intervalo, ' + milhares(lim.leu[0]) + '. Um valor só está acima do normal se passar o máximo, ' + milhares(lim.leu[1]) + '.');
    }
    if (ver.plaq === 'normal') add('plaquetas_abaixo_do_normal_pelo_maximo', frase('plaq', 'baixo', v.plaq, lim.plaq[1]), 'Comparaste ' + milhares(v.plaq) + ' com o máximo do intervalo, ' + milhares(lim.plaq[1]) + '. Um valor só está abaixo do normal se ficar abaixo do mínimo, ' + milhares(lim.plaq[0]) + '.');
    if (ver.plaq !== 'alto') add('plaquetas_com_o_intervalo_dos_leucocitos', frase('plaq', 'alto', v.plaq, lim.leu[1]), 'Usaste o intervalo dos leucócitos, ' + intervaloTxt('leu', sexo) + ', para as plaquetas: cada componente tem o seu intervalo, ' + intervaloTxt('plaq', sexo) + ' para as plaquetas.');
    // uma opção «tudo normal» errada (se não for a certa) e duas do resto
    const todas = [...normais, ...outroNormal];
    let erros = [];
    if (fora.length) {
      if (!todas.length) return null;
      erros.push(escolher(rng, todas));
    }
    const resto = Manual.aleatorio.baralhar(rng, pool.filter((e) => !todas.some((t) => t.texto === e.texto)));
    for (const e of resto) {
      if (erros.length >= 3) break;
      if (!erros.some((x) => x.texto === e.texto)) erros.push(e);
    }
    if (!fora.length) {
      // opção certa «tudo normal»: três erros do resto, mas se houver erro do outro sexo que dê por normal, não se usa
      erros = [];
      for (const e of resto) { if (erros.length >= 3) break; erros.push(e); }
    }
    if (erros.length < 3) return null;
    return { v, ver, fora, certa, erros: erros.slice(0, 3), sexo, lim, caso: !fora.length ? 'normal' : fora[0] + '-' + ver[fora[0]] };
  }

  // V/F: uma afirmação curta (sem números), sorteada entre as sete possíveis (três componentes × baixo ou alto, ou «tudo normal») e verdadeira ou
  // falsa com a mesma probabilidade para cada uma: o texto sozinho não diz se é verdadeira. A falsa é sempre um erro típico: comparar só com o máximo ou só
  // com o mínimo, usar o intervalo do outro sexo ou o dos leucócitos, ou dar tudo por normal por olhar um só limite.
  const CONCL_CURTA = (g, dir) => 'Para o intervalo de referência, ' + comp[g] + ' estão ' + veredAnti[dir] + ' do normal.';
  const CONCL_NORMAL = 'Para o intervalo de referência, os três valores estão normais.';
  const AFIRMACOES = [['er', 'baixo'], ['er', 'alto'], ['leu', 'baixo'], ['leu', 'alto'], ['plaq', 'baixo'], ['plaq', 'alto'], null];
  function conclusaoCurta(sexo, v) {
    const vs = { er: Bio().foraDoNormal('eritrocitos', v.er, sexo), leu: Bio().foraDoNormal('leucocitos', v.leu), plaq: Bio().foraDoNormal('plaquetas', v.plaq) };
    const g = ['er', 'leu', 'plaq'].find((x) => vs[x] !== 'normal');
    return g ? CONCL_CURTA(g, vs[g]) : CONCL_NORMAL;
  }
  // Códigos do V/F (tabelas, para o painel ler só códigos inteiros): um só limite comparado e o intervalo trocado
  const CODIGO_LIMITE_UNICO = {
    er: ['eritrocitos_abaixo_do_normal_pelo_maximo', 'eritrocitos_acima_do_normal_pelo_minimo'],
    leu: ['leucocitos_abaixo_do_normal_pelo_maximo', 'leucocitos_acima_do_normal_pelo_minimo'],
    plaq: ['plaquetas_abaixo_do_normal_pelo_maximo', null], // acima das plaquetas: ver o intervalo dos leucócitos
  };
  // olhar só ao máximo dá por normal (sem ver que está abaixo); olhar só ao mínimo dá por normal (sem ver que está acima)
  const CODIGO_SO_UM_LIMITE = { baixo: 'todos_normais_por_olhar_so_o_maximo', alto: 'todos_normais_por_olhar_so_o_minimo' };
  const CODIGO_OUTRO_SEXO = 'eritrocitos_com_o_intervalo_do_outro_sexo';
  const CODIGO_INTERVALO_LEUCOCITOS = 'plaquetas_com_o_intervalo_dos_leucocitos';
  function vfSangue(rng, sexo) {
    const S = DB().sangue;
    const outro = sexo === 'mulher' ? 'homem' : 'mulher';
    const t = escolher(rng, AFIRMACOES);
    const verdadeira = rng() < 0.5;
    const comuns = SANGUE_CASOS.filter((c) => c === 'normal' || c === 'lacuna');
    const foras = SANGUE_CASOS.filter((c) => c !== 'normal' && c !== 'lacuna');
    let caso;
    if (t === null) caso = verdadeira ? escolher(rng, comuns) : escolher(rng, foras);
    else caso = verdadeira ? t[0] + '-' + t[1] : escolher(rng, SANGUE_CASOS.filter((c) => !c.startsWith(t[0] + '-')));
    const v = sortearSangue(rng, sexo, caso);
    const lim = { er: S.eritrocitos[sexo], leu: S.leucocitos, plaq: S.plaquetas };
    const ver = { er: veredito('eritrocitos', v.er, sexo), leu: veredito('leucocitos', v.leu), plaq: veredito('plaquetas', v.plaq) };
    const texto = t === null ? CONCL_NORMAL : CONCL_CURTA(t[0], t[1]);
    const real = conclusaoCurta(sexo, v);
    const certa = texto === real;
    const g2 = ['er', 'leu', 'plaq'].find((x) => ver[x] !== 'normal');
    let erro;
    const baixo = (x) => (x === 'baixo' ? 0 : 1);
    if (certa) {
      // Respondeste «falso» a uma afirmação verdadeira: o erro que leva a dizer «falso» (não o que leva a dizer «verdadeiro»)
      if (t === null) {
        const gg = escolher(rng, ['er', 'leu', 'plaq']);
        erro = { codigo: CODIGO_LIMITE_UNICO[gg][0], explicacao: respondeuFalso('Comparaste ' + valorTxt(gg, v[gg]) + ' com o máximo do intervalo, ' + valorTxt(gg, lim[gg][1]) + ', e concluíste que estava abaixo do normal. Um valor só está abaixo do normal se ficar abaixo do mínimo, ' + valorTxt(gg, lim[gg][0]) + ': ' + comp[gg] + ' estão normais, tal como os outros dois valores.') };
      } else {
        erro = { codigo: CODIGO_SO_UM_LIMITE[t[1]], explicacao: respondeuFalso('Olhaste só ' + (t[1] === 'baixo' ? 'ao máximo' : 'ao mínimo') + ' do intervalo e deste o valor por normal; ' + comp[t[0]] + ' estão ' + veredAnti[t[1]] + ' do normal (' + valorTxt(t[0], v[t[0]]) + (t[1] === 'baixo' ? ' é menor do que o mínimo, ' : ' é maior do que o máximo, ') + valorTxt(t[0], t[1] === 'baixo' ? lim[t[0]][0] : lim[t[0]][1]) + ').') };
      }
    } else if (t === null) {
      erro = { codigo: CODIGO_SO_UM_LIMITE[ver[g2]], explicacao: 'Olhaste só ' + (ver[g2] === 'baixo' ? 'ao máximo' : 'ao mínimo') + ' de cada intervalo; ' + comp[g2] + ' estão ' + veredAnti[ver[g2]] + ' do normal (' + valorTxt(g2, v[g2]) + (ver[g2] === 'baixo' ? ' é menor do que o mínimo, ' : ' é maior do que o máximo, ') + valorTxt(g2, ver[g2] === 'baixo' ? lim[g2][0] : lim[g2][1]) + ').' };
    } else {
      const [g, dir] = t;
      const outroVer = g === 'er' ? veredito('eritrocitos', v.er, outro) : 'normal';
      if (g === 'er' && outroVer === dir) erro = { codigo: CODIGO_OUTRO_SEXO, explicacao: 'Usaste o intervalo dos eritrócitos d' + (outro === 'mulher' ? 'as mulheres' : 'os homens') + ', ' + intervaloTxt('er', outro) + ', e não o d' + (sexo === 'mulher' ? 'as mulheres' : 'os homens') + ', ' + intervaloTxt('er', sexo) + ': ' + um(v.er) + ' está dentro do intervalo deste sexo.' };
      else if (g === 'plaq' && dir === 'alto') erro = { codigo: CODIGO_INTERVALO_LEUCOCITOS, explicacao: 'Usaste o intervalo dos leucócitos, ' + intervaloTxt('leu', sexo) + ', para as plaquetas: cada componente tem o seu intervalo, ' + intervaloTxt('plaq', sexo) + ' para as plaquetas.' };
      else {
        const dentro = (dir === 'baixo' ? ' com o máximo do intervalo, ' : ' com o mínimo do intervalo, ');
        const cod = CODIGO_LIMITE_UNICO[g][baixo(dir)];
        erro = { codigo: cod, explicacao: 'Comparaste ' + valorTxt(g, v[g]) + dentro + valorTxt(g, dir === 'baixo' ? lim[g][1] : lim[g][0]) + '. Um valor só está ' + veredAnti[dir] + ' do normal se ficar ' + (dir === 'baixo' ? 'abaixo do mínimo, ' : 'acima do máximo, ') + valorTxt(g, dir === 'baixo' ? lim[g][0] : lim[g][1]) + '.' };
      }
    }
    const it = { v, sexo, fora: g2 ? [g2] : [], ver, certa: real, lim };
    return {
      enunciado: enunciadoSangue(it) + ' Esta conclusão é válida? «' + texto + '»',
      resolucao: resolucaoSangue(it),
      dados: { contexto: sexo, sexo, er: v.er, leu: v.leu, plaq: v.plaq, afirma: texto },
      correta: certa,
      errosTipicos: [erro],
      verificacao: { passo: 'Comparar cada valor com o intervalo normal', calculo: txt('eritrócitos') + ' ' + txt(veredito('eritrocitos', v.er, sexo)) + ',\\ ' + txt('leucócitos') + ' ' + txt(veredito('leucocitos', v.leu)) + ',\\ ' + txt('plaquetas') + ' ' + txt(veredito('plaquetas', v.plaq)), valor: certa },
    };
  }
  function enunciadoSangue(it) {
    const S = DB().sangue;
    const sx = it.sexo === 'mulher' ? ['uma mulher', 'das mulheres'] : ['um homem', 'dos homens'];
    return 'Numa análise ao sangue de ' + sx[0] + ' adult' + (it.sexo === 'mulher' ? 'a' : 'o') + ', os eritrócitos deram ' + um(it.v.er) + ' milhões por mm³, os leucócitos ' + milhares(it.v.leu) + ' por mm³ e as plaquetas ' + milhares(it.v.plaq) + ' por mm³. Os valores de referência são: eritrócitos ' + sx[1] + ', ' + um(S.eritrocitos[it.sexo][0]) + '–' + um(S.eritrocitos[it.sexo][1]) + ' milhões por mm³; leucócitos, ' + milhares(S.leucocitos[0]) + '–' + milhares(S.leucocitos[1]) + ' por mm³; plaquetas, ' + milhares(S.plaquetas[0]) + '–' + milhares(S.plaquetas[1]) + ' por mm³.';
  }
  function resolucaoSangue(it) {
    const S = DB().sangue;
    const passos = [{ passo: 'Comparar cada valor com o seu intervalo', porque: 'Ao ler uma análise, compara sempre com o valor do mesmo sexo: o intervalo dos eritrócitos das mulheres não é o dos homens. Cada valor compara-se com o intervalo do seu componente (' + (it.sexo === 'mulher' ? 'neste caso, o dos eritrócitos das mulheres' : 'neste caso, o dos eritrócitos dos homens') + '): fora do normal é abaixo do mínimo ou acima do máximo.',
      calculo: txt('eritrócitos') + ' ' + A.tex(it.v.er) + ' \\in [' + A.tex(S.eritrocitos[it.sexo][0]) + ';\\ ' + A.tex(S.eritrocitos[it.sexo][1]) + '],\\ ' + txt('leucócitos') + ' ' + A.tex(it.v.leu) + ',\\ ' + txt('plaquetas') + ' ' + A.tex(it.v.plaq) }];
    if (it.fora.length) {
      const g = it.fora[0];
      passos.push({ passo: 'Dizer qual está fora do normal', porque: it.certa.replace(/^Para o intervalo de referência, /, '').replace(/^./, (c) => c.toUpperCase()) });
    } else passos.push({ passo: 'Concluir', porque: 'Os três valores estão dentro dos respetivos intervalos, por isso não há nenhum fora do normal.' });
    return passos;
  }
  registar({
    subtema: 'transporte-animais', tipo: 'sangue', nome: 'Leitura de uma análise ao sangue (valor fora do normal e consequência)', formatos: ['escolha', 'vf'], contextos: ['mulher', 'homem'],
    codigos: ['valores_normais_sem_comparar_com_os_limites', 'todos_normais_por_olhar_so_o_maximo', 'todos_normais_por_olhar_so_o_minimo', 'eritrocitos_com_o_intervalo_do_outro_sexo', 'eritrocitos_abaixo_do_normal_pelo_maximo', 'eritrocitos_acima_do_normal_pelo_minimo', 'leucocitos_abaixo_do_normal_pelo_maximo', 'leucocitos_acima_do_normal_pelo_minimo', 'plaquetas_abaixo_do_normal_pelo_maximo', 'plaquetas_com_o_intervalo_dos_leucocitos'],
    gerar(semente, { formato, contexto, rng }) {
      return tentar(() => {
        if (formato === 'vf') return vfSangue(rng, contexto);
        const it = itemSangue(rng, contexto);
        if (!it) return null;
        const base = {
          resolucao: resolucaoSangue(it),
          dados: { contexto, sexo: contexto, er: it.v.er, leu: it.v.leu, plaq: it.v.plaq },
          verificacao: { passo: 'Comparar cada valor com o intervalo normal', calculo: txt('eritrócitos') + ' ' + txt(veredito('eritrocitos', it.v.er, contexto)) + ',\\ ' + txt('leucócitos') + ' ' + txt(veredito('leucocitos', it.v.leu)) + ',\\ ' + txt('plaquetas') + ' ' + txt(veredito('plaquetas', it.v.plaq)), valor: null },
        };
        const ex2 = Object.assign(base, { enunciado: enunciadoSangue(it) + ' Que conclusão é válida?' });
        return A.fecharTexto(rng, ex2, it.certa, it.erros.map((e) => ({ codigo: e.codigo, texto: e.texto, explicacao: 'Escolheste «' + e.texto.replace(/\.$/, '') + '». ' + e.explicacao })), conclusaoDe(contexto, it.v));
      });
    },
    verificarIndependente(p) {
      const { sexo, er, leu, plaq } = p.dados;
      const c = conclusaoDe(sexo, { er, leu, plaq });
      if (p.formato === 'vf') return p.correta === (p.dados.afirma === conclusaoCurta(sexo, { er, leu, plaq }));
      return p.opcoes[p.correta] === c;
    },
    limites(p) {
      const S = DB().sangue;
      const { sexo, er, leu, plaq } = p.dados;
      const fora = [veredito('eritrocitos', er, sexo), veredito('leucocitos', leu), veredito('plaquetas', plaq)].filter((x) => x !== 'normal');
      return (sexo === 'mulher' || sexo === 'homem') && sexo === p.contexto && fora.length <= 1 && er > 2.5 && er < 7 && leu > 1000 && plaq > 30000 && /milhões por mm³/.test(p.enunciado) && p.enunciado.includes(sexo === 'mulher' ? 'uma mulher' : 'um homem');
    },
  });
  // conclusão certa de uma análise, calculada com Manual.biologia.foraDoNormal (método da verificação)
  function conclusaoDe(sexo, v) {
    const S = DB().sangue;
    const lim = { er: S.eritrocitos[sexo], leu: S.leucocitos, plaq: S.plaquetas };
    const vs = { er: Bio().foraDoNormal('eritrocitos', v.er, sexo), leu: Bio().foraDoNormal('leucocitos', v.leu), plaq: Bio().foraDoNormal('plaquetas', v.plaq) };
    const fora = ['er', 'leu', 'plaq'].filter((g) => vs[g] !== 'normal');
    if (fora.length === 0) return NORMAL_CERTO;
    const g = fora[0];
    return frase(g, vs[g], v[g], vs[g] === 'baixo' ? lim[g][0] : lim[g][1]);
  }

  // ---------------------------------------------------------------- vaso sanguíneo pela descrição
  // tipo: artéria, veia ou capilar (parede, sentido do sangue e função); sangue: o sangue dos vasos da circulação pulmonar
  // (Manual.biologia.tipoSangueVaso): a artéria pulmonar leva sangue venoso, as veias pulmonares sangue arterial.
  const vs = sit(FONTE_ANI);
  const VASOS = [
    vs('t-parede-elastica', 'um vaso de parede espessa e elástica, que aguenta a pressão alta e leva o sangue do coração aos órgãos', 'arteria', 'veia', { funcao: 'sai' }),
    vs('t-ramifica', 'um vaso que sai do coração e se ramifica em vasos cada vez mais finos', 'arteria', 'capilar', { funcao: 'sai' }),
    vs('t-ventriculo', 'um vaso de parede muito elástica que recebe o sangue lançado por um ventrículo', 'arteria', 'veia', { funcao: 'sai' }),
    vs('t-valvulas', 'um vaso de parede mais fina, com válvulas que impedem o refluxo do sangue', 'veia', 'arteria', { funcao: 'chega' }),
    vs('t-regressa', 'um vaso que traz o sangue dos órgãos de volta ao coração, a baixa pressão', 'veia', 'capilar', { funcao: 'chega' }),
    vs('t-auricula', 'um vaso que chega a uma aurícula do coração, com válvulas na parede interna', 'veia', 'arteria', { funcao: 'chega' }),
    vs('t-troca', 'uma rede de vasos finíssimos, de parede com uma só camada de células, onde se fazem as trocas de gases', 'capilar', 'veia', { funcao: 'troca' }),
    vs('t-entre', 'os vasos que ligam as artérias às veias, através dos tecidos', 'capilar', 'arteria', { funcao: 'troca' }),
    vs('t-um-a-um', 'tubos tão finos que os eritrócitos passam um a um, onde o sangue troca nutrientes e resíduos com as células', 'capilar', 'veia', { funcao: 'troca' }),
    vs('t-camada', 'tubos de parede com a espessura de uma célula, que rodeiam os alvéolos dos pulmões', 'capilar', 'arteria', { funcao: 'troca' }),
    vs('t-pulso', 'um vaso que leva o sangue do coração para um órgão, com parede capaz de se esticar a cada batimento', 'arteria', 'capilar', { funcao: 'sai' }),
    vs('t-baixa-pressao', 'um vaso de baixa pressão, de parede fina, que devolve o sangue ao coração', 'veia', 'capilar', { funcao: 'chega' }),
  ];
  const SANGUE_VASOS = [
    vs('p-art-pulmonar', 'a artéria pulmonar, que sai do ventrículo direito e leva o sangue para os pulmões', 'venoso', 'arterial', { vaso: 'arteria-pulmonar' }),
    vs('p-ventriculo-direito', 'o vaso que leva o sangue do ventrículo direito aos pulmões', 'venoso', 'arterial', { vaso: 'arteria-pulmonar' }),
    vs('p-mamifero', 'a artéria que sai do coração de um mamífero em direção aos pulmões', 'venoso', 'arterial', { vaso: 'arteria-pulmonar' }),
    vs('p-ave', 'a artéria pulmonar de uma ave', 'venoso', 'arterial', { vaso: 'arteria-pulmonar' }),
    vs('p-oxigenar', 'os vasos por onde o sangue que ainda não foi oxigenado sai do coração para os pulmões', 'venoso', 'arterial', { vaso: 'arteria-pulmonar' }),
    vs('p-aorta', 'a aorta, que sai do ventrículo esquerdo e leva o sangue aos órgãos', 'arterial', 'venoso', { vaso: 'aorta', codigo: 'aorta_com_sangue_venoso' }),
    vs('p-veias-pulmonares', 'as veias pulmonares, que levam o sangue dos pulmões à aurícula esquerda', 'arterial', 'venoso', { vaso: 'veias-pulmonares' }),
    vs('p-pulmoes-coracao', 'os vasos que trazem o sangue dos pulmões ao coração de um mamífero', 'arterial', 'venoso', { vaso: 'veias-pulmonares' }),
    vs('p-auricula-esquerda', 'os vasos que chegam à aurícula esquerda vindos dos pulmões', 'arterial', 'venoso', { vaso: 'veias-pulmonares' }),
    vs('p-oxigenado', 'os vasos por onde o sangue acabado de ser oxigenado nos pulmões regressa ao coração', 'arterial', 'venoso', { vaso: 'veias-pulmonares' }),
    vs('p-veias-cavas', 'as veias cavas, que trazem ao coração o sangue dos órgãos', 'venoso', 'arterial', { vaso: 'veias-cavas', codigo: 'veias_cavas_com_sangue_arterial' }),
    vs('p-aorta-ave', 'a aorta de uma ave, que sai do ventrículo esquerdo', 'arterial', 'venoso', { vaso: 'aorta', codigo: 'aorta_com_sangue_venoso' }),
  ];
  const NOME_VASO = { arteria: 'o tipo de vaso descrito é a artéria', veia: 'o tipo de vaso descrito é a veia', capilar: 'o tipo de vaso descrito é o capilar' };
  const NOME_SANGUE = { venoso: 'o sangue do caso descrito é venoso', arterial: 'o sangue do caso descrito é arterial' };
  const EXPLICA_VASO = {
    arteria: 'As artérias saem do coração, têm parede espessa e elástica, que aguenta a pressão alta, e levam o sangue do coração aos órgãos.',
    veia: 'As veias trazem o sangue dos órgãos de volta ao coração, a baixa pressão, e têm a parede mais fina, com válvulas que impedem o refluxo do sangue.',
    capilar: 'Os capilares são vasos finíssimos, de parede com uma só camada de células, entre as artérias e as veias: é neles que se fazem as trocas entre o sangue e as células.',
  };
  const EXPLICA_SANGUE = {
    venoso: 'Venoso quer dizer pobre em O₂: aqui o sangue é venoso. Arterial e venoso dizem o teor em O₂ e não o tipo de vaso.',
    arterial: 'Arterial quer dizer rico em O₂: aqui o sangue é arterial. Arterial e venoso dizem o teor em O₂ e não o tipo de vaso.',
  };
  const SANGUE_DO_VASO = (s) => Bio().tipoSangueVaso(s.vaso);
  registarGrelha({
    subtema: 'transporte-animais', tipo: 'vaso', nome: 'Vaso sanguíneo pela descrição (artéria, veia ou capilar; sangue venoso ou arterial)', contextos: ['tipo', 'sangue'],
    situacoes: (ctx) => (ctx === 'tipo' ? VASOS : SANGUE_VASOS),
    criterio: (ctx) => (ctx === 'tipo'
      ? { passo: 'Lembrar os três tipos de vasos', porque: '**Artérias**: do coração para os órgãos; parede espessa e elástica, que aguenta a pressão alta; levam o sangue do coração aos órgãos e ramificam-se em vasos cada vez mais finos. **Capilares**: das artérias para as veias, através dos tecidos; rede de vasos finíssimos, de parede com uma só camada de células; é aqui que se fazem as **trocas** entre o sangue e as células (gases, nutrientes e resíduos). **Veias**: dos órgãos para o coração; parede mais fina, com **válvulas** que impedem o refluxo do sangue; trazem o sangue de volta ao coração, a baixa pressão.' }
      : { passo: 'Lembrar o que quer dizer arterial e venoso', porque: '**Arterial** e **venoso** dizem se o sangue é rico ou pobre em O₂, não o tipo de vaso: as artérias saem do coração e as veias chegam a ele. Por isso a **artéria pulmonar** leva sangue venoso do ventrículo direito para os pulmões, e as veias pulmonares trazem sangue arterial dos pulmões à aurícula esquerda.' }),
    explica: (ctx, s) => (ctx === 'tipo' ? EXPLICA_VASO[s.certo] : EXPLICA_SANGUE[s.certo]),
    enunciado2: (ctx, s1, s2) => 'Considera dois casos sobre vasos sanguíneos. Primeiro caso: ' + s1.texto + '. Segundo caso: ' + s2.texto + '. ' + (ctx === 'tipo' ? 'Que tipo de vaso é descrito em cada caso?' : 'Que sangue circula nos vasos de cada caso?'),
    enunciado1: (ctx, s) => 'Considera este caso sobre vasos sanguíneos: ' + s.texto + '. ',
    clausula: (ctx, v) => (ctx === 'tipo' ? NOME_VASO[v] : NOME_SANGUE[v]),
    codigos: {
      'arteria>veia': 'arteria_como_veia', 'veia>arteria': 'veia_como_arteria',
      'veia>capilar': 'veia_como_capilar', 'capilar>veia': 'capilar_como_veia',
      'arteria>capilar': 'arteria_como_capilar', 'capilar>arteria': 'capilar_como_arteria',
      'venoso>arterial': 'arteria_pulmonar_com_sangue_arterial', 'arterial>venoso': 'veias_pulmonares_com_sangue_venoso',
    },
    duplo: (ctx) => (ctx === 'tipo' ? 'errou_os_dois_tipos_de_vaso' : 'errou_o_sangue_dos_dois_vasos'),
    verificar: (ctx, s) => (ctx === 'tipo' ? { sai: 'arteria', chega: 'veia', troca: 'capilar' }[s.funcao] : SANGUE_DO_VASO(s)),
    passoVer: (ctx) => (ctx === 'tipo' ? 'Ver se o sangue sai do coração, chega a ele ou troca com as células' : 'Ver que sangue leva o vaso'),
    calc: (ctx, s) => (ctx === 'tipo'
      ? txt({ sai: 'sai do coração', chega: 'chega ao coração', troca: 'trocas com as células' }[s.funcao]) + ' \\Rightarrow ' + txt(rot({ sai: 'arteria', chega: 'veia', troca: 'capilar' }[s.funcao]))
      : txt(rot(s.vaso)) + ' \\Rightarrow ' + txt('sangue ' + SANGUE_DO_VASO(s))),
  });

  // ---------------------------------------------------------------- passo vizinho no percurso do sangue (Manual.biologia.percursoSangue)
  // O percurso lê-se como um ciclo (depois do último passo volta o primeiro). Pergunta-se que passo vem logo a seguir a X, ou logo antes
  // de X (metade das vezes cada); X nunca é um passo que se repita no percurso do animal (o «ventrículo» do anfíbio), para o vizinho
  // ser único. Os distratores são passos reais do mesmo animal: o vizinho do outro lado, o que fica depois do certo (saltou um) e outro
  // qualquer. As opções dizem o mesmo nas duas direções, para o conjunto das opções não denunciar a resposta.
  const NOME_ANIMAL_SEG = { anfibio: 'um anfíbio', ave: 'uma ave', mamifero: 'um mamífero' };
  const DO_ANIMAL = { anfibio: 'do anfíbio', ave: 'da ave', mamifero: 'do mamífero' };
  const ANIMAIS_SEG = { escolha: ['mamifero', 'ave'], vf: ['mamifero', 'ave', 'anfibio'] };
  const rotaDe = (a) => Bio().percursoSangue(a);
  const unico = (r, x) => r.filter((y) => y === x).length === 1;
  const vizinhoDe = (r, x, d) => r[(r.indexOf(x) + d + r.length) % r.length];
  const CODIGO_SEG = {
    inverso: { 1: 'passo_anterior_como_seguinte', '-1': 'passo_seguinte_como_anterior' },
    salto: 'passo_do_percurso_saltado', longe: 'passo_longe_do_percurso', ignorado: 'vizinho_do_percurso_nao_reconhecido',
  };
  const codigoSeg = (classe, d) => (classe === 'inverso' ? CODIGO_SEG.inverso[d] : CODIGO_SEG[classe]);
  const CRITERIO_SEG = {
    dupla: { passo: 'Lembrar o percurso do sangue na circulação dupla', porque: 'Na **circulação dupla**, passa **duas vezes**: percorre a **circulação pulmonar** (coração → pulmões → coração, onde se oxigena) e a **circulação sistémica** (coração → corpo → coração). Por isso a **artéria pulmonar** leva sangue venoso do ventrículo direito para os pulmões, e as veias pulmonares trazem sangue arterial dos pulmões à aurícula esquerda.' },
    anfibio: { passo: 'Lembrar o percurso do sangue no anfíbio', porque: 'No **anfíbio** (por exemplo, a rã), o coração tem duas aurículas e um ventrículo: o sangue venoso, vindo do corpo, e o arterial, vindo dos pulmões, misturam-se um pouco no ventrículo, e o sangue que vem da pele, já oxigenado, chega à aurícula direita.' },
  };
  const ART_SEG = { anfibio: 'No anfíbio', ave: 'Na ave', mamifero: 'No mamífero' };
  const palavrasDe = (t) => t.split(' ').filter((w) => w.length > 3).map((w) => w.slice(0, 5));
  const partilha = (a, b) => palavrasDe(a).some((w) => palavrasDe(b).includes(w));
  const textoSeg = (y, animal) => ART_SEG[animal] + ', o passo pedido, neste percurso do sangue, é «' + y + '».';
  const PERGUNTA_SEG = (d, x) => (d === 1 ? 'logo a seguir a «' + x + '»' : 'logo antes de «' + x + '»');
  // Escolha: as 4 opções são 4 passos do ciclo sem dois seguidos (se dois fossem vizinhos, o que tem o antecessor entre as opções nunca seria
  // o certo, porque o antecessor é X) sorteados primeiro, sem olhar para X; depois o certo é um deles ao acaso e a direção é uma das que
  // lhe dão um X válido. Assim o mesmo conjunto de opções serve a todos os seus quatro passos como resposta certa e ao dois sentidos,
  // e decorar «este conjunto → esta opção» não ajuda, nem com muito treino.
  function sorteioSegEscolha(rng) {
    const animal = escolher(rng, ANIMAIS_SEG.escolha);
    const r = rotaDe(animal);
    const n = r.length;
    const vizinhas = (i, j) => { const k = Math.abs(i - j); return k === 1 || k === n - 1; };
    for (let t = 0; t < 400; t++) {
      const pos = [];
      for (let q = 0; q < 60 && pos.length < 4; q++) {
        const i = inteiro(rng, 0, n - 1);
        if (!pos.includes(i) && pos.every((j) => !vizinhas(i, j))) pos.push(i);
      }
      if (pos.length < 4) continue;
      const m = escolher(rng, pos);
      const ds = [1, -1].filter((d) => !partilha(r[m], r[(m - d + n) % n]));
      if (!ds.length) continue;
      const d = escolher(rng, ds);
      const x = r[(m - d + n) % n];
      const certo = r[m];
      const inverso = vizinhoDe(r, x, -d);
      const salto = vizinhoDe(r, x, 2 * d);
      const classe = (y) => (y === inverso ? 'inverso' : y === salto ? 'salto' : 'longe');
      return { animal, r, d, x, certo, candidatos: pos.filter((i) => i !== m).map((i) => ({ y: r[i], classe: classe(r[i]) })) };
    }
    return null;
  }
  function sorteioSeg(rng, formato) {
    if (formato === 'escolha') return sorteioSegEscolha(rng);
    const animal = escolher(rng, ANIMAIS_SEG[formato]);
    const r = rotaDe(animal);
    const d = rng() < 0.5 ? 1 : -1;
    const x = escolher(rng, r.filter((p) => unico(r, p)));
    const certo = vizinhoDe(r, x, d);
    const inverso = vizinhoDe(r, x, -d);
    const salto = vizinhoDe(r, x, 2 * d);
    const classe = (y) => (y === inverso ? 'inverso' : y === salto ? 'salto' : 'longe');
    let candidatos = [...new Set(r)].filter((y) => y !== x && y !== certo);
    // no anfíbio, só entram como distratores passos que também são vizinhos de algum X (senão seriam sempre falsos)
    if (animal === 'anfibio') candidatos = candidatos.filter((y) => r.some((p) => unico(r, p) && (vizinhoDe(r, p, 1) === y || vizinhoDe(r, p, -1) === y)));
    return { animal, r, d, x, certo, candidatos: candidatos.map((y) => ({ y, classe: classe(y) })) };
  }
  const EXPLICA_SEG = (S, y, c) => ({
    inverso: '«' + y + '» fica do outro lado de «' + S.x + '» no percurso: ' + (S.d === 1 ? 'vem antes, e não depois.' : 'vem depois, e não antes.'),
    salto: '«' + y + '» fica depois do vizinho pedido: saltaste «' + S.certo + '».',
    longe: '«' + y + '» não é vizinho de «' + S.x + '» no percurso ' + DO_ANIMAL[S.animal] + '.',
  })[c];
  const RESOLUCAO_SEG = (ctx, S) => [CRITERIO_SEG[ctx], { passo: 'Ler o passo vizinho', porque: 'No percurso ' + DO_ANIMAL[S.animal] + ', ' + PERGUNTA_SEG(S.d, S.x) + ' o sangue passa por «' + S.certo + '».', calculo: txt(S.x) + ' \\Rightarrow ' + txt(S.certo) }];
  registar({
    subtema: 'transporte-animais', tipo: 'ordem', nome: 'Passo que vem logo a seguir ou logo antes no percurso do sangue (ciclo)', formatos: ['escolha', 'vf'],
    codigos: ['passo_anterior_como_seguinte', 'passo_seguinte_como_anterior', 'passo_do_percurso_saltado', 'passo_longe_do_percurso', 'vizinho_do_percurso_nao_reconhecido'],
    gerar(semente, { formato, contexto, rng }) {
      return tentar(() => {
        const S = sorteioSeg(rng, formato);
        if (!S) return null;
        const base = {
          enunciado: 'No percurso do sangue ' + DO_ANIMAL[S.animal] + ', que se repete em ciclo (depois do último passo volta o primeiro), ',
          resolucao: RESOLUCAO_SEG(S.animal === 'anfibio' ? 'anfibio' : 'dupla', S),
          dados: { animal: S.animal, x: S.x, d: S.d },
          verificacao: { passo: 'Ler o percurso do sangue do animal, em ciclo', calculo: txt(S.x) + ' \\Rightarrow ' + txt(S.certo) },
        };
        if (formato === 'vf') {
          const verdadeira = rng() < 0.5;
          const dd = escolher(rng, S.candidatos);
          const afirma = verdadeira ? S.certo : dd.y;
          const erro = verdadeira
            ? { codigo: CODIGO_SEG.ignorado, explicacao: 'Respondeste falso, mas é verdade. ' + maiuscula(PERGUNTA_SEG(S.d, S.x)) + ' o sangue passa por «' + S.certo + '».' }
            : { codigo: codigoSeg(dd.classe, S.d), explicacao: EXPLICA_SEG(S, dd.y, dd.classe) + ' ' + maiuscula(PERGUNTA_SEG(S.d, S.x)) + ' o sangue passa por «' + S.certo + '».' };
          return Object.assign(base, {
            enunciado: base.enunciado + PERGUNTA_SEG(S.d, S.x) + ' vem «' + afirma + '». Esta afirmação é verdadeira?',
            correta: verdadeira,
            errosTipicos: [erro],
            dados: Object.assign(base.dados, { afirma }),
            verificacao: Object.assign(base.verificacao, { valor: verdadeira }),
          });
        }
        const dist = S.candidatos;
        if (dist.length !== 3) return null;
        const ex2 = Object.assign(base, { enunciado: base.enunciado + 'que passo vem ' + PERGUNTA_SEG(S.d, S.x) + '?' });
        return A.fecharTexto(rng, ex2, textoSeg(S.certo, S.animal), dist.map((e) => ({ codigo: codigoSeg(e.classe, S.d), texto: textoSeg(e.y, S.animal), explicacao: 'Escolheste «' + textoSeg(e.y, S.animal).replace(/\.$/, '') + '». ' + EXPLICA_SEG(S, e.y, e.classe) })), textoSeg(vizinhoDe(rotaDe(S.animal), S.x, S.d), S.animal));
      });
    },
    verificarIndependente(p) {
      const { animal, x, d } = p.dados;
      const r = rotaDe(animal);
      if (!unico(r, x) || (d !== 1 && d !== -1)) return false;
      const rr = r.concat(r, r);
      const vizinho = rr[r.length + r.lastIndexOf(x) + d];
      if (p.formato === 'vf') return p.correta === (p.dados.afirma === vizinho);
      return p.opcoes[p.correta] === textoSeg(vizinho, animal);
    },
    limites(p) {
      const { animal, x } = p.dados;
      const r = rotaDe(animal);
      return ANIMAIS_SEG[p.formato].includes(animal) && unico(r, x) && (p.formato === 'vf' || new Set(p.opcoes).size === p.opcoes.length);
    },
  });

  // ---------------------------------------------------------------- consequência de um valor fora do normal (componente do sangue)
  // A função de cada componente é a do quadro da página (eritrócitos: O₂; leucócitos: defesa; plaquetas: coagulação). Cada situação
  // descreve a consequência (sem nomear o componente) e pergunta que componente tem o valor fora do normal.
  const FUNCAO_COMP = { o2: 'eritrocitos', defesa: 'leucocitos', coag: 'plaquetas' };
  const CO = sit(FONTE_ANI);
  const CONSEQUENCIAS = [
    CO('cons-o2-1', 'uma pessoa que se cansa depressa ao subir escadas, porque os tecidos recebem pouco O₂', 'eritrocitos', 'leucocitos', { funcao: 'o2' }),
    CO('cons-o2-2', 'um atleta cujo sangue leva menos O₂ aos músculos, por ter pouca hemoglobina', 'eritrocitos', 'plaquetas', { funcao: 'o2' }),
    CO('cons-o2-3', 'uma pessoa pálida e sem fôlego, com o organismo mal abastecido de O₂', 'eritrocitos', 'plaquetas', { funcao: 'o2' }),
    CO('cons-o2-4', 'alguém que perde força nos músculos porque a hemoglobina transporta pouco O₂', 'eritrocitos', 'leucocitos', { funcao: 'o2' }),
    CO('cons-defesa-1', 'uma pessoa que adoece muitas vezes, porque se defende mal dos microrganismos', 'leucocitos', 'eritrocitos', { funcao: 'defesa' }),
    CO('cons-defesa-2', 'um doente com uma infeção que o organismo não consegue combater', 'leucocitos', 'plaquetas', { funcao: 'defesa' }),
    CO('cons-defesa-3', 'uma criança com febre, em que o corpo reage a uma infeção', 'leucocitos', 'eritrocitos', { funcao: 'defesa' }),
    CO('cons-defesa-4', 'alguém que combate mal as bactérias que o invadem', 'leucocitos', 'plaquetas', { funcao: 'defesa' }),
    CO('cons-coag-1', 'uma pessoa que, depois de um corte pequeno, demora muito a parar de sangrar', 'plaquetas', 'eritrocitos', { funcao: 'coag' }),
    CO('cons-coag-2', 'um doente com nódoas negras que surgem sem pancadas, porque o sangue coagula mal', 'plaquetas', 'leucocitos', { funcao: 'coag' }),
    CO('cons-coag-3', 'alguém cujo sangue forma um coágulo depressa de mais, dentro dos vasos', 'plaquetas', 'eritrocitos', { funcao: 'coag' }),
    CO('cons-coag-4', 'uma pessoa que sangra muito do nariz porque o sangue custa a coagular', 'plaquetas', 'leucocitos', { funcao: 'coag' }),
  ];
  const NOME_COMP = { eritrocitos: 'o componente fora do normal são os eritrócitos', leucocitos: 'o componente fora do normal são os leucócitos', plaquetas: 'o componente fora do normal são as plaquetas' };
  const EXPLICA_COMP = {
    eritrocitos: 'Os eritrócitos transportam O₂ ligados à hemoglobina: um valor fora do normal compromete o transporte de O₂.',
    leucocitos: 'Os leucócitos têm a função de defesa do organismo: um valor fora do normal compromete a defesa.',
    plaquetas: 'As plaquetas servem a coagulação do sangue: um valor fora do normal compromete a coagulação.',
  };
  registarGrelha({
    subtema: 'transporte-animais', tipo: 'consequencia', nome: 'Consequência de um valor fora do normal no sangue (que componente é)',
    situacoes: () => CONSEQUENCIAS,
    criterio: () => ({ passo: 'Lembrar a função de cada componente do sangue', porque: 'Eritrócitos: transportam O₂ ligados à hemoglobina. Leucócitos: defesa do organismo. Plaquetas: coagulação do sangue.' }),
    explica: (ctx, s) => EXPLICA_COMP[s.certo],
    enunciado2: (ctx, s1, s2) => 'Considera duas análises ao sangue, cada uma com um valor fora do normal. A primeira é a de ' + s1.texto + '; a segunda é a de ' + s2.texto + '. Em cada caso, que componente do sangue tem o valor fora do normal?',
    continua: () => false,
    enunciado1: (ctx, s) => 'Considera a análise ao sangue de ' + s.texto + '. Esta análise tem um valor fora do normal. ',
    clausula: (ctx, v) => NOME_COMP[v],
    codigos: {
      'leucocitos>eritrocitos': 'eritrocitos_com_a_funcao_dos_leucocitos', 'plaquetas>eritrocitos': 'eritrocitos_com_a_funcao_das_plaquetas',
      'eritrocitos>leucocitos': 'leucocitos_com_a_funcao_dos_eritrocitos', 'plaquetas>leucocitos': 'leucocitos_com_a_funcao_das_plaquetas',
      'eritrocitos>plaquetas': 'plaquetas_com_a_funcao_dos_eritrocitos', 'leucocitos>plaquetas': 'plaquetas_com_a_funcao_dos_leucocitos',
    },
    duplo: () => 'errou_o_componente_nas_duas_analises',
    verificar: (ctx, s) => FUNCAO_COMP[s.funcao],
    passoVer: () => 'Ler a função afetada e o componente que a faz',
    calc: (ctx, s) => txt({ o2: 'transporte de O₂', defesa: 'defesa do organismo', coag: 'coagulação' }[s.funcao]) + ' \\Rightarrow ' + txt(rot(FUNCAO_COMP[s.funcao])),
  });
})();
