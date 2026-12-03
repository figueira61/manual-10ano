globalThis.Manual = globalThis.Manual || {};

// Dados de Biologia de referência (domínios 3 e 4 do 10.º ano). Fonte de cada bloco em `fontes`.
// Nenhum outro ficheiro escreve valores de Biologia à mão: usam sempre Manual.dadosBiologia.
Manual.dadosBiologia = (function () {
  // µm, exceto onde indicado (ribossoma e membrana em nm).
  const dimensoes = {
    bacteria: [1, 10],
    celulaAnimal: [10, 30],
    celulaVegetal: [10, 100],
    nucleo: [5, 10],
    mitocondria: [0.5, 1], // largura
    cloroplasto: [2, 10],
    ribossoma: 25, // nm
    membrana: [7, 10], // nm (espessura)
  };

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
  // 400–500 nm), arredondada a 2 casas e normalizada ao máximo. O espetro de ação é a soma ponderada dos três pigmentos.
  const espetros = (function () {
    const nm = [];
    for (let x = 400; x <= 700; x += 10) nm.push(x);
    const g = (x, c, l) => Math.exp(-(((x - c) / l) ** 2));
    const norm = (v) => {
      const m = Math.max(...v);
      return v.map((y) => Math.round((y / m) * 100) / 100);
    };
    const bruto = {
      clorofilaA: nm.map((x) => 1.0 * g(x, 430, 16) + 0.9 * g(x, 662, 14) + 0.04),
      clorofilaB: nm.map((x) => 1.0 * g(x, 453, 15) + 0.55 * g(x, 642, 13) + 0.04),
      carotenoides: nm.map((x) => 0.8 * g(x, 450, 24) + 0.6 * g(x, 480, 18) + 0.02 * g(x, 700, 1)),
    };
    const acaoBruta = nm.map((_, i) => 0.55 * bruto.clorofilaA[i] + 0.3 * bruto.clorofilaB[i] + 0.15 * bruto.carotenoides[i]);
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
  const osmose = { isotonica: [0.2, 0.35] };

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
  const especies = [
    // escala 'portugal': estatuto em Portugal (Livro Vermelho)
    { nome: 'lobo-ibérico', escala: 'portugal', categoria: 'EN', fonte: LVM },
    { nome: 'raposa', escala: 'portugal', categoria: 'LC', fonte: LVM },
    { nome: 'foca-monge-do-mediterrâneo', escala: 'portugal', categoria: 'CR', fonte: 'Livro Vermelho dos Vertebrados de Portugal (ICN, 2005)' },
    // escala 'global': estatuto mundial (UICN)
    { nome: 'dodó', escala: 'global', categoria: 'EX', fonte: UICN },
    { nome: 'tilacino (tigre-da-tasmânia)', escala: 'global', categoria: 'EX', fonte: UICN },
    { nome: 'martim-pescador-de-Guam', escala: 'global', categoria: 'EW', fonte: UICN },
    { nome: 'rinoceronte-negro', escala: 'global', categoria: 'CR', fonte: UICN },
    { nome: 'condor-da-Califórnia', escala: 'global', categoria: 'CR', fonte: UICN },
    { nome: 'tigre', escala: 'global', categoria: 'EN', fonte: UICN },
    { nome: 'baleia-azul', escala: 'global', categoria: 'EN', fonte: UICN },
    { nome: 'panda-gigante', escala: 'global', categoria: 'VU', fonte: UICN },
    { nome: 'jaguar', escala: 'global', categoria: 'NT', fonte: UICN },
    { nome: 'lobo-cinzento', escala: 'global', categoria: 'LC', fonte: UICN },
  ];
  const listaVermelha = { categorias, especies };

  // Pequeno catálogo de seres reais para gerarTeia. `come` lista as presas (ids do mesmo ecossistema).
  // Os regimes alimentares são os descritos em guias de fauna e flora de Portugal; é um modelo simplificado.
  const teia = {
    terrestre: [
      { id: 'erva', nome: 'erva (gramíneas)', tipo: 'produtor', come: [] },
      { id: 'sobreiro', nome: 'sobreiro', tipo: 'produtor', come: [] },
      { id: 'trevo', nome: 'trevo', tipo: 'produtor', come: [] },
      { id: 'gafanhoto', nome: 'gafanhoto', tipo: 'consumidor', come: ['erva', 'trevo'] },
      { id: 'coelho', nome: 'coelho-bravo', tipo: 'consumidor', come: ['erva', 'trevo'] },
      { id: 'rato', nome: 'rato-do-campo', tipo: 'consumidor', come: ['erva', 'sobreiro'] },
      { id: 'perdiz', nome: 'perdiz-vermelha', tipo: 'consumidor', come: ['gafanhoto', 'erva'] },
      { id: 'raposa', nome: 'raposa', tipo: 'consumidor', come: ['coelho', 'rato', 'perdiz'] },
      { id: 'aguia', nome: 'águia-de-asa-redonda', tipo: 'consumidor', come: ['coelho', 'rato', 'perdiz'] },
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
      { id: 'bacterias', nome: 'bactérias marinhas', tipo: 'decompositor', come: [] },
    ],
  };

  const consulta = 'consultado em 2026-12-03';
  const fontes = {
    dimensoes: `Campbell Biology (Urry et al.), cap. 6, e Alberts, Molecular Biology of the Cell, cap. 1: dimensões típicas de células e organelos; ${consulta}.`,
    microscopio: `Modelo: diâmetro do campo = número de campo (18 mm, ocular 10× típica) ÷ ampliação da objetiva, segundo Molecular Expressions / Nikon MicroscopyU, «Microscope field of view»; ${consulta}.`,
    enzimas: `Modelo: ótimos aproximados de pH e de temperatura segundo Campbell Biology, cap. 8 (amilase salivar ≈ 6,8; pepsina ≈ 2; tripsina ≈ 8; enzimas humanas ≈ 37 °C); as curvas de atividade são um modelo; ${consulta}.`,
    espetros: `Modelo: picos de absorção da clorofila a (≈ 430 e 662 nm), da clorofila b (≈ 453 e 642 nm) e dos carotenoides (400–500 nm) segundo Campbell Biology, cap. 10; curvas tabeladas construídas como modelo; ${consulta}.`,
    fotossintese: `Campbell Biology, cap. 10: 6 CO₂ + 12 H₂O → C₆H₁₂O₆ + 6 O₂ + 6 H₂O; ciclo de Calvin com 18 ATP e 12 NADPH por glicose; ${consulta}.`,
    osmose: `Modelo: variação linear da massa de batata ou cenoura com a concentração de sacarose, ponto isotónico típico de 0,2 a 0,35 mol/dm³ (atividade laboratorial corrente); ${consulta}.`,
    eficienciaTrofica: `Regra dos 10 % (aproximação), Campbell Biology, cap. 55; ${consulta}.`,
    listaVermelha: `Categorias descritas qualitativamente segundo a UICN (iucnredlist.org); estatutos globais pela UICN e estatutos em Portugal pelo Livro Vermelho dos Vertebrados de Portugal (ICN, 2005) e pelo Livro Vermelho dos Mamíferos de Portugal Continental (2023); ${consulta}.`,
    teia: `Catálogo de seres reais com regimes alimentares simplificados (modelo), segundo guias de fauna e flora de Portugal e Campbell Biology, cap. 55; ${consulta}.`,
  };

  return { dimensoes, microscopio, enzimas, espetros, fotossintese, osmose, eficienciaTrofica, listaVermelha, teia, fontes };
})();
