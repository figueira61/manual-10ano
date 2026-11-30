globalThis.Manual = globalThis.Manual || {};

// Biologia e Geologia — Geologia: tema «Estrutura e dinâmica da geosfera» (Domínio 2 do manual da aluna).
// Ordem dos subtemas e das secções: pontos 2.1–2.3 do índice do manual (spec §9.3). A datação e a Tectónica de Placas, que
// as AE põem neste tema, ficam em «Geologia e métodos», como no manual.
// Valores de Geologia só de Manual.dadosGeologia (lavas, velocidades, descontinuidades, camadas, zonas de sombra,
// dromocrónica, nomograma); os resultados dos exemplos e das perguntas numéricas são confirmados pelo validador com
// Manual.geologia (verificar).
// Sismos (spec §9.1): o epicentro usa a dromocrónica global (S–P em minutos) e a magnitude o nomograma local (S–P em
// segundos); nenhuma pergunta mistura os dois. Sem logaritmos (spec §9.2): a magnitude lê-se no nomograma (±0,2) e as
// comparações usam ΔM inteiro. A fórmula do nomograma nunca aparece na página.
// Termos já definidos em «Geologia e métodos» (magma, lava, litosfera, astenosfera, plumas, isostasia) não se redefinem.
(function () {
  const D = Manual.dadosGeologia;
  const G = Manual.geologia;

  // ---------- formatação ----------
  const dec = (x) => String(x).replace('.', ',');
  const gama = (g) => g[0] + '–' + g[1];
  const milhares = (v) => (Math.abs(v) >= 10000 ? String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : String(Math.round(v)));

  // ---------- vulcanismo ----------
  const L = D.lavas;

  // ---------- sismologia ----------
  const VC = D.velocidades.crosta;
  // intervalo S–P (min) a uma distância da dromocrónica, com duas casas decimais (1,70; 3,35)
  const spDe = (km) => G.spDeDistancia(km).toFixed(2).replace('.', ',');
  const LINHAS_DROMOCRONICA = [500, 1000, 1500, 2000, 2500, 3000, 4000, 5000].map((km) => [milhares(km), spDe(km)]);
  const DT_MAX = D.nomograma.dtMax_s;
  const energia = (dM) => {
    const r = G.razaoEnergia(dM);
    return r < 100 ? '≈ ' + Math.round(r) : r < 10000 ? milhares(Math.round(r)) : '≈ ' + milhares(Math.round(r / 1000) * 1000);
  };
  const E1 = Math.round(G.razaoEnergia(1)); // ≈ 32
  const LINHAS_DM = [1, 2, 3].map((dM) => [String(dM), milhares(G.razaoAmplitude(dM)), energia(dM)]);
  // magnitude lida no nomograma (arredondada às décimas; a leitura aceita ±0,2)
  const lerM = (A, dt) => Math.round(G.magnitudeNomograma(A, dt) * 10) / 10;

  // ---------- estrutura interna ----------
  const V = D.velocidades;
  const DS = D.descontinuidades;
  const C = D.camadas;
  const SOMBRA = D.sombra;
  const LITOSFERA = C.litosferaKm;
  const BASE_ASTENOSFERA = gama(C.astenosferaKm.base);

  Manual.registarTema('bg', {
    id: 'geosfera',
    titulo: 'Estrutura e dinâmica da geosfera',
    subtemas: [
      // ------------------------------------------------------------------ 2.1
      {
        id: 'vulcanismo',
        titulo: 'Vulcanismo',
        ae: [
          'Relacionar a composição de lavas (ácidas, intermédias e básicas), a interação lava/água, o tipo de atividade vulcânica (explosiva, mista e efusiva), os materiais expelidos e a forma de edifícios vulcânicos, referindo exemplos concretos.',
          'Distinguir, com exemplos, vulcanismo ativo, adormecido e extinto.',
          'Localizar evidências de atividade vulcânica atual em Portugal e os seus benefícios socioeconómicos (aproveitamento geotérmico, turístico e para o edificado).',
          'Planificar e realizar atividades laboratoriais de simulação de aspetos de atividade vulcânica, identificando analogias e diferenças de escalas (temporal e espacial) entre os modelos e os processos geológicos.',
        ],
        minutos: 24,
        essencial: [
          {
            tipo: 'texto',
            texto: '**Vulcanismo primário.** É a saída, à superfície, de materiais do interior da Terra, com origem no magma. Lembra-te do ciclo das rochas: o **magma** é material rochoso fundido que se forma em profundidade e, quando chega à superfície e perde parte dos gases, chama-se **lava**. O magma acumula-se numa **câmara magmática**, na crosta, e sobe por uma conduta, a **chaminé**, até uma abertura à superfície, a **cratera**. Os materiais que saem em erupções sucessivas acumulam-se à volta da cratera e constroem o **edifício vulcânico** (o cone).',
          },
          {
            tipo: 'esquema',
            id: 'fig-vulcao',
            legenda: 'Um vulcão em corte: toca na figura para separar as peças (câmara magmática, chaminés principal e secundária, cratera, cone principal e cone adventício, escoada de lava, nuvem de piroclastos e fumarola) e ler o papel de cada uma.',
          },
          {
            tipo: 'texto',
            texto: '**Produtos da atividade vulcânica.** Uma erupção pode expelir materiais nos três estados físicos:',
          },
          {
            tipo: 'quadro',
            cabecalho: ['Materiais', 'O que são', 'Exemplos'],
            linhas: [
              ['**Lava** (líquido)', 'magma que chegou à superfície e perdeu parte dos gases; corre em escoadas e, ao arrefecer, dá rochas magmáticas extrusivas', 'lava encordoada (pahoehoe), de superfície lisa e enrugada; lava escoriácea (aa), de superfície áspera; lava em almofada (pillow lava), formada debaixo de água'],
              ['**Piroclastos** (sólido)', 'fragmentos de lava e de rocha projetados na erupção, classificados pelo tamanho', 'cinzas (< 2 mm), lapilli ou «bagacina» (2 a 64 mm), bombas e blocos (> 64 mm); a pedra-pomes é um piroclasto leve, cheio de vesículas'],
              ['**Gases** (gasoso)', 'gases que estavam dissolvidos no magma e se libertam quando ele sobe e a pressão diminui', 'sobretudo vapor de água; dióxido de carbono (CO₂), dióxido de enxofre (SO₂), sulfureto de hidrogénio (H₂S)'],
            ],
          },
          {
            tipo: 'texto',
            texto: '**Tipos de lava e de atividade.** As lavas classificam-se pelo teor de **sílica** (SiO₂). Quanto mais sílica e quanto mais baixa a temperatura, mais **viscosa** é a lava (mais difícil de escorrer). Numa lava viscosa, os gases não conseguem escapar: ficam retidos, a pressão aumenta e acabam por se libertar de forma violenta, fragmentando a lava. Por isso a composição da lava decide o tipo de atividade, os materiais expelidos e a forma do edifício.',
          },
          {
            tipo: 'quadro',
            cabecalho: ['Lava', 'SiO₂ e temperatura', 'Viscosidade e gases', 'Atividade e materiais', 'Edifício e exemplos'],
            linhas: [
              ['**Básica** (basáltica)', gama(L.basica.sio2) + ' %; ' + gama(L.basica.tempC) + ' °C', 'pouco viscosa (fluida); os gases libertam-se com facilidade', '**efusiva**: escoadas de lava extensas, poucos piroclastos', 'vulcão em escudo, largo e de declive suave; Havai, Islândia'],
              ['**Intermédia** (andesítica)', gama(L.intermedia.sio2) + ' %; ' + gama(L.intermedia.tempC) + ' °C', 'viscosidade média; parte dos gases fica retida', '**mista**: alternam escoadas e explosões, com piroclastos', 'estratovulcão, cone de camadas alternadas de lava e de piroclastos; Fuji (Japão)'],
              ['**Ácida** (riolítica)', '> ' + L.acida.sio2[0] + ' %; ' + gama(L.acida.tempC) + ' °C', 'muito viscosa; os gases ficam retidos e a pressão aumenta', '**explosiva**: sobretudo piroclastos e nuvens ardentes', 'cone íngreme ou domo de lava; monte Santa Helena (EUA), Pinatubo (Filipinas)'],
            ],
          },
          {
            tipo: 'esquema',
            id: 'bg-vulcao-lava',
            opcoes: { sio2: 50 },
            legenda: 'Muda o teor de sílica da lava e vê o que muda com ele: a viscosidade, a retenção de gases, o tipo de atividade, os materiais expelidos e a forma do edifício vulcânico.',
          },
          {
            tipo: 'texto',
            texto: '**A interação lava/água.** Quando o magma ou a lava encontra água (o mar pouco fundo, um lago, um glaciar ou a água do subsolo), a água vaporiza-se de repente e aumenta muito de volume: o vapor fragmenta a lava em cinzas e as erupções tornam-se **explosivas**, mesmo com lavas básicas, que sozinhas seriam efusivas. É o **vulcanismo hidromagmático**. As erupções em mar pouco fundo, com colunas de vapor e cinzas negras, chamam-se **surtseianas**, por causa da ilha de Surtsey (Islândia), que nasceu do mar entre 1963 e 1967. Nos Açores, a erupção dos **Capelinhos** (Faial, 1957–1958) começou assim, no mar, e juntou um novo pedaço de terra à ilha. Em água muito funda, a pressão da água impede o vapor de se expandir: a lava básica sai sem explodir e forma lavas em almofada.',
          },
          {
            tipo: 'definicao',
            texto: 'Uma **caldeira** é uma depressão grande e aproximadamente circular, com vários quilómetros de diâmetro, muito maior do que uma cratera. Forma-se quando uma erupção (em geral explosiva) esvazia a câmara magmática e o topo do vulcão, sem apoio, abate. Muitas caldeiras enchem-se de água e formam lagoas. Exemplos nos Açores: Sete Cidades e Furnas (São Miguel) e a caldeira do Faial.',
          },
          {
            tipo: 'texto',
            texto: '**Vulcanismo secundário.** São manifestações do calor de um magma que está em profundidade, sem saída de magma nem de lava: a água do subsolo e os gases aquecem e sobem por fendas. As **fumarolas** são saídas de gases e de vapor de água a temperatura elevada (as sulfataras são ricas em compostos de enxofre; as mofetas, em CO₂). Os **géiseres** são jatos intermitentes de água quente e vapor (Islândia, Yellowstone). As **nascentes termais** são águas quentes e ricas em sais minerais. Nas Furnas (São Miguel) há fumarolas, nascentes termais e as «caldeiras» onde se coze o cozido no calor do solo.',
          },
          {
            tipo: 'texto',
            texto: '**Vulcões e Tectónica de Placas.** A maioria dos vulcões está nos limites das placas, e o contexto decide o tipo de magma. Nos **limites divergentes** (dorsais e riftes), o magma vem do manto e é básico: atividade efusiva (Islândia, dorsal médio-atlântica). Nas **zonas de subducção** (limites convergentes), o magma é intermédio a ácido: atividade mista ou explosiva, em cordilheiras e arcos de ilhas (Andes, Japão, o «Anel de Fogo» do Pacífico). Os **pontos quentes**, por cima das plumas mantélicas que viste no tema anterior, dão vulcões no interior das placas, de lava básica (Havai).',
          },
          {
            tipo: 'quadro',
            cabecalho: ['Vulcão', 'Como se reconhece', 'Exemplos'],
            linhas: [
              ['**Ativo**', 'está em erupção ou teve erupções em tempos históricos (com registos escritos), e pode voltar a ter', 'Etna (Itália), Kilauea (Havai), vulcão do Fogo (Cabo Verde, 2014–2015); nos Açores, os Capelinhos (1957–1958) e a Serreta (erupção submarina ao largo da Terceira, 1998–2001)'],
              ['**Adormecido**', 'não tem erupções há muito tempo (séculos ou milhares de anos), mas ainda há magma em profundidade: fumarolas, águas quentes, pequenos sismos; pode voltar a entrar em erupção', 'o Pinatubo (Filipinas) não tinha nenhuma erupção registada por escrito (a anterior foi há cerca de 500 anos) e teve uma enorme erupção explosiva em 1991'],
              ['**Extinto**', 'não tem atividade há muitos milhares ou milhões de anos e já não tem magma por baixo: não se espera que volte a entrar em erupção', 'o Complexo Vulcânico de Lisboa, do fim do Cretácico'],
            ],
          },
          {
            tipo: 'texto',
            texto: '**Vulcanismo em Portugal.** Os **Açores** ficam perto da junção de três placas (Norte-Americana, Euroasiática e Africana), sobre a dorsal médio-atlântica e um ponto quente: é a única região do país com **vulcanismo ativo**. As evidências de atividade atual são as erupções históricas (Capelinhos, Serreta), as fumarolas, as nascentes termais, a libertação de CO₂ pelo solo e os sismos frequentes; os vulcões são vigiados em permanência. A **Madeira** e o Porto Santo também são ilhas vulcânicas, mas sem erupções há milhares de anos. No continente, o vulcanismo é antigo e está extinto (Complexo Vulcânico de Lisboa).',
          },
          {
            tipo: 'quadro',
            cabecalho: ['Benefício', 'Nos Açores'],
            linhas: [
              ['**Aproveitamento geotérmico**', 'o vapor e a água quente do subsolo movem as turbinas das centrais geotérmicas da Ribeira Grande (São Miguel) e do Pico Alto (Terceira), que produzem uma parte importante da eletricidade das ilhas, sem queimar combustíveis'],
              ['**Turístico**', 'caldeiras e lagoas (Sete Cidades, Fogo, Furnas), termas e piscinas de água quente, grutas vulcânicas (Algar do Carvão, Gruta do Natal), o cozido das Furnas, o Centro de Interpretação do Vulcão dos Capelinhos'],
              ['**Para o edificado**', 'o basalto é pedra de construção de casas, igrejas, muros e da calçada negra; os currais de pedra das vinhas do Pico são Património Mundial; a bagacina e a pedra-pomes, leves, usam-se em blocos, em estradas e como isolante'],
            ],
          },
          {
            tipo: 'texto',
            texto: '**Atividade prática: simular uma erupção.** Objetivo: ver como a viscosidade e os gases decidem o tipo de atividade e a forma do edifício. Material: farinha, água, bicarbonato de sódio, vinagre, corante alimentar, umas gotas de detergente, uma garrafa pequena de plástico, um tabuleiro com areia húmida, um copo de medida e uma régua.',
          },
          ...[
            '**Procedimento.**',
            '1) **Viscosidade e forma do edifício.** Prepara duas papas com a mesma quantidade de farinha: uma com pouca água (espessa) e outra com muita água (fluida). Deita a mesma quantidade de cada uma, devagar e sempre no mesmo ponto, sobre o tabuleiro, e mede a altura e a largura do «edifício» que se forma e o comprimento das «escoadas».',
            '2) **Gases.** Enterra a garrafa na areia, com o gargalo de fora, e molda à volta um cone. Põe dentro duas colheres de bicarbonato, o detergente e o corante; junta o vinagre e observa a espuma de CO₂ a sair. Repete com a mistura engrossada com farinha: a espuma sai aos repelões, com mais força.',
            '3) **Variáveis.** A variável independente é a quantidade de água (a viscosidade); as dependentes são a altura, a largura, o comprimento das escoadas e a forma como a espuma sai; mantém constantes a quantidade de mistura, a altura de onde a deitas e a temperatura.',
            '**Segurança:** usa óculos de proteção, não proves nenhum dos materiais e limpa a bancada no fim.',
          ].map((texto) => ({ tipo: 'texto', texto })),
          {
            tipo: 'quadro',
            cabecalho: ['No modelo', 'Na natureza'],
            linhas: [
              ['papa de farinha', 'lava'],
              ['pouca água (papa espessa) ou muita água (papa fluida)', 'muita sílica (lava ácida, viscosa) ou pouca sílica (lava básica, fluida)'],
              ['espuma de CO₂ da reação do vinagre com o bicarbonato', 'gases dissolvidos no magma'],
              ['garrafa, gargalo e abertura', 'câmara magmática, chaminé e cratera'],
              ['monte de papa espessa, alto e estreito; papa fluida espalhada', 'cone íngreme ou domo; vulcão em escudo'],
            ],
          },
          {
            tipo: 'texto',
            texto: '**Analogias e diferenças.** As analogias estão no quadro: a papa espessa, como a lava ácida, faz um edifício alto e escoadas curtas, e retém melhor o gás. Mas o modelo tem limites. Na **escala temporal**, a erupção do modelo dura segundos; uma erupção real dura horas a anos, e um edifício vulcânico forma-se em milhares de anos de erupções. Na **escala espacial**, o modelo tem centímetros; um vulcão tem quilómetros. E há diferenças de processo: a lava está a centenas de graus e solidifica ao arrefecer; os gases do magma libertam-se porque a pressão diminui quando ele sobe, não por uma reação química; e a viscosidade da lava depende da sílica e da temperatura, não da água que se junta.',
          },
          {
            tipo: 'erro-frequente',
            texto: 'Uma lava **ácida** não é um ácido: é uma lava **rica em sílica**. E não troques a viscosidade: a lava ácida é a **mais viscosa** (dá erupções explosivas) e a básica a **mais fluida** (dá erupções efusivas). Não confundas **cratera** (a abertura no topo da chaminé) com **caldeira** (a grande depressão que se forma quando o vulcão abate). Um vulcão **adormecido** não está extinto: pode voltar a entrar em erupção. E no vulcanismo **secundário** não sai magma: sai só água quente, vapor e gases.',
          },
        ],
        resumo: [
          'Vulcanismo primário: o magma sobe da câmara magmática pela chaminé até à cratera; os materiais expelidos constroem o edifício vulcânico.',
          'Materiais expelidos: lava (escoadas), piroclastos (cinzas, lapilli, bombas) e gases (sobretudo vapor de água).',
          'Mais sílica e menos temperatura: lava mais viscosa, gases retidos, atividade explosiva; lavas básicas (efusiva, vulcão em escudo), intermédias (mista, estratovulcão) e ácidas (explosiva, cone íngreme ou domo).',
          'Interação lava/água: o vapor fragmenta a lava e torna a erupção explosiva (vulcanismo hidromagmático; Surtsey, Capelinhos).',
          'Caldeira: depressão grande, formada pelo abatimento do vulcão; vulcanismo secundário: fumarolas, géiseres e nascentes termais, sem saída de magma.',
          'Vulcões ativos, adormecidos (podem reativar-se) e extintos; nos Açores há vulcanismo ativo, com aproveitamento geotérmico, turístico e para o edificado.',
          'Simulação: a papa e a espuma imitam a lava e os gases, mas as escalas temporal e espacial e os processos são diferentes.',
        ],
        quiz: [
          {
            id: 'vulcanismo-q01',
            tipo: 'escolha',
            enunciado: 'Uma lava tem cerca de 70 % de sílica (SiO₂). Como é essa lava, e que atividade costuma dar?',
            opcoes: [
              'Básica e fluida, com erupções efusivas.',
              'Ácida e viscosa, com erupções explosivas.',
              'Ácida e fluida, com erupções efusivas.',
              'Básica e viscosa, com erupções explosivas.',
            ],
            correta: 1,
            explicacao: 'Com mais de ' + L.acida.sio2[0] + ' % de sílica, a lava é ácida e muito viscosa: os gases ficam retidos, a pressão aumenta e libertam-se de forma violenta, numa erupção explosiva.',
            errosTipicos: [
              { codigo: 'trocou_lava_acida_com_basica', opcao: 0, explicacao: 'Disseste que é básica e fluida, com erupções efusivas. Mas as lavas básicas têm ' + gama(L.basica.sio2) + ' % de sílica; com 70 % a lava é ácida, viscosa e explosiva.' },
              { codigo: 'lava_acida_como_fluida', opcao: 2, explicacao: 'Disseste que é ácida e fluida, com erupções efusivas. É ácida, mas a sílica torna-a viscosa: os gases ficam retidos e a erupção é explosiva.' },
              { codigo: 'lava_rica_em_silica_como_basica', opcao: 3, explicacao: 'Disseste que é básica e viscosa, com erupções explosivas. A viscosidade e a explosão estão certas, mas uma lava rica em sílica chama-se ácida, não básica.' },
            ],
          },
          {
            id: 'vulcanismo-q02',
            tipo: 'vf',
            enunciado: 'Um vulcão que não tem erupções há mais de cem anos é um vulcão extinto.',
            correta: false,
            explicacao: 'Um vulcão sem erupções há muito tempo, mas com magma em profundidade, está adormecido e pode reativar-se: o Pinatubo (Filipinas) teve uma enorme erupção em 1991, depois de cerca de 500 anos sem atividade. Extinto é o que já não tem magma por baixo.',
            errosTipicos: [
              { codigo: 'adormecido_como_extinto', explicacao: 'Cem anos sem erupções não chegam para dizer que um vulcão está extinto: se ainda há magma em profundidade, está adormecido e pode voltar a entrar em erupção.' },
            ],
          },
          {
            id: 'vulcanismo-q03',
            tipo: 'escolha',
            enunciado: 'A erupção dos Capelinhos (Faial, 1957) começou no mar, junto à costa, com explosões de vapor e muitas cinzas, embora a lava fosse basáltica. Porquê?',
            opcoes: [
              'A lava basáltica é viscosa e reteve os gases.',
              'O vapor da água do mar fragmentou a lava.',
              'A água arrefeceu a lava e tornou-a ácida.',
            ],
            correta: 1,
            explicacao: 'É a interação lava/água: a água do mar, em contacto com a lava, vaporiza-se de repente e aumenta muito de volume; o vapor fragmenta a lava em cinzas e a erupção torna-se explosiva (erupção surtseiana).',
            errosTipicos: [
              { codigo: 'lava_basica_como_viscosa', opcao: 0, explicacao: 'Disseste que a lava basáltica é viscosa e reteve os gases. Mas a lava basáltica é básica e fluida: os gases libertam-se com facilidade. A explosão veio da água do mar.' },
              { codigo: 'agua_torna_a_lava_acida', opcao: 2, explicacao: 'Disseste que a água arrefeceu a lava e a tornou ácida. Arrefecer não muda o teor de sílica: a lava continuou basáltica. A explosão veio do vapor de água.' },
            ],
          },
          {
            id: 'vulcanismo-q04',
            tipo: 'escolha',
            enunciado: 'Qual destes é um aproveitamento geotérmico do vulcanismo nos Açores?',
            opcoes: [
              'Produzir eletricidade com o vapor quente do subsolo.',
              'Construir casas e muros com a pedra de basalto.',
              'Visitar as caldeiras, as lagoas e as grutas vulcânicas.',
            ],
            correta: 0,
            explicacao: 'O aproveitamento geotérmico usa o calor da Terra: nas centrais geotérmicas da Ribeira Grande e do Pico Alto, o vapor e a água quente do subsolo movem turbinas que produzem eletricidade.',
            errosTipicos: [
              { codigo: 'edificado_como_geotermia', opcao: 1, explicacao: 'Construir casas e muros com a pedra de basalto é um aproveitamento para o edificado: usa a rocha, não o calor da Terra.' },
              { codigo: 'turismo_como_geotermia', opcao: 2, explicacao: 'Visitar as caldeiras, as lagoas e as grutas vulcânicas é um aproveitamento turístico: usa a paisagem, não o calor da Terra.' },
            ],
          },
          {
            id: 'vulcanismo-q05',
            tipo: 'escolha',
            enunciado: 'Na simulação de uma erupção com papa de farinha, o que representa a papa com pouca água, que forma um monte alto e estreito?',
            opcoes: [
              'Uma lava básica, com pouca sílica e fluida.',
              'Os gases que saem do magma pela cratera.',
              'Uma lava ácida, rica em sílica e viscosa.',
            ],
            correta: 2,
            explicacao: 'A papa com pouca água é espessa: representa uma lava viscosa, rica em sílica (ácida), que escorre pouco e forma um edifício alto e íngreme.',
            errosTipicos: [
              { codigo: 'papa_espessa_como_lava_basica', opcao: 0, explicacao: 'Disseste que representa uma lava básica, com pouca sílica e fluida. Essa é a papa com muita água, que se espalha; a papa espessa representa a lava ácida.' },
              { codigo: 'papa_como_gases_do_magma', opcao: 1, explicacao: 'Disseste que representa os gases que saem do magma pela cratera. No modelo, os gases são a espuma de CO₂; a papa representa a lava.' },
            ],
          },
          {
            id: 'vulcanismo-q06',
            tipo: 'vf',
            enunciado: 'Uma fumarola é uma manifestação de vulcanismo secundário: saem gases e vapor de água, mas não sai magma.',
            correta: true,
            explicacao: 'No vulcanismo secundário não há saída de magma nem de lava: a água do subsolo e os gases, aquecidos por um magma que está em profundidade, sobem por fendas (fumarolas, géiseres, nascentes termais).',
            errosTipicos: [
              { codigo: 'fumarola_como_vulcanismo_primario', explicacao: 'Uma fumarola não lança magma nem lava: só gases e vapor de água, aquecidos por um magma em profundidade. É vulcanismo secundário.' },
            ],
          },
        ],
      },
      // ------------------------------------------------------------------ 2.2
      {
        id: 'sismologia',
        titulo: 'Sismologia',
        ae: [
          'Caracterizar as ondas sísmicas de volume (longitudinais P, e transversais S) e de superfície (L e R), quanto à origem, à forma de propagação e ao seu registo.',
          'Relacionar as características das ondas sísmicas, do substrato e do edificado com os efeitos dos sismos.',
          'Compreender formas de avaliar os sismos, interpretando as respetivas escalas de magnitudes e intensidades.',
          'Interpretar sismogramas simplificados para localizar graficamente o epicentro de sismos e determinar a sua magnitude.',
          'Analisar dados de vulcanismo e sismicidade em Portugal e no planeta Terra, usando a teoria da Tectónica de Placas e relacionando-a com a prevenção de riscos geológicos.',
        ],
        minutos: 28,
        essencial: [
          {
            tipo: 'definicao',
            texto: 'Um **sismo** é uma vibração da Terra provocada pela libertação súbita de energia acumulada nas rochas, quando estas se partem ou deslizam ao longo de uma **falha**. O **hipocentro** (ou **foco**) é o ponto, no interior da Terra, onde começa a rotura e de onde partem as ondas sísmicas. O **epicentro** é o ponto da superfície que fica na vertical do hipocentro.',
          },
          {
            tipo: 'texto',
            texto: 'A maioria dos sismos é de origem **tectónica** (movimento de falhas); há também sismos vulcânicos, de colapso (de grutas ou de minas) e artificiais (explosões, enchimento de barragens). Pela profundidade do foco, os sismos são superficiais, intermédios ou profundos; os sismos profundos só acontecem nas zonas de subducção.',
          },
          {
            tipo: 'texto',
            texto: '**A teoria do ressalto elástico** (Harry Reid, depois do sismo de São Francisco, em 1906). Os blocos de rocha dos dois lados de uma falha estão presos um ao outro pelo atrito. As forças tectónicas vão-nos deformando lentamente, de forma **elástica**, e a energia acumula-se nas rochas, como numa régua que se dobra. Quando a deformação ultrapassa a resistência das rochas, a falha desliza de repente: os blocos «ressaltam», recuperam a forma, mas ficam numa posição nova, e a energia acumulada liberta-se em **ondas sísmicas** (e em calor). Depois do sismo principal, a falha ajusta-se com sismos mais fracos, as **réplicas**.',
          },
          {
            tipo: 'texto',
            texto: '**Ondas sísmicas.** Do hipocentro partem as **ondas de volume** (ou internas), que atravessam o interior da Terra: as **P** e as **S**. Quando chegam à superfície, em especial perto do epicentro, originam as **ondas de superfície**, que só se propagam junto à superfície: as **L** (de Love) e as **R** (de Rayleigh).',
          },
          {
            tipo: 'quadro',
            cabecalho: ['Onda', 'Movimento das partículas', 'Meios', 'Velocidade e registo'],
            linhas: [
              ['**P** (primária), de volume', 'oscilam na direção em que a onda se propaga, em compressões e distensões: onda **longitudinal**', 'sólidos, líquidos e gases', 'a mais rápida (≈ ' + dec(VC.P) + ' km/s na crosta): é a primeira a chegar ao sismógrafo'],
              ['**S** (secundária), de volume', 'oscilam perpendicularmente à direção de propagação: onda **transversal** (de corte)', 'só sólidos: não atravessa os líquidos', '≈ ' + dec(VC.S) + ' km/s na crosta: chega em segundo lugar'],
              ['**L** (de Love), de superfície', 'oscilam na horizontal, perpendicularmente à direção de propagação (de um lado para o outro)', 'junto à superfície; a amplitude diminui com a profundidade', 'mais lenta do que a S; chega depois, com grande amplitude'],
              ['**R** (de Rayleigh), de superfície', 'descrevem elipses num plano vertical que contém a direção de propagação, em movimento retrógrado', 'junto à superfície; a amplitude diminui com a profundidade', 'a mais lenta; chega no fim, com grande amplitude'],
            ],
          },
          {
            tipo: 'esquema',
            id: 'bg-ondas',
            opcoes: { tipo: 'P' },
            legenda: 'O movimento das partículas em cada onda sísmica, com a onda a propagar-se da esquerda para a direita: escolhe a onda P, S, L ou R e compara a trajetória da partícula marcada com o sentido de propagação.',
          },
          {
            tipo: 'texto',
            texto: '**Sismógrafo e sismograma.** Um **sismógrafo** tem uma massa suspensa que, por inércia, fica quase parada enquanto o suporte, preso ao solo, vibra com o sismo; o movimento relativo fica registado ao longo do tempo num **sismograma** (hoje em formato digital). Num sismograma vês primeiro as ondas P, depois as S e, por fim, as ondas de superfície, de maior amplitude. O tempo entre a chegada das P e a das S é o **intervalo S–P**: como as P são mais rápidas, o intervalo S–P é tanto maior quanto mais longe está o epicentro.',
          },
          {
            tipo: 'texto',
            texto: '**Ondas e descontinuidades.** A velocidade das ondas depende das propriedades das rochas que atravessam (rigidez, densidade, estado físico). Quando uma onda passa para um meio diferente, muda de velocidade e de direção (**refrata**-se), e parte dela reflete-se. Uma **descontinuidade** é uma superfície no interior da Terra onde a velocidade das ondas muda bruscamente. É assim, com as ondas sísmicas, que se conhece o interior da Terra (vês isso no subtema seguinte).',
          },
          {
            tipo: 'texto',
            texto: '**Determinação gráfica do epicentro.** Usa-se a **dromocrónica**, a curva tempo–distância global: dá, para cada distância ao epicentro, o tempo de chegada das ondas P e S e, portanto, o intervalo S–P, em **minutos**. Os passos são três: 1) lês o intervalo S–P no sismograma de três estações; 2) na dromocrónica, obténs a distância de cada estação ao epicentro; 3) num mapa, traças à volta de cada estação um círculo com esse raio. Uma estação dá a distância, mas não a direção; duas dão dois pontos possíveis; com três, o epicentro é o ponto onde os três círculos se cruzam.',
          },
          {
            tipo: 'quadro',
            cabecalho: ['Distância ao epicentro (km)', 'Intervalo S–P (min)'],
            linhas: LINHAS_DROMOCRONICA,
          },
          {
            tipo: 'esquema',
            id: 'bg-epicentro',
            legenda: 'Localiza o epicentro em três passos: lê o intervalo S–P, em minutos, nos três sismogramas; obtém a distância de cada estação na dromocrónica; traça os três círculos no mapa e vê onde se cruzam.',
          },
          {
            tipo: 'exemplo',
            enunciado: 'Numa estação, as ondas P chegaram às 10 h 15 min 20 s e as ondas S às 10 h 18 min 41 s. A que distância está o epicentro? Usa o quadro da dromocrónica.',
            resolucao: [
              'Intervalo S–P: 10 h 18 min 41 s − 10 h 15 min 20 s = 3 min 21 s.',
              'Em minutos: 21 s = 21/60 min = 0,35 min, por isso S–P = 3,35 min (não 3,21 min).',
              'Na dromocrónica, S–P = ' + spDe(2000) + ' min corresponde a **2000 km**. O epicentro está num círculo de 2000 km de raio à volta da estação; são precisas mais duas estações para saber onde.',
            ],
            resultado: 2000,
            verificar: () => Math.round(G.distanciaDeSP(3.35)),
          },
          {
            tipo: 'texto',
            texto: '**Sismicidade e Tectónica de Placas.** Num mapa do mundo, os sismos e os vulcões concentram-se nos limites das placas: no Anel de Fogo do Pacífico, na faixa que vai do Mediterrâneo aos Himalaias e ao longo das dorsais. Nos limites divergentes e transformantes, os sismos são pouco profundos; nas zonas de subducção, os focos ficam cada vez mais profundos ao longo do plano de Benioff. No interior das placas há menos sismos, ligados a falhas antigas.',
          },
          {
            tipo: 'texto',
            texto: '**Portugal.** Portugal fica perto do limite entre as placas Euroasiática e Africana, que vai dos Açores a Gibraltar. Nos **Açores**, na junção de três placas, há sismos frequentes e vulcanismo ativo (sismos de 1980, na Terceira, e de 1998, no Faial). O **continente** tem sismicidade moderada, com sismos em falhas ativas (como a do vale inferior do Tejo: Benavente, 1909) e, sobretudo, no mar, a sudoeste do cabo de São Vicente, onde se deu o sismo de **1755**, seguido de um tsunami e de incêndios que destruíram Lisboa.',
          },
          {
            tipo: 'definicao',
            texto: 'A **magnitude** mede a energia libertada no foco de um sismo. Calcula-se a partir da amplitude máxima das ondas no sismograma e da distância ao epicentro, e cada sismo tem **uma só magnitude**. A escala de magnitudes de Richter é aberta (não tem máximo). Hoje os sismólogos usam sobretudo a magnitude de momento, com a mesma ideia.',
          },
          {
            tipo: 'texto',
            texto: 'A escala de magnitudes cresce de forma muito rápida: **cada grau a mais** quer dizer uma amplitude máxima **10 vezes** maior (para a mesma distância) e cerca de **' + E1 + ' vezes** mais energia libertada.',
          },
          {
            tipo: 'quadro',
            cabecalho: ['Diferença de magnitude (ΔM)', 'A amplitude é … vezes maior', 'A energia é … vezes maior'],
            linhas: LINHAS_DM,
          },
          {
            tipo: 'texto',
            texto: '**O nomograma de Richter.** Para sismos **locais**, a magnitude lê-se num gráfico com três escalas paralelas: à esquerda, o intervalo S–P em **segundos** (até cerca de ' + DT_MAX + ' s, sismos até umas centenas de quilómetros); à direita, a amplitude máxima das ondas no sismograma, em milímetros; ao meio, a magnitude. Marcas o S–P e a amplitude, unes os dois pontos com uma régua e lês a magnitude onde a reta corta a escala do meio. A leitura tem uma precisão de cerca de ±0,2.',
          },
          {
            tipo: 'esquema',
            id: 'bg-nomograma',
            opcoes: { A_mm: 10, dt_s: 20 },
            legenda: 'Escolhe o intervalo S–P, em segundos, e a amplitude máxima, em milímetros: a reta que une os dois pontos corta a escala do meio no valor da magnitude.',
          },
          {
            tipo: 'exemplo',
            enunciado: 'Num sismograma de um sismo local, o intervalo S–P é de 20 s e a amplitude máxima é de 10 mm. Qual é a magnitude?',
            resolucao: [
              'No nomograma, marca 20 s na escala do S–P e 10 mm na escala da amplitude.',
              'Une os dois pontos com uma régua: a reta corta a escala do meio em **M ≈ ' + dec(lerM(10, 20)) + '** (uma leitura entre ' + dec((lerM(10, 20) * 10 - 2) / 10) + ' e ' + dec((lerM(10, 20) * 10 + 2) / 10) + ' está certa).',
            ],
            resultado: 4.7,
            verificar: () => lerM(10, 20),
          },
          {
            tipo: 'texto',
            texto: '**Atenção: são dois gráficos diferentes.** Para localizar o epicentro usa-se a **dromocrónica** global, com o intervalo S–P em **minutos** e distâncias de milhares de quilómetros. Para a magnitude usa-se o **nomograma** de Richter de sismos locais, com o intervalo S–P em **segundos**. Não leves o S–P de um gráfico para o outro.',
          },
          {
            tipo: 'definicao',
            texto: 'A **intensidade** avalia os **efeitos** de um sismo num local: o que as pessoas sentiram e os danos nas construções e na paisagem. Usa a escala de Mercalli modificada (ou a escala macrossísmica europeia, parecida), de **I a XII**, em numeração romana. O mesmo sismo tem intensidades diferentes em locais diferentes, em geral maiores perto do epicentro. Obtém-se por inquéritos à população e pela observação dos danos. As **isossistas** são linhas que, num mapa, unem os locais com a mesma intensidade.',
          },
          {
            tipo: 'quadro',
            cabecalho: ['Intensidade', 'Efeitos (resumo)'],
            linhas: [
              ['I–II', 'não sentido, ou sentido só por poucas pessoas em repouso'],
              ['III–IV', 'sentido dentro de casa; loiças e janelas vibram'],
              ['V–VI', 'sentido por quase todos; objetos caem; pequenas fendas nas paredes'],
              ['VII–VIII', 'difícil manter-se de pé; danos importantes em construções fracas; chaminés caem'],
              ['IX–X', 'danos graves mesmo em edifícios bem construídos; o solo abre fendas'],
              ['XI–XII', 'destruição quase total; o relevo muda'],
            ],
          },
          {
            tipo: 'texto',
            texto: '**Efeitos dos sismos: ondas, substrato e edificado.** Os danos não dependem só da magnitude. Dependem também da profundidade do foco e da distância ao epicentro, e ainda:',
          },
          ...[
            '• das **ondas**: as ondas de superfície, de maior amplitude e mais lentas, fazem oscilar o solo durante mais tempo e causam a maior parte dos danos;',
            '• do **substrato**: as rochas duras e coerentes (granito, basalto) vibram menos; os sedimentos soltos, os aterros e os solos saturados de água amplificam as ondas e podem perder a coesão e comportar-se como um líquido (liquefação); nas encostas, os sismos provocam deslizamentos;',
            '• do **edificado**: os materiais, a altura, o estado de conservação e, sobretudo, o cumprimento das normas de construção antissísmica. Depois do sismo de 1755, a Baixa de Lisboa foi reconstruída com a «gaiola pombalina», uma estrutura de madeira que se deforma sem ruir.',
          ].map((texto) => ({ tipo: 'texto', texto })),
          {
            tipo: 'texto',
            texto: '**Avaliação e prevenção do risco.** Ainda não é possível prever o dia e a hora de um sismo. O **risco** depende da perigosidade (a probabilidade de ocorrer um sismo forte ou uma erupção), da vulnerabilidade (a fragilidade das construções e das pessoas) e da exposição (quanta gente e quantos bens estão no local). A prevenção atua em todos estes fatores: vigilância sísmica e vulcânica permanente (IPMA; nos Açores, também o CIVISA); mapas de perigosidade; construção antissísmica e reforço dos edifícios antigos; não construir em aterros, leitos de cheia ou arribas instáveis; planos de emergência e exercícios («A Terra Treme»); e saber o que fazer: durante o sismo, **baixar, proteger e aguardar**; junto à costa, se o mar recuar de repente, afastar-se para um lugar alto, por causa do tsunami.',
          },
          {
            tipo: 'erro-frequente',
            texto: 'Não confundas **magnitude** com **intensidade**: a magnitude mede a energia libertada no foco e é uma só para cada sismo; a intensidade mede os efeitos num local e muda de lugar para lugar. Não troques o **hipocentro** (em profundidade, onde começa a rotura) com o **epicentro** (à superfície, na vertical do hipocentro). As ondas **P** são as mais rápidas e as **S** não atravessam os líquidos. E quando converteres o intervalo S–P, lembra-te de que 1 min = 60 s: 3 min 21 s são 3,35 min, não 3,21 min.',
          },
        ],
        resumo: [
          'Sismo: libertação súbita de energia acumulada nas rochas; hipocentro (foco) em profundidade e epicentro à superfície, na sua vertical.',
          'Ressalto elástico: as rochas deformam-se elasticamente até a falha deslizar e a energia se libertar em ondas sísmicas.',
          'Ondas de volume: P (longitudinais, as mais rápidas, atravessam sólidos e líquidos) e S (transversais, só sólidos); de superfície: L e R, lentas e de grande amplitude.',
          'Epicentro: intervalo S–P em minutos, distância pela dromocrónica global e três círculos de três estações.',
          'Magnitude: energia libertada, uma só por sismo, lida no nomograma (S–P em segundos); cada grau: amplitude 10 vezes e energia cerca de ' + E1 + ' vezes maior.',
          'Intensidade: efeitos num local (Mercalli modificada, I a XII); isossistas unem locais com a mesma intensidade.',
          'Os danos dependem das ondas, do substrato e do edificado; os sismos concentram-se nos limites das placas; a prevenção reduz o risco.',
        ],
        quiz: [
          {
            id: 'sismologia-q01',
            tipo: 'escolha',
            enunciado: 'O que distingue o epicentro do hipocentro de um sismo?',
            opcoes: [
              'O epicentro fica em profundidade, onde a rotura começa.',
              'O epicentro é o local onde a magnitude é maior.',
              'O epicentro fica à superfície, na vertical do hipocentro.',
            ],
            correta: 2,
            explicacao: 'O hipocentro (foco) é o ponto, em profundidade, onde começa a rotura; o epicentro é o ponto da superfície que fica na sua vertical.',
            errosTipicos: [
              { codigo: 'trocou_epicentro_com_hipocentro', opcao: 0, explicacao: 'Disseste que o epicentro fica em profundidade, onde a rotura começa. Esse é o hipocentro (foco); o epicentro fica à superfície, na vertical dele.' },
              { codigo: 'epicentro_como_local_de_maior_magnitude', opcao: 1, explicacao: 'Disseste que o epicentro é o local onde a magnitude é maior. Mas cada sismo tem uma só magnitude, a mesma em todo o lado; o que costuma ser maior perto do epicentro é a intensidade.' },
            ],
          },
          {
            id: 'sismologia-q02',
            tipo: 'escolha',
            enunciado: 'Que ondas sísmicas chegam primeiro a um sismógrafo?',
            opcoes: [
              'As ondas S.',
              'As ondas L.',
              'As ondas P.',
              'As ondas R.',
            ],
            correta: 2,
            explicacao: 'As ondas P são as mais rápidas (≈ ' + dec(VC.P) + ' km/s na crosta, contra ≈ ' + dec(VC.S) + ' km/s das S): são as primeiras a chegar. As ondas de superfície (L e R) são as mais lentas.',
            errosTipicos: [
              { codigo: 'trocou_ondas_p_com_s', opcao: 0, explicacao: 'Disseste as ondas S. As S são mais lentas do que as P e chegam em segundo lugar; as primeiras são as P.' },
              { codigo: 'ondas_l_como_mais_rapidas', opcao: 1, explicacao: 'Disseste as ondas L. As ondas L são de superfície, mais lentas do que as P e as S: chegam depois, embora com maior amplitude.' },
              { codigo: 'ondas_r_como_mais_rapidas', opcao: 3, explicacao: 'Disseste as ondas R. As ondas R são de superfície e são as mais lentas de todas: chegam no fim, embora com maior amplitude.' },
            ],
          },
          {
            id: 'sismologia-q03',
            tipo: 'numerica',
            enunciado: 'Numa estação, as ondas P chegaram às 22 h 41 min 50 s e as ondas S às 22 h 43 min 32 s. Na dromocrónica, o intervalo S–P é de ' + spDe(750) + ' min a 750 km, ' + spDe(1000) + ' min a 1000 km e ' + spDe(1250) + ' min a 1250 km. A que distância, em km, está o epicentro?',
            resposta: 1000,
            unidade: 'km',
            tolerancia: 50,
            resolucao: [
              'Intervalo S–P: 22 h 43 min 32 s − 22 h 41 min 50 s = 1 min 42 s.',
              'Em minutos: 42 s = 42/60 min = 0,70 min, por isso S–P = 1,70 min.',
              'Na dromocrónica, ' + spDe(1000) + ' min corresponde a 1000 km.',
            ],
            verificar: () => Math.round(G.distanciaDeSP(1.7)),
            errosTipicos: [
              { codigo: 'leu_minutos_e_segundos_como_decimal', valor: Math.round(G.distanciaDeSP(1.42)), explicacao: 'Escreveste 1 min 42 s como 1,42 min e obtiveste ≈ ' + Math.round(G.distanciaDeSP(1.42)) + ' km. Mas 42 s = 42/60 min = 0,70 min: o S–P é 1,70 min e a distância é 1000 km.' },
            ],
          },
          {
            id: 'sismologia-q04',
            tipo: 'numerica',
            enunciado: 'Num sismograma de um sismo local, o intervalo S–P é de 40 s e a amplitude máxima das ondas é de 20 mm. Lê a magnitude no nomograma.',
            figuraEnunciado: { id: 'bg-nomograma', opcoes: { A_mm: 20, dt_s: 40, modo: 'so-ver' } },
            resposta: lerM(20, 40),
            tolerancia: 0.2,
            resolucao: [
              'Marca 40 s na escala do S–P (à esquerda) e 20 mm na escala da amplitude (à direita).',
              'Une os dois pontos com uma régua: a reta corta a escala do meio em M ≈ ' + dec(lerM(20, 40)) + '.',
            ],
            verificar: () => G.magnitudeNomograma(20, 40),
            errosTipicos: [
              { codigo: 'trocou_as_escalas_do_nomograma', valor: lerM(40, 20), explicacao: 'Marcaste 40 na escala da amplitude e 20 na do S–P, trocando as escalas, e leste M ≈ ' + dec(lerM(40, 20)) + '. O S–P (40 s) vai à esquerda e a amplitude (20 mm) à direita: M ≈ ' + dec(lerM(20, 40)) + '.' },
            ],
          },
          {
            id: 'sismologia-q05',
            tipo: 'escolha',
            enunciado: 'Um sismo teve magnitude 6,0. Em Lisboa a intensidade foi V e em Faro foi VII. O que podes concluir?',
            opcoes: [
              'Em Faro, a magnitude do sismo foi maior do que em Lisboa.',
              'Em Faro, os efeitos do sismo foram maiores do que em Lisboa.',
              'Em Faro, a energia libertada no foco foi maior do que em Lisboa.',
            ],
            correta: 1,
            explicacao: 'A magnitude mede a energia libertada no foco: é uma só para o sismo. A intensidade mede os efeitos em cada local: foi maior em Faro, talvez por estar mais perto do epicentro ou por ter um substrato ou construções mais vulneráveis.',
            errosTipicos: [
              { codigo: 'magnitude_varia_com_o_local', opcao: 0, explicacao: 'Disseste que em Faro a magnitude do sismo foi maior do que em Lisboa. Mas a magnitude é uma só para cada sismo (6,0), a mesma em todo o lado; o que muda de local para local é a intensidade.' },
              { codigo: 'confundiu_intensidade_com_magnitude', opcao: 2, explicacao: 'Disseste que em Faro a energia libertada no foco foi maior do que em Lisboa. A energia libertada no foco é uma só (magnitude 6,0); a intensidade VII diz só que os efeitos em Faro foram maiores.' },
            ],
          },
          {
            id: 'sismologia-q06',
            tipo: 'vf',
            enunciado: 'Num mesmo sismo, dois edifícios iguais, à mesma distância do epicentro, um sobre rocha dura e o outro sobre um aterro, sofrem os mesmos danos.',
            correta: false,
            explicacao: 'O substrato conta: um edifício sobre sedimentos soltos, aterros ou solos encharcados oscila mais (as ondas são amplificadas e pode haver liquefação) do que um igual assente em rocha dura.',
            errosTipicos: [
              { codigo: 'ignorou_o_efeito_do_substrato', explicacao: 'O terreno muda os efeitos: os sedimentos soltos e os aterros amplificam as ondas e podem sofrer liquefação; a rocha dura vibra menos.' },
            ],
          },
        ],
      },
      // ------------------------------------------------------------------ 2.3
      {
        id: 'estrutura-interna',
        titulo: 'Estrutura interna da Terra',
        ae: [
          'Interpretar dados de propagação de ondas sísmicas inferindo a localização de descontinuidades (Mohorovicic, Gutenberg e Lehmann).',
          'Relacionar a existência de zonas de sombra com as características das ondas sísmicas e a estrutura interna da Terra.',
          'Distinguir métodos diretos e indiretos (geomagnetismo, geotermia, gravimetria, sismologia) utilizados para o estudo da estrutura interna da Terra.',
          'Interpretar modelos da estrutura interna da Terra com base em critérios composicionais (crosta continental e oceânica, manto e núcleo) e critérios físicos (litosfera, astenosfera, mesosfera, núcleo interno e externo).',
        ],
        minutos: 24,
        essencial: [
          {
            tipo: 'texto',
            texto: '**Métodos de estudo do interior da Terra.** O raio da Terra é de cerca de ' + milhares(C.raioKm) + ' km, mas nenhuma sondagem atravessou sequer a crosta continental. Por isso, o interior estuda-se por dois tipos de métodos.',
          },
          {
            tipo: 'quadro',
            cabecalho: ['Métodos', 'O que fazem', 'Exemplos'],
            linhas: [
              ['**Diretos**', 'observam e analisam materiais do interior que se podem tocar; só chegam às partes mais superficiais', 'rochas dos afloramentos e das minas; amostras das sondagens; materiais trazidos pelos vulcões (lavas e **xenólitos**, fragmentos de rocha do manto arrancados pelo magma); rochas profundas expostas pela erosão e pela tectónica'],
              ['**Indiretos**', 'medem propriedades físicas a partir da superfície e deduzem como é o interior', '**sismologia** (velocidade e trajetória das ondas sísmicas); **gravimetria** (pequenas variações do campo gravítico, que revelam diferenças de densidade); **geomagnetismo** (o campo magnético, gerado no núcleo externo); **geotermia** (o aumento da temperatura com a profundidade e o calor que sai do interior); também o estudo dos meteoritos'],
            ],
          },
          {
            tipo: 'texto',
            texto: 'A **sismologia** é o método indireto que mais revelou: as ondas sísmicas atravessam toda a Terra e a sua velocidade muda com as propriedades das rochas. Mudanças bruscas de velocidade mostram as **descontinuidades**, que separam as camadas.',
          },
          {
            tipo: 'quadro',
            cabecalho: ['Onde', 'Ondas P (km/s)', 'Ondas S (km/s)'],
            linhas: [
              ['crosta', '≈ ' + dec(V.crosta.P), '≈ ' + dec(V.crosta.S)],
              ['manto, logo abaixo da Moho', '≈ ' + dec(V.mantoSuperior.P), '≈ ' + dec(V.mantoSuperior.S)],
              ['base do manto', '≈ ' + dec(V.baseManto.P), '≈ ' + dec(V.baseManto.S)],
              ['núcleo externo (topo)', '≈ ' + dec(V.nucleoExterno.P), String(V.nucleoExterno.S) + ' (não se propagam)'],
              ['núcleo interno', '≈ ' + dec(V.nucleoInterno.P), '≈ ' + dec(V.nucleoInterno.S)],
            ],
          },
          {
            tipo: 'quadro',
            cabecalho: ['Descontinuidade', 'Profundidade', 'O que acontece às ondas', 'O que separa'],
            linhas: [
              ['**Mohorovičić** (Moho)', gama(DS.moho.oceano) + ' km sob os oceanos; ' + gama(DS.moho.continente) + ' km sob os continentes', 'a velocidade das P e das S aumenta bruscamente', 'a crosta do manto'],
              ['**Gutenberg**', '≈ ' + DS.gutenberg + ' km', 'as S deixam de se propagar e a velocidade das P diminui bruscamente', 'o manto (sólido) do núcleo externo (líquido)'],
              ['**Lehmann**', '≈ ' + DS.lehmann + ' km', 'a velocidade das P aumenta', 'o núcleo externo (líquido) do núcleo interno (sólido)'],
            ],
          },
          {
            tipo: 'exemplo',
            enunciado: 'Num estudo sísmico, as ondas P propagam-se a ≈ ' + dec(V.crosta.P) + ' km/s até 35 km de profundidade e a ≈ ' + dec(V.mantoSuperior.P) + ' km/s logo abaixo. Que descontinuidade se encontrou, e que tipo de crosta há nesse local?',
            resolucao: [
              'A velocidade das P aumenta bruscamente: passa-se da crosta para o manto. É a descontinuidade de **Mohorovičić**.',
              'A Moho fica a ' + gama(DS.moho.oceano) + ' km sob os oceanos e a ' + gama(DS.moho.continente) + ' km sob os continentes: a 35 km, a crosta é **continental**.',
            ],
          },
          {
            tipo: 'definicao',
            texto: 'Uma **zona de sombra** é uma faixa da superfície da Terra onde não chegam ondas P ou S diretas de um sismo. Mede-se em **distância epicentral**: o ângulo, com o vértice no centro da Terra, entre o epicentro e a estação (0° no epicentro, 180° no ponto oposto do globo).',
          },
          {
            tipo: 'texto',
            texto: 'As ondas **S** não chegam a nenhuma estação para lá de cerca de ' + SOMBRA.S + '° de distância epicentral: param na descontinuidade de Gutenberg, porque não atravessam o núcleo externo, que é **líquido**. As ondas **P** atravessam o núcleo, mas ao entrarem nele a sua velocidade diminui e refratam-se, desviando-se para o centro: não chegam ondas P diretas entre cerca de **' + SOMBRA.P[0] + '° e ' + SOMBRA.P[1] + '°**, e voltam a aparecer para lá de ' + SOMBRA.P[1] + '°. Foi a estudar as ondas P fracas que, ainda assim, chegavam à zona de sombra que Inge Lehmann descobriu, em 1936, o núcleo interno sólido.',
          },
          {
            tipo: 'quadro',
            cabecalho: ['Distância epicentral', 'Ondas P diretas', 'Ondas S diretas'],
            linhas: [
              ['menos de ' + SOMBRA.P[0] + '°', 'chegam', 'chegam'],
              ['de ' + SOMBRA.P[0] + '° a ' + SOMBRA.P[1] + '°', 'não chegam (zona de sombra)', 'não chegam'],
              ['mais de ' + SOMBRA.P[1] + '°', 'chegam, depois de atravessarem o núcleo', 'não chegam'],
            ],
          },
          {
            tipo: 'esquema',
            id: 'bg-sombra',
            opcoes: { angulo: 120 },
            legenda: 'Escolhe a distância epicentral de uma estação (de 0° a 180°) e vê o raio sísmico que lá chega: entre ' + SOMBRA.P[0] + '° e ' + SOMBRA.P[1] + '° não chegam ondas P nem S diretas, e para lá de ' + SOMBRA.S + '° nunca chegam ondas S.',
          },
          {
            tipo: 'texto',
            texto: '**Modelos da estrutura interna.** Os dados sísmicos, com os dos outros métodos, permitem dividir o interior da Terra de duas maneiras, que não se misturam. O **modelo composicional** usa a composição química das rochas e tem como limites as descontinuidades: **crosta** (continental e oceânica), **manto** e **núcleo**. O **modelo físico** usa o comportamento dos materiais (rígido, plástico, líquido): **litosfera**, **astenosfera**, **mesosfera**, **núcleo externo** e **núcleo interno**.',
          },
          {
            tipo: 'quadro',
            cabecalho: ['Modelo composicional', 'Composição e limites'],
            linhas: [
              ['**Crosta continental**', 'rochas de composição granítica, menos densas; espessa: a Moho fica a ' + gama(DS.moho.continente) + ' km'],
              ['**Crosta oceânica**', 'rochas basálticas, mais densas; fina: a Moho fica a ' + gama(DS.moho.oceano) + ' km'],
              ['**Manto**', 'rochas sólidas ricas em ferro e magnésio (peridotito), da Moho até Gutenberg (≈ ' + DS.gutenberg + ' km); manto superior até ≈ ' + C.mantoSuperiorKm + ' km'],
              ['**Núcleo**', 'liga de ferro e níquel, de Gutenberg até ao centro (' + milhares(C.raioKm) + ' km); externo e interno separados por Lehmann'],
            ],
          },
          {
            tipo: 'esquema',
            id: 'fig-interior-terra',
            legenda: 'O modelo composicional: toca na figura para separar as camadas (crosta continental e oceânica, manto superior e inferior, núcleo externo e interno) e as três descontinuidades, e ler a profundidade e a composição de cada uma.',
          },
          {
            tipo: 'quadro',
            cabecalho: ['Modelo físico', 'Comportamento e limites'],
            linhas: [
              ['**Litosfera**', 'rígida: a crosta e a parte de cima do manto, com cerca de ' + LITOSFERA + ' km de espessura média; dividida em placas litosféricas'],
              ['**Astenosfera**', 'sólida, mas quente e pouco rígida (plástica), de cerca de ' + C.astenosferaKm.topo + ' km até ' + BASE_ASTENOSFERA + ' km; as rochas estão perto do ponto de fusão'],
              ['**Mesosfera**', 'sólida e mais rígida do que a astenosfera, por causa da pressão; vai até Gutenberg (≈ ' + DS.gutenberg + ' km)'],
              ['**Núcleo externo**', 'líquido: as ondas S não o atravessam; os seus movimentos geram o campo magnético'],
              ['**Núcleo interno**', 'sólido, apesar da temperatura muito elevada, por causa da enorme pressão'],
            ],
          },
          {
            tipo: 'esquema',
            id: 'fig-interior-terra-fisico',
            legenda: 'O modelo físico: toca na figura para separar as camadas (litosfera, astenosfera, mesosfera, núcleo externo e núcleo interno) e ler o comportamento e a profundidade de cada uma.',
          },
          {
            tipo: 'texto',
            texto: '**A astenosfera e a dinâmica da litosfera.** Como a astenosfera é plástica, as placas litosféricas podem deslocar-se sobre ela, e a litosfera fica em equilíbrio isostático: como viste no tema anterior, flutua na astenosfera como blocos de madeira na água. Por isso a crosta continental, espessa e menos densa, fica mais alta do que a oceânica (continentes acima do nível do mar, fundos oceânicos abaixo), e as montanhas têm raízes profundas. Quando um glaciar derrete ou a erosão desgasta uma montanha, a litosfera sobe lentamente; quando se acumula peso (gelo, sedimentos), afunda. Debaixo das dorsais e dos pontos quentes, a descompressão faz fundir uma pequena parte das rochas do manto, e é daí que vem o magma.',
          },
          {
            tipo: 'erro-frequente',
            texto: 'Não mistures os dois modelos: crosta, manto e núcleo são do **modelo composicional**; litosfera, astenosfera e mesosfera são do **modelo físico**. A **litosfera não é a crosta**: inclui também a parte de cima do manto. A **astenosfera não é líquida**: é sólida, mas plástica; a única camada líquida é o **núcleo externo**. A Moho separa a crosta do manto, não a litosfera da astenosfera. E a zona de sombra das ondas S existe porque o núcleo externo é líquido; a das ondas P, porque elas se refratam ao entrar no núcleo.',
          },
        ],
        resumo: [
          'Métodos diretos (afloramentos, minas, sondagens, materiais vulcânicos e xenólitos) e indiretos (sismologia, gravimetria, geomagnetismo, geotermia, meteoritos).',
          'Descontinuidades: Mohorovičić (crosta–manto, ' + gama(DS.moho.oceano) + ' km sob os oceanos e ' + gama(DS.moho.continente) + ' km sob os continentes; as ondas aceleram), Gutenberg (manto–núcleo, ≈ ' + DS.gutenberg + ' km; as S param e as P abrandam) e Lehmann (núcleo externo–interno, ≈ ' + DS.lehmann + ' km; as P aceleram).',
          'Zonas de sombra: sem ondas P diretas entre ' + SOMBRA.P[0] + '° e ' + SOMBRA.P[1] + '° de distância epicentral e sem ondas S para lá de ' + SOMBRA.S + '°, porque o núcleo externo é líquido.',
          'Modelo composicional: crosta continental e oceânica, manto e núcleo; modelo físico: litosfera (rígida), astenosfera (plástica), mesosfera, núcleo externo (líquido) e interno (sólido).',
          'A astenosfera plástica permite o movimento das placas e o equilíbrio isostático da litosfera.',
        ],
        quiz: [
          {
            id: 'estrutura-interna-q01',
            tipo: 'escolha',
            enunciado: 'Qual destes é um método direto de estudo do interior da Terra?',
            opcoes: [
              'Medir pequenas variações do campo gravítico.',
              'Analisar xenólitos do manto trazidos por um vulcão.',
              'Registar a velocidade das ondas sísmicas.',
            ],
            correta: 1,
            explicacao: 'Os métodos diretos analisam materiais do interior que se podem tocar, como os xenólitos, fragmentos do manto trazidos pelo magma. A gravimetria e a sismologia medem propriedades físicas a partir da superfície: são métodos indiretos.',
            errosTipicos: [
              { codigo: 'gravimetria_como_metodo_direto', opcao: 0, explicacao: 'Medir pequenas variações do campo gravítico é gravimetria: deduz-se a densidade do interior sem lhe tocar. É um método indireto.' },
              { codigo: 'sismologia_como_metodo_direto', opcao: 2, explicacao: 'Registar a velocidade das ondas sísmicas é sismologia: deduz-se como é o interior a partir da superfície. É um método indireto, embora seja o que mais revelou.' },
            ],
          },
          {
            id: 'estrutura-interna-q02',
            tipo: 'escolha',
            enunciado: 'A cerca de ' + DS.gutenberg + ' km de profundidade, as ondas S deixam de se propagar e a velocidade das ondas P diminui bruscamente. Que descontinuidade é, e o que indica?',
            opcoes: [
              'Lehmann: por baixo dela, o núcleo interno é líquido.',
              'Mohorovičić: por baixo dela, o manto superior é líquido.',
              'Gutenberg: por baixo dela, o núcleo externo é líquido.',
            ],
            correta: 2,
            explicacao: 'É a descontinuidade de Gutenberg, entre o manto e o núcleo. As ondas S não atravessam líquidos: param porque o núcleo externo é líquido.',
            errosTipicos: [
              { codigo: 'trocou_gutenberg_com_lehmann', opcao: 0, explicacao: 'Disseste Lehmann, com o núcleo interno líquido. A Lehmann fica a ≈ ' + DS.lehmann + ' km e o núcleo interno é sólido; a ≈ ' + DS.gutenberg + ' km está a Gutenberg, por baixo da qual o núcleo externo é líquido.' },
              { codigo: 'trocou_gutenberg_com_mohorovicic', opcao: 1, explicacao: 'Disseste Mohorovičić, com o manto superior líquido. A Moho fica a poucas dezenas de km e o manto é sólido: as ondas S atravessam-no. A ≈ ' + DS.gutenberg + ' km está a Gutenberg.' },
            ],
          },
          {
            id: 'estrutura-interna-q03',
            tipo: 'escolha',
            enunciado: 'Uma estação sismográfica fica a 120° de distância epicentral de um sismo. Que ondas diretas regista?',
            opcoes: [
              'Ondas P diretas, mas não ondas S.',
              'Nem ondas P diretas nem ondas S diretas.',
              'Ondas P diretas e ondas S diretas.',
              'Ondas S diretas, mas não ondas P.',
            ],
            correta: 1,
            explicacao: 'Entre ' + SOMBRA.P[0] + '° e ' + SOMBRA.P[1] + '° fica a zona de sombra das ondas P, e para lá de ' + SOMBRA.S + '° não chegam ondas S: a 120° não chega nenhuma das duas diretamente.',
            errosTipicos: [
              { codigo: 'sombra_das_p_como_so_das_s', opcao: 0, explicacao: 'Disseste ondas P diretas, mas não ondas S. As S não chegam, mas 120° está também na zona de sombra das P (' + SOMBRA.P[0] + '°–' + SOMBRA.P[1] + '°): as P só voltam a chegar para lá de ' + SOMBRA.P[1] + '°.' },
              { codigo: 'ignorou_a_zona_de_sombra', opcao: 2, explicacao: 'Disseste ondas P diretas e ondas S diretas. Isso só acontece abaixo de ' + SOMBRA.P[0] + '°; a 120° a estação está na zona de sombra das P e das S.' },
              { codigo: 'ondas_s_alem_da_sombra_das_s', opcao: 3, explicacao: 'Disseste ondas S diretas, mas não ondas P. As ondas S nunca chegam para lá de ' + SOMBRA.S + '°, porque não atravessam o núcleo externo, que é líquido; e a 120° também não chegam ondas P diretas.' },
            ],
          },
          {
            id: 'estrutura-interna-q04',
            tipo: 'vf',
            enunciado: 'A astenosfera é sólida, mas plástica, e as placas litosféricas deslocam-se sobre ela.',
            correta: true,
            explicacao: 'É verdade: a astenosfera é sólida, mas quente e plástica: deforma-se muito lentamente e deixa as placas deslizar. Só uma pequena parte das rochas está fundida; a única camada líquida é o núcleo externo.',
            errosTipicos: [
              { codigo: 'astenosfera_julgada_liquida', explicacao: 'Respondeste falso, mas é verdade: a astenosfera não é rocha fundida nem líquida. É sólida, mas plástica (as ondas S atravessam-na, o que não fariam num líquido), e as placas deslocam-se sobre ela.' },
            ],
          },
          {
            id: 'estrutura-interna-q05',
            tipo: 'escolha',
            enunciado: 'Por baixo da litosfera há uma camada sólida, mas plástica, que deixa as placas deslizar. Que camada é, e de que modelo?',
            opcoes: [
              'O manto superior, do modelo físico.',
              'A astenosfera, do modelo físico.',
              'A astenosfera, do modelo composicional.',
              'O manto superior, do modelo composicional.',
            ],
            correta: 1,
            explicacao: 'A astenosfera define-se pelo comportamento (plástico), por isso pertence ao modelo físico. O manto superior é uma camada do modelo composicional.',
            errosTipicos: [
              { codigo: 'manto_no_modelo_fisico', opcao: 0, explicacao: 'Disseste o manto superior, do modelo físico. O manto define-se pela composição: é do modelo composicional. A camada plástica do modelo físico é a astenosfera.' },
              { codigo: 'astenosfera_no_modelo_composicional', opcao: 2, explicacao: 'Disseste a astenosfera, do modelo composicional. A camada é a astenosfera, mas define-se pelo comportamento (plástico), não pela composição: é do modelo físico.' },
              { codigo: 'manto_superior_como_camada_plastica', opcao: 3, explicacao: 'Disseste o manto superior, do modelo composicional. A astenosfera fica dentro do manto superior, mas o manto superior vai até ≈ ' + C.mantoSuperiorKm + ' km e define-se pela composição; a camada definida pelo comportamento plástico é a astenosfera, do modelo físico.' },
            ],
          },
          {
            id: 'estrutura-interna-q06',
            tipo: 'escolha',
            enunciado: 'Num local, a descontinuidade de Mohorovičić está a 8 km de profundidade. Que crosta há nesse local?',
            opcoes: [
              'Crosta continental, granítica e fina.',
              'Crosta oceânica, basáltica e fina.',
              'Crosta continental, granítica e espessa.',
            ],
            correta: 1,
            explicacao: 'A Moho fica a ' + gama(DS.moho.oceano) + ' km sob os oceanos e a ' + gama(DS.moho.continente) + ' km sob os continentes: a 8 km, a crosta é oceânica, basáltica e fina.',
            errosTipicos: [
              { codigo: 'crosta_fina_como_continental', opcao: 0, explicacao: 'Disseste crosta continental, granítica e fina. A crosta continental é espessa (' + gama(DS.moho.continente) + ' km); uma crosta de 8 km é oceânica e basáltica.' },
              { codigo: 'trocou_crosta_oceanica_com_continental', opcao: 2, explicacao: 'Disseste crosta continental, granítica e espessa. Sob os continentes a Moho fica a ' + gama(DS.moho.continente) + ' km; a 8 km a crosta é oceânica.' },
            ],
          },
        ],
      },
    ],
  });
})();
