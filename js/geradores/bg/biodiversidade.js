globalThis.Manual = globalThis.Manual || {};

// Geradores de Biologia e Geologia — Biologia, tema «Biodiversidade» (conteudos/bg/biodiversidade.js).
// Subtemas: ecossistemas, conservacao, celulas, biomoleculas (ids <subtema>-<tipo>).
//
// Dois tipos de gerador (spec §7):
// - de corpus (nível de organização, interação biótica, ameaça, estratégia de conservação, nível de biodiversidade,
//   categoria da Lista Vermelha, tipo de célula, organelo, biomolécula, afirmações), com a fonte de verdade de cada
//   situação (campo certo) e os atributos de que a verificação independente (regra 5) deduz a resposta por outro caminho
//   (efeitos de cada ser, número de espécies, número de membranas, monómero…);
// - de situações geradas: teia alimentar (Manual.biologia.gerarTeia; a verificação usa papelNaTeia e efeitoRemocao), energia
//   pela regra dos 10 %, ampliação e dimensão real no microscópio e estado de uma enzima (Manual.biologia.estadoEnzima).
//
// Regra 18 (não se adivinha pela forma). As opções de escolha são sempre um conjunto que não depende de qual é a certa:
// grelha 2 × 2 de duas situações binárias, cada uma com o valor certo e a sua confusão típica (campo errado); as confusões
// formam famílias (pares de valores); sorteia-se a família, depois o sentido (qual dos dois é o certo) e só depois a
// situação. Os textos dos enunciados não usam as palavras das opções (eco do enunciado) e as opções repetem uma frase
// comum, para que os comprimentos fiquem na banda 0,8–1,25.
//
// Microscópio (spec, Foco da revisão 3): a imagem mede-se em mm e a dimensão real dá-se em µm; uma resposta 1000 vezes maior
// ou menor só aparece como erro típico (unidades_mm_um, unidades_mm_um_na_objetiva), nunca como resposta.
// Teias (Foco da revisão 2): nunca se pede um ser cujo efeito seja «incerto»; a figura é a teia em modo «so-ver».
// Lista Vermelha (spec §9): só espécies com verificado: true; cada item diz a escala (campo ambito); sem anos e sem os
// critérios numéricos da UICN.
// Manual.dadosBiologia e Manual.biologia só são lidos dentro das funções (carregam depois deste ficheiro no index.html).
(function () {
  const G = Manual.geradores;
  const A = G.ajudas;
  const Bio = () => Manual.biologia;
  const DB = () => Manual.dadosBiologia;
  const inteiro = (rng, a, b) => Manual.aleatorio.inteiro(rng, a, b);
  const escolher = (rng, l) => l[inteiro(rng, 0, l.length - 1)];
  const tentar = (construir) => A.tentar(construir, 'biodiversidade');
  const maiuscula = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  // '%' e outros caracteres especiais de LaTeX não podem aparecer crus dentro de \text{…}
  const txt = (s) => '\\text{' + String(s).replace(/%/g, '\\%') + '}';
  const UMT = '\\mu' + txt('m');
  // o «ª» não entra num \text{} do KaTeX: «consumidor de 2.ª ordem» escreve-se «consumidor de ordem 2» nas fórmulas
  const papelTexto = (p) => String(p).replace('1.ª ordem', 'ordem 1').replace('2.ª ordem', 'ordem 2');
  const dec = (x) => String(x).replace('.', ',');
  const milhares = (v) => String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  const numTxt = (v) => (Number.isInteger(v) ? milhares(v) : dec(v));
  const ORD = ['primeiro', 'segundo'];
  const ORDF = ['primeira', 'segunda'];
  const slug = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
  // código do erro «tomou X por Y» (X o valor certo, Y a confusão), com as exceções já existentes no banco do mini-quiz
  const codigoPar = (certo, errado, sobre) => (sobre && sobre[certo + '>' + errado]) || slug(certo) + '_como_' + slug(errado);

  function registar(def) {
    return G.registar(Object.assign({ disciplina: 'bg', tema: 'biodiversidade', id: def.subtema + '-' + def.tipo }, def));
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
  //   enunciado2(ctx, s1, s2); enunciado1(ctx, s); frase(ctx, s, v) → V/F; molde(ctx, a, b) → texto da opção;
  //   parte(ctx, k, s) → erro na situação k; codigo(ctx, s) → código do erro; duplo → código do erro nas duas;
  //   verificar(ctx, s) → valor pelo método independente; calc(ctx, s) e passoVer(ctx) → verificação; esquema(ctx, s).
  function registarGrelha(o) {
    const achar = (ctx, id) => o.situacoes(ctx).find((e) => e.id === id);
    const def = registar({
      subtema: o.subtema, tipo: o.tipo, nome: o.nome, formatos: ['escolha', 'vf'], contextos: o.contextos, molde: o.molde,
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
            if (o.esquema) ex.esquema = o.esquema(ctx, s);
            return vfUma(rng, ex, s, {
              frase: (x, v) => o.frase(ctx, x, v),
              erroFalsa: (x) => ({ codigo: o.codigo(ctx, x), explicacao: o.explica(ctx, x) }),
              erroVerdadeira: (x) => ({ codigo: o.codigo(ctx, x), explicacao: respondeuFalso(o.explica(ctx, x)) }),
              verificar: (x) => o.verificar(ctx, x),
            });
          }
          const s1 = porFamilia(rng, corpus);
          let s2 = porFamilia(rng, corpus);
          const igual = (x) => x.id === s1.id || (o.excluirPar && o.excluirPar(s1, x));
          for (let i = 0; i < 80 && igual(s2); i++) s2 = porFamilia(rng, corpus);
          if (igual(s2)) return null;
          const ex = {
            enunciado: o.enunciado2(ctx, s1, s2),
            resolucao: [o.criterio(ctx), { passo: 'O ' + ORD[0] + ' caso', porque: o.explica(ctx, s1) }, { passo: 'O ' + ORD[1] + ' caso', porque: o.explica(ctx, s2) }],
            dados: { contexto: ctx, ids: [s1.id, s2.id] },
            verificacao: { passo: o.passoVer(ctx) + ', em cada caso', calculo: o.calc(ctx, s1) + ';\\ ' + o.calc(ctx, s2) },
          };
          if (o.esquema) ex.esquema = o.esquema(ctx, s1);
          return grelha(rng, ex, s1, s2, {
            texto: (a, b) => o.molde(ctx, a, b),
            parte: (k, s) => o.parte(ctx, k, s),
            codigo: (s) => o.codigo(ctx, s),
            codigoDuplo: (a, b) => (o.codigo(ctx, a) === o.codigo(ctx, b) ? o.codigo(ctx, a) : o.duplo),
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
        return p.opcoes[p.correta] === o.molde(ctx, v[0], v[1]);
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
        const cs = o.situacoes(c).map((s) => o.codigo(c, s));
        cs.forEach((x) => r.add(x));
        if (new Set(cs).size > 1 && o.duplo) r.add(o.duplo);
      }
      return [...r];
    });
    return def;
  }

  const FONTE_PAGINA = 'Definições da página «Hierarquia biológica e ecossistemas» (conteudos/bg/biodiversidade.js), de Campbell Biology (Urry et al.), cap. 1 e 54';

  // Códigos de erro emitidos por este ficheiro, escritos por extenso (o painel e os testes leem-nos de forma estática,
  // porque os códigos acima saem de tabelas): ver o texto de cada um em EXCECOES (js/painel.js).
  const CODIGOS_ESCRITOS = [
    { codigo: 'acidos_nucleicos_como_protidos' }, { codigo: 'alteracoes_climaticas_como_destruicao_do_habitat' }, { codigo: 'animal_como_celula_de_fungo' },
    { codigo: 'calor_so_inativa_a_enzima' }, { codigo: 'cloroplasto_como_mitocondria' }, { codigo: 'comensalismo_como_mutualismo' },
    { codigo: 'competicao_como_predacao' }, { codigo: 'complexo_de_golgi_como_re_rugoso' }, { codigo: 'comunidade_como_ecossistema' },
    { codigo: 'comunidade_como_populacao' },
    { codigo: 'consumidor_de_1_ordem_como_de_2' }, { codigo: 'consumidor_de_2_ordem_como_de_1' }, { codigo: 'criticamente_em_perigo_como_em_perigo' },
    { codigo: 'de_ecossistemas_como_especifica' }, { codigo: 'de_ecossistemas_como_genetica' },
    { codigo: 'destruicao_do_habitat_como_alteracoes_climaticas' }, { codigo: 'ecossistema_como_comunidade' },
    { codigo: 'efeito_indireto_como_igual' }, { codigo: 'em_perigo_como_criticamente_em_perigo' }, { codigo: 'enzima_ativa_como_desnaturada' },
    { codigo: 'enzima_ativa_como_inativa' }, { codigo: 'enzima_como_lipido' }, { codigo: 'enzima_desnaturada_como_ativa' },
    { codigo: 'enzima_inativa_como_ativa' }, { codigo: 'enzima_muda_os_produtos' }, { codigo: 'enzima_nao_especifica' },
    { codigo: 'errou_as_duas_ameacas' }, { codigo: 'errou_as_duas_biomoleculas' }, { codigo: 'errou_as_duas_categorias' },
    { codigo: 'errou_as_duas_interacoes' }, { codigo: 'errou_os_dois_efeitos' }, { codigo: 'errou_os_dois_estados_da_enzima' },
    { codigo: 'errou_os_dois_niveis' }, { codigo: 'errou_os_dois_niveis_de_biodiversidade' }, { codigo: 'errou_os_dois_organelos' },
    { codigo: 'errou_os_dois_papeis' }, { codigo: 'errou_os_dois_tipos_de_celula' }, { codigo: 'especies_invasoras_como_sobre_exploracao' },
    { codigo: 'especifica_como_de_ecossistemas' }, { codigo: 'especifica_como_genetica' },
    { codigo: 'extinta_como_extinta_na_natureza' }, { codigo: 'extinta_na_natureza_como_extinta' }, { codigo: 'fungo_como_celula_animal' },
    { codigo: 'fungo_como_celula_vegetal' }, { codigo: 'glicidos_como_lipidos' }, { codigo: 'ligacao_glicosidica_como_ester' },
    { codigo: 'lipidos_como_glicidos' }, { codigo: 'lipidos_como_polimeros' }, { codigo: 'lipidos_como_protidos' },
    { codigo: 'lisossoma_como_vacuolo_hidrico' }, { codigo: 'mitocondria_como_cloroplasto' }, { codigo: 'mutualismo_como_comensalismo' },
    { codigo: 'nucleotido_com_aminoacido' }, { codigo: 'organismo_como_populacao' }, { codigo: 'ph_extremo_inativa_a_enzima' },
    { codigo: 'poluicao_como_destruicao_do_habitat' }, { codigo: 'populacao_como_comunidade' }, { codigo: 'populacao_como_organismo' },
    { codigo: 'pouco_preocupante_como_quase_ameacada' }, { codigo: 'predacao_como_competicao' }, { codigo: 'predacao_como_parasitismo' },
    { codigo: 'predador_direto_como_aumenta' }, { codigo: 'presa_direta_como_diminui' }, { codigo: 'procariotica_como_vegetal' },
    { codigo: 'protidos_como_acidos_nucleicos' }, { codigo: 'protidos_como_lipidos' }, { codigo: 'quase_ameacada_como_pouco_preocupante' },
    { codigo: 'quase_ameacada_como_vulneravel' }, { codigo: 're_rugoso_como_complexo_de_golgi' }, { codigo: 'reticulo_rugoso_como_ribossomas' },
    { codigo: 'ribossomas_como_organelo_membranar' }, { codigo: 'sem_ligacao_como_diminui' }, { codigo: 'sobre_exploracao_como_especies_invasoras' },
    { codigo: 'temperatura_otima_das_enzimas_errada' }, { codigo: 'triglicerideo_com_aminoacidos' }, { codigo: 'trocou_dna_com_rna' },
    { codigo: 'trocou_hidrofilico_com_hidrofobico' }, { codigo: 'trocou_o_ph_otimo_das_enzimas' }, { codigo: 'trocou_substrato_com_produto' },
    { codigo: 'vacuolo_hidrico_como_lisossoma' }, { codigo: 'vegetal_como_celula_de_fungo' }, { codigo: 'vegetal_como_procariotica' },
    { codigo: 'vulneravel_como_quase_ameacada' },
  ];

  // ================================================================ ecossistemas
  // ---------------------------------------------------------------- nível de organização
  // Definições da página: organismo = um ser vivo individual; população = organismos da mesma espécie que vivem na mesma
  // área, no mesmo tempo; comunidade = todas as populações de espécies diferentes que vivem na mesma área e interagem;
  // ecossistema = a comunidade e o meio físico (solo, água, luz, temperatura) com que ela interage.
  // ind: número de indivíduos (1 ou 'n'); esp: número de espécies (1 ou 'n'); meio: o texto inclui o meio físico.
  const ART_NIVEL = { organismo: 'um organismo', 'população': 'uma população', comunidade: 'uma comunidade', ecossistema: 'um ecossistema' };
  const nivel = (id, texto, certo, errado, ind, esp, meio) => ({ id, texto, certo, errado, ind, esp, meio, fonte: FONTE_PAGINA });
  const NIVEIS = [
    nivel('raposa', 'uma raposa de 3 anos que bebe água num ribeiro, ao amanhecer', 'organismo', 'população', 1, 1, false),
    nivel('sobreiro-so', 'um sobreiro de 60 anos que cresce sozinho à beira de um caminho, à luz do sol', 'organismo', 'população', 1, 1, false),
    nivel('sobreiros-montado', 'todos os sobreiros de um montado do Alentejo, que crescem no mesmo solo', 'população', 'organismo', 'n', 1, false),
    nivel('cegonhas-tejo', 'cerca de 800 aves, todas cegonhas-brancas, que fazem ninho e se alimentam no estuário do Tejo', 'população', 'organismo', 'n', 1, false),
    nivel('sardinhas-baia', 'todas as sardinhas que vivem e se reproduzem na água de uma baía do litoral português', 'população', 'comunidade', 'n', 1, false),
    nivel('lobos-geres', 'cerca de 60 lobos-ibéricos que caçam e dormem hoje na serra da Peneda-Gerês', 'população', 'comunidade', 'n', 1, false),
    nivel('prado-seres', 'as ervas, os coelhos, as raposas e os fungos de um prado, deixando de fora o solo e a chuva', 'comunidade', 'população', 'n', 'n', false),
    nivel('charneca-seres', 'cerca de 40 espécies de plantas, insetos e aves de uma charneca, excluindo a luz e o solo', 'comunidade', 'população', 'n', 'n', false),
    nivel('sapal-seres', 'todos os seres vivos de um sapal, das algas aos peixes, deixando de fora a água e o solo', 'comunidade', 'ecossistema', 'n', 'n', false),
    nivel('duna-especies', 'mais de 100 espécies de plantas, insetos e aves de uma duna', 'comunidade', 'ecossistema', 'n', 'n', false),
    nivel('lagoa-meio', 'uma lagoa de 2 hectares, com os seus peixes, aves e plantas, a água, a luz e o fundo de lama', 'ecossistema', 'comunidade', 'n', 'n', true),
    nivel('montado-meio', 'um montado de 50 hectares, com os seus seres vivos, o solo, a chuva e o sol', 'ecossistema', 'comunidade', 'n', 'n', true),
  ];
  const explicaNivel = (s) => ({
    organismo: 'É um só ser vivo, com todos os seus sistemas: é um organismo.',
    'população': 'São vários organismos da mesma espécie que vivem na mesma área ao mesmo tempo: é uma população.',
    comunidade: 'São as populações de várias espécies que vivem na mesma área e interagem, sem o meio físico: é uma comunidade.',
    ecossistema: 'Inclui a comunidade e o meio físico (solo, água, luz, temperatura) com que ela interage: é um ecossistema.',
  })[s.certo];
  const nivelDe = (s) => (s.meio ? 'ecossistema' : s.esp !== 1 ? 'comunidade' : s.ind !== 1 ? 'população' : 'organismo');

  registarGrelha({
    subtema: 'ecossistemas', tipo: 'nivel', nome: 'Nível de organização de um exemplo (organismo, população, comunidade, ecossistema)',
    situacoes: () => NIVEIS,
    criterio: () => ({ passo: 'Lembrar as definições', porque: 'Um **organismo** é um ser vivo individual. Uma **população** são organismos da mesma espécie que vivem na mesma área, no mesmo tempo. Uma **comunidade** são todas as populações de espécies diferentes que vivem na mesma área e interagem. Um **ecossistema** é a comunidade e o meio físico (solo, água, luz, temperatura) com que ela interage.' }),
    explica: (ctx, s) => explicaNivel(s),
    enunciado2: (ctx, s1, s2) => 'Considera dois exemplos. O primeiro é ' + s1.texto + '; o segundo é ' + s2.texto + '. Que nível de organização corresponde a cada um?',
    enunciado1: (ctx, s) => 'Considera este exemplo: ' + s.texto + '. ',
    frase: (ctx, s, v) => 'É ' + ART_NIVEL[v] + '.',
    molde: (ctx, a, b) => 'O primeiro exemplo é ' + ART_NIVEL[a] + '; o segundo, ' + ART_NIVEL[b] + '.',
    parte: (ctx, k, s) => 'O ' + ORD[k] + ' exemplo é ' + ART_NIVEL[s.certo] + ', não ' + ART_NIVEL[s.errado] + '. ' + explicaNivel(s),
    codigo: (ctx, s) => codigoPar(s.certo, s.errado),
    duplo: 'errou_os_dois_niveis',
    verificar: (ctx, s) => nivelDe(s),
    passoVer: () => 'Contar as espécies e ver se o meio físico faz parte do exemplo',
    calc: (ctx, s) => txt((s.meio ? 'com meio físico' : s.esp !== 1 ? 'várias espécies' : s.ind !== 1 ? 'uma espécie, vários indivíduos' : 'um só indivíduo')) + ' \\Rightarrow ' + txt(nivelDe(s)),
  });

  // ---------------------------------------------------------------- interação biótica
  // Efeitos em cada ser (+ ganha, − perde, 0 fica igual) e se o ser que perde é morto (mata): predação (+, −, mata),
  // parasitismo (+, −, não mata logo), competição (−, −), mutualismo (+, +), comensalismo (+, 0). Os exemplos são clássicos de
  // manuais (Campbell Biology, cap. 54: interações entre espécies).
  const FONTE_INTERACAO = 'Campbell Biology (Urry et al.), cap. 54, interações entre espécies; definições da página «Hierarquia biológica e ecossistemas»';
  const inter = (id, texto, certo, errado, efeitos, mata, prova) => ({ id, texto, certo, errado, efeitos, mata, prova, fonte: FONTE_INTERACAO });
  const INTERACOES = [
    inter('raposa-coelho', 'uma raposa apanha um coelho-bravo, mata-o e devora-o', 'predação', 'parasitismo', ['+', '-'], true, 'a raposa ganha alimento e o coelho perde a vida'),
    inter('joaninha-pulgoes', 'uma joaninha come, um a um, os pulgões de uma roseira', 'predação', 'parasitismo', ['+', '-'], true, 'a joaninha ganha alimento e cada pulgão é morto'),
    inter('pulga-coelho', 'uma pulga vive no pelo de um coelho-bravo e come o seu sangue às gotas, sem o matar', 'parasitismo', 'predação', ['+', '-'], false, 'a pulga ganha alimento e o coelho perde sangue, sem morrer logo'),
    inter('visco-macieira', 'o visco cresce num ramo de macieira e retira-lhe a seiva, enfraquecendo a árvore sem a matar de imediato', 'parasitismo', 'predação', ['+', '-'], false, 'o visco ganha seiva e a macieira perde-a, sem morrer logo'),
    inter('garcas-gado', 'as garças-boieiras seguem o gado e comem os insetos que as vacas levantam da erva; o gado não ganha nem perde nada', 'comensalismo', 'mutualismo', ['+', '0'], false, 'as garças ganham alimento e o gado fica igual'),
    inter('orquidea-sobreiro', 'um polipódio, um feto, cresce sobre um ramo de sobreiro, onde apanha mais luz, sem lhe retirar nada', 'comensalismo', 'mutualismo', ['+', '0'], false, 'o polipódio ganha luz e o sobreiro fica igual'),
    inter('bacterias-trevo', 'as bactérias dos nódulos das raízes do trevo fixam azoto para a planta e recebem dela açúcares', 'mutualismo', 'comensalismo', ['+', '+'], false, 'a bactéria ganha açúcares e o trevo ganha azoto'),
    inter('palhaco-anemona', 'o peixe-palhaço abriga-se entre os tentáculos de uma anémona-do-mar e afasta o peixe-borboleta, que come anémonas', 'mutualismo', 'comensalismo', ['+', '+'], false, 'o peixe ganha abrigo e a anémona ganha proteção'),
    inter('gramineas-luz', 'duas gramíneas crescem lado a lado e disputam a luz e a água do solo', 'competição', 'predação', ['-', '-'], false, 'as duas perdem, porque disputam a luz e a água'),
    inter('aves-insetos', 'duas espécies de aves insetívoras caçam os mesmos insetos numa sebe e sobram menos insetos para cada uma', 'competição', 'predação', ['-', '-'], false, 'as duas perdem, porque disputam o mesmo alimento'),
    inter('dosera-mosca', 'uma planta carnívora, a drósera, prende uma mosca nas suas folhas pegajosas e digere-a', 'predação', 'competição', ['+', '-'], true, 'a drósera ganha alimento e a mosca perde a vida'),
    inter('aguia-perdiz', 'uma águia-de-asa-redonda mata uma perdiz e devora-a', 'predação', 'competição', ['+', '-'], true, 'a águia ganha alimento e a perdiz perde a vida'),
  ];
  const EXPLICA_INTERACAO = {
    'predação': 'O predador ganha e a presa perde (é morta): é predação.',
    'competição': 'Os dois seres perdem, porque disputam o mesmo recurso: é competição.',
    mutualismo: 'Os dois seres ganham: é mutualismo.',
    comensalismo: 'Um ser ganha e o outro fica igual: é comensalismo.',
    parasitismo: 'O parasita ganha, sem matar logo o hospedeiro, que perde: é parasitismo.',
  };
  const interacaoDe = (s) => {
    const k = s.efeitos.join('');
    return k === '+-' ? (s.mata ? 'predação' : 'parasitismo') : k === '--' ? 'competição' : k === '++' ? 'mutualismo' : k === '+0' ? 'comensalismo' : null;
  };

  registarGrelha({
    subtema: 'ecossistemas', tipo: 'interacao', nome: 'Tipo de interação biótica',
    situacoes: () => INTERACOES,
    criterio: () => ({ passo: 'Lembrar os efeitos de cada interação', porque: 'Na **predação**, o predador ganha (e mata a presa) e a presa perde. Na **competição**, os dois perdem, porque disputam o mesmo recurso. No **mutualismo**, os dois ganham. No **comensalismo**, um ganha e o outro fica igual. No **parasitismo**, o parasita ganha, sem matar logo o hospedeiro, que perde.' }),
    explica: (ctx, s) => maiuscula(s.prova) + '. ' + EXPLICA_INTERACAO[s.certo],
    enunciado2: (ctx, s1, s2) => 'Considera dois casos. No primeiro, ' + s1.texto + '. No segundo, ' + s2.texto + '. Que interação biótica há em cada caso?',
    enunciado1: (ctx, s) => 'Considera este caso: ' + s.texto + '. ',
    frase: (ctx, s, v) => 'A interação é ' + (v === 'predação' ? 'uma predação' : v === 'competição' ? 'uma competição' : v === 'mutualismo' ? 'um mutualismo' : v === 'comensalismo' ? 'um comensalismo' : 'um parasitismo') + '.',
    molde: (ctx, a, b) => 'O primeiro caso é de ' + a + '; o segundo, de ' + b + '.',
    parte: (ctx, k, s) => 'O ' + ORD[k] + ' caso é de ' + s.certo + ', não de ' + s.errado + '. ' + maiuscula(s.prova) + '. ' + EXPLICA_INTERACAO[s.certo],
    codigo: (ctx, s) => codigoPar(s.certo, s.errado),
    duplo: 'errou_as_duas_interacoes',
    verificar: (ctx, s) => interacaoDe(s),
    passoVer: () => 'Ver o efeito em cada ser (ganha, perde ou fica igual) e se o que perde morre',
    calc: (ctx, s) => txt(s.efeitos.map((e) => (e === '+' ? 'ganha' : e === '-' ? 'perde' : 'fica igual')).join(' / ') + (s.efeitos.join('') === '+-' ? (s.mata ? ', morre' : ', não morre logo') : '')) + ' \\Rightarrow ' + txt(interacaoDe(s)),
  });

  // ---------------------------------------------------------------- teia alimentar: papel de um ser e efeito de o retirar
  // A figura do enunciado é a teia gerada por Manual.biologia.gerarTeia(criar(semente)), em modo «so-ver» (só nomes e setas).
  // A resolução lê as setas (ordem de consumo e efeito da remoção calculados aqui); a verificação (regra 5) usa
  // Manual.biologia.papelNaTeia e Manual.biologia.efeitoRemocao. Só se pedem seres de papel inequívoco (uma só ordem de consumo)
  // e efeitos que não sejam «incerto».
  const PAPEIS = ['produtor', 'consumidor de 1.ª ordem', 'consumidor de 2.ª ordem', 'decompositor'];
  const ART_PAPEL = { produtor: 'um produtor', 'consumidor de 1.ª ordem': 'um consumidor de 1.ª ordem', 'consumidor de 2.ª ordem': 'um consumidor de 2.ª ordem', decompositor: 'um decompositor' };
  // Só se pergunta o papel de consumidores cuja ordem muda de teia para teia (ver ordensDoCatalogo): o nome de um produtor, de um
  // decompositor ou de um consumidor de ordem fixa diria a resposta sem ler as setas. A confusão é sempre 1.ª ordem ↔ 2.ª ordem.
  const FAMILIA_PAPEL = ['consumidor de 1.ª ordem', 'consumidor de 2.ª ordem'];
  const CODIGOS_PAPEL = {
    'consumidor de 1.ª ordem>consumidor de 2.ª ordem': 'consumidor_de_1_ordem_como_de_2', 'consumidor de 2.ª ordem>consumidor de 1.ª ordem': 'consumidor_de_2_ordem_como_de_1',
  };
  const ROTULO_EFEITO = { aumenta: 'aumenta', diminui: 'diminui', igual: 'não muda' };
  const FAMILIAS_EFEITO = [['aumenta', 'diminui'], ['diminui', 'igual']];
  const CODIGOS_EFEITO = {
    'aumenta>diminui': 'presa_direta_como_diminui', 'diminui>aumenta': 'predador_direto_como_aumenta',
    'diminui>igual': 'efeito_indireto_como_igual', 'igual>diminui': 'sem_ligacao_como_diminui',
  };
  const CODIGOS_TEIA = [...Object.values(CODIGOS_PAPEL), 'errou_os_dois_papeis', ...Object.values(CODIGOS_EFEITO), 'errou_os_dois_efeitos'];
  const teiaDeSemente = (semente) => Bio().gerarTeia(Manual.aleatorio.criar(semente >>> 0));
  const serDe = (teia, id) => teia.seres.find((s) => s.id === id);
  const nomeSer = (teia, id) => '«' + serDe(teia, id).nome + '»';
  const presasDe = (teia, id) => teia.ligacoes.filter((l) => l[1] === id).map((l) => l[0]);
  const predadoresDe = (teia, id) => teia.ligacoes.filter((l) => l[0] === id).map((l) => l[1]);
  // Ordem de consumo lida nas setas (os produtores têm ordem 0): um consumidor está uma ordem acima de cada presa.
  function ordensPelasSetas(teia, id) {
    const s = serDe(teia, id);
    if (s.tipo === 'produtor') return [0];
    if (s.tipo !== 'consumidor') return [];
    const r = new Set();
    for (const p of presasDe(teia, id)) for (const o of ordensPelasSetas(teia, p)) r.add(o + 1);
    return [...r].sort((a, b) => a - b);
  }
  // Papel inequívoco de um ser (null se tem várias ordens de consumo ou ordem acima de 2).
  function papelPelasSetas(teia, id) {
    const s = serDe(teia, id);
    if (s.tipo === 'produtor' || s.tipo === 'decompositor') return s.tipo;
    const o = ordensPelasSetas(teia, id);
    return o.length === 1 && (o[0] === 1 || o[0] === 2) ? PAPEIS[o[0]] : null;
  }
  // Há uma cadeia alimentar (setas lidas em qualquer sentido, sem passar por decompositores) entre os seres `r` e `a`?
  function ligadosPelasSetas(teia, r, a) {
    const vistos = new Set([r]);
    const fila = [r];
    while (fila.length) {
      const x = fila.pop();
      for (const y of [...presasDe(teia, x), ...predadoresDe(teia, x)]) {
        if (!vistos.has(y) && serDe(teia, y).tipo !== 'decompositor') { vistos.add(y); fila.push(y); }
      }
    }
    return vistos.has(a);
  }
  // Efeito (lido nas setas) de retirar `r` sobre `a`: presa direta aumenta, predador direto diminui, presa de uma presa
  // diminui (efeito indireto), um ser sem nenhuma cadeia alimentar até `r` não muda; `tipo` diz o caso (presa, predador,
  // indireto, sem-ligacao). Os outros seres ligados (concorrentes, cadeias mais longas) ficam «incerto» e não se pedem.
  function efeitoPelasSetas(teia, r, a) {
    const diretaPresa = presasDe(teia, r).includes(a);
    const diretaPred = predadoresDe(teia, r).includes(a);
    const indireto = presasDe(teia, r).some((p) => presasDe(teia, p).includes(a));
    if (diretaPresa && !diretaPred && !indireto) return { efeito: 'aumenta', tipo: 'presa' };
    if (diretaPred && !diretaPresa && !indireto) return { efeito: 'diminui', tipo: 'predador' };
    if (indireto && !diretaPresa && !diretaPred) return { efeito: 'diminui', tipo: 'indireto' };
    if (!ligadosPelasSetas(teia, r, a)) return { efeito: 'igual', tipo: 'sem-ligacao' };
    return null;
  }
  // Ordens dos consumidores no catálogo: quantas vezes cada ser aparece, em teias de 6000 sementes, com cada ordem inequívoca (1.ª ou
  // 2.ª). São «variáveis» os seres que aparecem com as duas ordens, cada uma pelo menos 100 vezes.
  let cacheOrdens = null;
  function ordensDoCatalogo() {
    if (cacheOrdens) return cacheOrdens;
    const f = {};
    const porSem = [];
    for (let sem = 1; sem <= 6000; sem++) {
      const t = teiaDeSemente(sem);
      const vistos = [];
      for (const x of t.seres) {
        const o = papelPelasSetas(t, x.id);
        if (FAMILIA_PAPEL.includes(o)) { f[x.nome] = f[x.nome] || {}; f[x.nome][o] = (f[x.nome][o] || 0) + 1; vistos.push({ id: x.id, nome: x.nome, ordem: o }); }
      }
      porSem.push(vistos);
    }
    const variavel = new Set(Object.keys(f).filter((n) => FAMILIA_PAPEL.every((o) => (f[n][o] || 0) >= 100)));
    const sementes = new Map();
    porSem.forEach((vistos, k) => vistos.filter((v) => variavel.has(v.nome)).forEach((v) => {
      const c = v.nome + '|' + v.ordem;
      if (!sementes.has(c)) sementes.set(c, []);
      sementes.get(c).push(k + 1);
    }));
    return (cacheOrdens = { variavel, sementes, porSem });
  }
  // Sorteia n seres de nomes diferentes (1 ou 2) e a teia (semente) onde aparecem: primeiro o par (ser, ordem), entre os pares
  // variáveis todos com a mesma probabilidade, e depois uma semente do catálogo onde esses seres têm essas ordens. Assim cada ser
  // sai tantas vezes com uma ordem como com a outra, e o nome do ser não diz a ordem.
  function sortearPapel(rng, n) {
    const { variavel, sementes, porSem } = ordensDoCatalogo();
    const pares = [];
    for (const nome of [...variavel].sort()) for (const o of FAMILIA_PAPEL) pares.push([nome, o]);
    const esc = [escolher(rng, pares)];
    if (n === 2) esc.push(escolher(rng, pares.filter((x) => x[0] !== esc[0][0])));
    let comuns = sementes.get(esc[0].join('|')) || [];
    if (n === 2) { const b = new Set(sementes.get(esc[1].join('|')) || []); comuns = comuns.filter((x) => b.has(x)); }
    if (!comuns.length) return null;
    const sem = escolher(rng, comuns);
    const itens = esc.map(([nome, certo]) => ({ id: porSem[sem - 1].find((v) => v.nome === nome).id, certo, errado: FAMILIA_PAPEL.find((o) => o !== certo) }));
    return { sem, itens };
  }
  const TIPO_EFEITO = { 'aumenta>diminui': 'presa', 'diminui>aumenta': 'predador', 'diminui>igual': 'indireto', 'igual>diminui': 'sem-ligacao' };
  function sortearEfeito(rng, teia, usados) {
    const fam = escolher(rng, FAMILIAS_EFEITO);
    const certo = escolher(rng, fam);
    const errado = fam.find((x) => x !== certo);
    const tipo = TIPO_EFEITO[certo + '>' + errado];
    const naoDec = teia.seres.filter((s) => s.tipo !== 'decompositor');
    const pares = [];
    for (const r of naoDec) {
      const ef = Bio().efeitoRemocao(teia, r.id);
      for (const a of naoDec) {
        if (a.id === r.id) continue;
        const l = efeitoPelasSetas(teia, r.id, a.id);
        if (l && l.efeito === certo && l.tipo === tipo && ef[a.id] === certo && !usados.some((u) => u.remove === r.id && u.alvo === a.id)) pares.push({ remove: r.id, alvo: a.id });
      }
    }
    if (!pares.length) return null;
    const p = escolher(rng, pares);
    return Object.assign({ certo, errado, tipo }, p);
  }
  const EXPLICA_EFEITO = {
    presa: (t, c) => 'O ser ' + nomeSer(t, c.alvo) + ' é presa direta do ser ' + nomeSer(t, c.remove) + ': sem o seu predador, a sua população aumenta.',
    predador: (t, c) => 'O ser ' + nomeSer(t, c.alvo) + ' come o ser ' + nomeSer(t, c.remove) + ': sem esse alimento, a sua população diminui.',
    indireto: (t, c) => 'O ser ' + nomeSer(t, c.alvo) + ' é comido por uma presa do ser ' + nomeSer(t, c.remove) + ': essa presa aumenta (já não é comida por ele) e come mais, por isso a população do ser ' + nomeSer(t, c.alvo) + ' diminui.',
    'sem-ligacao': (t, c) => 'Nenhuma cadeia de setas liga o ser ' + nomeSer(t, c.alvo) + ' ao ser ' + nomeSer(t, c.remove) + ' (nem como presa, nem como predador, nem por seres intermédios): neste modelo, a sua população não muda.',
  };
  const REGRA_REMOCAO = 'Neste modelo simplificado, ao retirar um ser: as suas presas diretas aumentam (já não são comidas por ele); os seus predadores diretos diminuem (perdem alimento); as presas das suas presas diminuem (as presas, mais numerosas, comem mais); os seres sem nenhuma ligação a ele (por cadeias de setas) não mudam; os outros efeitos indiretos (por exemplo, concorrentes) são difíceis de prever neste modelo. A seta vai sempre da presa para o predador.';
  const CRITERIO_PAPEL = 'Lê as setas, que vão da presa para o predador. Os **produtores** não têm setas a entrar (não comem seres vivos). Um **consumidor de 1.ª ordem** come produtores; um **de 2.ª ordem** come consumidores de 1.ª ordem. Os **decompositores** atuam sobre os restos de todos os seres e não ocupam um nível da cadeia.';
  const EXPLICA_PAPEL = (t, id, certo) => {
    const s = serDe(t, id);
    if (certo === 'produtor') return 'Ao ser ' + nomeSer(t, id) + ' não chega nenhuma seta: não come outros seres vivos e fabrica a sua matéria orgânica. É um produtor, e não só as plantas o são (as algas também).';
    if (certo === 'decompositor') return 'O ser ' + nomeSer(t, id) + ' degrada os restos dos seres mortos e devolve os nutrientes ao meio: é um decompositor, que não é um consumidor de topo.';
    const presas = presasDe(t, id).map((p) => nomeSer(t, p)).join(' e ');
    return 'O ser ' + nomeSer(t, id) + ' come ' + presas + ': ' + (certo === 'consumidor de 1.ª ordem' ? 'só produtores, por isso é um consumidor de 1.ª ordem.' : 'consumidores de 1.ª ordem, por isso é um consumidor de 2.ª ordem.');
  };
  const codigoPapel = (s) => CODIGOS_PAPEL[s.certo + '>' + s.errado];
  const codigoEfeito = (s) => CODIGOS_EFEITO[s.certo + '>' + s.errado];
  const moldePapel = (a, b) => 'Pelas setas da teia, o primeiro ser é ' + ART_PAPEL[a] + ', e o segundo ser é ' + ART_PAPEL[b] + '.';
  const moldeEfeito = (a, b) => 'No primeiro caso, a população do outro ser ' + ROTULO_EFEITO[a] + '; no segundo caso, a do outro ser ' + ROTULO_EFEITO[b] + '.';

  const defTeia = registar({
    subtema: 'ecossistemas', tipo: 'teia', nome: 'Papel de um ser e efeito de o retirar, numa teia alimentar', formatos: ['escolha', 'vf'], contextos: ['papel', 'remocao'],
    molde: (ctx, a, b) => (ctx === 'papel' ? moldePapel(a, b) : moldeEfeito(a, b)),
    gerar(semente, { formato, contexto, rng }) {
      const ctx = contexto;
      return tentar(() => {
        let sem = inteiro(rng, 1, 99999);
        let sorteioPapel = null;
        if (ctx === 'papel') {
          sorteioPapel = sortearPapel(rng, formato === 'vf' ? 1 : 2);
          if (!sorteioPapel) return null;
          sem = sorteioPapel.sem;
        }
        const teia = teiaDeSemente(sem);
        const figura = { id: 'bg-teia', opcoes: { semente: sem, modo: 'so-ver' } };
        const esquema = { id: 'bg-teia', opcoes: { semente: sem } };
        if (ctx === 'papel') {
          if (formato === 'vf') {
            const s = sorteioPapel.itens[0];
            const ex = {
              enunciado: 'Observa a teia alimentar da figura. ',
              figuraEnunciado: figura,
              esquema,
              resolucao: [{ passo: 'Ler as setas', porque: CRITERIO_PAPEL }, { passo: 'Aplicar a este ser', porque: EXPLICA_PAPEL(teia, s.id, s.certo) }],
              dados: { contexto: ctx, semente: sem },
              verificacao: { passo: 'Procurar o papel do ser no esquema da teia (papelNaTeia)', calculo: txt(serDe(teia, s.id).nome) + ' \\Rightarrow ' + txt(papelTexto(papelDe(teia, s.id))) },
            };
            return vfUma(rng, ex, Object.assign({}, s), {
              frase: (x, v) => 'O ser ' + nomeSer(teia, x.id) + ' é ' + ART_PAPEL[v] + '.',
              erroFalsa: (x) => ({ codigo: codigoPapel(x), explicacao: EXPLICA_PAPEL(teia, x.id, x.certo) }),
              erroVerdadeira: (x) => ({ codigo: codigoPapel(x), explicacao: respondeuFalso(EXPLICA_PAPEL(teia, x.id, x.certo)) }),
              verificar: (x) => papelDe(teia, x.id),
            });
          }
          const [s1, s2] = sorteioPapel.itens;
          const ex = {
            enunciado: 'Na teia alimentar da figura, as setas vão da presa para o predador. Qual é o papel do primeiro ser, ' + nomeSer(teia, s1.id) + ', e o do segundo ser, ' + nomeSer(teia, s2.id) + '?',
            figuraEnunciado: figura,
            esquema,
            resolucao: [{ passo: 'Ler as setas', porque: CRITERIO_PAPEL }, { passo: 'O primeiro ser', porque: EXPLICA_PAPEL(teia, s1.id, s1.certo) }, { passo: 'O segundo ser', porque: EXPLICA_PAPEL(teia, s2.id, s2.certo) }],
            dados: { contexto: ctx, semente: sem, ids: [s1.id, s2.id] },
            verificacao: { passo: 'Procurar o papel de cada ser no esquema da teia (papelNaTeia)', calculo: txt(serDe(teia, s1.id).nome) + ' \\Rightarrow ' + txt(papelTexto(papelDe(teia, s1.id))) + ';\\ ' + txt(serDe(teia, s2.id).nome) + ' \\Rightarrow ' + txt(papelTexto(papelDe(teia, s2.id))) },
          };
          return grelha(rng, ex, s1, s2, {
            texto: moldePapel,
            parte: (k, s) => 'O ' + ORD[k] + ' ser é ' + ART_PAPEL[s.certo] + ', não ' + ART_PAPEL[s.errado] + '. ' + EXPLICA_PAPEL(teia, s.id, s.certo),
            codigo: codigoPapel,
            codigoDuplo: (a, b) => (codigoPapel(a) === codigoPapel(b) ? codigoPapel(a) : 'errou_os_dois_papeis'),
            verificar: (s) => papelDe(teia, s.id),
          });
        }
        // remoção
        if (formato === 'vf') {
          const s = sortearEfeito(rng, teia, []);
          if (!s) return null;
          const caso = { remove: s.remove, alvo: s.alvo };
          const ex = {
            enunciado: 'Na teia alimentar da figura, imagina que se retira o ser ' + nomeSer(teia, s.remove) + '. ',
            figuraEnunciado: figura,
            esquema,
            resolucao: [{ passo: 'Lembrar o que acontece ao retirar um ser', porque: REGRA_REMOCAO }, { passo: 'Aplicar a este caso', porque: EXPLICA_EFEITO[s.tipo](teia, caso) }],
            dados: { contexto: ctx, semente: sem, caso },
            verificacao: { passo: 'Calcular o efeito da remoção na teia (efeitoRemocao)', calculo: txt(serDe(teia, s.remove).nome) + ' \\Rightarrow ' + txt(serDe(teia, s.alvo).nome) + ' ' + txt(ROTULO_EFEITO[Bio().efeitoRemocao(teia, s.remove)[s.alvo]]) },
          };
          return vfUma(rng, ex, s, {
            frase: (x, v) => 'A população do ser ' + nomeSer(teia, x.alvo) + ' ' + ROTULO_EFEITO[v] + '.',
            erroFalsa: (x) => ({ codigo: codigoEfeito(x), explicacao: EXPLICA_EFEITO[x.tipo](teia, x) }),
            erroVerdadeira: (x) => ({ codigo: codigoEfeito(x), explicacao: respondeuFalso(EXPLICA_EFEITO[x.tipo](teia, x)) }),
            verificar: (x) => Bio().efeitoRemocao(teia, x.remove)[x.alvo],
          });
        }
        const s1 = sortearEfeito(rng, teia, []);
        if (!s1) return null;
        const s2 = sortearEfeito(rng, teia, [s1]);
        if (!s2) return null;
        const c1 = { remove: s1.remove, alvo: s1.alvo }, c2 = { remove: s2.remove, alvo: s2.alvo };
        const ex = {
          enunciado: 'Na teia alimentar da figura, imagina que se retira o ser ' + nomeSer(teia, s1.remove) + '. O que acontece à população do ser ' + nomeSer(teia, s1.alvo) + '? Imagina agora que, em vez disso, se retira o ser ' + nomeSer(teia, s2.remove) + '. O que acontece à população do ser ' + nomeSer(teia, s2.alvo) + '?',
          figuraEnunciado: figura,
          esquema,
          resolucao: [{ passo: 'Lembrar o que acontece ao retirar um ser', porque: REGRA_REMOCAO }, { passo: 'O primeiro caso', porque: EXPLICA_EFEITO[s1.tipo](teia, c1) }, { passo: 'O segundo caso', porque: EXPLICA_EFEITO[s2.tipo](teia, c2) }],
          dados: { contexto: ctx, semente: sem, casos: [c1, c2] },
          verificacao: { passo: 'Calcular o efeito de cada remoção na teia (efeitoRemocao)', calculo: txt(ROTULO_EFEITO[Bio().efeitoRemocao(teia, s1.remove)[s1.alvo]]) + ';\\ ' + txt(ROTULO_EFEITO[Bio().efeitoRemocao(teia, s2.remove)[s2.alvo]]) },
        };
        return grelha(rng, ex, s1, s2, {
          texto: moldeEfeito,
          parte: (k, s) => 'No ' + ORD[k] + ' caso, a população ' + ROTULO_EFEITO[s.certo] + ', não ' + ROTULO_EFEITO[s.errado] + '. ' + EXPLICA_EFEITO[s.tipo](teia, s),
          codigo: codigoEfeito,
          codigoDuplo: (a, b) => (codigoEfeito(a) === codigoEfeito(b) ? codigoEfeito(a) : 'errou_os_dois_efeitos'),
          verificar: (s) => Bio().efeitoRemocao(teia, s.remove)[s.alvo],
        });
      });
    },
    verificarIndependente(p) {
      const teia = teiaDeSemente(p.figuraEnunciado.opcoes.semente);
      if (p.dados.contexto === 'papel') {
        const ids = p.dados.ids || [p.dados.id];
        const v = ids.map((id) => papelDe(teia, id));
        if (v.some((x) => !x)) return false;
        if (p.formato === 'vf') return p.correta === (v[0] === p.dados.afirma);
        return p.opcoes[p.correta] === moldePapel(v[0], v[1]);
      }
      const casos = p.dados.casos || [p.dados.caso];
      const v = casos.map((c) => Bio().efeitoRemocao(teia, c.remove)[c.alvo]);
      if (v.some((x) => !['aumenta', 'diminui', 'igual'].includes(x))) return false;
      if (p.formato === 'vf') return p.correta === (v[0] === p.dados.afirma);
      return p.opcoes[p.correta] === moldeEfeito(v[0], v[1]);
    },
    limites(p) {
      const f = p.figuraEnunciado;
      if (!f || f.id !== 'bg-teia' || f.opcoes.modo !== 'so-ver' || !Number.isInteger(f.opcoes.semente)) return false;
      const teia = teiaDeSemente(f.opcoes.semente);
      const ids = new Set(teia.seres.map((s) => s.id));
      if (p.dados.contexto === 'papel') return (p.dados.ids || [p.dados.id]).every((x) => ids.has(x));
      return (p.dados.casos || [p.dados.caso]).every((c) => ids.has(c.remove) && ids.has(c.alvo) && c.remove !== c.alvo && serDe(teia, c.remove).tipo !== 'decompositor' && serDe(teia, c.alvo).tipo !== 'decompositor');
    },
  });
  defTeia.codigos = CODIGOS_TEIA;
  // papel lido por Manual.biologia (método independente do usado na resolução)
  function papelDe(teia, id) {
    const r = Bio().papelNaTeia(teia, id);
    if (r.papel === 'produtor' || r.papel === 'decompositor') return r.papel;
    return r.ordens.length === 1 && (r.ordens[0] === 1 || r.ordens[0] === 2) ? PAPEIS[r.ordens[0]] : null;
  }

  // ---------------------------------------------------------------- energia pela regra dos 10 %
  // Produtores no nível 1: os consumidores de k.ª ordem estão no nível k + 1 e recebem 10 % por cada uma das k passagens
  // (Manual.biologia.energiaNivel). A verificação multiplica passo a passo, em vez de usar a potência.
  const ENERGIAS = [1000, 2000, 5000, 10000, 20000, 50000, 100000];
  const pct = () => Math.round(DB().eficienciaTrofica * 100);
  defEnergia();
  function defEnergia() {
    const kj = (v) => milhares(v) + ' kJ';
    const passo = (E, k) => { let x = E; for (let i = 0; i < k; i++) x = Math.round(x * DB().eficienciaTrofica * 1e9) / 1e9; return x; };
    const passoInv = (Ek, k) => { let x = Ek; for (let i = 0; i < k; i++) x = Math.round((x / DB().eficienciaTrofica) * 1e9) / 1e9; return x; };
    registar({
      subtema: 'ecossistemas', tipo: 'energia', nome: 'Energia que chega a um nível trófico (regra dos 10 %)', formatos: ['numerica'], contextos: ['direta', 'inversa'],
      codigos: ['tirou_10_por_cento_em_vez_de_passar_10_por_cento', 'contou_uma_passagem_so', 'contou_uma_passagem_a_mais'],
      gerar(semente, { formato, contexto, rng }) {
        return tentar(() => {
          const E = escolher(rng, ENERGIAS);
          const k = inteiro(rng, 1, 3);
          const Ek = Bio().energiaNivel(E, k + 1);
          const P = pct();
          const ordem = k + '.ª ordem';
          const passagens = k === 1 ? 'uma passagem' : k + ' passagens';
          const erros = [];
          let enunciado, resposta, resolucao, verificacao, dados;
          const linhas = [];
          let x = E;
          for (let i = 1; i <= k; i++) { const y = Bio().energiaNivel(E, i + 1); linhas.push('Consumidores de ' + i + '.ª ordem: ' + P + ' % de ' + milhares(x) + ' = ' + milhares(y) + ' kJ.'); x = y; }
          if (contexto === 'direta') {
            resposta = Ek;
            enunciado = 'Os produtores de um ecossistema fixaram ' + kj(E) + ' de energia. Se só passam cerca de ' + P + ' % de cada nível para o seguinte (a regra dos ' + P + ' %, uma aproximação), quanta energia chega aos consumidores de ' + ordem + '? Dá a resposta em kJ.';
            resolucao = [
              { passo: 'Contar as passagens', porque: 'Os produtores são o nível 1. Os consumidores de ' + ordem + ' ficam ' + passagens + ' acima deles, e em cada passagem fica só cerca de ' + P + ' % da energia.' },
              { passo: 'Calcular nível a nível', porque: 'A energia passa de ' + milhares(E) + ' kJ nos produtores para ' + milhares(Ek) + ' kJ nos consumidores de ' + ordem + '. ' + linhas.join(' '), calculo: A.tex(E) + '\\ ' + txt('kJ') + ' \\times 0{,}1^{' + k + '} = ' + A.tex(Ek) + '\\ ' + txt('kJ') },
            ];
            const aMenos = Bio().energiaNivel(E, k);
            const aMais = Bio().energiaNivel(E, k + 2);
            const tirou = Math.round(E * Math.pow(1 - DB().eficienciaTrofica, k) * 1e9) / 1e9;
            erros.push({ codigo: 'tirou_10_por_cento_em_vez_de_passar_10_por_cento', valor: tirou, explicacao: 'Respondeste ' + numTxt(tirou) + ' kJ: tiraste ' + P + ' % em cada passagem, em vez de passares só ' + P + ' %. Em cada nível passam ' + P + ' % da energia: ' + milhares(E) + ' kJ → ' + milhares(Ek) + ' kJ.' });
            erros.push({ codigo: 'contou_uma_passagem_so', valor: aMenos, explicacao: 'Respondeste ' + numTxt(aMenos) + ' kJ: ' + (k === 1 ? 'não contaste nenhuma passagem' : 'contaste só ' + (k - 1) + (k === 2 ? ' passagem' : ' passagens')) + '. Os consumidores de ' + ordem + ' estão ' + passagens + ' acima dos produtores: ' + milhares(Ek) + ' kJ.' });
            erros.push({ codigo: 'contou_uma_passagem_a_mais', valor: aMais, explicacao: 'Respondeste ' + numTxt(aMais) + ' kJ: contaste ' + (k + 1) + (k === 0 ? ' passagem' : ' passagens') + ', uma a mais. Os consumidores de ' + ordem + ' estão só ' + passagens + ' acima dos produtores: ' + milhares(Ek) + ' kJ.' });
            verificacao = { passo: 'Multiplicar por 0,1, uma passagem de cada vez', calculo: A.tex(E) + '\\ ' + txt('kJ') + (k >= 1 ? ' \\to ' + A.tex(passo(E, 1)) : '') + (k >= 2 ? ' \\to ' + A.tex(passo(E, 2)) : '') + (k >= 3 ? ' \\to ' + A.tex(passo(E, 3)) : ''), valor: passo(E, k) };
            dados = { contexto, E, k, Ek };
          } else {
            resposta = E;
            enunciado = 'Os consumidores de ' + ordem + ' de um ecossistema recebem ' + kj(Ek) + ' de energia. Se só passam cerca de ' + P + ' % de cada nível para o seguinte (a regra dos ' + P + ' %, uma aproximação), quanta energia fixaram os produtores? Dá a resposta em kJ.';
            resolucao = [
              { passo: 'Contar as passagens', porque: 'Os produtores são o nível 1. Os consumidores de ' + ordem + ' ficam ' + passagens + ' acima deles, e em cada passagem passa só cerca de ' + P + ' % da energia: dos consumidores para os produtores (de cima para baixo) multiplica-se por 10 em cada passagem.' },
              { passo: 'Calcular nível a nível', porque: 'Os produtores fixaram ' + milhares(E) + ' kJ, dos quais chegam ' + milhares(Ek) + ' kJ aos consumidores de ' + ordem + '. ' + linhas.join(' '), calculo: A.tex(Ek) + '\\ ' + txt('kJ') + ' \\times 10^{' + k + '} = ' + A.tex(E) + '\\ ' + txt('kJ') },
            ];
            const aMenos = Math.round(Ek * Math.pow(10, k - 1) * 1e9) / 1e9;
            const aMais = Math.round(Ek * Math.pow(10, k + 1) * 1e9) / 1e9;
            erros.push({ codigo: 'contou_uma_passagem_so', valor: aMenos, explicacao: 'Respondeste ' + numTxt(aMenos) + ' kJ: ' + (k === 1 ? 'não contaste nenhuma passagem' : 'contaste só ' + (k - 1) + (k === 2 ? ' passagem' : ' passagens')) + '. Os consumidores de ' + ordem + ' estão ' + passagens + ' acima dos produtores: ' + milhares(E) + ' kJ.' });
            erros.push({ codigo: 'contou_uma_passagem_a_mais', valor: aMais, explicacao: 'Respondeste ' + numTxt(aMais) + ' kJ: contaste ' + (k + 1) + ' passagens, uma a mais. Os consumidores de ' + ordem + ' estão só ' + passagens + ' acima dos produtores: ' + milhares(E) + ' kJ.' });
            verificacao = { passo: 'Dividir por 0,1, uma passagem de cada vez', calculo: A.tex(Ek) + '\\ ' + txt('kJ') + (k >= 1 ? ' \\to ' + A.tex(passoInv(Ek, 1)) : '') + (k >= 2 ? ' \\to ' + A.tex(passoInv(Ek, 2)) : '') + (k >= 3 ? ' \\to ' + A.tex(passoInv(Ek, 3)) : ''), valor: passoInv(Ek, k) };
            dados = { contexto, E, k, Ek };
          }
          return A.fechar(rng, formato, { enunciado, resolucao, dados }, { resposta, toleranciaRelativa: 0.01, unidade: 'kJ', erros, verificacao });
        });
      },
      verificarIndependente(p) {
        const { E, k, contexto } = p.dados;
        return A.confere(p, contexto === 'direta' ? passo(E, k) : passoInv(passo(E, k), k));
      },
      limites(p) {
        const { E, k } = p.dados;
        return ENERGIAS.includes(E) && [1, 2, 3].includes(k);
      },
    });
  }

  // ================================================================ conservacao
  // ---------------------------------------------------------------- ameaça principal num caso real
  // Cada caso real tem a ameaça principal dada pela fonte (mecanismo: o que acontece, de que se deduz a ameaça). A
  // classificação em cinco ameaças é a da página «Biodiversidade, extinção e conservação». As fontes são organizações que
  // descrevem cada caso (fontes escritas em cada caso; não foram reverificadas).
  const AMEACAS_ART = { retira: 'a sobre-exploração', introduzida: 'as espécies invasoras', habitat: 'a destruição do habitat', contaminante: 'a poluição', clima: 'as alterações climáticas' };
  const caso = (id, texto, mecanismo, certo, errado, prova, fonte) => ({ id, texto, mecanismo, certo: AMEACAS_ART[certo], errado: AMEACAS_ART[errado], prova, fonte });
  const AMEACAS = [
    caso('bacalhau-terra-nova', 'o bacalhau-do-atlântico nos Grandes Bancos da Terra Nova, onde durante décadas se pescou muito mais bacalhau do que a população conseguia repor', 'retira', 'retira', 'introduzida', 'Pescou-se mais bacalhau do que a população repunha', 'Fisheries and Oceans Canada, colapso do bacalhau-do-atlântico no Norte'),
    caso('baleia-azul-caca', 'a baleia-azul, caçada em grande número no século XX até restarem poucas', 'retira', 'retira', 'introduzida', 'Caçaram-se mais baleias do que as populações conseguiam repor', 'NOAA Fisheries, ficha da baleia-azul (fisheries.noaa.gov)'),
    caso('vespa-asiatica', 'a vespa-asiática, levada por acidente da Ásia para a Europa, que hoje caça abelhas em colmeias portuguesas', 'introduzida', 'introduzida', 'retira', 'A vespa foi levada para fora da sua área natural e espalha-se à custa das espécies nativas', 'ICNF, espécies exóticas invasoras em Portugal (icnf.pt)'),
    caso('cobra-guam', 'a cobra-castanha-arbórea, chegada por acidente à ilha de Guam, que comeu quase todas as aves da floresta', 'introduzida', 'introduzida', 'retira', 'A cobra foi levada para fora da sua área natural e comeu as espécies nativas', 'USGS, brown treesnake (usgs.gov)'),
    caso('orangotango-borneu', 'o orangotango de Bornéu, cuja floresta é cortada para dar lugar a plantações de palmeira-de-óleo', 'habitat', 'habitat', 'contaminante', 'A floresta onde vive é cortada e o habitat desaparece', 'UICN, ficha do orangotango-de-Bornéu (iucnredlist.org)'),
    caso('lobo-estradas', 'o lobo-ibérico, no Norte de Portugal, com o seu território cortado por estradas e urbanizações que isolam as alcateias', 'habitat', 'habitat', 'contaminante', 'O território é cortado em manchas isoladas pelas estradas', 'ICNF, conservação do lobo-ibérico em Portugal (icnf.pt)'),
    caso('petroleiro-galiza', 'um petroleiro que se partiu ao largo da Galiza e cobriu de petróleo as aves marinhas da costa', 'contaminante', 'contaminante', 'habitat', 'O petróleo derramado contamina a água e as aves', 'CEDRE, acidente do petroleiro Prestige (wwz.cedre.fr)'),
    caso('falcao-ddt', 'o falcão-peregrino, cujos ovos tinham a casca tão fina, por causa de um inseticida, o DDT, que se partiam quando as aves os chocavam', 'contaminante', 'contaminante', 'habitat', 'O inseticida acumulou-se na cadeia alimentar e prejudicou a reprodução', 'US Fish and Wildlife Service, recuperação do falcão-peregrino (fws.gov)'),
    caso('lince-retalhado', 'o lince-ibérico, cujo território de mato mediterrânico foi retalhado por estradas, barragens e campos agrícolas', 'habitat', 'habitat', 'clima', 'O habitat desapareceu ou ficou cortado em manchas isoladas', 'ICNF e projeto LIFE Iberlince (iberlince.eu)'),
    caso('mata-atlantica', 'a Mata Atlântica do Brasil, da qual resta uma pequena parte, em manchas pequenas e separadas, onde antes havia floresta contínua', 'habitat', 'habitat', 'clima', 'A floresta foi destruída e restam manchas isoladas', 'SOS Mata Atlântica (sosma.org.br)'),
    caso('corais-branqueados', 'os corais da Grande Barreira de Coral, que branqueiam quando a água do mar aquece demasiado', 'clima', 'clima', 'habitat', 'A água aquece mais depressa do que os corais se conseguem adaptar', 'Great Barrier Reef Marine Park Authority (gbrmpa.gov.au) e NOAA Coral Reef Watch'),
    caso('pinguim-gelo', 'o pinguim-imperador, que cria sobre o gelo marinho da Antártida, que se parte cada vez mais cedo, com o aquecimento', 'clima', 'clima', 'habitat', 'O clima aquece e o gelo onde cria desaparece cada vez mais cedo', 'UICN, ficha do pinguim-imperador (iucnredlist.org)'),
  ];
  const ameacaDe = (s) => AMEACAS_ART[s.mecanismo];
  const EXPLICA_AMEACA = {
    'a sobre-exploração': 'Retiram-se da natureza mais indivíduos do que a população consegue repor: é sobre-exploração.',
    'as espécies invasoras': 'Uma espécie levada pelo ser humano para fora da sua área natural espalha-se e prejudica as nativas: é uma espécie invasora.',
    'a destruição do habitat': 'O habitat desaparece ou é cortado em manchas pequenas e isoladas: é a destruição e fragmentação do habitat.',
    'a poluição': 'Uma substância que contamina o ambiente prejudica os seres vivos e acumula-se nas cadeias alimentares: é poluição.',
    'as alterações climáticas': 'O clima muda mais depressa do que a espécie se consegue adaptar ou deslocar: são as alterações climáticas.',
  };

  registarGrelha({
    subtema: 'conservacao', tipo: 'ameaca', nome: 'Ameaça principal à biodiversidade num caso real',
    situacoes: () => AMEACAS,
    criterio: () => ({ passo: 'Lembrar as ameaças antrópicas', porque: 'A **destruição e fragmentação de habitats** faz o habitat desaparecer ou cortá-lo em manchas isoladas. As **espécies invasoras** são levadas para fora da sua área natural e prejudicam as nativas. A **sobre-exploração** é retirar mais indivíduos do que a população repõe. A **poluição** contamina a água, o solo e o ar. As **alterações climáticas** mudam o clima mais depressa do que as espécies se adaptam.' }),
    explica: (ctx, s) => s.prova + '. ' + EXPLICA_AMEACA[s.certo],
    enunciado2: (ctx, s1, s2) => 'Considera dois casos reais. O primeiro é ' + s1.texto + '. O segundo é ' + s2.texto + '. Qual é a ameaça principal em cada um?',
    enunciado1: (ctx, s) => 'Considera este caso real: ' + s.texto + '. ',
    frase: (ctx, s, v) => 'A ameaça principal é ' + v + '.',
    molde: (ctx, a, b) => 'No primeiro caso, a ameaça principal é ' + a + '; no segundo caso, é ' + b + '.',
    parte: (ctx, k, s) => 'No ' + ORD[k] + ' caso, a ameaça principal é ' + s.certo + ', não ' + s.errado + '. ' + s.prova + '. ' + EXPLICA_AMEACA[s.certo],
    codigo: (ctx, s) => codigoPar(s.certo.replace(/^(a|as) /, ''), s.errado.replace(/^(a|as) /, ''), { 'destruição do habitat>poluição': 'fragmentacao_como_poluicao' }),
    duplo: 'errou_as_duas_ameacas',
    verificar: (ctx, s) => ameacaDe(s),
    passoVer: () => 'Ver o que acontece à espécie (retirada, introdução, contaminação, perda do habitat ou mudança do clima)',
    calc: (ctx, s) => txt({ retira: 'retiram-se indivíduos', introduzida: 'espécie introduzida', habitat: 'habitat perdido ou cortado', contaminante: 'substância contaminante', clima: 'clima a mudar' }[s.mecanismo]) + ' \\Rightarrow ' + txt(ameacaDe(s).replace(/^(a|as) /, '')),
  });

  // ---------------------------------------------------------------- conservação in situ ou ex situ
  // in situ = no habitat natural (áreas protegidas, Rede Natura 2000, leis, controlo de invasoras); ex situ = fora dele
  // (bancos de sementes, jardins botânicos e zoológicos, reprodução em cativeiro). tipo: reserva ou rede (códigos do
  // mini-quiz da página).
  const estrat = (id, regiao, texto, onde, tipo, fonte) => ({ id, lugar: regiao === 'Portugal' ? 'Portugal' : 'fora de Portugal', texto, onde, tipo, certo: onde === 'no-habitat' ? 'in situ' : 'ex situ', errado: onde === 'no-habitat' ? 'ex situ' : 'in situ', fonte });
  const ESTRATEGIAS = [
    estrat('pnpg', 'Portugal', 'a criação do Parque Nacional da Peneda-Gerês, que protege os habitats, as plantas e os animais que lá vivem', 'no-habitat', 'reserva', 'ICNF, Parque Nacional da Peneda-Gerês (icnf.pt)'),
    estrat('estuario-tejo', 'Portugal', 'a criação da Reserva Natural do Estuário do Tejo, onde as aves aquáticas continuam a viver e a alimentar-se', 'no-habitat', 'reserva', 'ICNF, Reserva Natural do Estuário do Tejo (icnf.pt)'),
    estrat('arrabida-rn2000', 'Portugal', 'a integração da serra da Arrábida na Rede Natura 2000, que abrange os seus habitats, as suas plantas e os seus animais', 'no-habitat', 'rede', 'ICNF, Rede Natura 2000 (icnf.pt)'),
    estrat('donana', 'Europa', 'o Parque Nacional de Doñana, em Espanha, que protege a mata e as dunas onde vive o lince-ibérico', 'no-habitat', 'reserva', 'Ministerio para la Transición Ecológica de España, Parque Nacional de Doñana (miteco.gob.es)'),
    estrat('bialowieza', 'Europa', 'o Parque Nacional de Białowieża, na Polónia, que protege a floresta primitiva onde vive o bisonte-europeu', 'no-habitat', 'reserva', 'UNESCO, Białowieża Forest (whc.unesco.org)'),
    estrat('yellowstone', 'América', 'o Parque Nacional de Yellowstone, nos Estados Unidos, onde os lobos, os bisontes e as plantas dos prados vivem em liberdade', 'no-habitat', 'reserva', 'National Park Service, Yellowstone (nps.gov)'),
    estrat('bpgv', 'Portugal', 'o Banco Português de Germoplasma Vegetal, em Braga, que protege, no frio, sementes de variedades de plantas portuguesas', 'fora-do-habitat', 'banco', 'INIAV, Banco Português de Germoplasma Vegetal (iniav.pt)'),
    estrat('jb-coimbra', 'Portugal', 'o Jardim Botânico da Universidade de Coimbra, que cultiva plantas raras fora do seu habitat natural', 'fora-do-habitat', 'jardim', 'Universidade de Coimbra, Jardim Botânico (uc.pt/jardimbotanico)'),
    estrat('silves', 'Portugal', 'o Centro Nacional de Reprodução do Lince-Ibérico, em Silves, que protege linces criados em recintos, para reforçar as populações', 'fora-do-habitat', 'cativeiro', 'ICNF e projeto LIFE Iberlince (iberlince.eu)'),
    estrat('svalbard', 'Europa', 'o cofre de sementes de Svalbard, na Noruega, onde se guardam, no frio, sementes de plantas cultivadas de todo o mundo', 'fora-do-habitat', 'banco', 'Crop Trust, Svalbard Global Seed Vault (seedvault.no)'),
    estrat('kew-msb', 'Europa', 'o Millennium Seed Bank, em Inglaterra, que guarda sementes de milhares de espécies selvagens', 'fora-do-habitat', 'banco', 'Royal Botanic Gardens, Kew, Millennium Seed Bank (kew.org)'),
    estrat('condor-zoo', 'América', 'a criação de condores-da-Califórnia em centros de reprodução, que os protegem, a partir dos últimos indivíduos recolhidos', 'fora-do-habitat', 'cativeiro', 'San Diego Zoo Wildlife Alliance (sandiegozoo.org)'),
  ];
  const estrategiaDe = (s) => (s.onde === 'no-habitat' ? 'in situ' : 'ex situ');
  const CODIGO_ESTRATEGIA = (s) => (s.certo === 'ex situ' ? 'trocou_in_situ_com_ex_situ' : s.tipo === 'rede' ? 'rede_natura_como_ex_situ' : 'reserva_natural_como_ex_situ');
  const EXPLICA_ESTRATEGIA = (s) => (s.certo === 'in situ'
    ? 'Protege as espécies no seu habitat natural, e com ele todo o ecossistema: é conservação in situ.'
    : 'Guarda ou cria as espécies fora do seu habitat natural: é conservação ex situ.');

  registarGrelha({
    subtema: 'conservacao', tipo: 'estrategia', nome: 'Conservação in situ ou ex situ',
    situacoes: () => ESTRATEGIAS,
    criterio: () => ({ passo: 'Lembrar a diferença', porque: 'A conservação **in situ** (no local) protege as espécies no seu habitat natural, e com ele todo o ecossistema: áreas protegidas, Rede Natura 2000, leis de proteção e controlo de espécies invasoras. A conservação **ex situ** (fora do local) protege as espécies fora do seu habitat, como apoio: bancos de sementes, jardins botânicos e zoológicos e reprodução em cativeiro.' }),
    explica: (ctx, s) => EXPLICA_ESTRATEGIA(s),
    enunciado2: (ctx, s1, s2) => 'Considera duas medidas de conservação. A primeira é ' + s1.texto + '; a segunda é ' + s2.texto + '. De que tipo é cada uma?',
    enunciado1: (ctx, s) => 'Considera esta medida de conservação: ' + s.texto + '. ',
    frase: (ctx, s, v) => 'É conservação ' + v + '.',
    molde: (ctx, a, b) => 'A primeira medida é conservação ' + a + '; a segunda, conservação ' + b + '.',
    parte: (ctx, k, s) => 'A ' + ORDF[k] + ' medida é conservação ' + s.certo + ', não ' + s.errado + '. ' + EXPLICA_ESTRATEGIA(s),
    codigo: (ctx, s) => CODIGO_ESTRATEGIA(s),
    duplo: 'trocou_in_situ_com_ex_situ',
    verificar: (ctx, s) => estrategiaDe(s),
    passoVer: () => 'Ver se a espécie é protegida no seu habitat natural ou fora dele',
    calc: (ctx, s) => txt(s.onde === 'no-habitat' ? 'no habitat natural' : 'fora do habitat') + ' \\Rightarrow ' + txt(estrategiaDe(s)),
  });

  // ---------------------------------------------------------------- nível de biodiversidade
  // Genética: variedade de genes dentro de uma espécie, de uma população para a outra e entre indivíduos; específica: número
  // de espécies de uma área e abundância de cada uma; de ecossistemas: variedade de ecossistemas e de habitats de uma região.
  const FONTE_BIO = 'Convenção sobre a Diversidade Biológica (cbd.int), definição de diversidade biológica; página «Biodiversidade, extinção e conservação» (conteudos/bg/biodiversidade.js)';
  const nbio = (id, texto, mede, certo, errado) => ({ id, texto, mede, certo, errado, fonte: FONTE_BIO });
  const NIVEIS_BIO = [
    nbio('sobreiros-seca', 'as diferenças entre os sobreiros de um montado nos genes que controlam a resistência à seca', 'genes', 'genética', 'específica'),
    nbio('coelhos-gene', 'o número de versões de um gene da cor do pelo, dentro da espécie coelho-bravo, numa serra', 'genes', 'genética', 'específica'),
    nbio('borboletas-prado', 'as espécies de borboletas encontradas num prado ao longo de um ano e a abundância de cada uma', 'especies', 'específica', 'genética'),
    nbio('peixes-lagoa', 'quantas espécies de peixes vivem numa lagoa', 'especies', 'específica', 'genética'),
    nbio('morcegos-serra', 'o número de espécies de morcegos de uma serra', 'especies', 'específica', 'de ecossistemas'),
    nbio('insetos-jardim', 'a lista de todas as espécies de insetos de um jardim', 'especies', 'específica', 'de ecossistemas'),
    nbio('ecossistemas-pais', 'as florestas, os rios, as dunas e as lagoas existentes num país, sem contar as espécies de cada um', 'ecossistemas', 'de ecossistemas', 'específica'),
    nbio('habitats-ilha', 'os habitats de uma ilha: arribas, praias, charnecas e lagoas, sem contar as espécies que lá vivem', 'ecossistemas', 'de ecossistemas', 'específica'),
    nbio('salmao-rios', 'as diferenças no DNA entre as populações da mesma espécie de salmão de dois rios diferentes', 'genes', 'genética', 'de ecossistemas'),
    nbio('macieiras-variedades', 'as muitas variedades de macieira, que diferem nos genes', 'genes', 'genética', 'de ecossistemas'),
    nbio('habitats-costa', 'os habitats de uma costa: sapais, recifes e praias de areia', 'ecossistemas', 'de ecossistemas', 'genética'),
    nbio('florestas-regiao', 'os diferentes tipos de floresta e de pântano de uma região', 'ecossistemas', 'de ecossistemas', 'genética'),
  ];
  const nivelBioDe = (s) => ({ genes: 'genética', especies: 'específica', ecossistemas: 'de ecossistemas' })[s.mede];
  const EXPLICA_NBIO = {
    'genética': 'Compara versões dos genes dentro de uma espécie, entre indivíduos ou entre populações: é biodiversidade genética.',
    'específica': 'Conta as espécies de uma área e a abundância de cada uma: é biodiversidade específica.',
    'de ecossistemas': 'Compara os ecossistemas e os habitats de uma região: é biodiversidade de ecossistemas.',
  };

  registarGrelha({
    subtema: 'conservacao', tipo: 'nivel', nome: 'Nível de biodiversidade em causa (genética, específica, de ecossistemas)',
    situacoes: () => NIVEIS_BIO,
    criterio: () => ({ passo: 'Lembrar os três níveis', porque: 'A biodiversidade **genética** é a variedade de genes dentro de uma espécie, de uma população para a outra e entre indivíduos. A **específica** é o número de espécies de uma área e a abundância de cada uma. A **de ecossistemas** é a variedade de ecossistemas e de habitats de uma região.' }),
    explica: (ctx, s) => EXPLICA_NBIO[s.certo],
    enunciado2: (ctx, s1, s2) => 'Considera dois estudos. O primeiro mede ' + s1.texto + '; o segundo mede ' + s2.texto + '. A que nível de biodiversidade corresponde cada um?',
    enunciado1: (ctx, s) => 'Um estudo mede ' + s.texto + '. ',
    frase: (ctx, s, v) => 'É um estudo de biodiversidade ' + v + '.',
    molde: (ctx, a, b) => 'O primeiro estudo é de biodiversidade ' + a + '; o segundo, de biodiversidade ' + b + '.',
    parte: (ctx, k, s) => 'O ' + ORD[k] + ' estudo é de biodiversidade ' + s.certo + ', não ' + s.errado + '. ' + EXPLICA_NBIO[s.certo],
    codigo: (ctx, s) => codigoPar(s.certo, s.errado, {
      'genética>específica': 'biodiversidade_genetica_como_especifica', 'genética>de ecossistemas': 'biodiversidade_genetica_como_de_ecossistemas',
    }),
    duplo: 'errou_os_dois_niveis_de_biodiversidade',
    verificar: (ctx, s) => nivelBioDe(s),
    passoVer: () => 'Ver o que se mede (genes, espécies ou ecossistemas e habitats)',
    calc: (ctx, s) => txt({ genes: 'mede genes', especies: 'mede espécies', ecossistemas: 'mede ecossistemas' }[s.mede]) + ' \\Rightarrow ' + txt(nivelBioDe(s)),
  });

  // ---------------------------------------------------------------- categoria de ameaça (Lista Vermelha, spec §9)
  // Só espécies de Manual.dadosBiologia.listaVermelha com verificado: true; cada item diz a escala (ambito: «globalmente» ou
  // «em Portugal…») e não traz anos nem os critérios numéricos da UICN: a categoria vem só da descrição qualitativa
  // (Manual.dadosBiologia.listaVermelha.categorias[].descricao). A verificação (regra 5) acha a categoria pela descrição citada
  // no texto, em vez de usar o campo sigla de cada espécie.
  const ART_ESPECIE = { 'lobo-ibérico': 'o lobo-ibérico', 'foca-monge-do-mediterrâneo': 'a foca-monge-do-mediterrâneo', 'dodó': 'o dodó', 'martim-pescador-de-Guam': 'o martim-pescador-de-Guam', 'condor-da-Califórnia': 'o condor-da-Califórnia', 'baleia-azul': 'a baleia-azul', 'panda-gigante': 'o panda-gigante', jaguar: 'o jaguar' };
  // estas categorias vêm de dois sítios: a categoria da espécie e a descrição; para ter pares nos dois sentidos, o jaguar (NT)
  // confunde-se com a pouco preocupante e a descrição de NT com a vulnerável
  let cacheCategorias = null;
  function categoriasCorpus() {
    if (cacheCategorias) return cacheCategorias;
    const L = DB().listaVermelha;
    const cat = (sigla) => L.categorias.find((c) => c.sigla === sigla);
    const r = [];
    const confusao = { EX: 'EW', EW: 'EX', CR: 'EN', EN: 'CR', VU: 'NT', NT: 'VU' };
    for (const s of ['EX', 'EW', 'CR', 'EN', 'VU', 'NT']) {
      r.push({ id: 'desc-' + s, texto: 'uma espécie com a descrição «' + cat(s).descricao + '»', certo: cat(s).nome, errado: cat(confusao[s]).nome, fonte: 'Manual.dadosBiologia.listaVermelha.categorias (descrição qualitativa da UICN, iucnredlist.org)' });
    }
    r.push({ id: 'desc-LC', texto: 'uma espécie com a descrição «' + cat('LC').descricao + '»', certo: cat('LC').nome, errado: cat('NT').nome, fonte: 'Manual.dadosBiologia.listaVermelha.categorias (descrição qualitativa da UICN, iucnredlist.org)' });
    for (const e of L.especies.filter((x) => x.verificado === true)) {
      const errado = e.categoria === 'NT' ? 'LC' : confusao[e.categoria];
      r.push({
        id: 'esp-' + e.nome, especie: e.nome,
        texto: ART_ESPECIE[e.nome] + ' tem, ' + e.ambito + ', a descrição «' + cat(e.categoria).descricao + '»',
        certo: cat(e.categoria).nome, errado: cat(errado).nome, fonte: e.fonte + '; ' + (e.escala === 'global' ? 'Lista Vermelha da UICN (iucnredlist.org)' : 'Livro Vermelho') + ', estatuto verificado em 2026-12-03',
      });
    }
    return (cacheCategorias = r);
  }
  const categoriaPelaDescricao = (s) => (DB().listaVermelha.categorias.find((c) => s.texto.includes('«' + c.descricao + '»')) || {}).nome;
  const EXPLICA_CATEGORIA = (s) => {
    const c = DB().listaVermelha.categorias.find((x) => x.nome === s.certo);
    return 'A descrição «' + c.descricao + '» é a da categoria «' + c.nome + '» (' + c.sigla + ').';
  };
  const VER_ESCALA = 'Diz sempre a escala: o estatuto de uma espécie é avaliado num território, globalmente (UICN) ou em Portugal (Livro Vermelho).';

  registarGrelha({
    subtema: 'conservacao', tipo: 'categoria', excluirPar: (a, b) => [a.id, b.id].sort().join() === 'desc-LC,esp-jaguar', // com este par sairia a opção «pouco preocupante, pouco preocupante», sempre errada
    nome: 'Categoria de ameaça (Lista Vermelha) a partir de uma descrição',
    situacoes: () => categoriasCorpus(),
    criterio: () => ({ passo: 'Lembrar as categorias', porque: 'A Lista Vermelha descreve o risco de extinção em categorias, da mais para a menos grave: **extinta**, **extinta na natureza** (só sobrevive em cativeiro ou fora da sua área natural), **criticamente em perigo** (risco extremamente elevado), **em perigo** (risco muito elevado), **vulnerável** (risco elevado), **quase ameaçada** e **pouco preocupante**. ' + VER_ESCALA }),
    explica: (ctx, s) => EXPLICA_CATEGORIA(s),
    enunciado2: (ctx, s1, s2) => 'Considera dois casos. No primeiro, ' + s1.texto + '. No segundo, ' + s2.texto + '. Em que categoria de ameaça fica cada espécie?',
    enunciado1: (ctx, s) => 'Considera ' + s.texto + '. ',
    frase: (ctx, s, v) => 'Esta espécie fica na categoria «' + v + '».',
    molde: (ctx, a, b) => 'No primeiro caso, a espécie descrita está na categoria «' + a + '»; no segundo caso, está na categoria «' + b + '».',
    parte: (ctx, k, s) => 'No ' + ORD[k] + ' caso, a espécie está na categoria «' + s.certo + '», não «' + s.errado + '». ' + EXPLICA_CATEGORIA(s),
    codigo: (ctx, s) => codigoPar(s.certo, s.errado),
    duplo: 'errou_as_duas_categorias',
    verificar: (ctx, s) => categoriaPelaDescricao(s),
    passoVer: () => 'Procurar a descrição citada na tabela das categorias da Lista Vermelha',
    calc: (ctx, s) => txt(categoriaPelaDescricao(s)),
  });

  // ================================================================ celulas
  // ---------------------------------------------------------------- tipo de célula pelas estruturas observadas
  // Definições da página: procariótica = sem núcleo (DNA no nucleoide) e sem organelos membranares, com parede de
  // peptidoglicano; eucariótica = DNA num núcleo; vegetal = parede de celulose; fungo = parede de quitina; animal = sem parede.
  // nucleo: tem núcleo com invólucro; parede: composição da parede celular (null se não tem).
  const FONTE_TIPO = 'Campbell Biology (Urry et al.), cap. 6; quadro «Célula procariótica e eucariótica» da página «Células e organelos» (conteudos/bg/biodiversidade.js)';
  const cel = (id, texto, certo, errado, nucleo, parede) => ({ id, texto, certo, errado, nucleo, parede, fonte: FONTE_TIPO });
  const CELULAS = [
    cel('bacteria-parede', 'uma célula de 2 µm, com parede de peptidoglicano, sem núcleo e sem organelos membranares, com o DNA solto no citoplasma', 'procariótica', 'vegetal', false, 'peptidoglicano'),
    cel('bacteria-flagelo', 'uma célula de 1 µm, alongada e com um flagelo, com parede de peptidoglicano e o DNA circular numa região sem invólucro', 'procariótica', 'vegetal', false, 'peptidoglicano'),
    cel('folha-elodea', 'uma célula de uma folha de elódea, com parede de celulose, núcleo e muitos cloroplastos', 'vegetal', 'procariótica', true, 'celulose'),
    cel('epiderme-cebola', 'uma célula da epiderme de cebola, com parede de celulose, núcleo e um vacúolo grande, sem cloroplastos', 'vegetal', 'procariótica', true, 'celulose'),
    cel('levedura-quitina', 'uma célula de levedura, com 5 µm, com núcleo e parede de glícidos (glucanos e quitina), sem cloroplastos', 'de fungo', 'vegetal', true, 'glícidos (glucanos e quitina)'),
    cel('hifa-cogumelo', 'uma célula da hifa de um cogumelo, sem cloroplastos, com núcleo e parede de quitina', 'de fungo', 'vegetal', true, 'quitina'),
    cel('raiz-cenoura', 'uma célula de uma raiz de cenoura, com parede de celulose, núcleo e um vacúolo grande, sem cloroplastos', 'vegetal', 'de fungo', true, 'celulose'),
    cel('folha-cana', 'uma célula do parênquima de uma folha de cana-de-açúcar, com parede de celulose, núcleo e cloroplastos', 'vegetal', 'de fungo', true, 'celulose'),
    cel('mucosa-bucal', 'uma célula da mucosa da bochecha, achatada, com núcleo, sem parede e sem cloroplastos', 'animal', 'de fungo', true, null),
    cel('glóbulo-branco', 'um glóbulo branco, com 12 µm, com núcleo, sem parede e sem cloroplastos', 'animal', 'de fungo', true, null),
    cel('bolor-pao', 'uma célula de um bolor do pão, com núcleo e parede de quitina, sem cloroplastos', 'de fungo', 'animal', true, 'quitina'),
    cel('levedura-pao', 'uma célula de levedura do pão, que se alimenta de açúcares, com núcleo e parede de glícidos (glucanos e quitina), sem cloroplastos', 'de fungo', 'animal', true, 'glícidos (glucanos e quitina)'),
  ];
  const ART_TIPO = { 'procariótica': 'uma célula procariótica', animal: 'uma célula animal', vegetal: 'uma célula vegetal', 'de fungo': 'uma célula de fungo' };
  const tipoCelulaDe = (s) => (!s.nucleo ? 'procariótica' : s.parede === 'celulose' ? 'vegetal' : /quitina/.test(s.parede || '') ? 'de fungo' : 'animal');
  const CODIGOS_TIPO = {
    'procariótica>vegetal': 'procariotica_como_vegetal', 'vegetal>procariótica': 'vegetal_como_procariotica',
    'de fungo>vegetal': 'fungo_como_celula_vegetal', 'vegetal>de fungo': 'vegetal_como_celula_de_fungo',
    'animal>de fungo': 'animal_como_celula_de_fungo', 'de fungo>animal': 'fungo_como_celula_animal',
  };
  const EXPLICA_TIPO = (s) => ({
    'procariótica': 'Não tem núcleo (o DNA está solto no citoplasma, num nucleoide sem invólucro) nem organelos membranares: é uma célula procariótica. A parede celular não é só das plantas: as bactérias também a têm, de peptidoglicano.',
    vegetal: 'Tem núcleo e parede de celulose: é uma célula vegetal. Não é preciso ver cloroplastos, que só as células verdes têm.',
    'de fungo': s.parede === 'quitina' ? 'Tem núcleo e parede de quitina, sem cloroplastos: é uma célula de fungo. A parede celular não é só das plantas: os fungos também a têm, de quitina.'
      : 'Tem núcleo e parede de glícidos (glucanos e quitina), sem cloroplastos: é uma célula de fungo, porque a quitina é a parede dos fungos. A parede celular não é só das plantas: os fungos também a têm.',
    animal: 'Tem núcleo e não tem parede nem cloroplastos: é uma célula animal.',
  })[s.certo];

  registarGrelha({
    subtema: 'celulas', tipo: 'tipo', nome: 'Tipo de célula pelas estruturas observadas',
    situacoes: () => CELULAS,
    criterio: () => ({ passo: 'Lembrar as diferenças', porque: 'A célula **procariótica** (bactérias) não tem núcleo (o DNA está no nucleoide, sem invólucro) nem organelos membranares, mas tem parede de peptidoglicano. As **eucarióticas** têm núcleo: a célula **vegetal** tem parede de celulose (e vacúolo hídrico, e cloroplastos se for verde), a de **fungo** tem parede de quitina e a **animal** não tem parede.' }),
    explica: (ctx, s) => EXPLICA_TIPO(s),
    enunciado2: (ctx, s1, s2) => 'Ao observar duas células, vês o seguinte. A primeira é ' + s1.texto + '; a segunda é ' + s2.texto + '. De que tipo é cada uma?',
    enunciado1: (ctx, s) => 'Ao observar uma célula, vês ' + s.texto + '. ',
    frase: (ctx, s, v) => 'É ' + ART_TIPO[v] + '.',
    molde: (ctx, a, b) => 'A primeira é ' + ART_TIPO[a] + '; a segunda, ' + ART_TIPO[b] + '.',
    parte: (ctx, k, s) => 'A ' + ORDF[k] + ' é ' + ART_TIPO[s.certo] + ', não ' + ART_TIPO[s.errado] + '. ' + EXPLICA_TIPO(s),
    codigo: (ctx, s) => CODIGOS_TIPO[s.certo + '>' + s.errado],
    duplo: 'errou_os_dois_tipos_de_celula',
    verificar: (ctx, s) => tipoCelulaDe(s),
    passoVer: () => 'Ver se tem núcleo e de que é a parede celular',
    calc: (ctx, s) => txt((s.nucleo ? 'núcleo' : 'sem núcleo') + ', ' + (s.parede ? 'parede de ' + s.parede : 'sem parede')) + ' \\Rightarrow ' + txt(tipoCelulaDe(s)),
  });

  // ---------------------------------------------------------------- organelo pela função ou pela descrição
  // funcao: a função de que o organelo se deduz (tabela ORGANELOS); membranas: 0, 1 ou 2. Os ribossomas não têm membrana
  // (não são organelos membranares); o RE rugoso tem ribossomas à superfície.
  const FONTE_ORG = 'Quadro «Estrutura, membranas e função» da página «Células e organelos» (conteudos/bg/biodiversidade.js), de Campbell Biology (Urry et al.), cap. 6';
  const ORGANELOS = {
    respiracao: { nome: 'mitocôndria', membranas: 2 }, fotossintese: { nome: 'cloroplasto', membranas: 2 }, empacota: { nome: 'complexo de Golgi', membranas: 1 },
    'proteinas-rugoso': { nome: 'RE rugoso', membranas: 1 }, 'sintese-proteinas': { nome: 'ribossomas', membranas: 0 }, digestao: { nome: 'lisossoma', membranas: 1 },
    'agua-turgescencia': { nome: 'vacúolo hídrico', membranas: 1 },
  };
  const orgel = (id, texto, funcao, errado) => ({ id, texto, funcao, membranas: ORGANELOS[funcao].membranas, certo: ORGANELOS[funcao].nome, errado, fonte: FONTE_ORG });
  const ORGANELOS_CORPUS = [
    orgel('mito-cristas', 'o organelo de duas membranas, a interna com pregas, onde a energia dos nutrientes é libertada na maior parte da respiração aeróbia e guardada em ATP', 'respiracao', 'cloroplasto'),
    orgel('mito-atp', 'o organelo de duas membranas que fornece a maior parte do ATP da célula, e existe em quase todas as células eucarióticas', 'respiracao', 'cloroplasto'),
    orgel('cloro-clorofila', 'o organelo de duas membranas, com clorofila, onde a luz é usada para fabricar matéria orgânica', 'fotossintese', 'mitocôndria'),
    orgel('cloro-verde', 'o organelo verde das células vegetais e de algumas algas, onde ocorre a fotossíntese', 'fotossintese', 'mitocôndria'),
    orgel('golgi-sacos', 'o organelo formado por sacos achatados e empilhados que modifica, armazena e empacota proteínas e lípidos em vesículas, que depois transporta', 'empacota', 'RE rugoso'),
    orgel('golgi-vesiculas', 'o organelo que recebe vesículas com proteínas, as modifica e envia outras vesículas para a membrana ou para o exterior', 'empacota', 'RE rugoso'),
    orgel('re-nucleo', 'a rede de sacos achatados ligada ao invólucro nuclear, com ribossomas à superfície, onde se sintetizam as proteínas e se preparam para sair', 'proteinas-rugoso', 'complexo de Golgi'),
    orgel('re-transporta', 'o organelo ligado ao núcleo que sintetiza proteínas e as transporta para o Golgi, a fim de a célula as usar fora dela', 'proteinas-rugoso', 'complexo de Golgi'),
    orgel('liso-vesicula', 'a vesícula delimitada por uma membrana, cheia de enzimas hidrolíticas, que faz a digestão intracelular', 'digestao', 'vacúolo hídrico'),
    orgel('liso-animal', 'o organelo de uma célula animal que digere partículas e organelos velhos com enzimas', 'digestao', 'vacúolo hídrico'),
    orgel('vacuolo-turgida', 'o organelo, grande numa célula vegetal, que armazena água e substâncias e mantém a célula túrgida', 'agua-turgescencia', 'lisossoma'),
    orgel('vacuolo-cenoura', 'o organelo que ocupa quase todo o centro de uma célula de cenoura e guarda água e açúcares', 'agua-turgescencia', 'lisossoma'),
    orgel('ribo-bacteria', 'os pequenos organelos sem membrana, de RNA e proteínas, onde se faz a síntese de proteínas, livres no citoplasma de uma bactéria', 'sintese-proteinas', 'RE rugoso'),
    orgel('ribo-livres', 'os grânulos sem membrana, de RNA e proteínas, que sintetizam proteínas, livres no citosol de uma célula eucariótica', 'sintese-proteinas', 'RE rugoso'),
    orgel('re-rugoso-aspeto', 'o organelo membranar de aspeto rugoso, por causa dos grânulos que tem à superfície, onde se fabricam as proteínas destinadas a sair da célula', 'proteinas-rugoso', 'ribossomas'),
    orgel('re-sacos', 'o sistema de sacos membranares, coberto de pequenos grânulos, que encaminha as proteínas fabricadas na sua superfície', 'proteinas-rugoso', 'ribossomas'),
  ];
  const PREP_ORG = { 'mitocôndria': 'à mitocôndria', cloroplasto: 'ao cloroplasto', 'complexo de Golgi': 'ao complexo de Golgi', 'RE rugoso': 'ao RE rugoso', ribossomas: 'aos ribossomas', lisossoma: 'ao lisossoma', 'vacúolo hídrico': 'ao vacúolo hídrico' };
  const ART_ORG = { 'mitocôndria': 'a mitocôndria', cloroplasto: 'o cloroplasto', 'complexo de Golgi': 'o complexo de Golgi', 'RE rugoso': 'o RE rugoso', ribossomas: 'os ribossomas', lisossoma: 'o lisossoma', 'vacúolo hídrico': 'o vacúolo hídrico' };
  const organeloDe = (s) => (ORGANELOS[s.funcao] || {}).nome;
  const EXPLICA_ORG = (s) => ({
    'mitocôndria': 'É onde ocorre a maior parte da respiração aeróbia (as etapas depois da glicólise), que liberta a energia dos nutrientes e a guarda em ATP: a mitocôndria, com duas membranas.',
    cloroplasto: 'É onde ocorre a fotossíntese: o cloroplasto, com duas membranas e clorofila.',
    'complexo de Golgi': 'Modifica, armazena e empacota proteínas e lípidos em vesículas: é o complexo de Golgi.',
    'RE rugoso': 'Tem ribossomas à superfície e faz a síntese e o transporte de proteínas: é o RE rugoso.',
    ribossomas: 'Fazem a síntese de proteínas e não têm membrana: não são organelos membranares (o RE rugoso é que tem membranas, com ribossomas à superfície).',
    lisossoma: 'Faz a digestão intracelular, com enzimas hidrolíticas: é o lisossoma.',
    'vacúolo hídrico': 'Armazena água e substâncias e mantém a célula túrgida: é o vacúolo hídrico.',
  })[s.certo];
  const CODIGOS_ORG = { 'ribossomas>RE rugoso': 'ribossomas_como_organelo_membranar', 'RE rugoso>ribossomas': 'reticulo_rugoso_como_ribossomas' };

  registarGrelha({
    subtema: 'celulas', tipo: 'organelo', nome: 'Organelo pela função ou pela descrição',
    situacoes: () => ORGANELOS_CORPUS,
    criterio: () => ({ passo: 'Lembrar a função de cada organelo', porque: 'A **mitocôndria** (duas membranas) é onde ocorre a maior parte da respiração aeróbia (as etapas depois da glicólise). O **cloroplasto** (duas membranas) é onde ocorre a fotossíntese. O **complexo de Golgi** modifica, armazena e empacota proteínas e lípidos. O **RE rugoso** (com ribossomas à superfície) sintetiza e transporta proteínas. Os **ribossomas** fazem a síntese de proteínas e não têm membrana. O **lisossoma** faz a digestão intracelular. O **vacúolo hídrico** armazena água e mantém a célula túrgida.' }),
    explica: (ctx, s) => EXPLICA_ORG(s),
    enunciado2: (ctx, s1, s2) => 'Considera duas descrições. A primeira é ' + s1.texto + '; a segunda é ' + s2.texto + '. A que organelo corresponde cada uma?',
    enunciado1: (ctx, s) => 'Considera esta descrição: ' + s.texto + '. ',
    frase: (ctx, s, v) => 'Corresponde ' + PREP_ORG[v] + '.',
    molde: (ctx, a, b) => 'A primeira descrição corresponde ' + PREP_ORG[a] + '; a segunda, ' + PREP_ORG[b] + '.',
    parte: (ctx, k, s) => 'A ' + ORDF[k] + ' descrição corresponde ' + PREP_ORG[s.certo] + ', não ' + PREP_ORG[s.errado] + '. ' + EXPLICA_ORG(s),
    codigo: (ctx, s) => codigoPar(s.certo, s.errado, CODIGOS_ORG),
    duplo: 'errou_os_dois_organelos',
    verificar: (ctx, s) => organeloDe(s),
    passoVer: () => 'Ver a função do organelo e o número de membranas',
    calc: (ctx, s) => txt(s.membranas + (s.membranas === 1 ? ' membrana' : ' membranas') + ', ' + s.funcao.replace(/-/g, ' ')) + ' \\Rightarrow ' + txt(organeloDe(s)),
  });

  // ---------------------------------------------------------------- ampliação total e dimensão real (microscópio)
  // A imagem mede-se em mm e a dimensão real dá-se em µm: ampliação total = ocular × objetiva; dimensão real (µm) = imagem
  // (mm) × 1000 ÷ ampliação (Manual.biologia.ampliacaoTotal e dimensaoRealUm). A verificação usa o modelo direto: a imagem de
  // uma célula de dimensão real r (µm) mede r × ampliação ÷ 1000 mm. Dimensões reais de Manual.dadosBiologia.dimensoes (µm).
  const CELULAS_MOC = [
    { chave: 'bacteria', texto: 'uma bactéria' },
    { chave: 'celulaAnimal', texto: 'uma célula animal' },
    { chave: 'celulaVegetal', texto: 'uma célula vegetal' },
  ];
  const OBJETIVAS_CELULA = { bacteria: [40, 100], celulaAnimal: [10, 40], celulaVegetal: [4, 10, 40] };
  function sortearMOC(rng) {
    const M = DB().microscopio;
    for (let i = 0; i < 200; i++) {
      const c = escolher(rng, CELULAS_MOC);
      const [lo, hi] = DB().dimensoes[c.chave];
      const objetiva = escolher(rng, M.objetivas.filter((o) => OBJETIVAS_CELULA[c.chave].includes(o)));
      const realUm = inteiro(rng, Math.ceil(lo), Math.floor(hi));
      const amp = Bio().ampliacaoTotal(M.ocular, objetiva);
      const imagemMm = Math.round(realUm * amp) / 1000;
      if (imagemMm < 2 || imagemMm > 60) continue;
      if (realUm > M.campoMm[objetiva] * 1000) continue;
      if (Math.abs(imagemMm * 100 - Math.round(imagemMm * 100)) > 1e-9) continue;
      return { chave: c.chave, celula: c.texto, objetiva, ocular: M.ocular, realUm, imagemMm, amp };
    }
    return null;
  }
  registar({
    subtema: 'celulas', tipo: 'ampliacao', nome: 'Ampliação total e dimensão real ao microscópio ótico composto', formatos: ['numerica'], contextos: ['dimensao', 'objetiva'],
    codigos: ['somou_ocular_e_objetiva', 'usou_so_a_objetiva_na_ampliacao', 'unidades_mm_um', 'unidades_mm_um_na_objetiva', 'multiplicou_a_imagem_pela_ampliacao', 'confundiu_ampliacao_total_com_objetiva'],
    gerar(semente, { formato, contexto, rng }) {
      return tentar(() => {
        const s = sortearMOC(rng);
        if (!s) return null;
        const { ocular, objetiva, realUm, imagemMm, amp } = s;
        const im = dec(imagemMm);
        const base = { dados: { contexto, ocular, objetiva, imagemMm, realUm, celula: s.chave }, esquema: { id: 'bg-microscopio', opcoes: { objetiva, celula: s.chave } } };
        const erros = [];
        if (contexto === 'dimensao') {
          const soma = ocular + objetiva;
          const vSoma = Math.round(Bio().dimensaoRealUm(imagemMm, soma) * 100) / 100;
          const vObj = Math.round(Bio().dimensaoRealUm(imagemMm, objetiva) * 100) / 100;
          const vMm = Math.round((imagemMm / amp) * 1e9) / 1e9;
          const vMult = Math.round(imagemMm * amp * 1e9) / 1e9;
          erros.push({ codigo: 'somou_ocular_e_objetiva', valor: vSoma, explicacao: 'Respondeste ' + numTxt(vSoma) + ' µm: somaste a ocular e a objetiva (' + ocular + ' + ' + objetiva + ' = ' + soma + '). A ampliação total é o produto: ' + ocular + ' × ' + objetiva + ' = ' + amp + ', e ' + im + ' mm ÷ ' + amp + ' = ' + dec(vMm) + ' mm = ' + numTxt(realUm) + ' µm.' });
          erros.push({ codigo: 'usou_so_a_objetiva_na_ampliacao', valor: vObj, explicacao: 'Respondeste ' + numTxt(vObj) + ' µm: usaste só a objetiva (' + objetiva + '×) como ampliação. A ampliação total é ocular × objetiva = ' + ocular + ' × ' + objetiva + ' = ' + amp + ', e ' + im + ' mm ÷ ' + amp + ' = ' + dec(vMm) + ' mm = ' + numTxt(realUm) + ' µm.' });
          erros.push({ codigo: 'unidades_mm_um', valor: vMm, explicacao: 'Respondeste ' + dec(vMm) + ': deixaste a dimensão em mm (' + im + ' ÷ ' + amp + ' = ' + dec(vMm) + ' mm). Para dar em µm multiplicas por 1000: ' + dec(vMm) + ' mm = ' + numTxt(realUm) + ' µm.' });
          erros.push({ codigo: 'multiplicou_a_imagem_pela_ampliacao', valor: vMult, explicacao: 'Respondeste ' + numTxt(vMult) + ': multiplicaste a dimensão da imagem (' + im + ' mm) pela ampliação (' + amp + '). A imagem é ' + amp + ' vezes maior do que a célula, por isso divide-se: ' + im + ' mm ÷ ' + amp + ' = ' + dec(vMm) + ' mm = ' + numTxt(realUm) + ' µm.' });
          const ex = Object.assign({
            enunciado: 'Observas ' + s.celula + ' ao microscópio ótico composto (MOC), com a ocular de ' + ocular + '× e a objetiva de ' + objetiva + '×. A imagem da célula, medida com uma régua, mede ' + im + ' mm. Qual é a dimensão real da célula? Dá a resposta em µm (1 mm = 1000 µm).',
            resolucao: [
              { passo: 'Ampliação total', porque: 'É o produto da ocular pela objetiva.', calculo: ocular + ' \\times ' + objetiva + ' = ' + amp },
              { passo: 'Dimensão real em mm', porque: 'A imagem é ' + amp + ' vezes maior do que a célula: divide-se a imagem pela ampliação.', calculo: A.tex(imagemMm) + '\\ ' + txt('mm') + ' \\div ' + amp + ' = ' + A.tex(Math.round((imagemMm / amp) * 1e9) / 1e9, 6) + '\\ ' + txt('mm') },
              { passo: 'Converter para µm', porque: 'A imagem mediu-se em mm e a dimensão real dá-se em µm: multiplica-se por 1000, porque 1 mm = 1000 µm.', calculo: A.tex(Math.round((imagemMm / amp) * 1e9) / 1e9, 6) + '\\ ' + txt('mm') + ' \\times 1000 = ' + A.tex(realUm) + '\\ ' + UMT },
            ],
          }, base);
          const vDireto = Math.round((imagemMm * 1000 / amp) * 1e9) / 1e9;
          return A.fechar(rng, formato, ex, {
            resposta: realUm, toleranciaRelativa: 0.02, unidade: 'µm', erros,
            verificacao: { passo: 'Verificar no sentido contrário: uma célula de ' + numTxt(realUm) + ' µm, ampliada ' + amp + ' vezes, tem uma imagem de ' + im + ' mm', calculo: A.tex(realUm) + '\\ ' + UMT + ' \\times ' + amp + ' \\div 1000 = ' + A.tex(realUm * amp / 1000) + '\\ ' + txt('mm'), valor: vDireto },
          });
        }
        // objetiva: dados a dimensão real e a imagem, a ampliação total é imagem × 1000 ÷ real e a objetiva é essa ampliação ÷ ocular
        const vAmp = amp;
        const vSomaObj = amp - ocular;
        const vMm = Math.round((imagemMm / (realUm * ocular)) * 1e9) / 1e9;
        erros.push({ codigo: 'confundiu_ampliacao_total_com_objetiva', valor: vAmp, explicacao: 'Respondeste ' + numTxt(vAmp) + '×: é a ampliação total (' + im + ' mm × 1000 ÷ ' + numTxt(realUm) + ' µm = ' + amp + '). A objetiva é a ampliação total a dividir pela ocular: ' + amp + ' ÷ ' + ocular + ' = ' + objetiva + '×.' });
        erros.push({ codigo: 'somou_ocular_e_objetiva', valor: vSomaObj, explicacao: 'Respondeste ' + numTxt(vSomaObj) + '×: tiraste a ocular (' + ocular + '×) à ampliação total (' + amp + '), como se as ampliações se somassem. A ampliação total é o produto: ' + amp + ' ÷ ' + ocular + ' = ' + objetiva + '×.' });
        erros.push({ codigo: 'unidades_mm_um_na_objetiva', valor: vMm, explicacao: 'Respondeste ' + dec(vMm) + '×: não converteste os mm em µm (' + im + ' mm ÷ ' + numTxt(realUm) + ' µm ÷ ' + ocular + '). Com 1 mm = 1000 µm: ' + im + ' × 1000 ÷ ' + numTxt(realUm) + ' = ' + amp + ' e ' + amp + ' ÷ ' + ocular + ' = ' + objetiva + '×.' });
        const ex = Object.assign({
          enunciado: 'Uma célula com ' + numTxt(realUm) + ' µm aparece, numa fotografia tirada ao microscópio ótico composto (MOC) com a ocular de ' + ocular + '×, com ' + im + ' mm de comprimento. Que objetiva foi usada (' + DB().microscopio.objetivas.map((o) => o + '×').join(', ') + ')? Dá a resposta em × (só o valor da objetiva).',
          resolucao: [
            { passo: 'Ampliação total', porque: 'A imagem é maior do que a célula: ampliação = imagem ÷ dimensão real. Converte-se a imagem para µm, porque 1 mm = 1000 µm.', calculo: A.tex(imagemMm) + '\\ ' + txt('mm') + ' \\times 1000 \\div ' + A.tex(realUm) + '\\ ' + UMT + ' = ' + amp },
            { passo: 'Objetiva', porque: 'A ampliação total é o produto da ocular pela objetiva: a objetiva é a ampliação total dividida pela ocular.', calculo: amp + ' \\div ' + ocular + ' = ' + objetiva },
          ],
        }, base);
        return A.fechar(rng, formato, ex, {
          resposta: objetiva, tolerancia: 0, unidade: '×', erros,
          verificacao: { passo: 'Verificar no sentido contrário: com a objetiva de ' + objetiva + '×, a imagem de uma célula de ' + numTxt(realUm) + ' µm mede ' + im + ' mm', calculo: A.tex(realUm) + '\\ ' + UMT + ' \\times ' + ocular + ' \\times ' + objetiva + ' \\div 1000 = ' + A.tex(realUm * ocular * objetiva / 1000) + '\\ ' + txt('mm'), valor: objetiva },
        });
      });
    },
    verificarIndependente(p) {
      const { ocular, objetiva, imagemMm, realUm } = p.dados;
      // sentido contrário: a imagem de uma célula de dimensão real r mede r × ocular × objetiva ÷ 1000 mm
      if (Math.abs((realUm * ocular * objetiva) / 1000 - imagemMm) > 1e-9) return false;
      return A.confere(p, p.dados.contexto === 'dimensao' ? realUm : objetiva);
    },
    limites(p) {
      const { ocular, objetiva, imagemMm, realUm, celula } = p.dados;
      const M = DB().microscopio;
      const [lo, hi] = DB().dimensoes[celula] || [0, 0];
      return ocular === M.ocular && M.objetivas.includes(objetiva) && imagemMm >= 2 && imagemMm <= 60 && realUm >= lo && realUm <= hi && realUm <= M.campoMm[objetiva] * 1000;
    },
  });

  // ================================================================ biomoleculas
  // ---------------------------------------------------------------- biomolécula pelo monómero, pela ligação ou pela função
  // chave [tipo, valor]: de que pista se deduz a biomolécula (tabela PISTAS, das definições da página). Os lípidos não são
  // polímeros e a ligação dos ácidos nucleicos (fosfodiéster) não é matéria do ano, por isso não se usa.
  const PISTAS = {
    monomero: { monossacarídeo: 'glícidos', 'glicerol e ácido gordo': 'lípidos', aminoácido: 'prótidos', nucleótido: 'ácidos nucleicos' },
    ligacao: { glicosídica: 'glícidos', 'éster': 'lípidos', peptídica: 'prótidos' },
    funcao: { 'reserva-vegetal': 'glícidos', 'reserva-gordura': 'lípidos', membranas: 'lípidos', enzimas: 'prótidos', 'transporte-defesa': 'prótidos', 'informacao-genetica': 'ácidos nucleicos' },
  };
  const FONTE_MOL = 'Quadro «Biomolécula, unidades e ligação» da página «Biomoléculas e enzimas» (conteudos/bg/biodiversidade.js), de Campbell Biology (Urry et al.), cap. 5';
  const molec = (id, texto, chave, certo, errado) => ({ id, texto, chave, certo, errado, lugar: chave[0], fonte: FONTE_MOL });
  const MOLECULAS = [
    molec('glicidos-monossacarideos', 'a molécula formada pela união de muitos monossacarídeos, ligados em cadeia', ['monomero', 'monossacarídeo'], 'glícidos', 'lípidos'),
    molec('glicidos-reserva-vegetal', 'a molécula de reserva de energia das plantas, guardada nos tubérculos e nas sementes', ['funcao', 'reserva-vegetal'], 'glícidos', 'lípidos'),
    molec('lipidos-glicerol', 'a molécula formada por glicerol e três ácidos gordos', ['monomero', 'glicerol e ácido gordo'], 'lípidos', 'glícidos'),
    molec('lipidos-reserva-gordura', 'a molécula de reserva e de isolamento térmico dos animais, acumulada sob a pele', ['funcao', 'reserva-gordura'], 'lípidos', 'glícidos'),
    molec('lipidos-ester', 'a ligação entre um grupo hidroxilo do glicerol e o grupo carboxilo de um ácido gordo', ['ligacao', 'éster'], 'lípidos', 'prótidos'),
    molec('lipidos-bicamada', 'a molécula com uma cabeça que gosta de água e duas caudas que a repelem, que forma a bicamada das membranas', ['funcao', 'membranas'], 'lípidos', 'prótidos'),
    molec('protidos-peptidica', 'a ligação entre o grupo carboxilo de uma molécula e o grupo amina da seguinte, com libertação de água', ['ligacao', 'peptídica'], 'prótidos', 'lípidos'),
    molec('protidos-enzimas', 'as moléculas das enzimas, que aceleram as reações da célula sem se gastarem', ['funcao', 'enzimas'], 'prótidos', 'lípidos'),
    molec('protidos-aminoacidos', 'a cadeia de unidades com um grupo amina, um grupo carboxilo e um radical R', ['monomero', 'aminoácido'], 'prótidos', 'ácidos nucleicos'),
    molec('protidos-hemoglobina', 'a hemoglobina, que transporta o oxigénio no sangue', ['funcao', 'transporte-defesa'], 'prótidos', 'ácidos nucleicos'),
    molec('nucleicos-nucleotidos', 'a cadeia de unidades formadas por uma pentose, um grupo fosfato e uma base azotada', ['monomero', 'nucleótido'], 'ácidos nucleicos', 'prótidos'),
    molec('nucleicos-informacao', 'a molécula, de duas cadeias enroladas em hélice, que guarda e transmite a informação genética da célula', ['funcao', 'informacao-genetica'], 'ácidos nucleicos', 'prótidos'),
  ];
  const moleculaDe = (s) => PISTAS[s.chave[0]][s.chave[1]];
  const EXPLICA_MOL = {
    'glícidos': 'Os glícidos são formados por monossacarídeos, unidos por ligação glicosídica entre grupos hidroxilo; servem de energia, reserva (amido, glicogénio) e estrutura (celulose).',
    'lípidos': 'Os lípidos têm glicerol e ácidos gordos, unidos por ligação éster; são reserva de energia, isolamento térmico e membranas (fosfolípidos), e não são polímeros.',
    'prótidos': 'Os prótidos são cadeias de aminoácidos, unidos por ligação peptídica entre o carboxilo de um e a amina do seguinte; têm funções enzimática, de transporte, de defesa e estrutural.',
    'ácidos nucleicos': 'Os ácidos nucleicos são cadeias de nucleótidos (pentose, fosfato e base azotada), o DNA e o RNA, que guardam e usam a informação genética.',
  };

  registarGrelha({
    subtema: 'biomoleculas', tipo: 'molecula', nome: 'Biomolécula pelo monómero, pela ligação ou pela função',
    situacoes: () => MOLECULAS,
    criterio: () => ({ passo: 'Lembrar as quatro biomoléculas', porque: 'Os **glícidos** têm monossacarídeos e ligação glicosídica. Os **lípidos** têm glicerol e ácidos gordos, com ligação éster (e não são polímeros). Os **prótidos** têm aminoácidos e ligação peptídica. Os **ácidos nucleicos** têm nucleótidos (pentose, fosfato e base azotada).' }),
    explica: (ctx, s) => EXPLICA_MOL[s.certo],
    enunciado2: (ctx, s1, s2) => 'Considera duas pistas sobre biomoléculas. A primeira é ' + s1.texto + '; a segunda é ' + s2.texto + '. A que biomolécula corresponde cada uma?',
    enunciado1: (ctx, s) => 'Considera esta pista sobre uma biomolécula: ' + s.texto + '. ',
    frase: (ctx, s, v) => 'A pista corresponde aos ' + v + '.',
    molde: (ctx, a, b) => 'O primeiro caso é de ' + a + '; o segundo, de ' + b + '.',
    parte: (ctx, k, s) => 'O ' + ORD[k] + ' caso é de ' + s.certo + ', não de ' + s.errado + '. ' + EXPLICA_MOL[s.certo],
    codigo: (ctx, s) => codigoPar(s.certo, s.errado),
    duplo: 'errou_as_duas_biomoleculas',
    verificar: (ctx, s) => moleculaDe(s),
    passoVer: () => 'Procurar a pista (monómero, ligação ou função) no quadro das biomoléculas',
    calc: (ctx, s) => txt(s.chave[1].replace(/-/g, ' ')) + ' \\Rightarrow ' + txt(moleculaDe(s)),
  });

  // ---------------------------------------------------------------- leitura da curva de atividade de uma enzima
  // O estado vem de Manual.biologia.estadoEnzima (modelo: inativa até 10 °C, reversível; desnaturada a partir de 50 °C ou a 3
  // ou mais unidades de pH do ótimo, irreversível). A resolução aplica os limites (Manual.biologia.LIMITES_ENZIMA) à mão; a
  // verificação usa estadoEnzima e a atividade (nula se não está ativa). Os valores ficam a ≥ 2 °C dos limites de temperatura
  // e a ≥ 0,5 unidades de pH do limite de 3.
  const T_ATIVA = [15, 20, 25, 30, 35, 40, 45];
  const T_INATIVA = [0, 2, 4, 6, 8];
  const T_DESNAT = [55, 60, 65, 70];
  const D_PH_ATIVA = [-1.5, -1, -0.5, 0, 0.5, 1, 1.5];
  const D_PH_DESNAT = [4, 5, 6];
  const ESTADO_ART = { ativa: 'ativa', inativa: 'inativa', desnaturada: 'desnaturada' };
  const FAMILIAS_ENZIMA = { temperatura: [['ativa', 'inativa'], ['inativa', 'desnaturada']], ph: [['ativa', 'desnaturada']] };
  const CODIGOS_ENZIMA = {
    'ativa>inativa': 'enzima_ativa_como_inativa', 'inativa>ativa': 'enzima_inativa_como_ativa',
    'inativa>desnaturada': 'frio_desnatura_a_enzima', 'desnaturada>inativa': 'calor_so_inativa_a_enzima',
    'ativa>desnaturada': 'enzima_ativa_como_desnaturada', 'desnaturada>ativa': 'enzima_desnaturada_como_ativa',
  };
  const pHTxt = (v) => dec(v);
  const nomeEnzima = (k) => DB().enzimas[k].nome;
  function sortearEnzima(rng, ctx) {
    const fam = escolher(rng, FAMILIAS_ENZIMA[ctx]);
    const certo = escolher(rng, fam);
    const errado = fam.find((x) => x !== certo);
    const enzima = escolher(rng, Object.keys(DB().enzimas));
    const e = DB().enzimas[enzima];
    let t = e.tOtima, pH = e.pHOtimo;
    if (ctx === 'temperatura') t = escolher(rng, certo === 'ativa' ? T_ATIVA : certo === 'inativa' ? T_INATIVA : T_DESNAT);
    else if (certo === 'ativa') pH = Math.round((e.pHOtimo + escolher(rng, D_PH_ATIVA)) * 10) / 10;
    else {
      const d = escolher(rng, D_PH_DESNAT) * (rng() < 0.5 ? 1 : -1);
      pH = Math.round((e.pHOtimo + d) * 10) / 10;
      if (pH < 0 || pH > 14) pH = Math.round((e.pHOtimo - d) * 10) / 10;
      if (pH < 0 || pH > 14) return null;
    }
    return { id: enzima + '|' + t + '|' + pH, enzima, t, pH, certo, errado };
  }
  // estado pelos limites do modelo (resolução)
  function estadoPelosLimites(c) {
    const L = Bio().LIMITES_ENZIMA;
    const dpH = Math.abs(c.pH - DB().enzimas[c.enzima].pHOtimo);
    if (c.t >= L.tDesnatura || dpH >= L.dpHDesnatura) return 'desnaturada';
    return c.t <= L.tInativa ? 'inativa' : 'ativa';
  }
  const EXPLICA_ENZIMA = (c) => {
    const L = Bio().LIMITES_ENZIMA;
    const e = DB().enzimas[c.enzima];
    const dpH = Math.round(Math.abs(c.pH - e.pHOtimo) * 10) / 10;
    const cond = 'A ' + c.t + ' °C e pH ' + pHTxt(c.pH);
    if (c.certo === 'ativa') return cond + ', a temperatura está entre ' + L.tInativa + ' °C e ' + L.tDesnatura + ' °C e o pH fica a ' + pHTxt(dpH) + ' unidades do ótimo (' + pHTxt(e.pHOtimo) + '), menos de ' + L.dpHDesnatura + ': a enzima está ativa.';
    if (c.certo === 'inativa') return cond + ', a temperatura é de ' + L.tInativa + ' °C ou menos: o frio inativa a enzima, mas não lhe destrói a estrutura. É reversível, e ao aquecer outra vez volta a funcionar.';
    if (c.t >= L.tDesnatura) return cond + ', a temperatura é de ' + L.tDesnatura + ' °C ou mais: o calor desnatura a enzima, e é irreversível, já não recupera ao arrefecer.';
    return cond + ', o pH fica a ' + pHTxt(dpH) + ' unidades do ótimo (' + pHTxt(e.pHOtimo) + '), ' + L.dpHDesnatura + ' ou mais: o pH extremo desnatura a enzima, e é irreversível.';
  };
  const CRITERIO_ENZIMA = () => {
    const L = Bio().LIMITES_ENZIMA;
    return 'Neste modelo, a enzima fica **inativa** até ' + L.tInativa + ' °C (o frio inativa-a, e é **reversível**) e **desnatura** a partir de ' + L.tDesnatura + ' °C ou a ' + L.dpHDesnatura + ' ou mais unidades de pH do ótimo (o calor e o pH extremo desnaturam-na, e é **irreversível**). Entre as duas, e com o pH perto do ótimo, está **ativa**.';
  };
  const moldeEnzima = (a, b) => 'A primeira enzima está ' + ESTADO_ART[a] + '; a segunda, ' + ESTADO_ART[b] + '.';
  const textoAmostra = (c) => 'uma amostra de ' + nomeEnzima(c.enzima) + ', mantida a ' + c.t + ' °C e pH ' + pHTxt(c.pH);
  const codigoEnzima = (s) => CODIGOS_ENZIMA[s.certo + '>' + s.errado];
  const caracterizaEnzima = (c) => 'Neste modelo, a enzima fica inativa até ' + Bio().LIMITES_ENZIMA.tInativa + ' °C e desnatura a partir de ' + Bio().LIMITES_ENZIMA.tDesnatura + ' °C ou a ' + Bio().LIMITES_ENZIMA.dpHDesnatura + ' ou mais unidades de pH do ótimo. ';
  registar({
    subtema: 'biomoleculas', tipo: 'enzima', nome: 'Estado de uma enzima (ativa, inativa ou desnaturada) pela temperatura e pelo pH', formatos: ['escolha', 'vf'], contextos: ['temperatura', 'ph'],
    codigos: [...Object.values(CODIGOS_ENZIMA), 'errou_os_dois_estados_da_enzima'],
    molde: (ctx, a, b) => moldeEnzima(a, b),
    gerar(semente, { formato, contexto, rng }) {
      const ctx = contexto;
      return tentar(() => {
        const s1 = sortearEnzima(rng, ctx);
        if (!s1) return null;
        const calcEstado = (c) => txt(c.t + ' °C, pH') + '\\ ' + A.tex(c.pH) + ' \\Rightarrow ' + txt(estadoPelosLimites(c));
        if (formato === 'vf') {
          const ex = {
            enunciado: caracterizaEnzima() + 'Considera ' + textoAmostra(s1) + '. ',
            resolucao: [{ passo: 'Lembrar o modelo', porque: CRITERIO_ENZIMA() }, { passo: 'Aplicar a esta amostra', porque: EXPLICA_ENZIMA(s1) }],
            esquema: { id: 'bg-enzima', opcoes: { enzima: s1.enzima, t: s1.t, pH: s1.pH } },
            dados: { contexto: ctx, caso: { enzima: s1.enzima, t: s1.t, pH: s1.pH } },
            verificacao: { passo: 'Calcular o estado da enzima no modelo (estadoEnzima)', calculo: calcEstado(s1) },
          };
          return vfUma(rng, ex, s1, {
            frase: (x, v) => 'A enzima está ' + ESTADO_ART[v] + '.',
            erroFalsa: (x) => ({ codigo: codigoEnzima(x), explicacao: EXPLICA_ENZIMA(x) }),
            erroVerdadeira: (x) => ({ codigo: codigoEnzima(x), explicacao: respondeuFalso(EXPLICA_ENZIMA(x)) }),
            verificar: (x) => Bio().estadoEnzima(x.enzima, { t: x.t, pH: x.pH }),
          });
        }
        let s2 = sortearEnzima(rng, ctx);
        for (let i = 0; i < 50 && s2 && s2.id === s1.id; i++) s2 = sortearEnzima(rng, ctx);
        if (!s2 || s2.id === s1.id) return null;
        const ex = {
          enunciado: caracterizaEnzima() + 'Considera duas amostras. A primeira é ' + textoAmostra(s1) + '; a segunda é ' + textoAmostra(s2) + '. Em que estado está cada enzima?',
          resolucao: [{ passo: 'Lembrar o modelo', porque: CRITERIO_ENZIMA() }, { passo: 'A primeira amostra', porque: EXPLICA_ENZIMA(s1) }, { passo: 'A segunda amostra', porque: EXPLICA_ENZIMA(s2) }],
          esquema: { id: 'bg-enzima', opcoes: { enzima: s1.enzima, t: s1.t, pH: s1.pH } },
          dados: { contexto: ctx, casos: [{ enzima: s1.enzima, t: s1.t, pH: s1.pH }, { enzima: s2.enzima, t: s2.t, pH: s2.pH }] },
          verificacao: { passo: 'Calcular o estado de cada enzima no modelo (estadoEnzima)', calculo: calcEstado(s1) + ';\\ ' + calcEstado(s2) },
        };
        return grelha(rng, ex, s1, s2, {
          texto: moldeEnzima,
          parte: (k, s) => 'A ' + ORDF[k] + ' enzima está ' + ESTADO_ART[s.certo] + ', não ' + ESTADO_ART[s.errado] + '. ' + EXPLICA_ENZIMA(s),
          codigo: codigoEnzima,
          codigoDuplo: (a, b) => (codigoEnzima(a) === codigoEnzima(b) ? codigoEnzima(a) : 'errou_os_dois_estados_da_enzima'),
          verificar: (s) => Bio().estadoEnzima(s.enzima, { t: s.t, pH: s.pH }),
        });
      });
    },
    verificarIndependente(p) {
      const casos = p.dados.casos || [p.dados.caso].filter(Boolean);
      const v = (p.dados.casos || [p.dados.caso]).map((c) => {
        const e = Bio().estadoEnzima(c.enzima, { t: c.t, pH: c.pH });
        // a atividade só é positiva se a enzima está ativa
        if ((Bio().atividadeEnzima(c.enzima, { t: c.t, pH: c.pH }) > 0) !== (e === 'ativa')) return null;
        return e;
      });
      if (!casos.length || v.some((x) => !x)) return false;
      if (p.formato === 'vf') return p.correta === (v[0] === p.dados.afirma);
      return p.opcoes[p.correta] === moldeEnzima(v[0], v[1]);
    },
    limites(p) {
      const L = Bio().LIMITES_ENZIMA;
      return (p.dados.casos || [p.dados.caso]).every((c) => DB().enzimas[c.enzima]
        && Math.abs(c.t - L.tInativa) >= 2 && Math.abs(c.t - L.tDesnatura) >= 2 && c.t >= 0 && c.t <= 80
        && Math.abs(Math.abs(c.pH - DB().enzimas[c.enzima].pHOtimo) - L.dpHDesnatura) >= 0.5 && c.pH >= 0 && c.pH <= 14);
    },
  });

  // ---------------------------------------------------------------- afirmações sobre enzimas e biomoléculas (V/F)
  // Cada par tem uma afirmação verdadeira (certa) e a sua versão falsa (falsa) com o erro típico: sorteia-se o par e depois se
  // mostra uma das duas. Sem qualificadores de um só lado e com comprimentos parecidos. verifica(): confere as afirmações com
  // valores de Manual.dadosBiologia, quando existem.
  const FONTE_AFIRM = 'Página «Biomoléculas e enzimas» (conteudos/bg/biodiversidade.js), de Campbell Biology (Urry et al.), cap. 5 e 8';
  const par = (id, certa, falsa, codigo, explicacao, verifica) => ({ id, certa, falsa, erro: { codigo, explicacao }, verifica, fonte: FONTE_AFIRM });
  let cacheAfirm = null;
  function afirmacoes() {
    if (cacheAfirm) return cacheAfirm;
    const E = DB().enzimas;
    const am = E.amilase, pe = E.pepsina;
    const L = Bio().LIMITES_ENZIMA;
    return (cacheAfirm = {
      enzimas: [
        par('frio', 'O frio inativa uma enzima sem lhe destruir a estrutura, por isso ela volta a funcionar ao aquecer.', 'O frio desnatura uma enzima e destrói-lhe a estrutura, por isso ela já não volta a funcionar ao aquecer.', 'frio_desnatura_a_enzima', 'O frio não destrói a estrutura da enzima: inativa-a, de forma reversível. A desnaturação, irreversível, é causada pelo calor ou por um pH extremo.'),
        par('gasta', 'No fim de uma reação, a enzima fica livre e pode catalisar uma nova reação.', 'No fim de uma reação, a enzima fica gasta e já não pode catalisar uma nova reação.', 'enzima_gasta_na_reacao', 'As enzimas não se gastam: no fim de cada reação ficam livres para atuar de novo.'),
        par('calor', 'O calor excessivo desnatura uma enzima, e a desnaturação é irreversível, ou seja, já não recupera ao arrefecer.', 'O calor excessivo inativa uma enzima, e a inativação é reversível: recupera quando arrefece.', 'calor_so_inativa_a_enzima', 'O calor excessivo não inativa a enzima de forma reversível: desnatura-a, e é irreversível. É o frio que só a inativa.'),
        par('especifica', 'Cada enzima é específica: o seu centro ativo ajusta-se a um substrato, ou a poucos.', 'Cada enzima atua sobre qualquer substrato, porque o seu centro ativo se ajusta a muitos.', 'enzima_nao_especifica', 'Cada enzima é específica: o centro ativo só se ajusta a um substrato, ou a poucos, como uma chave na fechadura.'),
        par('proteinas', 'As enzimas são proteínas que funcionam como catalisadores biológicos.', 'As enzimas são lípidos que funcionam como catalisadores biológicos.', 'enzima_como_lipido', 'As enzimas são proteínas (prótidos), cadeias de aminoácidos: não são lípidos.'),
        par('ph-otimo', 'A ' + am.nome + ' tem o pH ótimo perto de ' + dec(am.pHOtimo) + ', e a ' + pe.nome + ' perto de ' + pe.pHOtimo + '.', 'A ' + am.nome + ' tem o pH ótimo perto de ' + pe.pHOtimo + ', e a ' + pe.nome + ' perto de ' + dec(am.pHOtimo) + '.', 'trocou_o_ph_otimo_das_enzimas', 'O pH ótimo da ' + am.nome + ' é ≈ ' + dec(am.pHOtimo) + ' e o da ' + pe.nome + ' é ≈ ' + pe.pHOtimo + ' (a pepsina atua no estômago, ácido).'),
        par('ph-extremo', 'Num pH muito afastado do ótimo, a enzima desnatura e já não funciona, e é irreversível.', 'Num pH muito afastado do ótimo, a enzima fica inativa e volta a funcionar quando o pH regressa ao ótimo.', 'ph_extremo_inativa_a_enzima', 'Um pH extremo desnatura a enzima, de forma irreversível: já não recupera quando o pH volta ao ótimo.'),
        par('t-otima', 'A temperatura ótima das enzimas humanas é cerca de ' + am.tOtima + ' °C.', 'A temperatura ótima das enzimas humanas é cerca de ' + L.tDesnatura + ' °C.', 'temperatura_otima_das_enzimas_errada', 'As enzimas humanas funcionam melhor a cerca de ' + am.tOtima + ' °C; a ' + L.tDesnatura + ' °C ou mais já desnaturam.'),
        par('substrato', 'O substrato liga-se ao centro ativo da enzima, e forma-se o produto.', 'O produto liga-se ao centro ativo da enzima, e forma-se o substrato.', 'trocou_substrato_com_produto', 'É o substrato que se liga ao centro ativo; no fim da reação forma-se o produto e a enzima fica livre.'),
        par('produtos', 'Uma enzima acelera a reação, e os produtos que se formam são os mesmos.', 'Uma enzima acelera a reação, e muda os produtos que se formam.', 'enzima_muda_os_produtos', 'Uma enzima só aumenta a velocidade da reação: não muda os produtos que se formam, que são os mesmos sem ela.'),
      ],
      ligacoes: [
        par('cond-hidro', 'Na condensação liberta-se uma molécula de água, e na hidrólise consome-se uma molécula de água.', 'Na condensação consome-se uma molécula de água, e na hidrólise liberta-se uma molécula de água.', 'trocou_condensacao_com_hidrolise', 'Trocaste os dois processos: a condensação une as moléculas e liberta água; a hidrólise separa-as e consome água.'),
        par('lipidos-polimeros', 'Os lípidos não são polímeros, porque não formam cadeias de muitas unidades repetidas.', 'Os lípidos são polímeros, porque formam cadeias de muitas unidades repetidas.', 'lipidos_como_polimeros', 'Os lípidos não são polímeros: não formam cadeias de muitas unidades repetidas (os glícidos, os prótidos e os ácidos nucleicos é que podem ser).'),
        par('peptidica', 'Os aminoácidos unem-se por ligação peptídica, entre o grupo carboxilo de um e o grupo amina do seguinte.', 'Os aminoácidos unem-se por ligação glicosídica, entre o grupo carboxilo de um e o grupo amina do seguinte.', 'ligacao_peptidica_como_glicosidica', 'A ligação glicosídica une monossacarídeos (glícidos); os aminoácidos unem-se por ligação peptídica.'),
        par('glicosidica', 'Os monossacarídeos unem-se por ligação glicosídica, entre dois grupos hidroxilo.', 'Os monossacarídeos unem-se por ligação éster, entre dois grupos hidroxilo.', 'ligacao_glicosidica_como_ester', 'A ligação éster une o glicerol aos ácidos gordos nos lípidos; os monossacarídeos unem-se por ligação glicosídica.'),
        par('triglicerideo', 'Num triglicerídeo, o glicerol liga-se a três ácidos gordos por ligações éster.', 'Num triglicerídeo, o glicerol liga-se a três aminoácidos por ligações peptídicas.', 'triglicerideo_com_aminoacidos', 'Um triglicerídeo tem glicerol e três ácidos gordos, unidos por ligações éster; os aminoácidos são dos prótidos.'),
        par('reservas', 'O amido é a reserva de energia das plantas, e o glicogénio a dos animais.', 'O amido é a reserva de energia dos animais, e o glicogénio a das plantas.', 'amido_como_reserva_animal', 'O amido é a reserva das plantas, não dos animais; o glicogénio é a reserva dos animais.'),
        par('fosfolipidos', 'Os fosfolípidos têm uma cabeça hidrofílica e duas caudas hidrofóbicas.', 'Os fosfolípidos têm uma cabeça hidrofóbica e duas caudas hidrofílicas.', 'trocou_hidrofilico_com_hidrofobico', 'A cabeça, com o fosfato, é hidrofílica (tem afinidade para a água), e as duas caudas, os ácidos gordos, são hidrofóbicas (repelem a água).'),
        par('celulose', 'A celulose é um polissacarídeo estrutural, que forma a parede das células vegetais.', 'A celulose é um polissacarídeo de reserva, que forma a reserva de energia das células animais.', 'celulose_como_reserva_animal', 'A celulose é um polissacarídeo estrutural das paredes vegetais, não uma reserva de energia dos animais.'),
        par('dna-rna', 'O DNA tem desoxirribose e duas cadeias, e o RNA tem ribose e uma cadeia.', 'O DNA tem ribose e uma cadeia, e o RNA tem desoxirribose e duas cadeias.', 'trocou_dna_com_rna', 'O DNA tem desoxirribose e duas cadeias; o RNA tem ribose e uma cadeia.'),
        par('nucleotido', 'Um nucleótido é formado por uma pentose, um grupo fosfato e uma base azotada.', 'Um nucleótido é formado por um aminoácido, um grupo fosfato e uma base azotada.', 'nucleotido_com_aminoacido', 'Um nucleótido tem uma pentose, um grupo fosfato e uma base azotada; os aminoácidos são das proteínas.'),
      ],
    });
  }
  const CODIGOS_AFIRM = ['frio_desnatura_a_enzima', 'enzima_gasta_na_reacao', 'calor_so_inativa_a_enzima', 'enzima_nao_especifica', 'enzima_como_lipido', 'trocou_o_ph_otimo_das_enzimas', 'ph_extremo_inativa_a_enzima', 'temperatura_otima_das_enzimas_errada', 'trocou_substrato_com_produto', 'enzima_muda_os_produtos',
    'trocou_condensacao_com_hidrolise', 'lipidos_como_polimeros', 'ligacao_peptidica_como_glicosidica', 'ligacao_glicosidica_como_ester', 'triglicerideo_com_aminoacidos', 'amido_como_reserva_animal', 'trocou_hidrofilico_com_hidrofobico', 'celulose_como_reserva_animal', 'trocou_dna_com_rna', 'nucleotido_com_aminoacido'];
  const defAfirm = registar({
    subtema: 'biomoleculas', tipo: 'afirmacoes', nome: 'Afirmações sobre enzimas e biomoléculas (verdadeiro ou falso)', formatos: ['vf'], contextos: ['enzimas', 'ligacoes'],
    gerar(semente, { contexto, rng }) {
      const corpus = afirmacoes()[contexto];
      return tentar(() => {
        const e = escolher(rng, corpus);
        const verdadeira = rng() < 0.5;
        const porque = 'Verdadeira: ' + e.certa + ' Falsa, a versão errada: ' + e.falsa;
        return {
          enunciado: verdadeira ? e.certa : e.falsa,
          resolucao: [{ passo: 'Lembrar o que diz a página', porque: e.erro.explicacao }, { passo: 'Concluir', porque: verdadeira ? 'A afirmação está certa. ' + e.certa : 'A afirmação está errada. A versão certa diz o seguinte. ' + e.certa }],
          dados: { contexto, id: e.id },
          correta: verdadeira,
          errosTipicos: [verdadeira ? { codigo: e.erro.codigo, explicacao: respondeuFalso(e.erro.explicacao) } : { codigo: e.erro.codigo, explicacao: e.erro.explicacao }],
          verificacao: { passo: 'Comparar com a definição da página', calculo: txt(e.id.replace(/-/g, ' ')) + ' \\Rightarrow ' + txt(verdadeira ? 'verdadeira' : 'falsa'), valor: verdadeira },
        };
      });
    },
    verificarIndependente(p) {
      const e = afirmacoes()[p.dados.contexto].find((x) => x.id === p.dados.id);
      if (!e) return false;
      // a afirmação mostrada é uma das duas versões do par, e só a certa é verdadeira
      if (p.enunciado !== e.certa && p.enunciado !== e.falsa) return false;
      return p.correta === (p.enunciado === e.certa);
    },
    limites(p) {
      return afirmacoes()[p.dados.contexto].some((e) => e.id === p.dados.id);
    },
  });
  defAfirm.codigos = CODIGOS_AFIRM;
  soLeitura(defAfirm, 'corpus', () => afirmacoes());
})();
