globalThis.Manual = globalThis.Manual || {};

// Dados de Geologia de referência (datação, tempo geológico, sismos, estrutura interna, vulcanismo, expansão oceânica).
// Fonte de cada bloco em `fontes`. Nenhum outro ficheiro escreve valores de Geologia à mão: usam sempre Manual.dadosGeologia.
Manual.dadosGeologia = (function () {
  // Meias-vidas em anos; pai → filho (produto final estável da série).
  const meiasVidas = {
    'C-14': { pai: '¹⁴C', filho: '¹⁴N', anos: 5730 },
    // ramificado: ≈ 89 % dá ⁴⁰Ca e ≈ 11 % dá ⁴⁰Ar (o filho usado na datação K–Ar); sem razão filho/pai 2ⁿ − 1
    'K-40': { pai: '⁴⁰K', filho: '⁴⁰Ar', anos: 1.25e9, outroFilho: '⁴⁰Ca' },
    'U-238': { pai: '²³⁸U', filho: '²⁰⁶Pb', anos: 4.47e9 },
    'U-235': { pai: '²³⁵U', filho: '²⁰⁷Pb', anos: 7.04e8 },
    'Rb-87': { pai: '⁸⁷Rb', filho: '⁸⁷Sr', anos: 4.9e10 },
  };

  // Escala do tempo geológico: idades em Ma (milhões de anos antes do presente). Ordenada da mais antiga para a mais
  // recente; com o mesmo início, o éon vem antes da era e a era antes do período. As eras e os períodos são só os do
  // Fanerozoico (os do 10.º ano).
  const escalaTempo = [
    { nome: 'Hadeano', nivel: 'eon', inicioMa: 4567, fimMa: 4031,
      eventos: ['formação da Terra e do Sistema Solar (≈ 4567 Ma)', 'formação da Lua', 'zircões mais antigos conhecidos (Jack Hills, Austrália, ≈ 4400 Ma)'] },
    { nome: 'Arcaico', nivel: 'eon', inicioMa: 4031, fimMa: 2500,
      eventos: ['rochas mais antigas conhecidas (gnaisses de Acasta, Canadá, ≈ 4000 Ma)', 'primeiros vestígios de vida: estromatólitos (≈ 3500 Ma)'] },
    { nome: 'Proterozoico', nivel: 'eon', inicioMa: 2500, fimMa: 538.8,
      eventos: ['Grande Evento de Oxidação: O₂ livre na atmosfera (≈ 2400 Ma)', 'primeiros eucariontes', 'glaciações globais («Terra bola de neve»)', 'fauna de Ediacara, primeiros animais pluricelulares (≈ 575 Ma)'] },
    { nome: 'Fanerozoico', nivel: 'eon', inicioMa: 538.8, fimMa: 0,
      eventos: ['diversificação dos animais com partes duras (fósseis abundantes)'] },
    { nome: 'Paleozoico', nivel: 'era', inicioMa: 538.8, fimMa: 251.902,
      eventos: ['conquista do meio terrestre por plantas e animais', 'formação da Pangeia', 'termina com a extinção do fim do Pérmico (≈ 252 Ma), a maior conhecida'] },
    { nome: 'Câmbrico', nivel: 'periodo', inicioMa: 538.8, fimMa: 486.85,
      eventos: ['«explosão» do Câmbrico: aparecem quase todos os grandes grupos de animais', 'trilobites'] },
    { nome: 'Ordovícico', nivel: 'periodo', inicioMa: 486.85, fimMa: 443.1,
      eventos: ['primeiras plantas terrestres (esporos)', 'extinção em massa do fim do Ordovícico (≈ 444 Ma)'] },
    { nome: 'Silúrico', nivel: 'periodo', inicioMa: 443.1, fimMa: 419.62,
      eventos: ['primeiras plantas vasculares', 'peixes com maxilas'] },
    { nome: 'Devónico', nivel: 'periodo', inicioMa: 419.62, fimMa: 358.86,
      eventos: ['«idade dos peixes»', 'primeiros tetrápodes (anfíbios)', 'primeiras florestas', 'extinção em massa do Devónico superior (≈ 372 Ma)'] },
    { nome: 'Carbónico', nivel: 'periodo', inicioMa: 358.86, fimMa: 298.9,
      eventos: ['grandes florestas pantanosas que deram origem ao carvão', 'primeiros répteis (amniotas)', 'orogenia varisca (Hercínica)'] },
    { nome: 'Pérmico', nivel: 'periodo', inicioMa: 298.9, fimMa: 251.902,
      eventos: ['Pangeia formada', 'extinção em massa do fim do Pérmico (≈ 252 Ma)'] },
    { nome: 'Mesozoico', nivel: 'era', inicioMa: 251.902, fimMa: 66,
      eventos: ['era dos dinossauros', 'fragmentação da Pangeia e abertura do oceano Atlântico'] },
    { nome: 'Triásico', nivel: 'periodo', inicioMa: 251.902, fimMa: 201.4,
      eventos: ['primeiros dinossauros', 'primeiros mamíferos', 'extinção em massa do fim do Triásico (≈ 201 Ma)'] },
    { nome: 'Jurássico', nivel: 'periodo', inicioMa: 201.4, fimMa: 143.1,
      eventos: ['dinossauros dominam os continentes', 'primeiras aves (Archaeopteryx)', 'abertura do Atlântico Central'] },
    { nome: 'Cretácico', nivel: 'periodo', inicioMa: 143.1, fimMa: 66,
      eventos: ['primeiras plantas com flor (angiospérmicas)', 'extinção em massa do fim do Cretácico (66 Ma): desaparecem os dinossauros não avianos e as amonites'] },
    { nome: 'Cenozoico', nivel: 'era', inicioMa: 66, fimMa: 0,
      eventos: ['diversificação dos mamíferos e das aves', 'orogenia alpina (Alpes, Himalaias)'] },
    { nome: 'Paleogénico', nivel: 'periodo', inicioMa: 66, fimMa: 23.04,
      eventos: ['radiação dos mamíferos', 'colisão da Índia com a Ásia e início da formação dos Himalaias'] },
    { nome: 'Neogénico', nivel: 'periodo', inicioMa: 23.04, fimMa: 2.58,
      eventos: ['primeiros hominíneos (≈ 7 Ma)', 'expansão das pradarias'] },
    { nome: 'Quaternário', nivel: 'periodo', inicioMa: 2.58, fimMa: 0,
      eventos: ['glaciações', 'expansão do género Homo (Homo erectus)', 'Homo sapiens (≈ 0,3 Ma)'] },
  ];

  // Curva tempo–distância global (dromocrónica), foco à superfície. distanciaKm ao longo da superfície (1° ≈ 111,2 km);
  // tempos de chegada das primeiras ondas P e S em minutos. É um MODELO (ver fontes), não a leitura de um sismo concreto.
  const dromocronica = [
    { distanciaKm: 0, tP_min: 0, tS_min: 0 },
    { distanciaKm: 250, tP_min: 0.64, tS_min: 1.11 },
    { distanciaKm: 500, tP_min: 1.16, tS_min: 2.04 },
    { distanciaKm: 750, tP_min: 1.67, tS_min: 2.96 },
    { distanciaKm: 1000, tP_min: 2.18, tS_min: 3.88 },
    { distanciaKm: 1250, tP_min: 2.70, tS_min: 4.80 },
    { distanciaKm: 1500, tP_min: 3.21, tS_min: 5.72 },
    { distanciaKm: 2000, tP_min: 4.19, tS_min: 7.54 },
    { distanciaKm: 2500, tP_min: 5.01, tS_min: 9.14 },
    { distanciaKm: 3000, tP_min: 5.72, tS_min: 10.36 },
    { distanciaKm: 4000, tP_min: 7.04, tS_min: 12.70 },
    { distanciaKm: 5000, tP_min: 8.28, tS_min: 14.93 },
    { distanciaKm: 6000, tP_min: 9.43, tS_min: 17.04 },
    { distanciaKm: 7000, tP_min: 10.47, tS_min: 18.99 },
    { distanciaKm: 8000, tP_min: 11.42, tS_min: 20.79 },
    { distanciaKm: 9000, tP_min: 12.27, tS_min: 22.44 },
    { distanciaKm: 10000, tP_min: 13.02, tS_min: 23.91 },
    { distanciaKm: 10100, tP_min: 13.09, tS_min: 24.05 }, // cobre 90° (≈ 10 008 km)
  ];

  // Nomograma de Richter para sismos locais: A = amplitude máxima (mm) no sismograma, Δt = intervalo S–P (s), até dtMax_s.
  const nomograma = { formula: 'ML = log10(A) + 3 log10(8 Δt) − 2,92', dtMax_s: 75 };

  // Velocidades sísmicas típicas (km/s), para comparar camadas. S = 0 no núcleo externo (líquido).
  const velocidades = {
    crosta: { P: 6, S: 3.5 },
    mantoSuperior: { P: 8.1, S: 4.5 },
    baseManto: { P: 13.7, S: 7.3 },
    nucleoExterno: { P: 8.1, S: 0 },
    nucleoInterno: { P: 11, S: 3.5 },
  };

  // Profundidades das descontinuidades (km).
  const descontinuidades = { moho: { oceano: [5, 10], continente: [30, 70] }, gutenberg: 2900, lehmann: 5150 };

  // Camadas (km): raio médio da Terra, limite entre o manto superior e o inferior e, no modelo físico, a espessura média da
  // litosfera e a astenosfera (topo; base como gama, porque os manuais e as fontes variam).
  const camadas = { raioKm: 6371, mantoSuperiorKm: 670, litosferaKm: 100, astenosferaKm: { topo: 100, base: [250, 350] } };

  // Zonas de sombra, em distância angular ao epicentro (graus): P não chega diretamente entre 103° e 142°; S não chega para lá de 103°.
  const sombra = { P: [103, 142], S: 103 };

  // Lavas: teor de SiO₂ (% em massa) e temperatura típica de erupção (°C).
  const lavas = {
    acida: { sio2: [63, 77], tempC: [700, 900] },
    intermedia: { sio2: [52, 63], tempC: [900, 1000] },
    basica: { sio2: [45, 52], tempC: [1000, 1200] },
  };

  // Taxas de expansão dos fundos oceânicos (abertura total numa dorsal), cm/ano.
  const expansao = { cmPorAno: [2, 15] };

  const fontes = {
    meiasVidas: '¹⁴C: 5730 anos, a meia-vida «de Cambridge» (Godwin, 1962) usada nos manuais e na geocronologia; o valor atual do NNDC '
      + '(NuDat 3, nndc.bnl.gov) é 5700 ± 30 anos (diferença < 1 %). ⁴⁰K: 1,248 × 10⁹ anos (NNDC, NuDat 3), arredondado a 1,25 × 10⁹; '
      + 'o filho usado na datação K–Ar é o ⁴⁰Ar (ramo de captura eletrónica). ²³⁸U: 4,468 × 10⁹ anos e ²³⁵U: 7,04 × 10⁸ anos (NNDC, NuDat 3; '
      + 'Jaffey et al., 1971, Phys. Rev. C 4, 1889), produtos finais ²⁰⁶Pb e ²⁰⁷Pb. ⁸⁷Rb: 4,97 × 10¹⁰ anos (NNDC) e 4,96 × 10¹⁰ anos '
      + '(recomendação IUPAC-IUGS, Villa et al., 2015, Geochim. Cosmochim. Acta 164, 382), arredondado a 4,9 × 10¹⁰ como nos manuais; '
      + 'filho ⁸⁷Sr. Valores consultados em 2026-11-25.',
    escalaTempo: 'Carta Cronoestratigráfica Internacional da Comissão Internacional de Estratigrafia (ICS), versão v2026/06 '
      + '(stratigraphy.org/ICSchart/ChronostratChart2026-06.pdf), idades da base de cada unidade: Hadeano 4567, Arcaico 4031 ± 3, '
      + 'Proterozoico 2500, Fanerozoico/Paleozoico/Câmbrico 538,8 ± 0,6, Ordovícico 486,85 ± 1,5, Silúrico 443,1 ± 0,9, '
      + 'Devónico 419,62 ± 1,36, Carbónico 358,86 ± 0,19, Pérmico 298,9 ± 0,15, Mesozoico/Triásico 251,902 ± 0,024, '
      + 'Jurássico 201,4 ± 0,2, Cretácico ≈ 143,1 ± 0,6, Cenozoico/Paleogénico 66,0, Neogénico 23,04, Quaternário 2,58 Ma. '
      + 'Os eventos são marcos de referência dos manuais (as idades aproximadas vêm da mesma carta e da literatura habitual). '
      + 'Consultada em 2026-11-25.',
    dromocronica: 'Modelo, não medição: tempos de primeira chegada das ondas P e S para um foco à superfície, calculados por traçado de '
      + 'raios (camadas esféricas de 1 km) no modelo de velocidades ak135 (Kennett, Engdahl & Buland, 1995, Geophys. J. Int. 122, 108; '
      + 'tabela em rses.anu.edu.au/seismology/ak135/ak135t.html), sucessor do IASP91 (Kennett & Engdahl, 1991) e muito próximo '
      + 'dele no manto. Arredondados a 0,01 min. A distância é medida ao longo da superfície, com 1° = 111,2 km (raio médio 6371 km); '
      + '90° ≈ 10 008 km; a tabela vai até 10 100 km para cobrir os 90°. Os valores concordam, a poucos segundos, com as tabelas de Jeffreys–Bullen usadas nos manuais '
      + '(por exemplo, P ≈ 13,0 min a 90°). Consultada em 2026-11-25.',
    // Esta linha mostra-se nos esquemas: sem a fórmula (a aluna lê o gráfico, spec §9.1–9.2).
    nomograma: 'Nomograma de Richter para sismos locais (Richter, 1958, Elementary Seismology; Bolt, Earthquakes, W. H. Freeman), '
      + 'com a amplitude máxima A em mm (sismógrafo Wood–Anderson) e o intervalo S–P em s. Vale para distâncias até cerca de 600 km '
      + '(S–P até cerca de 75 s). Consultado em 2026-11-25.',
    // Só para quem desenvolve e audita (nunca se mostra): a forma analítica com que se constrói e verifica o nomograma.
    nomogramaFormula: 'Forma analítica do nomograma de Richter usada nas atividades escolares: ML = log₁₀ A + 3 log₁₀(8 Δt) − 2,92, '
      + 'com A em mm e Δt (S–P) em s; serve só para construir as escalas e verificar as leituras. Consultado em 2026-11-25.',
    velocidades: 'Velocidades típicas das ondas P e S: crosta P ≈ 6 km/s e S ≈ 3,5 km/s (valores médios de manual); manto logo abaixo da '
      + 'Moho, base do manto e núcleo do modelo PREM (Dziewonski & Anderson, 1981, Phys. Earth Planet. Inter. 25, 297): Vp 8,1 e Vs 4,5; '
      + 'na base do manto Vp 13,7 e Vs 7,3; no topo do núcleo externo Vp 8,1 e Vs 0 (líquido); no núcleo interno Vp 11,0 e Vs 3,5 km/s. '
      + 'Consultadas em 2026-11-25.',
    descontinuidades: 'Moho a 5–10 km sob os oceanos e 30–70 km sob os continentes (USGS Earthquake Hazards Program; '
      + 'valores típicos dos manuais). Gutenberg (limite manto–núcleo) a ≈ 2900 km (2891 km no PREM) e Lehmann (núcleo externo–interno) '
      + 'a ≈ 5150 km (5150 km no PREM; Dziewonski & Anderson, 1981). Consultadas em 2026-11-25.',
    camadas: 'Raio médio da Terra 6371 km (IUGG; PREM, Dziewonski & Anderson, 1981). Limite entre o manto superior e o inferior a '
      + '≈ 670 km (descontinuidade dos 670 km do PREM). Litosfera com cerca de 100 km de espessura média (USGS, This Dynamic Earth, '
      + 'pubs.usgs.gov/gip/dynamic, que dá às placas litosféricas cerca de 100 km de espessura; mais fina sob as dorsais, mais espessa sob os continentes antigos). '
      + 'Astenosfera do topo, a cerca de 100 km, até uma base a cerca de 250–350 km: gama típica dos manuais escolares do 10.º ano '
      + '(a base da astenosfera é mal definida e a literatura dá valores de ≈ 200 a ≈ 700 km). A mesosfera vai daí até ao núcleo (≈ 2900 km). '
      + 'São valores médios, que variam de lugar para lugar. '
      + 'Consultados em 2026-11-25.',
    sombra: 'Zona de sombra das ondas P diretas entre cerca de 103° e 142° de distância epicentral e das ondas S para lá de cerca de 103° '
      + '(valores dos manuais escolares; o glossário do USGS Earthquake Hazards Program, «shadow zone», indica 104°–140°; '
      + 'os valores exatos variam ±1–2° conforme a fonte e o modelo). '
      + 'Consultadas em 2026-11-25.',
    lavas: 'Teor de SiO₂: classificação TAS da IUGS (Le Bas et al., 1986, J. Petrology 27, 745): básicas (basalto) 45–52 %, intermédias '
      + '(andesito basáltico e andesito) 52–63 %, ácidas (dacito e riólito) > 63 %, até cerca de 77 % nos riólitos. Temperaturas típicas de '
      + 'erupção: basálticas 1000–1200 °C, andesíticas 900–1000 °C, riolíticas 700–900 °C (Winter, 2010, Principles of Igneous and '
      + 'Metamorphic Petrology, 2.ª ed., Pearson; Schmincke, 2004, Volcanism, Springer). Consultadas em 2026-11-25.',
    expansao: 'Taxas de expansão dos fundos oceânicos de cerca de 2 cm/ano (Dorsal Médio-Atlântica, 2–5 cm/ano) a cerca de 15 cm/ano '
      + '(Dorsal do Pacífico Oriental): USGS, This Dynamic Earth (pubs.usgs.gov/gip/dynamic), e valores típicos dos manuais. '
      + 'São gamas plausíveis para exercícios. Consultadas em 2026-11-25.',
  };

  return { meiasVidas, escalaTempo, dromocronica, nomograma, velocidades, descontinuidades, camadas, sombra, lavas, expansao, fontes };
})();
