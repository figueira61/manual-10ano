globalThis.Manual = globalThis.Manual || {};

// Biologia e Geologia — Biologia: tema «Transformação e utilização de energia pelos seres vivos» (Domínio 6 do manual da aluna).
// Ordem dos subtemas e das secções: pontos 6.1–6.2 do índice do manual (spec §9): respiracao-fermentacao (anabolismo e catabolismo;
// respiração aeróbia; fermentação; atividade com Saccharomyces cerevisiae; experiências clássicas; biotecnologia alimentar),
// trocas-plantas (trocas gasosas em diferentes meios; trocas gasosas nas plantas; atividade de observação e de abertura e fecho dos
// estomas) e trocas-animais (trocas gasosas nos animais). Cada frase das AE fica no subtema da spec §4 (as 8 últimas de
// as 15 frases novas de Manual.ae.bg: 5 + 2 + 1).
// Ciência fixa (uma definição por termo, igual à das outras páginas e figuras): a mitocôndria é «onde ocorre a maior parte da
// respiração aeróbia (as etapas depois da glicólise)»; a glicólise ocorre no hialoplasma e é comum à fermentação e à respiração
// (glicose → 2 ácido pirúvico, saldo de 2 ATP e 2 NADH); o ciclo de Krebs, na matriz, produz 2 ATP (e CO₂, NADH e FADH₂); a cadeia
// transportadora e a fosforilação oxidativa, nas cristas, dão 32 ATP; o O₂ só intervém como aceitador final da cadeia
// transportadora (forma H₂O) e não entra no ciclo de Krebs, mas sem O₂ a cadeia para, o NAD⁺ e o FAD não se regeneram e o ciclo de
// Krebs também para. Fermentação: a redução do ácido pirúvico regenera o NAD⁺ para a glicólise continuar, e só a glicólise produz
// ATP (2 por glicose). Total da respiração aeróbia: 2 + 2 + 32 = 36 ATP (a confirmar com o manual). Diz-se «ácido lático» e «ácido
// pirúvico». Procariontes: as etapas fazem-se no citoplasma e na membrana. Estomas: abre com luz se houver água e o CO₂ não for
// alto; sem água fecha (sobrepõe-se à luz); entra K⁺ → entra água por osmose → células-guarda túrgidas → o ostíolo abre.
// Trocas gasosas: o O₂ difunde-se pior na água; uma superfície respiratória eficiente é fina, húmida, grande e vascularizada; no
// inseto as traqueias levam o O₂ diretamente às células (não é o sangue); peixe: contracorrente e ventilação unidirecional; ave:
// sacos aéreos e fluxo unidirecional; mamífero: alvéolos e ventilação em dois sentidos; anfíbio: pulmões simples e pele.
// Os valores de Biologia (ATP, equações, locais, leveduras, estomas) vêm de Manual.dadosBiologia e de Manual.biologia. A osmose
// usa a definição de «Membrana e transportes» (4B).
(function () {
  const D = Manual.dadosBiologia;
  const B = Manual.biologia;

  // ---------- formatação ----------
  const dec = (x) => String(x).replace('.', ',');
  const um = (x) => dec(x.toFixed(1));
  const mol = (n, f) => (n === 1 ? f : n + ' ' + f);

  // códigos de outros temas reutilizados (o mesmo erro de conceção, o mesmo código): são emitidos pelos geradores de Obtenção de
  // matéria e pelo tema Distribuição de matéria e por isso não se escrevem aqui na forma literal que o teste CODIGOS_ESCRITOS
  // leria como «código escrito» (ver esse teste)
  const HEMOLINFA_COM_GASES = 'hemolinfa_do_inseto_com_gases';
  const HIPERTONICO_COMO_HIPOTONICO = 'hipertonico_como_hipotonico_na_celula_vegetal';

  // erro típico de uma opção: a explicação repete sempre o texto exato da opção escolhida
  const erroOpcao = ({ codigo }, opcoes, i, resto) => ({ codigo, opcao: i, explicacao: 'Escolheste «' + opcoes[i] + '» ' + resto });

  // definições partilhadas com outras páginas (uma só definição por termo)
  const OSMOSE = 'difusão da água através da membrana, do meio com menos solutos para o meio com mais solutos';
  const O2_AGUA = 'O O₂ difunde-se pior na água do que no ar: a água dissolve pouco O₂ (muito menos do que o ar tem, e ainda menos quando está quente) e o O₂ difunde-se muito mais devagar num líquido do que num gás.';

  // ---------- respiração e fermentação (de Manual.dadosBiologia.respiracao e Manual.biologia) ----------
  const R = D.respiracao;
  const G = R.porGlicose;
  const P = R.processos;
  const ATP_GLI = G.glicolise.atp, NADH_GLI = G.glicolise.nadh, ATP_KREBS = G.krebs.atp, ATP_CADEIA = G.cadeia.atp, ATP_AER = G.aerobia, ATP_FERM = G.fermentacao;
  const EQ_AER = 'C₆H₁₂O₆ + ' + mol(P.aerobia.o2, 'O₂') + ' → ' + mol(P.aerobia.co2, 'CO₂') + ' + ' + mol(P.aerobia.h2o, 'H₂O');
  const EQ_ALC = 'C₆H₁₂O₆ → ' + mol(P.alcoolica.etanol, 'C₂H₅OH') + ' + ' + mol(P.alcoolica.co2, 'CO₂');
  const EQ_LAT = 'C₆H₁₂O₆ → ' + mol(P.latica.acidoLatico, 'C₃H₆O₃');
  const REPARTICAO = ATP_GLI + ' + ' + ATP_KREBS + ' + ' + ATP_CADEIA + ' = ' + ATP_AER;

  // quadro das etapas da respiração aeróbia (nomes, locais, entradas, saídas e ATP de B.etapasRespiracao)
  const REDOX = {
    glicolise: 'a glicose é oxidada e o NAD⁺ é reduzido a NADH; fosforilação: forma-se ATP a partir de ADP + Pi',
    acetilCoA: 'o ácido pirúvico é oxidado e o NAD⁺ é reduzido a NADH; liberta CO₂',
    krebs: 'o acetil-CoA é oxidado e o NAD⁺ e o FAD são reduzidos a NADH e FADH₂; fosforilação: forma-se ATP',
    cadeia: 'o NADH e o FADH₂ são oxidados (regeneram NAD⁺ e FAD) e o O₂ é reduzido a H₂O; fosforilação oxidativa: forma-se ATP',
  };
  const LINHAS_ETAPAS = B.etapasRespiracao('aerobia').map((e) => [
    '**' + e.nome[0].toUpperCase() + e.nome.slice(1) + '** (' + (e.etapa === 'cadeia' ? 'nas cristas, a membrana interna' : e.local) + ')',
    e.entradas.join(', ') + ' → ' + e.saidas.join(', '),
    e.atp ? e.atp + ' ATP' : 'nenhum',
    REDOX[e.etapa],
  ]);

  // dados do modelo das leveduras (de Manual.biologia.co2Leveduras): CO₂ recolhido em 10 minutos, com glicose
  const T_LEV = [10, 20, 30, 40, 50, 60];
  const MIN_LEV = 10;
  const LINHAS_LEVEDURAS = T_LEV.map((t) => [t + ' °C, com glicose', um(B.co2Leveduras({ t, glicose: true, minutos: MIN_LEV }))]);
  LINHAS_LEVEDURAS.push([D.leveduras.tOtima[0] + ' °C, sem glicose (controlo)', um(B.co2Leveduras({ t: D.leveduras.tOtima[0], glicose: false, minutos: MIN_LEV }))]);
  const OTIMO = D.leveduras.tOtima[0] + '–' + D.leveduras.tOtima[1];

  // ---------- estomas (de Manual.biologia.estadoEstoma) ----------
  const sn = (b) => (b ? 'sim' : 'não');
  const LINHAS_ESTOMA = [];
  for (const luz of [true, false]) {
    for (const agua of [true, false]) {
      for (const co2 of [true, false]) {
        const e = B.estadoEstoma({ luz, aguaSolo: agua, co2Alto: co2 });
        LINHAS_ESTOMA.push([sn(luz), sn(agua), sn(co2), e.k === 'entra' ? 'entram' : 'saem', e.ostiolo === 'aberto' ? '**aberto**' : '**fechado**']);
      }
    }
  }

  Manual.registarTema('bg', {
    id: 'energia',
    titulo: 'Transformação e utilização de energia pelos seres vivos',
    subtemas: [
      // ------------------------------------------------------------------ 6.1
      {
        id: 'respiracao-fermentacao',
        titulo: 'Respiração aeróbia e fermentação',
        ae: [
          'Comparar os processos de fermentação (alcoólica, lática) e respiração aeróbia, identificando etapas comuns, sua localização na célula, reações de fosforilação/desfosforilação, oxidação/redução e produtos.',
          'Comparar fermentação e respiração aeróbia em termos do nível do balanço energético destes processos.',
          'Interpretar dados experimentais relativos a fermentação e respiração aeróbia mobilizando conhecimentos de Química (processos exoenergéticos e endoenergéticos).',
          'Relacionar a ultraestrutura de células procarióticas e eucarióticas (mitocôndria) com as etapas da fermentação e respiração.',
          'Planificar e realizar atividades laboratoriais/experimentais sobre metabolismo (fabrico de pão ou bebidas fermentadas por leveduras), problematizando, formulando hipóteses e avaliando criticamente procedimentos e resultados.',
        ],
        minutos: 90,
        essencial: [
          {
            tipo: 'texto',
            texto: '**Metabolismo: anabolismo e catabolismo.** O **metabolismo** é o conjunto das reações químicas de uma célula. Divide-se em **anabolismo**, que constrói moléculas complexas a partir de moléculas simples (como a fotossíntese, que forma glicose), e **catabolismo**, que degrada moléculas complexas em moléculas simples (como a respiração, que degrada a glicose). Como em Química, as reações que libertam energia são **exoenergéticas** (as exotérmicas, quando a energia sai como calor) e as que absorvem energia são **endoenergéticas** (as endotérmicas, quando a energia entra como calor): o catabolismo é, em geral, exoenergético e o anabolismo é endoenergético.',
          },
          {
            tipo: 'quadro',
            cabecalho: ['', 'Anabolismo', 'Catabolismo'],
            linhas: [
              ['O que faz', 'constrói moléculas complexas a partir de moléculas simples', 'degrada moléculas complexas em moléculas simples'],
              ['Energia', 'endoenergético: consome energia (do ATP)', 'exoenergético: liberta energia (parte fica guardada em ATP)'],
              ['Exemplos', 'fotossíntese, síntese de proteínas', 'respiração aeróbia, fermentação'],
            ],
          },
          {
            tipo: 'texto',
            texto: '**ATP, fosforilação e desfosforilação.** A célula não usa diretamente a energia da glicose: guarda-a no **ATP**, o intermediário energético. A **fosforilação** é a ligação de um grupo fosfato (Pi) ao ADP, que forma ATP e absorve energia (é endoenergética). A **desfosforilação** é a perda desse grupo fosfato: o ATP passa a ADP + Pi e liberta energia (é exoenergética), que a célula usa no transporte ativo, na síntese de moléculas e no movimento.',
          },
          {
            tipo: 'texto',
            texto: '**Oxidação e redução.** Como em Química, a **oxidação** é a perda de eletrões e a **redução** é o ganho de eletrões, e acontecem sempre juntas. Nos seres vivos, os eletrões (com H⁺) são levados por transportadores: o **NAD⁺** e o **FAD** são **reduzidos** a **NADH** e **FADH₂** (ganham eletrões) e o NADH e o FADH₂ são **oxidados** de volta a NAD⁺ e FAD (perdem eletrões). A glicose vai sendo oxidada, e a energia que isso liberta é guardada em ATP.',
          },
          {
            tipo: 'texto',
            texto: '**Glicólise.** A glicólise é a primeira etapa e é **comum à fermentação e à respiração aeróbia**. Ocorre no **hialoplasma**, não precisa de O₂ e degrada a glicose em duas moléculas de **ácido pirúvico**, com um saldo de ' + ATP_GLI + ' ATP (por fosforilação) e ' + NADH_GLI + ' NADH (o NAD⁺ é reduzido). Para a glicólise continuar, é preciso regenerar o NAD⁺: é o que faz a etapa seguinte, com O₂ (respiração aeróbia) ou sem O₂ (fermentação).',
          },
          {
            tipo: 'texto',
            texto: '**Respiração aeróbia.** Com O₂, o ácido pirúvico segue do hialoplasma para a mitocôndria, onde ocorre a maior parte da respiração aeróbia (as etapas depois da glicólise): a **formação de acetil-CoA** e o **ciclo de Krebs**, na **matriz**, e a **cadeia transportadora de eletrões** com a **fosforilação oxidativa**, nas **cristas** (a membrana interna). Na matriz, o ácido pirúvico perde CO₂ e dá acetil-CoA, e o ciclo de Krebs liberta CO₂, forma NADH e FADH₂ e produz ' + ATP_KREBS + ' ATP por glicose. Na cadeia, o NADH e o FADH₂ são oxidados, os eletrões passam de um transportador a outro e a energia que se liberta forma ' + ATP_CADEIA + ' ATP por fosforilação oxidativa.',
          },
          {
            tipo: 'quadro',
            cabecalho: ['Etapa (onde)', 'Entra → sai', 'ATP por glicose', 'Oxidação-redução e fosforilação'],
            linhas: LINHAS_ETAPAS,
          },
          {
            tipo: 'esquema',
            id: 'fig-mitocondria',
            legenda: 'A mitocôndria em corte: toca na figura para separar as peças (membrana externa, membrana interna, cristas, espaço intermembranar, matriz, DNA e ribossomas) e ver onde ocorre cada etapa. As cristas aumentam a superfície da membrana interna, onde ficam as cadeias transportadoras.',
          },
          {
            tipo: 'texto',
            texto: '**O papel do O₂.** O O₂ não entra no ciclo de Krebs: é o **aceitador final de eletrões da cadeia transportadora** (nas cristas), onde se junta aos eletrões e ao H⁺ e forma H₂O. Mas sem O₂ a cadeia para, o NAD⁺ e o FAD não se regeneram e o ciclo de Krebs também para (a formação de acetil-CoA também). Por isso, sem O₂, só a glicólise continua, com a fermentação a regenerar o NAD⁺.',
          },
          {
            tipo: 'esquema',
            id: 'bg-respiracao',
            opcoes: { o2: true, organismo: 'levedura' },
            legenda: 'Com O₂: vê as quatro etapas, onde ocorrem (hialoplasma, matriz e cristas), o que entra e o que sai de cada uma, e a barra do ATP produzido por glicose. Muda para «sem O₂» para ver que etapas param. É um modelo qualitativo por glicose.',
          },
          {
            tipo: 'texto',
            texto: '**Equação global da respiração aeróbia.** Por glicose: ' + EQ_AER + ' + energia (ATP). A glicose é oxidada a CO₂ (que sai na formação de acetil-CoA e no ciclo de Krebs) e o O₂ é reduzido a H₂O na cadeia transportadora. A respiração aeróbia é exoenergética: parte da energia fica guardada em ATP e a restante dissipa-se como calor.',
          },
          {
            tipo: 'texto',
            texto: '**Procariontes.** As células procarióticas (como as bactérias) não têm mitocôndrias, mas algumas fazem respiração aeróbia: as etapas fazem-se no **citoplasma** (a glicólise, a formação de acetil-CoA e o ciclo de Krebs) e na **membrana** (a cadeia transportadora). Muda a estrutura onde ocorrem, mas as etapas são as mesmas.',
          },
          {
            tipo: 'texto',
            texto: '**Fermentação.** Sem O₂, a cadeia transportadora e o ciclo de Krebs param e o ácido pirúvico é **reduzido** no hialoplasma. É essa redução que **regenera o NAD⁺** (o NADH é oxidado) e deixa a glicólise continuar. Só a glicólise produz ATP, por isso a fermentação rende ' + ATP_FERM + ' ATP por glicose. Na **fermentação alcoólica**, o ácido pirúvico perde CO₂ e é reduzido a etanol; na **fermentação lática**, é reduzido a ácido lático.',
          },
          {
            tipo: 'quadro',
            cabecalho: ['', 'Fermentação alcoólica', 'Fermentação lática'],
            linhas: [
              ['Seres', 'leveduras (como Saccharomyces cerevisiae)', 'bactérias láticas; células musculares com pouco O₂'],
              ['Produtos finais', 'etanol e CO₂', 'ácido lático'],
              ['Equação por glicose', EQ_ALC, EQ_LAT],
              ['ATP por glicose', String(ATP_FERM), String(ATP_FERM)],
              ['Aplicações', 'pão, vinho, cerveja', 'iogurte, queijo'],
            ],
          },
          {
            tipo: 'esquema',
            id: 'bg-respiracao',
            opcoes: { o2: false, organismo: 'levedura' },
            legenda: 'Sem O₂: ficam só a glicólise e a redução do ácido pirúvico, com a barra do ATP. Escolhe levedura (fermentação alcoólica) ou célula muscular (fermentação lática) e vê as etapas da respiração aeróbia paradas e porquê.',
          },
          {
            tipo: 'texto',
            texto: '**Balanço energético: fermentação contra respiração aeróbia.** Por glicose, a respiração aeróbia rende ' + ATP_AER + ' ATP (' + REPARTICAO + ': ' + ATP_GLI + ' da glicólise, ' + ATP_KREBS + ' do ciclo de Krebs e ' + ATP_CADEIA + ' da cadeia transportadora e da fosforilação oxidativa) e a fermentação rende só ' + ATP_FERM + ' ATP (os da glicólise). Rende muito menos porque a fermentação para no ácido pirúvico: só o reduz para regenerar o NAD⁺, e a maior parte da energia da glicose fica nos produtos (etanol ou ácido lático). O total de ' + ATP_AER + ' ATP é o valor usado aqui (a confirmar com o manual, porque há manuais com outros valores).',
          },
          {
            tipo: 'quadro',
            cabecalho: ['Etapa', 'Respiração aeróbia', 'Fermentação'],
            linhas: [
              ['Glicólise', ATP_GLI + ' ATP', ATP_GLI + ' ATP'],
              ['Ciclo de Krebs', ATP_KREBS + ' ATP', 'para sem O₂: 0 ATP'],
              ['Cadeia transportadora e fosforilação oxidativa', ATP_CADEIA + ' ATP', 'para sem O₂: 0 ATP'],
              ['**Total por glicose**', '**' + ATP_AER + ' ATP**', '**' + ATP_FERM + ' ATP**'],
            ],
          },
          {
            tipo: 'texto',
            texto: '**Atividade prática: fermentação por leveduras (planificar e realizar).** Problema: como varia a fermentação do açúcar por Saccharomyces cerevisiae (a levedura de padeiro) com a temperatura? **Hipótese:** a produção de CO₂ aumenta com a temperatura até um ótimo, de cerca de ' + OTIMO + ' °C, e desce depois (por volta dos ' + D.leveduras.tDesnatura + ' °C as enzimas desnaturam); sem glicose não há fermentação.',
          },
          ...[
            '**Variáveis.** A **variável independente** é a temperatura da suspensão (por exemplo, ' + T_LEV.slice(0, -1).join(', ') + ' e ' + T_LEV[T_LEV.length - 1] + ' °C, em banhos-maria). A **variável dependente** é o volume de CO₂ libertado em ' + MIN_LEV + ' minutos, em mL, recolhido numa seringa ou num tubo invertido cheio de água. As **variáveis controladas** são a massa de levedura, o volume e a concentração da solução de glicose, o tempo e o pH.',
            '**Controlo.** Um tubo com levedura em água, **sem glicose** (para mostrar que o CO₂ vem da fermentação do açúcar), e um tubo com levedura fervida e glicose (as enzimas desnaturadas não fermentam); faz réplicas de cada temperatura.',
            '**Procedimento.** 1) Prepara uma suspensão de levedura de padeiro numa solução de glicose. 2) Distribui-a por tubos iguais e põe cada tubo num banho-maria a uma temperatura. 3) Liga cada tubo a uma seringa ou a um tubo invertido. 4) Deixa decorrer ' + MIN_LEV + ' minutos e lê o volume de gás. 5) Para confirmar que o gás é CO₂, borbulha-o em água de cal (fica turva).',
          ].map((texto) => ({ tipo: 'texto', texto })),
          {
            tipo: 'quadro',
            cabecalho: ['Montagem (modelo, não são medições)', 'CO₂ em ' + MIN_LEV + ' minutos (mL)'],
            linhas: LINHAS_LEVEDURAS,
          },
          {
            tipo: 'texto',
            texto: '**Resultados.** O CO₂ aumenta com a temperatura até ao ótimo (cerca de ' + OTIMO + ' °C), desce depois e é nulo a ' + D.leveduras.tDesnatura + ' °C e acima, quando as enzimas desnaturam, e no tubo sem glicose. Como a fermentação é exoenergética, o tubo aquece um pouco. Avalia criticamente: a temperatura do banho tem de se manter constante, a levedura tem de estar bem misturada e o tempo e o volume lidos têm de ser iguais em todos os tubos.',
          },
          {
            tipo: 'texto',
            texto: '**Experiências clássicas.** Louis Pasteur (século XIX) mostrou que a fermentação é feita por seres vivos, as leveduras, e não por uma simples reação química do açúcar; e observou que, com O₂, a levedura consome menos açúcar para obter a mesma energia (o efeito de Pasteur), o que é coerente com os ' + ATP_FERM + ' ATP da fermentação contra os ' + ATP_AER + ' da respiração aeróbia. Eduard Buchner (1897) mostrou que um extrato de leveduras, sem células vivas, também fermenta o açúcar: a fermentação é feita por enzimas.',
          },
          {
            tipo: 'texto',
            texto: '**Biotecnologia alimentar.** O **pão** leveda porque a levedura fermenta o açúcar da massa e o CO₂ forma bolhas que a fazem crescer; o etanol evapora-se no forno. No **iogurte**, bactérias láticas fermentam o açúcar do leite (a lactose) em ácido lático, que baixa o pH e faz coagular o leite.',
          },
          {
            tipo: 'texto',
            texto: '**Curiosidade.** O pão leveda com levedura há milhares de anos, muito antes de se saber que a levedura é um ser vivo.',
          },
          {
            tipo: 'erro-frequente',
            texto: 'O O₂ **não entra no ciclo de Krebs**: é o aceitador final de eletrões da cadeia transportadora. O ciclo de Krebs produz ATP (' + ATP_KREBS + ' por glicose), mas sem O₂ a cadeia para, o NAD⁺ e o FAD não se regeneram e o ciclo de Krebs também para. A **mitocôndria** é onde ocorre a maior parte da respiração aeróbia, e não toda: a glicólise ocorre no hialoplasma e é comum à fermentação. A fermentação rende só ' + ATP_FERM + ' ATP porque só a glicólise produz ATP.',
          },
        ],
        resumo: [
          'Anabolismo constrói moléculas (endoenergético) e catabolismo degrada-as (exoenergético). O ATP é o intermediário: a fosforilação forma-o e a desfosforilação liberta energia.',
          'Glicólise no hialoplasma, comum à fermentação e à respiração: glicose → 2 ácido pirúvico, saldo de ' + ATP_GLI + ' ATP e ' + NADH_GLI + ' NADH.',
          'A mitocôndria é onde ocorre a maior parte da respiração aeróbia (as etapas depois da glicólise): ciclo de Krebs na matriz (' + ATP_KREBS + ' ATP, CO₂, NADH, FADH₂) e cadeia transportadora nas cristas (' + ATP_CADEIA + ' ATP). Nos procariontes, no citoplasma e na membrana.',
          'O O₂ não entra no ciclo de Krebs: é o aceitador final da cadeia transportadora (forma H₂O). Sem O₂ a cadeia para, o NAD⁺ e o FAD não se regeneram e o ciclo de Krebs também para.',
          'Fermentação: a redução do ácido pirúvico regenera o NAD⁺ (alcoólica: etanol e CO₂; lática: ácido lático) e só a glicólise produz ATP: ' + ATP_FERM + ' por glicose.',
          'Balanço por glicose: ' + REPARTICAO + ' ATP na respiração aeróbia (a confirmar com o manual) contra ' + ATP_FERM + ' ATP na fermentação.',
          'Atividade com Saccharomyces cerevisiae: o CO₂ sobe com a temperatura até ao ótimo e é nulo sem glicose; Pasteur e Buchner; pão e iogurte.',
        ],
        quiz: (() => {
          const o1 = [
            'Na glicólise, no hialoplasma, ao oxidar a glicose.',
            'No ciclo de Krebs, na matriz, ao oxidar o acetil-CoA.',
            'Na cadeia transportadora, nas cristas da membrana interna.',
            'Na formação de acetil-CoA, à entrada da mitocôndria.',
          ];
          const o3 = [
            'A glicólise, porque precisa de O₂ para a oxidação da glicose.',
            'O ciclo de Krebs, porque o NAD⁺ e o FAD não se regeneram.',
            'Nenhuma, porque o O₂ só intervém na cadeia transportadora.',
            'A redução do ácido pirúvico, porque precisa do O₂ para ocorrer.',
          ];
          const o4 = [
            'A fermentação não tem glicólise, e rende só o ATP da redução do ácido pirúvico.',
            'A fermentação usa a cadeia transportadora, mas com menos O₂ rende ' + ATP_FERM + ' ATP.',
            'A redução do ácido pirúvico gasta ATP, por isso o saldo desce para ' + ATP_FERM + ' ATP.',
            'Só a glicólise dá ATP, e a redução do ácido pirúvico regenera o NAD⁺.',
          ];
          const o5 = [
            'Etanol e CO₂, como numa levedura ativa.',
            'Ácido lático, do ácido pirúvico reduzido.',
            'CO₂ e H₂O, como na respiração aeróbia da célula.',
            'Ácido pirúvico, que se acumula nas células.',
          ];
          const o6 = [
            'Só no citoplasma, porque não há mitocôndrias para a cadeia.',
            'Em mitocôndrias minúsculas, como as das células eucarióticas.',
            'No citoplasma e na membrana, onde fica a cadeia transportadora.',
            'Em nenhuma etapa: sem mitocôndrias só pode haver fermentação.',
          ];
          return [
            {
              id: 'respiracao-fermentacao-q01',
              tipo: 'escolha',
              enunciado: 'Numa célula de levedura com O₂, em que etapa se junta o O₂ aos eletrões e ao H⁺ para formar H₂O?',
              opcoes: o1,
              correta: 2,
              explicacao: 'O O₂ é o aceitador final de eletrões da cadeia transportadora, nas cristas, onde forma H₂O; não intervém na glicólise, no ciclo de Krebs nem na formação de acetil-CoA.',
              errosTipicos: [
                erroOpcao({ codigo: 'o2_aceitador_na_glicolise' }, o1, 0, 'A glicólise não precisa de O₂: ocorre no hialoplasma, comum à fermentação e à respiração; o O₂ só intervém na cadeia transportadora.'),
                erroOpcao({ codigo: 'o2_aceitador_no_ciclo_de_krebs' }, o1, 1, 'O O₂ não entra no ciclo de Krebs: é o aceitador final de eletrões da cadeia transportadora, e a água forma-se aí.'),
                erroOpcao({ codigo: 'o2_aceitador_na_formacao_de_acetil_coa' }, o1, 3, 'Na formação de acetil-CoA o ácido pirúvico liberta CO₂ e forma NADH, e não forma água; o O₂ é o aceitador final da cadeia transportadora.'),
              ],
            },
            {
              id: 'respiracao-fermentacao-q02',
              tipo: 'vf',
              enunciado: 'Na matriz da mitocôndria, o ciclo de Krebs produz ATP.',
              correta: true,
              explicacao: 'O ciclo de Krebs produz ' + ATP_KREBS + ' ATP por glicose (além de CO₂, NADH e FADH₂); o que produz mais ATP é a cadeia transportadora, com ' + ATP_CADEIA + '.',
              errosTipicos: [
                { codigo: 'krebs_sem_atp', explicacao: 'O ciclo de Krebs produz ' + ATP_KREBS + ' ATP por glicose; o que o ciclo não faz é usar o O₂ diretamente, e a barra de ATP mostra ' + REPARTICAO + '.' },
              ],
            },
            {
              id: 'respiracao-fermentacao-q03',
              tipo: 'escolha',
              enunciado: 'Uma célula muscular fica sem O₂ e a cadeia transportadora para. Que outra etapa para por falta de O₂?',
              opcoes: o3,
              correta: 1,
              explicacao: 'Sem O₂ a cadeia para, o NAD⁺ e o FAD não se regeneram e o ciclo de Krebs também para; a glicólise continua, porque a fermentação regenera o NAD⁺.',
              errosTipicos: [
                erroOpcao({ codigo: 'glicolise_precisa_de_o2' }, o3, 0, 'A glicólise não precisa de O₂ e continua sem ele, porque a fermentação regenera o NAD⁺.'),
                erroOpcao({ codigo: 'krebs_continua_porque_nao_usa_o2' }, o3, 2, 'O O₂ não entra no ciclo de Krebs, mas o ciclo depende da cadeia: sem O₂ o NAD⁺ e o FAD não se regeneram e o ciclo também para.'),
                erroOpcao({ codigo: 'reducao_do_acido_piruvico_precisa_de_o2' }, o3, 3, 'A redução do ácido pirúvico é a fermentação, que ocorre sem O₂ e regenera o NAD⁺.'),
              ],
            },
            {
              id: 'respiracao-fermentacao-q04',
              tipo: 'escolha',
              enunciado: 'Porque rende a fermentação só ' + ATP_FERM + ' ATP por glicose, contra ' + ATP_AER + ' da respiração aeróbia?',
              opcoes: o4,
              correta: 3,
              explicacao: 'Na fermentação só a glicólise produz ATP (' + ATP_FERM + ' por glicose); a redução do ácido pirúvico apenas regenera o NAD⁺, e não há ciclo de Krebs nem cadeia transportadora sem O₂.',
              errosTipicos: [
                erroOpcao({ codigo: 'fermentacao_sem_glicolise' }, o4, 0, 'A fermentação tem glicólise, e é ela que produz o ATP; a redução do ácido pirúvico não produz ATP.'),
                erroOpcao({ codigo: 'fermentacao_com_cadeia_transportadora' }, o4, 1, 'Sem O₂ a cadeia transportadora para: na fermentação não há cadeia, e só a glicólise produz ATP.'),
                erroOpcao({ codigo: 'reducao_do_acido_piruvico_gasta_atp' }, o4, 2, 'A redução do ácido pirúvico não gasta ATP: regenera o NAD⁺, e os ' + ATP_FERM + ' ATP são o saldo da glicólise.'),
              ],
            },
            {
              id: 'respiracao-fermentacao-q05',
              tipo: 'escolha',
              enunciado: 'Num esforço intenso, uma célula muscular fica com pouco O₂. Que produto final se forma a partir do ácido pirúvico?',
              opcoes: o5,
              correta: 1,
              explicacao: 'Na fermentação lática, o ácido pirúvico é reduzido a ácido lático, e essa redução regenera o NAD⁺ para a glicólise continuar.',
              errosTipicos: [
                erroOpcao({ codigo: 'latica_como_alcoolica' }, o5, 0, 'O etanol e o CO₂ são da fermentação alcoólica, nas leveduras; na célula muscular forma-se ácido lático.'),
                erroOpcao({ codigo: 'fermentacao_com_produtos_da_respiracao' }, o5, 2, 'O CO₂ e a H₂O são os produtos da respiração aeróbia, que precisa de O₂; com pouco O₂ o ácido pirúvico é reduzido a ácido lático.'),
                erroOpcao({ codigo: 'acido_piruvico_acumula_sem_reducao' }, o5, 3, 'O ácido pirúvico não se acumula: é reduzido a ácido lático, e é isso que regenera o NAD⁺ para a glicólise continuar.'),
              ],
            },
            {
              id: 'respiracao-fermentacao-q06',
              tipo: 'escolha',
              enunciado: 'Uma bactéria aeróbia não tem mitocôndrias. Onde faz as etapas da respiração depois da glicólise?',
              opcoes: o6,
              correta: 2,
              explicacao: 'Nos procariontes, as etapas da respiração fazem-se no citoplasma e na membrana, onde fica a cadeia transportadora; a estrutura muda, mas as etapas são as mesmas.',
              errosTipicos: [
                erroOpcao({ codigo: 'etapas_procariontes_so_no_citoplasma' }, o6, 0, 'A cadeia transportadora existe nos procariontes e fica na membrana; as etapas não são só no citoplasma.'),
                erroOpcao({ codigo: 'procarionte_com_mitocondrias' }, o6, 1, 'Os procariontes não têm mitocôndrias nem outros organelos com membrana; as etapas fazem-se no citoplasma e na membrana.'),
                erroOpcao({ codigo: 'procarionte_sem_respiracao_aerobia' }, o6, 3, 'Sem mitocôndrias também se faz respiração aeróbia: nos procariontes as etapas fazem-se no citoplasma e na membrana.'),
              ],
            },
          ];
        })(),
      },
      // ------------------------------------------------------------------ 6.2
      {
        id: 'trocas-plantas',
        titulo: 'Trocas gasosas nas plantas',
        ae: [
          'Interpretar dados experimentais sobre mecanismos de abertura e fecho de estomas e de regulação de trocas gasosas com o meio externo.',
          'Observar estomas, realizando procedimentos laboratoriais e registos legendados das observações efetuadas.',
        ],
        minutos: 45,
        essencial: [
          {
            tipo: 'texto',
            texto: '**Trocas gasosas em diferentes meios.** Todos os seres vivos trocam gases com o meio: precisam de O₂ para a respiração aeróbia e eliminam CO₂, e as plantas ainda captam CO₂ e libertam O₂ na fotossíntese. As trocas fazem-se por difusão (a favor do gradiente de concentração, como em «Membrana e transportes»), através de uma superfície fina e húmida. ' + O2_AGUA + ' No ar há muito O₂ e a difusão é rápida, mas a superfície húmida perde água por evaporação.',
          },
          {
            tipo: 'quadro',
            cabecalho: ['', 'Meio aéreo', 'Meio aquático'],
            linhas: [
              ['O₂ disponível', 'muito (o ar tem muito O₂)', 'pouco (dissolve-se pouco)'],
              ['Difusão do O₂', 'rápida', 'muito mais lenta'],
              ['Problema principal', 'perder água por evaporação', 'obter O₂ suficiente'],
            ],
          },
          {
            tipo: 'texto',
            texto: '**Trocas gasosas nas plantas.** As plantas não têm sistema respiratório: cada órgão troca gases por difusão. Nas folhas, a troca faz-se pelos **estomas**, aberturas na epiderme (sobretudo na face inferior). Cada estoma tem duas **células-guarda**, em forma de rim, com cloroplastos e com a parede mais espessa do lado do **ostíolo**, a abertura entre elas; ao lado ficam as **células anexas**. Por um estoma aberto entra CO₂ (para a fotossíntese), sai O₂ e sai vapor de água: é a transpiração, que também puxa a seiva xilémica (bruta). Nos caules lenhosos, a troca faz-se pelas **lentículas**, pequenas aberturas na casca, e a raiz absorve o O₂ dissolvido no solo.',
          },
          {
            tipo: 'esquema',
            id: 'fig-estoma',
            legenda: 'Um estoma visto de cima: toca na figura para separar as peças (duas células-guarda, ostíolo, células anexas e cloroplastos) e ver a parede mais espessa das células-guarda do lado do ostíolo.',
          },
          {
            tipo: 'texto',
            texto: '**Abertura e fecho dos estomas.** Quando **entra K⁺** nas células-guarda, a solução no seu interior fica com mais solutos e **entra água por osmose** (a osmose é a ' + OSMOSE + ', como em «Membrana e transportes»): as células-guarda ficam **túrgidas** e, com a parede mais espessa do lado do ostíolo, arqueiam e o **ostíolo abre**. Quando **sai K⁺**, sai água por osmose, as células-guarda perdem turgescência (ficam flácidas) e o **ostíolo fecha**.',
          },
          {
            tipo: 'texto',
            texto: '**O que decide.** A **luz** abre o estoma. A **falta de água** fecha-o (a hormona ácido abscísico faz sair o K⁺ das células-guarda). Muito **CO₂** fecha-o, e a temperatura muito alta também. A regra que usamos é: o estoma abre com luz se houver água e o CO₂ não for alto; sem água fecha (a falta de água sobrepõe-se à luz). O quadro mostra as oito combinações:',
          },
          {
            tipo: 'quadro',
            cabecalho: ['Luz', 'Água no solo', 'CO₂ alto', 'K⁺ e água nas células-guarda', 'Ostíolo'],
            linhas: LINHAS_ESTOMA,
          },
          {
            tipo: 'esquema',
            id: 'bg-estoma',
            legenda: 'Muda a luz, a água no solo e o CO₂ e vê o K⁺ e a água a entrar ou a sair das células-guarda, a turgescência e o ostíolo a abrir ou a fechar, com a regra escrita. É um modelo qualitativo, não são medições.',
          },
          {
            tipo: 'texto',
            texto: '**Equilíbrio entre CO₂ e água.** Com os estomas abertos, a planta capta CO₂ para a fotossíntese, mas perde água por transpiração; com os estomas fechados, poupa água, mas deixa de captar CO₂ e a fotossíntese abranda. A planta ajusta a abertura dos estomas para manter este equilíbrio: de dia, com água, abre; com falta de água, fecha, mesmo com luz.',
          },
          {
            tipo: 'texto',
            texto: '**Atividade prática: observar estomas e a sua abertura (planificar e realizar).** Problema: como se vê a abertura e o fecho dos estomas e o que lhes acontece em água e em solução concentrada? **Hipótese:** numa epiderme destacada, as células-guarda ficam túrgidas e os ostíolos abertos em água destilada (meio hipotónico) e perdem turgescência, com os ostíolos fechados, numa solução concentrada de sacarose (meio hipertónico), porque a água sai por osmose.',
          },
          ...[
            '**Variáveis.** A **variável independente** é o meio em que se monta a epiderme (água destilada ou solução concentrada de sacarose). A **variável dependente** é o estado do ostíolo (aberto ou fechado) e a sua largura no campo do microscópio. As **variáveis controladas** são a espécie e a face da folha, o tempo de espera antes de observar, a luz do microscópio e a ampliação.',
            '**Controlo.** A epiderme em água destilada, a condição de referência; faz réplicas (várias epidermes e vários campos de cada uma).',
            '**Procedimento.** 1) Com uma pinça, destaca um fragmento da epiderme inferior de uma folha (por exemplo, de tradescância ou de espinafre). 2) Monta-o numa gota de água destilada, com lamela, e observa ao microscópio ótico composto, primeiro com a objetiva menor e depois com a maior. 3) Procura as células-guarda, o ostíolo e as células anexas e faz um **desenho legendado**, com título, ampliação e legendas. 4) Repete com um fragmento em solução concentrada de sacarose, deixa passar alguns minutos e compara os ostíolos.',
          ].map((texto) => ({ tipo: 'texto', texto })),
          {
            tipo: 'esquema',
            id: 'fig-estoma',
            legenda: 'Para legendares o teu desenho: compara o que vês no microscópio com a figura e identifica as células-guarda, o ostíolo, as células anexas e os cloroplastos.',
          },
          {
            tipo: 'texto',
            texto: '**Resultados.** Em água destilada, os ostíolos aparecem abertos, com as células-guarda arqueadas e túrgidas; na solução concentrada de sacarose, a água sai por osmose, as células-guarda perdem turgescência e os ostíolos fecham. Avalia criticamente: uma epiderme destacada não tem as hormonas nem a água da planta inteira, por isso é só um modelo do efeito da água; conta vários campos e compara sempre com o controlo.',
          },
          {
            tipo: 'texto',
            texto: '**Curiosidade.** Há plantas do deserto que abrem os estomas só de noite, para perderem menos água.',
          },
          {
            tipo: 'erro-frequente',
            texto: 'Quem abre e fecha o estoma são as **células-guarda**, e não as células anexas: é a entrada de K⁺ e de água que as torna túrgidas. **Sem água o estoma fecha, mesmo com luz**: a falta de água sobrepõe-se à luz. Muito CO₂ fecha o estoma. E as plantas também trocam gases pelas lentículas e pela raiz, e não só pelos estomas.',
          },
        ],
        resumo: [
          'O O₂ difunde-se pior na água do que no ar; no ar, a superfície húmida perde água.',
          'Nas folhas, a troca de gases faz-se pelos estomas (duas células-guarda, ostíolo e células anexas); nos caules lenhosos, pelas lentículas.',
          'Entra K⁺, entra água por osmose, as células-guarda ficam túrgidas e o ostíolo abre; sai K⁺, sai água, perdem turgescência e o ostíolo fecha.',
          'O estoma abre com luz se houver água e o CO₂ não for alto; sem água fecha (a falta de água sobrepõe-se à luz).',
          'Estomas abertos: entra CO₂ mas perde-se água; estomas fechados: poupa-se água mas a fotossíntese abranda.',
          'Observação de estomas: epiderme destacada ao microscópio, desenho legendado; em solução concentrada de sacarose os ostíolos fecham.',
        ],
        quiz: (() => {
          const o1 = [
            'Abertos, porque a luz faz entrar K⁺ nas células-guarda.',
            'Meio abertos, porque a luz e a falta de água se compensam.',
            'Fechados, porque a falta de água se sobrepõe à luz.',
          ];
          const o2 = [
            'Sai K⁺ das células-guarda, e é a saída de iões que faz o ostíolo abrir.',
            'As células anexas incham e empurram as células-guarda para os dois lados do ostíolo.',
            'Entra CO₂ nas células-guarda, que ficam túrgidas e abrem o ostíolo.',
            'Entra K⁺ nas células-guarda, entra água por osmose e elas ficam túrgidas.',
          ];
          const o4 = [
            'A água entrou nas células-guarda por osmose e elas ficaram túrgidas.',
            'A água saiu das células-guarda por osmose e elas perderam turgescência.',
            'As células anexas absorveram a água e empurraram as células-guarda para fora.',
          ];
          const o5 = [
            'Fecham-se, porque com o CO₂ alto as células-guarda perdem turgescência.',
            'Abrem mais, para captarem o CO₂ que está em excesso no ar.',
            'Ficam abertos, porque só a luz e a água decidem a abertura.',
          ];
          return [
            {
              id: 'trocas-plantas-q01',
              tipo: 'escolha',
              enunciado: 'Num dia de sol, uma planta tem o solo muito seco. Como estão os estomas?',
              opcoes: o1,
              correta: 2,
              explicacao: 'Sem água, o estoma fecha, mesmo com luz: a falta de água sobrepõe-se à luz, e a planta poupa água.',
              errosTipicos: [
                erroOpcao({ codigo: 'estoma_aberto_so_pela_luz' }, o1, 0, 'A luz abre o estoma só se houver água; sem água as células-guarda perdem K⁺ e água, e o estoma fecha.'),
                erroOpcao({ codigo: 'estoma_meio_aberto_com_luz_e_sem_agua' }, o1, 1, 'A luz e a falta de água não se compensam: a falta de água sobrepõe-se à luz e o estoma fecha.'),
              ],
            },
            {
              id: 'trocas-plantas-q02',
              tipo: 'escolha',
              enunciado: 'O que faz abrir o ostíolo de um estoma?',
              opcoes: o2,
              correta: 3,
              explicacao: 'A entrada de K⁺ nas células-guarda faz entrar água por osmose; elas ficam túrgidas, arqueiam e o ostíolo abre.',
              errosTipicos: [
                erroOpcao({ codigo: 'k_sai_na_abertura_do_estoma' }, o2, 0, 'Quando sai K⁺ sai também água, e as células-guarda ficam flácidas e o ostíolo fecha; para abrir, o K⁺ tem de entrar.'),
                erroOpcao({ codigo: 'celulas_anexas_controlam_o_estoma' }, o2, 1, 'Quem abre e fecha o ostíolo são as células-guarda, ao ficarem túrgidas ou flácidas, e não as células anexas.'),
                erroOpcao({ codigo: 'co2_alto_abre_o_estoma' }, o2, 2, 'Muito CO₂ fecha o estoma; o que faz abrir é a entrada de K⁺ e de água, com luz e água disponíveis.'),
              ],
            },
            {
              id: 'trocas-plantas-q03',
              tipo: 'vf',
              enunciado: 'Com os estomas abertos, a planta capta CO₂ para a fotossíntese, mas perde vapor de água.',
              correta: true,
              explicacao: 'O estoma aberto deixa entrar CO₂, mas também deixa sair vapor de água (a transpiração); por isso a planta fecha os estomas quando lhe falta água.',
              errosTipicos: [
                { codigo: 'estomas_abertos_sem_perda_de_agua', explicacao: 'Com os estomas abertos a planta também perde vapor de água por transpiração, e é por isso que fecha os estomas quando lhe falta água.' },
              ],
            },
            {
              id: 'trocas-plantas-q04',
              tipo: 'escolha',
              enunciado: 'Uma epiderme de folha foi observada em água destilada (ostíolos abertos) e depois em solução concentrada de sacarose, onde os ostíolos fecharam. Como se explica?',
              opcoes: o4,
              correta: 1,
              explicacao: 'A solução concentrada é hipertónica: a água sai das células-guarda por osmose, elas perdem turgescência e o ostíolo fecha.',
              errosTipicos: [
                erroOpcao({ codigo: HIPERTONICO_COMO_HIPOTONICO }, o4, 0, 'Em solução concentrada (hipertónica) a água sai das células-guarda, e não entra; é quando a água entra que elas ficam túrgidas e o ostíolo abre.'),
                erroOpcao({ codigo: 'celulas_anexas_controlam_o_estoma' }, o4, 2, 'As células anexas não movem o ostíolo: são as células-guarda que fecham o estoma ao perderem turgescência.'),
              ],
            },
            {
              id: 'trocas-plantas-q05',
              tipo: 'escolha',
              enunciado: 'Uma folha com luz e com água em abundância é posta numa atmosfera com muito CO₂. Que acontece aos estomas?',
              opcoes: o5,
              correta: 0,
              explicacao: 'Com o CO₂ alto o estoma fecha, mesmo com luz e com água: só abre com luz se houver água e o CO₂ não for alto.',
              errosTipicos: [
                erroOpcao({ codigo: 'co2_alto_abre_o_estoma' }, o5, 1, 'O CO₂ alto fecha o estoma, e não o abre; a planta já tem CO₂ de sobra.'),
                erroOpcao({ codigo: 'co2_nao_afeta_o_estoma' }, o5, 2, 'O CO₂ também conta: com o CO₂ alto o estoma fecha, mesmo com luz e com água.'),
              ],
            },
            {
              id: 'trocas-plantas-q06',
              tipo: 'vf',
              enunciado: 'As plantas só trocam gases com o ambiente pelos estomas.',
              correta: false,
              explicacao: 'Além dos estomas das folhas, os caules lenhosos trocam gases pelas lentículas e a raiz absorve o O₂ dissolvido no solo.',
              errosTipicos: [
                { codigo: 'plantas_so_trocam_gases_pelos_estomas', explicacao: 'Os estomas são só um dos locais: os caules lenhosos têm lentículas e a raiz absorve O₂ do solo.' },
              ],
            },
          ];
        })(),
      },
      // ------------------------------------------------------------------ 6.2
      {
        id: 'trocas-animais',
        titulo: 'Trocas gasosas nos animais',
        ae: [
          'Relacionar a diversidade de estruturas respiratórias (tegumento, traqueias, brânquias, pulmões) dos animais (inseto, anelídeo, peixe, anfíbio, ave, mamífero) e o seu grau de complexidade com a atividade dos mesmos e a adaptação às condições do meio em que vivem.',
        ],
        minutos: 60,
        essencial: [
          {
            tipo: 'texto',
            texto: '**Trocas gasosas nos animais.** Os animais obtêm O₂ para a respiração aeróbia e eliminam CO₂. A troca faz-se por difusão, através de uma **superfície respiratória**, do lado onde o gás é mais concentrado para o lado onde é menos concentrado. Nos animais com sangue, a troca de gases entre o meio e o sangue chama-se **hematose**: o sangue venoso ganha O₂ e perde CO₂ e passa a arterial.',
          },
          {
            tipo: 'texto',
            texto: '**Porque é mais difícil na água.** ' + O2_AGUA + ' Por isso os animais aquáticos têm de renovar a água junto da superfície respiratória (a ventilação). Os terrestres têm muito O₂ no ar, mas a superfície húmida perde água para o ar, e por isso a superfície respiratória é, em geral, interior (traqueias, pulmões) ou o animal vive em sítios húmidos.',
          },
          {
            tipo: 'texto',
            texto: '**Uma superfície respiratória eficiente** é **fina**, **húmida**, **grande** e **vascularizada**:',
          },
          {
            tipo: 'quadro',
            cabecalho: ['Característica', 'Porquê'],
            linhas: [
              ['**Fina**', 'o caminho de difusão é curto, por isso os gases atravessam depressa'],
              ['**Húmida**', 'os gases dissolvem-se na película de água da superfície para atravessarem as membranas'],
              ['**Grande**', 'há mais área para a difusão, e as dobras (lamelas, alvéolos) aumentam-na'],
              ['**Vascularizada**', 'o sangue leva o O₂ e traz o CO₂, e mantém o gradiente de concentração'],
            ],
          },
          {
            tipo: 'texto',
            texto: '**Difusão direta.** Nos animais pequenos e simples, como a **hidra**, todas as células estão em contacto com a água, e o O₂ e o CO₂ difundem-se diretamente através da superfície do corpo, sem sistema respiratório nem sangue.',
          },
          {
            tipo: 'texto',
            texto: '**Tegumento.** Na **minhoca**, a troca faz-se pelo **tegumento**, a pele: é fina, está sempre húmida (tem muco) e tem capilares por baixo; por isso a minhoca vive em solos húmidos e seca se o solo seca. No **anfíbio**, a **respiração cutânea** também se faz pela pele, húmida e vascularizada, e completa a dos pulmões.',
          },
          {
            tipo: 'texto',
            texto: '**Traqueias.** No **inseto** (por exemplo, o gafanhoto), o corpo tem aberturas pequenas, os **espiráculos**, de onde saem tubos ramificados, as **traqueias**, até às **traqueíolas**, finíssimas, que chegam a quase todas as células. O ar leva o O₂ diretamente às células, sem passar pelo sangue (a hemolinfa não transporta o O₂), e a difusão num tubo de ar é rápida. Os espiráculos fecham-se e abrem-se, o que reduz a perda de água.',
          },
          {
            tipo: 'esquema',
            id: 'fig-traqueias',
            legenda: 'O sistema de traqueias de um inseto: toca na figura para separar as peças (espiráculo e traqueíolas) e ver como o ar chega perto das células, sem passar pelo sangue.',
          },
          {
            tipo: 'texto',
            texto: '**Brânquias.** No **peixe**, as **brânquias** têm arcos branquiais com **filamentos**, e cada filamento tem **lamelas**, muito finas, vascularizadas e numerosas. A água entra pela boca, passa pelas brânquias e sai pelo opérculo: é uma **ventilação unidirecional**, num só sentido. Nas lamelas o sangue circula em sentido oposto ao da água (**contracorrente**), por isso o sangue encontra sempre água com mais O₂ do que ele, ao longo de toda a lamela, e o peixe retira muito O₂ da água.',
          },
          {
            tipo: 'esquema',
            id: 'fig-branquia',
            legenda: 'A brânquia de um peixe: toca na figura para separar as peças (arco branquial, filamentos e lamelas) e ver onde a água e o sangue se cruzam em sentidos opostos.',
          },
          {
            tipo: 'texto',
            texto: '**Pulmões.** Os pulmões são superfícies respiratórias internas, adaptadas ao meio aéreo. No **anfíbio**, os pulmões são simples (sacos com poucas pregas e pouca superfície) e a pele ajuda nas trocas. No **mamífero**, o ar passa pela traqueia, pelos brônquios e pelos bronquíolos até aos **alvéolos**, bolsas minúsculas rodeadas de capilares, onde se faz a hematose; o ar entra e sai pelo mesmo caminho, e por isso a **ventilação é em dois sentidos** (inspiração e expiração). Na **ave**, o pulmão é pequeno e liga-se a **sacos aéreos**: o ar passa pelos **parabrônquios** num **só sentido** (fluxo unidirecional), por isso chega ar novo às superfícies de troca na inspiração e na expiração; os sacos aéreos não fazem trocas gasosas, só guardam o ar e fazem-no circular.',
          },
          {
            tipo: 'esquema',
            id: 'fig-pulmao',
            legenda: 'As vias respiratórias de um pulmão de mamífero: toca na figura para separar as peças (brônquio, bronquíolos, alvéolos e capilares) e ver onde se faz a hematose.',
          },
          {
            tipo: 'quadro',
            cabecalho: ['Animal', 'Superfície respiratória', 'Meio', 'O que garante a eficiência'],
            linhas: [
              ['**Hidra**', 'a superfície do corpo', 'água', 'corpo fino, com todas as células junto da água'],
              ['**Minhoca**', 'tegumento', 'solo húmido', 'pele fina, húmida e com capilares'],
              ['**Inseto**', 'traqueias', 'ar', 'tubos de ar até às células, sem passar pelo sangue'],
              ['**Peixe**', 'brânquias', 'água', 'lamelas, ventilação unidirecional e contracorrente'],
              ['**Anfíbio**', 'pulmões simples e pele', 'água e ar', 'pele húmida e vascularizada a ajudar os pulmões'],
              ['**Ave**', 'pulmões com sacos aéreos', 'ar', 'fluxo unidirecional do ar nos parabrônquios'],
              ['**Mamífero**', 'pulmões com alvéolos', 'ar', 'alvéolos muito numerosos, com capilares; ventilação em dois sentidos'],
            ],
          },
          {
            tipo: 'texto',
            texto: '**Relação com a atividade e o meio.** Em geral, quanto maior a atividade e as necessidades de O₂, mais eficiente é a estrutura: a hidra, pequena e pouco ativa, dispensa estruturas respiratórias; o inseto e o peixe têm estruturas que levam mais O₂; a ave, que voa (um esforço enorme), tem o sistema mais eficiente, com sacos aéreos e fluxo unidirecional; e o mamífero, que mantém a temperatura do corpo, tem alvéolos numerosos. O meio também conta: na água é preciso ventilar muito e ter lamelas com contracorrente; no ar, as superfícies são internas para perder menos água.',
          },
          {
            tipo: 'texto',
            texto: '**Curiosidade.** Há salamandras sem pulmões que respiram só pela pele húmida.',
          },
          {
            tipo: 'erro-frequente',
            texto: 'No **inseto**, o O₂ chega às células pelas traqueias, e não pela hemolinfa. O O₂ difunde-se pior na água do que no ar, por isso as brânquias têm lamelas e contracorrente. Uma superfície respiratória eficiente é **húmida** (e fina): a pele do anfíbio só troca gases se estiver húmida. Na ave, os **sacos aéreos** não fazem trocas gasosas, só os parabrônquios.',
          },
        ],
        resumo: [
          'Trocas por difusão através de uma superfície respiratória; a hematose é a troca de gases entre o meio e o sangue.',
          'O O₂ difunde-se pior na água do que no ar. Uma superfície respiratória eficiente é fina, húmida, grande e vascularizada.',
          'Hidra: difusão direta. Minhoca e anfíbio: tegumento (pele húmida). Inseto: traqueias, que levam o O₂ diretamente às células.',
          'Peixe: brânquias (lamelas), ventilação unidirecional e contracorrente.',
          'Pulmões: anfíbio simples (com a pele); ave com sacos aéreos e fluxo unidirecional; mamífero com alvéolos e ventilação em dois sentidos.',
          'Mais atividade e menos O₂ disponível pedem estruturas mais eficientes; no ar as superfícies são internas para perder menos água.',
        ],
        quiz: (() => {
          const o1 = [
            'A água tem menos O₂ dissolvido e o O₂ difunde-se nela muito mais devagar.',
            'O O₂ não se dissolve na água, por isso só se obtém das bolhas de ar à superfície.',
            'O O₂ difunde-se mais depressa na água, e por isso as brânquias o perdem.',
          ];
          const o2 = [
            'Pelas traqueias, que levam o ar diretamente às células.',
            'Pela hemolinfa, que leva o O₂ dos espiráculos às células.',
            'Por pulmões simples, ligados aos espiráculos do tórax.',
            'Pela pele, que é fina e húmida, como a da minhoca.',
          ];
          const o3 = [
            'Mistura a água com o sangue, para o O₂ passar diretamente.',
            'Faz a água passar mais depressa pelas lamelas das brânquias.',
            'Permite ao peixe retirar o O₂ do ar, fora da água.',
            'Mantém o O₂ da água acima do do sangue em toda a lamela.',
          ];
          const o4 = [
            'A ave faz as trocas gasosas nos sacos aéreos e não nos pulmões.',
            'No mamífero o ar também passa num só sentido, dos alvéolos ao exterior.',
            'A ave tem sacos aéreos e o ar passa num só sentido pelos pulmões.',
            'A ave tem alvéolos como o mamífero, mas em maior número.',
          ];
          const o6 = [
            'Ser grande: as pregas diminuem a área de troca dos gases.',
            'Ser fina: a camada espessa afasta o ar do sangue.',
            'Ser vascularizada: os capilares impedem a difusão dos gases.',
          ];
          return [
            {
              id: 'trocas-animais-q01',
              tipo: 'escolha',
              enunciado: 'Porque é mais difícil obter O₂ na água do que no ar?',
              opcoes: o1,
              correta: 0,
              explicacao: 'O O₂ difunde-se pior na água: dissolve-se pouco (a água tem muito menos O₂ do que o ar) e difunde-se muito mais devagar num líquido do que num gás.',
              errosTipicos: [
                erroOpcao({ codigo: 'o2_nao_se_dissolve_na_agua' }, o1, 1, 'O O₂ dissolve-se na água, embora pouco, e é esse O₂ dissolvido que as brânquias aproveitam; os peixes não precisam de bolhas de ar.'),
                erroOpcao({ codigo: 'o2_difunde_mais_depressa_na_agua' }, o1, 2, 'O O₂ difunde-se muito mais devagar na água do que no ar, e não mais depressa; as brânquias têm lamelas para aumentar a área de troca.'),
              ],
            },
            {
              id: 'trocas-animais-q02',
              tipo: 'escolha',
              enunciado: 'Num gafanhoto, como chega o O₂ às células?',
              opcoes: o2,
              correta: 0,
              explicacao: 'No inseto, os espiráculos e as traqueias levam o ar diretamente às células, sem passar pelo sangue; a hemolinfa não transporta o O₂.',
              errosTipicos: [
                erroOpcao({ codigo: HEMOLINFA_COM_GASES }, o2, 1, 'No inseto o O₂ chega às células pelas traqueias, sem passar pela hemolinfa; esta transporta sobretudo nutrientes e resíduos.'),
                erroOpcao({ codigo: 'inseto_com_pulmoes' }, o2, 2, 'O inseto não tem pulmões: os espiráculos abrem para as traqueias, que levam o ar às células.'),
                erroOpcao({ codigo: 'inseto_com_respiracao_cutanea' }, o2, 3, 'O inseto tem o corpo coberto por um exoesqueleto que não deixa passar os gases; o O₂ chega pelas traqueias.'),
              ],
            },
            {
              id: 'trocas-animais-q03',
              tipo: 'escolha',
              enunciado: 'Nas lamelas de um peixe, o sangue e a água circulam em sentidos opostos. Para que serve isso?',
              opcoes: o3,
              correta: 3,
              explicacao: 'Na contracorrente, o sangue encontra sempre água com mais O₂ do que ele, ao longo de toda a lamela, e o peixe retira muito O₂ da água.',
              errosTipicos: [
                erroOpcao({ codigo: 'contracorrente_mistura_agua_e_sangue' }, o3, 0, 'A água e o sangue nunca se misturam: ficam separados pela parede fina da lamela, e o O₂ difunde-se através dela.'),
                erroOpcao({ codigo: 'contracorrente_acelera_a_agua' }, o3, 1, 'A velocidade da água depende da ventilação unidirecional; a contracorrente serve para manter o gradiente de O₂ ao longo da lamela.'),
                erroOpcao({ codigo: 'branquias_funcionam_fora_da_agua' }, o3, 2, 'As brânquias retiram o O₂ dissolvido na água, e fora da água as lamelas colapsam; o peixe não respira ar com elas.'),
              ],
            },
            {
              id: 'trocas-animais-q04',
              tipo: 'escolha',
              enunciado: 'Que afirmação distingue corretamente os pulmões da ave dos do mamífero?',
              opcoes: o4,
              correta: 2,
              explicacao: 'Na ave, o ar passa pelos parabrônquios num só sentido, com a ajuda dos sacos aéreos; no mamífero a ventilação é em dois sentidos e as trocas fazem-se nos alvéolos.',
              errosTipicos: [
                erroOpcao({ codigo: 'sacos_aereos_com_trocas_gasosas' }, o4, 0, 'Os sacos aéreos não fazem trocas gasosas: só guardam o ar e fazem-no circular; as trocas fazem-se nos parabrônquios.'),
                erroOpcao({ codigo: 'mamifero_com_fluxo_unidirecional' }, o4, 1, 'No mamífero o ar entra e sai pelo mesmo caminho: a ventilação é em dois sentidos; o fluxo unidirecional é da ave.'),
                erroOpcao({ codigo: 'ave_com_alveolos' }, o4, 3, 'A ave não tem alvéolos: as trocas fazem-se nos parabrônquios; os alvéolos são do pulmão do mamífero.'),
              ],
            },
            {
              id: 'trocas-animais-q05',
              tipo: 'vf',
              enunciado: 'Uma superfície respiratória eficiente é seca, porque os gases atravessam melhor sem água.',
              correta: false,
              explicacao: 'Uma superfície respiratória eficiente é húmida: os gases dissolvem-se na película de água para atravessarem as membranas, e é também fina, grande e vascularizada.',
              errosTipicos: [
                { codigo: 'superficie_respiratoria_seca', explicacao: 'Os gases só atravessam as membranas dissolvidos em água, por isso a superfície respiratória tem de ser húmida, e não seca.' },
              ],
            },
            {
              id: 'trocas-animais-q06',
              tipo: 'escolha',
              enunciado: 'Uma superfície respiratória tem muitas pregas e muitos capilares, mas está coberta por uma camada espessa. Que característica de uma superfície eficiente lhe falta?',
              opcoes: o6,
              correta: 1,
              explicacao: 'Uma superfície eficiente é fina, húmida, grande e vascularizada: as pregas dão-lhe área e os capilares vascularização, mas a camada espessa afasta o ar do sangue e a difusão fica lenta.',
              errosTipicos: [
                erroOpcao({ codigo: 'pregas_diminuem_a_area_de_troca' }, o6, 0, 'As pregas aumentam a área de troca, como as lamelas e os alvéolos; o que falha é a espessura.'),
                erroOpcao({ codigo: 'capilares_impedem_a_difusao' }, o6, 2, 'Os capilares ajudam a difusão, porque levam o O₂ e trazem o CO₂ e mantêm o gradiente; o que falha é a espessura.'),
              ],
            },
          ];
        })(),
      },
    ],
  });
})();
