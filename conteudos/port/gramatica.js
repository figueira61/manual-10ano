globalThis.Manual = globalThis.Manual || {};

// Português: tema «Gramática». Esta tarefa (Fase 5A, Task 4) escreve os 3 primeiros subtemas da spec §4: origem-portugues,
// processos-fonologicos e etimo-semantica; os outros três vêm na Task 5. Texto escrito para o manual interativo (nenhuma frase
// do manual da aluna).
// Os exemplos vêm dos corpora de esquemas/port/calculo-portugues.js (os mesmos étimos, formas e análises); as definições dos
// processos são as de Manual.portugues.PROCESSOS. Termos e datas «a confirmar com o manual»: as datas dos períodos, o árabe como
// superstrato (ou adstrato), os nomes e a lista de processos da ficha 4. A paragoge, a ditongação e a redução vocálica só aparecem
// no quadro, com a definição, sem exemplo nem pergunta (o corpus não tem exemplos). A restrição só tem um exemplo («homem») e
// nunca é a resposta certa de uma pergunta. Nenhum item distingue o galego-português do português antigo pelas datas.
// Fontes: Modelo baseado em gramática histórica do português, Dicionário Terminológico e informação da CPLP; a confirmar com o
// manual.
(function () {
  const P = Manual.portugues;

  // erro típico de uma opção: a explicação repete sempre o texto exato da opção escolhida
  const erroOpcao = ({ codigo }, opcoes, i, resto) => ({ codigo, opcao: i, explicacao: 'Escolheste «' + opcoes[i] + '». ' + resto });

  // ---------- processos fonológicos: exemplos por processo (étimo > palavra do corpus; «na fala» = processo no uso) ----------
  const EXEMPLOS = {
    'prótese': 'schola- > escola; na fala: lembrar > alembrar',
    'epêntese': 'humile- > humilde; na fala: ritmo > ritimo',
    paragoge: '—',
    'aférese': 'na fala: está > tá; obrigado > brigado',
    'síncope': 'na fala: para > pra; mensa- > mesa',
    'apócope': 'mare- > mar; amare > amar',
    'assimilação': 'nostru- > nosso; vostru- > vosso',
    'dissimilação': 'peregrinu- > pelegrino',
    'metátese': 'primariu- > primeiro',
    'sonorização': 'lupu- > lobo; vita- > vida',
    'palatalização': 'filiu- > filho; folia- > folha',
    'vocalização': 'nocte- > noite; multu- > muito',
    'nasalização': 'manu- > mão',
    'desnasalização': 'luna- > lua',
    'ditongação': '—',
    'monotongação': 'na fala: ouro > oro; roupa > ropa',
    crase: 'solu- > só; dolore- > dor',
    'sinérese': 'na fala: teatro > tiatro; poeta > pueta',
    'redução vocálica': '—',
  };
  const linhasGrupo = (grupo) => P.PROCESSOS.filter((p) => p.grupo === grupo).map((p) => ['**' + p.nome + '**', p.definicao, EXEMPLOS[p.nome]]);
  const CAB_PROCESSOS = ['Processo', 'O que acontece', 'Exemplos'];

  Manual.registarTema('port', {
    id: 'gramatica',
    titulo: 'Gramática',
    subtemas: [
      // ------------------------------------------------------------------ origem e evolução
      {
        id: 'origem-portugues',
        titulo: 'Origem e evolução do português',
        ae: ['Conhecer a origem, a evolução e a distribuição geográfica do Português no mundo.'],
        minutos: 30,
        essencial: [
          {
            tipo: 'texto',
            texto: '**Do latim ao português.** O português é uma língua **românica**: vem do latim que os romanos levaram para a Península Ibérica, a partir de 218 a. C. Não era o latim dos livros, mas o **latim vulgar**, a língua falada todos os dias por soldados, colonos e comerciantes. Aos poucos, o latim vulgar foi substituindo as línguas que já se falavam na Península (as línguas **pré-romanas**), e das mudanças da sua pronúncia ao longo dos séculos nasceu o português.',
          },
          {
            tipo: 'definicao',
            texto: 'O **substrato** é a língua de um povo que desaparece quando outra se impõe, mas que deixa palavras na língua que a substituiu. O **superstrato** é a língua de um povo que chega depois e não substitui a língua que já existe, mas deixa palavras nela.',
          },
          {
            tipo: 'quadro',
            cabecalho: ['Língua de origem', 'Influência', 'Palavras do português'],
            linhas: [
              ['pré-romano (céltico)', 'substrato', '**cerveja**, **carro**, **bico**'],
              ['germânico', 'superstrato', '**guerra**, **guardar**, **branco**, **roubar**, **rico**, **trégua**'],
              ['árabe', 'superstrato (alguns manuais dizem adstrato: a confirmar com o manual)', '**azeite**, **alface**, **almofada**, **aldeia**, **arroz**, **algodão**, **azulejo**, **açúcar**'],
            ],
          },
          {
            tipo: 'texto',
            texto: 'Os povos germânicos chegaram à Península no século V, com a queda do Império Romano do Ocidente, e os árabes a partir do século VIII. Em nenhum dos dois casos a sua língua substituiu o latim vulgar: deixaram sobretudo **palavras**, e por isso a base do português continua a ser latina. Muitas palavras de origem árabe começam por **a-** ou **al-** (o artigo árabe que ficou colado ao nome), como **alface** e **almofada**.',
          },
          {
            tipo: 'texto',
            texto: '**Galego-português e os períodos do português.** No noroeste da Península falava-se uma língua comum, o **galego-português**, em que se escreveram as cantigas medievais. Com o tempo, a língua de Portugal foi-se afastando do galego e deu o **português**, que a tradição divide em períodos. As datas são aproximadas e variam de manual para manual (a confirmar com o manual), e os períodos sobrepõem-se em parte:',
          },
          {
            tipo: 'quadro',
            cabecalho: ['Período', 'Datas aproximadas', 'Marcos'],
            linhas: [
              ['**Romanização e latim vulgar**', 'de 218 a. C. ao séc. V', 'chegada dos romanos à Península Ibérica em 218 a. C.; o latim vulgar substitui as línguas pré-romanas'],
              ['**Galego-português**', 'do séc. IX ao séc. XIV', 'língua comum do noroeste peninsular; cantigas medievais'],
              ['**Português antigo**', 'do séc. XII ao séc. XIV', 'primeiros textos escritos em português; cantigas trovadorescas'],
              ['**Português médio**', 'do séc. XIV ao séc. XVI', 'crónicas de Fernão Lopes; início dos Descobrimentos'],
              ['**Português clássico**', 'do séc. XVI ao séc. XVIII', 'gramática de Fernão de Oliveira (1536); Os Lusíadas (1572)'],
              ['**Português moderno**', 'do séc. XVIII à atualidade', 'normalização ortográfica; acordos ortográficos'],
            ],
          },
          {
            tipo: 'texto',
            texto: '**Distribuição geográfica.** O português é língua oficial de nove países, em quatro continentes. Estes países formam, com outros membros e observadores, a **CPLP** (Comunidade dos Países de Língua Portuguesa), criada em 1996 por sete deles; mais tarde aderiram Timor-Leste e a Guiné Equatorial.',
          },
          {
            tipo: 'quadro',
            cabecalho: ['País', 'Capital', 'Continente', 'Entrada na CPLP'],
            linhas: [
              ['**Angola**', 'Luanda', 'África', '1996'],
              ['**Brasil**', 'Brasília', 'América', '1996'],
              ['**Cabo Verde**', 'Praia', 'África', '1996'],
              ['**Guiné-Bissau**', 'Bissau', 'África', '1996'],
              ['**Guiné Equatorial**', 'Malabo', 'África', '2014'],
              ['**Moçambique**', 'Maputo', 'África', '1996'],
              ['**Portugal**', 'Lisboa', 'Europa', '1996'],
              ['**São Tomé e Príncipe**', 'São Tomé', 'África', '1996'],
              ['**Timor-Leste**', 'Díli', 'Ásia', '2002'],
            ],
          },
          {
            tipo: 'texto',
            texto: 'Em alguns destes países existem **crioulos de base portuguesa**: línguas nascidas do contacto do português com línguas locais, cujo vocabulário vem sobretudo do português. É o caso do crioulo cabo-verdiano (Cabo Verde), do crioulo da Guiné-Bissau, dos crioulos de São Tomé e Príncipe e do crioulo de Ano Bom (Guiné Equatorial).',
          },
          {
            tipo: 'erro-frequente',
            texto: 'O português **não vem do árabe nem do galego**: vem do **latim vulgar**. O árabe e as línguas germânicas só lhe deram palavras (superstrato), e as línguas pré-romanas também (substrato). E o galego-português é a língua de onde o português e o galego se separaram, e não o contrário.',
          },
          {
            tipo: 'texto',
            texto: 'Fonte: modelo baseado em gramática histórica do português e em informação da CPLP; datas e termos a confirmar com o manual.',
          },
        ],
        resumo: [
          'O português é uma língua românica: vem do latim vulgar, levado para a Península Ibérica pelos romanos a partir de 218 a. C.',
          'Substrato: língua que desaparece e deixa palavras (pré-romano: cerveja, carro, bico). Superstrato: língua que chega depois e deixa palavras (germânico: guerra, guardar; árabe: azeite, arroz).',
          'Galego-português: língua comum do noroeste peninsular, das cantigas medievais. Períodos: português antigo, médio, clássico e moderno (datas a confirmar com o manual).',
          'O português é língua oficial de nove países; a CPLP foi criada em 1996 (Timor-Leste aderiu em 2002 e a Guiné Equatorial em 2014).',
          'Há crioulos de base portuguesa, como o cabo-verdiano.',
        ],
        quiz: (() => {
          const o1 = ['guerra', 'azeite', 'cerveja', 'cantar'];
          const o2 = [
            'Substrato: a língua desaparecida deixa palavras na língua que ficou no lugar.',
            'Superstrato: a língua que chega depois deixa palavras sem substituir a que já existe.',
            'Crioulo: uma língua nova nascida do contacto entre o português e línguas locais.',
          ];
          const o3 = ['Moçambique', 'Timor-Leste', 'Cabo Verde', 'Guiné-Bissau'];
          const o4 = ['Português antigo', 'Português clássico', 'Português médio', 'Português moderno'];
          return [
            {
              id: 'origem-portugues-q01',
              tipo: 'escolha',
              enunciado: 'Uma destas palavras tem origem no árabe. Qual?',
              opcoes: o1,
              correta: 1,
              explicacao: 'A palavra «azeite» vem do árabe az-zayt, como «arroz» e «alface». Os árabes chegaram à Península a partir do século VIII e deixaram muitas palavras ao português.',
              errosTipicos: [
                erroOpcao({ codigo: 'palavra_pre_romana_como_arabe' }, o1, 2, 'A palavra «cerveja» vem de uma língua pré-romana (céltica), e não do árabe.'),
                erroOpcao({ codigo: 'palavra_germanica_como_arabe' }, o1, 0, 'A palavra «guerra» vem de uma língua germânica, e não do árabe.'),
                erroOpcao({ codigo: 'palavra_latina_como_arabe' }, o1, 3, 'A palavra «cantar» vem do latim (cantare), e não do árabe.'),
              ],
            },
            {
              id: 'origem-portugues-q02',
              tipo: 'escolha',
              enunciado: 'Cerveja, carro e bico vêm de línguas pré-romanas, que o latim vulgar acabou por substituir. Que influência é esta?',
              opcoes: o2,
              correta: 0,
              explicacao: 'Quando a língua de um povo desaparece mas deixa palavras na língua que a substitui, essa influência chama-se substrato.',
              errosTipicos: [
                erroOpcao({ codigo: 'substrato_como_superstrato' }, o2, 1, 'No superstrato a língua não desaparece nem é substituída; aqui as línguas pré-romanas foram substituídas pelo latim vulgar.'),
                erroOpcao({ codigo: 'substrato_como_crioulo' }, o2, 2, 'Um crioulo nasce do contacto do português com línguas locais; as palavras pré-romanas são anteriores ao português.'),
              ],
            },
            {
              id: 'origem-portugues-q03',
              tipo: 'escolha',
              enunciado: 'Depois da criação da CPLP, em 1996, um país aderiu em 2002. Qual?',
              opcoes: o3,
              correta: 1,
              explicacao: 'Timor-Leste aderiu à CPLP em 2002. Moçambique, Cabo Verde e a Guiné-Bissau estão entre os sete países que a criaram em 1996.',
              errosTipicos: [
                erroOpcao({ codigo: 'mocambique_como_adesao_de_2002' }, o3, 0, 'Moçambique é um dos sete países que criaram a CPLP em 1996.'),
                erroOpcao({ codigo: 'cabo_verde_como_adesao_de_2002' }, o3, 2, 'Cabo Verde é um dos sete países que criaram a CPLP em 1996.'),
                erroOpcao({ codigo: 'guine_bissau_como_adesao_de_2002' }, o3, 3, 'A Guiné-Bissau é um dos sete países que criaram a CPLP em 1996.'),
              ],
            },
            {
              id: 'origem-portugues-q04',
              tipo: 'escolha',
              enunciado: 'Em que período do português se escreveram as crónicas de Fernão Lopes?',
              opcoes: o4,
              correta: 2,
              explicacao: 'As crónicas de Fernão Lopes são um marco do português médio. As cantigas trovadorescas são do português antigo e Os Lusíadas do clássico (datas a confirmar com o manual).',
              errosTipicos: [
                erroOpcao({ codigo: 'portugues_medio_como_antigo' }, o4, 0, 'O português antigo é o das cantigas trovadorescas e dos primeiros textos; as crónicas de Fernão Lopes vêm depois.'),
                erroOpcao({ codigo: 'portugues_medio_como_classico' }, o4, 1, 'O português clássico é o de Os Lusíadas, já no século XVI; as crónicas de Fernão Lopes são anteriores.'),
                erroOpcao({ codigo: 'portugues_medio_como_moderno' }, o4, 3, 'O português moderno vem muito depois (normalização ortográfica e acordos ortográficos).'),
              ],
            },
            {
              id: 'origem-portugues-q05',
              tipo: 'vf',
              enunciado: 'Palavras como «azeite» e «arroz» mostram que o português descende do árabe e não do latim.',
              correta: false,
              explicacao: 'O português descende do latim vulgar. As palavras de origem árabe são empréstimos: o árabe foi um superstrato e não substituiu o latim.',
              errosTipicos: [
                { codigo: 'portugues_como_filho_do_arabe', explicacao: 'O árabe só deixou palavras ao português; a língua de que o português descende é o latim vulgar.' },
              ],
            },
          ];
        })(),
      },
      // ------------------------------------------------------------------ processos fonológicos
      {
        id: 'processos-fonologicos',
        titulo: 'Processos fonológicos',
        ae: ['Reconhecer processos fonológicos que ocorrem no português (na evolução e no uso).'],
        minutos: 45,
        essencial: [
          {
            tipo: 'texto',
            texto: '**O que são.** Um **processo fonológico** é uma mudança nos sons de uma palavra. Estudam-se de dois modos: **na evolução**, quando comparas o **étimo** (a palavra latina de onde vem) com a palavra portuguesa de hoje (**lupu- > lobo**); e **no uso**, quando comparas a forma padrão com a forma que se ouve na fala corrente (**para > pra**). Uma mesma palavra pode passar por **vários processos**, um a seguir ao outro.',
          },
          {
            tipo: 'texto',
            texto: '**Inserção.** Os processos de inserção **acrescentam** um som à palavra. A posição diz qual é: no início, no interior ou no fim.',
          },
          { tipo: 'quadro', cabecalho: CAB_PROCESSOS, linhas: linhasGrupo('inserção') },
          {
            tipo: 'texto',
            texto: '**Supressão.** Os processos de supressão **fazem cair** um som. Para os distinguir, vê **onde** cai: no início (aférese), no interior (síncope) ou no fim (apócope).',
          },
          { tipo: 'quadro', cabecalho: CAB_PROCESSOS, linhas: linhasGrupo('supressão') },
          {
            tipo: 'texto',
            texto: '**Alteração.** Nos processos de alteração um som **muda** (ou dois sons trocam) sem que se acrescente nem caia nenhum.',
          },
          { tipo: 'quadro', cabecalho: CAB_PROCESSOS, linhas: linhasGrupo('alteração') },
          {
            tipo: 'exemplo',
            enunciado: 'Que processos ocorrem na passagem de «**luna- > lua**», e por que ordem?',
            resolucao: [
              '**luna- > lũna**: a vogal passa a ser pronunciada com ressonância nasal (nasalização).',
              '**lũna > lũa**: cai um som no interior da palavra (síncope).',
              '**lũa > lua**: a vogal nasal passa a vogal oral (desnasalização).',
              'Resposta: nasalização, síncope e desnasalização.',
            ],
          },
          {
            tipo: 'exemplo',
            enunciado: 'Que processos ocorrem na passagem de «**factu- > feito**»?',
            resolucao: [
              '**factu- > faito**: a consoante c passa a semivogal (vocalização).',
              '**faito > feito**: a vogal a torna-se semelhante à vogal vizinha (assimilação).',
              'Resposta: vocalização e assimilação.',
            ],
          },
          {
            tipo: 'erro-frequente',
            texto: 'Não confundas a **síncope**, a **apócope** e a **aférese**: a posição do som que cai decide (interior, fim, início). Não confundas a **sonorização** com a **palatalização**: na sonorização uma consoante surda passa a sonora (**lupu- > lobo**, p > b); na palatalização o som passa a ser pronunciado no palato (**filiu- > filho**, li > lh). E, se pedirem **um** processo, procura-o na palavra, mas lembra-te de que a palavra pode ter outros.',
          },
          {
            tipo: 'texto',
            texto: 'Fonte: modelo baseado em gramática histórica do português e em descrição da fala corrente; nomes e lista de processos a confirmar com o manual.',
          },
        ],
        resumo: [
          'Processo fonológico: mudança nos sons de uma palavra, na evolução (do étimo à palavra) ou no uso (da forma padrão à fala corrente).',
          'Inserção: prótese (início), epêntese (interior), paragoge (fim). Supressão: aférese (início), síncope (interior), apócope (fim).',
          'Alteração: assimilação, dissimilação, metátese, sonorização, palatalização, vocalização, nasalização, desnasalização, ditongação, monotongação, crase, sinérese e redução vocálica.',
          'Uma palavra pode ter vários processos (luna- > lua: nasalização, síncope e desnasalização).',
          'Sonorização: consoante surda passa a sonora (lupu- > lobo). Palatalização: som passa ao palato (filiu- > filho).',
        ],
        quiz: (() => {
          const o1 = ['Sonorização', 'Vocalização', 'Palatalização', 'Assimilação'];
          const o2 = ['Síncope', 'Prótese', 'Aférese', 'Apócope'];
          const o3 = ['Sonorização', 'Vocalização', 'Palatalização', 'Assimilação'];
          const o4 = ['Assimilação', 'Palatalização', 'Sonorização', 'Dissimilação'];
          return [
            {
              id: 'processos-fonologicos-q01',
              tipo: 'escolha',
              enunciado: 'Na passagem de «**filiu- > filho**», o grupo li passa a lh. Que processo é?',
              opcoes: o1,
              correta: 2,
              explicacao: 'Quando um som passa a ser pronunciado no palato (li > lh), o processo é a palatalização.',
              errosTipicos: [
                erroOpcao({ codigo: 'palatalizacao_como_sonorizacao' }, o1, 0, 'Na sonorização uma consoante surda passa a sonora (p > b); aqui o som passa ao palato.'),
                erroOpcao({ codigo: 'palatalizacao_como_vocalizacao' }, o1, 1, 'Na vocalização uma consoante passa a vogal ou semivogal; aqui não há vogal nova, o som passa ao palato.'),
                erroOpcao({ codigo: 'palatalizacao_como_assimilacao' }, o1, 3, 'Na assimilação um som imita um som vizinho; aqui o som passa a ser pronunciado no palato.'),
              ],
            },
            {
              id: 'processos-fonologicos-q02',
              tipo: 'escolha',
              enunciado: 'Na fala corrente, «**está**» pronuncia-se muitas vezes «**tá**». Que processo explica a queda da primeira sílaba?',
              opcoes: o2,
              correta: 2,
              explicacao: 'Cai um som no início da palavra (es-): é a aférese.',
              errosTipicos: [
                erroOpcao({ codigo: 'aferese_como_sincope' }, o2, 0, 'Na síncope o som cai no interior da palavra; aqui cai no início.'),
                erroOpcao({ codigo: 'aferese_como_apocope' }, o2, 3, 'Na apócope o som cai no fim da palavra; aqui cai no início.'),
                erroOpcao({ codigo: 'aferese_como_protese' }, o2, 1, 'Na prótese acrescenta-se um som no início; aqui um som cai.'),
              ],
            },
            {
              id: 'processos-fonologicos-q03',
              tipo: 'escolha',
              enunciado: 'Na passagem de «**nocte- > noite**», a consoante c passa a semivogal (i). Que processo é?',
              opcoes: o3,
              correta: 1,
              explicacao: 'Uma consoante que passa a vogal ou a semivogal (c > i) sofre vocalização.',
              errosTipicos: [
                erroOpcao({ codigo: 'vocalizacao_como_sonorizacao' }, o3, 0, 'Na sonorização uma consoante surda passa a sonora e continua consoante; aqui a consoante passa a semivogal.'),
                erroOpcao({ codigo: 'vocalizacao_como_palatalizacao' }, o3, 2, 'Na palatalização o som passa ao palato; aqui a consoante passa a semivogal.'),
                erroOpcao({ codigo: 'vocalizacao_como_assimilacao' }, o3, 3, 'Na assimilação um som imita um som vizinho; aqui a consoante passa a semivogal.'),
              ],
            },
            {
              id: 'processos-fonologicos-q04',
              tipo: 'escolha',
              enunciado: 'Na passagem de «**peregrinu- > pelegrino**», o primeiro r passa a l e fica diferente do outro r. Que processo é?',
              opcoes: o4,
              correta: 3,
              explicacao: 'Um som que se torna diferente de outro semelhante sofre dissimilação (r ... r > l ... r).',
              errosTipicos: [
                erroOpcao({ codigo: 'dissimilacao_como_assimilacao' }, o4, 0, 'Na assimilação os sons ficam mais parecidos; aqui o r passa a l e ficam diferentes.'),
                erroOpcao({ codigo: 'dissimilacao_como_palatalizacao' }, o4, 1, 'Na palatalização o som passa a ser pronunciado no palato; aqui o r passa a l, e fica diferente do outro r.'),
                erroOpcao({ codigo: 'dissimilacao_como_sonorizacao' }, o4, 2, 'Na sonorização uma consoante surda passa a sonora; o r e o l são ambos sonoros.'),
              ],
            },
            {
              id: 'processos-fonologicos-q05',
              tipo: 'vf',
              enunciado: 'Na passagem de «luna-» a «lua» ocorrem três processos: nasalização, síncope e desnasalização.',
              correta: true,
              explicacao: 'luna- > lũna (nasalização), lũna > lũa (síncope), lũa > lua (desnasalização): uma palavra pode ter vários processos.',
              errosTipicos: [
                { codigo: 'palavra_com_um_so_processo', explicacao: 'Uma palavra pode passar por vários processos seguidos; em «lua» há três.' },
              ],
            },
            {
              id: 'processos-fonologicos-q06',
              tipo: 'vf',
              enunciado: 'Em «mare- > mar» cai o -e final, e por isso o processo é a síncope.',
              correta: false,
              explicacao: 'A queda de um som no fim da palavra chama-se apócope. A síncope é a queda de um som no interior da palavra.',
              errosTipicos: [
                { codigo: 'apocope_como_sincope', explicacao: 'Cai um som no fim da palavra: é apócope. A síncope é a queda no interior.' },
              ],
            },
          ];
        })(),
      },
      // ------------------------------------------------------------------ étimo e valores semânticos
      {
        id: 'etimo-semantica',
        titulo: 'Étimo e valores semânticos',
        ae: ['Reconhecer valores semânticos de palavras considerando o respetivo étimo.'],
        minutos: 40,
        essencial: [
          {
            tipo: 'definicao',
            texto: 'O **étimo** de uma palavra é a palavra de que ela vem (a sua origem). Conhecer o étimo ajuda a perceber o **valor semântico** da palavra, isto é, o sentido que ela tem hoje e o que tinha antes.',
          },
          {
            tipo: 'texto',
            texto: '**Palavras divergentes.** São palavras que vêm do **mesmo étimo** e que ficaram com **formas e sentidos diferentes**. Isto acontece porque o étimo chegou ao português por dois caminhos: a **via popular**, a das palavras usadas pelo povo na fala, que mudaram muito (processos fonológicos); e a **via erudita**, a das palavras trazidas mais tarde do latim pelas pessoas cultas, que ficaram mais próximas do étimo.',
          },
          {
            tipo: 'quadro',
            cabecalho: ['Étimo', 'Via popular', 'Via erudita'],
            linhas: [
              ['**directu-**', '**direito** (justo; conjunto de normas)', '**direto** (em linha reta, sem intermediários)'],
              ['**plenu-**', '**cheio** (completamente ocupado)', '**pleno** (completo, total)'],
              ['**strictu-**', '**estreito** (de pouca largura)', '**estrito** (rigoroso, exato)'],
              ['**cathedra-**', '**cadeira** (assento com costas)', '**cátedra** (lugar de professor universitário)'],
              ['**frigidu-**', '**frio** (de temperatura baixa)', '**frígido** (extremamente frio; sem afeto)'],
              ['**integru-**', '**inteiro** (completo, sem faltar nada)', '**íntegro** (honesto; completo)'],
            ],
          },
          {
            tipo: 'texto',
            texto: '**Palavras convergentes.** São palavras que vêm de **étimos diferentes** e que ficaram com a **mesma forma**. O que as separa é o sentido e a origem:',
          },
          {
            tipo: 'quadro',
            cabecalho: ['Palavra', 'Étimos e sentidos'],
            linhas: [
              ['**são**', 'sanu- (saudável); sanctu- (santo); sunt (forma do verbo ser)'],
              ['**rio**', 'rivu- (curso de água); rideo (forma do verbo rir)'],
              ['**pena**', 'poena- (castigo; compaixão); penna- (peça que cobre o corpo das aves)'],
            ],
          },
          {
            tipo: 'texto',
            texto: '**Como mudam os sentidos.** Ao longo do tempo, o sentido de uma palavra pode **alargar-se** (fica mais geral), **restringir-se** (fica mais específico) ou **mudar** (passa a ser outro, sem ficar mais geral nem mais específico). Compara sempre o sentido do étimo com o de hoje:',
          },
          {
            tipo: 'quadro',
            cabecalho: ['Palavra', 'Étimo e sentido do étimo', 'Sentido atual', 'Mudança'],
            linhas: [
              ['**pássaro**', 'passere- (pardal)', 'ave de pequeno porte em geral', 'alargamento'],
              ['**companheiro**', 'companione- (aquele que come o mesmo pão)', 'pessoa que acompanha outra', 'alargamento'],
              ['**homem**', 'homine- (ser humano)', 'ser humano adulto do sexo masculino', 'restrição'],
              ['**livro**', 'libru- (parte interior da casca das árvores)', 'obra escrita encadernada', 'mudança'],
              ['**pessoa**', 'persona- (máscara de teatro)', 'indivíduo da espécie humana', 'mudança'],
              ['**ministro**', 'ministru- (servidor, criado)', 'membro do governo', 'mudança'],
            ],
          },
          {
            tipo: 'erro-frequente',
            texto: 'As palavras **divergentes** têm o **mesmo** étimo e formas diferentes (cheio e pleno); as **convergentes** têm étimos **diferentes** e a mesma forma (rio, o curso de água, e rio, do verbo rir). Não as confundas: pergunta sempre quantos étimos há.',
          },
          {
            tipo: 'texto',
            texto: 'Fonte: modelo baseado em Dicionário Terminológico e gramática histórica do português; termos a confirmar com o manual.',
          },
        ],
        resumo: [
          'Étimo: a palavra de origem. Conhecê-lo ajuda a perceber o sentido de hoje e o do passado.',
          'Divergentes: o mesmo étimo, formas e sentidos diferentes; via popular (cheio) e via erudita (pleno).',
          'Convergentes: étimos diferentes, a mesma forma (rio, curso de água; rio, do verbo rir).',
          'O sentido pode alargar-se (pássaro), restringir-se (homem) ou mudar (livro, pessoa).',
          'Para classificar a mudança, compara o sentido do étimo com o sentido atual.',
        ],
        quiz: (() => {
          const o1 = [
            'Divergentes: mesmo étimo, formas e sentidos diferentes.',
            'Convergentes: vêm de étimos diferentes e têm a mesma forma.',
            'Iguais: vêm do mesmo étimo e têm a mesma forma e o mesmo sentido.',
          ];
          const o2 = ['inteiro', 'estrito', 'cadeira', 'estreito'];
          const o3 = [
            'Restrição, porque o sentido ficou mais específico.',
            'Mudança, porque o sentido passou a ser completamente outro.',
            'Alargamento, porque o sentido ficou muito mais geral.',
          ];
          const o4 = [
            'Mudança, porque o sentido passou a ser completamente outro.',
            'Alargamento, porque o sentido ficou mais geral.',
            'Restrição, porque o sentido ficou mais específico.',
          ];
          return [
            {
              id: 'etimo-semantica-q01',
              tipo: 'escolha',
              enunciado: '«Cheio» e «pleno» vêm do étimo plenu-. Como se classificam estas palavras?',
              opcoes: o1,
              correta: 0,
              explicacao: 'Palavras do mesmo étimo que ficaram com formas e sentidos diferentes são divergentes (cheio, via popular; pleno, via erudita).',
              errosTipicos: [
                erroOpcao({ codigo: 'divergentes_como_convergentes' }, o1, 1, 'As convergentes vêm de étimos diferentes; cheio e pleno vêm do mesmo étimo, plenu-.'),
                erroOpcao({ codigo: 'divergentes_como_palavras_iguais' }, o1, 2, 'Cheio e pleno têm formas e sentidos diferentes, e por isso não são a mesma palavra.'),
              ],
            },
            {
              id: 'etimo-semantica-q02',
              tipo: 'escolha',
              enunciado: 'Qual destas palavras é de via erudita?',
              opcoes: o2,
              correta: 1,
              explicacao: '«Estrito» vem de strictu-, trazido do latim pelos cultos; «estreito» é a forma popular do mesmo étimo. «Cadeira» e «inteiro» são populares.',
              errosTipicos: [
                erroOpcao({ codigo: 'inteiro_como_via_erudita' }, o2, 0, 'A palavra «inteiro» é de via popular; a forma erudita do mesmo étimo (integru-) é «íntegro».'),
                erroOpcao({ codigo: 'cadeira_como_via_erudita' }, o2, 2, 'A palavra «cadeira» é de via popular; a forma erudita do mesmo étimo (cathedra-) é «cátedra».'),
                erroOpcao({ codigo: 'estreito_como_via_erudita' }, o2, 3, 'A palavra «estreito» é de via popular, a que mudou muito na fala; a erudita é «estrito».'),
              ],
            },
            {
              id: 'etimo-semantica-q03',
              tipo: 'escolha',
              enunciado: 'O étimo passere- significava «pardal»; hoje «pássaro» é qualquer ave de pequeno porte. Como evoluiu o sentido da palavra?',
              opcoes: o3,
              correta: 2,
              explicacao: 'De «pardal» (uma só ave) passou-se a «ave de pequeno porte em geral»: o sentido alargou-se.',
              errosTipicos: [
                erroOpcao({ codigo: 'alargamento_como_restricao' }, o3, 0, 'Na restrição o sentido fica mais específico; aqui passou de uma só ave a todas as aves pequenas.'),
                erroOpcao({ codigo: 'alargamento_como_mudanca' }, o3, 1, 'Na mudança o sentido passa a ser outro; aqui o sentido continua a ser o mesmo, mas mais geral.'),
              ],
            },
            {
              id: 'etimo-semantica-q04',
              tipo: 'escolha',
              enunciado: 'O étimo libru- designava a parte interior da casca das árvores; hoje «livro» é uma obra escrita encadernada. Como evoluiu o sentido da palavra?',
              opcoes: o4,
              correta: 0,
              explicacao: 'Da casca de árvore à obra escrita o sentido passou a ser outro, sem ficar mais geral nem mais específico: houve mudança.',
              errosTipicos: [
                erroOpcao({ codigo: 'mudanca_como_alargamento' }, o4, 1, 'No alargamento o sentido fica mais geral; aqui o sentido não é um caso mais geral do antigo.'),
                erroOpcao({ codigo: 'mudanca_como_restricao' }, o4, 2, 'Na restrição o sentido fica mais específico; aqui o sentido passou a ser outro.'),
              ],
            },
            {
              id: 'etimo-semantica-q05',
              tipo: 'vf',
              enunciado: 'As palavras «rio» (curso de água) e «rio» (do verbo rir) são convergentes: vêm de étimos diferentes e têm hoje a mesma forma.',
              correta: true,
              explicacao: 'Uma vem de rivu- e a outra de rideo: étimos diferentes, a mesma forma. É o que define palavras convergentes.',
              errosTipicos: [
                { codigo: 'convergentes_como_divergentes', explicacao: 'As divergentes vêm do mesmo étimo; «rio» vem de rivu- e de rideo, que são étimos diferentes.' },
              ],
            },
          ];
        })(),
      },
    ],
  });
})();
