globalThis.Manual = globalThis.Manual || {};

// Português: tema «Gramática». A Task 4 escreveu os 3 primeiros subtemas da spec §4 (origem-portugues, processos-fonologicos e
// etimo-semantica) e a Task 5 escreve os outros três (funcoes-sintaticas, oracoes e coesao-anafora). Texto escrito para o manual
// interativo (nenhuma frase do manual da aluna).
// Os exemplos vêm dos corpora de esquemas/port/calculo-portugues.js (os mesmos étimos, formas e análises); as definições dos
// processos são as de Manual.portugues.PROCESSOS. Termos e datas «a confirmar com o manual»: as datas dos períodos, o árabe como
// superstrato (ou adstrato), os nomes e a lista de processos da ficha 4. A paragoge, a ditongação e a redução vocálica só aparecem
// no quadro, com a definição, sem exemplo nem pergunta (o corpus não tem exemplos). A restrição só tem um exemplo («homem») e
// nunca é a resposta certa de uma pergunta. Nenhum item distingue o galego-português do português antigo pelas datas.
// Fontes: Modelo baseado em gramática histórica do português, Dicionário Terminológico e informação da CPLP; a confirmar com o
// manual.
// Task 5: as frases e os textos de exemplo de funcoes-sintaticas, oracoes e coesao-anafora são todos do corpus (Manual.portugues:
// frases, complexas e anaforas), com a mesma análise; as definições e os testes das funções são os de FUNCOES. Os itens destacam em
// negrito, na própria frase, um constituinte ou oração não ambíguo; as orações não finitas explicam-se na página e nunca entram em
// itens de contagem. Termos a confirmar com o manual: «coordenada» (primeira oração de uma coordenação), «complemento oblíquo» e
// «modificador do grupo verbal», «subordinada substantiva relativa» e os nomes dos tipos de anáfora.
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

  // funções sintáticas: definição e teste são os de Manual.portugues.FUNCOES (um quadro por nível)
  const CAB_FUNCOES = ['Função', 'O que é', 'Como a reconheces'];
  const linhasFuncoes = (nivel) => P.FUNCOES.filter((f) => f.nivel === nivel).map((f) => ['**' + f.nome + '**', f.definicao, f.teste]);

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
              ['**Português clássico**', 'do séc. XVI ao séc. XVIII', 'Sermões do Padre António Vieira (séc. XVII); Os Lusíadas (1572)'],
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
          const o1 = ['arroz', 'roubar', 'carro', 'amigo'];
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
              correta: 0,
              explicacao: 'A palavra «arroz» vem do árabe ar-ruzz, como «azeite» e «alface». Os árabes chegaram à Península a partir do século VIII e deixaram muitas palavras ao português.',
              errosTipicos: [
                erroOpcao({ codigo: 'palavra_pre_romana_como_arabe' }, o1, 2, 'A palavra «carro» vem de uma língua pré-romana (céltica), e não do árabe.'),
                erroOpcao({ codigo: 'palavra_germanica_como_arabe' }, o1, 1, 'A palavra «roubar» vem de uma língua germânica, e não do árabe.'),
                erroOpcao({ codigo: 'palavra_latina_como_arabe' }, o1, 3, 'A palavra «amigo» vem do latim (amicu-), e não do árabe, embora comece por a-.'),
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
          const o2 = ['Síncope', 'Prótese', 'Apócope', 'Aférese'];
          const o3 = ['Sonorização', 'Vocalização', 'Palatalização', 'Assimilação'];
          const o4 = ['Assimilação', 'Vocalização', 'Sonorização', 'Dissimilação'];
          return [
            {
              id: 'processos-fonologicos-q01',
              tipo: 'escolha',
              enunciado: 'Na passagem de «**filiu- > filho**», o grupo li passa a lh. Que processo é?',
              opcoes: o1,
              correta: 2,
              explicacao: 'Quando o grupo li passa a lh, o som passa a ser pronunciado no palato: o processo chama-se palatalização (aqui não basta dizer que o som imita um vizinho).',
              errosTipicos: [
                erroOpcao({ codigo: 'palatalizacao_como_sonorizacao' }, o1, 0, 'Na sonorização uma consoante surda passa a sonora (p > b); aqui o som passa ao palato.'),
                erroOpcao({ codigo: 'palatalizacao_como_vocalizacao' }, o1, 1, 'Na vocalização uma consoante passa a vogal ou semivogal; aqui não há vogal nova, o som passa ao palato.'),
                erroOpcao({ codigo: 'palatalizacao_como_assimilacao' }, o1, 3, 'Na assimilação um som imita um som vizinho; aqui o som passa a ser pronunciado no palato.'),
              ],
            },
            {
              id: 'processos-fonologicos-q02',
              tipo: 'escolha',
              enunciado: 'Na fala corrente, «**está**» pronuncia-se muitas vezes «**tá**». Que processo explica a queda da sílaba inicial?',
              opcoes: o2,
              correta: 3,
              explicacao: 'Cai a sílaba inicial (es-), no início da palavra: é a aférese.',
              errosTipicos: [
                erroOpcao({ codigo: 'aferese_como_sincope' }, o2, 0, 'Na síncope o som cai no interior da palavra; aqui cai no início.'),
                erroOpcao({ codigo: 'aferese_como_apocope' }, o2, 2, 'Na apócope o som cai no fim da palavra; aqui cai no início.'),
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
                erroOpcao({ codigo: 'dissimilacao_como_vocalizacao' }, o4, 1, 'Na vocalização uma consoante passa a vogal ou semivogal; aqui o r passa a l, que também é uma consoante.'),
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
          const o2 = ['inteiro', 'estrito', 'cadeira', 'estreito'];
          const o3 = [
            'Restrição, porque o sentido ficou mais específico.',
            'Mudança, porque o sentido passou a ser outro.',
            'Alargamento, porque o sentido ficou mais geral.',
          ];
          const o4 = [
            'Mudança, porque o sentido passou a ser diferente do antigo.',
            'Alargamento, porque o sentido ficou mais geral.',
            'Restrição, porque o sentido ficou mais específico.',
          ];
          return [
            {
              id: 'etimo-semantica-q01',
              tipo: 'vf',
              enunciado: '«Cheio» e «pleno» vêm do mesmo étimo, plenu-, e por isso são palavras convergentes.',
              correta: false,
              explicacao: 'Palavras do mesmo étimo que ficaram com formas e sentidos diferentes são divergentes (cheio, via popular; pleno, via erudita). As convergentes vêm de étimos diferentes.',
              errosTipicos: [
                { codigo: 'divergentes_como_convergentes', explicacao: 'As convergentes vêm de étimos diferentes e têm a mesma forma; cheio e pleno vêm do mesmo étimo, plenu-, e têm formas diferentes.' },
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
      // ------------------------------------------------------------------ funções sintáticas
      {
        id: 'funcoes-sintaticas',
        titulo: 'Funções sintáticas',
        ae: ['Analisar com segurança frases simples e complexas (identificação de constituintes e das respetivas funções sintáticas, incluindo complemento do nome e do adjetivo, divisão e classificação de orações, incluindo orações subordinadas substantivas relativas).'],
        minutos: 55,
        essencial: [
          {
            tipo: 'texto',
            texto: '**Constituintes da frase.** Uma frase divide-se em **constituintes**: blocos de palavras que se deslocam, se substituem ou se eliminam em conjunto. Cada constituinte tem um **núcleo**, que lhe dá o nome: o **grupo nominal** tem um nome como núcleo («a professora»), o **grupo verbal** tem um verbo («lê o jornal»), o **grupo adjetival** tem um adjetivo («cheio de água»), o **grupo adverbial** tem um advérbio («cedo») e o **grupo preposicional** começa por uma preposição («do filme», «à Rita»). Cada constituinte desempenha uma **função sintática**, que se descobre com testes.',
          },
          {
            tipo: 'texto',
            texto: '**Funções ao nível da frase.** Estas funções dizem respeito à frase toda. O **sujeito** e o **predicado** dividem a frase em duas partes; o **vocativo** e o **modificador de frase** ficam à parte, ligados à frase inteira.',
          },
          { tipo: 'quadro', cabecalho: CAB_FUNCOES, linhas: linhasFuncoes('frase') },
          {
            tipo: 'texto',
            texto: '**Tipos de sujeito.** O sujeito pode estar escrito ou não. Quando não está, diz-se **nulo**, e há três casos: o **subentendido** (recuperamo-lo pela terminação do verbo), o **indeterminado** (não se sabe, ou não interessa, quem pratica a ação) e o **expletivo** (o verbo não tem sujeito nenhum, como nos verbos de fenómenos da natureza).',
          },
          {
            tipo: 'quadro',
            cabecalho: ['Tipo de sujeito', 'Como reconheces', 'Exemplo'],
            linhas: [
              ['**simples**', 'um só grupo nominal, com que o verbo concorda', '«**O Pedro** lê o jornal.»'],
              ['**composto**', 'dois ou mais grupos nominais ligados, com que o verbo concorda (verbo no plural)', '«**O Pedro e a Rita** montaram a tenda.»'],
              ['**nulo subentendido**', 'não está escrito, mas a terminação do verbo mostra qual é («nós»)', '«Gostamos de chocolate.»'],
              ['**nulo indeterminado**', 'verbo na 3.ª pessoa do plural, sem ninguém que se identifique como sujeito', '«Roubaram a minha bicicleta.»'],
              ['**nulo expletivo**', 'verbo de fenómeno da natureza, que não tem sujeito', '«Chove.»'],
            ],
          },
          {
            tipo: 'texto',
            texto: '**Funções dentro do grupo verbal.** São as funções dos constituintes que acompanham o verbo. Os **complementos** são selecionados pelo verbo; os **modificadores** acrescentam uma circunstância e não são exigidos por ele.',
          },
          { tipo: 'quadro', cabecalho: CAB_FUNCOES, linhas: linhasFuncoes('grupo verbal') },
          {
            tipo: 'texto',
            texto: '**Funções dentro do grupo nominal e do grupo adjetival.** Um grupo nominal pode ter, dentro de si, outros constituintes. O **complemento do nome** é pedido pelo nome; o **modificador do nome** acrescenta uma informação (restritivo, quando restringe a referência; apositivo, quando vem entre vírgulas). O **complemento do adjetivo** é pedido pelo adjetivo e fica dentro do **grupo adjetival** (em «orgulhosa dos filhos», o grupo adjetival tem o adjetivo «orgulhosa» como núcleo e «dos filhos» como complemento do adjetivo).',
          },
          { tipo: 'quadro', cabecalho: CAB_FUNCOES, linhas: linhasFuncoes('grupo nominal') },
          {
            tipo: 'texto',
            texto: '**Os testes.** A função descobre-se experimentando a frase. Faz sempre mais de um teste e fica com o que dá resposta clara.',
          },
          {
            tipo: 'quadro',
            cabecalho: ['Teste', 'Como se faz', 'Serve para'],
            linhas: [
              ['**Substituição pronominal**', 'Troca o constituinte por «o», «a», «os», «as», por «lhe», «lhes» ou pelo «o» invariável', 'complemento direto («o», «a», «os», «as»), complemento indireto («lhe», «lhes») e predicativo do sujeito (o «o» invariável: «A Ana é-o»)'],
              ['**Passiva**', 'Passa a frase para a passiva: o complemento direto passa a sujeito e o sujeito passa a complemento agente da passiva', 'complemento direto e complemento agente da passiva'],
              ['**Pergunta**', 'Pergunta ao verbo «Quem?» ou «O quê?» e vê o que responde', 'sujeito e complemento direto; «Quando?», «Onde?» e «Como?» dão modificadores do grupo verbal'],
              ['**Deslocação**', 'Muda o constituinte de lugar na frase', 'os modificadores mudam de lugar com facilidade; os complementos mudam menos de lugar'],
              ['**Eliminação**', 'Tira o constituinte e vê se a frase continua boa', 'um complemento é exigido pelo verbo; um modificador pode ser eliminado'],
            ],
          },
          {
            tipo: 'esquema',
            id: 'pt-funcoes',
            legenda: 'Quadro de funções sintáticas: escolhe uma função na paleta e toca num constituinte (ou o contrário), marca todos e carrega em «Verificar». A correção diz a função certa e o teste que a justifica. Podes mudar de nível e pedir outra frase.',
          },
          {
            tipo: 'exemplo',
            enunciado: 'Que função tem cada constituinte de «O Pedro ofereceu um livro à Rita.»?',
            resolucao: [
              '**O Pedro** (sujeito): é quem pratica a ação e o verbo concorda com ele.',
              '**um livro** (complemento direto): substitui-se por «o» («O Pedro ofereceu-o à Rita»).',
              '**à Rita** (complemento indireto): substitui-se por «lhe» («O Pedro ofereceu-lhe um livro»).',
              'Resposta: sujeito, complemento direto e complemento indireto.',
            ],
          },
          {
            tipo: 'exemplo',
            enunciado: 'Que função tem cada constituinte de «Felizmente, o Rui chegou cedo.»?',
            resolucao: [
              '**Felizmente** (modificador de frase): não responde a «Quando?», «Onde?» nem «Como?» e comenta a frase toda (quem fala mostra que fica contente).',
              '**o Rui** (sujeito): é quem chegou e o verbo concorda com ele.',
              '**cedo** (modificador do grupo verbal): responde a «Quando?» e pode ser eliminado.',
              'Resposta: modificador de frase, sujeito e modificador do grupo verbal.',
            ],
          },
          {
            tipo: 'erro-frequente',
            texto: '**Complemento direto, indireto e oblíquo.** O complemento indireto vem muitas vezes com «a», mas o que decide é o teste: se se substitui por **«lhe»**, é indireto («O Pedro ofereceu um livro à Rita»); se se substitui por «o», «a», «os», «as», é direto; se o verbo exige uma preposição e nenhuma destas substituições se faz, é **oblíquo** («A Teresa gostou do filme»). Alguns casos admitem duas leituras, e os manuais divergem: em «Os alunos viajaram para Paris.», o destino pode ser visto como complemento oblíquo ou como modificador do grupo verbal. Estes casos não entram nos exercícios.',
          },
          {
            tipo: 'erro-frequente',
            texto: '**Modificador de frase e modificador do grupo verbal.** Não os confundas. O modificador de frase **não responde a «Quando?», «Onde?», «Como?»; comenta a frase toda** («Felizmente, o Rui chegou cedo»). O modificador do grupo verbal responde a uma destas perguntas e acrescenta uma circunstância ao verbo («A professora chegou cedo»: «cedo» responde a «Quando?»).',
          },
          {
            tipo: 'erro-frequente',
            texto: '**Complemento do nome, do adjetivo e modificador do nome.** Pergunta quem pede o constituinte. Se é um **nome** que o exige, é complemento do nome («A Joana é irmã da Marta»); se é um **adjetivo**, é complemento do adjetivo, dentro do grupo adjetival («A Rita está orgulhosa dos filhos»); se nada o exige e apenas acrescenta uma informação, é modificador do nome. Sem vírgulas, o modificador é restritivo («A Rita comprou um casaco azul»); entre vírgulas, é apositivo («A minha tia, professora de Matemática, chegou tarde»).',
          },
          {
            tipo: 'texto',
            texto: 'Fonte: modelo baseado no Dicionário Terminológico e em gramáticas escolares do português; os nomes «complemento oblíquo» e «modificador do grupo verbal» são a confirmar com o manual.',
          },
        ],
        resumo: [
          'Os constituintes (grupos nominal, verbal, preposicional, adjetival e adverbial) têm cada um uma função sintática, que se descobre com testes.',
          'Ao nível da frase: sujeito (simples, composto, nulo subentendido, nulo indeterminado ou nulo expletivo), predicado, vocativo e modificador de frase.',
          'No grupo verbal: complemento direto («o»), indireto («lhe»), oblíquo (o verbo exige a preposição), agente da passiva, predicativos do sujeito e do complemento direto, e modificador do grupo verbal.',
          'Dentro do grupo nominal e do grupo adjetival: complemento do nome, complemento do adjetivo e modificador do nome (restritivo, sem vírgulas; apositivo, entre vírgulas).',
          'O modificador de frase não responde a «Quando?», «Onde?», «Como?» e comenta a frase toda.',
          'Testes: substituição pronominal, passiva, pergunta, deslocação e eliminação.',
        ],
        quiz: (() => {
          const o1 = [
            'Complemento oblíquo (não se substitui por «o» nem por «lhe»)',
            'Modificador do grupo verbal (pode ser eliminado sem estragar a frase)',
            'Complemento indireto (substitui-se por «lhe» ou «lhes»)',
            'Complemento direto (substitui-se por «o», «a», «os» ou «as» no seu lugar)',
          ];
          const o2 = [
            'Modificador do grupo verbal (acrescenta uma circunstância e pode ser eliminado)',
            'Predicativo do sujeito (liga-se a verbo copulativo e concorda com o sujeito)',
            'Complemento direto (substitui-se por «o», «a», «os» ou «as» no seu lugar)',
          ];
          const o3 = [
            'Complemento oblíquo (selecionado pelo verbo, não se substitui por «o»)',
            'Complemento direto (selecionado pelo verbo, substitui-se por «o» ou «a»)',
            'Modificador do grupo verbal (não selecionado pelo verbo, pode sair)',
          ];
          const o4 = [
            'Modificador do nome apositivo (acrescenta informação, pode sair)',
            'Modificador do nome restritivo (acrescenta informação, restringe a referência)',
            'Complemento do nome (selecionado pelo nome, completa o seu sentido)',
          ];
          const o5 = [
            'Modificador do grupo verbal (responde a «Quando?», «Onde?» ou «Como?»)',
            'Modificador de frase (não responde a «Quando?», «Onde?», «Como?»)',
            'Vocativo (nomeia a pessoa a quem se dirige a frase, quando se fala)',
          ];
          const o6 = [
            'Complemento oblíquo (selecionado por um verbo, completa o seu sentido)',
            'Complemento do adjetivo (selecionado por um adjetivo, completa o seu sentido)',
            'Complemento do nome (selecionado por um nome, completa o seu sentido)',
          ];
          return [
            {
              id: 'funcoes-sintaticas-q01',
              tipo: 'escolha',
              enunciado: 'Na frase «O Pedro ofereceu **um livro** à Rita.», qual é a função sintática da expressão destacada?',
              opcoes: o1,
              correta: 3,
              explicacao: 'A expressão «um livro» substitui-se por «o» («O Pedro ofereceu-o à Rita»): é complemento direto. O complemento indireto é «à Rita» (substitui-se por «lhe»).',
              errosTipicos: [
                erroOpcao({ codigo: 'complemento_direto_como_complemento_indireto' }, o1, 2, 'O complemento indireto substitui-se por «lhe» e vem normalmente com «a»; esta expressão não tem preposição e substitui-se por «o».'),
                erroOpcao({ codigo: 'complemento_direto_como_complemento_obliquo' }, o1, 0, 'O complemento oblíquo é exigido pelo verbo com uma preposição e não se substitui por «o»; esta expressão substitui-se por «o».'),
                erroOpcao({ codigo: 'complemento_direto_como_modificador_do_grupo_verbal' }, o1, 1, 'O modificador pode ser eliminado sem estragar a frase; sem «um livro», «O Pedro ofereceu à Rita» fica incompleto.'),
              ],
            },
            {
              id: 'funcoes-sintaticas-q02',
              tipo: 'escolha',
              enunciado: 'Na frase «A Ana é **simpática**.», qual é a função sintática da expressão destacada?',
              opcoes: o2,
              correta: 1,
              explicacao: 'O verbo «ser» é copulativo e «simpática» atribui uma propriedade ao sujeito, concordando com ele em género e número: é predicativo do sujeito. Pronominaliza-se com o «o» invariável («A Ana é-o»), mesmo com sujeito feminino.',
              errosTipicos: [
                erroOpcao({ codigo: 'predicativo_do_sujeito_como_complemento_direto' }, o2, 2, 'O complemento direto liga-se a um verbo transitivo e o pronome concorda com o complemento («a», «os», «as»); aqui o verbo é copulativo e o pronome é o «o» invariável («A Ana é-o»).'),
                erroOpcao({ codigo: 'predicativo_do_sujeito_como_modificador_do_grupo_verbal' }, o2, 0, 'O modificador do grupo verbal acrescenta uma circunstância e pode ser eliminado; «simpática» atribui uma propriedade ao sujeito, concorda com ele e pronominaliza-se com o «o» invariável («A Ana é-o»).'),
              ],
            },
            {
              id: 'funcoes-sintaticas-q03',
              tipo: 'escolha',
              enunciado: 'Na frase «A Teresa gostou **do filme**.», qual é a função sintática da expressão destacada?',
              opcoes: o3,
              correta: 0,
              explicacao: 'O verbo «gostar» exige a preposição «de» e o constituinte não se substitui por «o» nem por «lhe»: é complemento oblíquo. Sem ele, a frase fica incompleta.',
              errosTipicos: [
                erroOpcao({ codigo: 'complemento_obliquo_como_complemento_direto' }, o3, 1, 'O complemento direto não leva preposição; aqui o verbo exige «de» e a expressão não se substitui por «o».'),
                erroOpcao({ codigo: 'complemento_obliquo_como_modificador_do_grupo_verbal' }, o3, 2, 'O modificador pode ser eliminado sem estragar a frase; sem «do filme», «A Teresa gostou» fica incompleto.'),
              ],
            },
            {
              id: 'funcoes-sintaticas-q04',
              tipo: 'escolha',
              enunciado: 'Na frase «A minha tia, **professora de Matemática**, chegou tarde.», qual é a função sintática da expressão destacada?',
              opcoes: o4,
              correta: 0,
              explicacao: 'A expressão vem entre vírgulas e acrescenta uma informação sobre «a minha tia», que se pode retirar sem mudar a referência: é modificador do nome apositivo.',
              errosTipicos: [
                erroOpcao({ codigo: 'modificador_apositivo_como_restritivo' }, o4, 1, 'O modificador restritivo não tem vírgulas; esta expressão vem entre vírgulas e só acrescenta uma informação.'),
                erroOpcao({ codigo: 'modificador_apositivo_como_complemento_do_nome' }, o4, 2, 'O complemento do nome é exigido pelo nome; «a minha tia» não precisa desta expressão para ter sentido.'),
              ],
            },
            {
              id: 'funcoes-sintaticas-q05',
              tipo: 'escolha',
              enunciado: 'Em «**Felizmente**, o Rui chegou cedo.», qual é a função sintática da expressão destacada?',
              opcoes: o5,
              correta: 1,
              explicacao: 'A palavra «felizmente» não responde a «Quando?», «Onde?» nem «Como?» e comenta a frase toda: é modificador de frase.',
              errosTipicos: [
                erroOpcao({ codigo: 'modificador_de_frase_como_modificador_do_grupo_verbal' }, o5, 0, 'O modificador do grupo verbal acrescenta uma circunstância ao verbo; «felizmente» não responde a «Como?» e comenta a frase toda.'),
                erroOpcao({ codigo: 'modificador_de_frase_como_vocativo' }, o5, 2, 'O vocativo nomeia a pessoa a quem se fala; «felizmente» não nomeia ninguém.'),
              ],
            },
            {
              id: 'funcoes-sintaticas-q06',
              tipo: 'escolha',
              enunciado: 'Na frase «A Rita está orgulhosa **dos filhos**.», qual é a função sintática da expressão destacada?',
              opcoes: o6,
              correta: 1,
              explicacao: 'O adjetivo «orgulhosa» exige «dos filhos» para completar o sentido, dentro do grupo adjetival «orgulhosa dos filhos»: é complemento do adjetivo.',
              errosTipicos: [
                erroOpcao({ codigo: 'complemento_do_adjetivo_como_complemento_do_nome' }, o6, 2, 'O complemento do nome é pedido por um nome; aqui quem o pede é o adjetivo «orgulhosa».'),
                erroOpcao({ codigo: 'complemento_do_adjetivo_como_complemento_obliquo' }, o6, 0, 'O complemento oblíquo é exigido pelo verbo; aqui o constituinte completa o adjetivo, dentro do grupo adjetival.'),
              ],
            },
          ];
        })(),
      },
      // ------------------------------------------------------------------ divisão e classificação de orações
      {
        id: 'oracoes',
        titulo: 'Divisão e classificação de orações',
        ae: ['Analisar com segurança frases simples e complexas (identificação de constituintes e das respetivas funções sintáticas, incluindo complemento do nome e do adjetivo, divisão e classificação de orações, incluindo orações subordinadas substantivas relativas).'],
        minutos: 55,
        essencial: [
          {
            tipo: 'texto',
            texto: '**Frase simples e frase complexa.** Uma **frase simples** tem uma só oração; uma **frase complexa** tem duas ou mais. Para dividir uma frase em orações, procura os **verbos**: cada oração tem um verbo principal (nas frases dos exercícios, um verbo com tempo e pessoa). Uma **locução verbal** (um auxiliar mais o verbo principal) conta como **um só verbo**. Em «O Pedro tem estudado muito.» há uma só oração, porque «tem estudado» é uma locução verbal. Em «Quando chegou, jantou.» há duas, porque há dois verbos (chegou e jantou).',
          },
          {
            tipo: 'definicao',
            texto: 'A **oração subordinante** é aquela de que outra oração depende: a subordinada completa-a ou modifica-a. Em «Faltei à aula porque estava doente.», «Faltei à aula» é a subordinante e «porque estava doente» é a subordinada.',
          },
          {
            tipo: 'texto',
            texto: '**Orações coordenadas.** Na **coordenação**, as orações têm o mesmo estatuto: nenhuma depende da outra, e ligam-se por conectores. À primeira oração de uma coordenação chama-se muitas vezes «coordenada» (nome a confirmar com o manual); as seguintes recebem o nome do seu tipo.',
          },
          {
            tipo: 'quadro',
            cabecalho: ['Tipo', 'Conectores', 'Exemplo (oração destacada)'],
            linhas: [
              ['**copulativa**', 'e, nem', '«O Pedro estuda **e a Rita trabalha**.»'],
              ['**adversativa**', 'mas, porém, contudo, no entanto, todavia', '«O Pedro estudou, **mas não passou**.»'],
              ['**disjuntiva**', 'ou', '«Queres chá **ou queres café**?»'],
              ['**conclusiva**', 'por isso, logo, portanto, por conseguinte', '«Choveu toda a noite, **por isso a rua está molhada**.»'],
              ['**explicativa**', 'que, pois', '«Anda depressa, **que é tarde**.»'],
            ],
          },
          {
            tipo: 'texto',
            texto: '**Orações subordinadas substantivas.** Fazem o papel de um nome (por exemplo, de complemento direto ou de sujeito). A **completiva** é introduzida por «que» ou «se», conjunções que ligam a oração ao verbo da subordinante. A **relativa** (a «subordinada substantiva relativa») é introduzida por um pronome relativo, como «quem», e **não tem antecedente**.',
          },
          {
            tipo: 'quadro',
            cabecalho: ['Tipo', 'Conectores', 'Exemplo (oração destacada)'],
            linhas: [
              ['**completiva**', 'que, se', '«O Pedro disse **que vinha**.»'],
              ['**relativa** (sem antecedente)', 'quem', '«**Quem estuda** passa no exame.»'],
            ],
          },
          {
            tipo: 'texto',
            texto: '**Orações subordinadas adjetivas relativas.** Modificam um nome da subordinante, o **antecedente**, e são introduzidas por um pronome ou advérbio relativo («que», «onde»). A **restritiva** não tem vírgula e restringe o antecedente: sem ela, não se sabe de que coisa se fala. A **explicativa** vem isolada por vírgula (entre vírgulas, ou entre vírgula e ponto final) e só acrescenta uma informação sobre o antecedente.',
          },
          {
            tipo: 'quadro',
            cabecalho: ['Tipo', 'Conectores', 'Exemplo (oração destacada)'],
            linhas: [
              ['**restritiva**', 'que, onde', '«Comprei o livro **que a Ana recomendou**.» (antecedente: o livro)'],
              ['**explicativa**', 'que, onde', '«Falei com o Pedro, **que está doente**.» (antecedente: o Pedro)'],
            ],
          },
          {
            tipo: 'texto',
            texto: '**Orações subordinadas adverbiais.** Fazem o papel de um advérbio: indicam a causa, o fim, o tempo, a concessão, a condição, a consequência ou a comparação em relação à subordinante. A **consecutiva** vem quase sempre com uma palavra de intensidade na subordinante, o **correlativo**: «**tão** … **que**», «**tanto** … **que**» ou «**tal** … **que**». Nela, a subordinada exprime a **consequência**; na causal, a subordinada exprime a **causa**.',
          },
          {
            tipo: 'quadro',
            cabecalho: ['Tipo', 'Conectores', 'Exemplo (oração destacada)'],
            linhas: [
              ['**causal**', 'porque, como, visto que, uma vez que, já que', '«Faltei à aula **porque estava doente**.»'],
              ['**final**', 'para que, a fim de que', '«Falou alto **para que todos ouvissem**.»'],
              ['**temporal**', 'quando, enquanto, assim que, logo que, antes que', '«**Quando chegou**, jantou.»'],
              ['**concessiva**', 'embora, ainda que, mesmo que', '«**Embora estivesse cansado**, o Rui terminou o trabalho.»'],
              ['**condicional**', 'se, caso, a menos que', '«**Se chovesse**, ficávamos em casa.»'],
              ['**consecutiva**', 'que (com «tão», «tanto» ou «tal» na subordinante)', '«Estava tão cansada **que adormeceu**.»'],
              ['**comparativa**', 'do que (com «mais» ou «menos» na subordinante)', '«A viagem foi mais longa **do que previmos**.»'],
            ],
          },
          {
            tipo: 'texto',
            texto: '**Orações não finitas.** Há orações cujo verbo está no **infinitivo** («sair»), no **gerúndio** («cantando») ou no **particípio** («terminado»); estas formas não têm tempo e modo próprios, por isso as orações dizem-se **não finitas**. O **infinitivo flexionado** («estudarem», em «para eles estudarem») é também um infinitivo, embora tenha pessoa. Os manuais e os professores divergem na maneira de contar e classificar estas orações (numa frase como «Ele quer sair», há quem conte uma oração e quem conte duas). Por isso, aqui estudam-se, mas **nenhum exercício de contar ou de dividir orações depende delas**: só usamos frases com verbos finitos.',
          },
          {
            tipo: 'quadro',
            cabecalho: ['Dúvida', 'Como decides', 'Exemplos'],
            linhas: [
              ['**Substantiva relativa ou adjetiva relativa?**', 'Vê se a oração tem antecedente: a substantiva relativa não tem; a adjetiva relativa modifica um nome que vem antes.', '«Quem estuda passa no exame.» (sem antecedente); «Comprei o livro que a Ana recomendou.» (antecedente: o livro)'],
              ['**Completiva ou relativa?**', 'Na completiva, «que» é uma conjunção: não se substitui por «o qual» e liga a oração ao verbo. Na relativa, «que» é um pronome: substitui-se por «o qual» e retoma o antecedente.', '«A Rita sabe que o exame é difícil.» (completiva); «Adoro a música que passa na rádio.» (relativa)'],
              ['**Restritiva ou explicativa?**', 'Repara nas vírgulas: sem vírgula, a oração restringe o antecedente; entre vírgulas, só acrescenta uma informação.', '«Conheço a rapariga que ganhou o prémio.» (restritiva); «Chamei a minha avó, que mora perto.» (explicativa)'],
              ['**Explicativa coordenada ou causal subordinada?**', 'A explicativa (com «que» ou «pois») justifica o que acabaste de dizer, muitas vezes uma ordem, e vem sempre depois; não passa para o início da frase. A causal indica a causa de um facto da subordinante e pode vir antes.', '«Anda depressa, que é tarde.» (explicativa); «Como estava cansada, a Rita deitou-se cedo.» (causal)'],
            ],
          },
          {
            tipo: 'exemplo',
            enunciado: 'Divide e classifica as orações de «Estava tão cansada que adormeceu.»',
            resolucao: [
              'Há dois verbos finitos, «estava» e «adormeceu», por isso há duas orações.',
              '**Estava tão cansada** (subordinante): a oração de que a outra depende.',
              '**que adormeceu** (subordinada adverbial consecutiva): exprime a consequência e vem com «tão … que».',
              'Resposta: duas orações, a subordinante e uma subordinada adverbial consecutiva.',
            ],
          },
          {
            tipo: 'erro-frequente',
            texto: '**Contar os verbos auxiliares.** Em «O Pedro tem estudado muito.» não há duas orações, só uma: «tem estudado» é uma locução verbal e conta como um verbo. E o sujeito e o predicado não são orações: uma oração tem um verbo, e o sujeito e o predicado fazem parte da mesma oração.',
          },
          {
            tipo: 'texto',
            texto: 'Fonte: modelo baseado no Dicionário Terminológico e em gramáticas escolares do português; os nomes «subordinada substantiva relativa» e «coordenada» (para a primeira oração) são a confirmar com o manual.',
          },
        ],
        resumo: [
          'Frase simples: uma oração. Frase complexa: duas ou mais. Uma locução verbal conta como um só verbo.',
          'Coordenadas: copulativa (e), adversativa (mas), disjuntiva (ou), conclusiva (por isso, logo) e explicativa (que, pois).',
          'Subordinadas substantivas: completiva (que, se) e relativa (quem, sem antecedente). Adjetivas relativas: restritiva (sem vírgula) e explicativa (entre vírgulas).',
          'Adverbiais: causal, final, temporal, concessiva, condicional, consecutiva («tão … que», «tanto … que», «tal … que») e comparativa.',
          'A explicativa justifica o que se disse e vem depois; a causal indica a causa e pode vir antes.',
          'As orações não finitas (infinitivo, gerúndio, particípio) estudam-se, mas não entram na contagem dos exercícios.',
        ],
        quiz: (() => {
          const o1 = [
            'Duas orações: a frase tem dois verbos, «tem» (auxiliar) e «estudado».',
            'Uma oração: «tem estudado» é uma locução verbal e vale um verbo.',
            'Duas orações: «O Pedro» e «tem estudado muito» são orações à parte.',
          ];
          const o2 = [
            'Subordinada substantiva completiva',
            'Subordinada substantiva relativa',
            'Subordinada adjetiva relativa explicativa',
            'Subordinada adjetiva relativa restritiva',
          ];
          const o3 = [
            'Subordinada adverbial causal',
            'Subordinada adverbial final',
            'Subordinada adverbial consecutiva',
            'Subordinada adverbial comparativa',
          ];
          const o4 = [
            'Coordenada conclusiva',
            'Coordenada adversativa',
            'Coordenada explicativa',
            'Coordenada copulativa',
          ];
          const o6 = [
            'Subordinada substantiva completiva',
            'Subordinada substantiva relativa',
            'Subordinada adjetiva relativa restritiva',
          ];
          return [
            {
              id: 'oracoes-q01',
              tipo: 'escolha',
              enunciado: 'Quantas orações tem a frase «O Pedro tem estudado muito.»?',
              opcoes: o1,
              correta: 1,
              explicacao: 'Há um só verbo principal: «tem estudado» é uma locução verbal (auxiliar e verbo principal) e conta como um verbo. A frase é simples, com uma oração.',
              errosTipicos: [
                erroOpcao({ codigo: 'locucao_verbal_como_duas_oracoes' }, o1, 0, 'Uma locução verbal conta como um só verbo, por isso o auxiliar «tem» não forma outra oração.'),
                erroOpcao({ codigo: 'sujeito_e_predicado_como_oracoes' }, o1, 2, 'Uma oração tem um verbo; o sujeito e o predicado fazem parte da mesma oração e não são orações diferentes.'),
              ],
            },
            {
              id: 'oracoes-q02',
              tipo: 'escolha',
              enunciado: 'Em «Comprei o livro **que a Ana recomendou**.», como se classifica a oração destacada?',
              opcoes: o2,
              correta: 3,
              explicacao: 'A oração modifica o nome «o livro» (o antecedente) e não tem vírgula: restringe o antecedente. É subordinada adjetiva relativa restritiva.',
              errosTipicos: [
                erroOpcao({ codigo: 'restritiva_como_explicativa' }, o2, 2, 'A explicativa vem entre vírgulas e só acrescenta uma informação; aqui não há vírgula e a oração restringe «o livro».'),
                erroOpcao({ codigo: 'restritiva_como_substantiva_relativa' }, o2, 1, 'A relativa substantiva não tem antecedente; aqui «que» retoma «o livro», por isso a relativa é adjetiva.'),
                erroOpcao({ codigo: 'adjetiva_relativa_como_completiva' }, o2, 0, 'Na completiva, «que» é uma conjunção e liga a oração ao verbo; aqui «que» é um pronome relativo que retoma «o livro».'),
              ],
            },
            {
              id: 'oracoes-q03',
              tipo: 'escolha',
              enunciado: 'Em «Estava tão cansada **que adormeceu**.», como se classifica a oração destacada?',
              opcoes: o3,
              correta: 2,
              explicacao: 'A oração exprime a consequência do cansaço e vem com «tão … que». É subordinada adverbial consecutiva.',
              errosTipicos: [
                erroOpcao({ codigo: 'consecutiva_como_causal' }, o3, 0, 'A causal exprime a causa; aqui «adormeceu» é a consequência de estar cansada, e «tão … que» marca a consecutiva.'),
                erroOpcao({ codigo: 'consecutiva_como_final' }, o3, 1, 'A final exprime o objetivo, com «para que»; aqui «adormeceu» é uma consequência e não um objetivo.'),
                erroOpcao({ codigo: 'consecutiva_como_comparativa' }, o3, 3, 'A comparativa compara duas coisas («do que», «como»); aqui «tão … que» liga o cansaço à sua consequência e não compara nada.'),
              ],
            },
            {
              id: 'oracoes-q04',
              tipo: 'escolha',
              enunciado: 'Em «Choveu toda a noite, **por isso a rua está molhada**.», como se classifica a oração destacada?',
              opcoes: o4,
              correta: 0,
              explicacao: 'A oração exprime a conclusão do que se disse antes e está ligada pelo conector «por isso». É coordenada conclusiva.',
              errosTipicos: [
                erroOpcao({ codigo: 'conclusiva_como_explicativa' }, o4, 2, 'A explicativa justifica o que se disse antes, com «que» ou «pois»; aqui a oração tira uma conclusão, com «por isso».'),
                erroOpcao({ codigo: 'conclusiva_como_adversativa' }, o4, 1, 'A adversativa exprime oposição, com «mas» ou «porém»; aqui não há oposição, há uma conclusão.'),
                erroOpcao({ codigo: 'conclusiva_como_copulativa' }, o4, 3, 'A copulativa limita-se a juntar ideias, com «e»; aqui a segunda oração é a conclusão da primeira, marcada por «por isso».'),
              ],
            },
            {
              id: 'oracoes-q05',
              tipo: 'vf',
              enunciado: 'Em «Quem estuda passa no exame.», a oração «Quem estuda» é uma subordinada substantiva relativa, porque «quem» não tem antecedente.',
              correta: true,
              explicacao: 'A oração faz o papel de um nome (é o sujeito de «passa») e o pronome «quem» não retoma nenhum nome anterior. Sem antecedente, é substantiva relativa.',
              errosTipicos: [
                { codigo: 'relativa_substantiva_como_adjetiva', explicacao: 'Uma adjetiva relativa modifica um nome que vem antes (o antecedente); aqui «quem» não tem antecedente, por isso a relativa é substantiva.' },
              ],
            },
            {
              id: 'oracoes-q06',
              tipo: 'escolha',
              enunciado: 'Em «A Rita sabe **que o exame é difícil**.», como se classifica a oração destacada?',
              opcoes: o6,
              correta: 0,
              explicacao: 'A oração completa o verbo «sabe» e «que» é uma conjunção (não se substitui por «o qual»). É subordinada substantiva completiva.',
              errosTipicos: [
                erroOpcao({ codigo: 'completiva_como_relativa_restritiva' }, o6, 2, 'Na adjetiva relativa, «que» é um pronome e retoma um antecedente; aqui «que» é uma conjunção e não há nome que ele retome.'),
                erroOpcao({ codigo: 'completiva_como_relativa_substantiva' }, o6, 1, 'A relativa substantiva é introduzida por «quem», que é um pronome; aqui «que» é uma conjunção que liga a oração ao verbo.'),
              ],
            },
          ];
        })(),
      },
      // ------------------------------------------------------------------ anáfora e coesão
      {
        id: 'coesao-anafora',
        titulo: 'Anáfora e coesão',
        ae: ['Reconhecer a anáfora como mecanismo de coesão e de progressão do texto.'],
        minutos: 35,
        essencial: [
          {
            tipo: 'definicao',
            texto: 'A **coesão referencial** é o que liga as frases de um texto, fazendo-as referir-se às mesmas pessoas, coisas ou factos. A **anáfora** é a expressão que **retoma** algo que já foi dito; aquilo que ela retoma chama-se **antecedente**.',
          },
          {
            tipo: 'texto',
            texto: '**Como se retoma o antecedente.** Há várias maneiras de retomar o mesmo antecedente, e cada uma dá um tipo de anáfora. Para a classificares, olha para a própria expressão anafórica: é um pronome, uma palavra repetida, uma palavra diferente, um grupo nominal que resume uma frase, ou nem sequer está escrita?',
          },
          {
            tipo: 'quadro',
            cabecalho: ['Tipo', 'Como retoma', 'Exemplo (expressão anafórica destacada)', 'Antecedente'],
            linhas: [
              ['**pronominal**', 'um pronome (ele, ela, eles…) retoma o antecedente', '«O Rui encontrou uma velha amiga na estação. **Ele** não a via há dez anos.»', 'O Rui'],
              ['**repetição**', 'repete-se a mesma palavra ou expressão', '«O Rui leu um poema. **O poema** falava do mar.»', 'um poema'],
              ['**sinonímia**', 'usa-se uma palavra de sentido igual ou muito próximo', '«O ladrão fugiu pela janela. **O gatuno** foi apanhado na rua.»', 'O ladrão'],
              ['**hiperonímia**', 'usa-se uma palavra de sentido mais geral (hiperónimo)', '«A avó plantou rosas no jardim. **As flores** perfumam a casa.»', 'rosas'],
              ['**hiponímia**', 'usa-se uma palavra de sentido mais específico (hipónimo)', '«O avô tinha uma ave na gaiola. **O canário** cantava de manhã.»', 'uma ave'],
              ['**expressão nominal**', 'um grupo nominal resume uma frase ou uma oração inteira', '«O governo aumentou os impostos. **A medida** provocou protestos.»', 'O governo aumentou os impostos'],
              ['**elipse**', 'o sujeito não se escreve (sujeito nulo): é ele que retoma o antecedente, e a forma verbal destacada mostra-o', '«O Miguel abriu a janela. **Olhou** para a rua.»', 'O Miguel'],
            ],
          },
          {
            tipo: 'texto',
            texto: '**Catáfora.** Na **catáfora**, a expressão **antecipa** uma referência que só aparece depois, ao contrário da anáfora, que retoma o que veio antes. Em «Quando **ele** chegou a casa, o Rui estava cansado.», só percebes quem é «ele» quando aparece «o Rui». Serve aqui só para a distinguires da anáfora.',
          },
          {
            tipo: 'texto',
            texto: '**Papel no texto.** Sem anáforas, o texto repetiria sempre as mesmas palavras e as frases pareceriam soltas. A anáfora assegura a **coesão** (as frases ligam-se umas às outras) e a **progressão** do texto: cada frase retoma o que já se disse e acrescenta informação nova, e o texto avança sem se repetir.',
          },
          {
            tipo: 'exemplo',
            enunciado: 'Na sequência «O governo aumentou os impostos. A medida provocou protestos.», qual é a expressão anafórica, qual é o seu antecedente e que tipo de anáfora é?',
            resolucao: [
              'A expressão anafórica é **A medida**: não aparece pela primeira vez, retoma algo já dito.',
              'O antecedente é **O governo aumentou os impostos**: a frase toda, e não só um nome.',
              'Como um grupo nominal resume uma frase inteira, é uma anáfora por expressão nominal.',
              'Resposta: expressão anafórica «A medida», antecedente «O governo aumentou os impostos», anáfora por expressão nominal.',
            ],
          },
          {
            tipo: 'erro-frequente',
            texto: '**Hiperonímia e hiponímia.** Compara a expressão anafórica com o antecedente. Se é mais **geral** («as flores» para «rosas»), é hiperonímia; se é mais **específica** («o canário» para «uma ave»), é hiponímia. E não confundas a **elipse** com «falta de sujeito»: na elipse, o sujeito retoma o antecedente («O Miguel abriu a janela. Olhou para a rua»: quem olhou foi o Miguel).',
          },
          {
            tipo: 'texto',
            texto: 'Fonte: textos escritos para o manual interativo; modelo baseado no Dicionário Terminológico e em gramáticas escolares do português; os nomes dos tipos de anáfora são a confirmar com o manual.',
          },
        ],
        resumo: [
          'Coesão referencial: liga as frases de um texto fazendo-as referir-se às mesmas pessoas, coisas ou factos.',
          'Anáfora: expressão que retoma algo já dito; o que retoma é o antecedente.',
          'Tipos: pronominal, repetição, sinonímia, hiperonímia (mais geral), hiponímia (mais específica), expressão nominal (resume uma frase) e elipse (sujeito nulo).',
          'Catáfora: a expressão antecipa uma referência que só aparece depois.',
          'A anáfora assegura a coesão e a progressão do texto: retoma o que já se disse e acrescenta informação nova.',
        ],
        quiz: (() => {
          const o1 = [
            'a velha amiga e o Rui (as duas pessoas da primeira frase)',
            'uma velha amiga (o complemento direto da primeira frase)',
            'o Rui (o sujeito da primeira frase, quem encontrou a amiga)',
            'a estação (o lugar onde se passa a primeira frase)',
          ];
          const o2 = ['Anáfora por repetição', 'Anáfora por hiperonímia', 'Anáfora por hiponímia', 'Anáfora por sinonímia'];
          const o3 = ['Anáfora por hiperonímia', 'Anáfora por sinonímia', 'Anáfora por hiponímia', 'Anáfora por repetição'];
          const o4 = ['Anáfora por repetição', 'Anáfora por elipse', 'Anáfora pronominal'];
          const o6 = [
            'o governo (o sujeito da primeira frase, o que decidiu a medida)',
            'os impostos (o complemento direto da primeira frase)',
            'toda a primeira frase (o facto de os impostos terem subido)',
          ];
          return [
            {
              id: 'coesao-anafora-q01',
              tipo: 'escolha',
              enunciado: 'Em «O Rui encontrou uma velha amiga na estação. **Ele** não a via há dez anos.», qual é o antecedente da expressão destacada?',
              opcoes: o1,
              correta: 2,
              explicacao: 'O pronome «ele» está no masculino singular e retoma quem encontrou a amiga, o sujeito da primeira frase: o antecedente é «o Rui». O pronome «a» é que retoma «uma velha amiga».',
              errosTipicos: [
                erroOpcao({ codigo: 'antecedente_o_complemento_direto' }, o1, 1, 'O pronome «ele» está no masculino e retoma o sujeito da primeira frase; «uma velha amiga» é feminino e é retomada pelo pronome «a».'),
                erroOpcao({ codigo: 'antecedente_as_duas_pessoas' }, o1, 0, 'O pronome «ele» está no masculino singular e retoma uma só pessoa, o Rui; «uma velha amiga» é feminino e é retomada pelo pronome «a».'),
                erroOpcao({ codigo: 'antecedente_o_lugar' }, o1, 3, '«A estação» é o lugar do encontro; o pronome «ele» retoma uma pessoa, o sujeito da primeira frase.'),
              ],
            },
            {
              id: 'coesao-anafora-q02',
              tipo: 'escolha',
              enunciado: 'Em «O ladrão fugiu pela janela. **O gatuno** foi apanhado na rua.», que tipo de anáfora é a expressão destacada?',
              opcoes: o2,
              correta: 3,
              explicacao: '«Gatuno» e «ladrão» têm o mesmo sentido: a expressão retoma o antecedente com uma palavra diferente de sentido igual. É anáfora por sinonímia.',
              errosTipicos: [
                erroOpcao({ codigo: 'sinonimia_como_hiponimia' }, o2, 2, 'Na hiponímia a expressão é mais específica do que o antecedente; «gatuno» não é mais específico do que «ladrão», tem o mesmo sentido.'),
                erroOpcao({ codigo: 'sinonimia_como_repeticao' }, o2, 0, 'Na repetição a palavra é a mesma; aqui a palavra é outra («gatuno» em vez de «ladrão»).'),
                erroOpcao({ codigo: 'sinonimia_como_hiperonimia' }, o2, 1, 'Na hiperonímia a palavra é mais geral que o antecedente; «gatuno» não é mais geral do que «ladrão», tem o mesmo sentido.'),
              ],
            },
            {
              id: 'coesao-anafora-q03',
              tipo: 'escolha',
              enunciado: 'Em «O avô tinha uma ave na gaiola. **O canário** cantava de manhã.», que tipo de anáfora é a expressão destacada?',
              opcoes: o3,
              correta: 2,
              explicacao: '«Canário» é uma palavra mais específica do que «ave» e retoma-a: é anáfora por hiponímia (o hipónimo é o termo mais específico).',
              errosTipicos: [
                erroOpcao({ codigo: 'hiponimia_como_hiperonimia' }, o3, 0, 'Na hiperonímia a expressão é mais geral do que o antecedente; aqui «canário» é mais específico do que «ave».'),
                erroOpcao({ codigo: 'hiponimia_como_repeticao' }, o3, 3, 'Na repetição a palavra é a mesma; aqui a palavra é outra («canário» em vez de «ave»).'),
                erroOpcao({ codigo: 'hiponimia_como_sinonimia' }, o3, 1, 'Na sinonímia as palavras têm o mesmo sentido; «canário» é mais específico do que «ave» e não tem o mesmo sentido.'),
              ],
            },
            {
              id: 'coesao-anafora-q04',
              tipo: 'escolha',
              enunciado: 'Em «A Inês chegou cedo. **Preparou** o jantar.», que tipo de anáfora liga a expressão destacada a «A Inês»?',
              opcoes: o4,
              correta: 1,
              explicacao: 'O sujeito está subentendido e percebe-se pela forma do verbo, sem pronome nem repetição: é anáfora por elipse (sujeito nulo).',
              errosTipicos: [
                erroOpcao({ codigo: 'elipse_como_anafora_pronominal' }, o4, 2, 'Na anáfora pronominal escreve-se um pronome («ela»); aqui nada está escrito, o sujeito percebe-se pelo verbo.'),
                erroOpcao({ codigo: 'elipse_como_repeticao' }, o4, 0, 'Na repetição escreve-se de novo a mesma expressão («A Inês»); aqui o sujeito não se escreve.'),
              ],
            },
            {
              id: 'coesao-anafora-q05',
              tipo: 'vf',
              enunciado: 'Em «Quando **ele** chegou a casa, o Rui estava cansado.», a expressão destacada anuncia um nome que só aparece depois: é uma catáfora.',
              correta: true,
              explicacao: 'A catáfora antecipa uma referência que só surge a seguir: «ele» só se percebe quando aparece «o Rui». Na anáfora, o antecedente vem antes.',
              errosTipicos: [
                { codigo: 'catafora_como_anafora', explicacao: 'Na anáfora, o antecedente vem antes da expressão; aqui «o Rui» só aparece depois de «ele», por isso é catáfora.' },
              ],
            },
            {
              id: 'coesao-anafora-q06',
              tipo: 'escolha',
              enunciado: 'Em «O governo aumentou os impostos. **A medida** provocou protestos.», o que retoma a expressão destacada?',
              opcoes: o6,
              correta: 2,
              explicacao: 'A expressão nominal «a medida» resume o facto inteiro, a frase toda, e não só um nome dela.',
              errosTipicos: [
                erroOpcao({ codigo: 'expressao_nominal_como_retoma_do_sujeito' }, o6, 0, '«A medida» não é o governo; é o que o governo fez, ou seja, a frase toda.'),
                erroOpcao({ codigo: 'expressao_nominal_como_retoma_do_complemento' }, o6, 1, '«A medida» não é só «os impostos»; é o facto de os impostos terem aumentado, ou seja, a frase toda.'),
              ],
            },
          ];
        })(),
      },
    ],
  });
})();
