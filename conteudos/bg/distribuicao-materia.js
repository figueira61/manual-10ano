globalThis.Manual = globalThis.Manual || {};

// Biologia e Geologia — Biologia: tema «Distribuição de matéria» (Domínio 5 do manual da aluna).
// Ordem dos subtemas e das secções: pontos 5.1–5.2 do índice do manual (spec §9): tecidos-condutores (distribuição de matéria nas
// plantas avasculares e vasculares; tecidos vasculares), transporte-plantas (absorção de água e sais minerais pela raiz; transporte
// da seiva xilémica; transporte da seiva floémica; atividades: subida da seiva e modelo de Münch) e transporte-animais (sistemas de
// transporte nos animais; sistema aberto e fechado; sistemas nos vertebrados; vasos sanguíneos; fluidos circulantes). Cada frase
// das AE fica no subtema da spec §4 (as 7 primeiras das 15 frases novas de Manual.ae.bg).
// Um termo, uma definição: «seiva xilémica (bruta)» e «seiva floémica (elaborada)» (o nome do índice primeiro), «células de
// companhia»; elementos de vaso e traqueídos são células mortas de parede lenhificada; os tubos crivosos são células vivas sem
// núcleo, com placas crivosas. Raiz: xilema e floema alternados; caule de dicotiledónea: feixes em anel; de monocotiledónea: feixes
// dispersos; folha: xilema voltado para a página superior. A osmose da raiz usa a definição de «Membrana e transportes» (4B).
// Tensão-coesão-adesão: com o solo seco a tensão sobe e o fluxo para. A pressão radicular só conta com transpiração baixa e solo
// húmido. Münch: sacarose carregada por transporte ativo na fonte, água por osmose, pressão, descarga no dreno; o sentido do
// floema nunca é universal: depende de onde estão a fonte e o dreno (Manual.biologia.sentidoFloema). Circulação: peixe simples
// (1 aurícula + 1 ventrículo, só sangue venoso no coração), anfíbio dupla incompleta (2 + 1, mistura no ventrículo; o sangue da pele
// volta à aurícula direita), ave e mamífero dupla completa (2 + 2). A artéria pulmonar leva sangue venoso. Eritrócitos: 4,0–5,0
// milhões por mm³ nas mulheres e 4,5–5,5 nos homens (cada item diz o sexo). Inseto: sistema aberto (hemolinfa); minhoca: sistema
// fechado (se o manual chama «corações» aos vasos contráteis é «a confirmar», por isso diz-se «por vezes chamados»).
// Os valores do sangue vêm de Manual.dadosBiologia e o sentido do floema de Manual.biologia. A respiração e as trocas gasosas são
// dos outros subtemas da Fase 4C; a síntese de proteínas e a replicação do DNA são do 11.º ano.
(function () {
  const D = Manual.dadosBiologia;
  const B = Manual.biologia;

  // ---------- formatação ----------
  const dec = (x) => String(x).replace('.', ',');
  const um = (x) => dec(x.toFixed(1));
  const milhares = (n) => (n >= 10000 ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : String(n));
  const gamaDec = (g) => um(g[0]) + '–' + um(g[1]);
  const gamaInt = (g) => milhares(g[0]) + '–' + milhares(g[1]);
  const SANGUE = D.sangue;
  const ER = SANGUE.eritrocitos.mulher;
  const LEUC_CASO = 7000; // valores do caso do quiz (dentro dos intervalos de referência)
  const PLAQ_CASO = 250000;

  // código da 4B reutilizado (a água atravessa a membrana por osmose): é emitido pelos geradores de Obtenção de matéria e por isso
  // não se escreve aqui na forma literal que o teste CODIGOS_ESCRITOS leria como «código escrito» (ver esse teste)
  const OSMOSE_COMO_DIFUSAO = 'osmose_como_difusao_simples';

  // erro típico de uma opção: a explicação repete sempre o texto exato da opção escolhida
  const erroOpcao = ({ codigo }, opcoes, i, resto) => ({ codigo, opcao: i, explicacao: 'Escolheste «' + opcoes[i] + '» ' + resto });

  // ---------- fluxo de massa: fonte → dreno (de Manual.biologia.sentidoFloema) ----------
  const NOME = { 'folha-adulta': 'folha adulta', tuberculo: 'tubérculo', raiz: 'raiz', 'gomo-apical': 'gomo apical' };
  const CASOS = [['folha-adulta', 'raiz'], ['folha-adulta', 'tuberculo'], ['folha-adulta', 'gomo-apical'], ['tuberculo', 'gomo-apical']];
  const NOTA_CASO = {
    'folha-adulta>raiz': 'a folha produz açúcar e a raiz consome-o',
    'folha-adulta>tuberculo': 'a folha produz açúcar e o tubérculo guarda-o',
    'folha-adulta>gomo-apical': 'a folha produz açúcar e o gomo em crescimento consome-o',
    'tuberculo>gomo-apical': 'na primavera o tubérculo mobiliza as reservas para o gomo',
  };
  const LINHAS_FLUXO = CASOS.map(([f, d]) => ['**' + NOME[f] + '**', '**' + NOME[d] + '**', B.sentidoFloema(f, d) + ' (' + NOTA_CASO[f + '>' + d] + ')']);

  Manual.registarTema('bg', {
    id: 'distribuicao-materia',
    titulo: 'Distribuição de matéria',
    subtemas: [
      // ------------------------------------------------------------------ 5.1
      {
        id: 'tecidos-condutores',
        titulo: 'Plantas e tecidos condutores',
        ae: [
          'Localizar os tecidos condutores em estruturas da raiz, do caule e das folhas de monocotiledóneas/dicotiledóneas.',
          'Caracterizar as diferentes células que constituem o xilema e o floema, relacionando-as com as suas características funcionais.',
        ],
        minutos: 30,
        essencial: [
          {
            tipo: 'texto',
            texto: '**Plantas avasculares e vasculares.** As plantas **avasculares**, como os musgos, não têm tecidos condutores: a água e os sais minerais passam de célula a célula por difusão e por osmose, e por isso estas plantas são pequenas e vivem em sítios húmidos. As plantas **vasculares** (fetos, gimnospérmicas e angiospérmicas) têm **tecidos condutores**, o **xilema** e o **floema**, que levam as substâncias a longas distâncias; por isso podem crescer em altura e viver em sítios mais secos.',
          },
          {
            tipo: 'quadro',
            cabecalho: ['Tecido condutor', 'O que conduz', 'Células que o formam'],
            linhas: [
              ['**Xilema**', '**seiva xilémica (bruta)**: água com sais minerais, da raiz para as folhas', 'elementos de vaso e traqueídos (células mortas, de parede lenhificada), fibras e parênquima'],
              ['**Floema**', '**seiva floémica (elaborada)**: água com açúcares (sobretudo sacarose), dos locais onde se produz açúcar (como as folhas) para os de consumo ou de reserva', 'tubos crivosos (células vivas sem núcleo, com placas crivosas), células de companhia, fibras e parênquima'],
            ],
          },
          {
            tipo: 'esquema',
            id: 'fig-xilema-floema',
            legenda: 'As células dos tecidos condutores: toca na figura para separar as peças (elemento de vaso, traqueído, tubo crivoso, placa crivosa, célula de companhia, fibra e parênquima) e ler o papel de cada uma.',
          },
          {
            tipo: 'texto',
            texto: '**Células do xilema.** Os **elementos de vaso** e os **traqueídos** são **células mortas**, de **parede lenhificada** (a lenhina é rija e impermeável): ao morrerem ficam ocas, e o seu interior vazio é o tubo por onde sobe a seiva xilémica (bruta). Os elementos de vaso são largos e empilham-se topo a topo, sem paredes transversais, formando um tubo contínuo; os traqueídos são mais estreitos, de extremidades fechadas, e a seiva passa de um para o seguinte pelas pontuações das paredes. As **fibras** dão sustentação e o **parênquima** guarda reservas.',
          },
          {
            tipo: 'texto',
            texto: '**Células do floema.** Os **tubos crivosos** são **células vivas, sem núcleo**, unidas topo a topo; a parede entre duas células tem poros e chama-se **placa crivosa**, e é por ela que passa a seiva floémica (elaborada). Como não têm núcleo, os tubos crivosos dependem das **células de companhia**, células vivas com núcleo que ficam ao lado de cada tubo: mantêm-no vivo e ajudam a carregar e a descarregar a seiva. As **fibras** dão sustentação e o **parênquima** guarda reservas.',
          },
          {
            tipo: 'texto',
            texto: '**Onde estão os tecidos condutores.** O xilema e o floema percorrem a raiz, o caule e as folhas, mas a sua disposição muda de órgão para órgão e de grupo de plantas para grupo:',
          },
          {
            tipo: 'quadro',
            cabecalho: ['Órgão', 'Disposição do xilema e do floema'],
            linhas: [
              ['**Raiz** (dicotiledónea)', 'no cilindro central, o xilema forma uma estrela de vasos e o floema fica entre os braços: os dois tecidos são **alternados**'],
              ['**Caule** de dicotiledónea', 'em **feixes em anel**; em cada feixe, o xilema fica do lado de dentro (voltado para o centro) e o floema do lado de fora (voltado para a epiderme)'],
              ['**Caule** de monocotiledónea', 'em **feixes dispersos** por todo o caule, sem formarem um anel; cada feixe tem xilema e floema juntos'],
              ['**Folha**', 'nas **nervuras**; em cada nervura, o xilema fica voltado para a **página superior** e o floema para a página inferior'],
            ],
          },
          {
            tipo: 'esquema',
            id: 'fig-raiz',
            legenda: 'Corte transversal de uma raiz de dicotiledónea: toca na figura para separar as peças (epiderme, pelo radicular, córtex, endoderme, xilema e floema) e ver o xilema e o floema alternados no cilindro central.',
          },
          {
            tipo: 'esquema',
            id: 'fig-caule-dicotiledonea',
            legenda: 'Corte transversal de um caule de dicotiledónea: toca na figura para separar as peças e ver os feixes condutores em anel, cada um com xilema do lado de dentro e floema do lado de fora.',
          },
          {
            tipo: 'esquema',
            id: 'fig-caule-monocotiledonea',
            legenda: 'Corte transversal de um caule de monocotiledónea: toca na figura para separar as peças e ver os feixes condutores dispersos por todo o caule, sem formarem um anel.',
          },
          {
            tipo: 'esquema',
            id: 'fig-folha',
            legenda: 'Corte transversal de uma folha: toca na figura para separar as peças e ver, na nervura, o xilema voltado para a página superior e o floema para a página inferior.',
          },
          {
            tipo: 'texto',
            texto: '**Curiosidade.** Os anéis de crescimento de um tronco são camadas de xilema que a árvore forma em cada ano.',
          },
          {
            tipo: 'erro-frequente',
            texto: 'O **xilema** e o **floema** não são o mesmo tecido: o xilema conduz a seiva xilémica (bruta) e o floema a seiva floémica (elaborada). Os elementos de vaso são células **mortas**; os tubos crivosos são células **vivas**, mas **sem núcleo**, e por isso precisam das células de companhia. E a disposição dos feixes serve para distinguir as plantas: em anel no caule das dicotiledóneas, dispersos no das monocotiledóneas.',
          },
        ],
        resumo: [
          'Plantas avasculares (musgos): sem tecidos condutores, a água passa de célula a célula por difusão e por osmose. Plantas vasculares: xilema e floema.',
          'Xilema: seiva xilémica (bruta); elementos de vaso e traqueídos (células mortas, de parede lenhificada), fibras e parênquima.',
          'Floema: seiva floémica (elaborada); tubos crivosos (células vivas sem núcleo, com placas crivosas), células de companhia, fibras e parênquima.',
          'Raiz: xilema e floema alternados no cilindro central. Caule de dicotiledónea: feixes em anel. Caule de monocotiledónea: feixes dispersos.',
          'Folha: xilema e floema nas nervuras, com o xilema voltado para a página superior.',
        ],
        quiz: (() => {
          const o1 = [
            'Um tubo crivoso, uma célula viva do floema.',
            'Um elemento de vaso, célula morta do xilema.',
            'Uma fibra, célula morta que sustenta o xilema.',
            'Uma célula de companhia, célula viva do tecido floema.',
          ];
          const o3 = [
            'De uma monocotiledónea, como o milho.',
            'De uma dicotiledónea, como o feijoeiro.',
            'De uma planta avascular, como o musgo.',
          ];
          const o4 = [
            'O floema, que recolhe a seiva floémica (elaborada) da folha.',
            'Os dois, misturados, sem posição fixa dentro da nervura.',
            'O xilema, que traz a seiva xilémica (bruta) às células da folha.',
          ];
          return [
            {
              id: 'tecidos-condutores-q01',
              tipo: 'escolha',
              enunciado: 'Num corte de caule vê-se um tubo largo, de paredes espessas impregnadas de lenhina e sem citoplasma. Que célula é e a que tecido pertence?',
              opcoes: o1,
              correta: 1,
              explicacao: 'Um tubo largo, sem citoplasma e de parede lenhificada é um elemento de vaso: célula morta do xilema, cujo interior vazio conduz a seiva xilémica (bruta).',
              errosTipicos: [
                erroOpcao({ codigo: 'elemento_de_vaso_como_tubo_crivoso' }, o1, 0, 'O tubo crivoso é do floema e é uma célula viva, sem núcleo mas com citoplasma; o tubo largo, sem citoplasma e de parede lenhificada, é o elemento de vaso.'),
                erroOpcao({ codigo: 'elemento_de_vaso_como_fibra' }, o1, 2, 'A fibra é uma célula morta que só dá sustentação e não forma um tubo largo; o elemento de vaso é que forma o tubo por onde sobe a seiva xilémica (bruta).'),
                erroOpcao({ codigo: 'elemento_de_vaso_como_celula_de_companhia' }, o1, 3, 'A célula de companhia é uma célula viva, com núcleo, ao lado de um tubo crivoso do floema; não tem a parede lenhificada nem forma um tubo largo sem citoplasma.'),
              ],
            },
            {
              id: 'tecidos-condutores-q02',
              tipo: 'vf',
              enunciado: 'Os tubos crivosos do floema são células vivas, mas sem núcleo, e dependem das células de companhia.',
              correta: true,
              explicacao: 'Os tubos crivosos são células vivas sem núcleo, unidas por placas crivosas; são as células de companhia, vivas e com núcleo, que as mantêm vivas e ajudam a carregar e a descarregar a seiva.',
              errosTipicos: [
                { codigo: 'tubo_crivoso_como_celula_morta', explicacao: 'Os tubos crivosos não são células mortas como os elementos de vaso: estão vivos, mas sem núcleo, e por isso precisam das células de companhia.' },
              ],
            },
            {
              id: 'tecidos-condutores-q03',
              tipo: 'escolha',
              enunciado: 'O corte transversal de um caule mostra feixes de xilema e de floema espalhados por toda a secção, sem formarem um anel. De que planta é o caule?',
              opcoes: o3,
              correta: 0,
              explicacao: 'Feixes dispersos por todo o caule, sem anel, são de uma monocotiledónea, como o milho; na dicotiledónea os feixes formam um anel.',
              errosTipicos: [
                erroOpcao({ codigo: 'feixes_dispersos_como_dicotiledonea' }, o3, 1, 'Na dicotiledónea os feixes condutores formam um anel; os feixes dispersos são da monocotiledónea.'),
                erroOpcao({ codigo: 'feixes_dispersos_como_planta_avascular' }, o3, 2, 'As plantas avasculares não têm tecidos condutores, por isso não têm feixes de xilema e de floema.'),
              ],
            },
            {
              id: 'tecidos-condutores-q04',
              tipo: 'escolha',
              enunciado: 'Numa nervura de uma folha, qual dos tecidos condutores fica voltado para a página superior?',
              opcoes: o4,
              correta: 2,
              explicacao: 'Na nervura, o xilema fica voltado para a página superior e traz a seiva xilémica (bruta) às células da folha; o floema fica do lado da página inferior.',
              errosTipicos: [
                erroOpcao({ codigo: 'floema_voltado_para_a_pagina_superior' }, o4, 0, 'O floema fica do lado da página inferior da nervura; é o xilema que fica voltado para a página superior.'),
                erroOpcao({ codigo: 'xilema_e_floema_misturados_na_nervura' }, o4, 1, 'Na nervura os dois tecidos têm uma posição fixa, e não estão misturados: o xilema para cima e o floema para baixo.'),
              ],
            },
            {
              id: 'tecidos-condutores-q05',
              tipo: 'vf',
              enunciado: 'Na raiz de uma dicotiledónea, o xilema e o floema ficam lado a lado no mesmo feixe, como no caule.',
              correta: false,
              explicacao: 'Na raiz, o xilema forma uma estrela de vasos no cilindro central e o floema fica entre os braços: os dois tecidos são alternados e não formam feixes como no caule.',
              errosTipicos: [
                { codigo: 'raiz_com_feixes_como_no_caule', explicacao: 'Na raiz o xilema e o floema alternam no cilindro central, e não ficam lado a lado no mesmo feixe como no caule.' },
              ],
            },
          ];
        })(),
      },
      // ------------------------------------------------------------------ 5.1
      {
        id: 'transporte-plantas',
        titulo: 'Transporte nas plantas',
        ae: [
          'Interpretar dados experimentais sobre mecanismos de transporte em xilema e floema.',
          'Explicar movimentos de fluidos nas plantas vasculares com base em modelos (pressão radicular; tensão-coesão-adesão; fluxo de massa), integrando aspetos funcionais e estruturais.',
          'Planificar e executar atividades laboratoriais/experimentais relativas ao transporte nas plantas, problematizando, formulando hipóteses e avaliando criticamente procedimentos e resultados.',
        ],
        minutos: 60,
        essencial: [
          {
            tipo: 'texto',
            texto: '**Absorção de água e de sais minerais pela raiz.** A água e os sais minerais do solo entram pelos **pelos radiculares**, prolongamentos das células da epiderme da raiz que aumentam muito a superfície de absorção. A **água** entra por **osmose**, a difusão da água através da membrana, do meio com menos solutos para o meio com mais solutos (a mesma definição de «Membrana e transportes»): as células do pelo radicular têm mais solutos do que a solução do solo húmido, por isso a água entra. Os **iões** (sais minerais) entram sobretudo por **transporte ativo**, com gasto de ATP e contra o gradiente de concentração, e isso mantém as células da raiz com mais solutos do que o solo, o que mantém a osmose. Depois, a água e os sais atravessam o córtex e a endoderme e chegam ao xilema do cilindro central.',
          },
          {
            tipo: 'esquema',
            id: 'fig-raiz',
            legenda: 'A mesma raiz, agora para seguir a absorção: toca na figura para separar as peças e ver o pelo radicular, o córtex e a endoderme que a água e os sais atravessam até ao xilema.',
          },
          {
            tipo: 'texto',
            texto: '**Duas seivas, dois tecidos.** A água e os sais minerais sobem no xilema; os açúcares circulam no floema. O que move cada seiva também é diferente:',
          },
          {
            tipo: 'quadro',
            cabecalho: ['Seiva', 'Composição', 'Células', 'O que a move'],
            linhas: [
              ['**Seiva xilémica (bruta)**', 'água e sais minerais, absorvidos pela raiz', 'xilema: elementos de vaso e traqueídos (células mortas)', 'a tensão criada pela transpiração (tensão-coesão-adesão); a pressão radicular ajuda só em certas condições'],
              ['**Seiva floémica (elaborada)**', 'água com açúcares (sobretudo sacarose) e outros solutos', 'floema: tubos crivosos (células vivas sem núcleo) e células de companhia', 'a pressão criada pela entrada de água por osmose na fonte (fluxo de massa)'],
            ],
          },
          {
            tipo: 'texto',
            texto: '**Pressão radicular.** Os iões que a raiz absorve por transporte ativo e deposita no xilema fazem entrar água por osmose, e a água acumulada empurra a seiva xilémica (bruta) para cima. Vê-se na **exsudação** (a seiva que sai de um caule cortado) e na **gutação** (gotas de água nas margens das folhas, de manhã cedo, com ar húmido e estomas fechados). A pressão radicular tem limites: só é relevante com **transpiração baixa** (de noite ou com ar húmido) e **solo húmido**; é pequena e **não explica** a subida da seiva nas plantas altas; e de dia, com transpiração alta, o xilema está sob tensão e não sob pressão.',
          },
          {
            tipo: 'texto',
            texto: '**Tensão-coesão-adesão.** Explica a subida da seiva xilémica (bruta) nas plantas altas sem gasto de energia das células do xilema, que estão **mortas**. 1) A **transpiração** (evaporação da água pelos estomas das folhas) faz perder água às células da folha e cria uma **tensão**, uma sucção, na coluna de água do xilema. 2) A **coesão**, atração entre as próprias moléculas de água, mantém a coluna contínua, por isso a tensão puxa a coluna inteira. 3) A **adesão**, atração entre a água e as paredes dos vasos, ajuda a coluna a não descer nem partir. Quanto maior a transpiração (luz, vento, ar seco), maior a tensão e mais rápida a subida. Quando o **solo seco** deixa de repor a água, a tensão sobe até ao máximo e o fluxo para.',
          },
          {
            tipo: 'esquema',
            id: 'bg-seiva',
            opcoes: { separador: 'xilema' },
            legenda: 'Separador «Xilema»: muda a transpiração e a água no solo e vê a tensão na coluna de água e a velocidade de subida da seiva xilémica (bruta); a pressão radicular aparece à parte, só com transpiração baixa e solo húmido. É um modelo qualitativo, não são medições.',
          },
          {
            tipo: 'texto',
            texto: '**Seiva floémica (elaborada): fluxo de massa.** Segundo a hipótese do **fluxo de massa**, ou de Münch, a seiva floémica (elaborada) desloca-se de uma **fonte** (onde se produz ou se liberta açúcar, como uma folha adulta ou um órgão de reserva que mobiliza reservas) para um **dreno** (onde o açúcar se consome ou se guarda, como uma raiz em crescimento, um fruto ou um tubérculo que armazena reservas), por diferença de pressão.',
          },
          {
            tipo: 'texto',
            texto: '**Os passos do fluxo de massa.** 1) Na fonte, a **sacarose** é carregada nos tubos crivosos por **transporte ativo**, com a ajuda das células de companhia. 2) Com mais solutos nos tubos crivosos, a água entra do xilema vizinho por **osmose** e a **pressão** sobe. 3) A pressão empurra a seiva, em bloco, ao longo dos tubos crivosos até ao dreno. 4) No dreno, a sacarose sai dos tubos (para ser consumida ou guardada), a água volta ao xilema por osmose e a pressão desce; por isso a seiva continua a fluir da zona de pressão mais alta para a de pressão mais baixa.',
          },
          {
            tipo: 'texto',
            texto: '**O sentido depende da fonte e do dreno.** A seiva floémica (elaborada) vai da fonte para o dreno, e a fonte e o dreno mudam com a planta e com a época: por isso o sentido depende de onde estão a fonte e o dreno e não é um «para baixo» fixo. De uma folha adulta para a raiz, o fluxo desce; de uma folha adulta para o gomo apical, sobe. Um tubérculo é dreno quando guarda reservas e fonte quando as mobiliza.',
          },
          {
            tipo: 'quadro',
            cabecalho: ['Fonte', 'Dreno', 'Sentido do fluxo'],
            linhas: LINHAS_FLUXO,
          },
          {
            tipo: 'esquema',
            id: 'bg-seiva',
            opcoes: { separador: 'floema' },
            legenda: 'Separador «Floema (Münch)»: escolhe a fonte e o dreno e vê a sacarose a entrar, a água a entrar por osmose, a pressão e o sentido do fluxo, que depende de onde estão a fonte e o dreno. É um modelo qualitativo, não são medições.',
          },
          {
            tipo: 'texto',
            texto: '**Experiências clássicas (provas do que a teoria prevê).** No **anel de Malpighi** retira-se do caule um anel de casca, que leva o floema mas deixa o xilema: a planta continua a receber água e sais minerais, o açúcar acumula-se acima do anel, do lado das folhas, e as raízes, sem açúcar, acabam por morrer; mostra que o açúcar é conduzido pelo floema, das folhas para a raiz. Os **afídios** (pulgões) espetam o estilete num tubo crivoso e, se se cortar o estilete, a seiva floémica (elaborada) continua a sair em gotas, empurrada pela pressão, e é rica em sacarose.',
          },
          {
            tipo: 'texto',
            texto: '**Atividade prática: subida da seiva xilémica com corante (planificar e executar).** Problema: por onde sobe a água no caule e como varia a rapidez da subida com a transpiração? **Hipótese:** a água sobe pelo xilema, e sobe mais depressa quando a transpiração é maior (ar seco, vento, luz).',
          },
          ...[
            '**Variáveis.** A **variável independente** é a condição de transpiração (ar calmo e húmido, ou ar seco com ventoinha). A **variável dependente** é a altura atingida pelo corante, em centímetros, passado um tempo fixo. As **variáveis controladas** são a espécie e o tamanho dos caules (por exemplo, talos de aipo com folhas), o número de folhas, o volume e a concentração do corante, o tempo e a temperatura.',
            '**Controlo.** Um caule igual em água sem corante (para mostrar que a cor vem do corante) e um caule em ar calmo e húmido, a condição de referência; faz réplicas de cada condição.',
            '**Procedimento.** 1) Corta a base de cada caule debaixo de água, para não entrar ar. 2) Põe cada caule num copo com corante alimentar diluído em água. 3) Põe um grupo em ar calmo e húmido (por exemplo, com um saco de plástico à volta das folhas) e outro com uma ventoinha. 4) Passado o tempo marcado, tira os caules, mede até onde subiu o corante e corta o caule em fatias finas. 5) Observa as fatias à lupa ou ao microscópio.',
            '**Resultados.** O corante aparece em pontos ou riscas coloridos nos feixes de xilema, e só aí: o xilema conduz a seiva xilémica (bruta). Com ar seco e vento, a transpiração é maior e o corante sobe mais depressa. Avalia criticamente: o corante pode manchar o tecido à volta, e o tempo e o corte dos caules têm de ser iguais em todos os grupos.',
          ].map((texto) => ({ tipo: 'texto', texto })),
          {
            tipo: 'texto',
            texto: '**Atividade prática: modelo de Münch (planificar e executar).** Problema: um modelo simples com duas câmaras de membrana semipermeável consegue mostrar como a pressão cria o fluxo de massa? **Hipótese:** se a câmara A (a fonte) tiver uma solução de sacarose mais concentrada do que a câmara B (o dreno), a água entra mais em A por osmose, a pressão sobe em A e o líquido flui de A para B; se as duas tiverem a mesma concentração, não há fluxo.',
          },
          ...[
            '**Variáveis.** A **variável independente** é a diferença de concentração de sacarose entre A e B. A **variável dependente** é o tempo que o corante dissolvido em A demora a chegar a B e a subida do nível do líquido em A. As **variáveis controladas** são o volume de cada câmara, a membrana (o mesmo tubo de diálise), o comprimento e o diâmetro do tubo de ligação, a temperatura e o volume de água do recipiente.',
            '**Controlo.** Um modelo em que A e B têm a mesma solução (diferença nula) e um modelo em que A leva só água; faz réplicas de cada montagem.',
            '**Procedimento.** 1) Faz duas câmaras com tubo de diálise: A com solução concentrada de sacarose e corante, e B com água. 2) Liga as duas câmaras com um tubo flexível cheio de líquido. 3) Mergulha as duas câmaras no mesmo recipiente com água. 4) Regista, durante o mesmo tempo, o nível do líquido em A, o corante no tubo e o nível em B. 5) Repete com A e B com a mesma concentração.',
            '**Resultados.** Com A mais concentrada, a água entra em A por osmose, o nível sobe, o corante avança pelo tubo para B e a pressão em A é maior do que em B: é o fluxo de massa, da fonte para o dreno. Sem diferença de concentração não há fluxo. Avalia criticamente: o modelo não tem tubos crivosos nem células de companhia e a sacarose não é carregada por transporte ativo.',
          ].map((texto) => ({ tipo: 'texto', texto })),
          {
            tipo: 'texto',
            texto: '**Curiosidade.** Numa sequoia muito alta, a seiva xilémica (bruta) sobe até ao topo sem nenhuma bomba, puxada pela transpiração.',
          },
          {
            tipo: 'erro-frequente',
            texto: 'A subida da **seiva xilémica (bruta)** não é uma bombagem: o xilema é feito de células mortas e quem puxa a água é a transpiração. A **pressão radicular** ajuda só em condições particulares (transpiração baixa e solo húmido) e não explica a subida nas plantas altas. E a **seiva floémica (elaborada)** vai da fonte para o dreno, por isso o sentido depende de onde eles estão e não é sempre «para baixo». Não confundas os tecidos: a água e os sais minerais sobem no xilema; o açúcar circula no floema.',
          },
        ],
        resumo: [
          'A água entra nos pelos radiculares por osmose e os iões por transporte ativo; a seiva xilémica (bruta) sobe pelo xilema.',
          'Pressão radicular: os iões depositados no xilema fazem entrar água por osmose e a seiva é empurrada; só conta com transpiração baixa e solo húmido (exsudação e gutação).',
          'Tensão-coesão-adesão: a transpiração cria tensão, a coesão mantém a coluna contínua e a adesão liga-a às paredes dos vasos; com o solo seco a tensão sobe e o fluxo para.',
          'Fluxo de massa (Münch): sacarose carregada por transporte ativo na fonte, água a entrar por osmose, pressão e descarga no dreno.',
          'A seiva floémica (elaborada) vai da fonte para o dreno; o sentido (desce ou sobe) depende de onde estão a fonte e o dreno.',
          'Experiências: anel de Malpighi, afídios, corante no xilema e modelo de Münch.',
        ],
        quiz: (() => {
          const o1 = [
            'A água e os iões por transporte ativo, com gasto de ATP.',
            'A água por osmose e os iões por transporte ativo.',
            'A água e os iões por osmose, sem gasto de ATP.',
            'A água por difusão simples e os iões, por transporte ativo.',
          ];
          const o3 = [
            'A adesão, atração entre a água e as paredes dos vasos.',
            'A pressão radicular, que empurra a água desde a raiz.',
            'A coesão, atração entre as próprias moléculas de água.',
            'A tensão, sucção criada pela transpiração nas folhas.',
          ];
          const o4 = [
            'A pressão radicular subiu e empurrou o corante mais depressa.',
            'O floema levou o corante às folhas mais depressa.',
            'Mais transpiração, mais tensão no xilema e mais subida.',
          ];
          const o5 = [
            'A tensão que a transpiração cria nas folhas, como no xilema.',
            'A pressão criada pela entrada de água por osmose na fonte.',
            'A pressão radicular, que empurra a seiva desde a raiz.',
          ];
          const SENT = B.sentidoFloema('tuberculo', 'gomo-apical');
          const CONTRA = SENT === 'sobe' ? 'desce' : 'sobe';
          const maiuscula = (t) => t[0].toUpperCase() + t.slice(1);
          const o6 = [
            maiuscula(CONTRA) + ', porque o floema leva sempre a seiva do tubérculo à raiz.',
            maiuscula(CONTRA) + ', do gomo apical (fonte) para o tubérculo (dreno).',
            maiuscula(SENT) + ', do tubérculo (fonte) para o gomo apical (dreno).',
          ];
          return [
            {
              id: 'transporte-plantas-q01',
              tipo: 'escolha',
              enunciado: 'Como entram nos pelos radiculares a água e os iões minerais do solo húmido?',
              opcoes: o1,
              correta: 1,
              explicacao: 'A água entra por osmose, porque o interior da célula tem mais solutos do que a solução do solo; os iões entram por transporte ativo, com gasto de ATP, e isso mantém a diferença de solutos.',
              errosTipicos: [
                erroOpcao({ codigo: 'agua_por_transporte_ativo' }, o1, 0, 'A água atravessa a membrana por osmose, sem gasto de ATP; só os iões entram por transporte ativo.'),
                erroOpcao({ codigo: 'ioes_por_osmose_sem_atp' }, o1, 2, 'A osmose é só o movimento da água; os iões entram sobretudo por transporte ativo, com gasto de ATP.'),
                erroOpcao({ codigo: OSMOSE_COMO_DIFUSAO }, o1, 3, 'O movimento da água através da membrana é a osmose, e não a difusão simples de um soluto; os iões, esses sim, entram por transporte ativo.'),
              ],
            },
            {
              id: 'transporte-plantas-q02',
              tipo: 'vf',
              enunciado: 'De dia, com muito sol e vento, a pressão radicular é a principal força que faz subir a seiva xilémica (bruta) numa árvore alta.',
              correta: false,
              explicacao: 'De dia, com sol e vento, a transpiração é alta e o xilema está sob tensão: é a tensão que puxa a seiva. A pressão radicular só conta com transpiração baixa e solo húmido e não explica a subida nas plantas altas.',
              errosTipicos: [
                { codigo: 'pressao_radicular_como_forca_principal', explicacao: 'A pressão radicular só é relevante com transpiração baixa e solo húmido; com muito sol e vento a transpiração é alta, e é a tensão que faz subir a seiva.' },
              ],
            },
            {
              id: 'transporte-plantas-q03',
              tipo: 'escolha',
              enunciado: 'Que força mantém a água unida numa coluna contínua dentro dos vasos do xilema?',
              opcoes: o3,
              correta: 2,
              explicacao: 'A coesão é a atração entre as próprias moléculas de água e mantém a coluna contínua; a adesão liga a água às paredes dos vasos e a tensão é a sucção que a puxa.',
              errosTipicos: [
                erroOpcao({ codigo: 'coesao_como_adesao' }, o3, 0, 'A adesão liga a água às paredes dos vasos; o que une as moléculas de água umas às outras é a coesão.'),
                erroOpcao({ codigo: 'coesao_como_pressao_radicular' }, o3, 1, 'A pressão radicular empurra a seiva só em certas condições e não mantém a coluna unida; isso faz a coesão entre as moléculas de água.'),
                erroOpcao({ codigo: 'coesao_como_tensao' }, o3, 3, 'A tensão é a sucção criada pela transpiração, que puxa a coluna; o que a mantém unida é a coesão entre as moléculas de água.'),
              ],
            },
            {
              id: 'transporte-plantas-q04',
              tipo: 'escolha',
              enunciado: 'Dois caules iguais foram postos em copos com corante. O corante subiu mais depressa no caule com ventoinha e ar seco do que no caule em ar calmo e húmido. Que conclusão é válida?',
              opcoes: o4,
              correta: 2,
              explicacao: 'Com ar seco e vento a transpiração é maior, a tensão no xilema aumenta e a seiva xilémica (bruta) sobe mais depressa; o corante mostra o caminho, que é o xilema.',
              errosTipicos: [
                erroOpcao({ codigo: 'pressao_radicular_como_forca_principal' }, o4, 0, 'A pressão radicular só conta com transpiração baixa; aqui a transpiração é alta e é a tensão que faz subir o corante.'),
                erroOpcao({ codigo: 'corante_conduzido_pelo_floema' }, o4, 1, 'O corante sobe no xilema, que conduz a seiva xilémica (bruta); o floema conduz os açúcares.'),
              ],
            },
            {
              id: 'transporte-plantas-q05',
              tipo: 'escolha',
              enunciado: 'Segundo o modelo de Münch, o que desloca a seiva floémica (elaborada) pelos tubos crivosos?',
              opcoes: o5,
              correta: 1,
              explicacao: 'Na fonte, a sacarose é carregada e a água entra por osmose, e a pressão assim criada empurra a seiva até ao dreno: é o fluxo de massa.',
              errosTipicos: [
                erroOpcao({ codigo: 'floema_movido_pela_tensao_da_transpiracao' }, o5, 0, 'A tensão da transpiração puxa a seiva xilémica (bruta) no xilema; no floema a seiva é empurrada pela pressão criada na fonte.'),
                erroOpcao({ codigo: 'floema_movido_pela_pressao_radicular' }, o5, 2, 'A pressão radicular é do xilema e só conta em certas condições; no floema a pressão é criada na fonte pela entrada de água por osmose.'),
              ],
            },
            {
              id: 'transporte-plantas-q06',
              tipo: 'escolha',
              enunciado: 'Na primavera, as reservas de um tubérculo de batateira alimentam o crescimento do gomo apical. Em que sentido vai a seiva floémica (elaborada) nesse período?',
              opcoes: o6,
              correta: 2,
              explicacao: 'O tubérculo mobiliza as reservas e é a fonte; o gomo apical, em crescimento, é o dreno. A seiva vai da fonte para o dreno, por isso ' + SENT + '.',
              errosTipicos: [
                erroOpcao({ codigo: 'floema_sempre_para_a_raiz' }, o6, 0, 'O sentido do floema não é fixo: vai da fonte para o dreno, e aqui o dreno é o gomo apical, que fica acima do tubérculo.'),
                erroOpcao({ codigo: 'trocou_fonte_com_dreno' }, o6, 1, 'Trocaste a fonte com o dreno: o tubérculo mobiliza reservas e é a fonte, e o gomo apical em crescimento é o dreno.'),
              ],
            },
          ];
        })(),
      },
      // ------------------------------------------------------------------ 5.2
      {
        id: 'transporte-animais',
        titulo: 'Transporte nos animais',
        ae: [
          'Relacionar características estruturais e funcionais de diferentes sistemas de transporte (sistemas abertos e fechados; circulação simples/dupla incompleta/completa) de animais (inseto, anelídeo, peixe, anfíbio, ave, mamífero) com o seu grau de complexidade e de adaptação às condições do meio em que vivem.',
          'Interpretar dados sobre composição de fluidos circulantes (sangue e linfa dos mamíferos) e sua função de transporte.',
        ],
        minutos: 60,
        essencial: [
          {
            tipo: 'texto',
            texto: '**Estrutura básica de um sistema de transporte.** Num animal com muitas células, a difusão sozinha não chega para levar as substâncias a todas elas: é preciso um sistema de transporte, formado por um **fluido circulante** (sangue, hemolinfa, linfa), um **órgão propulsor** (o coração, que bombeia o fluido) e **vasos** por onde o fluido circula. O fluido transporta nutrientes, hormonas, resíduos e, na maior parte dos animais, os gases respiratórios (O₂ e CO₂).',
          },
          {
            tipo: 'texto',
            texto: '**Sistema aberto e sistema fechado.** No **sistema aberto**, como o do **inseto**, o coração dorsal (um tubo) bombeia a **hemolinfa** para fora dos vasos, para espaços entre os órgãos chamados **lacunas**, onde ela banha diretamente as células; depois volta ao coração. No **sistema fechado**, como o da **minhoca**, o sangue circula sempre dentro de vasos (um vaso dorsal e um vaso ventral, ligados por vasos laterais contráteis, por vezes chamados «corações»), e as trocas fazem-se através da parede dos vasos mais finos.',
          },
          {
            tipo: 'quadro',
            cabecalho: ['', 'Sistema aberto', 'Sistema fechado'],
            linhas: [
              ['Exemplo', 'inseto', 'minhoca (e todos os vertebrados)'],
              ['Fluido', '**hemolinfa**', '**sangue**'],
              ['Percurso', 'sai dos vasos para as lacunas e banha as células', 'circula sempre dentro de vasos'],
              ['Pressão e velocidade', 'pressão baixa e fluxo lento', 'pressão mais alta e fluxo mais rápido e dirigido'],
            ],
          },
          {
            tipo: 'texto',
            texto: '**Sistemas de transporte nos vertebrados.** Nos vertebrados o sistema é fechado e o coração tem **aurículas** (recebem o sangue) e **ventrículos** (bombeiam-no). Na **circulação simples**, o sangue passa **uma só vez** pelo coração em cada volta. Na **circulação dupla**, passa **duas vezes**: percorre a **circulação pulmonar** (coração → pulmões → coração, onde se oxigena) e a **circulação sistémica** (coração → corpo → coração). É **incompleta** quando o sangue venoso (pobre em O₂) e o arterial (rico em O₂) se misturam no coração, e **completa** quando não se misturam.',
          },
          {
            tipo: 'quadro',
            cabecalho: ['Animal', 'Cavidades do coração', 'Circulação', 'Mistura de sangue no coração'],
            linhas: [
              ['**Peixe**', '1 aurícula + 1 ventrículo', '**simples**', 'não: só sangue venoso'],
              ['**Anfíbio**', '2 aurículas + 1 ventrículo', '**dupla incompleta**', 'sim, no ventrículo'],
              ['**Ave** e **mamífero**', '2 aurículas + 2 ventrículos', '**dupla completa**', 'não: o lado direito tem sangue venoso e o esquerdo arterial'],
            ],
          },
          {
            tipo: 'texto',
            texto: 'No **peixe**, o coração tem uma aurícula e um ventrículo e recebe só sangue venoso, que o ventrículo bombeia para as brânquias, onde se oxigena, e daí segue para o corpo. No **anfíbio** (por exemplo, a rã), o coração tem duas aurículas e um ventrículo: o sangue venoso, vindo do corpo, e o arterial, vindo dos pulmões, misturam-se um pouco no ventrículo, e o sangue que vem da pele, já oxigenado, chega à aurícula direita. Na **ave** e no **mamífero**, o coração tem duas aurículas e dois ventrículos: o lado direito tem sangue venoso e o esquerdo sangue arterial, sem mistura.',
          },
          {
            tipo: 'esquema',
            id: 'bg-circulacao',
            opcoes: { animal: 'mamifero' },
            legenda: 'Escolhe o animal (peixe, anfíbio, ave ou mamífero) e vê o coração, o circuito ou os circuitos, a cor do sangue (arterial e venoso) e onde se mistura. O esquema diz se a circulação é simples, dupla incompleta ou dupla completa.',
          },
          {
            tipo: 'esquema',
            id: 'fig-coracao-peixe',
            legenda: 'O coração do peixe: toca na figura para separar as peças (aurícula e ventrículo) e ver que só passa por ele sangue venoso, uma só vez em cada volta.',
          },
          {
            tipo: 'esquema',
            id: 'fig-coracao-anfibio',
            legenda: 'O coração do anfíbio: toca na figura para separar as peças (duas aurículas e um ventrículo) e ver onde o sangue venoso e o arterial se misturam.',
          },
          {
            tipo: 'esquema',
            id: 'fig-coracao-mamifero',
            legenda: 'O coração do mamífero: toca na figura para separar as peças (duas aurículas e dois ventrículos) e ver os dois lados, o direito com sangue venoso e o esquerdo com sangue arterial.',
          },
          {
            tipo: 'texto',
            texto: '**Vasos sanguíneos.** O sangue circula em três tipos de vasos:',
          },
          {
            tipo: 'quadro',
            cabecalho: ['Vaso', 'Sentido do sangue', 'Estrutura', 'Função'],
            linhas: [
              ['**Artérias**', 'do coração para os órgãos', 'parede espessa e elástica, que aguenta a pressão alta', 'levam o sangue do coração aos órgãos e ramificam-se em vasos cada vez mais finos'],
              ['**Capilares**', 'das artérias para as veias, através dos tecidos', 'rede de vasos finíssimos, de parede com uma só camada de células', 'é aqui que se fazem as **trocas** entre o sangue e as células (gases, nutrientes e resíduos)'],
              ['**Veias**', 'dos órgãos para o coração', 'parede mais fina, com **válvulas** que impedem o refluxo do sangue', 'trazem o sangue de volta ao coração, a baixa pressão'],
            ],
          },
          {
            tipo: 'texto',
            texto: '**Arterial** e **venoso** dizem se o sangue é rico ou pobre em O₂, não o tipo de vaso: as artérias saem do coração e as veias chegam a ele. Por isso a **artéria pulmonar** leva sangue venoso do ventrículo direito para os pulmões, e as veias pulmonares trazem sangue arterial dos pulmões à aurícula esquerda.',
          },
          {
            tipo: 'texto',
            texto: '**Fluidos circulantes: sangue.** O sangue tem **plasma** (a parte líquida) e células. Os valores são de referência, típicos de adultos e aproximados:',
          },
          {
            tipo: 'quadro',
            cabecalho: ['Componente (adulto)', 'Função'],
            linhas: [
              ['**Plasma**: cerca de ' + SANGUE.plasmaPct + ' % do volume do sangue', 'é cerca de ' + SANGUE.plasmaAguaPct + ' % água e transporta proteínas, sais, nutrientes, hormonas, CO₂ e resíduos'],
              ['**Eritrócitos (mulheres)**: cerca de ' + gamaDec(SANGUE.eritrocitos.mulher) + ' milhões por mm³', 'transportam O₂ ligados à hemoglobina'],
              ['**Eritrócitos (homens)**: cerca de ' + gamaDec(SANGUE.eritrocitos.homem) + ' milhões por mm³', 'transportam O₂ ligados à hemoglobina'],
              ['**Leucócitos**: cerca de ' + gamaInt(SANGUE.leucocitos) + ' por mm³', 'defesa do organismo'],
              ['**Plaquetas**: cerca de ' + gamaInt(SANGUE.plaquetas) + ' por mm³', 'coagulação do sangue'],
            ],
          },
          {
            tipo: 'texto',
            texto: 'Ao ler uma análise, compara sempre com o valor do **mesmo sexo**: o intervalo dos eritrócitos das mulheres não é o dos homens.',
          },
          {
            tipo: 'texto',
            texto: '**Fluidos circulantes: linfa.** Parte do plasma sai dos capilares para os tecidos; o que não volta aos capilares é recolhido pelos **vasos linfáticos**, que o levam, através dos **gânglios linfáticos** (onde há leucócitos que defendem o organismo), de volta ao sangue, perto do coração. A **linfa** é um líquido incolor, sem eritrócitos e com leucócitos (linfócitos); nas vilosidades do intestino, os vasos linfáticos também recolhem os lípidos absorvidos.',
          },
          {
            tipo: 'texto',
            texto: '**Relação com a atividade e o meio.** Em geral, os sistemas mais complexos levam o O₂ às células de forma mais eficaz. O peixe, que vive na água, tem circulação simples; o anfíbio, que também respira pela pele, tem circulação dupla incompleta; a ave e o mamífero, endotérmicos (mantêm a temperatura do corpo) e muito ativos, precisam de muito O₂ e têm circulação dupla completa, sem mistura de sangue, o que mantém o sangue que vai para o corpo bem oxigenado e a pressão alta. O inseto, em que as traqueias levam o ar às células, dispensa que a hemolinfa transporte o O₂, e por isso um sistema aberto chega.',
          },
          {
            tipo: 'texto',
            texto: '**Curiosidade.** A hemolinfa dos insetos costuma ser incolor ou amarelada, porque não leva O₂ como o sangue vermelho.',
          },
          {
            tipo: 'erro-frequente',
            texto: '**Circulação dupla** não quer dizer dois corações: quer dizer que o sangue passa **duas vezes** pelo coração em cada volta. **Arterial** e **venoso** dizem o teor em O₂ e não o vaso: a artéria pulmonar leva sangue venoso. No peixe, o coração só tem sangue venoso. A hemolinfa do inseto banha as células (sistema aberto), e o sangue da minhoca nunca sai dos vasos (sistema fechado). E nos eritrócitos compara sempre com o valor do mesmo sexo.',
          },
        ],
        resumo: [
          'Um sistema de transporte tem fluido circulante, órgão propulsor (coração) e vasos.',
          'Sistema aberto (inseto): a hemolinfa sai dos vasos e banha as células nas lacunas. Sistema fechado (minhoca, vertebrados): o sangue circula sempre dentro de vasos.',
          'Peixe: circulação simples (1 aurícula + 1 ventrículo, só sangue venoso no coração). Anfíbio: dupla incompleta (2 + 1, mistura no ventrículo). Ave e mamífero: dupla completa (2 + 2, sem mistura).',
          'Artérias saem do coração, veias chegam a ele (com válvulas) e nos capilares fazem-se as trocas; a artéria pulmonar leva sangue venoso.',
          'Sangue: plasma, eritrócitos, leucócitos e plaquetas; os eritrócitos comparam-se com o intervalo do mesmo sexo.',
          'Linfa: líquido incolor, sem eritrócitos, recolhido pelos vasos linfáticos, que passam por gânglios e voltam ao sangue.',
        ],
        quiz: (() => {
          const o1 = [
            'Sangue venoso e arterial, misturados no ventrículo.',
            'Sangue arterial, que vem das brânquias para o ventrículo.',
            'Sangue venoso, que segue para as brânquias.',
            'Sangue venoso e arterial, em câmaras separadas.',
          ];
          const o2 = [
            'O sangue passa uma só vez pelo coração em cada volta.',
            'O sangue venoso e o arterial misturam-se no ventrículo.',
            'O coração tem uma aurícula, que recebe todo o sangue.',
          ];
          const o3 = [
            'Sangue arterial, do coração aos pulmões.',
            'Sangue venoso, do coração para os pulmões.',
            'Sangue arterial, dos pulmões para o coração.',
            'Sangue venoso, dos pulmões ao coração.',
          ];
          const o5 = [
            'A hemolinfa circula sempre dentro de vasos e as trocas fazem-se nos capilares.',
            'O O₂ e o CO₂ seguem na hemolinfa entre as células e os órgãos respiratórios.',
            'No inseto, a hemolinfa deixa os vasos e banha as células nas lacunas.',
          ];
          const ERV = um(ER[0] - 0.4); // eritrócitos do caso: abaixo do mínimo das mulheres
          const o6 = [
            'Os leucócitos estão abaixo do intervalo, porque ' + LEUC_CASO + ' é menor do que ' + milhares(SANGUE.leucocitos[1]) + '.',
            'Os eritrócitos estão abaixo do intervalo e os outros valores estão normais.',
            'Todos os valores são normais, porque nenhum passa o máximo do intervalo.',
            'As plaquetas estão acima do intervalo, porque ' + PLAQ_CASO + ' é maior do que ' + milhares(SANGUE.leucocitos[1]) + '.',
          ];
          return [
            {
              id: 'transporte-animais-q01',
              tipo: 'escolha',
              enunciado: 'O coração de um peixe tem uma aurícula e um ventrículo. Que sangue passa nele?',
              opcoes: o1,
              correta: 2,
              explicacao: 'Na circulação simples do peixe, o coração só recebe sangue venoso, que o ventrículo bombeia para as brânquias; daí o sangue, já oxigenado, segue para o corpo sem voltar ao coração.',
              errosTipicos: [
                erroOpcao({ codigo: 'coracao_do_peixe_com_mistura_de_sangue' }, o1, 0, 'No peixe não há mistura: o coração só tem sangue venoso; a mistura é do ventrículo do anfíbio.'),
                erroOpcao({ codigo: 'coracao_do_peixe_com_sangue_arterial' }, o1, 1, 'O sangue arterial do peixe sai das brânquias direto para o corpo e não volta ao coração; ao coração chega só sangue venoso.'),
                erroOpcao({ codigo: 'coracao_do_peixe_com_camaras_para_cada_sangue' }, o1, 3, 'O coração do peixe só tem uma aurícula e um ventrículo e só recebe sangue venoso; as câmaras separadas para cada sangue são da ave e do mamífero.'),
              ],
            },
            {
              id: 'transporte-animais-q02',
              tipo: 'escolha',
              enunciado: 'Que característica distingue a circulação dupla incompleta de uma rã da dupla completa de uma ave?',
              opcoes: o2,
              correta: 1,
              explicacao: 'Na rã, o ventrículo é único e nele o sangue venoso e o arterial misturam-se um pouco; na ave, o coração tem dois ventrículos e o sangue não se mistura.',
              errosTipicos: [
                erroOpcao({ codigo: 'dupla_incompleta_como_circulacao_simples' }, o2, 0, 'Passar uma só vez pelo coração é a circulação simples, do peixe; na circulação dupla incompleta o sangue passa duas vezes pelo coração.'),
                erroOpcao({ codigo: 'anfibio_com_uma_auricula' }, o2, 2, 'O anfíbio tem duas aurículas e um ventrículo; ter uma só aurícula é o peixe.'),
              ],
            },
            {
              id: 'transporte-animais-q03',
              tipo: 'escolha',
              enunciado: 'No mamífero, que sangue leva a artéria pulmonar e em que sentido?',
              opcoes: o3,
              correta: 1,
              explicacao: 'A artéria pulmonar sai do ventrículo direito e leva sangue venoso para os pulmões, onde é oxigenado; arterial e venoso dizem o teor em O₂, e artéria é o vaso que sai do coração.',
              errosTipicos: [
                erroOpcao({ codigo: 'arteria_pulmonar_com_sangue_arterial' }, o3, 0, 'Artéria é o vaso que sai do coração e não diz o teor em O₂: a artéria pulmonar leva sangue venoso, ainda por oxigenar.'),
                erroOpcao({ codigo: 'arteria_pulmonar_como_veia_pulmonar' }, o3, 2, 'O sangue arterial que vai dos pulmões ao coração segue nas veias pulmonares; a artéria pulmonar sai do coração.'),
                erroOpcao({ codigo: 'sentido_da_arteria_pulmonar_invertido' }, o3, 3, 'O sangue venoso vai do coração para os pulmões e não ao contrário, e uma artéria sai sempre do coração.'),
              ],
            },
            {
              id: 'transporte-animais-q04',
              tipo: 'vf',
              enunciado: 'A linfa tem leucócitos, mas não tem eritrócitos.',
              correta: true,
              explicacao: 'A linfa é um líquido incolor, sem eritrócitos, e tem leucócitos (linfócitos), que passam pelos gânglios linfáticos.',
              errosTipicos: [
                { codigo: 'linfa_com_eritrocitos', explicacao: 'A linfa não tem eritrócitos: é incolor e, de células, só tem leucócitos; os eritrócitos são do sangue.' },
              ],
            },
            {
              id: 'transporte-animais-q05',
              tipo: 'escolha',
              enunciado: 'Num gafanhoto, o coração dorsal bombeia a hemolinfa. Que afirmação descreve o sistema de transporte do inseto?',
              opcoes: o5,
              correta: 2,
              explicacao: 'No inseto o sistema é aberto: a hemolinfa sai dos vasos para as lacunas e banha as células; o O₂ chega às células pelas traqueias, e não pela hemolinfa.',
              errosTipicos: [
                erroOpcao({ codigo: 'inseto_com_sistema_fechado' }, o5, 0, 'No sistema fechado o fluido não sai dos vasos e há capilares; o gafanhoto não os tem, porque a hemolinfa sai dos vasos e banha as células.'),
                erroOpcao({ codigo: 'hemolinfa_do_inseto_com_gases' }, o5, 1, 'No inseto o O₂ chega às células pelas traqueias, sem passar pela hemolinfa; esta transporta sobretudo nutrientes e resíduos.'),
              ],
            },
            {
              id: 'transporte-animais-q06',
              tipo: 'escolha',
              enunciado: 'Numa análise a uma mulher adulta, os eritrócitos deram ' + ERV + ' milhões por mm³, os leucócitos ' + milhares(LEUC_CASO) + ' por mm³ e as plaquetas ' + milhares(PLAQ_CASO) + ' por mm³. Os valores de referência são: eritrócitos das mulheres, ' + gamaDec(ER) + ' milhões por mm³; leucócitos, ' + gamaInt(SANGUE.leucocitos) + ' por mm³; plaquetas, ' + gamaInt(SANGUE.plaquetas) + ' por mm³. Que conclusão é válida?',
              opcoes: o6,
              correta: 1,
              explicacao: 'Os eritrócitos (' + ERV + ' milhões por mm³) ficam abaixo do mínimo das mulheres, ' + um(ER[0]) + '; os leucócitos e as plaquetas estão dentro dos respetivos intervalos.',
              errosTipicos: [
                erroOpcao({ codigo: 'leucocitos_abaixo_do_normal_pelo_maximo' }, o6, 0, 'Os leucócitos estão dentro do intervalo, que só falha se o valor ficar abaixo do mínimo; comparaste com o máximo.'),
                erroOpcao({ codigo: 'todos_normais_por_olhar_so_o_maximo' }, o6, 2, 'Só olhaste ao máximo de cada intervalo; um valor também está fora do normal se ficar abaixo do mínimo, como os eritrócitos.'),
                erroOpcao({ codigo: 'plaquetas_com_o_intervalo_dos_leucocitos' }, o6, 3, 'Usaste o intervalo dos leucócitos para as plaquetas; cada componente tem o seu intervalo, e as plaquetas estão dentro do delas.'),
              ],
            },
          ];
        })(),
      },
    ],
  });
})();
