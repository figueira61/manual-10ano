globalThis.Manual = globalThis.Manual || {};

Manual.registarIndice([
  {
    id: 'mat-a',
    nome: 'Matemática A',
    disponivel: true,
    temas: [
      {
        id: 'cidadania',
        titulo: 'Modelos Matemáticos para a Cidadania',
        subtemas: [
          {
            id: 'maiorias',
            titulo: 'Maioria simples e maioria absoluta',
            palavras: ['eleições', 'maioria simples', 'maioria relativa', 'maioria absoluta', 'segunda volta', 'votos'],
          },
          {
            id: 'borda',
            titulo: 'Método de Borda',
            palavras: ['eleições', 'boletins de preferência', 'pontos', 'Borda', 'votação'],
          },
          {
            id: 'hondt-stlague',
            titulo: 'Métodos de Hondt e de St. Laguë',
            palavras: ['Hondt', 'St. Laguë', 'Sainte-Laguë', 'mandatos', 'quocientes', 'proporcional', 'eleições'],
          },
          {
            id: 'salarios',
            titulo: 'Salários, Segurança Social e IRS',
            palavras: ['salário bruto', 'salário líquido', 'Segurança Social', 'IRS', 'retenção na fonte', 'escalões', 'progressividade', 'impostos'],
          },
          {
            id: 'juros',
            titulo: 'Juro simples e juro composto',
            palavras: ['juros', 'juro simples', 'juro composto', 'capitalização', 'poupança', 'crédito', 'montante', 'taxa de juro'],
          },
        ],
      },
      {
        id: 'estatistica',
        titulo: 'Estatística',
        subtemas: [
          {
            id: 'conceitos',
            titulo: 'Problema estatístico, população e amostra',
            palavras: ['problema estatístico', 'variabilidade', 'população', 'amostra', 'variável', 'recenseamento', 'sondagem', 'amostra enviesada', 'dados discretos', 'dados contínuos'],
          },
          {
            id: 'frequencias-histograma',
            titulo: 'Tabelas de frequências e histograma',
            palavras: ['frequência absoluta', 'frequência relativa', 'frequência acumulada', 'histograma', 'classes', 'gráfico de barras', 'caule-e-folhas'],
          },
          {
            id: 'localizacao',
            titulo: 'Medidas de localização',
            palavras: ['média', 'mediana', 'moda', 'percentis', 'quartis', 'medidas de localização'],
          },
          {
            id: 'dispersao',
            titulo: 'Medidas de dispersão',
            palavras: ['amplitude', 'amplitude interquartil', 'AIQ', 'desvio padrão', 'variância', 'desvios', 'medidas de dispersão'],
          },
          {
            id: 'propriedades',
            titulo: 'Propriedades das medidas',
            palavras: ['transformação linear', 'resistência', 'outliers', 'soma dos desvios', 'dados agrupados', 'diagrama de extremos e quartis', 'mediana ou média'],
          },
          {
            id: 'bivariada',
            titulo: 'Dados bivariados e regressão linear',
            palavras: ['diagrama de dispersão', 'correlação', 'coeficiente de correlação', 'reta de regressão', 'mínimos quadrados', 'variável explanatória', 'variável resposta', 'causalidade', 'extrapolação', 'gráfico de linhas'],
          },
        ],
      },
      {
        id: 'geometria-sintetica',
        titulo: 'Geometria sintética no plano',
        subtemas: [
          {
            id: 'incentro-circuncentro',
            titulo: 'Incentro e circuncentro',
            palavras: ['incentro', 'circuncentro', 'bissetriz', 'mediatriz', 'circunferência inscrita', 'circunferência circunscrita', 'pontos notáveis', 'triângulo'],
          },
          {
            id: 'ortocentro-baricentro',
            titulo: 'Ortocentro, baricentro e medianas',
            palavras: ['ortocentro', 'baricentro', 'alturas', 'medianas', 'centro de massa', '2/3 da mediana', 'triângulos equivalentes', 'pontos notáveis', 'acutângulo', 'obtusângulo'],
          },
          {
            id: 'euler-nove-pontos',
            titulo: 'Reta de Euler e circunferência dos nove pontos',
            palavras: ['reta de Euler', 'circunferência dos nove pontos', 'relações métricas', 'pontos notáveis', 'triângulo medial'],
          },
        ],
      },
      {
        id: 'funcoes',
        titulo: 'Funções',
        subtemas: [
          {
            id: 'generalidades',
            titulo: 'Generalidades acerca de funções',
            palavras: ['função', 'domínio', 'conjunto de chegada', 'contradomínio', 'objeto', 'imagem', 'variável independente', 'variável dependente', 'diagrama de setas', 'tabela', 'gráfico', 'expressão analítica', 'história'],
          },
          {
            id: 'afim',
            titulo: 'Função afim',
            palavras: ['reta', 'declive', 'ordenada na origem', 'zeros', 'sinal', 'monotonia', 'crescente', 'decrescente', 'função linear', 'função constante'],
          },
          {
            id: 'quadratica',
            titulo: 'Função quadrática',
            palavras: ['parábola', 'concavidade', 'vértice', 'eixo de simetria', 'binómio discriminante', 'delta', 'zeros', 'sinal', 'extremos', 'máximo', 'mínimo', 'contradomínio', 'monotonia'],
          },
          {
            id: 'transformacoes',
            titulo: 'Transformações do gráfico de y = x²',
            palavras: ['parábola', 'translação', 'vetor', 'dilatação vertical', 'contração vertical', 'reflexão', 'forma canónica', 'transformações geométricas', 'expressão analítica'],
          },
          {
            id: 'equacoes-inequacoes',
            titulo: 'Equações e inequações do 2.º grau',
            palavras: ['parábola', 'fórmula resolvente', 'equação do 2.º grau', 'inequação', 'binómio discriminante', 'conjunto-solução', 'intervalos', 'Python', 'completar o quadrado'],
          },
          {
            id: 'ramos-modulo',
            titulo: 'Funções definidas por ramos e módulo',
            palavras: ['ramos', 'função por ramos', 'módulo', 'valor absoluto', 'tarifas', 'quadro de sinal', 'contradomínio', 'zeros', 'Python'],
          },
        ],
      },
      {
        id: 'geometria-analitica',
        titulo: 'Geometria analítica',
        subtemas: [
          {
            id: 'plano-referencial',
            titulo: 'Referencial, ponto médio e distância no plano',
            palavras: ['referencial ortonormado', 'coordenadas', 'abcissa', 'ordenada', 'quadrantes', 'reflexão', 'meia-volta', 'ponto médio', 'distância entre dois pontos'],
          },
          {
            id: 'plano-condicoes',
            titulo: 'Conjuntos de pontos no plano',
            palavras: ['condições', 'reta vertical', 'equação reduzida', 'declive', 'semiplano', 'fronteira', 'mediatriz', 'circunferência', 'círculo', 'conjunção', 'disjunção', 'conjunto vazio'],
          },
          {
            id: 'espaco',
            titulo: 'Geometria analítica no espaço',
            palavras: ['referencial no espaço', 'cota', 'planos coordenados', 'planos paralelos', 'retas paralelas aos eixos', 'plano mediador', 'superfície esférica', 'esfera', 'distância', 'ponto médio'],
          },
          {
            id: 'vetores',
            titulo: 'Vetores no plano e no espaço',
            palavras: ['vetor', 'coordenadas de um vetor', 'norma', 'soma de vetores', 'diferença', 'produto por um escalar', 'simétrico', 'colineares', 'ponto mais vetor', 'paralelogramo'],
          },
          {
            id: 'reta-vetorial',
            titulo: 'Equação vetorial da reta',
            palavras: ['equação vetorial', 'vetor diretor', 'declive', 'equação reduzida', 'retas paralelas', 'reta no espaço', 'reta vertical', 'Python'],
          },
        ],
      },
    ],
  },
  {
    id: 'fqa',
    nome: 'Física e Química A',
    disponivel: true,
    temas: [
      {
        id: 'elementos',
        titulo: 'Elementos químicos e sua organização',
        subtemas: [
          {
            id: 'atomo',
            titulo: 'Constituição do átomo',
            palavras: ['protão', 'neutrão', 'eletrão', 'número atómico', 'número de massa', 'isótopos', 'escala atómica', 'nanotecnologia'],
          },
          {
            id: 'mole',
            titulo: 'Massa atómica e quantidade de matéria',
            palavras: ['massa atómica relativa', 'massa molecular relativa', 'quantidade de matéria', 'mole', 'constante de Avogadro', 'massa molar', 'unidade de massa atómica', 'algarismos significativos'],
          },
          {
            id: 'espectros',
            titulo: 'Espectros e energia dos eletrões',
            palavras: ['espectro eletromagnético', 'energia do fotão', 'espectro de emissão', 'espectro de absorção', 'espectro do hidrogénio', 'transições eletrónicas', 'níveis de energia', 'ionização'],
          },
          {
            id: 'configuracao',
            titulo: 'Configuração eletrónica',
            palavras: ['nuvem eletrónica', 'subníveis', 'orbitais', 'configuração eletrónica', 'princípio da energia mínima', 'princípio de exclusão de Pauli', 'regra de Hund', 'eletrões de valência'],
          },
          {
            id: 'tabela-periodica',
            titulo: 'Tabela Periódica',
            palavras: ['grupos', 'períodos', 'blocos s p d', 'energia de ionização', 'raio atómico', 'elementos representativos', 'propriedades periódicas', 'metais e não metais'],
          },
        ],
      },
      {
        id: 'materia',
        titulo: 'Propriedades e transformações da matéria',
        subtemas: [
          {
            id: 'ligacao',
            titulo: 'Ligação química',
            palavras: ['ligação covalente', 'ligação iónica', 'ligação metálica', 'energia de ligação', 'comprimento de ligação', 'estrutura de Lewis', 'ligação simples dupla tripla', 'regra do octeto'],
          },
          {
            id: 'geometria',
            titulo: 'Geometria e polaridade das moléculas',
            palavras: ['geometria molecular', 'linear', 'angular', 'tetraédrica', 'piramidal trigonal', 'polaridade', 'momento dipolar', 'ligação de hidrogénio', 'forças intermoleculares'],
          },
          {
            id: 'carbono',
            titulo: 'Compostos de carbono',
            palavras: ['hidrocarbonetos', 'alcanos', 'alcenos', 'alcinos', 'álcoois', 'aldeídos', 'cetonas', 'ácidos carboxílicos', 'grupos funcionais', 'isomeria'],
          },
          {
            id: 'gases',
            titulo: 'Gases',
            palavras: ['lei de Avogadro', 'volume molar', 'massa volúmica', 'fração molar', 'composição da atmosfera', 'poluentes', 'efeito de estufa', 'PTN'],
          },
          {
            id: 'solucoes',
            titulo: 'Soluções e dispersões',
            palavras: ['soluções', 'coloides', 'suspensões', 'concentração', 'concentração em massa', 'percentagem em massa', 'partes por milhão', 'diluição', 'fator de diluição'],
          },
          {
            id: 'entalpia',
            titulo: 'Energia nas reações químicas',
            palavras: ['entalpia', 'variação de entalpia', 'reação exotérmica', 'reação endotérmica', 'energias de ligação', 'quebra e formação de ligações', 'calor de reação'],
          },
          {
            id: 'fotoquimica',
            titulo: 'Reações fotoquímicas e ozono',
            palavras: ['reações fotoquímicas', 'fotodecomposição', 'cloreto de prata', 'ozono', 'estratosfera', 'troposfera', 'CFC', 'radiação ultravioleta'],
          },
        ],
      },
      {
        id: 'movimentos',
        titulo: 'Energia e movimentos',
        subtemas: [
          {
            id: 'sistema-mecanico',
            titulo: 'Energia de um sistema mecânico',
            palavras: ['sistema mecânico', 'centro de massa', 'energia cinética', 'energia potencial gravítica', 'nível de referência', 'energia mecânica', 'sistema e vizinhança'],
          },
          {
            id: 'trabalho',
            titulo: 'Trabalho e Teorema da Energia Cinética',
            palavras: ['trabalho', 'força constante', 'componente eficaz', 'trabalho potente', 'trabalho resistente', 'força resultante', 'teorema da energia cinética', 'distância de travagem'],
          },
          {
            id: 'energia-mecanica',
            titulo: 'Forças conservativas e conservação da energia mecânica',
            palavras: ['força conservativa', 'força não conservativa', 'trabalho do peso', 'conservação da energia mecânica', 'forças dissipativas', 'energia dissipada', 'ressalto', 'rendimento'],
          },
        ],
      },
      {
        id: 'eletricidade',
        titulo: 'Energia e fenómenos elétricos',
        subtemas: [
          {
            id: 'circuitos',
            titulo: 'Corrente, diferença de potencial e resistência',
            palavras: ['corrente elétrica', 'diferença de potencial elétrico', 'tensão', 'resistência elétrica', 'lei de Ohm', 'série e paralelo', 'resistência equivalente', 'amperímetro', 'voltímetro', 'potência elétrica', 'efeito Joule', 'quilowatt-hora'],
          },
          {
            id: 'gerador',
            titulo: 'Geradores e energia num circuito',
            palavras: ['gerador', 'pilha', 'força eletromotriz', 'resistência interna', 'característica do gerador', 'corrente de curto-circuito', 'balanço de potências', 'rendimento do gerador', 'energia elétrica e sociedade'],
          },
        ],
      },
      {
        id: 'termica',
        titulo: 'Energia, fenómenos térmicos e radiação',
        subtemas: [
          {
            id: 'transferencias',
            titulo: 'Sistemas termodinâmicos e transferências de energia',
            palavras: ['sistema termodinâmico', 'sistema isolado', 'energia interna', 'temperatura', 'equilíbrio térmico', 'calor', 'condução', 'convecção', 'radiação', 'infravermelho', 'termografia', 'condutividade térmica', 'kelvin'],
          },
          {
            id: 'balancos',
            titulo: 'Balanços energéticos',
            palavras: ['primeira lei da termodinâmica', 'Joule', 'Mayer', 'capacidade térmica mássica', 'entalpia mássica de fusão', 'entalpia mássica de vaporização', 'mudanças de estado', 'curva de aquecimento', 'misturas', 'temperatura de equilíbrio', 'calorímetro', 'variação de energia interna'],
          },
          {
            id: 'rendimento',
            titulo: 'Rendimento e Segunda Lei',
            palavras: ['rendimento', 'energia útil', 'energia dissipada', 'degradação da energia', 'segunda lei da termodinâmica', 'painel fotovoltaico', 'irradiância', 'ponto de potência máxima', 'uso sustentável', 'literacia energética'],
          },
        ],
      },
    ],
  },
  {
    id: 'bg',
    nome: 'Biologia e Geologia',
    disponivel: true,
    porFazer: [],
    temas: [
      {
        id: 'geologia-metodos',
        titulo: 'Geologia e métodos',
        subtemas: [
          {
            id: 'subsistemas',
            titulo: 'Subsistemas terrestres',
            palavras: ['Sistema Terra', 'sistema aberto', 'sistema fechado', 'geosfera', 'atmosfera', 'hidrosfera', 'biosfera', 'interações', 'ciclo da água'],
          },
          {
            id: 'ciclo-rochas',
            titulo: 'Ciclo das rochas',
            palavras: ['rocha', 'mineral', 'rochas sedimentares', 'meteorização', 'erosão', 'diagénese', 'rochas magmáticas', 'intrusivas', 'extrusivas', 'textura', 'rochas metamórficas', 'foliação', 'ciclo litológico', 'amostras de mão'],
          },
          {
            id: 'raciocinio-tempo',
            titulo: 'Princípios do raciocínio geológico e idade da Terra',
            palavras: ['atualismo', 'horizontalidade', 'sobreposição', 'continuidade lateral', 'identidade paleontológica', 'interseção', 'inclusão', 'fósseis de idade', 'fósseis de fácies', 'datação relativa', 'datação numérica', 'datação radiométrica', 'meia-vida', 'isótopo-pai', 'isótopo-filho', 'escala do tempo geológico'],
          },
          {
            id: 'tectonica',
            titulo: 'Mobilismo e Tectónica de Placas',
            palavras: ['Deriva Continental', 'Wegener', 'expansão dos fundos oceânicos', 'dorsais', 'paleomagnetismo', 'Tectónica de Placas', 'placas litosféricas', 'limites divergentes', 'limites convergentes', 'limites transformantes', 'rifte', 'subducção', 'fossas', 'cadeias de montanhas', 'convecção mantélica', 'plumas', 'isostasia'],
          },
        ],
      },
      {
        id: 'geosfera',
        titulo: 'Estrutura e dinâmica da geosfera',
        subtemas: [
          {
            id: 'vulcanismo',
            titulo: 'Vulcanismo',
            palavras: ['vulcanismo primário', 'câmara magmática', 'chaminé', 'cratera', 'lavas ácidas', 'lavas básicas', 'viscosidade', 'atividade explosiva', 'atividade efusiva', 'piroclastos', 'caldeiras', 'vulcanismo secundário', 'fumarolas', 'géiseres', 'pontos quentes', 'Açores'],
          },
          {
            id: 'sismologia',
            titulo: 'Sismologia',
            palavras: ['sismo', 'hipocentro', 'foco', 'epicentro', 'ressalto elástico', 'ondas P', 'ondas S', 'ondas L', 'ondas R', 'sismógrafo', 'sismograma', 'intervalo S–P', 'magnitude', 'intensidade', 'Richter', 'Mercalli', 'isossistas', 'risco sísmico'],
          },
          {
            id: 'estrutura-interna',
            titulo: 'Estrutura interna da Terra',
            palavras: ['métodos diretos', 'métodos indiretos', 'geomagnetismo', 'geotermia', 'gravimetria', 'descontinuidade de Mohorovičić', 'descontinuidade de Gutenberg', 'descontinuidade de Lehmann', 'zonas de sombra', 'crosta', 'manto', 'núcleo', 'litosfera', 'astenosfera', 'mesosfera', 'isostasia'],
          },
        ],
      },
      {
        id: 'biodiversidade',
        titulo: 'Biodiversidade',
        subtemas: [
          {
            id: 'ecossistemas',
            titulo: 'Hierarquia biológica e ecossistemas',
            palavras: ['hierarquia biológica', 'célula', 'tecido', 'órgão', 'sistema', 'organismo', 'população', 'comunidade', 'ecossistema', 'biosfera', 'produtores', 'consumidores', 'decompositores', 'cadeia alimentar', 'teia alimentar', 'fluxo de energia', 'regra dos 10 %', 'ciclo da matéria', 'fatores abióticos', 'predação', 'competição', 'mutualismo', 'comensalismo', 'parasitismo'],
          },
          {
            id: 'conservacao',
            titulo: 'Biodiversidade, extinção e conservação',
            palavras: ['biodiversidade', 'biodiversidade genética', 'biodiversidade específica', 'biodiversidade de ecossistemas', 'extinção', 'destruição de habitats', 'espécies invasoras', 'sobre-exploração', 'poluição', 'alterações climáticas', 'Lista Vermelha', 'UICN', 'conservação in situ', 'conservação ex situ', 'reprodução em cativeiro', 'fragmentação de habitats', 'áreas protegidas', 'Rede Natura 2000', 'banco de sementes', 'lince-ibérico', 'Bioblitz'],
          },
          {
            id: 'celulas',
            titulo: 'Células e organelos',
            palavras: ['teoria celular', 'célula procariótica', 'célula eucariótica', 'célula animal', 'célula vegetal', 'organelos', 'núcleo', 'mitocôndria', 'cloroplasto', 'parede celulósica', 'vacúolo hídrico', 'ribossomas', 'dimensões', 'micrómetros', 'microscópio ótico composto', 'ampliação total', 'dimensão real', 'tecidos', 'seres unicelulares'],
          },
          {
            id: 'biomoleculas',
            titulo: 'Biomoléculas e enzimas',
            palavras: ['água', 'sais minerais', 'glícidos', 'monossacarídeos', 'polissacarídeos', 'ligação glicosídica', 'lípidos', 'triglicerídeos', 'fosfolípidos', 'ligação éster', 'prótidos', 'aminoácidos', 'ligação peptídica', 'desnaturação', 'ácidos nucleicos', 'nucleótidos', 'DNA', 'RNA', 'grupos funcionais', 'enzimas', 'centro ativo', 'especificidade', 'temperatura', 'pH'],
          },
        ],
      },
      {
        id: 'obtencao-materia',
        titulo: 'Obtenção de matéria',
        subtemas: [
          {
            id: 'heterotrofia',
            titulo: 'Ingestão, digestão e absorção',
            palavras: ['heterotrofia', 'autotrofia', 'ingestão', 'digestão', 'absorção', 'digestão intracelular', 'digestão extracelular', 'digestão extracorporal', 'vacúolo digestivo', 'hidra', 'cavidade gastrovascular', 'planária', 'minhoca', 'tubo digestivo completo', 'tubo digestivo incompleto', 'herbívoros', 'carnívoros', 'ruminantes', 'vilosidades', 'microvilosidades', 'superfície de absorção'],
          },
          {
            id: 'membrana-transportes',
            titulo: 'Membrana e transportes',
            palavras: ['modelo do mosaico fluido', 'membrana plasmática', 'fosfolípidos anfipáticos', 'proteínas integrais', 'proteínas periféricas', 'colesterol', 'glicocálix', 'transporte passivo', 'difusão simples', 'difusão facilitada', 'osmose', 'meio hipotónico', 'meio isotónico', 'meio hipertónico', 'turgescência', 'plasmólise', 'lise', 'transporte ativo', 'bomba de sódio e potássio', 'bomba de Na⁺/K⁺', 'endocitose', 'fagocitose', 'pinocitose', 'exocitose', 'sistema endomembranar', 'complexo de Golgi', 'lisossomas', 'impulso nervoso', 'cotransporte'],
          },
          {
            id: 'fotossintese',
            titulo: 'Fotossíntese e quimiossíntese',
            palavras: ['fotossíntese', 'biomassa', 'ciclo do carbono', 'cloroplasto', 'tilacoides', 'estroma', 'pigmentos fotossintéticos', 'espetro de absorção', 'espetro de ação', 'Engelmann', 'fase fotoquímica', 'fotólise da água', 'ATP', 'NADPH', 'fosforilação', 'fase química', 'ciclo de Calvin', 'fixação de CO₂', 'glicose', 'reação de Hill', 'O₂', 'fatores limitantes', 'quimiossíntese'],
          },
        ],
      },
      {
        id: 'distribuicao-materia',
        titulo: 'Distribuição de matéria',
        subtemas: [
          {
            id: 'tecidos-condutores',
            titulo: 'Plantas e tecidos condutores',
            palavras: ['plantas avasculares', 'plantas vasculares', 'tecidos condutores', 'xilema', 'floema', 'elementos de vaso', 'traqueídos', 'tubos crivosos', 'células de companhia', 'monocotiledóneas', 'dicotiledóneas'],
          },
          {
            id: 'transporte-plantas',
            titulo: 'Transporte nas plantas',
            palavras: ['pelos radiculares', 'seiva xilémica (bruta)', 'seiva floémica (elaborada)', 'pressão radicular', 'tensão-coesão-adesão', 'fluxo de massa', 'hipótese de Münch', 'fonte e dreno'],
          },
          {
            id: 'transporte-animais',
            titulo: 'Transporte nos animais',
            palavras: ['sistema aberto', 'sistema fechado', 'circulação simples', 'circulação dupla incompleta', 'circulação dupla completa', 'artérias', 'veias', 'capilares', 'sangue', 'linfa'],
          },
        ],
      },
      {
        id: 'energia',
        titulo: 'Transformação e utilização de energia pelos seres vivos',
        subtemas: [
          {
            id: 'respiracao-fermentacao',
            titulo: 'Respiração aeróbia e fermentação',
            palavras: ['anabolismo', 'catabolismo', 'glicólise', 'ciclo de Krebs', 'cadeia transportadora', 'fermentação alcoólica', 'fermentação lática', 'respiração aeróbia', 'fosforilação', 'ATP', 'mitocôndria'],
          },
          {
            id: 'trocas-plantas',
            titulo: 'Trocas gasosas nas plantas',
            palavras: ['estomas', 'células-guarda', 'células anexas', 'ostíolo', 'lentículas'],
          },
          {
            id: 'trocas-animais',
            titulo: 'Trocas gasosas nos animais',
            palavras: ['tegumento', 'traqueias', 'brânquias', 'pulmões', 'hematose'],
          },
        ],
      },
    ],
  },
  {
    id: 'port',
    nome: 'Português',
    disponivel: true,
    porFazer: ['Poesia trovadoresca', 'Fernão Lopes, Crónica de D. João I', 'Escrita'],
    temas: [
      {
        id: 'gramatica',
        titulo: 'Gramática',
        subtemas: [
          {
            id: 'origem-portugues',
            titulo: 'Origem e evolução do português',
            palavras: ['latim vulgar', 'romanização', 'substrato', 'superstrato', 'galego-português', 'português antigo', 'CPLP', 'crioulo', 'países de língua oficial portuguesa'],
          },
          {
            id: 'processos-fonologicos',
            titulo: 'Processos fonológicos',
            palavras: ['prótese', 'epêntese', 'paragoge', 'aférese', 'síncope', 'apócope', 'assimilação', 'dissimilação', 'metátese', 'sonorização', 'palatalização', 'vocalização', 'nasalização', 'desnasalização', 'ditongação', 'monotongação', 'crase', 'sinérese', 'redução vocálica'],
          },
          {
            id: 'etimo-semantica',
            titulo: 'Étimo e valores semânticos',
            palavras: ['étimo', 'palavras divergentes', 'palavras convergentes', 'via popular', 'via erudita', 'alargamento de sentido', 'restrição de sentido', 'mudança de sentido'],
          },
          {
            id: 'funcoes-sintaticas',
            titulo: 'Funções sintáticas',
            palavras: ['sujeito', 'predicado', 'vocativo', 'modificador de frase', 'complemento direto', 'complemento indireto', 'complemento oblíquo', 'complemento agente da passiva', 'predicativo do sujeito', 'predicativo do complemento direto', 'modificador do grupo verbal', 'complemento do nome', 'complemento do adjetivo', 'modificador do nome', 'modificador do nome restritivo', 'modificador do nome apositivo', 'sujeito nulo', 'grupo nominal'],
          },
          {
            id: 'oracoes',
            titulo: 'Divisão e classificação de orações',
            palavras: ['oração subordinante', 'oração coordenada', 'oração subordinada', 'oração completiva', 'oração relativa', 'oração relativa restritiva', 'oração relativa explicativa', 'oração causal', 'oração final', 'oração temporal', 'oração concessiva', 'oração condicional', 'oração consecutiva', 'oração comparativa', 'coordenada copulativa', 'coordenada adversativa', 'coordenada disjuntiva', 'coordenada conclusiva', 'coordenada explicativa', 'conector', 'frase complexa'],
          },
          {
            id: 'coesao-anafora',
            titulo: 'Anáfora e coesão',
            palavras: ['anáfora', 'antecedente', 'coesão referencial', 'anáfora pronominal', 'catáfora', 'elipse', 'hiperonímia', 'hiponímia', 'sinonímia'],
          },
        ],
      },
    ],
  },
  { id: 'fil', nome: 'Filosofia', disponivel: false, temas: [] },
  { id: 'ing', nome: 'Inglês', disponivel: false, temas: [] },
]);
