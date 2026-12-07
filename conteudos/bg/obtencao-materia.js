globalThis.Manual = globalThis.Manual || {};

// Biologia e Geologia — Biologia: tema «Obtenção de matéria» (Domínio 4 do manual da aluna).
// Ordem dos subtemas e das secções: pontos 4.1–4.2 do índice do manual (spec §9): heterotrofia (ingestão, digestão e absorção;
// evolução dos sistemas digestivos; adaptações ao regime alimentar; adaptações para a absorção), membrana-transportes (mosaico
// fluido; transportes transmembranares; transporte passivo; osmose em células vegetais; transporte ativo; sistema endomembranar;
// impulso nervoso; cotransporte de sacarose e H⁺) e fotossintese (fotossíntese; fases; reação de Hill; ciclo de Calvin; como
// evoluiu o conhecimento; quimiossíntese). Cada frase das AE fica no subtema da spec §4.
// Valores de Biologia só de Manual.dadosBiologia (membrana, osmose, balanço, fatores limitantes, bandas de cor); os resultados dos
// exemplos e das perguntas numéricas são confirmados pelo validador com Manual.biologia (verificar).
// Um termo, uma definição: o estado da célula nos meios (hipotónico, isotónico, hipertónico) vem só de Manual.biologia.estadoCelula
// e o sentido da água de sentidoAgua; «hipotónico», «isotónico» e «hipertónico» dizem sempre o meio exterior em relação ao interior
// da célula. O modelo de variação de massa e os seus números aplicam-se só a tecido vegetal (batata ou cenoura), modelo; a osmose
// em células animais fica qualitativa. A hidra tem cavidade gastrovascular (uma só abertura), não um tubo digestivo; a minhoca e o
// humano têm tubo digestivo completo. A fase química não precisa de luz diretamente, mas depende do ATP e do NADPH da fase
// fotoquímica. As bandas de cor são as de dadosBiologia (a «verde» inclui o amarelo e a «vermelho» o laranja); o espetro de ação
// mede a eficácia, não a absorção. A respiração celular é da Fase 4C; a síntese de proteínas e a replicação do DNA são do 11.º ano.
(function () {
  const D = Manual.dadosBiologia;
  const B = Manual.biologia;

  // ---------- formatação ----------
  const dec = (x) => String(x).replace('.', ',');
  const gama = (g) => dec(g[0]) + '–' + dec(g[1]);
  const sinal = (v) => (v > 0 ? '+' : v < 0 ? '−' : '') + dec(Math.abs(v));
  const MEM = gama(D.dimensoesNm.membrana);
  const POR = D.fotossintese.porGlicose;
  const FAT = D.fatoresFotossintese;
  const OSM = B.modeloOsmose();
  const ISO = D.osmose.isotonica.map((x) => dec(x)).join(' e ');

  // erro típico de uma opção: a explicação repete sempre o texto exato da opção escolhida
  const erroOpcao = ({ codigo }, opcoes, i, resto) => ({ codigo, opcao: i, explicacao: 'Escolheste «' + opcoes[i] + '» ' + resto });

  // ---------- estado da célula nos meios (de Manual.biologia) ----------
  const estado = (tipo, meio) => B.estadoCelula(tipo, meio);
  const AGUA = { entra: 'a água entra na célula', sai: 'a água sai da célula', equilibrio: 'a água entra e sai ao mesmo ritmo' };
  const MEIOS = [
    ['hipotonico', '**Hipotónico**: tem **menos** solutos do que o interior da célula'],
    ['isotonico', '**Isotónico**: tem a **mesma** concentração de solutos que o interior da célula'],
    ['hipertonico', '**Hipertónico**: tem **mais** solutos do que o interior da célula'],
  ];
  const LINHAS_MEIOS = MEIOS.map(([m, descricao]) => [descricao, AGUA[B.sentidoAgua(m)], estado('animal', m), estado('vegetal', m)]);

  // ---------- modelo de osmose em tecido vegetal (de Manual.biologia.modeloOsmose) ----------
  const CONCENTRACOES = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6];
  const LINHAS_MODELO = CONCENTRACOES.map((c) => {
    const dm = B.variacaoMassa(c, OSM.cIso, OSM.k);
    const meio = dm > 0 ? 'hipotónico' : dm < 0 ? 'hipertónico' : 'isotónico';
    return [dec(c), sinal(dm), meio];
  });

  // ---------- cores (de Manual.dadosBiologia.bandasCor e Manual.biologia.absorcaoPorBanda) ----------
  const BANDA = Object.fromEntries(D.bandasCor.map((b) => [b.nome, b]));
  const [MAIS, SEGUNDA, MENOS] = B.absorcaoPorBanda('pigmentos').map((b) => b.nome); // azul-violeta, vermelho, verde
  const nm = (nome) => BANDA[nome].de + '–' + BANDA[nome].ate + ' nm';

  Manual.registarTema('bg', {
    id: 'obtencao-materia',
    titulo: 'Obtenção de matéria',
    subtemas: [
      // ------------------------------------------------------------------ 4.1
      {
        id: 'heterotrofia',
        titulo: 'Ingestão, digestão e absorção',
        ae: [
          'Distinguir os processos de ingestão, de digestão (intracelular e extracelular) e absorção em seres vivos heterotróficos com diferente grau de complexidade (bactérias, fungos, protozoários, invertebrados, vertebrados).',
        ],
        minutos: 26,
        essencial: [
          {
            tipo: 'texto',
            texto: '**Heterotrofia e autotrofia.** Todos os seres vivos precisam de matéria orgânica. Os **autotróficos** fabricam-na a partir de matéria inorgânica (por fotossíntese ou por quimiossíntese). Os **heterotróficos** não a fabricam: obtêm-na de outros seres vivos ou dos seus restos, e para isso passam por três processos.',
          },
          {
            tipo: 'quadro',
            cabecalho: ['Processo', 'O que é'],
            linhas: [
              ['**Ingestão**', 'a entrada do alimento no organismo ou na célula'],
              ['**Digestão**', 'a degradação, por enzimas, das moléculas grandes do alimento em moléculas pequenas e solúveis, que a célula consegue absorver'],
              ['**Absorção**', 'a passagem dos nutrientes (as moléculas pequenas) para o interior das células e, nos animais, para o sangue'],
            ],
          },
          {
            tipo: 'texto',
            texto: 'O que não é digerido nem absorvido é eliminado (**egestão**). Quanto ao local, a digestão pode ser **intracelular** (dentro das células, em vacúolos digestivos onde se juntam enzimas dos lisossomas), **extracelular** (fora das células, numa cavidade ou num tubo digestivo, para onde as enzimas são libertadas) ou **extracorporal** (fora do corpo, quando o ser liberta as enzimas para o meio onde está o alimento, como as bactérias e os fungos).',
          },
          {
            tipo: 'texto',
            texto: '**Seres de complexidade crescente.** Do mais simples ao mais complexo:',
          },
          {
            tipo: 'quadro',
            cabecalho: ['Ser', 'Ingestão', 'Digestão', 'Absorção e sistema digestivo'],
            linhas: [
              ['**Bactéria** e **fungo**', 'não ingerem o alimento', '**extracorporal**: libertam enzimas para o meio, que degradam o alimento fora do corpo', 'absorvem os nutrientes pela membrana e pela parede; não têm sistema digestivo'],
              ['**Amiba** e **paramécia** (protozoários)', 'a amiba por fagocitose; a paramécia pelo citóstoma, uma «boca» da célula', '**intracelular**, num vacúolo digestivo', 'os nutrientes passam do vacúolo ao citoplasma; o que sobra sai por exocitose'],
              ['**Hidra**', 'pela boca, a única abertura', 'começa na cavidade (**extracelular**) e acaba dentro das células (**intracelular**)', '**cavidade gastrovascular** (por vezes chamada tubo digestivo incompleto), com uma só abertura e sem ânus'],
              ['**Planária**', 'pela boca (a única abertura), com a faringe que se projeta para fora', 'extracelular e intracelular', 'cavidade gastrovascular ramificada, sem ânus'],
              ['**Minhoca**', 'pela boca', '**extracelular**', '**tubo digestivo completo**, com boca e ânus e regiões especializadas (faringe, papo, moela e intestino)'],
              ['**Humano**', 'pela boca', '**extracelular**, com a ajuda de glândulas (salivares, fígado e pâncreas)', '**tubo digestivo completo**; a absorção faz-se sobretudo no intestino delgado'],
            ],
          },
          {
            tipo: 'esquema',
            id: 'fig-tubo-hidra',
            legenda: 'O sistema digestivo da hidra: toca na figura para separar as peças (boca, tentáculos e cavidade gastrovascular) e ler o papel de cada uma. Por vezes chama-se-lhe tubo digestivo incompleto: tem uma só abertura e não tem ânus.',
          },
          {
            tipo: 'esquema',
            id: 'fig-tubo-minhoca',
            legenda: 'O tubo digestivo completo da minhoca: toca na figura para separar as peças (boca, faringe, papo, moela, intestino e ânus) e ler o papel de cada uma.',
          },
          {
            tipo: 'esquema',
            id: 'fig-tubo-humano',
            legenda: 'O tubo digestivo completo do humano e as glândulas anexas: toca na figura para separar as peças (boca, esófago, estômago, fígado, pâncreas, intestino delgado, intestino grosso e ânus) e ler o papel de cada uma.',
          },
          {
            tipo: 'texto',
            texto: '**Evolução dos sistemas digestivos.** Os seres unicelulares digerem dentro da célula. Nos animais mais simples, como a hidra e a planária, a **cavidade gastrovascular** tem uma só abertura: o alimento entra e os resíduos saem pelo mesmo orifício, e a digestão só começa na cavidade e acaba dentro das células. No **tubo digestivo completo**, com boca e ânus, o alimento segue num só sentido e cada região tem a sua função (triturar, digerir, absorver, eliminar): pode ingerir-se alimento enquanto outro é digerido, e a digestão é só extracelular, mais rápida e eficiente.',
          },
          {
            tipo: 'texto',
            texto: '**Adaptações ao regime alimentar.** O tubo digestivo e os dentes dos animais adaptam-se ao que comem:',
          },
          {
            tipo: 'quadro',
            cabecalho: ['Regime', 'Dentes e tubo digestivo', 'Porquê'],
            linhas: [
              ['**Herbívoros**', 'incisivos cortantes e molares largos; intestino longo e, muitas vezes, um ceco desenvolvido com microrganismos', 'a celulose das plantas é difícil de digerir e precisa de mais tempo e da ajuda de microrganismos'],
              ['**Carnívoros**', 'caninos e dentes carniceiros afiados; tubo digestivo mais curto', 'a carne digere-se depressa e o alimento é rico em energia'],
              ['**Ruminantes** (a vaca)', 'estômago com quatro câmaras; o alimento volta à boca para ser mastigado outra vez (ruminação)', 'os microrganismos do rúmen digerem a celulose, e o último compartimento (abomaso) é o estômago que digere com enzimas'],
            ],
          },
          {
            tipo: 'texto',
            texto: '**Adaptações para a absorção.** O intestino delgado absorve os nutrientes numa superfície muito maior do que a do seu tubo liso: a parede tem **pregas**; as pregas têm **vilosidades** (pequenos «dedos»); e as células das vilosidades têm **microvilosidades** (prolongamentos da membrana plasmática). Cada nível multiplica a superfície de contacto com o alimento, por isso a absorção é mais rápida e completa; dentro de cada vilosidade há capilares sanguíneos e um vaso linfático, para onde passam os nutrientes.',
          },
          {
            tipo: 'texto',
            texto: '**Curiosidade.** Descobriram-se enzimas de bactérias capazes de digerir certos plásticos, como o PET.',
          },
          {
            tipo: 'erro-frequente',
            texto: 'A **digestão** (degradar o alimento) não é a **absorção** (passar os nutrientes para o interior das células). A **hidra** tem **cavidade gastrovascular** (por vezes chamada tubo digestivo incompleto), com uma só abertura; dos seres do quadro, só a minhoca e o humano têm **tubo digestivo completo**. A digestão intracelular não é só dos unicelulares: a hidra também a faz, no fim. E as bactérias e os fungos **não ingerem** o alimento: digerem-no fora do corpo e só depois absorvem os nutrientes.',
          },
        ],
        resumo: [
          'Heterotrofia: ingestão (entrada do alimento), digestão (degradação por enzimas) e absorção (passagem dos nutrientes para as células).',
          'Digestão intracelular (vacúolo digestivo, nos protozoários), extracelular (cavidade ou tubo digestivo) e extracorporal (bactérias e fungos, que não ingerem).',
          'Hidra e planária: cavidade gastrovascular, com uma só abertura; minhoca e humano: tubo digestivo completo, com boca e ânus.',
          'Herbívoros, carnívoros e ruminantes têm dentes e tubo digestivo adaptados ao alimento.',
          'Pregas, vilosidades e microvilosidades aumentam a superfície de absorção do intestino delgado.',
        ],
        quiz: (() => {
          const o1 = [
            'Extracelular, numa cavidade fora das células do corpo.',
            'Intracelular, dentro de um vacúolo digestivo da célula.',
            'Extracorporal, com enzimas libertadas para o meio.',
          ];
          const o3 = [
            'Um ânus, por onde saem os resíduos não digeridos.',
            'Digestão extracelular, que a hidra não faz.',
            'Digestão intracelular, que a hidra não faz.',
          ];
          const o4 = [
            'Porque a carne das presas é difícil de digerir e precisa de muito mais tempo.',
            'Porque a celulose é difícil de digerir e precisa de mais tempo.',
            'Porque os herbívoros comem poucas vezes e precisam de guardar alimento.',
          ];
          const o5 = [
            'Aumentar a superfície de contacto para a absorção dos nutrientes.',
            'Produzir a bílis que emulsiona os lípidos do alimento.',
            'Triturar o alimento antes de ele ser digerido pelas enzimas.',
          ];
          return [
            {
              id: 'heterotrofia-q01',
              tipo: 'escolha',
              enunciado: 'Uma amiba envolve uma bactéria com pseudópodes e esta fica num compartimento da célula onde as enzimas a degradam. De que tipo é esta digestão?',
              opcoes: o1,
              correta: 1,
              explicacao: 'A bactéria foi ingerida e é degradada dentro da própria célula, num vacúolo digestivo: é digestão intracelular.',
              errosTipicos: [
                erroOpcao({ codigo: 'digestao_intracelular_como_extracelular' }, o1, 0, 'A digestão extracelular faz-se fora das células, numa cavidade ou num tubo; a da amiba faz-se dentro da célula, no vacúolo digestivo.'),
                erroOpcao({ codigo: 'digestao_intracelular_como_extracorporal' }, o1, 2, 'A digestão extracorporal é a das bactérias e dos fungos, que não ingerem; a amiba ingere a presa e digere-a no vacúolo digestivo.'),
              ],
            },
            {
              id: 'heterotrofia-q02',
              tipo: 'vf',
              enunciado: 'O sistema digestivo da hidra é um tubo completo, com boca e ânus.',
              correta: false,
              explicacao: 'A hidra tem uma cavidade gastrovascular com uma só abertura, a boca: o alimento entra e os resíduos saem pelo mesmo orifício. Dos seres do quadro, só a minhoca e o humano têm tubo digestivo completo.',
              errosTipicos: [
                { codigo: 'cavidade_gastrovascular_como_tubo_completo', explicacao: 'A hidra tem uma cavidade gastrovascular com uma só abertura e não tem ânus; por isso o seu sistema digestivo é uma cavidade (por vezes chamada tubo digestivo incompleto) e não um tubo completo.' },
              ],
            },
            {
              id: 'heterotrofia-q03',
              tipo: 'escolha',
              enunciado: 'O que tem a minhoca, e não tem a hidra, no seu sistema digestivo?',
              opcoes: o3,
              correta: 0,
              explicacao: 'A minhoca tem um tubo digestivo completo: o alimento entra pela boca e os resíduos saem pelo ânus. A hidra tem só uma abertura.',
              errosTipicos: [
                erroOpcao({ codigo: 'extracelular_como_exclusiva_da_minhoca' }, o3, 1, 'A hidra também faz digestão extracelular, na cavidade gastrovascular; o que a minhoca tem a mais é o ânus.'),
                erroOpcao({ codigo: 'intracelular_como_exclusiva_da_minhoca' }, o3, 2, 'A hidra também faz digestão intracelular, dentro das células; o que a minhoca tem a mais é o ânus.'),
              ],
            },
            {
              id: 'heterotrofia-q04',
              tipo: 'escolha',
              enunciado: 'Porque é que o tubo digestivo dos herbívoros costuma ser mais longo do que o dos carnívoros?',
              opcoes: o4,
              correta: 1,
              explicacao: 'A celulose das plantas é difícil de digerir: o alimento demora mais, muitas vezes com a ajuda de microrganismos, e o tubo é mais longo. A carne digere-se mais depressa.',
              errosTipicos: [
                erroOpcao({ codigo: 'carne_mais_dificil_de_digerir_que_a_celulose' }, o4, 0, 'A carne digere-se depressa; é a celulose das plantas que é difícil de digerir e precisa de mais tempo.'),
                erroOpcao({ codigo: 'herbivoros_comem_poucas_vezes' }, o4, 2, 'Os herbívoros comem muitas vezes e em grande quantidade; o tubo é mais longo por causa da celulose, que demora a digerir.'),
              ],
            },
            {
              id: 'heterotrofia-q05',
              tipo: 'escolha',
              enunciado: 'Qual é a função das pregas, das vilosidades e das microvilosidades do intestino delgado?',
              opcoes: o5,
              correta: 0,
              explicacao: 'Cada nível multiplica a superfície de contacto com o alimento, e por isso a absorção dos nutrientes é mais rápida e completa.',
              errosTipicos: [
                erroOpcao({ codigo: 'vilosidades_como_produtoras_de_bilis' }, o5, 1, 'A bílis é produzida pelo fígado; as vilosidades servem para aumentar a superfície de absorção.'),
                erroOpcao({ codigo: 'vilosidades_como_digestao_mecanica' }, o5, 2, 'Quem tritura o alimento são os dentes, a moela e os movimentos do tubo; as vilosidades aumentam a superfície de absorção.'),
              ],
            },
            {
              id: 'heterotrofia-q06',
              tipo: 'vf',
              enunciado: 'Nas bactérias e nos fungos a digestão é extracorporal: as enzimas são libertadas para o meio e só depois os nutrientes são absorvidos.',
              correta: true,
              explicacao: 'Estes seres não ingerem o alimento: libertam enzimas para o meio, que o digerem fora do corpo, e absorvem depois os nutrientes pela membrana.',
              errosTipicos: [
                { codigo: 'bacterias_e_fungos_ingerem_o_alimento', explicacao: 'As bactérias e os fungos não ingerem o alimento: libertam enzimas para o meio e absorvem depois os nutrientes. É a digestão extracorporal.' },
              ],
            },
          ];
        })(),
      },
      // ------------------------------------------------------------------ 4.1
      {
        id: 'membrana-transportes',
        titulo: 'Membrana e transportes',
        ae: [
          'Interpretar o modelo de membrana celular (mosaico fluido) com base na organização e características das biomoléculas constituintes.',
          'Relacionar processos transmembranares (ativos e passivos) com requisitos de obtenção de matéria e de integridade celular.',
          'Planificar e realizar atividades laboratoriais/experimentais sobre difusão/osmose, problematizando, formulando hipóteses e avaliando criticamente procedimentos e resultados.',
          'Aplicar conceitos de transporte transmembranar (transporte ativo, difusão, exocitose e endocitose) em processos fisiológicos do tubo digestivo - secreção de enzimas e absorção intestinal.',
          'Integrar processos transmembranares e funções de organelos celulares (retículo endoplasmático, complexo de Golgi, lisossoma, vacúolo digestivo) para explicar processos fisiológicos.',
        ],
        minutos: 44,
        essencial: [
          {
            tipo: 'texto',
            texto: '**Modelo do mosaico fluido.** A membrana plasmática, com ' + MEM + ' nm de espessura, é uma **bicamada de fosfolípidos** com proteínas. Cada fosfolípido é **anfipático**: a **cabeça**, com o grupo fosfato, é **hidrofílica** (atrai a água), e as duas **caudas**, de ácidos gordos, são **hidrofóbicas** (fogem da água). Por isso as cabeças ficam viradas para os meios aquosos, dentro e fora da célula, e as caudas escondem-se no interior da bicamada.',
          },
          {
            tipo: 'texto',
            texto: 'Entre os fosfolípidos há **proteínas**: as **integrais** atravessam a bicamada de lado a lado, e as **periféricas** ficam ligadas a uma das faces. Nas membranas animais o **colesterol** intercala-se entre os fosfolípidos e regula a fluidez. Na face externa, cadeias de glícidos ligadas a lípidos e a proteínas formam o **glicocálix**, que faz o reconhecimento entre células. O modelo chama-se **mosaico** porque as proteínas se espalham entre os lípidos, e **fluido** porque os fosfolípidos e muitas proteínas se movem na bicamada. A membrana é **seletivamente permeável**: deixa passar umas substâncias e outras não.',
          },
          {
            tipo: 'esquema',
            id: 'fig-mosaico-fluido',
            legenda: 'O modelo do mosaico fluido: toca na figura para separar as peças (cabeça hidrofílica, caudas hidrofóbicas, proteínas integral e periférica, colesterol, glicolípido, glicoproteína e proteína de canal) e ler o papel de cada uma.',
          },
          {
            tipo: 'texto',
            texto: '**Transportes através da membrana.** A célula tem de obter matéria e, ao mesmo tempo, manter a sua integridade (o seu meio interno estável). Por isso a membrana controla o que entra e o que sai. Quanto à energia, há dois grupos: no **transporte passivo** a substância move-se **a favor do gradiente de concentração** (da zona mais concentrada para a menos concentrada), **sem gasto de energia**; no **transporte ativo** move-se **contra o gradiente**, com **gasto de energia** (ATP).',
          },
          {
            tipo: 'quadro',
            cabecalho: ['Transporte', 'Como é', 'Exemplo'],
            linhas: [
              ['**Difusão simples**', 'passivo: moléculas pequenas e apolares atravessam a bicamada, a favor do gradiente', 'O₂ e CO₂; ácidos gordos'],
              ['**Difusão facilitada**', 'passivo: proteínas de canal ou transportadoras deixam passar iões e moléculas polares, a favor do gradiente, sem gasto de energia', 'glicose; iões como o K⁺'],
              ['**Osmose**', 'passivo: difusão da água através da membrana, do meio com menos solutos para o meio com mais solutos', 'a água a entrar numa célula em meio hipotónico'],
              ['**Transporte ativo**', 'proteínas transportadoras gastam ATP e movem a substância contra o gradiente', 'a bomba de Na⁺/K⁺: expulsa Na⁺ e faz entrar K⁺'],
              ['**Endocitose**', 'a membrana envolve a substância e forma uma vesícula que entra na célula, com gasto de energia: **fagocitose** (partículas sólidas) e **pinocitose** (gotas de líquido)', 'a amiba que ingere uma bactéria'],
              ['**Exocitose**', 'uma vesícula funde-se com a membrana e liberta o conteúdo para o exterior, com gasto de energia', 'a secreção de enzimas digestivas'],
            ],
          },
          {
            tipo: 'texto',
            texto: '**Osmose e o estado da célula.** Os termos «hipotónico», «isotónico» e «hipertónico» dizem sempre o **meio exterior em relação ao interior da célula**, nunca a célula. A água segue por osmose para o lado com mais solutos, e o estado da célula depende do tipo de célula (a vegetal tem parede celulósica, a animal não):',
          },
          {
            tipo: 'quadro',
            cabecalho: ['Meio exterior', 'Água', 'Célula animal', 'Célula vegetal'],
            linhas: LINHAS_MEIOS,
          },
          {
            tipo: 'esquema',
            id: 'bg-osmose',
            opcoes: { tipo: 'animal', meio: 'hipotonico' },
            legenda: 'Põe uma célula animal ou vegetal em meio hipotónico, isotónico ou hipertónico: vê o movimento da água e o estado da célula. A parede da célula vegetal segura-a quando a água entra (túrgida); a animal, sem parede, pode rebentar (lise).',
          },
          {
            tipo: 'texto',
            texto: '**Atividade prática: osmose em células vegetais (planificar e realizar).** Problema: como varia a massa de um tecido vegetal quando está em soluções de concentrações diferentes? **Hipótese:** em soluções mais concentradas do que o interior das células a massa diminui (a água sai); em soluções menos concentradas aumenta (a água entra); no ponto isotónico não varia.',
          },
          ...[
            '**Variáveis.** A **variável independente** é a concentração de sacarose do meio. A **variável dependente** é a variação percentual de massa dos cilindros: (massa final − massa inicial) ÷ massa inicial × 100. As **variáveis controladas** são o tecido (a mesma batata ou cenoura), a forma e o tamanho dos cilindros, o volume de solução, a temperatura, o tempo de imersão e o modo de secar os cilindros antes de pesar.',
            '**Controlo.** Um cilindro em água destilada (concentração 0), e réplicas de cada concentração para fazer a média.',
            '**Procedimento.** 1) Corta cilindros do mesmo tamanho com um furador. 2) Pesa cada um. 3) Mete-os em soluções de sacarose de concentrações diferentes (por exemplo 0; 0,1; 0,2; 0,3; 0,4; 0,5 mol/dm³) durante o mesmo tempo. 4) Tira-os, seca-os à superfície com papel de filtro e pesa-os. 5) Calcula a variação de massa e faz o gráfico da variação contra a concentração.',
            '**Resultados.** Variação positiva: a água entrou e o meio era hipotónico. Variação negativa: a água saiu e o meio era hipertónico. O **ponto isotónico** é a concentração em que a variação é nula, e lê-se no gráfico ou por interpolação. Avalia criticamente: quais as fontes de erro (água por secar, tempos diferentes) e como as reduzir.',
          ].map((texto) => ({ tipo: 'texto', texto })),
          {
            tipo: 'texto',
            texto: 'Resultados típicos de tecido vegetal (batata ou cenoura), modelo linear, não são medições: o ponto isotónico real fica entre ' + ISO + ' mol/dm³, conforme o tecido. Este gráfico e estes números são só para o tecido vegetal; nas células animais a osmose fica qualitativa (lise, normal ou enrugada).',
          },
          {
            tipo: 'quadro',
            cabecalho: ['Sacarose (mol/dm³)', 'Variação de massa (%)', 'Meio em relação ao tecido'],
            linhas: LINHAS_MODELO,
          },
          {
            tipo: 'esquema',
            id: 'bg-osmose',
            opcoes: { tipo: 'vegetal', meio: 'hipertonico' },
            legenda: 'O mesmo esquema com tecido vegetal: além do estado da célula, mostra o gráfico da variação de massa contra a concentração de sacarose, com o ponto isotónico. O gráfico é um modelo, não são medições.',
          },
          {
            tipo: 'exemplo',
            enunciado: 'Numa atividade com cilindros de batata em soluções de sacarose (tecido vegetal, modelo linear), a massa variou +4,5 % em 0,2 mol/dm³ e −1,5 % em 0,3 mol/dm³. Qual é a concentração isotónica, em mol/dm³?',
            resolucao: [
              'A variação muda de sinal entre 0,2 e 0,3 mol/dm³: é aí que a variação é nula.',
              'Por interpolação: 0,2 + 0,1 × 4,5 ÷ (4,5 + 1,5) = 0,2 + 0,075 = **0,275 mol/dm³**.',
            ],
            resultado: 0.275,
            verificar: () => B.pontoIsotonico([{ c: 0.2, dm: 4.5 }, { c: 0.3, dm: -1.5 }]),
          },
          {
            tipo: 'texto',
            texto: '**Sistema endomembranar.** Os organelos membranares do citoplasma trocam material entre si por **vesículas**. O **retículo endoplasmático rugoso** (com ribossomas) fabrica as proteínas que a célula vai secretar; o **complexo de Golgi** modifica-as, empacota-as e distribui-as; os **lisossomas** são vesículas do Golgi com enzimas que digerem; e o **vacúolo digestivo** forma-se quando uma vesícula de endocitose (a fagocitose) se funde com lisossomas, para a digestão intracelular.',
          },
          {
            tipo: 'texto',
            texto: '**Via de secreção das enzimas digestivas.** Uma célula do pâncreas, por exemplo, fabrica enzimas digestivas pela via: retículo endoplasmático rugoso → complexo de Golgi → vesícula de secreção → exocitose. A vesícula funde-se com a membrana plasmática e liberta as enzimas para fora da célula, para o intestino delgado. A endocitose faz o caminho inverso: a fagocitose traz partículas para dentro da célula, para o vacúolo digestivo.',
          },
          {
            tipo: 'texto',
            texto: '**Aplicação ao tubo digestivo: absorção intestinal.** As moléculas pequenas da digestão atravessam a membrana das células do intestino delgado de formas diferentes: a água, por osmose; os ácidos gordos, por difusão simples; a glicose e os aminoácidos, por difusão facilitada (se estão mais concentrados no intestino) ou por transporte ativo (para os absorver todos, mesmo quando estão menos concentrados do que nas células). O transporte ativo gasta energia (ATP), e por isso as células da absorção têm muitas mitocôndrias.',
          },
          {
            tipo: 'texto',
            texto: '**Impulso nervoso (só o essencial).** Num neurónio em repouso, a **bomba de Na⁺/K⁺** (transporte ativo) mantém mais Na⁺ fora e mais K⁺ dentro, e o interior fica negativo em relação ao exterior. Um estímulo abre **canais de Na⁺**: o Na⁺ entra por difusão facilitada, o interior fica positivo e o impulso começa. Depois abrem-se **canais de K⁺**: o K⁺ sai, também por difusão facilitada, e o interior volta a ficar negativo. A bomba restabelece as concentrações iniciais.',
          },
          {
            tipo: 'texto',
            texto: '**Cotransporte de sacarose e H⁺ (só o essencial).** Nas plantas, para pôr a sacarose nos tubos que a levam pela planta, as células usam uma **bomba de protões**, que gasta ATP e expulsa H⁺ (transporte ativo), criando um gradiente de H⁺. Uma proteína de cotransporte leva então a **sacarose** para dentro da célula ao mesmo tempo que o **H⁺** volta a entrar a favor do gradiente: a sacarose entra contra o seu gradiente, com a energia do gradiente de H⁺.',
          },
          {
            tipo: 'erro-frequente',
            texto: 'O **meio** é que é hipotónico, isotónico ou hipertónico, em relação ao interior da célula, e a água vai para o lado com **mais solutos**. A célula **animal** não plasmolisa (não tem parede): fica enrugada em meio hipertónico e sofre lise em meio hipotónico. Na **difusão facilitada** a substância usa uma proteína da membrana, mas o transporte continua **passivo**, sem gasto de energia; a **bomba de Na⁺/K⁺**, por exemplo, é transporte **ativo**. A secreção é por **exocitose**, não por endocitose.',
          },
        ],
        resumo: [
          'Mosaico fluido: bicamada de fosfolípidos anfipáticos com proteínas integrais e periféricas, colesterol e glicocálix.',
          'Transporte passivo (difusão simples, difusão facilitada, osmose): a favor do gradiente, sem energia. Transporte ativo (bomba de Na⁺/K⁺): contra o gradiente, com ATP.',
          'Osmose: o meio é hipotónico, isotónico ou hipertónico em relação ao interior da célula; a animal sofre lise ou fica enrugada, a vegetal fica túrgida, flácida ou plasmolisada.',
          'Atividade de osmose: variável independente (concentração), dependente (variação de massa) e controladas; o ponto isotónico é onde a variação é nula.',
          'Endocitose (fagocitose e pinocitose) e exocitose usam vesículas; a secreção de enzimas segue RE → complexo de Golgi → vesícula → exocitose.',
          'Impulso nervoso (bomba e canais) e cotransporte sacarose/H⁺ ficam no essencial.',
        ],
        quiz: (() => {
          const o1 = [
            'Endocitose, com a formação de uma vesícula na membrana.',
            'Transporte ativo, com gasto de ATP e contra o gradiente.',
            'Difusão simples, através dos fosfolípidos da bicamada.',
            'Difusão facilitada, um transporte passivo com proteínas.',
          ];
          const o2 = [
            'A água sai da célula, que fica ' + estado('animal', 'hipertonico') + '.',
            'A água entra na célula, que sofre ' + estado('animal', 'hipotonico') + '.',
            'A água sai da célula, que fica ' + estado('vegetal', 'hipertonico') + '.',
            'A água entra na célula, que fica ' + estado('vegetal', 'hipotonico') + '.',
          ];
          const o4 = [
            'Retículo endoplasmático → lisossoma → complexo de Golgi → exocitose.',
            'Retículo endoplasmático → complexo de Golgi → vesícula de secreção → exocitose.',
            'Complexo de Golgi → retículo endoplasmático → vesícula de secreção → exocitose.',
            'Retículo endoplasmático → complexo de Golgi → vesícula de secreção → endocitose.',
          ];
          return [
            {
              id: 'membrana-transportes-q01',
              tipo: 'escolha',
              enunciado: 'A glicose entra numa célula através de uma proteína da membrana, a favor do gradiente de concentração e sem gasto de energia. Que transporte é este?',
              opcoes: o1,
              correta: 3,
              explicacao: 'A glicose é polar e passa por uma proteína da membrana, a favor do gradiente e sem gasto de energia: é difusão facilitada, um transporte passivo.',
              errosTipicos: [
                erroOpcao({ codigo: 'difusao_facilitada_como_endocitose' }, o1, 0, 'Na endocitose a membrana envolve a substância numa vesícula, com gasto de energia; a glicose passa por uma proteína, sem gasto de energia.'),
                erroOpcao({ codigo: 'difusao_facilitada_como_transporte_ativo' }, o1, 1, 'O transporte ativo gasta ATP e vai contra o gradiente; aqui a glicose segue a favor do gradiente e sem gasto de energia, por isso é passivo.'),
                erroOpcao({ codigo: 'difusao_facilitada_como_difusao_simples' }, o1, 2, 'Na difusão simples a substância atravessa os fosfolípidos sem ajuda; a glicose é polar e precisa de uma proteína da membrana.'),
              ],
            },
            {
              id: 'membrana-transportes-q02',
              tipo: 'escolha',
              enunciado: 'Uma célula animal é colocada num meio hipertónico. O que acontece?',
              opcoes: o2,
              correta: 0,
              explicacao: 'O meio exterior tem mais solutos do que o interior: a água sai da célula por osmose e a célula animal fica ' + estado('animal', 'hipertonico') + '.',
              errosTipicos: [
                erroOpcao({ codigo: 'animal_em_meio_hipertonico_com_lise' }, o2, 1, 'A lise acontece em meio hipotónico, quando a água entra; em meio hipertónico a água sai da célula.'),
                erroOpcao({ codigo: 'animal_em_meio_hipertonico_plasmolisada' }, o2, 2, 'A plasmólise é da célula vegetal, que tem parede; a célula animal fica ' + estado('animal', 'hipertonico') + '.'),
                erroOpcao({ codigo: 'animal_em_meio_hipertonico_turgida' }, o2, 3, 'A turgescência é da célula vegetal em meio hipotónico, quando a água entra; em meio hipertónico a água sai.'),
              ],
            },
            {
              id: 'membrana-transportes-q03',
              tipo: 'numerica',
              enunciado: 'Num ensaio com cilindros de cenoura (tecido vegetal, modelo linear), a massa variou +12 % numa solução de sacarose de 0,10 mol/dm³ e −6 % numa de 0,40 mol/dm³. Por interpolação linear, qual é a concentração isotónica?',
              resposta: 0.3,
              unidade: 'mol/dm³',
              resolucao: [
                'A variação passa de +12 % para −6 %: o ponto isotónico (variação nula) está entre 0,10 e 0,40 mol/dm³.',
                'A variação total é 12 − (−6) = 18 pontos percentuais, em 0,30 mol/dm³ de diferença de concentração.',
                'Desde 0,10 até à variação nula: 12 ÷ 18 × 0,30 = 0,20 mol/dm³.',
                'Concentração isotónica: 0,10 + 0,20 = **0,30 mol/dm³**.',
              ],
              verificar: () => B.pontoIsotonico([{ c: 0.1, dm: 12 }, { c: 0.4, dm: -6 }]),
              errosTipicos: [
                { codigo: 'media_das_concentracoes_em_vez_de_interpolar', valor: 0.25, explicacao: 'Respondeste 0,25 mol/dm³: fizeste a média de 0,10 e 0,40. A média só dá o ponto isotónico se as variações forem simétricas; aqui são +12 % e −6 %, e é preciso interpolar.' },
                { codigo: 'concentracao_de_menor_variacao_como_isotonica', valor: 0.4, explicacao: 'Respondeste 0,40 mol/dm³: escolheste a concentração em que a massa varia menos (−6 %). Essa só está mais perto do ponto isotónico, que é onde a variação é nula e se obtém por interpolação.' },
              ],
            },
            {
              id: 'membrana-transportes-q04',
              tipo: 'escolha',
              enunciado: 'Qual é a via seguida por uma enzima digestiva até ser libertada pela célula do pâncreas?',
              opcoes: o4,
              correta: 1,
              explicacao: 'A enzima é fabricada no retículo endoplasmático rugoso, passa ao complexo de Golgi, segue numa vesícula de secreção e sai da célula por exocitose.',
              errosTipicos: [
                erroOpcao({ codigo: 'lisossoma_na_via_de_secrecao' }, o4, 0, 'Os lisossomas guardam enzimas para a digestão dentro da célula; a via de secreção passa do retículo endoplasmático para o complexo de Golgi e para uma vesícula.'),
                erroOpcao({ codigo: 'trocou_re_com_golgi_na_secrecao' }, o4, 2, 'A ordem está trocada: a enzima é fabricada primeiro no retículo endoplasmático rugoso e só depois segue para o complexo de Golgi.'),
                erroOpcao({ codigo: 'saida_por_endocitose' }, o4, 3, 'A endocitose traz substâncias para dentro da célula; a secreção para o exterior faz-se por exocitose.'),
              ],
            },
            {
              id: 'membrana-transportes-q05',
              tipo: 'vf',
              enunciado: 'A bomba de Na⁺/K⁺ é um transporte ativo: move iões contra o gradiente de concentração, com gasto de energia (ATP).',
              correta: true,
              explicacao: 'A bomba de Na⁺/K⁺ gasta ATP para mover o Na⁺ e o K⁺ contra o gradiente de concentração: é transporte ativo.',
              errosTipicos: [
                { codigo: 'bomba_de_na_k_como_transporte_passivo', explicacao: 'A bomba de Na⁺/K⁺ move iões contra o gradiente e gasta ATP; por isso é transporte ativo, não passivo.' },
              ],
            },
            {
              id: 'membrana-transportes-q06',
              tipo: 'vf',
              enunciado: 'Em meio hipertónico a água entra numa célula vegetal, que fica ' + estado('vegetal', 'hipotonico') + '.',
              correta: false,
              explicacao: 'Em meio hipertónico (mais solutos fora do que dentro) a água sai e a célula vegetal fica ' + estado('vegetal', 'hipertonico') + '. É em meio hipotónico que a água entra e a célula fica ' + estado('vegetal', 'hipotonico') + '.',
              errosTipicos: [
                { codigo: 'hipertonico_como_hipotonico_na_celula_vegetal', explicacao: 'Trocaste os dois meios: em meio hipertónico a água sai e a célula vegetal fica ' + estado('vegetal', 'hipertonico') + '; é em meio hipotónico que a água entra e a célula fica ' + estado('vegetal', 'hipotonico') + '.' },
              ],
            },
          ];
        })(),
      },
      // ------------------------------------------------------------------ 4.2
      {
        id: 'fotossintese',
        titulo: 'Fotossíntese e quimiossíntese',
        ae: [
          'Reconhecer a importância da fotossíntese para os seres vivos e para o equilíbrio dos ecossistemas, compreendendo o seu papel na formação de biomassa, na libertação de oxigénio e na regulação do ciclo do carbono.',
          'Identificar as fases da fotossíntese (fase fotoquímica e fase química) e explicar as principais reações químicas a elas associadas (produção de glicose e libertação de oxigénio, utilização de CO₂ e H₂O, reações de oxidação/redução e de fosforilação/desfosforilação).',
          'Efetuar o balanço dos produtos das fases química e fotoquímica.',
          'Comparar a fotossíntese com a quimiossíntese, identificando diferenças e semelhanças entre os dois processos.',
          'Interpretar dados experimentais sobre fotossíntese (por exemplo: espetro de absorção dos pigmentos, variáveis que afetam a taxa fotossintética), mobilizando conhecimentos de Química(energia dos eletrões nos átomos, processos exoenergéticos e endoenergéticos).',
        ],
        minutos: 46,
        essencial: [
          {
            tipo: 'texto',
            texto: '**Importância da fotossíntese.** Os seres fotossintéticos transformam a energia da luz em energia química, guardada na matéria orgânica. Por isso a fotossíntese **forma biomassa** (a base de quase todas as cadeias alimentares), **liberta O₂** (que os seres vivos usam na respiração) e **regula o ciclo do carbono**, porque retira CO₂ da atmosfera e fixa o carbono em matéria orgânica. É o que mantém o equilíbrio dos ecossistemas.',
          },
          {
            tipo: 'texto',
            texto: '**Equação global.** ' + POR.co2 + ' CO₂ + ' + POR.h2o + ' H₂O → C₆H₁₂O₆ + ' + POR.o2 + ' O₂ + ' + POR.h2oProduzida + ' H₂O. A água surge nos dois lados: gastam-se ' + POR.h2o + ' H₂O na fase fotoquímica e formam-se ' + POR.h2oProduzida + ' H₂O na fase química (no saldo, ' + (POR.h2o - POR.h2oProduzida) + ' H₂O por glicose).',
          },
          {
            tipo: 'texto',
            texto: '**Cloroplasto.** A fotossíntese faz-se nos **cloroplastos**, rodeados por duas membranas. No interior há um fluido, o **estroma**, e um sistema de sacos achatados, os **tilacoides**, empilhados em **granas**. Os pigmentos fotossintéticos ficam nas membranas dos tilacoides, onde se faz a **fase fotoquímica**; no estroma faz-se a **fase química**.',
          },
          {
            tipo: 'esquema',
            id: 'fig-cloroplasto',
            legenda: 'Um cloroplasto: toca na figura para separar as peças (membranas externa e interna, estroma, tilacoide, granum, lamela, DNA e ribossomas, amido) e ver onde ocorre cada fase: a fotoquímica nos tilacoides e a química no estroma.',
          },
          {
            tipo: 'texto',
            texto: '**Pigmentos e espetros.** Os pigmentos são as **clorofilas** (a e b) e os **carotenoides**. O **espetro de absorção** de um pigmento mostra quanta luz absorve a cada comprimento de onda. O **espetro de ação** mostra a **eficácia** de cada comprimento de onda na fotossíntese (a taxa de fotossíntese que produz), e não a absorção. Nas curvas do esquema (um modelo), as clorofilas absorvem sobretudo as bandas **' + MAIS + '** (' + nm(MAIS) + ') e **' + SEGUNDA + '** (' + nm(SEGUNDA) + ', que inclui o laranja), os carotenoides absorvem sobretudo a banda **' + MAIS + '**, e, em média, no conjunto dos pigmentos, a banda **' + MENOS + '** (' + nm(MENOS) + ', que inclui o amarelo) é a menos absorvida. Como a luz verde é a menos absorvida em média, no conjunto dos pigmentos, a folha reflete-a e parece-nos verde.',
          },
          {
            tipo: 'esquema',
            id: 'bg-taxa-fotossintese',
            opcoes: { separador: 'espetro' },
            legenda: 'No separador «Espetro»: a absorção das clorofilas a e b e dos carotenoides contra o comprimento de onda, com o espetro de ação por cima (a eficácia de cada cor, não a absorção). As curvas são um modelo, não medições.',
          },
          {
            tipo: 'texto',
            texto: '**Experiência de Engelmann.** Engelmann iluminou uma alga filamentosa com a luz decomposta por um prisma e juntou-lhe bactérias que precisam de O₂. As bactérias concentraram-se nas zonas iluminadas com azul-violeta e vermelho, onde se libertava mais O₂: são as cores mais eficazes na fotossíntese, e a curva obtida é o espetro de ação.',
          },
          {
            tipo: 'texto',
            texto: '**Fase fotoquímica** (nos tilacoides, precisa de luz). Os pigmentos absorvem a luz e os seus eletrões passam a um nível de energia mais alto. Esta energia permite três coisas: **(1)** a **fotólise da água**, 2 H₂O → O₂ + 4 H⁺ + 4 e⁻, que liberta o **O₂** (o O₂ vem da água, não do CO₂); **(2)** a **redução** do NADP⁺ a **NADPH** (o NADP⁺ ganha eletrões e H⁺); **(3)** a **fosforilação** do ADP, ADP + Pi → **ATP**, que guarda a energia numa molécula que a célula usa. Os produtos são o O₂, o ATP e o NADPH.',
          },
          {
            tipo: 'texto',
            texto: '**Fase química** (no estroma, ciclo de Calvin). No estroma, a fase química não precisa de luz diretamente, mas depende dos produtos da fase fotoquímica: o ATP e o NADPH. O CO₂ é **fixado** em compostos orgânicos; o **ATP** é **desfosforilado** (ATP → ADP + Pi) e liberta a energia de que as reações precisam; o **NADPH** é **oxidado** (cede eletrões e H⁺, e volta a NADP⁺), e fornece o poder redutor. O resultado é a **glicose**. O ADP, o Pi e o NADP⁺ voltam à fase fotoquímica. Sem luz, faltam ATP e NADPH e a fase química para; não é uma fase que se faz «só no escuro».',
          },
          {
            tipo: 'esquema',
            id: 'bg-fotossintese-fases',
            legenda: 'As duas fases ligadas por ATP, NADPH, ADP, Pi e NADP⁺: desliga a luz ou o CO₂ e vê o que se acumula e o que se esgota. Sem luz faltam ATP e NADPH e a fixação de CO₂ para.',
          },
          {
            tipo: 'texto',
            texto: '**Balanço.** Por cada molécula de glicose formada, a fase química fixa **' + POR.co2 + ' CO₂** e gasta **' + POR.atp + ' ATP** e **' + POR.nadph + ' NADPH**; a fotólise liberta **' + POR.o2 + ' O₂**. Para n glicoses, multiplicam-se estes valores por n.',
          },
          {
            tipo: 'exemplo',
            enunciado: 'Quantos ATP e NADPH gasta a fase química para formar 4 moléculas de glicose? Quantos CO₂ fixa?',
            resolucao: [
              'Por glicose: ' + POR.co2 + ' CO₂, ' + POR.atp + ' ATP e ' + POR.nadph + ' NADPH.',
              'ATP: 4 × ' + POR.atp + ' = **' + 4 * POR.atp + '**.',
              'NADPH: 4 × ' + POR.nadph + ' = ' + 4 * POR.nadph + '. CO₂: 4 × ' + POR.co2 + ' = ' + 4 * POR.co2 + '.',
            ],
            resultado: 72,
            verificar: () => B.balancoFotossintese(4).atp,
          },
          {
            tipo: 'texto',
            texto: '**Como evoluiu o conhecimento.** Três experiências esclareceram a fotossíntese:',
          },
          {
            tipo: 'quadro',
            cabecalho: ['Experiência', 'O que se fez', 'O que mostrou'],
            linhas: [
              ['**Reação de Hill** (1937)', 'cloroplastos isolados, com luz e um aceitador de eletrões (que faz o papel do NADP⁺), sem CO₂', 'liberta-se O₂ sem CO₂: o O₂ não vem do CO₂, e a luz, a água e um aceitador de eletrões (o NADP⁺ ou um aceitador artificial) bastam para libertar O₂'],
              ['**¹⁸O** (Ruben e Kamen, 1941)', 'algas com água marcada (H₂¹⁸O) ou com CO₂ marcado (C¹⁸O₂)', 'só com a água marcada o O₂ libertado tem ¹⁸O: o O₂ vem da água'],
              ['**Calvin** (décadas de 1940 e 1950)', 'algas com ¹⁴CO₂, paradas ao fim de pouco tempo, para ver que compostos ficavam com ¹⁴C', 'seguiu-se o carbono do CO₂ até à glicose e identificou-se o ciclo de Calvin'],
            ],
          },
          {
            tipo: 'texto',
            texto: '**Fatores limitantes.** A taxa de fotossíntese depende da **luz**, do **CO₂** e da **temperatura**. O fator limitante é o que está mais longe do valor necessário: aproximá-lo desse valor (mais luz ou CO₂; temperatura mais perto da ótima) faz subir a taxa. No modelo do esquema, a taxa sobe com a luz (que limita no troço inicial) e depois fica num **patamar**, onde a luz já não limita. À **temperatura ótima** do modelo (' + FAT.tOtima + ' °C) o patamar é limitado pelo **CO₂**, e não pela temperatura: com ' + dec(FAT.co2.baixo) + ' % de CO₂ é mais baixo do que com ' + dec(FAT.co2.alto) + ' %. A ' + FAT.temperaturas.baixa + ' °C, com ' + dec(FAT.co2.alto) + ' % de CO₂, é a **temperatura** que limita o patamar.',
          },
          {
            tipo: 'esquema',
            id: 'bg-taxa-fotossintese',
            legenda: 'No separador «Fatores»: a taxa contra a intensidade luminosa, com dois teores de CO₂ ou duas temperaturas, e o fator limitante em cada troço (a luz a subir, o CO₂ ou a temperatura no patamar). As curvas são um modelo, não medições.',
          },
          {
            tipo: 'texto',
            texto: '**Quimiossíntese.** Alguns seres (certas bactérias e arqueias, por exemplo as de fontes hidrotermais) também são autotróficos, mas **sem luz**: obtêm a energia da **oxidação de substâncias inorgânicas** (como o H₂S ou o NH₃) e usam-na para fixar o CO₂ em matéria orgânica.',
          },
          {
            tipo: 'quadro',
            cabecalho: ['', 'Fotossíntese', 'Quimiossíntese'],
            linhas: [
              ['**Fonte de energia**', 'a luz', 'a energia libertada na oxidação de substâncias inorgânicas'],
              ['**Fonte de carbono**', 'CO₂', 'CO₂'],
              ['**Produto**', 'matéria orgânica (glicose)', 'matéria orgânica (glicose)'],
              ['**Pigmentos e fotólise da água**', 'clorofilas; há fotólise e liberta-se O₂', 'não usa pigmentos fotossintéticos nem faz fotólise da água'],
              ['**Seres**', 'plantas, algas e cianobactérias', 'certas bactérias e arqueias'],
            ],
          },
          {
            tipo: 'texto',
            texto: '**Curiosidade.** Há laboratórios a tentar imitar a fotossíntese para produzir combustível a partir da luz, da água e do CO₂.',
          },
          {
            tipo: 'erro-frequente',
            texto: 'O **O₂** da fotossíntese vem da **água**, não do CO₂. A fase química **não é «só no escuro»**: não precisa de luz diretamente, mas gasta o ATP e o NADPH que a luz permitiu formar. O **verde** é a banda **menos absorvida** (500–600 nm, que inclui o amarelo) e o **vermelho** (600–700 nm, que inclui o laranja) é muito absorvido. O **espetro de ação** mede a eficácia, não a absorção. E no patamar da curva a luz **já não limita**.',
          },
        ],
        resumo: [
          'A fotossíntese forma biomassa, liberta O₂ e regula o ciclo do carbono: ' + POR.co2 + ' CO₂ + ' + POR.h2o + ' H₂O → C₆H₁₂O₆ + ' + POR.o2 + ' O₂ + ' + POR.h2oProduzida + ' H₂O.',
          'Fase fotoquímica (tilacoides, precisa de luz): fotólise da água (o O₂ vem da água), redução do NADP⁺ a NADPH e formação de ATP (fosforilação).',
          'Fase química (estroma, ciclo de Calvin): não precisa de luz diretamente, mas depende do ATP e do NADPH; fixa CO₂ e forma glicose.',
          'Balanço por glicose: ' + POR.co2 + ' CO₂, ' + POR.atp + ' ATP e ' + POR.nadph + ' NADPH.',
          'As clorofilas absorvem sobretudo o azul-violeta e o vermelho, e os carotenoides sobretudo o azul-violeta; em média, no conjunto dos pigmentos, o verde é a banda menos absorvida; o espetro de ação mede a eficácia de cada cor.',
          'Os fatores limitantes são a luz, o CO₂ e a temperatura; a quimiossíntese usa a energia de reações com substâncias inorgânicas, em vez da luz.',
        ],
        quiz: (() => {
          const o1 = [
            'O O₂ vem da água, que é dividida na fotólise.',
            'O O₂ vem do CO₂, que é fixado na fase química.',
            'O O₂ vem da glicose, que é formada na fase química.',
          ];
          const o2 = [
            'No estroma, na fase química.',
            'No estroma, na fase fotoquímica.',
            'Nos tilacoides, na fase química.',
            'Nos tilacoides, na fase fotoquímica.',
          ];
          const o4 = [
            'A intensidade luminosa, que já não deixa a taxa subir.',
            'A concentração de CO₂, que já não deixa a taxa subir.',
            'A temperatura, que já não deixa a taxa subir.',
          ];
          const o6 = [
            'A banda azul-violeta, que inclui a luz violeta.',
            'A banda vermelha, que inclui a luz laranja.',
            'A banda verde, que inclui a luz amarela do espetro.',
          ];
          return [
            {
              id: 'fotossintese-q01',
              tipo: 'escolha',
              enunciado: 'Algas receberam H₂¹⁸O e CO₂ normal, e o O₂ libertado continha ¹⁸O. O que mostra esta experiência?',
              opcoes: o1,
              correta: 0,
              explicacao: 'O ¹⁸O estava na água e apareceu no O₂ libertado: o O₂ vem da água, na fotólise.',
              errosTipicos: [
                erroOpcao({ codigo: 'o2_da_fotossintese_vem_do_co2' }, o1, 1, 'Se o O₂ viesse do CO₂, o ¹⁸O só apareceria quando o CO₂ estivesse marcado; aqui o marcado era a água.'),
                erroOpcao({ codigo: 'o2_da_fotossintese_vem_da_glicose' }, o1, 2, 'A glicose é um produto da fotossíntese e não se degrada para libertar o O₂; o ¹⁸O da água é que aparece no O₂.'),
              ],
            },
            {
              id: 'fotossintese-q02',
              tipo: 'escolha',
              enunciado: 'Onde e em que fase da fotossíntese se formam o ATP e o NADPH?',
              opcoes: o2,
              correta: 3,
              explicacao: 'O ATP e o NADPH formam-se na fase fotoquímica, que se faz nas membranas dos tilacoides. É a fase química, no estroma, que os gasta.',
              errosTipicos: [
                erroOpcao({ codigo: 'atp_nadph_formados_no_estroma_na_fase_quimica' }, o2, 0, 'A fase química, no estroma, gasta o ATP e o NADPH; quem os forma é a fase fotoquímica, nos tilacoides.'),
                erroOpcao({ codigo: 'atp_nadph_formados_no_estroma' }, o2, 1, 'A fase fotoquímica forma o ATP e o NADPH, mas faz-se nos tilacoides, não no estroma.'),
                erroOpcao({ codigo: 'atp_nadph_formados_na_fase_quimica_dos_tilacoides' }, o2, 2, 'A fase química faz-se no estroma e gasta o ATP e o NADPH; quem os forma é a fase fotoquímica.'),
              ],
            },
            {
              id: 'fotossintese-q03',
              tipo: 'numerica',
              enunciado: 'Uma planta forma 5 moléculas de glicose na fotossíntese. Quantas moléculas de ATP gasta a fase química?',
              resposta: 90,
              unidade: 'ATP',
              resolucao: [
                'Por cada glicose, a fase química gasta ' + POR.atp + ' ATP.',
                'Para 5 glicoses: 5 × ' + POR.atp + ' = **90 ATP**.',
              ],
              verificar: () => B.balancoFotossintese(5).atp,
              errosTipicos: [
                { codigo: 'usou_o_nadph_em_vez_do_atp', valor: 60, explicacao: 'Respondeste 60: usaste os ' + POR.nadph + ' NADPH por glicose (5 × ' + POR.nadph + '). O ATP gasto por glicose é ' + POR.atp + ': 5 × ' + POR.atp + ' = 90.' },
                { codigo: 'contou_so_uma_glicose', valor: 18, explicacao: 'Respondeste 18: é o ATP gasto numa só glicose. Para 5 glicoses, 5 × ' + POR.atp + ' = 90.' },
              ],
            },
            {
              id: 'fotossintese-q04',
              tipo: 'escolha',
              enunciado: 'Num modelo, a taxa de fotossíntese a ' + FAT.tOtima + ' °C (a temperatura ótima) e com ' + dec(FAT.co2.alto) + ' % de CO₂ sobe com a luz e depois fica constante. Qual é o fator limitante no patamar?',
              opcoes: o4,
              correta: 1,
              explicacao: 'No patamar a luz já não limita. No modelo, com mais CO₂ (' + dec(FAT.co2.saturante) + ' %) a taxa sobe, e subir a temperatura a partir dos ' + FAT.tOtima + ' °C não a faz subir: quem limita é o CO₂.',
              errosTipicos: [
                erroOpcao({ codigo: 'luz_como_limitante_no_patamar' }, o4, 0, 'No patamar, mais luz já não faz subir a taxa: a luz deixou de limitar. É o CO₂ que limita.'),
                erroOpcao({ codigo: 'temperatura_otima_como_limitante' }, o4, 2, 'Subir a temperatura a partir dos ' + FAT.tOtima + ' °C não faz subir a taxa no modelo, mas aumentar o CO₂ faz: é o CO₂ que fixa o patamar.'),
              ],
            },
            {
              id: 'fotossintese-q05',
              tipo: 'vf',
              enunciado: 'A fase química não precisa de luz diretamente, mas depende do ATP e do NADPH produzidos na fase fotoquímica.',
              correta: true,
              explicacao: 'A fase química usa o ATP e o NADPH da fase fotoquímica para fixar o CO₂ e formar glicose; sem luz, estes faltam e a fase química para.',
              errosTipicos: [
                { codigo: 'fase_quimica_so_no_escuro', explicacao: 'A fase química não é «só no escuro»: não usa a luz diretamente, mas depende do ATP e do NADPH da fase fotoquímica, que precisa de luz.' },
              ],
            },
            {
              id: 'fotossintese-q06',
              tipo: 'escolha',
              enunciado: 'Qual é a banda de cor menos absorvida pelos pigmentos fotossintéticos?',
              opcoes: o6,
              correta: 2,
              explicacao: 'Os pigmentos absorvem pouco a banda verde (500–600 nm, que inclui o amarelo), e por isso a folha a reflete; absorvem muito o azul-violeta e o vermelho.',
              errosTipicos: [
                erroOpcao({ codigo: 'azul_violeta_como_menos_absorvida' }, o6, 0, 'A banda azul-violeta é uma das mais absorvidas pelas clorofilas e pelos carotenoides; a menos absorvida é a verde.'),
                erroOpcao({ codigo: 'vermelho_como_menos_absorvida' }, o6, 1, 'A banda vermelha é muito absorvida, sobretudo pela clorofila; a menos absorvida é a verde.'),
              ],
            },
          ];
        })(),
      },
    ],
  });
})();
