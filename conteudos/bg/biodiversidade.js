globalThis.Manual = globalThis.Manual || {};

// Biologia e Geologia — Biologia: tema «Biodiversidade» (Domínio 3 do manual da aluna).
// Ordem dos subtemas e das secções: pontos 3.1–3.2 do índice do manual (spec §9): ecossistemas (hierarquia biológica;
// funcionamento dos ecossistemas), conservacao (biodiversidade; extinção e conservação; Bioblitz), celulas (descoberta das
// células; tipos de células; funções dos organelos; observação ao MOC) e biomoleculas (química da vida; biomoléculas; enzimas).
// Valores de Biologia só de Manual.dadosBiologia (dimensões, microscópio, enzimas, regra dos 10 %, Lista Vermelha); os
// resultados dos exemplos e das perguntas numéricas são confirmados pelo validador com Manual.biologia (verificar).
// Lista Vermelha (spec §9): cada espécie diz a escala, «em Portugal» (Livro Vermelho) ou «globalmente» (UICN), e nunca se
// misturam; as categorias vêm só por descrição, sem os critérios numéricos da UICN.
// Um termo, uma definição: o citoplasma tem a descrição das figuras das células; a biosfera é «o conjunto de todos os seres
// vivos» (como em «Subsistemas terrestres»); o estado da célula nos meios (hipotónico, hipertónico) fica para «Membrana e
// transportes». Mitocôndrias aparecem só como organelos (a respiração é da Fase 4C). A síntese de proteínas e a replicação
// do DNA são do 11.º ano.
(function () {
  const D = Manual.dadosBiologia;
  const B = Manual.biologia;

  // ---------- formatação ----------
  const dec = (x) => String(x).replace('.', ',');
  const gama = (g) => dec(g[0]) + '–' + dec(g[1]);
  const milhares = (v) => String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  const DIM = D.dimensoes;
  const NM = D.dimensoesNm;
  const MIC = D.microscopio;
  const PCT = Math.round(D.eficienciaTrofica * 100);
  const E = D.enzimas;
  const LIM = B.LIMITES_ENZIMA;

  // erro típico de uma opção: a explicação repete sempre o texto exato da opção escolhida
  const erroOpcao = ({ codigo }, opcoes, i, resto) => ({ codigo, opcao: i, explicacao: 'Escolheste «' + opcoes[i] + '» ' + resto });

  // ---------- Lista Vermelha (de Manual.dadosBiologia.listaVermelha) ----------
  const LV = D.listaVermelha;
  const categoria = (sigla) => LV.categorias.find((c) => c.sigla === sigla);
  const maiuscula = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const LINHAS_CATEGORIAS = LV.categorias.map((c) => ['**' + maiuscula(c.nome) + '** (' + c.sigla + ')', c.descricao.charAt(0).toUpperCase() + c.descricao.slice(1)]);
  // só as espécies com o estatuto verificado (Manual.dadosBiologia.listaVermelha[].verificado); o ano só se mostra se também estiver verificado
  const VERIFICADAS = LV.especies.filter((e) => e.verificado === true);
  const LINHAS_ESPECIES = VERIFICADAS.map((e) => [
    '**' + maiuscula(e.nome) + '**',
    e.escala === 'global' ? 'globalmente (UICN' + (e.anoVerificado ? ', ' + e.ano : '') + ')' : e.ambito + ' (' + (e.fonte.includes('Mamíferos') ? 'Livro Vermelho dos Mamíferos, 2023' : 'Livro Vermelho dos Vertebrados, 2005') + ')',
    maiuscula(categoria(e.categoria).nome) + ' (' + e.categoria + ')',
  ]);
  const condor = VERIFICADAS.find((e) => e.nome === 'condor-da-Califórnia');
  const descCR = categoria(condor.categoria).descricao; // risco extremamente elevado de extinção na natureza
  const descEX = categoria('EX').descricao;
  const descEW = categoria('EW').descricao;

  Manual.registarTema('bg', {
    id: 'biodiversidade',
    titulo: 'Biodiversidade',
    subtemas: [
      // ------------------------------------------------------------------ 3.1
      {
        id: 'ecossistemas',
        titulo: 'Hierarquia biológica e ecossistemas',
        ae: [
          'Sistematizar conhecimentos de hierarquia biológica (comunidade, população, organismo, sistemas e órgãos) e estrutura dos ecossistemas (produtores, consumidores, decompositores) com base em dados recolhidos em suportes/ambientes diversificados (por exemplo: literatura científica, recursos multimédia, saídas de campo, visitas de estudo e visitas a museus).',
        ],
        minutos: 24,
        essencial: [
          {
            tipo: 'texto',
            texto: '**Hierarquia biológica.** Os seres vivos organizam-se em **níveis de organização**: cada nível tem propriedades que o anterior não tem. Do mais simples ao mais complexo, e com o coelho-bravo como exemplo:',
          },
          {
            tipo: 'quadro',
            cabecalho: ['Nível', 'O que é', 'Exemplo'],
            linhas: [
              ['**Célula**', 'a unidade básica de estrutura e de função dos seres vivos', 'uma célula do músculo do coelho'],
              ['**Tecido**', 'conjunto de células com a mesma função', 'o tecido muscular cardíaco'],
              ['**Órgão**', 'conjunto de tecidos que realizam uma função', 'o coração'],
              ['**Sistema** (de órgãos)', 'conjunto de órgãos que cooperam numa função', 'o sistema circulatório'],
              ['**Organismo**', 'um ser vivo individual, com todos os seus sistemas', 'um coelho'],
              ['**População**', 'organismos da mesma espécie que vivem na mesma área, no mesmo tempo', 'todos os coelhos de um prado'],
              ['**Comunidade**', 'todas as populações de espécies diferentes que vivem na mesma área e interagem', 'os coelhos, as raposas, as ervas, os fungos… do prado'],
              ['**Ecossistema**', 'a comunidade e o meio físico (solo, água, luz, temperatura) com que ela interage', 'o prado, com os seus seres vivos e o seu meio físico'],
              ['**Biosfera**', 'o conjunto de todos os seres vivos da Terra (no nível acima do ecossistema, inclui também os meios onde esses seres vivem)', 'todos os seres vivos da Terra, de todos os ecossistemas'],
            ],
          },
          {
            tipo: 'texto',
            texto: '**Estrutura de um ecossistema.** Os seres vivos de um ecossistema dividem-se em três papéis, conforme a forma como obtêm a matéria orgânica de que precisam:',
          },
          {
            tipo: 'quadro',
            cabecalho: ['Papel', 'Como obtém a matéria orgânica', 'Exemplos'],
            linhas: [
              ['**Produtores** (autotróficos)', 'fabricam-na a partir de matéria inorgânica, em geral por fotossíntese, com a energia da luz', 'plantas, algas, cianobactérias'],
              ['**Consumidores** (heterotróficos)', 'obtêm-na ao comer outros seres vivos: de **1.ª ordem** se comem produtores (herbívoros); de **2.ª ordem** se comem consumidores de 1.ª ordem; de **3.ª ordem** se comem consumidores de 2.ª ordem', 'coelho (1.ª ordem); raposa (2.ª ordem); águia (3.ª ordem, se come raposas)'],
              ['**Decompositores** (heterotróficos)', 'obtêm-na dos restos de seres mortos e dos dejetos, que degradam e transformam em nutrientes minerais', 'fungos e bactérias'],
            ],
          },
          {
            tipo: 'texto',
            texto: 'Um mesmo consumidor pode ter ordens diferentes, se comer presas de ordens diferentes (um omnívoro, por exemplo).',
          },
          {
            tipo: 'texto',
            texto: '**Cadeias e teias alimentares.** Uma **cadeia alimentar** é a sequência de seres em que cada um serve de alimento ao seguinte: erva → coelho → raposa. A **seta** vai sempre **da presa para o predador** e mostra o sentido em que a matéria e a energia passam. Como quase todos os seres comem e são comidos por mais do que uma espécie, as cadeias ligam-se numa **teia alimentar**.',
          },
          {
            tipo: 'esquema',
            id: 'bg-teia',
            opcoes: { semente: 4 },
            legenda: 'Uma teia alimentar de seres reais: toca num ser para ver o seu papel (produtor, consumidor de 1.ª, 2.ª ou 3.ª ordem, decompositor); as setas vão sempre da presa para o predador. Usa «Retirar» para ver o que acontece aos outros seres.',
          },
          {
            tipo: 'texto',
            texto: '**Fluxo de energia.** A energia entra no ecossistema como luz e passa a energia química nos produtores. Ao longo da cadeia, em cada passagem para o nível seguinte só chega cerca de **' + PCT + ' %** da energia (a «regra dos ' + PCT + ' %», uma aproximação): o resto perde-se, sobretudo como calor da respiração, e também em partes que ninguém come e nos dejetos. Por isso as cadeias têm poucos níveis e há menos predadores do que presas. A energia **flui num só sentido** e não se recicla.',
          },
          {
            tipo: 'exemplo',
            enunciado: 'Os produtores de um prado fixaram 10 000 kJ de energia. Se só passam cerca de ' + PCT + ' % de cada nível para o seguinte, quanta energia chega aos consumidores de 3.ª ordem?',
            resolucao: [
              'Produtores: 10 000 kJ.',
              'Consumidores de 1.ª ordem: ' + PCT + ' % de 10 000 = 1 000 kJ.',
              'Consumidores de 2.ª ordem: ' + PCT + ' % de 1 000 = 100 kJ.',
              'Consumidores de 3.ª ordem: ' + PCT + ' % de 100 = **10 kJ** (0,1 % da energia dos produtores).',
            ],
            resultado: 10,
            verificar: () => B.energiaNivel(10000, 4),
          },
          {
            tipo: 'texto',
            texto: '**Ciclo da matéria.** A matéria, ao contrário da energia, **recicla-se**: os produtores usam nutrientes minerais do solo ou da água, os consumidores passam-nos pela cadeia, e os seres mortos e os dejetos são degradados pelos decompositores, que devolvem os nutrientes ao meio, onde os produtores os voltam a usar. Sem decompositores, a matéria ficava presa nos seres mortos.',
          },
          {
            tipo: 'texto',
            texto: '**Fatores abióticos e interações bióticas.** O ecossistema depende de **fatores abióticos**, os do meio físico (luz, temperatura, água, solo, pH, salinidade), e de **fatores bióticos**, as interações entre os seres vivos:',
          },
          {
            tipo: 'quadro',
            cabecalho: ['Interação', 'Efeito em cada ser', 'Exemplo'],
            linhas: [
              ['**Predação**', 'o predador ganha (e mata a presa); a presa perde', 'a raposa e o coelho'],
              ['**Competição**', 'os dois perdem, porque disputam o mesmo recurso', 'duas ervas que disputam a luz'],
              ['**Mutualismo**', 'os dois ganham', 'o líquen: um fungo e uma alga vivem juntos e ajudam-se'],
              ['**Comensalismo**', 'um ganha e o outro fica igual', 'a rémora, que viaja agarrada ao tubarão e come as sobras'],
              ['**Parasitismo**', 'o parasita ganha, sem matar logo o hospedeiro, que perde', 'a carraça no cão'],
            ],
          },
          {
            tipo: 'erro-frequente',
            texto: 'A seta de uma cadeia alimentar vai da **presa** para o **predador** (é o sentido da energia), e não de quem come para quem é comido. Em cada nível passa só cerca de **' + PCT + ' %** da energia, não 90 %. Os **decompositores** não ocupam um nível da cadeia: atuam sobre os restos de todos os níveis. E os produtores não são só as plantas: as algas e as cianobactérias também fazem fotossíntese. Não confundas **população** (uma só espécie) com **comunidade** (várias espécies).',
          },
        ],
        resumo: [
          'Hierarquia biológica: célula, tecido, órgão, sistema, organismo, população, comunidade, ecossistema e biosfera.',
          'População: uma espécie, numa área; comunidade: todas as populações da área; ecossistema: a comunidade e o seu meio físico.',
          'Estrutura do ecossistema: produtores, consumidores (1.ª, 2.ª e 3.ª ordem) e decompositores.',
          'Cadeias e teias alimentares: a seta vai da presa para o predador.',
          'A energia flui num só sentido e perde-se (passa cerca de ' + PCT + ' % de um nível para o seguinte); a matéria recicla-se com os decompositores.',
          'Interações bióticas: predação, competição, mutualismo, comensalismo e parasitismo.',
        ],
        quiz: (() => {
          const o1 = [
            'O gafanhoto, que se alimenta da erva.',
            'A perdiz, que come o gafanhoto.',
            'A raposa, que come a perdiz.',
            'A erva, que faz a fotossíntese.',
          ];
          const o3 = [
            'A seta indica que a raposa, o predador, passa energia ao coelho, a sua presa.',
            'A seta indica que o coelho, a presa, passa energia à raposa, o predador.',
            'A seta indica que o coelho e a raposa disputam o mesmo alimento.',
          ];
          const o6 = [
            'Porque cerca de ' + (100 - PCT) + ' % da energia se perde em cada passagem.',
            'Porque os decompositores gastam a energia antes do topo.',
            'Porque a energia solar não chega aos níveis mais altos da cadeia.',
          ];
          const o5 = [
            'Predação: a carraça mata o cão para se alimentar.',
            'Mutualismo: a carraça e o cão ganham os dois.',
            'Comensalismo: a carraça ganha e o cão fica igual.',
            'Parasitismo: a carraça lucra e o cão é lesado.',
          ];
          return [
            {
              id: 'ecossistemas-q01',
              tipo: 'escolha',
              enunciado: 'Numa cadeia alimentar, a erva é comida pelo gafanhoto, o gafanhoto pela perdiz e a perdiz pela raposa. Qual é o consumidor de 3.ª ordem?',
              opcoes: o1,
              correta: 2,
              explicacao: 'A erva é o produtor; o gafanhoto, que a come, é consumidor de 1.ª ordem; a perdiz, que come o gafanhoto, é de 2.ª ordem; a raposa, que come a perdiz, é de 3.ª ordem.',
              errosTipicos: [
                erroOpcao({ codigo: 'consumidor_de_1_ordem_como_de_3' }, o1, 0, 'O gafanhoto come um produtor: é consumidor de 1.ª ordem. O de 3.ª ordem é a raposa.'),
                erroOpcao({ codigo: 'consumidor_de_2_ordem_como_de_3' }, o1, 1, 'A perdiz come um consumidor de 1.ª ordem: é de 2.ª ordem. O de 3.ª ordem é a raposa, que come a perdiz.'),
                erroOpcao({ codigo: 'produtor_como_consumidor' }, o1, 3, 'A erva é produtor, não consome outros seres vivos: fabrica a sua matéria orgânica por fotossíntese. O de 3.ª ordem é a raposa.'),
              ],
            },
            {
              id: 'ecossistemas-q02',
              tipo: 'numerica',
              enunciado: 'Os produtores de um ecossistema fixaram 20 000 kJ de energia. Se de cada nível só passam cerca de ' + PCT + ' % para o seguinte, quantos kJ chegam aos consumidores de 2.ª ordem?',
              resposta: 200,
              unidade: 'kJ',
              resolucao: [
                'Produtores: 20 000 kJ.',
                'Consumidores de 1.ª ordem: ' + PCT + ' % de 20 000 = 2 000 kJ.',
                'Consumidores de 2.ª ordem: ' + PCT + ' % de 2 000 = 200 kJ.',
              ],
              verificar: () => B.energiaNivel(20000, 3),
              errosTipicos: [
                { codigo: 'contou_uma_passagem_so', valor: 2000, explicacao: 'Respondeste 2 000 kJ: é a energia dos consumidores de 1.ª ordem, depois de uma só passagem. Para chegar aos de 2.ª ordem há duas passagens: ' + PCT + ' % de 2 000 = 200 kJ.' },
                { codigo: 'tirou_10_por_cento_em_vez_de_passar_10_por_cento', valor: 16200, explicacao: 'Respondeste 16 200 kJ: tiraste ' + PCT + ' % em cada passagem, em vez de passares só ' + PCT + ' %. Em cada nível passam ' + PCT + ' %: 20 000 → 2 000 → 200 kJ.' },
              ],
            },
            {
              id: 'ecossistemas-q03',
              tipo: 'escolha',
              enunciado: 'Numa teia alimentar, uma seta liga o coelho-bravo à raposa. O que significa essa seta?',
              opcoes: o3,
              correta: 1,
              explicacao: 'A seta vai da presa para o predador e mostra o sentido em que a matéria e a energia passam: do coelho, que é comido, para a raposa, que o come.',
              errosTipicos: [
                erroOpcao({ codigo: 'seta_da_teia_ao_contrario' }, o3, 0, 'A seta não aponta de quem come para quem é comido: aponta da presa para o predador, o sentido da energia.'),
                erroOpcao({ codigo: 'seta_da_teia_como_competicao' }, o3, 2, 'Uma seta da teia não liga seres que disputam o alimento: liga a presa ao predador, e mostra para onde passa a energia.'),
              ],
            },
            {
              id: 'ecossistemas-q04',
              tipo: 'vf',
              enunciado: 'Os decompositores (fungos e bactérias) degradam os seres mortos e devolvem ao meio os nutrientes, que os produtores voltam a usar.',
              correta: true,
              explicacao: 'É o ciclo da matéria: os decompositores transformam os restos de seres mortos e os dejetos em nutrientes minerais, que os produtores reabsorvem. A matéria recicla-se; a energia é que não.',
              errosTipicos: [
                { codigo: 'decompositores_fora_do_ciclo_da_materia', explicacao: 'Os decompositores fazem parte do ciclo da matéria: degradam os seres mortos e devolvem ao meio os nutrientes minerais, que os produtores reabsorvem.' },
              ],
            },
            {
              id: 'ecossistemas-q05',
              tipo: 'escolha',
              enunciado: 'Que tipo de interação biótica é a de uma carraça que se alimenta do sangue de um cão e o prejudica?',
              opcoes: o5,
              correta: 3,
              explicacao: 'No parasitismo o parasita ganha (alimento) e o hospedeiro perde, mas, em geral, não morre logo.',
              errosTipicos: [
                erroOpcao({ codigo: 'parasitismo_como_predacao' }, o5, 0, 'Na predação o predador mata a presa para a comer; a carraça vive à custa do cão sem o matar logo.'),
                erroOpcao({ codigo: 'parasitismo_como_mutualismo' }, o5, 1, 'No mutualismo os dois ganham; aqui o cão é prejudicado pela carraça.'),
                erroOpcao({ codigo: 'parasitismo_como_comensalismo' }, o5, 2, 'No comensalismo o outro ser fica igual; aqui o cão perde sangue e é prejudicado.'),
              ],
            },
            {
              id: 'ecossistemas-q06',
              tipo: 'escolha',
              enunciado: 'Porque há, em geral, muito menos predadores de topo do que herbívoros num ecossistema?',
              opcoes: o6,
              correta: 0,
              explicacao: 'A energia perde-se em cada passagem de nível (sobretudo como calor): só passa cerca de ' + PCT + ' %. No topo da cadeia chega tão pouca energia que só sustenta poucos indivíduos.',
              errosTipicos: [
                erroOpcao({ codigo: 'energia_gasta_pelos_decompositores' }, o6, 1, 'Os decompositores atuam sobre os restos de todos os níveis; a energia perde-se, sobretudo como calor, em cada passagem de nível.'),
                erroOpcao({ codigo: 'energia_solar_nao_chega_ao_topo' }, o6, 2, 'A energia solar só entra pelos produtores; o que diminui ao longo da cadeia é a energia que passa de um nível para o seguinte.'),
              ],
            },
          ];
        })(),
      },
      // ------------------------------------------------------------------ 3.1
      {
        id: 'conservacao',
        titulo: 'Biodiversidade, extinção e conservação',
        ae: [
          'Analisar o impacte das intervenções antrópicas na biodiversidade e na dinâmica dos ecossistemas, considerando as interações bióticas e abióticas, os riscos de extinção e as estratégias de conservação de espécies.',
        ],
        minutos: 26,
        essencial: [
          {
            tipo: 'texto',
            texto: '**Biodiversidade** é a variedade de seres vivos e dos ecossistemas onde vivem. Estuda-se a três níveis:',
          },
          {
            tipo: 'quadro',
            cabecalho: ['Nível', 'O que mede', 'Exemplo'],
            linhas: [
              ['**Genética**', 'a variedade de genes dentro de uma espécie, de uma população para a outra e entre indivíduos', 'os indivíduos de uma população de lobos têm versões diferentes dos mesmos genes'],
              ['**Específica**', 'o número de espécies de uma área e a abundância de cada uma', 'quantas espécies de aves há num estuário'],
              ['**De ecossistemas**', 'a variedade de ecossistemas e de habitats de uma região', 'as florestas, os rios, as dunas e as lagoas de um país'],
            ],
          },
          {
            tipo: 'texto',
            texto: 'A biodiversidade é importante porque dela depende o que os ecossistemas nos dão: alimento, matérias-primas, polinização, água limpa e regulação do clima. Uma população com pouca variedade genética tem menos capacidade de se adaptar a mudanças (doenças, clima).',
          },
          {
            tipo: 'texto',
            texto: '**Ameaças antrópicas.** As intervenções humanas são hoje a principal causa da perda de biodiversidade e alteram a dinâmica dos ecossistemas (as interações bióticas e os fatores abióticos):',
          },
          {
            tipo: 'quadro',
            cabecalho: ['Ameaça', 'O que acontece', 'Exemplos'],
            linhas: [
              ['**Destruição e fragmentação de habitats**', 'o habitat desaparece ou é cortado em manchas pequenas e isoladas, onde as populações ficam pequenas e sem contacto entre si', 'urbanização, agricultura intensiva, estradas e barragens'],
              ['**Espécies invasoras**', 'espécies levadas pelo ser humano para fora da sua área natural que se espalham e competem com as nativas ou as comem', 'o jacinto-de-água nos rios; as acácias nas florestas'],
              ['**Sobre-exploração**', 'retirar mais indivíduos do que a população consegue repor', 'pesca excessiva, caça, apanha de plantas'],
              ['**Poluição**', 'substâncias que contaminam a água, o solo e o ar e se acumulam nas cadeias alimentares', 'pesticidas, plásticos, derrames de petróleo'],
              ['**Alterações climáticas**', 'o clima muda mais depressa do que as espécies se conseguem adaptar ou deslocar', 'aquecimento, acidificação dos oceanos, subida do nível do mar'],
            ],
          },
          {
            tipo: 'esquema',
            id: 'bg-teia',
            opcoes: { semente: 5 },
            legenda: 'Uma teia alimentar vista como ameaça: retirar um ser é o que acontece quando uma espécie se extingue. Toca num ser, usa «Retirar» e vê como as suas presas aumentam e os seus predadores diminuem; os seres sem nenhuma ligação ao retirado não mudam, e os outros efeitos indiretos são difíceis de prever neste modelo (ficam incertos).',
          },
          {
            tipo: 'texto',
            texto: '**Riscos de extinção.** Uma espécie está **extinta** quando morre o último indivíduo. A **Lista Vermelha da UICN** (União Internacional para a Conservação da Natureza) avalia, espécie a espécie, o risco de extinção, e cada país tem a sua lista (em Portugal, o **Livro Vermelho**). As categorias de ameaça descrevem-se assim:',
          },
          {
            tipo: 'quadro',
            cabecalho: ['Categoria', 'O que quer dizer'],
            linhas: LINHAS_CATEGORIAS,
          },
          {
            tipo: 'texto',
            texto: '**Atenção à escala.** O estatuto de uma espécie é avaliado num território: **globalmente** (a Lista Vermelha da UICN, no mundo inteiro) ou **em Portugal** (o Livro Vermelho). A mesma espécie pode estar pouco preocupante globalmente e em perigo num só país. Por isso cada exemplo diz sempre a escala.',
          },
          {
            tipo: 'quadro',
            cabecalho: ['Espécie', 'Escala', 'Categoria'],
            linhas: LINHAS_ESPECIES,
          },
          {
            tipo: 'texto',
            texto: 'Estatutos verificados em 3 de dezembro de 2026 em fontes secundárias (Lista Vermelha da UICN, iucnredlist.org; Livro Vermelho dos Mamíferos de Portugal, 2023, para Portugal continental; Livro Vermelho dos Vertebrados de Portugal, 2005, para a foca-monge da Madeira).',
          },
          {
            tipo: 'texto',
            texto: '**Conservação.** As estratégias de conservação dividem-se em dois grupos:',
          },
          {
            tipo: 'quadro',
            cabecalho: ['Estratégia', 'O que é', 'Exemplos'],
            linhas: [
              ['**In situ** (no local)', 'protege as espécies no seu habitat natural, e com ele todo o ecossistema', 'áreas protegidas (parques e reservas naturais; o Parque Nacional da Peneda-Gerês) e a Rede Natura 2000, a rede europeia de áreas que protegem habitats e espécies; leis de proteção; controlo de espécies invasoras'],
              ['**Ex situ** (fora do local)', 'protege as espécies fora do seu habitat, como apoio, sobretudo quando o habitat está muito degradado', 'bancos de sementes, jardins botânicos, jardins zoológicos e centros de reprodução em cativeiro'],
            ],
          },
          {
            tipo: 'texto',
            texto: '**Um caso português.** O lince-ibérico quase desapareceu da Península Ibérica, com a perda do habitat e do coelho-bravo, a sua presa principal. O centro de reprodução em cativeiro de Silves (ex situ) cria linces que são libertados no Vale do Guadiana (in situ), onde se protege também o habitat e o coelho.',
          },
          {
            tipo: 'texto',
            texto: '**Atividade prática: Bioblitz.** Um **Bioblitz** é um esforço de curta duração, em geral de um dia, para registar o maior número possível de espécies de uma área, com a ajuda de especialistas e de voluntários. Mostra a biodiversidade específica de um local e dá dados para a proteger.',
          },
          ...[
            '**Procedimento.**',
            '1) **Preparar.** Escolhe e delimita uma área (o recinto da escola, um jardim, uma praia); define o tempo (por exemplo, duas horas) e forma grupos, cada um para um tipo de seres vivos (plantas, aves, insetos, aranhas, fungos…).',
            '2) **Registar.** Cada grupo percorre a área, observa sem perturbar os seres vivos e anota o que encontra: nome (ou uma descrição e uma fotografia), local e data. Podes usar uma aplicação de registo de espécies.',
            '3) **Identificar.** Com guias de campo, chaves dicotómicas ou ajuda de especialistas, identifica o que não reconheceste.',
            '4) **Concluir.** Junta os registos: quantas espécies foram vistas, em que grupos, quais são nativas e quais são invasoras. Discute o que o resultado diz do estado da área e como a proteger.',
            '**Cuidados:** não apanhes nem arranques nada que não seja necessário, deixa tudo como estava e respeita as regras de segurança do local.',
          ].map((texto) => ({ tipo: 'texto', texto })),
          {
            tipo: 'erro-frequente',
            texto: 'Não digas «está em perigo» sem dizer **onde**: uma espécie pode ter categorias diferentes em Portugal e globalmente. **Em perigo** e **criticamente em perigo** são categorias diferentes (a segunda é mais grave), e **extinta na natureza** não é extinta: ainda há indivíduos em cativeiro. Uma espécie **introduzida** só é **invasora** se se espalhar e prejudicar as nativas. A conservação **ex situ** não substitui a **in situ**: complementa-a.',
          },
        ],
        resumo: [
          'Biodiversidade a três níveis: genética (genes dentro da espécie), específica (número de espécies) e de ecossistemas.',
          'Ameaças antrópicas: destruição e fragmentação de habitats, espécies invasoras, sobre-exploração, poluição e alterações climáticas.',
          'A Lista Vermelha da UICN descreve o risco de extinção por categorias, de extinta a pouco preocupante; diz-se sempre a escala (globalmente ou em Portugal).',
          'Conservação in situ (no habitat natural: áreas protegidas, Rede Natura 2000) e ex situ (fora dele: bancos de sementes, reprodução em cativeiro).',
          'Retirar uma espécie altera a teia: as suas presas aumentam e os seus predadores diminuem; os seres sem ligação não mudam e os outros efeitos indiretos são difíceis de prever.',
          'Bioblitz: registo rápido das espécies de uma área, com grupos, identificação e conclusões.',
        ],
        quiz: (() => {
          const o1 = [
            'De ecossistemas, porque compara florestas, rios e pradarias.',
            'Genética, porque varia entre membros da mesma espécie.',
            'Específica, porque conta quantas espécies há numa área.',
          ];
          const o2 = [
            'Corre um risco apenas elevado de extinção na natureza.',
            'Corre um risco extremamente elevado de extinção na natureza.',
            'Já não existe nenhum indivíduo vivo desta espécie.',
            'Só sobrevive em cativeiro ou fora da sua área natural.',
          ];
          const o3 = [
            'Poluição, que contamina a água e o solo do local.',
            'Espécies invasoras, que competem com as nativas.',
            'Fragmentação do habitat, em manchas separadas.',
            'Sobre-exploração, que retira demasiados indivíduos.',
          ];
          const o5 = [
            'Criar uma reserva natural para proteger o habitat dos lobos.',
            'Armazenar sementes de plantas raras num banco de sementes.',
            'Integrar uma floresta de habitats raros na Rede Natura 2000.',
          ];
          return [
            {
              id: 'conservacao-q01',
              tipo: 'escolha',
              enunciado: 'Os indivíduos de uma população de lobos têm entre si muitas versões diferentes dos mesmos genes. Que nível de biodiversidade é esse?',
              opcoes: o1,
              correta: 1,
              explicacao: 'A biodiversidade genética é a variedade de genes dentro de uma espécie, entre indivíduos e entre populações.',
              errosTipicos: [
                erroOpcao({ codigo: 'biodiversidade_genetica_como_de_ecossistemas' }, o1, 0, 'A biodiversidade de ecossistemas compara ecossistemas e habitats; aqui só se fala de genes dentro de uma espécie.'),
                erroOpcao({ codigo: 'biodiversidade_genetica_como_especifica' }, o1, 2, 'A biodiversidade específica conta espécies; aqui há uma só espécie (o lobo), com genes diferentes entre indivíduos.'),
              ],
            },
            {
              id: 'conservacao-q02',
              tipo: 'escolha',
              enunciado: 'Segundo a UICN, o condor-da-Califórnia está criticamente em perigo globalmente. O que quer dizer essa categoria?',
              opcoes: o2,
              correta: 1,
              explicacao: 'Criticamente em perigo é a categoria de ameaça mais grave antes da extinção na natureza: a espécie corre um risco ' + descCR.replace(/^risco /, '') + '. Ainda há indivíduos na natureza.',
              errosTipicos: [
                erroOpcao({ codigo: 'criticamente_em_perigo_como_vulneravel' }, o2, 0, 'Essa é a ideia de uma categoria menos grave: criticamente em perigo é um risco extremamente elevado, e não apenas elevado.'),
                erroOpcao({ codigo: 'criticamente_em_perigo_como_extinta' }, o2, 2, 'Essa descrição é a de uma espécie extinta (' + descEX + '); o condor-da-Califórnia ainda existe na natureza.'),
                erroOpcao({ codigo: 'criticamente_em_perigo_como_extinta_na_natureza' }, o2, 3, 'Essa descrição é a de uma espécie extinta na natureza (' + descEW + '); o condor-da-Califórnia ainda vive na natureza.'),
              ],
            },
            {
              id: 'conservacao-q03',
              tipo: 'escolha',
              enunciado: 'Uma autoestrada nova corta ao meio uma floresta e divide em duas partes isoladas a população de veados. Que ameaça é esta?',
              opcoes: o3,
              correta: 2,
              explicacao: 'O habitat não desapareceu, mas foi cortado em manchas isoladas: é a fragmentação do habitat, que separa as populações e reduz a variedade genética de cada parte.',
              errosTipicos: [
                erroOpcao({ codigo: 'fragmentacao_como_poluicao' }, o3, 0, 'A estrada pode poluir, mas o efeito descrito (isolar as duas partes da população) é o da fragmentação do habitat.'),
                erroOpcao({ codigo: 'fragmentacao_como_especies_invasoras' }, o3, 1, 'Não se fala de nenhuma espécie levada de fora: o problema é o habitat cortado em partes isoladas (fragmentação).'),
                erroOpcao({ codigo: 'fragmentacao_como_sobre_exploracao' }, o3, 3, 'Ninguém está a retirar veados da floresta: o problema é o habitat cortado em partes isoladas (fragmentação).'),
              ],
            },
            {
              id: 'conservacao-q04',
              tipo: 'vf',
              enunciado: 'A conservação ex situ protege as espécies no seu habitat natural, por exemplo nas áreas protegidas.',
              correta: false,
              explicacao: 'É a conservação in situ que protege as espécies no habitat natural (áreas protegidas, Rede Natura 2000). A ex situ protege-as fora dele: bancos de sementes, jardins botânicos, reprodução em cativeiro.',
              errosTipicos: [
                { codigo: 'trocou_in_situ_com_ex_situ', explicacao: 'Trocaste os termos: «in situ» quer dizer no local (no habitat natural, como nas áreas protegidas) e «ex situ» fora dele (como nos bancos de sementes).' },
              ],
            },
            {
              id: 'conservacao-q05',
              tipo: 'escolha',
              enunciado: 'Qual destes exemplos é conservação ex situ?',
              opcoes: o5,
              correta: 1,
              explicacao: 'Um banco de sementes guarda as plantas fora do seu habitat: é conservação ex situ. As reservas e a Rede Natura 2000 protegem o habitat no local (in situ).',
              errosTipicos: [
                erroOpcao({ codigo: 'reserva_natural_como_ex_situ' }, o5, 0, 'Uma reserva natural protege o habitat no local: é conservação in situ.'),
                erroOpcao({ codigo: 'rede_natura_como_ex_situ' }, o5, 2, 'A Rede Natura 2000 protege habitats e espécies no local: é conservação in situ.'),
              ],
            },
            {
              id: 'conservacao-q06',
              tipo: 'vf',
              enunciado: 'Uma espécie pouco preocupante no mundo inteiro pode estar em perigo num só país, por isso a Lista Vermelha diz sempre a escala.',
              correta: true,
              explicacao: 'O estatuto de uma espécie depende do território avaliado: globalmente (UICN) ou em Portugal (Livro Vermelho), por exemplo. Duas escalas podem dar categorias diferentes para a mesma espécie.',
              errosTipicos: [
                { codigo: 'estatuto_igual_em_todas_as_escalas', explicacao: 'O estatuto não é o mesmo em todas as escalas: uma espécie abundante no mundo inteiro pode estar muito ameaçada num só país, por isso se diz sempre «globalmente» ou «em Portugal».' },
              ],
            },
          ];
        })(),
      },
      // ------------------------------------------------------------------ 3.2
      {
        id: 'celulas',
        titulo: 'Células e organelos',
        ae: [
          'Distinguir tipos de células com base em aspetos de ultraestrutura e dimensão: células procarióticas/eucarióticas (membrana plasmática, citoplasma, organelos membranares, núcleo); células animais/vegetais (parede celulósica, vacúolo hídrico, cloroplasto).',
          'Comparar células e/ou tecidos (animais e vegetais), bem como seres unicelulares, através de observação microscópica, identificando estruturas celulares específicas e relacionando-as com as suas funções, utilizando técnicas de preparação e observação adequadas.',
        ],
        minutos: 32,
        essencial: [
          {
            tipo: 'texto',
            texto: '**A descoberta das células.** Em 1665, Robert Hooke observou ao microscópio uma fatia fina de cortiça e viu pequenas cavidades, a que chamou **células**. Pouco depois, Leeuwenhoek viu ao microscópio seres vivos de uma só célula (os seres unicelulares). Em 1838 e 1839, Schleiden e Schwann concluíram que as plantas e os animais são feitos de células, e Virchow, em 1855, acrescentou que as células vêm sempre de outras células.',
          },
          {
            tipo: 'definicao',
            texto: 'A **teoria celular** diz que: 1) todos os seres vivos são formados por uma ou mais células; 2) a célula é a unidade básica de estrutura e de função dos seres vivos; 3) toda a célula provém de outra célula já existente.',
          },
          {
            tipo: 'texto',
            texto: '**Dimensões.** As células medem-se em micrómetros (µm) e os seus componentes mais pequenos em nanómetros (nm): 1 mm = 1000 µm e 1 µm = 1000 nm. São valores típicos (variam de célula para célula):',
          },
          {
            tipo: 'quadro',
            cabecalho: ['Estrutura', 'Dimensão típica'],
            linhas: [
              ['bactéria', gama(DIM.bacteria) + ' µm'],
              ['célula animal', gama(DIM.celulaAnimal) + ' µm'],
              ['célula vegetal', gama(DIM.celulaVegetal) + ' µm'],
              ['núcleo', gama(DIM.nucleo) + ' µm'],
              ['cloroplasto', gama(DIM.cloroplasto) + ' µm'],
              ['mitocôndria (largura)', gama(DIM.mitocondria) + ' µm'],
              ['ribossoma', '≈ ' + NM.ribossoma + ' nm'],
              ['espessura da membrana plasmática', gama(NM.membrana) + ' nm'],
            ],
          },
          {
            tipo: 'texto',
            texto: '**Células procarióticas e eucarióticas.** Todas as células têm **membrana plasmática** (que as limita e controla as trocas com o meio), **citoplasma** e DNA. As células **procarióticas** (bactérias) não têm núcleo: o DNA, circular, está numa região do citoplasma, o **nucleoide**, sem invólucro, e não têm organelos membranares. As **eucarióticas** (animais, plantas, fungos e protistas) têm o DNA num **núcleo** delimitado por um invólucro e têm organelos membranares.',
          },
          {
            tipo: 'definicao',
            texto: 'O **citoplasma** é o conteúdo da célula entre a membrana e o núcleo: o citosol, meio gelatinoso, e os organelos nele mergulhados. Os **organelos** são as estruturas especializadas do citoplasma; os **organelos membranares** são os que têm uma ou duas membranas (como as mitocôndrias), e os **ribossomas**, que não têm membrana, não são organelos membranares.',
          },
          {
            tipo: 'quadro',
            cabecalho: ['', 'Célula procariótica', 'Célula eucariótica'],
            linhas: [
              ['**Material genético**', 'DNA circular no nucleoide, sem invólucro', 'DNA no núcleo, com invólucro nuclear'],
              ['**Organelos membranares**', 'não tem', 'tem (núcleo, mitocôndrias, RE, Golgi…)'],
              ['**Ribossomas**', 'tem (sem membrana)', 'tem (sem membrana)'],
              ['**Parede celular**', 'tem, de peptidoglicano', 'plantas: celulose; fungos: quitina; animais: não tem'],
              ['**Dimensão típica**', gama(DIM.bacteria) + ' µm', DIM.celulaAnimal[0] + ' a ' + DIM.celulaVegetal[1] + ' µm'],
              ['**Exemplos**', 'bactérias', 'animais, plantas, fungos, protistas'],
            ],
          },
          {
            tipo: 'esquema',
            id: 'fig-celula-procariotica',
            legenda: 'Uma célula procariótica, uma bactéria com flagelo: toca na figura para separar as peças (cápsula, parede, membrana plasmática, citoplasma, nucleoide, ribossomas e flagelo) e ler o papel de cada uma.',
          },
          {
            tipo: 'texto',
            texto: '**Células animais e vegetais.** As duas são eucarióticas e têm núcleo, membrana plasmática e citoplasma com organelos. Distinguem-se por três estruturas das vegetais: a **parede celulósica**, o **vacúolo hídrico** e os **cloroplastos**.',
          },
          {
            tipo: 'esquema',
            id: 'fig-celula-animal',
            legenda: 'Uma célula animal: toca na figura para separar as peças (membrana, citoplasma, núcleo com invólucro e nucléolo, RE rugoso, RE liso, complexo de Golgi, mitocôndria, lisossoma, ribossomas e centríolos) e ler a função de cada uma.',
          },
          {
            tipo: 'esquema',
            id: 'fig-celula-vegetal',
            legenda: 'Uma célula vegetal: as peças comuns com a célula animal e, além delas, a parede celulósica, o vacúolo hídrico, os cloroplastos e os plasmodesmos. Toca na figura para as separar e ler a função de cada uma.',
          },
          {
            tipo: 'quadro',
            cabecalho: ['Estrutura', 'Membranas', 'Função'],
            linhas: [
              ['**Núcleo**', 'invólucro de duas membranas', 'guarda o DNA e controla a atividade da célula'],
              ['**RE rugoso**', 'sim; com ribossomas na superfície', 'síntese e transporte de proteínas'],
              ['**RE liso**', 'sim; sem ribossomas', 'síntese de lípidos e desintoxicação'],
              ['**Complexo de Golgi**', 'sim', 'modifica, armazena e empacota proteínas e lípidos em vesículas'],
              ['**Mitocôndria**', 'duas membranas', 'onde ocorre a maior parte da respiração aeróbia (as etapas depois da glicólise), que liberta a energia dos nutrientes e a guarda em ATP'],
              ['**Lisossoma**', 'sim', 'digestão intracelular, com enzimas hidrolíticas'],
              ['**Ribossomas**', 'sem membrana', 'síntese de proteínas'],
              ['**Centríolos**', 'sem membrana', 'organizam o fuso acromático na divisão celular (nas células animais)'],
              ['**Vacúolo hídrico**', 'sim (uma membrana)', 'armazena água e substâncias e mantém a célula túrgida (nas vegetais)'],
              ['**Cloroplasto**', 'duas membranas', 'onde ocorre a fotossíntese (nas vegetais)'],
              ['**Parede celulósica**', 'não é organelo', 'reveste a célula por fora da membrana, dá forma e proteção (nas vegetais; fungos e bactérias também têm parede, de outra composição)'],
            ],
          },
          {
            tipo: 'texto',
            texto: '**Seres unicelulares e tecidos.** Num ser **unicelular** (bactérias, amibas, paramécias, leveduras, euglenas), uma só célula faz todas as funções de um ser vivo. Num ser **pluricelular**, as células especializam-se e organizam-se em **tecidos** (por exemplo, o tecido epitelial e o muscular nos animais, e a epiderme e o parênquima nas plantas): conjuntos de células com a mesma função.',
          },
          {
            tipo: 'texto',
            texto: '**Observação ao microscópio ótico composto (MOC).** O MOC tem duas lentes que ampliam a imagem: a **ocular** (' + MIC.ocular + '×) e a **objetiva** (' + MIC.objetivas.map((o) => o + '×').join(', ') + '). A luz atravessa a preparação, por isso só se observam amostras muito finas e translúcidas. A **ampliação total = ocular × objetiva**; a imagem é maior do que a célula, e a **dimensão real = imagem ÷ ampliação**. Mede-se a imagem em milímetros e dá-se a dimensão real em µm, por isso se multiplica por 1000 (1 mm = 1000 µm).',
          },
          {
            tipo: 'esquema',
            id: 'bg-microscopio',
            opcoes: { objetiva: 40, celula: 'celulaVegetal' },
            legenda: 'Escolhe a objetiva e o tipo de célula: vê a ampliação total (ocular × objetiva), o campo de visão, o tamanho da imagem da célula e a sua dimensão real em µm.',
          },
          {
            tipo: 'exemplo',
            enunciado: 'Observas uma célula com a ocular de ' + MIC.ocular + '× e a objetiva de 40×. A imagem da célula mede 12 mm. Qual é a dimensão real da célula, em µm?',
            resolucao: [
              'Ampliação total = ocular × objetiva = ' + MIC.ocular + ' × 40 = 400.',
              'Dimensão real = imagem ÷ ampliação = 12 mm ÷ 400 = 0,03 mm.',
              'Em µm: 0,03 × 1000 = **30 µm**.',
            ],
            resultado: 30,
            verificar: () => B.dimensaoRealUm(12, B.ampliacaoTotal(MIC.ocular, 40)),
          },
          {
            tipo: 'texto',
            texto: '**Atividade prática: observação de células ao MOC.** Objetivo: preparar e observar células animais e vegetais e seres unicelulares, e identificar as estruturas que se veem. Material: microscópio, lâminas e lamelas, pinça, agulha de dissecação, conta-gotas, água, papel de filtro, lugol, azul-de-metileno, uma cebola, um ramo de elódea, um palito de ponta romba (ou espátula descartável) e, se houver, água de aquário ou de uma infusão de feno.',
          },
          ...[
            '**Procedimento.**',
            '1) **Epiderme de cebola.** Com a pinça, retira um bocado fino da película interna de uma escama de cebola; estende-o numa gota de água sobre a lâmina e junta uma gota de lugol. Cobre com a lamela, inclinando-a devagar para não ficarem bolhas de ar, e seca o excesso com papel de filtro.',
            '2) **Folha de elódea.** Monta uma folha inteira numa gota de água, sem corante, e cobre com a lamela.',
            '3) **Mucosa bucal.** Raspa de leve a face interna da bochecha com o palito, espalha numa gota de azul-de-metileno sobre a lâmina e cobre com a lamela.',
            '4) **Observar.** Começa com a objetiva de 4×: centra a amostra e foca com o parafuso macrométrico. Passa à objetiva seguinte e foca só com o micrométrico, até à objetiva de 40×. Depois do uso, volta a objetiva mais pequena e baixa a platina.',
            '5) **Registar.** Faz um desenho de observação com título, a ampliação total e a legenda das estruturas (traço contínuo, sem sombreados), e, com a imagem medida em mm, calcula a dimensão real de uma célula.',
            '**Segurança e cuidados:** manuseia as lâminas e as lamelas com cuidado, usa luvas e bata com o lugol e o azul-de-metileno (mancham), lava as mãos e deita o material usado nos recipientes indicados.',
          ].map((texto) => ({ tipo: 'texto', texto })),
          {
            tipo: 'quadro',
            cabecalho: ['Preparação', 'O que deves ver', 'O que não vês'],
            linhas: [
              ['**Epiderme de cebola** (lugol)', 'células alongadas e justapostas, com parede celulósica, citoplasma e núcleo corado', 'cloroplastos (o bulbo não faz fotossíntese)'],
              ['**Folha de elódea**', 'parede celulósica, vacúolo grande e muitos cloroplastos verdes', 'o núcleo, que é difícil de ver'],
              ['**Mucosa bucal** (azul-de-metileno)', 'células achatadas e de contorno irregular, com núcleo corado e citoplasma', 'parede celulósica, cloroplastos e vacúolo grande'],
            ],
          },
          {
            tipo: 'erro-frequente',
            texto: 'Os **ribossomas** estão em todas as células, procarióticas e eucarióticas, mas **não têm membrana**: não são organelos membranares. A célula procariótica **tem DNA**, só que sem invólucro nuclear. A parede celular não é só das plantas: os **fungos** (quitina) e as **bactérias** (peptidoglicano) também a têm; só as células **animais** não. Na ampliação, multiplicas a ocular pela objetiva (não somas), e a imagem em mm passa a µm multiplicando por 1000.',
          },
        ],
        resumo: [
          'Teoria celular: os seres vivos são feitos de células, a célula é a unidade básica e toda a célula vem de outra célula.',
          'Procariótica: sem núcleo (DNA no nucleoide) e sem organelos membranares; eucariótica: núcleo com invólucro e organelos membranares.',
          'Citoplasma: o citosol, meio gelatinoso, e os organelos nele mergulhados; os ribossomas não têm membrana.',
          'Células vegetais distinguem-se das animais pela parede celulósica, pelo vacúolo hídrico e pelos cloroplastos; fungos e bactérias também têm parede.',
          'Ampliação total = ocular × objetiva; dimensão real = imagem ÷ ampliação (mm × 1000 = µm).',
          'Observação ao MOC: preparar (a fresco, com corante), focar do menor para o maior aumento e fazer um desenho de observação.',
        ],
        quiz: (() => {
          const o1 = [
            'Num núcleo delimitado por um invólucro, como nas células animais.',
            'Nas mitocôndrias, porque a bactéria não tem qualquer núcleo.',
            'Numa região do citoplasma, o nucleoide, sem invólucro nuclear.',
            'Não tem DNA, porque só tem ribossomas no seu citoplasma.',
          ];
          const o4 = [
            'Os lisossomas, onde as enzimas hidrolíticas fazem a digestão intracelular de material.',
            'As mitocôndrias, onde ocorre a maior parte da respiração aeróbia (as etapas depois da glicólise).',
            'O complexo de Golgi, que modifica, armazena e empacota proteínas e lípidos em vesículas.',
            'Os ribossomas, pequenos corpos de RNA e proteínas, que fabricam as proteínas da célula.',
          ];
          const o5 = [
            'Têm um núcleo com invólucro nuclear e nucléolo visível.',
            'Têm uma parede celulósica, por fora da membrana plasmática.',
            'Têm mitocôndrias e ribossomas dispersos no citoplasma de cada célula.',
            'Têm uma membrana plasmática que controla as trocas de substâncias.',
          ];
          const o6 = [
            'Membrana e núcleo, sem parede celulósica nem cloroplastos.',
            'Parede celulósica e núcleo, com muitos cloroplastos verdes.',
            'Parede celulósica, núcleo e citoplasma, sem cloroplastos.',
          ];
          return [
            {
              id: 'celulas-q01',
              tipo: 'escolha',
              enunciado: 'Onde está o DNA de uma bactéria?',
              opcoes: o1,
              correta: 2,
              explicacao: 'A célula procariótica não tem núcleo: o DNA, circular, está numa região do citoplasma, o nucleoide, que não tem invólucro nuclear.',
              errosTipicos: [
                erroOpcao({ codigo: 'dna_da_bacteria_em_nucleo' }, o1, 0, 'Isso é a célula eucariótica. A bactéria é procariótica: o DNA está no nucleoide, sem invólucro.'),
                erroOpcao({ codigo: 'dna_da_bacteria_nas_mitocondrias' }, o1, 1, 'A bactéria não tem organelos membranares, como as mitocôndrias; o DNA está no nucleoide, no citoplasma.'),
                erroOpcao({ codigo: 'bacteria_sem_dna' }, o1, 3, 'Todas as células têm DNA; a bactéria tem-no no nucleoide, no citoplasma, junto aos ribossomas.'),
              ],
            },
            {
              id: 'celulas-q02',
              tipo: 'vf',
              enunciado: 'Todas as células eucarióticas têm parede celular.',
              correta: false,
              explicacao: 'As células eucarióticas vegetais (celulose) e dos fungos (quitina) têm parede, mas as animais não têm. As bactérias, que são procarióticas, têm parede de peptidoglicano.',
              errosTipicos: [
                { codigo: 'parede_celular_em_todas_as_eucarioticas', explicacao: 'As células animais são eucarióticas e não têm parede celular; têm parede as vegetais, as dos fungos e as bactérias.' },
              ],
            },
            {
              id: 'celulas-q03',
              tipo: 'numerica',
              enunciado: 'Observas uma célula ao MOC com a ocular de ' + MIC.ocular + '× e a objetiva de 40×. A imagem da célula mede 8 mm. Qual é a dimensão real da célula, em µm?',
              resposta: 20,
              unidade: 'µm',
              resolucao: [
                'Ampliação total = ocular × objetiva = ' + MIC.ocular + ' × 40 = 400.',
                'Dimensão real = imagem ÷ ampliação = 8 mm ÷ 400 = 0,02 mm.',
                'Em µm: 0,02 × 1000 = 20 µm.',
              ],
              verificar: () => B.dimensaoRealUm(8, B.ampliacaoTotal(MIC.ocular, 40)),
              errosTipicos: [
                { codigo: 'usou_so_a_objetiva_na_ampliacao', valor: 200, explicacao: 'Respondeste 200 µm: usaste só a objetiva (40×) como ampliação. A ampliação total é ocular × objetiva = ' + MIC.ocular + ' × 40 = 400, e 8 mm ÷ 400 = 0,02 mm = 20 µm.' },
                { codigo: 'unidades_mm_um', valor: 0.02, explicacao: 'Respondeste 0,02: deixaste a dimensão em mm (8 ÷ 400 = 0,02 mm). Para dar em µm multiplicas por 1000: 0,02 mm = 20 µm.' },
                { codigo: 'somou_ocular_e_objetiva', valor: 160, explicacao: 'Respondeste 160 µm: somaste a ocular e a objetiva (' + MIC.ocular + ' + 40 = 50). A ampliação total é o produto: ' + MIC.ocular + ' × 40 = 400, e 8 mm ÷ 400 = 0,02 mm = 20 µm.' },
              ],
            },
            {
              id: 'celulas-q04',
              tipo: 'escolha',
              enunciado: 'Qual destes organelos não é delimitado por membrana?',
              opcoes: o4,
              correta: 3,
              explicacao: 'Os ribossomas não têm membrana: são pequenos organelos de RNA e proteínas. Os lisossomas, as mitocôndrias e o complexo de Golgi são organelos membranares.',
              errosTipicos: [
                erroOpcao({ codigo: 'lisossomas_como_organelo_sem_membrana' }, o4, 0, 'Os lisossomas são vesículas delimitadas por uma membrana: são organelos membranares.'),
                erroOpcao({ codigo: 'mitocondrias_como_organelo_sem_membrana' }, o4, 1, 'As mitocôndrias têm duas membranas: são organelos membranares.'),
                erroOpcao({ codigo: 'golgi_como_organelo_sem_membrana' }, o4, 2, 'O complexo de Golgi é formado por sacos delimitados por membrana: é um organelo membranar.'),
              ],
            },
            {
              id: 'celulas-q05',
              tipo: 'escolha',
              enunciado: 'Ao observares as células de um tecido ao MOC, o que indica que são vegetais e não animais?',
              opcoes: o5,
              correta: 1,
              explicacao: 'A parede celulósica, por fora da membrana, é própria das células vegetais. O núcleo, as mitocôndrias, os ribossomas e a membrana plasmática existem também nas células animais.',
              errosTipicos: [
                erroOpcao({ codigo: 'nucleo_como_exclusivo_das_vegetais' }, o5, 0, 'As células animais também são eucarióticas e têm núcleo com invólucro e nucléolo.'),
                erroOpcao({ codigo: 'mitocondrias_como_exclusivas_das_vegetais' }, o5, 2, 'As células animais também têm mitocôndrias e ribossomas no citoplasma.'),
                erroOpcao({ codigo: 'membrana_como_exclusiva_das_vegetais' }, o5, 3, 'Todas as células têm membrana plasmática, que controla as trocas com o meio.'),
              ],
            },
            {
              id: 'celulas-q06',
              tipo: 'escolha',
              enunciado: 'Observaste ao MOC a epiderme de uma cebola, corada com lugol. Que estruturas deves ver?',
              opcoes: o6,
              correta: 2,
              explicacao: 'A epiderme de cebola é tecido vegetal: vê-se a parede celulósica, o citoplasma e o núcleo corado. O bulbo não faz fotossíntese, por isso não tem cloroplastos.',
              errosTipicos: [
                erroOpcao({ codigo: 'cebola_com_cloroplastos' }, o6, 1, 'Os cloroplastos existem nas células verdes, como as da elódea; a epiderme do bulbo da cebola não faz fotossíntese.'),
                erroOpcao({ codigo: 'cebola_sem_parede_celular' }, o6, 0, 'A epiderme de cebola é um tecido vegetal: as células têm parede celulósica.'),
              ],
            },
          ];
        })(),
      },
      // ------------------------------------------------------------------ 3.2
      {
        id: 'biomoleculas',
        titulo: 'Biomoléculas e enzimas',
        ae: [
          'Caracterizar biomoléculas (prótidos, glícidos, lípidos, ácidos nucleicos) com base em aspetos químicos e funcionais (nomeadamente a função enzimática das proteínas), mobilizando conhecimentos de Química (grupos funcionais, nomenclatura).',
        ],
        minutos: 32,
        essencial: [
          {
            tipo: 'texto',
            texto: '**A química da vida.** Os seres vivos são feitos sobretudo de carbono, hidrogénio, oxigénio e azoto (e fósforo e enxofre), organizados em moléculas. Duas substâncias **inorgânicas** são essenciais em todas as células: a água e os sais minerais.',
          },
          {
            tipo: 'quadro',
            cabecalho: ['Substância', 'Características', 'Funções'],
            linhas: [
              ['**Água**', 'molécula polar; é o solvente da maior parte das substâncias da célula; tem capacidade térmica mássica elevada', 'meio das reações químicas; transporta substâncias; regula a temperatura; participa nas reações (hidrólise)'],
              ['**Sais minerais**', 'iões dissolvidos na água (como Na⁺, K⁺, Ca²⁺ e Fe²⁺) ou sais sólidos (como o fosfato de cálcio dos ossos)', 'impulso nervoso, contração muscular, ossos e dentes, hemoglobina, equilíbrio da água na célula'],
            ],
          },
          {
            tipo: 'texto',
            texto: '**Biomoléculas orgânicas.** São moléculas de carbono. Muitas (polissacarídeos, prótidos e ácidos nucleicos) são **polímeros**: cadeias de muitas moléculas pequenas, os **monómeros**. Os lípidos não são polímeros: não formam cadeias de muitas unidades repetidas. A união faz-se por **condensação**, que **liberta uma molécula de água**; a separação faz-se por **hidrólise**, que **consome uma molécula de água**. Há quatro grandes grupos: os **glícidos**, os **lípidos**, os **prótidos** e os **ácidos nucleicos**. O que une os monómeros depende do grupo funcional de cada um.',
          },
          {
            tipo: 'quadro',
            cabecalho: ['Grupo funcional', 'Fórmula', 'Onde aparece'],
            linhas: [
              ['**Hidroxilo**', '–OH', 'glícidos e glicerol'],
              ['**Carboxilo**', '–COOH', 'aminoácidos e ácidos gordos'],
              ['**Amina**', '–NH₂', 'aminoácidos'],
              ['**Fosfato**', '–OPO₃²⁻', 'fosfolípidos e nucleótidos'],
            ],
          },
          {
            tipo: 'quadro',
            cabecalho: ['Biomolécula', 'Unidades e ligação', 'Exemplos', 'Funções'],
            linhas: [
              ['**Glícidos**', 'monossacarídeos (glicose, frutose, galactose); ligação **glicosídica** entre dois grupos hidroxilo: dissacarídeos (sacarose, lactose, maltose) e polissacarídeos', 'amido (reserva das plantas); glicogénio (reserva dos animais); celulose (parede das células vegetais)', 'energética, de reserva e estrutural'],
              ['**Lípidos**', 'glicerol e ácidos gordos; ligação **éster**, entre um hidroxilo do glicerol e o carboxilo do ácido gordo; **triglicerídeos** (glicerol e três ácidos gordos) e **fosfolípidos** (glicerol, dois ácidos gordos e um grupo fosfato)', 'gorduras e óleos (triglicerídeos); membranas (fosfolípidos); o colesterol é um lípido de outro tipo (esteroide), sem ácidos gordos', 'reserva de energia, isolamento térmico e estrutural (membranas)'],
              ['**Prótidos** (proteínas)', 'aminoácidos, com um grupo amina, um grupo carboxilo e um radical R; ligação **peptídica**, entre o carboxilo de um e a amina do seguinte', 'enzimas, hemoglobina, anticorpos, queratina', 'enzimática, de transporte, de defesa, estrutural'],
              ['**Ácidos nucleicos**', 'nucleótidos, formados por uma pentose, um grupo fosfato e uma base azotada; **DNA** (desoxirribose, duas cadeias) e **RNA** (ribose, uma cadeia)', 'DNA e RNA', 'guardar e usar a informação genética'],
            ],
          },
          {
            tipo: 'texto',
            texto: 'Os **fosfolípidos** são **anfipáticos**: a **cabeça** (com o fosfato) é **hidrofílica**, tem afinidade para a água, e as duas **caudas** (os ácidos gordos) são **hidrofóbicas**, repelem a água. É por isso que formam a bicamada das membranas celulares.',
          },
          {
            tipo: 'texto',
            texto: '**Estrutura das proteínas.** A sequência dos aminoácidos é a estrutura **primária**; a cadeia enrola-se em hélices ou dobra-se em folhas (estrutura **secundária**) e dobra-se no espaço numa forma própria (estrutura **terciária**), de que depende a função; algumas proteínas juntam várias cadeias (estrutura **quaternária**). Se a forma se perde, a proteína **desnatura** e deixa de funcionar.',
          },
          {
            tipo: 'texto',
            texto: '**Enzimas.** As **enzimas** são proteínas que funcionam como **catalisadores biológicos**: aumentam a velocidade das reações da célula sem se gastarem. O **substrato** liga-se a uma zona da enzima, o **centro ativo**, forma-se o produto e a enzima fica livre para voltar a atuar. Cada enzima é **específica**: o centro ativo só se ajusta a um substrato (ou a poucos), como uma chave na fechadura.',
          },
          {
            tipo: 'texto',
            texto: '**Fatores que afetam as enzimas.** Cada enzima tem uma **temperatura ótima** e um **pH ótimo**, em que a atividade é máxima: as enzimas humanas funcionam melhor a cerca de ' + E.amilase.tOtima + ' °C, e o pH ótimo da amilase salivar é ≈ ' + dec(E.amilase.pHOtimo) + ', o da pepsina ≈ ' + E.pepsina.pHOtimo + ' e o da tripsina ≈ ' + E.tripsina.pHOtimo + '. Com o **frio** a atividade desce e a enzima fica **inativa** (é **reversível**: ao aquecer outra vez, volta a funcionar). Com **calor** ou **pH extremo** a estrutura perde-se e a enzima **desnatura** (é **irreversível**: já não recupera). Na curva do esquema, que é um modelo, a enzima fica inativa até ' + LIM.tInativa + ' °C e desnatura a partir de ' + LIM.tDesnatura + ' °C ou a ' + LIM.dpHDesnatura + ' ou mais unidades de pH do ótimo.',
          },
          {
            tipo: 'esquema',
            id: 'bg-enzima',
            opcoes: { enzima: 'amilase' },
            legenda: 'Escolhe a enzima e muda a temperatura e o pH: vê as curvas de atividade com o ótimo, a inativação pelo frio (reversível) e a desnaturação pelo calor ou por um pH extremo (irreversível). As curvas são um modelo.',
          },
          {
            tipo: 'texto',
            texto: '**Curiosidade.** Em 2016, cientistas japoneses descobriram uma bactéria com uma enzima capaz de digerir o plástico PET.',
          },
          {
            tipo: 'erro-frequente',
            texto: 'O **frio não desnatura** a enzima: inativa-a, e ela recupera ao aquecer. **Calor** e **pH extremo** é que a desnaturam, e isso é irreversível. As enzimas **não se gastam** na reação. Na **condensação** liberta-se água; na **hidrólise** consome-se. E não confundas as ligações: **glicosídica** nos glícidos, **éster** nos lípidos e **peptídica** nas proteínas.',
          },
        ],
        resumo: [
          'A água e os sais minerais são substâncias inorgânicas essenciais; as biomoléculas orgânicas são glícidos, lípidos, prótidos e ácidos nucleicos.',
          'Os monómeros unem-se por condensação (liberta água) e separam-se por hidrólise (consome água).',
          'Ligações: glicosídica (glícidos), éster (lípidos), peptídica (proteínas); grupos funcionais: hidroxilo, carboxilo, amina e fosfato.',
          'Glícidos: energia, reserva (amido, glicogénio) e estrutura (celulose); lípidos: reserva e membranas (fosfolípidos, anfipáticos).',
          'Ácidos nucleicos: nucleótidos (pentose, fosfato e base azotada); DNA e RNA.',
          'Enzimas: proteínas catalisadoras, específicas, que não se gastam; o frio inativa (reversível) e o calor ou o pH extremo desnaturam (irreversível).',
        ],
        quiz: (() => {
          const o1 = [
            'Uma ligação glicosídica, entre dois grupos hidroxilo de dois glícidos.',
            'Uma ligação éster, entre o glicerol e um ácido gordo dos lípidos.',
            'Uma ligação peptídica, entre o grupo carboxilo de um e o grupo amina do outro.',
          ];
          const o2 = [
            'O amido, armazenado nos tubérculos e nas sementes.',
            'O glicogénio, guardado no fígado e no tecido muscular.',
            'A celulose, que forma a parede das células vegetais.',
          ];
          const o3 = [
            'Os triglicerídeos, formados por glicerol e três ácidos gordos.',
            'Os fosfolípidos, com glicerol, dois ácidos gordos e um fosfato.',
            'Os polissacarídeos, formados por muitos monossacarídeos ligados em cadeia.',
          ];
          const o5 = [
            'Já não funciona, porque se gastou com a reação.',
            'Fica desnaturada, porque o frio destruiu a sua estrutura.',
            'Volta a funcionar, pois o frio tinha-a inativado.',
          ];
          return [
            {
              id: 'biomoleculas-q01',
              tipo: 'escolha',
              enunciado: 'Dois aminoácidos juntam-se numa reação em que se liberta uma molécula de água. Que ligação se forma entre eles?',
              opcoes: o1,
              correta: 2,
              explicacao: 'A ligação entre aminoácidos é peptídica: une o carboxilo de um à amina do seguinte, por condensação, com libertação de água.',
              errosTipicos: [
                erroOpcao({ codigo: 'ligacao_peptidica_como_glicosidica' }, o1, 0, 'A ligação glicosídica une monossacarídeos (glícidos); os aminoácidos unem-se por ligação peptídica.'),
                erroOpcao({ codigo: 'ligacao_peptidica_como_ester' }, o1, 1, 'A ligação éster une o glicerol aos ácidos gordos nos lípidos; os aminoácidos unem-se por ligação peptídica.'),
              ],
            },
            {
              id: 'biomoleculas-q02',
              tipo: 'escolha',
              enunciado: 'Qual destes polissacarídeos é a reserva de energia das células animais?',
              opcoes: o2,
              correta: 1,
              explicacao: 'O glicogénio é o polissacarídeo de reserva dos animais, armazenado sobretudo no fígado e nos músculos.',
              errosTipicos: [
                erroOpcao({ codigo: 'amido_como_reserva_animal' }, o2, 0, 'O amido é a reserva das plantas, não dos animais.'),
                erroOpcao({ codigo: 'celulose_como_reserva_animal' }, o2, 2, 'A celulose é um polissacarídeo estrutural das paredes vegetais, não uma reserva de energia dos animais.'),
              ],
            },
            {
              id: 'biomoleculas-q03',
              tipo: 'escolha',
              enunciado: 'Que moléculas formam a bicamada da membrana plasmática, com uma cabeça hidrofílica e duas caudas hidrofóbicas?',
              opcoes: o3,
              correta: 1,
              explicacao: 'Os fosfolípidos têm uma cabeça hidrofílica (com o fosfato) e duas caudas hidrofóbicas (os ácidos gordos): são anfipáticos e formam a bicamada.',
              errosTipicos: [
                erroOpcao({ codigo: 'triglicerideos_como_fosfolipidos' }, o3, 0, 'Os triglicerídeos não têm grupo fosfato, nem cabeça hidrofílica: são reserva de energia, não formam a bicamada.'),
                erroOpcao({ codigo: 'polissacarideos_como_fosfolipidos' }, o3, 2, 'Os polissacarídeos são glícidos, não lípidos: não têm caudas hidrofóbicas nem formam a bicamada.'),
              ],
            },
            {
              id: 'biomoleculas-q04',
              tipo: 'vf',
              enunciado: 'O frio inativa uma enzima mas não a desnatura: ao aquecer outra vez, a enzima volta a funcionar.',
              correta: true,
              explicacao: 'O frio faz descer a atividade e a enzima fica inativa, mas a estrutura mantém-se: é reversível. É o calor ou um pH extremo que a desnaturam, e isso é irreversível.',
              errosTipicos: [
                { codigo: 'frio_desnatura_a_enzima', explicacao: 'O frio não destrói a estrutura da enzima: inativa-a, de forma reversível. A desnaturação, irreversível, é causada pelo calor ou por um pH extremo.' },
              ],
            },
            {
              id: 'biomoleculas-q05',
              tipo: 'escolha',
              enunciado: 'Uma amostra de amilase salivar esteve guardada a −18 °C e depois foi levada a ' + E.amilase.tOtima + ' °C, com pH ' + dec(E.amilase.pHOtimo) + '. O que acontece à enzima?',
              opcoes: o5,
              correta: 2,
              explicacao: 'O frio só inativou a enzima, sem lhe destruir a estrutura: às condições ótimas, volta a funcionar.',
              errosTipicos: [
                erroOpcao({ codigo: 'enzima_gasta_na_reacao' }, o5, 0, 'As enzimas não se gastam: no fim de cada reação ficam livres para atuar de novo.'),
                erroOpcao({ codigo: 'frio_desnatura_a_enzima' }, o5, 1, 'O frio não destrói a estrutura da enzima: só a inativa, de forma reversível. Quem desnatura é o calor ou o pH extremo.'),
              ],
            },
            {
              id: 'biomoleculas-q06',
              tipo: 'vf',
              enunciado: 'Quando duas moléculas se unem por condensação, consome-se uma molécula de água.',
              correta: false,
              explicacao: 'Na condensação liberta-se uma molécula de água. É na hidrólise, que separa as moléculas, que se consome água.',
              errosTipicos: [
                { codigo: 'trocou_condensacao_com_hidrolise', explicacao: 'Trocaste os dois processos: a condensação une as moléculas e liberta água; a hidrólise separa-as e consome água.' },
              ],
            },
          ];
        })(),
      },
    ],
  });
})();
