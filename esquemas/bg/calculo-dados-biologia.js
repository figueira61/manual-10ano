globalThis.Manual = globalThis.Manual || {};

// Dados de Biologia de referência (domínios 3 e 4 do 10.º ano). Fonte de cada bloco em `fontes`.
// Nenhum outro ficheiro escreve valores de Biologia à mão: usam sempre Manual.dadosBiologia.
Manual.dadosBiologia = (function () {
  // Em µm.
  const dimensoes = {
    bacteria: [1, 10],
    celulaAnimal: [10, 30],
    celulaVegetal: [10, 100],
    nucleo: [5, 10],
    mitocondria: [0.5, 1], // largura
    cloroplasto: [2, 10],
  };
  // Em nm.
  const dimensoesNm = { ribossoma: 25, membrana: [7, 10] /* espessura */ };

  // Campo de visão (diâmetro, mm) = número de campo da ocular ÷ ampliação da objetiva. Modelo: ocular 10× com número de
  // campo 18 (valor corrente em microscópios de ensino), ampliação total = ocular × objetiva.
  const microscopio = {
    ocular: 10,
    objetivas: [4, 10, 40, 100],
    campoMm: { 4: 4.5, 10: 1.8, 40: 0.45, 100: 0.18 },
  };

  // Ótimos aproximados (modelo): as curvas de atividade são construídas em Manual.biologia.
  const enzimas = {
    amilase: { nome: 'amilase salivar', pHOtimo: 6.8, tOtima: 37 },
    pepsina: { nome: 'pepsina', pHOtimo: 2, tOtima: 37 },
    tripsina: { nome: 'tripsina', pHOtimo: 8, tOtima: 37 },
  };

  // Espetros de absorção (valores relativos de 0 a 1), tabelados de 10 em 10 nm entre 400 e 700 nm. MODELO: soma de
  // curvas de Gauss centradas nos picos conhecidos (clorofila a 430 e 662 nm; clorofila b 453 e 642 nm; carotenoides
  // 400–500 nm), arredondada a 2 casas e normalizada ao máximo. O espetro de ação é a soma ponderada dos três pigmentos com um piso uniforme e uma banda laranja-vermelha.
  const espetros = (function () {
    const nm = [];
    for (let x = 400; x <= 700; x += 10) nm.push(x);
    const g = (x, c, l) => Math.exp(-(((x - c) / l) ** 2));
    const norm = (v) => {
      const m = Math.max(...v);
      return v.map((y) => Math.round((y / m) * 100) / 100);
    };
    const bruto = {
      clorofilaA: nm.map((x) => 0.8 * g(x, 432, 32) + 0.15 * g(x, 410, 14) + 0.8 * g(x, 662, 18) + 0.04),
      clorofilaB: nm.map((x) => 1.0 * g(x, 453, 26) + 0.2 * g(x, 410, 18) + 0.5 * g(x, 642, 16) + 0.04),
      carotenoides: nm.map((x) => 0.5 * g(x, 415, 30) + 0.8 * g(x, 450, 34) + 0.6 * g(x, 480, 24)),
    };
    // piso uniforme (a ação não é nula onde a absorção dos pigmentos é baixa) e banda laranja-vermelha (≈ 600–680 nm) que cai depois de ≈ 685 nm (modelo); o mínimo fica no verde
    const acaoBruta = nm.map((_, i) => 0.45 * bruto.clorofilaA[i] + 0.25 * bruto.clorofilaB[i] + 0.15 * bruto.carotenoides[i] + 0.12 + 0.3 * g(nm[i], 645, 40));
    return {
      nm,
      clorofilaA: norm(bruto.clorofilaA),
      clorofilaB: norm(bruto.clorofilaB),
      carotenoides: norm(bruto.carotenoides),
      acao: norm(acaoBruta),
    };
  })();

  // Por glicose formada (6 CO₂ + 12 H₂O → C₆H₁₂O₆ + 6 O₂ + 6 H₂O); 18 ATP e 12 NADPH consumidos no ciclo de Calvin.
  const fotossintese = {
    porGlicose: { co2: 6, h2o: 12, o2: 6, h2oProduzida: 6, atp: 18, nadph: 12 },
  };

  // Concentração de sacarose (mol/dm³) isotónica em batata ou cenoura: intervalo típico. Modelo linear (ver variacaoMassa).
  // `k` (% por mol/dm³), `cMax` (mol/dm³) e `exemplos` (concentrações de sacarose usadas como meio hipotónico e hipertónico) são do modelo
  // usado pelo esquema bg-osmose; a concentração interior da célula é o ponto médio do intervalo isotónico (Manual.biologia.modeloOsmose).
  const osmose = { isotonica: [0.2, 0.35], k: 60, cMax: 0.6, exemplos: { hipotonico: 0.05, hipertonico: 0.5 } };

  // Modelo qualitativo de Blackman para o esquema bg-taxa-fotossintese: taxa = mínimo de três limites (luz, CO₂, temperatura).
  // luz em unidades arbitrárias (0 a luzMax); taxa em unidades arbitrárias; teor de CO₂ em %; temperatura em °C.
  // limite da luz = alfa × luz; limite do CO₂ = kCo2 × teor; limite da temperatura = kTemp × (1 − ((T − tOtima) / larguraT)²), não negativo.
  // `co2` (baixo, alto, saturante) e `temperaturas` (baixa, otima) são os valores comparados nas curvas.
  const fatoresFotossintese = {
    luzMax: 100, alfa: 1.2, kCo2: 1000, kTemp: 100, tOtima: 30, larguraT: 25,
    co2: { baixo: 0.04, alto: 0.08, saturante: 0.15 },
    temperaturas: { baixa: 15, otima: 30 },
  };

  // Bandas de cor do espetro visível (limites aproximados, em nm), em três grupos como no 10.º ano: a banda «verde» inclui o
  // amarelo (500–600 nm) e a «vermelho» inclui o laranja (600–700 nm).
  const bandasCor = [
    { nome: 'azul-violeta', de: 400, ate: 500 },
    { nome: 'verde', de: 500, ate: 600 },
    { nome: 'vermelho', de: 600, ate: 700 },
  ];

  // Regra dos 10 %: aproximação.
  const eficienciaTrofica = 0.1;

  // Categorias por descrição qualitativa (sem os critérios numéricos da UICN, que não são do 10.º ano).
  const categorias = [
    { sigla: 'EX', nome: 'extinta', descricao: 'já não existe nenhum indivíduo vivo da espécie' },
    { sigla: 'EW', nome: 'extinta na natureza', descricao: 'só sobrevive em cativeiro ou fora da sua área natural' },
    { sigla: 'CR', nome: 'criticamente em perigo', descricao: 'risco extremamente elevado de extinção na natureza' },
    { sigla: 'EN', nome: 'em perigo', descricao: 'risco muito elevado de extinção na natureza' },
    { sigla: 'VU', nome: 'vulnerável', descricao: 'risco elevado de extinção na natureza' },
    { sigla: 'NT', nome: 'quase ameaçada', descricao: 'perto de ser ameaçada, ou poderá vir a sê-lo em breve' },
    { sigla: 'LC', nome: 'pouco preocupante', descricao: 'risco baixo de extinção; espécie abundante e com ampla distribuição' },
  ];
  const UICN = 'UICN, Lista Vermelha de Espécies Ameaçadas (iucnredlist.org)';
  const LVM = 'Livro Vermelho dos Mamíferos de Portugal Continental (ICNF/FCUL, 2023)';
  const PT = 'em Portugal continental';
  // `verificado`: estatuto confirmado em fontes secundárias em 2026-12-03 (ver fontes.listaVermelha); só estes entram nas páginas e nos exercícios.
  // `anoVerificado`: o ano da avaliação também foi confirmado (se false, não se mostra o ano).
  const especies = [
    // escala 'portugal': estatuto em Portugal (Livro Vermelho); `ambito` diz a que território se aplica
    { nome: 'lobo-ibérico', escala: 'portugal', ambito: PT, categoria: 'EN', fonte: LVM, verificado: true },
    { nome: 'raposa', escala: 'portugal', ambito: PT, categoria: 'LC', fonte: LVM, verificado: false },
    { nome: 'foca-monge-do-mediterrâneo', escala: 'portugal', ambito: 'em Portugal (só a população da Madeira)', categoria: 'CR', fonte: 'Livro Vermelho dos Vertebrados de Portugal (ICN, 2005)', verificado: true },
    // escala 'global': estatuto mundial (UICN); `ano` é o ano da avaliação
    { nome: 'dodó', escala: 'global', ambito: 'globalmente', categoria: 'EX', ano: 2024, fonte: UICN, verificado: true, anoVerificado: true },
    { nome: 'tilacino (tigre-da-tasmânia)', escala: 'global', ambito: 'globalmente', categoria: 'EX', ano: 2016, fonte: UICN, verificado: false, anoVerificado: false },
    { nome: 'martim-pescador-de-Guam', escala: 'global', ambito: 'globalmente', categoria: 'EW', ano: 2016, fonte: UICN, verificado: true, anoVerificado: false },
    { nome: 'rinoceronte-negro', escala: 'global', ambito: 'globalmente', categoria: 'CR', ano: 2020, fonte: UICN, verificado: false, anoVerificado: false },
    { nome: 'condor-da-Califórnia', escala: 'global', ambito: 'globalmente', categoria: 'CR', ano: 2020, fonte: UICN, verificado: true, anoVerificado: true },
    { nome: 'tigre', escala: 'global', ambito: 'globalmente', categoria: 'EN', ano: 2022, fonte: UICN, verificado: false, anoVerificado: false },
    { nome: 'baleia-azul', escala: 'global', ambito: 'globalmente', categoria: 'EN', ano: 2018, fonte: UICN, verificado: true, anoVerificado: false },
    { nome: 'panda-gigante', escala: 'global', ambito: 'globalmente', categoria: 'VU', ano: 2016, fonte: UICN, verificado: true, anoVerificado: true },
    { nome: 'jaguar', escala: 'global', ambito: 'globalmente', categoria: 'NT', ano: 2017, fonte: UICN, verificado: true, anoVerificado: true },
    { nome: 'lobo-cinzento', escala: 'global', ambito: 'globalmente', categoria: 'LC', ano: 2018, fonte: UICN, verificado: false, anoVerificado: false },
  ];
  const listaVermelha = { categorias, especies };

  // Pequeno catálogo de seres reais para gerarTeia. `come` lista as presas (ids do mesmo ecossistema).
  // Os regimes alimentares são os descritos em guias de fauna e flora de Portugal; é um modelo simplificado.
  const teia = {
    terrestre: [
      { id: 'erva', nome: 'erva (gramíneas)', tipo: 'produtor', come: [] },
      { id: 'sobreiro', nome: 'sobreiro', tipo: 'produtor', come: [] },
      { id: 'trevo', nome: 'trevo', tipo: 'produtor', come: [] },
      { id: 'silva', nome: 'silva', tipo: 'produtor', come: [] },
      { id: 'gafanhoto', nome: 'gafanhoto', tipo: 'consumidor', come: ['erva', 'trevo'] },
      { id: 'coelho', nome: 'coelho-bravo', tipo: 'consumidor', come: ['erva', 'trevo'] },
      { id: 'rato', nome: 'rato-do-campo', tipo: 'consumidor', come: ['sobreiro', 'gafanhoto'] },
      { id: 'perdiz', nome: 'perdiz-vermelha', tipo: 'consumidor', come: ['gafanhoto', 'trevo'] },
      { id: 'raposa', nome: 'raposa', tipo: 'consumidor', come: ['coelho', 'rato', 'perdiz'] },
      { id: 'aguia', nome: 'águia-de-asa-redonda', tipo: 'consumidor', come: ['coelho', 'rato', 'perdiz'] },
      { id: 'texugo', nome: 'texugo', tipo: 'consumidor', come: ['trevo', 'coelho'] },
      { id: 'ourico-cacheiro', nome: 'ouriço-cacheiro', tipo: 'consumidor', come: ['silva', 'gafanhoto'] },
      { id: 'fungos', nome: 'fungos do solo', tipo: 'decompositor', come: [] },
    ],
    aquatico: [
      { id: 'fitoplancton', nome: 'fitoplâncton', tipo: 'produtor', come: [] },
      { id: 'macroalgas', nome: 'macroalgas', tipo: 'produtor', come: [] },
      { id: 'zooplancton', nome: 'zooplâncton', tipo: 'consumidor', come: ['fitoplancton'] },
      { id: 'sardinha', nome: 'sardinha', tipo: 'consumidor', come: ['zooplancton', 'fitoplancton'] },
      { id: 'carapau', nome: 'carapau', tipo: 'consumidor', come: ['zooplancton', 'sardinha'] },
      { id: 'ourico', nome: 'ouriço-do-mar', tipo: 'consumidor', come: ['macroalgas'] },
      { id: 'atum', nome: 'atum-rabilho', tipo: 'consumidor', come: ['sardinha', 'carapau'] },
      { id: 'golfinho', nome: 'golfinho-comum', tipo: 'consumidor', come: ['sardinha', 'carapau'] },
      { id: 'gaivota', nome: 'gaivota-de-patas-amarelas', tipo: 'consumidor', come: ['sardinha', 'ourico'] },
      { id: 'tainha', nome: 'tainha', tipo: 'consumidor', come: ['macroalgas', 'zooplancton'] },
      { id: 'bacterias', nome: 'bactérias marinhas', tipo: 'decompositor', come: [] },
    ],
  };

  // ---------- Domínios 5–6 (respiração, circulação, sangue, leveduras, floema) ----------

  // Balanço por glicose (eucariotas): glicólise 2 ATP + 2 NADH; ciclo de Krebs 2 ATP; cadeia transportadora e fosforilação
  // oxidativa 32 ATP; respiração aeróbia 36 ATP no total (2 + 2 + 32); fermentação 2 ATP (só a glicólise).
  const respiracao = {
    porGlicose: { glicolise: { atp: 2, nadh: 2 }, krebs: { atp: 2 }, cadeia: { atp: 32 }, aerobia: 36, fermentacao: 2 },
    // Por glicose: aeróbia C₆H₁₂O₆ + 6 O₂ → 6 CO₂ + 6 H₂O; alcoólica → 2 etanol + 2 CO₂; lática → 2 ácido lático.
    processos: {
      aerobia: { atp: 36, co2: 6, o2: 6, h2o: 6, etanol: 0, acidoLatico: 0 },
      alcoolica: { atp: 2, co2: 2, o2: 0, h2o: 0, etanol: 2, acidoLatico: 0 },
      latica: { atp: 2, co2: 0, o2: 0, h2o: 0, etanol: 0, acidoLatico: 2 },
    },
    locais: { glicolise: 'hialoplasma', acetilCoA: 'matriz', krebs: 'matriz', cadeia: 'cristas' },
  };

  // `sistema`: aberto (inseto: sem capilares, o sangue banha as células) ou fechado. Aurículas e ventrículos só nos que têm coração com câmaras.
  const circulacao = {
    inseto: { sistema: 'aberto' },
    minhoca: { sistema: 'fechado' },
    peixe: { sistema: 'fechado', auriculas: 1, ventriculos: 1, circulacao: 'simples' },
    anfibio: { sistema: 'fechado', auriculas: 2, ventriculos: 1, circulacao: 'dupla incompleta' },
    ave: { sistema: 'fechado', auriculas: 2, ventriculos: 2, circulacao: 'dupla completa' },
    mamifero: { sistema: 'fechado', auriculas: 2, ventriculos: 2, circulacao: 'dupla completa' },
  };

  // Valores de referência aproximados de um adulto saudável. Eritrócitos em milhões por mm³; leucócitos e plaquetas por mm³.
  const sangue = {
    plasmaPct: 55,
    plasmaAguaPct: 90, // percentagem de água no plasma
    eritrocitos: { mulher: [4.0, 5.0], homem: [4.5, 5.5] },
    leucocitos: [4000, 11000],
    plaquetas: [150000, 400000],
  };

  // Modelo da atividade de leveduras (fermentação alcoólica) em função da temperatura; `taxaMax` em mL de CO₂ por minuto.
  const leveduras = { tOtima: [30, 35], tDesnatura: 50, taxaMax: 0.5 };

  // Casos inequívocos do sentido do fluxo de massa no floema (da fonte para o dreno): uma folha adulta (fonte) abastece a raiz
  // e o tubérculo (abaixo) e o gomo apical (acima); o tubérculo, na primavera, mobiliza reservas para o gomo apical. Os outros
  // pares dependem da posição dos órgãos na planta: Manual.biologia.sentidoFloema pede então as alturas explícitas.
  const floema = { casos: { 'folha-adulta': { raiz: 'desce', tuberculo: 'desce', 'gomo-apical': 'sobe' }, tuberculo: { 'gomo-apical': 'sobe' } } };

  const fontes = {
    dimensoes: 'Modelo baseado em Campbell Biology (Urry et al.), cap. 6, e Alberts, Molecular Biology of the Cell, cap. 1: dimensões típicas de células e organelos em µm.',
    dimensoesNm: 'Modelo baseado em Alberts, Molecular Biology of the Cell, cap. 1 e 11 (ribossoma ≈ 25 nm; espessura da membrana 7–10 nm).',
    microscopio: 'Modelo baseado em Molecular Expressions / Nikon MicroscopyU, «Microscope field of view»: diâmetro do campo = número de campo (18 mm, ocular 10× típica) ÷ ampliação da objetiva.',
    enzimas: 'Modelo baseado em Campbell Biology, cap. 8: ótimos aproximados (amilase salivar pH ≈ 6,8; pepsina ≈ 2; tripsina ≈ 8; enzimas humanas ≈ 37 °C); as curvas de atividade são um modelo.',
    espetros: 'Modelo baseado em Campbell Biology, cap. 10: picos de absorção da clorofila a (≈ 430 e 662 nm), da clorofila b (≈ 453 e 642 nm) e dos carotenoides (400–500 nm); curvas tabeladas construídas como modelo (in vivo, bandas largas).',
    fotossintese: 'Campbell Biology, cap. 10: 6 CO₂ + 12 H₂O → C₆H₁₂O₆ + 6 O₂ + 6 H₂O; ciclo de Calvin com 18 ATP e 12 NADPH por glicose.',
    osmose: 'Modelo baseado em atividade laboratorial corrente (batata ou cenoura em soluções de sacarose): variação linear da massa, ponto isotónico típico de 0,2 a 0,35 mol/dm³.',
    fatoresFotossintese: 'Modelo baseado em Campbell Biology, cap. 10 (fatores limitantes da fotossíntese: luz, CO₂ e temperatura): curvas qualitativas de patamar (princípio dos fatores limitantes), em unidades arbitrárias; não são medições.',
    bandasCor: 'Modelo baseado em convenções correntes de cor do espetro visível (limites aproximados, em nm), agrupadas em três bandas (azul-violeta, verde, vermelho) como no 10.º ano.',
    eficienciaTrofica: 'Modelo baseado em Campbell Biology, cap. 55: regra dos 10 % (aproximação).',
    listaVermelha: 'Categorias descritas qualitativamente segundo a UICN (iucnredlist.org). Verificado em 2026-12-03 (fontes secundárias): lobo-ibérico EN (Livro Vermelho dos Mamíferos de Portugal Continental, 2023, só território continental); foca-monge CR (só a população da Madeira, Livro Vermelho dos Vertebrados de Portugal, 2005); jaguar NT (2017); condor-da-Califórnia CR (2020); panda-gigante VU (2016); dodó EX (2024); categoria EW do martim-pescador-de-Guam e EN da baleia-azul. Por conhecimento, a confirmar: raposa LC; categorias e anos do tilacino (EX, 2016), do rinoceronte-negro (CR, 2020), do tigre (EN, 2022) e do lobo-cinzento (LC, 2018); anos da baleia-azul (2018) e do martim-pescador-de-Guam (2016).',
    teia: 'Regimes alimentares simplificados a partir de conhecimento geral; a confirmar em FishBase, no Livro Vermelho dos Mamíferos de Portugal e no Atlas das Aves Nidificantes.',
    respiracao: 'Balanço por glicose e equações a confirmar em Campbell Biology, cap. 9, e num manual português de Biologia e Geologia do 10.º ano (glicólise 2 ATP, ciclo de Krebs 2 ATP, cadeia transportadora 32 ATP; total aeróbio 36 ATP; C₆H₁₂O₆ + 6 O₂ → 6 CO₂ + 6 H₂O; fermentação alcoólica 2 etanol + 2 CO₂; fermentação lática 2 ácido lático; 2 ATP nas duas).',
    circulacao: 'Conhecimento geral, a confirmar em Campbell Biology, cap. 42, e num manual português de Biologia e Geologia do 10.º ano (sistema aberto e fechado; circulação simples, dupla incompleta e dupla completa).',
    sangue: 'Valores de referência aproximados de adultos, a confirmar em Campbell Biology, cap. 42, e em tabelas laboratoriais correntes (plasma ≈ 55 % do volume do sangue e ≈ 90 % de água); variam com o laboratório.',
    leveduras: 'Modelo baseado em atividade laboratorial corrente (fermentação por leveduras em função da temperatura; ótimo ≈ 30–35 °C, desnaturação a partir de ≈ 50 °C); a taxa é um modelo, não uma medição.',
    seiva: 'Modelo baseado em Campbell Biology, cap. 36 (teoria da tensão-coesão-adesão e pressão radicular): níveis qualitativos de 1 a 3 (0 sem fluxo), em unidades arbitrárias, a confirmar num manual português de Biologia e Geologia do 10.º ano; não são medições.',
    floema: 'Modelo baseado em Campbell Biology, cap. 36 (fluxo de massa do floema: da fonte para o dreno, em qualquer sentido); os casos tabelados (folha adulta, tubérculo, raiz, gomo apical) são um catálogo simplificado, a confirmar; nos outros casos o sentido vem das alturas do cenário.',
    estoma: 'Modelo baseado em Campbell Biology, cap. 36 (abertura e fecho dos estomas: entrada de K⁺, osmose e turgescência das células-guarda); a regra com luz, água no solo e CO₂ é uma simplificação do 10.º ano, a confirmar num manual português de Biologia e Geologia.',
  };

  return { dimensoes, dimensoesNm, microscopio, enzimas, espetros, fotossintese, osmose, fatoresFotossintese, bandasCor, eficienciaTrofica, listaVermelha, teia, respiracao, circulacao, sangue, leveduras, floema, fontes };
})();
