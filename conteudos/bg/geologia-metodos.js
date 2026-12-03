globalThis.Manual = globalThis.Manual || {};

// Biologia e Geologia — Geologia: tema «Geologia e métodos» (Domínio 1 do manual da aluna).
// Ordem dos subtemas e das secções: pontos 1.1–1.4 do índice do manual (spec §9.3). A datação e a Tectónica de Placas
// ficam aqui, como no manual, embora as AE as ponham em «Estrutura e dinâmica da geosfera».
// Valores de Geologia só de Manual.dadosGeologia (meias-vidas, escala do tempo, taxas de expansão, camadas); os
// resultados dos exemplos e das perguntas numéricas são confirmados pelo validador com Manual.geologia (verificar).
// Datação sem logaritmos (spec §9.2): só números inteiros de meias-vidas; com o ⁴⁰K nunca se usa a razão filho/pai.
(function () {
  const D = Manual.dadosGeologia;
  const G = Manual.geologia;

  // ---------- formatação ----------
  const dec = (x) => String(x).replace('.', ',');
  // inteiros com espaço nos milhares a partir de 10 000 (17 190; 5730)
  const inteiro = (v) => (Math.abs(v) >= 10000 ? String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : String(Math.round(v)));
  // notação científica em KaTeX (1,25 × 10⁹), mantissa com até 4 algarismos
  const cient = (x) => {
    let e = Math.floor(Math.log10(x));
    let m = Number((x / 10 ** e).toPrecision(4));
    if (m >= 10) { m /= 10; e += 1; }
    return dec(m).replace(',', '{,}') + ' \\times 10^{' + e + '}';
  };
  // vários parágrafos (o texto do conteúdo não tem quebras de linha): um bloco de texto por linha
  const textos = (s) => s.split('\n').map((texto) => ({ tipo: 'texto', texto }));
  const anos = (v) => (v < 1e6 ? inteiro(v) + ' anos' : '$' + cient(v) + '$ anos');

  // ---------- datação ----------
  const MV = D.meiasVidas;
  const tMeia = (k) => MV[k].anos;
  const parTexto = (k) => MV[k].pai + ' → ' + MV[k].filho + (MV[k].outroFilho ? ' e ' + MV[k].outroFilho : '');
  const USOS = {
    'C-14': 'restos de seres vivos (madeira, ossos, conchas) até cerca de ' + inteiro(Math.round((9 * tMeia('C-14')) / 10000) * 10000) + ' anos (umas 9 meias-vidas)',
    'K-40': 'rochas magmáticas com potássio (por exemplo, escoadas de basalto e cinzas vulcânicas), de dezenas de milhares a milhares de milhões de anos',
    'U-238': 'rochas muito antigas, sobretudo cristais de zircão de granitos e de gnaisses',
    'U-235': 'rochas antigas (também no zircão, em conjunto com o ²³⁸U)',
    'Rb-87': 'rochas muito antigas e meteoritos',
  };
  const K40 = MV['K-40'];

  // ---------- escala do tempo geológico ----------
  const ESC = D.escalaTempo;
  const unidade = (nome) => ESC.find((u) => u.nome === nome);
  const dentro = (a, b) => a.inicioMa <= b.inicioMa && a.fimMa >= b.fimMa;
  const aprox = (v) => '≈ ' + (v >= 1000 ? String(Math.round(v / 10) * 10) : v >= 10 ? String(Math.round(v)) : dec(Math.round(v * 10) / 10)) + ' Ma';
  const maisRecentePrimeiro = (a, b) => a.inicioMa - b.inicioMa;
  const FANEROZOICO = unidade('Fanerozoico');
  const eras = ESC.filter((u) => u.nivel === 'era').sort(maisRecentePrimeiro);
  const eonsAntigos = ESC.filter((u) => u.nivel === 'eon' && u !== FANEROZOICO).sort(maisRecentePrimeiro);
  const LINHAS_EONS_ERAS = eras.map((e) => ['Fanerozoico', e.nome, aprox(e.inicioMa), e.eventos.join('; ')])
    .concat(eonsAntigos.map((e) => [e.nome, '—', aprox(e.inicioMa), e.eventos.join('; ')]));
  const CRETACICO = unidade('Cretácico');
  const LINHAS_PERIODOS = ESC.filter((u) => u.nivel === 'periodo').sort(maisRecentePrimeiro).map((p) => [
    eras.find((e) => dentro(p, e)).nome,
    p.nome,
    aprox(p.inicioMa) + (p === CRETACICO ? ' (muitos manuais: ≈ 145 Ma)' : ''),
    p.eventos.join('; '),
  ]);
  const IDADE_TERRA_GA = dec((ESC[0].inicioMa / 1000).toFixed(2)); // 4,57
  const evento = (texto) => ESC.flatMap((u) => u.eventos).find((e) => e.includes(texto));
  // idade (Ma) escrita num evento da escala, como «(gnaisses de Acasta, Canadá, ≈ 4000 Ma)»
  const idadeDe = (texto) => evento(texto).match(/≈ (\d+) Ma/)[1];
  const PRE_CAMBRICO = Math.round(((ESC[0].inicioMa - FANEROZOICO.inicioMa) / ESC[0].inicioMa) * 100); // ≈ 88 %

  // ---------- tectónica ----------
  const [EXP_MIN, EXP_MAX] = D.expansao.cmPorAno;
  const LITOSFERA = D.camadas.litosferaKm;

  Manual.registarTema('bg', {
    id: 'geologia-metodos',
    titulo: 'Geologia e métodos',
    subtemas: [
      // ------------------------------------------------------------------ 1.1
      {
        id: 'subsistemas',
        titulo: 'Subsistemas terrestres',
        ae: [
          'Exemplificar interações entre os subsistemas terrestres (atmosfera, biosfera, geosfera e hidrosfera).',
        ],
        minutos: 10,
        essencial: [
          {
            tipo: 'texto',
            texto: 'Um **sistema** é um conjunto de partes que interagem entre si e funcionam como um todo. Para o estudar, separa-se do resto do Universo (a sua **vizinhança**) por uma fronteira e vê-se o que troca com ela: **matéria** e **energia**. A Terra, com tudo o que nela existe, é um sistema: o **Sistema Terra**.',
          },
          {
            tipo: 'quadro',
            cabecalho: ['Tipo de sistema', 'Troca energia?', 'Troca matéria?'],
            linhas: [
              ['**Isolado**', 'não', 'não'],
              ['**Fechado**', 'sim', 'não'],
              ['**Aberto**', 'sim', 'sim'],
            ],
          },
          {
            tipo: 'definicao',
            texto: 'A Terra é, com boa aproximação, um **sistema fechado**. Troca energia com o espaço: recebe a radiação do Sol e emite radiação (sobretudo infravermelha) para o espaço. Mas as trocas de matéria são desprezáveis: entram por ano alguns milhares de toneladas de poeira cósmica e de meteoritos, e escapam da alta atmosfera um pouco de hidrogénio e de hélio. É uma quantidade ínfima face à massa da Terra, que tem cerca de $6 \\times 10^{21}$ toneladas.',
          },
          {
            tipo: 'texto',
            texto: 'O Sistema Terra divide-se em quatro **subsistemas**. Cada um é um **sistema aberto**: troca matéria e energia com os outros três.',
          },
          {
            tipo: 'quadro',
            cabecalho: ['Subsistema', 'O que inclui', 'Exemplos'],
            linhas: [
              ['**Geosfera**', 'a parte rochosa e metálica da Terra: rochas, minerais e solo da superfície e todo o interior (crosta, manto e núcleo)', 'montanhas, fundos oceânicos, magma, núcleo de ferro e níquel'],
              ['**Atmosfera**', 'a camada de gases que envolve a Terra', 'azoto, oxigénio, vapor de água, dióxido de carbono, nuvens'],
              ['**Hidrosfera**', 'toda a água da Terra, líquida e sólida', 'oceanos, rios, lagos, águas subterrâneas, glaciares, neve'],
              ['**Biosfera**', 'o conjunto de todos os seres vivos (os locais onde vivem, como o solo, a água e o ar, pertencem aos outros subsistemas)', 'plantas, animais (também os seres humanos), fungos, bactérias'],
            ],
          },
          {
            tipo: 'esquema',
            id: 'fig-subsistemas',
            legenda: 'Os quatro subsistemas numa paisagem: toca na figura para separar as peças (atmosfera, geosfera, hidrosfera, biosfera e uma seta de interação) e ler o que cada uma inclui.',
          },
          {
            tipo: 'texto',
            texto: '**De onde vem a energia.** Os subsistemas são movidos por duas fontes de energia. A **energia solar** (externa) aquece a atmosfera e os oceanos, faz mover o ar e a água (ventos, correntes, ciclo da água) e permite a fotossíntese. O **calor interno** da Terra, que vem sobretudo do decaimento de elementos radioativos e do calor que ficou da formação do planeta, move o manto e as placas e está na origem dos vulcões, dos sismos e das montanhas.',
          },
          {
            tipo: 'texto',
            texto: '**Interações.** Os subsistemas estão sempre a trocar matéria e energia, e uma mudança num deles acaba por se refletir nos outros. Alguns exemplos:',
          },
          {
            tipo: 'quadro',
            cabecalho: ['Fenómeno', 'Subsistemas', 'O que acontece'],
            linhas: [
              ['Erupção vulcânica', 'geosfera → atmosfera, hidrosfera e biosfera', 'o magma da geosfera liberta gases (vapor de água, CO₂, SO₂) e cinzas para a atmosfera; as cinzas cobrem solos, rios e plantas; a lava cria rocha nova'],
              ['Meteorização e erosão', 'atmosfera, hidrosfera e biosfera → geosfera', 'a chuva, o vento, o gelo e as raízes das plantas alteram e desagregam as rochas; os rios e as ondas transportam os fragmentos'],
              ['Fotossíntese', 'biosfera ↔ atmosfera e hidrosfera', 'as plantas e as algas usam a energia solar, retiram CO₂ da atmosfera (ou da água) e libertam oxigénio'],
              ['Ciclo da água', 'hidrosfera ↔ atmosfera, geosfera e biosfera', 'a água evapora-se com a energia solar, condensa em nuvens e cai como chuva ou neve; infiltra-se no solo, corre nos rios e é absorvida e transpirada pelas plantas'],
              ['Formação de calcário em recifes', 'biosfera → geosfera', 'os corais e as conchas fixam o carbonato de cálcio dissolvido na água do mar; os seus restos acumulam-se e formam rocha calcária'],
            ],
          },
          {
            tipo: 'exemplo',
            enunciado: 'Estudo de caso: em junho de 1991, o vulcão Pinatubo (Filipinas) lançou para a alta atmosfera cinzas e milhões de toneladas de dióxido de enxofre. Nos meses seguintes, chuvas tropicais arrastaram as cinzas soltas pelas encostas, em escoadas de lama (lahars) que destruíram campos de cultivo. Em 1992, a temperatura média à superfície da Terra baixou cerca de 0,5 °C. Identifica as interações entre subsistemas.',
            resolucao: [
              '**Geosfera → atmosfera:** o magma (geosfera) libertou gases e cinzas para a atmosfera.',
              '**Atmosfera → hidrosfera e biosfera:** o dióxido de enxofre formou gotículas que refletiram parte da radiação solar; a superfície, os oceanos e os seres vivos de todo o planeta ficaram um pouco mais frios.',
              '**Hidrosfera → geosfera:** a água da chuva misturou-se com as cinzas (material da geosfera) e formou escoadas de lama, que erodiram as encostas.',
              '**Geosfera e hidrosfera → biosfera:** as cinzas e a lama soterraram plantas e campos de cultivo.',
            ],
          },
          {
            tipo: 'erro-frequente',
            texto: 'Não confundas **fechado** com **isolado**: a Terra não é isolada, porque troca energia com o espaço (recebe a do Sol). E não troques o tipo de sistema: a Terra, no seu todo, é **fechada**, mas cada subsistema é **aberto**, porque troca matéria com os outros (a água passa da hidrosfera para a atmosfera quando se evapora). Atenção também ao que pertence a cada subsistema: o oxigénio libertado pelas plantas é parte da **atmosfera**, e um calcário feito de conchas é parte da **geosfera**; a biosfera é só o conjunto dos seres vivos.',
          },
        ],
        resumo: [
          'Sistema isolado: não troca matéria nem energia; fechado: troca só energia; aberto: troca matéria e energia.',
          'A Terra é, com boa aproximação, um sistema fechado: troca energia com o espaço, mas quase não troca matéria.',
          'Quatro subsistemas abertos: geosfera, atmosfera, hidrosfera e biosfera.',
          'Fontes de energia: a energia solar (externa) e o calor interno da Terra.',
          'Os subsistemas interagem sempre: erupções, meteorização e erosão, fotossíntese, ciclo da água, formação de recifes.',
        ],
        quiz: [
          {
            id: 'subsistemas-q01',
            tipo: 'escolha',
            enunciado: 'Que tipo de sistema é o Sistema Terra, e porquê?',
            opcoes: [
              'Fechado: troca energia com o espaço, mas quase não troca matéria.',
              'Isolado: não troca matéria nem energia com o espaço.',
              'Fechado: troca matéria com o espaço, mas quase não troca energia.',
              'Aberto: troca muita matéria e muita energia com o espaço.',
            ],
            correta: 0,
            explicacao: 'A Terra recebe a energia do Sol e emite radiação para o espaço, mas a matéria que entra (poeira cósmica, meteoritos) ou sai (hidrogénio, hélio) é desprezável face à sua massa: é um sistema fechado.',
            errosTipicos: [
              { codigo: 'confundiu_sistema_fechado_com_isolado', opcao: 1, explicacao: 'Disseste que é isolado, sem trocar matéria nem energia com o espaço. Mas a Terra recebe a radiação do Sol e emite radiação para o espaço: troca energia. É fechado, não isolado.' },
              { codigo: 'terra_como_sistema_aberto', opcao: 3, explicacao: 'Disseste que é aberto, com muita troca de matéria. Mas as trocas de matéria com o espaço (meteoritos, poeira cósmica, escape de hidrogénio) são ínfimas face à massa da Terra; por isso considera-se um sistema fechado.' },
              { codigo: 'trocou_materia_com_energia_no_sistema', opcao: 2, explicacao: 'Disseste que troca matéria com o espaço, mas quase não troca energia. É ao contrário: num sistema fechado troca-se energia, não matéria. A Terra troca energia (radiação) com o espaço.' },
            ],
          },
          {
            id: 'subsistemas-q02',
            tipo: 'vf',
            enunciado: 'Cada um dos quatro subsistemas terrestres é um sistema fechado, tal como a Terra.',
            correta: false,
            explicacao: 'Cada subsistema troca matéria e energia com os outros (por exemplo, a água evapora-se da hidrosfera para a atmosfera): são sistemas abertos. Só a Terra no seu todo é, aproximadamente, fechada.',
            errosTipicos: [
              { codigo: 'subsistema_como_sistema_fechado', explicacao: 'Os subsistemas trocam matéria entre si (água, gases, sedimentos, seres vivos), por isso são abertos; só o conjunto, a Terra, é aproximadamente fechado.' },
            ],
          },
          {
            id: 'subsistemas-q03',
            tipo: 'escolha',
            enunciado: 'Qual destes elementos pertence à biosfera?',
            opcoes: [
              'Um coral vivo, preso a uma rocha do recife.',
              'O oxigénio que as algas do recife libertam.',
              'Um calcário formado por conchas marinhas.',
            ],
            correta: 0,
            explicacao: 'A biosfera é o conjunto dos seres vivos. O coral vivo é um ser vivo; o oxigénio que as algas libertam é um gás, que passa a fazer parte da atmosfera (e da água do mar, onde se dissolve), e o calcário feito de conchas é uma rocha (geosfera).',
            errosTipicos: [
              { codigo: 'produto_dos_seres_vivos_como_biosfera', opcao: 1, explicacao: 'O oxigénio é produzido pelas algas, mas é um gás, não um ser vivo: pertence à atmosfera (ou à hidrosfera, dissolvido na água).' },
              { codigo: 'rocha_biogenica_como_biosfera', opcao: 2, explicacao: 'O calcário formou-se a partir de restos de seres vivos, mas é uma rocha: pertence à geosfera.' },
            ],
          },
          {
            id: 'subsistemas-q04',
            tipo: 'escolha',
            enunciado: 'Numa praia, as ondas do mar desgastam uma arriba e os fragmentos de rocha acumulam-se na areia. Que subsistemas interagem?',
            opcoes: [
              'A atmosfera (o vento) e a geosfera (a arriba).',
              'A hidrosfera (o mar) e a geosfera (a rocha).',
              'Só a geosfera: a arriba e a areia da praia.',
            ],
            correta: 1,
            explicacao: 'A água do mar (hidrosfera) erode a rocha da arriba (geosfera) e transporta os fragmentos, que se depositam na praia.',
            errosTipicos: [
              { codigo: 'erosao_marinha_atribuida_ao_vento', opcao: 0, explicacao: 'Disseste a atmosfera (o vento) e a geosfera. O vento também erode, mas aqui quem desgasta a arriba são as ondas do mar, que fazem parte da hidrosfera.' },
              { codigo: 'interacao_com_um_so_subsistema', opcao: 2, explicacao: 'Disseste só a geosfera (a arriba e a areia da praia). Mas uma interação envolve pelo menos dois subsistemas: a rocha (geosfera) é desgastada pela água do mar (hidrosfera).' },
            ],
          },
          {
            id: 'subsistemas-q05',
            tipo: 'vf',
            enunciado: 'A energia que move o ciclo da água (evaporação, formação de nuvens, chuva) vem sobretudo do calor interno da Terra.',
            correta: false,
            explicacao: 'A água evapora-se graças à energia solar, que aquece os oceanos e a superfície. O calor interno move o manto e as placas e está na origem dos vulcões e dos sismos.',
            errosTipicos: [
              { codigo: 'ciclo_da_agua_movido_pelo_calor_interno', explicacao: 'Quem evapora a água e move a atmosfera é a energia solar (externa); o calor interno da Terra move o manto e as placas.' },
            ],
          },
        ],
      },
      // ------------------------------------------------------------------ 1.2
      {
        id: 'ciclo-rochas',
        titulo: 'Ciclo das rochas',
        ae: [
          'Explicar a génese de cada tipo de rocha, atendendo às suas características próprias, integrando-os no esquema do ciclo litológico.',
        ],
        minutos: 20,
        essencial: [
          {
            tipo: 'definicao',
            texto: 'Um **mineral** é uma substância natural e sólida, em geral inorgânica, com uma composição química definida (ou que varia dentro de limites estreitos) e uma estrutura cristalina: os átomos estão arrumados de forma ordenada e repetida. Exemplos: quartzo (SiO₂), feldspatos, micas, calcite (CaCO₃).',
          },
          {
            tipo: 'definicao',
            texto: 'Uma **rocha** é um agregado natural de um ou mais minerais (ou de outros materiais, como vidro vulcânico ou restos de seres vivos). O granito é formado por quartzo, feldspatos e micas; o calcário é quase só calcite. Os minerais estudam-se em pormenor no 11.º ano; aqui interessa a **génese** de cada rocha, isto é, como se formou.',
          },
          {
            tipo: 'texto',
            texto: 'Pela sua génese, as rochas são de três tipos: **sedimentares**, **magmáticas** e **metamórficas**.',
          },
          ...textos('**Rochas sedimentares.** Formam-se à superfície da Terra, ou perto dela, em duas fases:\n1) **Sedimentogénese**, a formação e o depósito dos sedimentos. A **meteorização** altera e desagrega as rochas que estão à superfície, por processos físicos (gelo, variações de temperatura, raízes) e químicos (a água dissolve ou transforma minerais). A **erosão** arranca os fragmentos, o **transporte** leva-os (pela água, pelo vento ou pelo gelo) e a **sedimentação** deposita-os em camadas, quando o agente de transporte perde energia (num lago, no mar, na foz de um rio).\n2) **Diagénese**, a transformação dos sedimentos soltos em rocha. A **compactação** aperta os sedimentos com o peso dos que ficam por cima e expulsa a água; a **cimentação** cola os grãos com minerais que precipitam da água que circula entre eles.'),
          {
            tipo: 'quadro',
            cabecalho: ['Rochas sedimentares', 'Como se formam', 'Exemplos'],
            linhas: [
              ['**Detríticas**', 'acumulação de fragmentos (detritos) de outras rochas; classificam-se pelo tamanho do grão', 'conglomerado (balastros, > 2 mm), arenito (areia, de 1/16 a 2 mm), argilito (argila, grão invisível, < 1/256 mm)'],
              ['**Quimiogénicas**', 'precipitação de substâncias dissolvidas na água, por exemplo por evaporação', 'calcário de precipitação, sal-gema, gesso'],
              ['**Biogénicas**', 'acumulação e transformação de restos de seres vivos', 'calcário de conchas ou de recife, carvão'],
            ],
          },
          {
            tipo: 'texto',
            texto: 'As rochas sedimentares dispõem-se muitas vezes em **estratos** (camadas) e são as rochas onde se encontram **fósseis**, porque se formam à superfície, onde vivem os seres vivos, e a temperaturas baixas. Nas rochas metamórficas de grau baixo ainda se podem ver fósseis deformados (como as trilobites das ardósias de Valongo); o metamorfismo intenso e a fusão destroem-nos.',
          },
          ...textos('**Rochas magmáticas** (ou ígneas). Formam-se pelo **arrefecimento e cristalização** do magma, material rochoso fundido (com gases dissolvidos e alguns cristais) que se forma em profundidade, no manto ou na base da crosta. Quando chega à superfície e perde parte dos gases, chama-se **lava**. A velocidade de arrefecimento decide o tamanho dos cristais:\n• **Intrusivas** (ou plutónicas): o magma arrefece **devagar**, em profundidade, e os cristais têm tempo para crescer. Ficam **visíveis à vista desarmada** (textura granular). Exemplos: granito, gabro.\n• **Extrusivas** (ou vulcânicas): a lava arrefece **depressa**, à superfície, e os cristais ficam muito pequenos, invisíveis à vista desarmada, ou nem chegam a formar-se (vidro vulcânico, como a obsidiana): textura agranular ou vítrea. Podem ter **vesículas**, as bolhas deixadas pelos gases. Exemplos: basalto, riólito.'),
          {
            tipo: 'texto',
            texto: 'A composição do magma também conta: o granito (intrusivo) e o riólito (extrusivo) vêm de um magma rico em sílica e são claros; o gabro (intrusivo) e o basalto (extrusivo) vêm de um magma pobre em sílica e rico em ferro e magnésio, e são escuros.',
          },
          ...textos('**Rochas metamórficas.** Formam-se quando uma rocha que já existia (de qualquer tipo) é sujeita a **aumento de pressão e de temperatura**, em profundidade, e se transforma **no estado sólido, sem fundir**: os minerais recristalizam ou dão lugar a minerais novos, e a textura muda. Além da pressão e da temperatura, contam os fluidos que circulam e o tempo.\n• Com **pressão dirigida** (mais forte numa direção, como numa colisão de placas), os minerais achatados orientam-se em planos paralelos: a rocha fica com **foliação** e parte em placas ou mostra bandas. Exemplos: xisto (de argilitos), gnaisse (com bandas claras e escuras, de grau mais elevado).\n• Rochas **não foliadas**, com cristais engrenados, sem orientação. Acontece quando não há pressão dirigida, mas também quando a rocha é quase só de um mineral de grãos equidimensionais, que não se achatam: é o caso do mármore (de calcário, quase só calcite) e do quartzito (de arenito rico em quartzo), que não mostram foliação mesmo no metamorfismo regional. O mármore de Estremoz, por exemplo, formou-se por metamorfismo regional, na orogenia varisca.'),
          {
            tipo: 'texto',
            texto: 'O **metamorfismo regional** afeta grandes áreas, com pressão e temperatura altas, nas zonas de colisão de placas onde se formam cadeias de montanhas, e dá, em geral, rochas foliadas (mas o mármore e o quartzito também se formam assim). O **metamorfismo de contacto** dá-se à volta de uma intrusão de magma, sobretudo por aumento de temperatura, sem pressão dirigida, e dá rochas não foliadas.',
          },
          {
            tipo: 'esquema',
            id: 'bg-ciclo-rochas',
            opcoes: { rocha: 'magmatica' },
            legenda: 'O ciclo das rochas: toca num tipo de rocha para ver os caminhos que dela partem, ou num processo para ver que transformações faz. Repara que não há um caminho único: uma rocha magmática pode ser meteorizada, metamorfizada ou fundir de novo.',
          },
          {
            tipo: 'definicao',
            texto: 'O **ciclo litológico** (ou ciclo das rochas) liga os três tipos de rochas pelos processos que transformam umas nas outras: o **magma** cristaliza e dá rochas magmáticas; à superfície, qualquer rocha sofre **meteorização e erosão** e dá sedimentos, que a **diagénese** transforma em rochas sedimentares; em profundidade, o **metamorfismo** transforma qualquer rocha em rocha metamórfica; a temperaturas ainda mais altas, a rocha **funde** e volta a ser magma. Os processos à superfície são movidos pela energia solar e pela gravidade; os do interior, pelo calor interno.',
          },
          ...textos('**Atividade prática: identificar rochas em amostras de mão.** Uma amostra de mão é um pedaço de rocha do tamanho da mão. Observa-a pela ordem seguinte e regista o que vês:\n1) **Cor** (clara ou escura) e **brilho**.\n2) **Tamanho do grão**: vês os grãos ou os cristais à vista desarmada ou com uma lupa?\n3) **Arranjo**: os cristais estão engrenados uns nos outros (magmáticas, algumas metamórficas) ou são grãos colados por um cimento (sedimentares detríticas)? Há orientação em planos ou bandas (foliação)?\n4) **Outros sinais**: fósseis, estratos, vesículas.\n5) **Testes simples**: risca o vidro? (o quartzo risca; a calcite não). Faz **efervescência** com ácido clorídrico diluído? (a calcite, do calcário e do mármore, faz).\n**Segurança:** o teste do ácido faz-se com bata, óculos de proteção e luvas, com uma gota de ácido diluído e com o professor. Lava a amostra e as mãos no fim, e risca o vidro sobre a mesa, nunca contra a mão.'),
          {
            tipo: 'quadro',
            cabecalho: ['Rocha', 'Características observáveis', 'Génese', 'Tipo'],
            linhas: [
              ['**Granito**', 'cristais grandes, visíveis e engrenados, sem orientação; claro, com quartzo (cinzento e vítreo), feldspato (branco ou rosado) e mica (preta ou prateada, brilhante); risca o vidro', 'magma rico em sílica que arrefece devagar, em profundidade', 'magmática intrusiva'],
              ['**Basalto**', 'escuro (negro ou cinzento-escuro), de grão muito fino, sem cristais visíveis à vista desarmada; pode ter vesículas', 'lava pobre em sílica que arrefece depressa, à superfície', 'magmática extrusiva'],
              ['**Calcário**', 'claro (branco, bege ou cinzento), de grão fino; faz efervescência com o ácido; risca-se com um canivete; pode ter fósseis', 'precipitação de carbonato de cálcio na água, ou acumulação de conchas e esqueletos, seguida de diagénese', 'sedimentar quimiogénica ou biogénica'],
              ['**Arenito**', 'grãos de areia visíveis, colados por um cimento; áspero ao tato, como uma lixa; pode largar grãos quando se esfrega', 'areias transportadas e depositadas, depois compactadas e cimentadas', 'sedimentar detrítica'],
              ['**Argilito**', 'grão muito fino, invisível, suave ao tato; risca-se com facilidade; cheira a barro quando humedecido; pode partir em lâminas paralelas aos estratos', 'argila depositada em águas calmas (lagos, fundo do mar), depois compactada', 'sedimentar detrítica'],
              ['**Xisto**', 'foliação bem marcada: parte em placas finas; brilho acetinado das micas orientadas', 'metamorfismo regional (pressão dirigida e temperatura) de rochas argilosas, como o argilito', 'metamórfica foliada'],
              ['**Mármore**', 'cristais de calcite visíveis e engrenados, com aspeto de açúcar, sem orientação; claro, às vezes com veios; faz efervescência com o ácido; risca-se com um canivete', 'metamorfismo, regional ou de contacto, de um calcário (a calcite recristaliza)', 'metamórfica não foliada'],
              ['**Gnaisse**', 'bandas alternadas claras (quartzo e feldspato) e escuras (micas); grão médio a grosseiro', 'metamorfismo de grau elevado (pressão e temperatura altas) de granitos ou de rochas argilosas', 'metamórfica foliada'],
              ['**Conglomerado**', 'fragmentos grandes (> 2 mm), arredondados (seixos), unidos por um cimento de grão fino', 'balastros rolados por rios ou pelas ondas, depositados e depois cimentados', 'sedimentar detrítica'],
              ['**Quartzito**', 'claro, muito duro (risca o vidro), com grãos de quartzo soldados (parte através dos grãos); não faz efervescência; sem orientação', 'metamorfismo de um arenito rico em quartzo', 'metamórfica não foliada'],
            ],
          },
          {
            tipo: 'exemplo',
            enunciado: 'Uma amostra de mão é branca, tem cristais visíveis e engrenados, sem orientação, e faz efervescência com ácido clorídrico diluído. Identifica a rocha e explica a sua génese.',
            resolucao: [
              'A efervescência mostra que tem calcite: é calcário ou mármore.',
              'Os cristais de calcite veem-se e estão engrenados, porque recristalizaram; num calcário, o grão é fino e não se veem cristais. Logo, é **mármore**.',
              'Sem orientação, porque é quase só calcite: rocha metamórfica não foliada. Formou-se pelo metamorfismo de um calcário, cuja calcite recristalizou com o aumento de pressão e de temperatura, sem fundir.',
            ],
          },
          {
            tipo: 'erro-frequente',
            texto: 'Três confusões habituais nas amostras de mão. **Mármore e quartzito** são ambos claros e sem orientação: o mármore faz efervescência e risca-se com um canivete; o quartzito não faz efervescência e risca o vidro. **Calcário e mármore** fazem ambos efervescência: no mármore vês cristais; no calcário, não. **Granito e gnaisse** têm os mesmos minerais: no gnaisse estão alinhados em bandas; no granito, não. E lembra-te de que, no metamorfismo, a rocha **não funde**: se fundir, forma magma.',
          },
        ],
        resumo: [
          'Mineral: substância natural, sólida, com composição química definida e estrutura cristalina; rocha: agregado de minerais (ou de outros materiais).',
          'Sedimentares: meteorização, erosão, transporte e sedimentação, seguidas de diagénese (compactação e cimentação); detríticas, quimiogénicas e biogénicas; têm estratos e podem ter fósseis.',
          'Magmáticas: arrefecimento e cristalização do magma; intrusivas (devagar, em profundidade, cristais visíveis) e extrusivas (depressa, à superfície, cristais invisíveis).',
          'Metamórficas: aumento de pressão e de temperatura, no estado sólido; foliadas (pressão dirigida: xisto, gnaisse) e não foliadas (quase de um só mineral, ou sem pressão dirigida: mármore, quartzito).',
          'Ciclo litológico: qualquer rocha pode transformar-se noutra, por caminhos diferentes.',
          'Amostras de mão: cor, tamanho do grão, arranjo, foliação, fósseis, vesículas, dureza e efervescência com ácido.',
        ],
        quiz: [
          {
            id: 'ciclo-rochas-q01',
            tipo: 'escolha',
            enunciado: 'O basalto tem cristais tão pequenos que não se veem à vista desarmada. Porquê?',
            opcoes: [
              'A lava arrefeceu depressa, já à superfície da Terra.',
              'O magma arrefeceu devagar, a grande profundidade.',
              'Formou-se a partir de grãos finos de argila compactados.',
            ],
            correta: 0,
            explicacao: 'O basalto é uma rocha magmática extrusiva: a lava arrefece depressa à superfície e os cristais não têm tempo para crescer.',
            errosTipicos: [
              { codigo: 'trocou_arrefecimento_lento_com_rapido', opcao: 1, explicacao: 'O arrefecimento lento, em profundidade, dá cristais grandes (como no granito). Cristais muito pequenos indicam arrefecimento rápido, à superfície.' },
              { codigo: 'grao_fino_como_rocha_detritica', opcao: 2, explicacao: 'Grãos compactados formam rochas sedimentares detríticas, como o argilito. O basalto é formado por cristais que cresceram a partir da lava.' },
            ],
          },
          {
            id: 'ciclo-rochas-q02',
            tipo: 'escolha',
            enunciado: 'Que processo transforma sedimentos soltos em rocha sedimentar?',
            opcoes: [
              'A meteorização das rochas, que dá sedimentos.',
              'A diagénese: compactação e cimentação.',
              'O metamorfismo, a grande profundidade.',
            ],
            correta: 1,
            explicacao: 'A diagénese (compactação e cimentação) transforma os sedimentos depositados em rocha sedimentar.',
            errosTipicos: [
              { codigo: 'meteorizacao_em_vez_de_diagenese', opcao: 0, explicacao: 'A meteorização das rochas dá sedimentos, mas vem antes: altera e desagrega as rochas, produzindo os sedimentos. Quem os transforma em rocha é a diagénese.' },
              { codigo: 'confundiu_diagenese_com_metamorfismo', opcao: 2, explicacao: 'O metamorfismo transforma uma rocha que já existe, a pressão e temperatura altas. A transformação de sedimentos em rocha, perto da superfície, é a diagénese.' },
            ],
          },
          {
            id: 'ciclo-rochas-q03',
            tipo: 'vf',
            enunciado: 'No metamorfismo, a rocha transforma-se no estado sólido, sem fundir: os minerais recristalizam ou dão lugar a minerais novos.',
            correta: true,
            explicacao: 'É verdade: no metamorfismo a rocha transforma-se no estado sólido, sem fundir. Se fundir, forma magma, e o que cristalizar depois é uma rocha magmática.',
            errosTipicos: [
              { codigo: 'metamorfismo_com_fusao', explicacao: 'Respondeste falso, mas é verdade: o metamorfismo dá-se no estado sólido, e os minerais recristalizam sem a rocha fundir. Se a rocha fundir, forma-se magma.' },
            ],
          },
          {
            id: 'ciclo-rochas-q04',
            tipo: 'escolha',
            enunciado: 'Uma amostra de mão é clara, tem grãos de quartzo soldados (parte através dos grãos), não faz efervescência com ácido clorídrico diluído e risca o vidro. Que rocha é?',
            opcoes: [
              'Mármore (rocha metamórfica).',
              'Arenito (rocha sedimentar).',
              'Quartzito (rocha metamórfica).',
            ],
            correta: 2,
            explicacao: 'Grãos de quartzo soldados, dureza alta e nenhuma efervescência: é um quartzito, rocha metamórfica que resulta do metamorfismo de um arenito.',
            errosTipicos: [
              { codigo: 'quartzito_como_marmore', opcao: 0, explicacao: 'O mármore é de calcite: faz efervescência com o ácido e não risca o vidro. Esta amostra não faz efervescência e risca o vidro.' },
              { codigo: 'quartzito_como_arenito', opcao: 1, explicacao: 'No arenito os grãos estão colados por um cimento e a rocha parte à volta deles; aqui os grãos estão soldados e a rocha parte através deles, o que indica metamorfismo.' },
            ],
          },
          {
            id: 'ciclo-rochas-q05',
            tipo: 'escolha',
            enunciado: 'Que rocha se forma pelo metamorfismo de um calcário?',
            opcoes: [
              'Quartzito.',
              'Mármore.',
              'Ardósia.',
            ],
            correta: 1,
            explicacao: 'A calcite do calcário recristaliza e forma o mármore, que continua a fazer efervescência com o ácido.',
            errosTipicos: [
              { codigo: 'calcario_metamorfizado_como_quartzito', opcao: 0, explicacao: 'O quartzito vem do metamorfismo de um arenito rico em quartzo, não de um calcário.' },
              { codigo: 'calcario_metamorfizado_como_ardosia', opcao: 2, explicacao: 'A ardósia vem do metamorfismo de baixo grau de rochas argilosas, como o argilito (é o caso das ardósias de Valongo); o calcário dá mármore.' },
            ],
          },
        ],
      },
      // ------------------------------------------------------------------ 1.3
      {
        id: 'raciocinio-tempo',
        titulo: 'Princípios do raciocínio geológico e idade da Terra',
        ae: [
          'Aplicar o princípio do atualismo (ou das causas atuais) na interpretação de evidências de processos geológicos ocorridos no passado (sequências estratigráficas, fósseis, tipos de rochas e formas de relevo).',
          'Aplicar princípios fundamentais da geologia: horizontalidade, sobreposição, continuidade lateral, sucessão e identidade paleontológica, interseção e inclusão.',
          'Distinguir métodos de datação relativa de métodos de datação numérica (radiométrica), identificando exemplos das suas potencialidades, limitações e complementaridade como métodos de investigação em Geologia.',
          'Relacionar a divisão do tempo geológico com eventos biológicos e geológicos reconhecidos ao longo da história da Terra.',
          'Reconhecer a importância da datação radiométrica (de rochas terrestres e extraterrestres) na definição temporal dessa escala.',
        ],
        minutos: 22,
        essencial: [
          {
            tipo: 'definicao',
            texto: '**Princípio do atualismo** (ou das causas atuais): os processos geológicos que hoje observamos, regidos pelas mesmas leis físicas e químicas, atuaram também no passado. A ideia vem de James Hutton e de Charles Lyell (séculos XVIII e XIX) e resume-se na frase «o presente é a chave do passado». Para interpretar uma rocha antiga, procura-se o processo atual que deixa as mesmas marcas.',
          },
          {
            tipo: 'quadro',
            cabecalho: ['Evidência numa rocha antiga', 'Processo atual que a explica', 'Conclusão'],
            linhas: [
              ['marcas de ondulação num arenito', 'a água das praias e dos rios pouco fundos ondula a areia do fundo', 'a areia depositou-se em água pouco funda (sequência estratigráfica)'],
              ['fendas de dessecação num argilito', 'a lama que seca ao sol abre fendas em polígonos', 'o local esteve exposto ao ar e secou'],
              ['fósseis de corais num calcário', 'os corais atuais vivem em mares quentes, pouco fundos e de águas limpas', 'ali havia um mar quente e pouco fundo (fóssil)'],
              ['basalto em almofadas («pillow lavas»)', 'a lava que sai debaixo de água arrefece em formas arredondadas', 'houve uma erupção submarina (tipo de rocha)'],
              ['vale em U, com rochas polidas e estriadas', 'os glaciares atuais escavam vales em U e riscam as rochas', 'o vale foi escavado por um glaciar (forma de relevo)'],
            ],
          },
          {
            tipo: 'texto',
            texto: 'O atualismo tem limites: as leis são as mesmas, mas a intensidade e o ritmo dos processos podem ter sido diferentes (houve impactos de asteroides e, no início, a atmosfera não tinha oxigénio livre).',
          },
          {
            tipo: 'texto',
            texto: '**Princípios do raciocínio geológico.** Permitem ordenar os acontecimentos registados nas rochas, do mais antigo para o mais recente:',
          },
          {
            tipo: 'quadro',
            cabecalho: ['Princípio', 'O que diz'],
            linhas: [
              ['**Horizontalidade**', 'os sedimentos depositam-se em camadas horizontais (ou quase); se os estratos estão inclinados ou dobrados, foram deformados depois de se formarem'],
              ['**Sobreposição**', 'numa sequência que não foi invertida, cada estrato é mais antigo do que os que estão por cima e mais recente do que os que estão por baixo'],
              ['**Continuidade lateral**', 'um estrato tem a mesma idade em toda a sua extensão; estratos iguais dos dois lados de um vale foram, antes da erosão, um só'],
              ['**Sucessão paleontológica**', 'os fósseis sucedem-se pela mesma ordem em toda a parte: cada intervalo de tempo tem o seu conjunto de espécies, e uma espécie extinta não volta a aparecer'],
              ['**Identidade paleontológica**', 'estratos com os mesmos fósseis de idade têm a mesma idade, mesmo que estejam muito afastados'],
              ['**Interseção**', 'uma estrutura que corta rochas (falha, filão, intrusão) é mais recente do que as rochas que corta'],
              ['**Inclusão**', 'os fragmentos de uma rocha incluídos noutra são mais antigos do que a rocha que os contém'],
            ],
          },
          {
            tipo: 'texto',
            texto: 'Uma **discordância** é uma superfície de erosão entre dois conjuntos de estratos: marca um intervalo de tempo em que não houve deposição ou em que as rochas foram erodidas. Os estratos acima da discordância são mais recentes do que tudo o que ela corta.',
          },
          {
            tipo: 'esquema',
            id: 'bg-estratos',
            legenda: 'Um corte geológico gerado ao acaso, com estratos, uma falha, uma intrusão ou as duas e, às vezes, uma discordância. Ordena os elementos do mais antigo para o mais recente e verifica: vês o princípio usado em cada passo. «Novo corte» dá outro exercício.',
          },
          {
            tipo: 'erro-frequente',
            texto: 'Não invertas a interseção nem a inclusão: quem **corta** é mais **recente** do que o que é cortado, e quem **está incluído** é mais **antigo** do que a rocha que o contém. E a sobreposição só vale se a sequência não tiver sido invertida (numa dobra muito apertada, os estratos de baixo podem ser os mais recentes).',
          },
          {
            tipo: 'definicao',
            texto: '**Fósseis de idade** (ou estratigráficos): de espécies que viveram pouco tempo (em termos geológicos) e se espalharam por uma grande área. Servem para datar e correlacionar estratos. Exemplos: trilobites (Paleozoico) e amonites (Mesozoico). **Fósseis de fácies**: de espécies que viveram muito tempo, mas só em ambientes muito particulares. Indicam o ambiente em que a rocha se formou (o paleoambiente). Exemplo: os corais, de mares quentes e pouco fundos.',
          },
          {
            tipo: 'texto',
            texto: '**Datação relativa e datação numérica.** A **datação relativa** ordena os acontecimentos (mais antigo ou mais recente), sem dar a idade em anos. Usa os princípios acima e os fósseis de idade. A **datação numérica** (ou radiométrica) dá a idade em anos, com uma margem de incerteza, a partir do decaimento de isótopos radioativos.',
          },
          {
            tipo: 'definicao',
            texto: 'Num isótopo radioativo, os núcleos instáveis do **isótopo-pai** decaem e transformam-se em núcleos estáveis do **isótopo-filho**. O decaimento tem um ritmo constante, que não muda com a temperatura, a pressão ou a composição da rocha. A **meia-vida** é o tempo ao fim do qual metade dos núcleos do isótopo-pai decaiu.',
          },
          {
            tipo: 'formula',
            texto: 'Ao fim de $n$ meias-vidas (com $n$ inteiro), resta do isótopo-pai a fração $$\\frac{1}{2^n} \\quad \\left(\\tfrac{1}{2},\\ \\tfrac{1}{4},\\ \\tfrac{1}{8},\\ \\tfrac{1}{16},\\ \\dots\\right)$$ e a idade é $$t = n \\times \\text{meia-vida}$$ Se o isótopo-filho tiver um só caminho de formação e não existir na rocha quando ela se formou, a razão filho/pai é $2^n - 1$ (1, 3, 7, 15, …).',
          },
          {
            tipo: 'quadro',
            cabecalho: ['Isótopo-pai → isótopo-filho', 'Meia-vida', 'Serve para datar'],
            linhas: Object.keys(MV).map((k) => [parTexto(k), anos(tMeia(k)), USOS[k]]),
          },
          {
            tipo: 'texto',
            texto: '**O caso do ' + K40.pai + '.** O ' + K40.pai + ' decai por dois caminhos: a maior parte dá ' + K40.outroFilho + ' e só uma pequena parte dá ' + K40.filho + ', o isótopo-filho que os geólogos medem. Por isso, com o ' + K40.pai + ' a razão filho/pai **não** é $2^n - 1$: usa só a fração de ' + K40.pai + ' que resta.',
          },
          {
            tipo: 'exemplo',
            enunciado: 'Numa escoada de basalto, resta $\\tfrac{1}{4}$ do ' + K40.pai + ' que a rocha tinha quando se formou. A meia-vida do ' + K40.pai + ' é de ' + anos(tMeia('K-40')) + '. Calcula a idade da escoada.',
            resolucao: [
              '$\\tfrac{1}{4} = \\tfrac{1}{2^2}$: passaram $n = 2$ meias-vidas.',
              '$t = 2 \\times ' + cient(tMeia('K-40')) + ' = ' + cient(G.idadeRadiometrica('K-40', 2)) + '$ anos.',
            ],
            resultado: 2 * tMeia('K-40'),
            verificar: () => G.idadeRadiometrica('K-40', 2),
          },
          {
            tipo: 'exemplo',
            enunciado: 'Num cristal de zircão, por cada núcleo de ' + MV['U-235'].pai + ' há 3 núcleos de ' + MV['U-235'].filho + ' (razão filho/pai = 3). Supõe que o cristal não tinha ' + MV['U-235'].filho + ' quando se formou. Com a meia-vida do ' + MV['U-235'].pai + ' (' + anos(tMeia('U-235')) + '), calcula a idade do cristal.',
            resolucao: [
              'De cada 4 núcleos de ' + MV['U-235'].pai + ' iniciais, resta 1: a fração de pai é $\\tfrac{1}{4}$ (a razão filho/pai $2^n - 1 = 3$ dá o mesmo).',
              '$\\tfrac{1}{4} = \\tfrac{1}{2^2}$, logo $n = 2$.',
              '$t = 2 \\times ' + cient(tMeia('U-235')) + ' = ' + cient(G.idadeRadiometrica('U-235', 2)) + '$ anos.',
            ],
            resultado: 2 * tMeia('U-235'),
            verificar: () => G.idadeRadiometrica('U-235', 2),
          },
          {
            tipo: 'esquema',
            id: 'bg-decaimento',
            opcoes: { par: 'U-235', n: 2 },
            legenda: 'Escolhe o par isótopo-pai/isótopo-filho e o número de meias-vidas: vês a fração de pai a cair para metade em cada meia-vida, a de filho a subir, e a idade correspondente.',
          },
          {
            tipo: 'erro-frequente',
            texto: 'A idade **multiplica** o número de meias-vidas pela meia-vida; não se divide. E o número de meias-vidas não é o denominador da fração: $\\tfrac{1}{8}$ corresponde a $n = 3$ (porque $2^3 = 8$), não a $n = 8$. Não confundas também a razão filho/pai com a fração de pai: uma razão filho/pai de 3 quer dizer que resta $\\tfrac{1}{4}$ do pai.',
          },
          {
            tipo: 'quadro',
            cabecalho: ['', 'Datação relativa', 'Datação numérica (radiométrica)'],
            linhas: [
              ['Potencialidades', 'aplica-se a qualquer sequência de rochas, no campo, e permite correlacionar estratos de locais afastados (fósseis de idade)', 'dá a idade em anos; data rochas sem fósseis, como as magmáticas, e rochas de outros corpos do Sistema Solar'],
              ['Limitações', 'não dá idades em anos; falha se a sequência estiver invertida ou incompleta (discordâncias)', 'precisa de minerais com isótopos radioativos e de rochas que não tenham ganho nem perdido isótopos; nas sedimentares detríticas, data os grãos (mais antigos), não a rocha; cada par só serve numa gama de idades'],
            ],
          },
          {
            tipo: 'exemplo',
            enunciado: 'Complementaridade: um estrato de arenito com fósseis está entre duas escoadas de basalto. A de baixo tem 120 milhões de anos e a de cima, 100 milhões de anos (datação radiométrica). Que idade tem o arenito?',
            resolucao: [
              'Pelo princípio da sobreposição, o arenito é mais recente do que a escoada de baixo e mais antigo do que a de cima.',
              'O arenito não se data diretamente (os grãos são mais antigos do que a rocha), mas fica entre as duas idades: entre 100 e 120 milhões de anos.',
              'Os fósseis de idade do arenito permitem depois dar esta idade a estratos com os mesmos fósseis noutros locais (identidade paleontológica).',
            ],
          },
          {
            tipo: 'texto',
            texto: '**A idade da Terra.** As rochas terrestres mais antigas não guardam a idade da Terra, porque a crosta primitiva foi erodida, fundida e reciclada pela dinâmica do planeta. Os gnaisses de Acasta (Canadá), as rochas mais antigas conhecidas, têm ≈ ' + idadeDe('Acasta') + ' Ma, e os grãos de zircão de Jack Hills (Austrália), os minerais mais antigos conhecidos, ≈ ' + idadeDe('Jack Hills') + ' Ma: menos do que a Terra. A idade da Terra vem da datação radiométrica de **rochas extraterrestres**: os meteoritos mais primitivos formaram-se com o Sistema Solar e nunca foram transformados. Dão cerca de **' + IDADE_TERRA_GA + ' Ga** (mil milhões de anos), a idade que se dá à Terra. As rochas da Lua, trazidas pelas missões Apollo, também são muito antigas e confirmam esta história.',
          },
          {
            tipo: 'texto',
            texto: '**A escala do tempo geológico** divide a história da Terra em **éons**, divididos em **eras**, divididas em **períodos**. Os limites correspondem a grandes acontecimentos biológicos e geológicos registados nas rochas: o aparecimento de grupos de seres vivos, as **extinções em massa**, as grandes mudanças do clima e da geografia. A ordem das divisões foi construída com a datação relativa (estratos e fósseis); as idades em anos dos limites vêm da **datação radiométrica** de rochas terrestres (por exemplo, cinzas vulcânicas intercaladas nos estratos) e extraterrestres. Ma quer dizer milhões de anos e Ga, mil milhões de anos.',
          },
          {
            tipo: 'texto',
            texto: 'Nas tabelas, a divisão mais recente fica em cima, como nos estratos. As idades são **aproximadas** (Carta Cronoestratigráfica Internacional da ICS, versão de 2026): não as precisas de decorar ao milhão de anos. Importa a ordem e os grandes acontecimentos. O Fanerozoico, o éon da ' + FANEROZOICO.eventos[0].replace(/ \(.*\)$/, '') + ', é só o último bocado: os éons anteriores, o Pré-Câmbrico, ocupam cerca de ' + PRE_CAMBRICO + ' % da história da Terra.',
          },
          {
            tipo: 'quadro',
            cabecalho: ['Éon', 'Era', 'Começou há', 'Principais acontecimentos'],
            linhas: LINHAS_EONS_ERAS,
          },
          {
            tipo: 'quadro',
            cabecalho: ['Era', 'Período', 'Começou há', 'Acontecimentos'],
            linhas: LINHAS_PERIODOS,
          },
          {
            tipo: 'texto',
            texto: 'Uma nota sobre o Cretácico: a carta atual da ICS põe a sua base em ' + aprox(CRETACICO.inicioMa) + ', mas muitos manuais e cartas mais antigas arredondam-na para ≈ 145 Ma. As duas leituras são aceites; o que não muda é a ordem (Jurássico antes do Cretácico) e o fim do Cretácico, a ' + aprox(CRETACICO.fimMa) + ', com a extinção dos dinossauros não avianos.',
          },
        ],
        resumo: [
          'Atualismo: os processos atuais explicam as marcas que o passado deixou nas rochas («o presente é a chave do passado»).',
          'Princípios: horizontalidade, sobreposição, continuidade lateral, sucessão e identidade paleontológica, interseção (quem corta é mais recente) e inclusão (quem está incluído é mais antigo).',
          'Fósseis de idade (pouco tempo, grande área): datam e correlacionam; fósseis de fácies (só num ambiente): indicam o paleoambiente.',
          'Datação relativa: ordena, sem anos; datação numérica (radiométrica): idade em anos; complementam-se.',
          'Ao fim de $n$ meias-vidas resta $\\tfrac{1}{2^n}$ do isótopo-pai e $t = n \\times$ meia-vida; com o ' + K40.pai + ', só a fração de pai (também dá ' + K40.outroFilho + ').',
          'A Terra tem ≈ ' + IDADE_TERRA_GA + ' Ga (datação de meteoritos); a escala do tempo geológico divide-se em éons, eras e períodos, com limites marcados por grandes acontecimentos.',
        ],
        quiz: [
          {
            id: 'raciocinio-tempo-q01',
            tipo: 'numerica',
            enunciado: 'Numa rocha vulcânica resta $\\tfrac{1}{8}$ do ' + K40.pai + ' que ela tinha quando se formou. A meia-vida do ' + K40.pai + ' é de ' + anos(tMeia('K-40')) + '. Calcula a idade da rocha, em milhões de anos (Ma).',
            resposta: G.idadeRadiometrica('K-40', 3) / 1e6,
            tolerancia: 1,
            resolucao: [
              '$\\tfrac{1}{8} = \\tfrac{1}{2^3}$: passaram $n = 3$ meias-vidas.',
              '$t = 3 \\times ' + cient(tMeia('K-40')) + ' = ' + cient(G.idadeRadiometrica('K-40', 3)) + '$ anos $= ' + G.idadeRadiometrica('K-40', 3) / 1e6 + '$ Ma.',
            ],
            verificar: () => G.idadeRadiometrica('K-40', 3) / 1e6,
            errosTipicos: [
              { codigo: 'usou_o_denominador_como_numero_de_meias_vidas', valor: G.idadeRadiometrica('K-40', 8) / 1e6, explicacao: 'Usaste $n = 8$, o denominador da fração, e obtiveste ' + inteiro(G.idadeRadiometrica('K-40', 8) / 1e6) + ' Ma. Mas $\\tfrac{1}{8} = \\tfrac{1}{2^3}$, por isso $n = 3$ e $t = ' + G.idadeRadiometrica('K-40', 3) / 1e6 + '$ Ma.' },
              { codigo: 'dividiu_a_meia_vida_pelo_numero_de_meias_vidas', valor: Math.round(tMeia('K-40') / 3 / 1e5) / 10, explicacao: 'Dividiste a meia-vida por 3 e obtiveste ≈ ' + dec(Math.round(tMeia('K-40') / 3 / 1e5) / 10) + ' Ma. Cada meia-vida soma tempo: a idade é $3 \\times$ meia-vida $= ' + G.idadeRadiometrica('K-40', 3) / 1e6 + '$ Ma.' },
            ],
          },
          {
            id: 'raciocinio-tempo-q02',
            tipo: 'escolha',
            enunciado: 'Um filão de basalto corta três estratos de arenito, mas não corta o estrato de calcário que o cobre. O filão é…',
            opcoes: [
              'mais recente do que o arenito e mais recente do que o calcário.',
              'mais antigo do que o arenito e mais antigo do que o calcário.',
              'mais antigo do que o arenito e mais recente do que o calcário.',
              'mais recente do que o arenito e mais antigo do que o calcário.',
            ],
            correta: 3,
            explicacao: 'Pelo princípio da interseção, o filão é mais recente do que o arenito que corta. O calcário cobre-o sem ser cortado: depositou-se depois (sobreposição).',
            errosTipicos: [
              { codigo: 'inverteu_o_principio_da_intersecao', opcao: 1, explicacao: 'Disseste que o filão é mais antigo do que o arenito e mais antigo do que o calcário. Quanto ao calcário está certo, mas o filão corta o arenito e, para cortar uma rocha, ela tem de já lá estar: quem corta é mais recente do que o que é cortado (interseção).' },
              { codigo: 'ignorou_a_sobreposicao', opcao: 0, explicacao: 'Disseste que o filão é mais recente do que o arenito e mais recente do que o calcário. Quanto ao arenito está certo, mas o calcário está por cima do filão e não é cortado por ele: depositou-se depois, por isso é mais recente do que o filão.' },
              { codigo: 'trocou_intersecao_e_sobreposicao', opcao: 2, explicacao: 'Disseste que o filão é mais antigo do que o arenito e mais recente do que o calcário. Trocaste as duas relações: o filão corta o arenito, por isso é mais recente do que ele (interseção); o calcário cobre-o sem ser cortado, por isso é mais antigo do que o calcário (sobreposição).' },
            ],
          },
          {
            id: 'raciocinio-tempo-q03',
            tipo: 'vf',
            enunciado: 'Os corais são bons fósseis de idade, porque indicam que a rocha se formou num mar quente e pouco fundo.',
            correta: false,
            explicacao: 'Indicar o ambiente é próprio dos fósseis de fácies, e os corais são-no: existem há muito tempo, mas só em mares quentes e pouco fundos. Os fósseis de idade são de espécies que viveram pouco tempo e numa grande área, como as amonites.',
            errosTipicos: [
              { codigo: 'trocou_fossil_de_idade_com_facies', explicacao: 'Fósseis que indicam o ambiente são fósseis de fácies; os de idade são de espécies de vida curta e grande distribuição, que permitem datar.' },
            ],
          },
          {
            id: 'raciocinio-tempo-q04',
            tipo: 'escolha',
            enunciado: 'Que método permite saber a idade, em anos, de uma escoada de basalto?',
            opcoes: [
              'O princípio da sobreposição aplicado aos estratos.',
              'A datação radiométrica de minerais do basalto.',
              'Os fósseis de idade dos estratos à volta do basalto.',
            ],
            correta: 1,
            explicacao: 'Só a datação numérica (radiométrica) dá idades em anos; os princípios e os fósseis ordenam os acontecimentos (datação relativa).',
            errosTipicos: [
              { codigo: 'datacao_relativa_como_numerica', opcao: 0, explicacao: 'A sobreposição diz o que é mais antigo ou mais recente, mas não dá a idade em anos: é datação relativa.' },
              { codigo: 'fosseis_dao_idade_em_anos', opcao: 2, explicacao: 'Os fósseis de idade datam por comparação (relativa); a idade em anos dos estratos com esses fósseis vem da datação radiométrica.' },
            ],
          },
          {
            id: 'raciocinio-tempo-q05',
            tipo: 'escolha',
            enunciado: 'Porque é que não se usa o ¹⁴C para datar um osso de dinossauro com cerca de 70 Ma?',
            opcoes: [
              'A meia-vida do ¹⁴C é tão longa que, em 70 Ma, quase não decaiu.',
              'O ¹⁴C decai mais depressa depois de o osso ficar enterrado.',
              'Em 70 Ma passaram milhares de meias-vidas: quase não resta ¹⁴C.',
            ],
            correta: 2,
            explicacao: 'Com uma meia-vida de ' + anos(tMeia('C-14')) + ', ao fim de umas dezenas de milhares de anos já quase não resta ¹⁴C para medir. Para idades de milhões de anos usam-se pares de meia-vida longa, em rochas vizinhas.',
            errosTipicos: [
              { codigo: 'meia_vida_curta_vista_como_longa', opcao: 0, explicacao: 'A meia-vida do ¹⁴C é de ' + anos(tMeia('C-14')) + ', muito curta face a 70 Ma: passaram milhares de meias-vidas e o ¹⁴C desapareceu quase todo.' },
              { codigo: 'decaimento_depende_das_condicoes', opcao: 1, explicacao: 'O ritmo do decaimento é constante: não depende da temperatura, da pressão nem do enterramento. O problema é a meia-vida curta.' },
            ],
          },
          {
            id: 'raciocinio-tempo-q06',
            tipo: 'escolha',
            enunciado: 'Quando se deu a extinção em massa que eliminou os dinossauros não avianos?',
            opcoes: [
              'No Paleozoico, com a extinção do fim do Pérmico.',
              'No limite entre o Mesozoico e o Cenozoico.',
              'No Cenozoico, com o aparecimento dos primeiros humanos.',
            ],
            correta: 1,
            explicacao: 'A extinção do fim do Cretácico (' + aprox(CRETACICO.fimMa) + ') marca o fim do Mesozoico e o início do Cenozoico. Os primeiros humanos surgiram dezenas de milhões de anos depois.',
            errosTipicos: [
              { codigo: 'extincao_do_permico_com_a_do_cretacico', opcao: 0, explicacao: 'Disseste no Paleozoico, com a extinção do fim do Pérmico. Essa extinção (≈ 252 Ma) foi a maior de todas, mas foi antes dos dinossauros, que surgiram no Triásico.' },
              { codigo: 'dinossauros_com_humanos', opcao: 2, explicacao: 'Disseste no Cenozoico, com o aparecimento dos primeiros humanos. Mas os dinossauros não avianos extinguiram-se há ' + aprox(CRETACICO.fimMa) + '; os primeiros hominíneos só surgiram há uns 7 Ma. Nunca viveram ao mesmo tempo.' },
            ],
          },
        ],
      },
      // ------------------------------------------------------------------ 1.4
      {
        id: 'tectonica',
        titulo: 'Mobilismo e Tectónica de Placas',
        ae: [
          'Reconhecer a Tectónica de Placas como a teoria/dinâmica fundamental das Ciências da Terra, que engloba formas, conceitos e processos associados aos limites de placas litosféricas (placas litosféricas, limites divergentes, convergentes e transformantes, riftes e dorsais, zonas de subducção e fossas oceânicas), cadeias de montanhas, sismos e vulcanismo.',
          'Relacionar as propriedades da litosfera e da astenosfera com a dinâmica da Tectónica de Placas (ex.: puxão de placa [slab-pull], empurrão de placa [ridge-push], orogénese, convecção mantélica, plumas mantélicas e isostasia).',
        ],
        minutos: 20,
        essencial: [
          {
            tipo: 'texto',
            texto: '**Da Deriva Continental à Tectónica de Placas.** Até ao início do século XX dominava o **fixismo**: os continentes e os oceanos teriam estado sempre no mesmo sítio. O **mobilismo** defende que se deslocam. A ideia passou por três etapas: a Deriva Continental, a Expansão dos Fundos Oceânicos e a Tectónica de Placas.',
          },
          {
            tipo: 'texto',
            texto: '**Deriva Continental** (Alfred Wegener, 1912–1915). Há cerca de 300 Ma, todos os continentes estavam unidos num supercontinente, a **Pangeia**, rodeado por um único oceano, a **Pantalassa**. A Pangeia começou a fragmentar-se há cerca de 200 Ma e os continentes afastaram-se até às posições atuais. Wegener apoiou-se em quatro tipos de argumentos:',
          },
          {
            tipo: 'quadro',
            cabecalho: ['Argumento', 'Evidência'],
            linhas: [
              ['**Morfológico**', 'as linhas de costa da América do Sul e de África encaixam como peças de um puzzle (ainda melhor se se usar o limite da plataforma continental)'],
              ['**Paleontológico**', 'os mesmos fósseis em continentes hoje separados por oceanos: o réptil de água doce Mesosaurus no Brasil e na África do Sul; a planta Glossopteris na América do Sul, África, Índia, Austrália e Antártida'],
              ['**Litológico**', 'rochas iguais e da mesma idade, e cadeias de montanhas antigas, que continuam de um continente para o outro quando se juntam (os Apalaches, na América do Norte, e as montanhas da Escócia e da Escandinávia)'],
              ['**Paleoclimático**', 'depósitos de glaciares com cerca de 300 Ma em zonas hoje tropicais (América do Sul, África, Índia), e jazidas de carvão, de florestas de clima quente, em zonas hoje frias'],
            ],
          },
          {
            tipo: 'texto',
            texto: 'A Deriva Continental foi rejeitada pela maioria dos cientistas, porque Wegener não explicou de forma convincente **que forças** moviam os continentes: propunha que os continentes «abriam caminho» pelo fundo oceânico, o que é fisicamente impossível.',
          },
          ...textos('**Expansão dos Fundos Oceânicos** (Harry Hess, anos 1960). Depois da Segunda Guerra Mundial, o sonar revelou o relevo dos fundos oceânicos: **dorsais** (cordilheiras submarinas com mais de 60 000 km, com um vale central, o **rifte**) e **fossas** (depressões estreitas e muito fundas). Hess propôs que nas dorsais sobe magma que forma **crosta oceânica nova**, que se afasta para os dois lados; nas fossas, a crosta antiga mergulha e regressa ao manto. As provas:\n• a **idade** das rochas do fundo aumenta com a distância à dorsal, de forma **simétrica** dos dois lados; as rochas mais antigas dos fundos oceânicos atuais têm, em geral, menos de 200 Ma, muito menos do que as dos continentes;\n• a espessura dos sedimentos no fundo também aumenta com a distância à dorsal;\n• o **paleomagnetismo**: ao arrefecer, os minerais magnéticos do basalto ficam orientados segundo o campo magnético da Terra, que inverte a sua polaridade de tempos a tempos. O fundo oceânico mostra faixas de polaridade normal e inversa, paralelas à dorsal e simétricas dos dois lados: um registo da expansão, como uma fita magnética.'),
          {
            tipo: 'esquema',
            id: 'fig-dorsal-subduccao',
            legenda: 'Uma dorsal e uma zona de subducção, em corte: toca na figura para separar as peças (dorsal com rifte, crosta oceânica nova, placa em subducção, fossa, arco vulcânico e plano de Benioff) e ler o papel de cada uma.',
          },
          {
            tipo: 'texto',
            texto: '**Taxa de expansão.** Se uma rocha do fundo tem uma idade conhecida e está a uma distância conhecida do eixo da dorsal, a sua velocidade média de afastamento é a distância a dividir pela idade. Como 1 km = 100 000 cm e 1 Ma = 1 000 000 de anos, **1 km/Ma = 0,1 cm/ano** (e 1 cm/ano = 10 km/Ma). A abertura total de um oceano, somando os dois lados da dorsal, vai de cerca de ' + EXP_MIN + ' cm/ano a cerca de ' + EXP_MAX + ' cm/ano, conforme a dorsal; nas dorsais lentas, é mais ou menos o ritmo a que crescem as unhas.',
          },
          {
            tipo: 'exemplo',
            enunciado: 'Uma rocha do fundo do Atlântico, a 500 km do eixo da dorsal, tem 25 Ma. Calcula a velocidade média com que se afastou da dorsal, em cm/ano.',
            resolucao: [
              '$v = \\dfrac{500\\ \\text{km}}{25\\ \\text{Ma}} = 20\\ \\text{km/Ma}$.',
              '$20\\ \\text{km/Ma} = \\dfrac{20 \\times 100\\,000\\ \\text{cm}}{1\\,000\\,000\\ \\text{anos}} = ' + dec(G.taxaExpansao(500, 25)) + '\\ \\text{cm/ano}$.',
              'Do outro lado, a rocha da mesma idade afastou-se outro tanto: o oceano abre ' + dec(2 * G.taxaExpansao(500, 25)) + ' cm/ano.',
            ],
            resultado: 2,
            verificar: () => G.taxaExpansao(500, 25),
          },
          {
            tipo: 'definicao',
            texto: '**Tectónica de Placas** (anos 1960–1970): a camada rígida exterior da Terra, a **litosfera** (a crosta e a parte de cima do manto, com cerca de ' + LITOSFERA + ' km de espessura média), está dividida em **placas litosféricas** que se movem, alguns centímetros por ano, sobre a **astenosfera**. A astenosfera é uma camada do manto **sólida**, mas quente e pouco rígida (plástica), que se deforma muito lentamente e deixa as placas deslizar. As placas transportam os continentes e os fundos oceânicos: os continentes não abrem caminho pelo oceano, vão com a placa. Como a Terra não aumenta de tamanho, a litosfera que se cria nas dorsais é compensada pela que se destrói nas zonas de subducção.',
          },
          {
            tipo: 'texto',
            texto: 'As placas principais são a Euroasiática, a Africana, a Norte-Americana, a Sul-Americana, a do Pacífico, a Indo-Australiana e a Antártica, além de outras menores (como a de Nazca e a das Filipinas). Os **limites** entre placas são de três tipos:',
          },
          {
            tipo: 'quadro',
            cabecalho: ['Limite', 'Movimento', 'Estruturas e fenómenos', 'Exemplos'],
            linhas: [
              ['**Divergente** (construtivo)', 'as placas afastam-se', 'rifte e dorsal; forma-se litosfera oceânica nova; vulcanismo basáltico e sismos pouco profundos', 'dorsal médio-atlântica (Açores, Islândia); rifte da África Oriental, num continente'],
              ['**Convergente** (destrutivo): oceânica–continental', 'aproximam-se; a placa oceânica, mais densa, mergulha (subducção)', 'fossa; plano de Benioff com sismos cada vez mais profundos; cordilheira com vulcões explosivos', 'Andes'],
              ['**Convergente**: oceânica–oceânica', 'aproximam-se; mergulha a placa oceânica mais antiga e densa', 'fossa; arco de ilhas vulcânicas; sismos profundos', 'fossa e ilhas Marianas; ilhas Tonga'],
              ['**Convergente**: continental–continental', 'chocam; nenhuma mergulha muito, porque a litosfera continental é pouco densa', 'colisão e **orogénese**: cadeia de montanhas com dobras e falhas; muitos sismos, quase sem vulcões', 'Himalaias, Alpes'],
              ['**Transformante** (conservativo)', 'deslizam lado a lado, em sentidos opostos', 'falha transformante; sismos pouco profundos; sem vulcanismo; não se cria nem se destrói litosfera', 'falha de Santo André (Califórnia); falha Glória (entre os Açores e Gibraltar)'],
            ],
          },
          {
            tipo: 'esquema',
            id: 'bg-limites',
            opcoes: { tipo: 'divergente' },
            legenda: 'Escolhe o tipo de limite e vê o corte com o movimento das placas e as estruturas que se formam. Compara as três convergências: só na colisão continental não há subducção nem vulcões.',
          },
          {
            tipo: 'texto',
            texto: 'A Tectónica de Placas é a teoria que une as Ciências da Terra: explica a distribuição dos **sismos** e dos **vulcões** (concentrados nos limites das placas, como no «Anel de Fogo» do Pacífico), a formação das **cadeias de montanhas**, das dorsais e das fossas, e a própria Deriva Continental. Há vulcões no interior das placas, os **pontos quentes**, que a teoria também explica (ver as plumas mantélicas, abaixo). Os sismos e os vulcões estudam-se em pormenor no tema seguinte.',
          },
          ...textos('**O que move as placas.** As propriedades da litosfera (rígida e fria, parte-se e gera sismos) e da astenosfera (quente e plástica, deforma-se lentamente) explicam a dinâmica das placas:\n• **Puxão de placa** (slab-pull): na zona de subducção, a litosfera oceânica, fria e mais densa do que a astenosfera, afunda-se no manto e arrasta o resto da placa. É considerado o motor mais importante: as placas com grandes zonas de subducção, como a do Pacífico, são as mais rápidas.\n• **Empurrão de placa** (ridge-push): a litosfera nova é quente e fica mais alta na dorsal; ao arrefecer, fica mais densa e desliza pela encosta da dorsal, afastando-se dela.\n• **Convecção mantélica**: o manto, embora sólido, flui muito lentamente; o material mais quente e menos denso sobe e o mais frio e denso desce, transportando o calor interno. As placas fazem parte desta circulação: a subducção é o ramo que desce.\n• **Plumas mantélicas**: colunas de material quente que sobem do manto profundo e formam **pontos quentes** com vulcões no interior das placas. A placa desloca-se por cima da pluma e forma uma cadeia de ilhas cada vez mais antigas (Havai).\n• **Orogénese**: a formação de cadeias de montanhas, sobretudo na colisão entre continentes. Em Portugal, os xistos e os granitos das Beiras e de Trás-os-Montes estão ligados à orogenia varisca, há cerca de 350 a 290 Ma: os xistos foram dobrados e metamorfizados e muitos granitos formaram-se nessa altura.\n• **Isostasia**: a litosfera está em equilíbrio sobre a astenosfera, como blocos de madeira a flutuar na água: as montanhas têm «raízes» de crosta que mergulham fundo. Quando a erosão retira material ou o gelo de um glaciar derrete, a litosfera sobe lentamente (a Escandinávia ainda sobe, desde o fim da última glaciação, até cerca de 1 cm por ano).'),
          {
            tipo: 'erro-frequente',
            texto: 'A **litosfera não é a crosta**: é a crosta mais a parte de cima do manto, rígidas. E a **astenosfera não é um mar de magma**: é sólida, só que plástica. As placas também não são os continentes: a maioria das placas tem litosfera continental e oceânica (a placa Africana tem África e metade do Atlântico Sul). Por fim, nas dorsais não é o magma que «empurra» as placas: sobe para ocupar o espaço que se abre quando elas se afastam.',
          },
        ],
        resumo: [
          'Deriva Continental (Wegener): a Pangeia fragmentou-se; argumentos morfológicos, paleontológicos, litológicos e paleoclimáticos; faltava um mecanismo.',
          'Expansão dos Fundos Oceânicos (Hess): nas dorsais forma-se crosta nova; idade, sedimentos e faixas paleomagnéticas simétricas em relação à dorsal.',
          'Taxa de expansão = distância à dorsal / idade; 1 cm/ano = 10 km/Ma; abertura total de ' + EXP_MIN + ' a ' + EXP_MAX + ' cm/ano.',
          'Tectónica de Placas: placas litosféricas rígidas movem-se sobre a astenosfera, sólida mas plástica.',
          'Limites divergentes (riftes e dorsais), convergentes (subducção e fossas, ou colisão e cadeias de montanhas) e transformantes (falhas transformantes).',
          'Motores e dinâmica: puxão de placa, empurrão de placa, convecção mantélica, plumas mantélicas; orogénese e isostasia.',
        ],
        quiz: [
          {
            id: 'tectonica-q01',
            tipo: 'escolha',
            enunciado: 'Qual destes argumentos de Wegener é paleontológico?',
            opcoes: [
              'Depósitos de glaciares antigos em zonas hoje tropicais.',
              'O encaixe das linhas de costa da América do Sul e de África.',
              'Fósseis de Mesosaurus no Brasil e na África do Sul.',
              'Montanhas antigas que continuam noutro continente.',
            ],
            correta: 2,
            explicacao: 'Os argumentos paleontológicos usam fósseis: o Mesosaurus, réptil de água doce, não podia atravessar um oceano, por isso a América do Sul e África estiveram unidas.',
            errosTipicos: [
              { codigo: 'argumento_paleoclimatico_como_paleontologico', opcao: 0, explicacao: 'Os depósitos de glaciares dizem como era o clima: é um argumento paleoclimático, não paleontológico (que usa fósseis).' },
              { codigo: 'argumento_morfologico_como_paleontologico', opcao: 1, explicacao: 'O encaixe das costas tem a ver com a forma dos continentes: é um argumento morfológico.' },
              { codigo: 'argumento_litologico_como_paleontologico', opcao: 3, explicacao: 'A continuidade das rochas e das montanhas é um argumento litológico (das rochas); o paleontológico usa fósseis.' },
            ],
          },
          {
            id: 'tectonica-q02',
            tipo: 'numerica',
            enunciado: 'Uma rocha do fundo oceânico, a 300 km do eixo da dorsal, tem 10 Ma. Calcula a velocidade média com que se afastou da dorsal, em cm/ano.',
            resposta: G.taxaExpansao(300, 10),
            tolerancia: 0.05,
            resolucao: [
              '$v = \\dfrac{300\\ \\text{km}}{10\\ \\text{Ma}} = 30\\ \\text{km/Ma}$',
              '$30\\ \\text{km/Ma} = \\dfrac{30 \\times 100\\,000\\ \\text{cm}}{1\\,000\\,000\\ \\text{anos}} = ' + dec(G.taxaExpansao(300, 10)) + '\\ \\text{cm/ano}$',
            ],
            verificar: () => G.taxaExpansao(300, 10),
            errosTipicos: [
              { codigo: 'deu_km_por_ma_como_cm_por_ano', valor: 300 / 10, explicacao: 'Calculaste 30 km/Ma e deste-o como cm/ano. Converte: 1 km/Ma = 0,1 cm/ano, logo 30 km/Ma = ' + dec(G.taxaExpansao(300, 10)) + ' cm/ano.' },
              { codigo: 'somou_os_dois_lados_da_dorsal', valor: 2 * G.taxaExpansao(300, 10), explicacao: 'Duplicaste a velocidade (' + dec(2 * G.taxaExpansao(300, 10)) + ' cm/ano), como se fosse a abertura total do oceano. A pergunta é a velocidade de afastamento desta rocha, de um só lado: ' + dec(G.taxaExpansao(300, 10)) + ' cm/ano.' },
            ],
          },
          {
            id: 'tectonica-q03',
            tipo: 'escolha',
            enunciado: 'Num limite convergente entre uma placa oceânica e uma placa continental, o que acontece?',
            opcoes: [
              'Mergulha a placa continental, por ser mais espessa.',
              'Mergulha a placa oceânica, por ser mais densa.',
              'Mergulha a placa continental, por ser mais densa.',
              'Mergulha a placa oceânica, por ser mais espessa.',
            ],
            correta: 1,
            explicacao: 'A litosfera oceânica é mais densa do que a continental e mergulha por baixo dela (subducção), formando uma fossa e uma cordilheira com vulcões, como os Andes.',
            errosTipicos: [
              { codigo: 'placa_continental_em_subduccao', opcao: 0, explicacao: 'Disseste que mergulha a placa continental, por ser mais espessa. O que decide quem mergulha é a densidade, não a espessura: a litosfera continental é menos densa e fica por cima.' },
              { codigo: 'litosfera_continental_julgada_mais_densa', opcao: 2, explicacao: 'Disseste que mergulha a placa continental, por ser mais densa. A litosfera continental, de rochas graníticas, é menos densa do que a oceânica, de rochas basálticas: fica por cima e é a oceânica que mergulha.' },
              { codigo: 'subduccao_atribuida_a_espessura', opcao: 3, explicacao: 'Disseste que mergulha a placa oceânica, por ser mais espessa. É a oceânica que mergulha, mas por ser mais densa, não mais espessa: a litosfera oceânica é, em geral, mais fina do que a continental.' },
            ],
          },
          {
            id: 'tectonica-q04',
            tipo: 'vf',
            enunciado: 'A litosfera inclui a crosta e também a parte de cima do manto.',
            correta: true,
            explicacao: 'É verdade: a litosfera é a crosta mais a parte de cima do manto, que juntas formam uma camada rígida com cerca de ' + LITOSFERA + ' km de espessura média.',
            errosTipicos: [
              { codigo: 'confundiu_litosfera_com_crosta', explicacao: 'Respondeste falso, mas é verdade: a litosfera não é só a crosta. Inclui a crosta e a parte de cima do manto: é definida pela rigidez, não pela composição.' },
            ],
          },
          {
            id: 'tectonica-q05',
            tipo: 'escolha',
            enunciado: 'Que estrutura se forma num limite divergente?',
            opcoes: [
              'Uma dorsal oceânica com vale de rifte.',
              'Uma fossa oceânica muito funda.',
              'Uma cadeia de montanhas de colisão.',
            ],
            correta: 0,
            explicacao: 'Num limite divergente as placas afastam-se: o magma sobe no rifte e forma litosfera oceânica nova, que constrói a dorsal.',
            errosTipicos: [
              { codigo: 'fossa_num_limite_divergente', opcao: 1, explicacao: 'As fossas formam-se onde uma placa mergulha, num limite convergente.' },
              { codigo: 'colisao_num_limite_divergente', opcao: 2, explicacao: 'As cadeias de colisão formam-se quando dois continentes chocam, num limite convergente.' },
            ],
          },
          {
            id: 'tectonica-q06',
            tipo: 'escolha',
            enunciado: 'O que é o puxão de placa (slab-pull)?',
            opcoes: [
              'A litosfera nova, alta na dorsal, desliza pela encosta.',
              'A placa densa que mergulha arrasta o resto da placa.',
              'O magma que sobe na dorsal empurra as placas para os lados.',
            ],
            correta: 1,
            explicacao: 'No puxão de placa, a litosfera oceânica, fria e mais densa do que a astenosfera, afunda-se no manto, na zona de subducção, e puxa o resto da placa atrás de si.',
            errosTipicos: [
              { codigo: 'trocou_puxao_com_empurrao_de_placa', opcao: 0, explicacao: 'Isso é o empurrão de placa (ridge-push), que atua na dorsal; o puxão atua na zona de subducção.' },
              { codigo: 'magma_empurra_as_placas', opcao: 2, explicacao: 'O magma sobe para ocupar o espaço que se abre entre as placas; não é ele que as empurra.' },
            ],
          },
        ],
      },
    ],
  });
})();
