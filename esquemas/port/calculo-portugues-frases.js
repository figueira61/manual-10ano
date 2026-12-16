globalThis.Manual = globalThis.Manual || {};

// Corpora de Português (Gramática): frases. Fonte de verdade dos exercícios de funções sintáticas e de orações;
// nenhum outro ficheiro escreve estas análises à mão. Estende o objeto partilhado `Manual.portugues`
// (calculo-portugues.js junta-lhe as palavras), por isso a ordem de carga é indiferente.
//
// Campos:
//  - FUNCOES: { nome, nivel: 'frase'|'grupo verbal'|'grupo nominal', definicao, teste }, os 15 nomes do DT.
//  - frases: { id, nivel: 1|2|3, texto, sujeitoNulo: null|'subentendido'|'indeterminado'|'expletivo', constituintes }.
//    Cada constituinte { t, funcao, teste, ambiguo?, alternativas?, internos? }: a concatenação dos `t` com um espaço
//    reconstrói o texto (a pontuação fica no constituinte que a precede); `funcao: null` só no verbo (núcleo do
//    predicado; uma locução verbal conta como um verbo). `internos` são as funções dentro de um grupo nominal ou
//    adjetival. Um constituinte `ambiguo` tem a análise preferida em `funcao` e as outras em `alternativas`.
//  - complexas: { id, texto, oracoes: [{ t, tipo, conector, verbo, antecedente? }] }, só com verbos finitos (uma
//    locução com auxiliar conta como um verbo). `antecedente` só nas adjetivas relativas e vem imediatamente antes.
//    A primeira oração de uma coordenação é «coordenada» (sem conector); as seguintes levam o tipo e o conector.
//    As coordenadas explicativas vêm depois de um imperativo ou de uma afirmação e nenhum nome pode ser antecedente do
//    «que» (para não se confundirem com relativas); as causais são todas adverbiais e nunca ficam depois de um
//    imperativo. As coordenações com conector correlativo («nem … nem», «ou … ou») ficam fora do corpus.
(function () {
  const FUNCOES = [
    { nome: 'sujeito', nivel: 'frase', definicao: 'Constituinte com que o verbo concorda em pessoa e número.', teste: 'Muda o número do verbo e vê o que também muda: «O aluno estuda» e «Os alunos estudam».' },
    { nome: 'predicado', nivel: 'frase', definicao: 'Constituinte da frase que tem o verbo como núcleo e diz algo sobre o sujeito.', teste: 'Tira o sujeito: o que fica é o predicado, com o verbo e os seus complementos.' },
    { nome: 'vocativo', nivel: 'frase', definicao: 'Expressão que nomeia a pessoa a quem se fala, separada do resto da frase por vírgula.', teste: 'Vem isolado por vírgula e o verbo não concorda com ele: «Maria, escuta com atenção.»' },
    { nome: 'modificador de frase', nivel: 'frase', definicao: 'Expressão que exprime a atitude de quem fala perante o que diz e se aplica a toda a frase.', teste: 'Comenta toda a frase e não responde a «Quando?», «Onde?» nem «Como?»: «Felizmente, o Rui chegou cedo.»' },
    { nome: 'complemento direto', nivel: 'grupo verbal', definicao: 'Complemento do verbo, sem preposição, que se substitui por «o», «a», «os» ou «as».', teste: 'Substitui-se por «o», «a», «os», «as»: «O Pedro lê o jornal» e «O Pedro lê-o».' },
    { nome: 'complemento indireto', nivel: 'grupo verbal', definicao: 'Complemento do verbo, normalmente introduzido por «a», que se substitui por «lhe» ou «lhes».', teste: 'Substitui-se por «lhe»: «Ofereceu um livro à Rita» e «Ofereceu-lhe um livro».' },
    { nome: 'complemento oblíquo', nivel: 'grupo verbal', definicao: 'Complemento selecionado pelo verbo, normalmente introduzido por preposição, que não se substitui por «o» nem por «lhe».', teste: 'O verbo exige a preposição: «gostar de», «morar em», «precisar de», «ir a».' },
    { nome: 'complemento agente da passiva', nivel: 'grupo verbal', definicao: 'Complemento introduzido por «por» (ou «pelo», «pela») que, numa frase passiva, indica quem pratica a ação.', teste: 'Passa a sujeito na frase ativa: «A porta foi aberta pelo Rui» e «O Rui abriu a porta».' },
    { nome: 'predicativo do sujeito', nivel: 'grupo verbal', definicao: 'Expressão que atribui uma propriedade ao sujeito através de um verbo copulativo (ser, estar, ficar, parecer, permanecer, continuar).', teste: 'Concorda com o sujeito: «A Ana é simpática» e «Os amigos são simpáticos».' },
    { nome: 'predicativo do complemento direto', nivel: 'grupo verbal', definicao: 'Expressão que atribui uma propriedade ao complemento direto, com verbos como considerar, achar, eleger, nomear, tornar e deixar.', teste: 'Concorda com o complemento direto: «Consideram o Pedro inteligente» e «Consideram a Ana inteligente».' },
    { nome: 'modificador do grupo verbal', nivel: 'grupo verbal', definicao: 'Constituinte não selecionado pelo verbo que acrescenta uma circunstância (tempo, lugar, modo).', teste: 'Pode ser eliminado sem tornar a frase agramatical: «As crianças brincam no jardim» e «As crianças brincam».' },
    { nome: 'complemento do nome', nivel: 'grupo nominal', definicao: 'Complemento selecionado pelo nome, que completa o seu sentido.', teste: 'O nome pede-o: «a construção da ponte» e «o medo do escuro».' },
    { nome: 'complemento do adjetivo', nivel: 'grupo nominal', definicao: 'Complemento selecionado pelo adjetivo, que completa o seu sentido.', teste: 'O adjetivo pede-o: «cheio de água» e «orgulhoso dos filhos».' },
    { nome: 'modificador do nome restritivo', nivel: 'grupo nominal', definicao: 'Modificador, sem vírgulas, que restringe a referência do nome.', teste: 'Sem vírgulas e sem ele o nome designa outra coisa: «o casaco azul».' },
    { nome: 'modificador do nome apositivo', nivel: 'grupo nominal', definicao: 'Modificador isolado por vírgula (entre vírgulas, ou entre vírgula e ponto final) que acrescenta uma informação sobre o nome.', teste: 'Vem entre vírgulas e pode sair sem mudar a referência: «A minha tia, professora, chegou».' },
  ];

  const sem = (t) => t.replace(/[,.;:!?]+$/, '');
  const c = (t, funcao, teste, mais) => Object.assign({ t, funcao, teste }, mais || {});
  const i = (t, funcao, teste) => ({ t, funcao, teste });

  const V = (t) => c(t, null, /\s/.test(sem(t))
    ? 'Forma verbal composta: o auxiliar e o verbo principal formam o núcleo do predicado.'
    : 'Forma que varia com o tempo e a pessoa: é o núcleo do predicado.');
  const S = (t, teste) => c(t, 'sujeito', teste || 'Responde a «Quem?» ou «O que é que?» feita ao verbo, e o verbo concorda com ele: «' + sem(t) + '».');
  const CD = (t, pron, ex) => c(t, 'complemento direto', 'Substitui-se por «' + pron + '»: «' + ex + '»');
  const CI = (t, ex) => c(t, 'complemento indireto', 'Substitui-se por «' + (/lhes/.test(ex) ? 'lhes' : 'lhe') + '»: «' + ex + '»');
  const AG = (t, ex) => c(t, 'complemento agente da passiva', 'Passa a sujeito na frase ativa: «' + ex + '»');
  const PS = (t, verbo) => c(t, 'predicativo do sujeito', 'Atribui uma propriedade ao sujeito através do verbo copulativo «' + verbo + '» e concorda com ele em género e número.');
  const PCD = (t, cd) => c(t, 'predicativo do complemento direto', 'Atribui uma propriedade ao complemento direto «' + sem(cd) + '» e concorda com ele em género e número.');
  const OBL = (t, sel) => c(t, 'complemento oblíquo', 'É selecionado pelo verbo «' + sel + '», que exige a preposição, e não se substitui por «o» nem por «lhe».');
  const MGV = (t, ex) => c(t, 'modificador do grupo verbal', 'O verbo não o exige e pode ser eliminado: «' + ex + '»');
  const MF = (t, ex) => c(t, 'modificador de frase', 'Exprime a atitude de quem fala sobre toda a frase, não responde a «Quando?», «Onde?» nem «Como?» e pode ser eliminado: «' + ex + '»');
  const VOC = (t, ex) => c(t, 'vocativo', 'Nomeia a pessoa a quem se fala, vem isolado por vírgula e pode ser eliminado: «' + ex + '»');
  const CN = (t, nome) => i(t, 'complemento do nome', 'É selecionado pelo nome «' + nome + '», que o exige para completar o sentido.');
  const CA = (t, adj) => i(t, 'complemento do adjetivo', 'É selecionado pelo adjetivo «' + adj + '», que o exige para completar o sentido.');
  const MR = (t, nome) => i(t, 'modificador do nome restritivo', 'Não tem vírgulas e restringe o nome «' + nome + '»: identifica de que ' + nome + ' se fala.');
  const MA = (t, nome) => i(t, 'modificador do nome apositivo', 'Vem isolado por vírgula (entre vírgulas, ou entre vírgula e ponto final) e acrescenta uma informação sobre «' + nome + '», que pode ser retirada sem mudar a referência.');
  const COM = (...cs) => cs;
  const comInternos = (k, internos) => Object.assign(k, { internos });

  const AMB_OBL = 'Se o verbo selecionar o lugar ou o destino, é complemento oblíquo; se for visto como circunstância, é modificador do grupo verbal. Os manuais divergem.';

  const f = (nivel, texto, sujeitoNulo, constituintes) => ({ nivel, texto, sujeitoNulo, constituintes });
  // frase passiva sem complemento agente (o campo `passiva` marca-a; com agente, o próprio complemento a marca)
  const passiva = (fr) => Object.assign(fr, { passiva: true });
  // Frases de verbo de transferência (sujeito, complemento direto, complemento indireto e modificador do grupo verbal) montadas a partir de
  // modelos e de ordens naturais, para o gerador «constituinte» ter conjuntos de opções com comprimentos diferentes e cada função em
  // várias posições (o sujeito, por exemplo, não está sempre à frente: fica depois de um ou de dois constituintes antepostos, com vírgula).
  // Cada teste (substituição por pronome, eliminação do modificador) refaz a frase sem o constituinte.
  function transferencias() {
    // sequência dos constituintes na frase (o verbo vem logo a seguir ao sujeito)
    const ORDENS = [
      ['S', 'CD', 'CI', 'M'], ['S', 'CI', 'CD', 'M'], ['S', 'M', 'CD', 'CI'], ['S', 'CD', 'M', 'CI'],
      ['M', 'S', 'CD', 'CI'], ['CI', 'S', 'CD', 'M'], ['M', 'S', 'CI', 'CD'], ['M', 'CI', 'S', 'CD'], ['CI', 'M', 'S', 'CD'],
    ];
    // O número de palavras de cada constituinte é um quadrado latino (2 a 5 palavras): cada função tem constituintes de todos os tamanhos
    // por igual, por isso o tamanho da resposta não aponta a função pedida.
    const MODELOS = [
      { S: 'o avô', V: 'contou', CD: 'uma velha história', p: 'a', CI: 'às crianças da vila', M: 'durante toda a longa noite' },
      { S: 'a minha tia', V: 'mostrou', CD: 'as fotografias da viagem', p: 'as', CI: 'aos filhos do vizinho', M: 'esta tarde' },
      { S: 'a professora de Português', V: 'deu', CD: 'as notas finais do teste', p: 'as', CI: 'à turma', M: 'logo de manhã' },
      { S: 'os vizinhos do primeiro andar', V: 'ofereceram', CD: 'flores bonitas', p: 'as', CI: 'à avó Rita', M: 'durante a semana passada' },
      { S: 'o Rui', V: 'entregou', CD: 'a velha carta de despedida', p: 'a', CI: 'ao seu primo', M: 'ao fim da tarde' },
      { S: 'o nosso vizinho', V: 'emprestou', CD: 'bons livros', p: 'os', CI: 'aos colegas de turma', M: 'no último dia de aulas' },
      { S: 'o treinador da equipa', V: 'explicou', CD: 'a nova tática', p: 'a', CI: 'aos melhores jogadores do clube', M: 'logo cedo' },
      { S: 'os meus colegas de turma', V: 'trouxeram', CD: 'bolos de chocolate caseiros', p: 'os', CI: 'à professora', M: 'no último dia' },
    ];
    const maius = (t) => t.charAt(0).toUpperCase() + t.slice(1);
    // monta a frase com os constituintes dados (tira os que estão em `sem`, e liga o pronome ao verbo se houver)
    const monta = (m, ordem, sem, verbo) => {
      const ps = ordem.filter((x) => !sem.includes(x));
      const iS = ps.indexOf('S');
      const antes = ps.slice(0, iS).map((x) => m[x] + ',');
      const depois = ps.slice(iS + 1).map((x) => m[x]);
      const partes = antes.concat([m.S, verbo], depois);
      return maius(partes.join(' ')) + '.';
    };
    const r = [];
    for (const m of MODELOS) for (const ordem of ORDENS) {
      const texto = monta(m, ordem, [], m.V);
      const ligar = (p) => m.V + '-' + (/m$/.test(m.V) && /^(o|a|os|as)$/.test(p) ? 'n' : '') + p;
      const antesDe = (x) => ordem.indexOf(x) < ordem.indexOf('S');
      const ultimo = ordem[ordem.length - 1];
      const t = (x) => {
        const nome = x === 'S' ? m.S : m[x];
        const comVirg = x !== 'S' && antesDe(x);
        const txt = nome + (comVirg ? ',' : x === ultimo ? '.' : '');
        return ordem[0] === x ? maius(txt) : txt;
      };
      const cs = [];
      const iS = ordem.indexOf('S');
      const seq = ordem.slice(0, iS + 1).map((x) => ({ x })).concat([{ x: 'V' }], ordem.slice(iS + 1).map((x) => ({ x })));
      for (const { x } of seq) {
        if (x === 'V') cs.push(V(m.V));
        else if (x === 'S') cs.push(S(t('S')));
        else if (x === 'CD') cs.push(CD(t('CD'), m.p, monta(m, ordem, ['CD'], ligar(m.p))));
        else if (x === 'CI') cs.push(CI(t('CI'), monta(m, ordem, ['CI'], ligar(/^(às|aos)$/.test(m.CI.split(' ')[0]) ? 'lhes' : 'lhe'))));
        else cs.push(MGV(t('M'), monta(m, ordem, ['M'], m.V)));
      }
      // `gerada`: só serve os geradores (conjuntos de opções variados); o quadro de funções não a sorteia (as 9 ordens são a mesma frase)
      r.push(Object.assign(f(3, texto, null, COM(...cs)), { gerada: true }));
    }
    return r;
  }
  const brutas = [
    // ---- nível 1: sujeito, verbo e um só constituinte
    f(1, 'O Pedro lê o jornal.', null, COM(S('O Pedro'), V('lê'), CD('o jornal.', 'o', 'O Pedro lê-o.'))),
    f(1, 'A Rita comeu a sopa.', null, COM(S('A Rita'), V('comeu'), CD('a sopa.', 'a', 'A Rita comeu-a.'))),
    f(1, 'Os alunos fizeram os trabalhos.', null, COM(S('Os alunos'), V('fizeram'), CD('os trabalhos.', 'os', 'Os alunos fizeram-nos.'))),
    f(1, 'As meninas compraram as flores.', null, COM(S('As meninas'), V('compraram'), CD('as flores.', 'as', 'As meninas compraram-nas.'))),
    f(1, 'O vento derrubou as árvores.', null, COM(S('O vento'), V('derrubou'), CD('as árvores.', 'as', 'O vento derrubou-as.'))),
    f(1, 'A professora corrigiu os testes.', null, COM(S('A professora'), V('corrigiu'), CD('os testes.', 'os', 'A professora corrigiu-os.'))),
    f(1, 'A Ana é simpática.', null, COM(S('A Ana'), V('é'), PS('simpática.', 'ser'))),
    f(1, 'O cão está cansado.', null, COM(S('O cão'), V('está'), PS('cansado.', 'estar'))),
    f(1, 'Os vizinhos parecem felizes.', null, COM(S('Os vizinhos'), V('parecem'), PS('felizes.', 'parecer'))),
    f(1, 'O gato ficou doente.', null, COM(S('O gato'), V('ficou'), PS('doente.', 'ficar'))),
    f(1, 'O Rui continua constipado.', null, COM(S('O Rui'), V('continua'), PS('constipado.', 'continuar'))),
    f(1, 'As crianças brincam no jardim.', null, COM(S('As crianças'), V('brincam'), MGV('no jardim.', 'As crianças brincam.'))),
    f(1, 'O avô dorme no sofá.', null, COM(S('O avô'), V('dorme'), MGV('no sofá.', 'O avô dorme.'))),
    f(1, 'A professora chegou cedo.', null, COM(S('A professora'), V('chegou'), MGV('cedo.', 'A professora chegou.'))),
    f(1, 'Os pássaros cantam de manhã.', null, COM(S('Os pássaros'), V('cantam'), MGV('de manhã.', 'Os pássaros cantam.'))),
    f(1, 'A mãe cozinha bem.', null, COM(S('A mãe'), V('cozinha'), MGV('bem.', 'A mãe cozinha.'))),
    f(1, 'O pai almoça em casa.', null, COM(S('O pai'), V('almoça'), MGV('em casa.', 'O pai almoça.'))),
    f(1, 'O sol brilha.', null, COM(S('O sol'), V('brilha.'))),
    f(1, 'Chove.', 'expletivo', COM(V('Chove.'))),

    // ---- nível 2: complemento indireto, oblíquo, vocativo, modificador de frase, sujeito nulo
    f(2, 'O Pedro ofereceu um livro à Rita.', null, COM(S('O Pedro'), V('ofereceu'), CD('um livro', 'o', 'O Pedro ofereceu-o à Rita.'), CI('à Rita.', 'O Pedro ofereceu-lhe um livro.'))),
    f(2, 'A avó contou uma história aos netos.', null, COM(S('A avó'), V('contou'), CD('uma história', 'a', 'A avó contou-a aos netos.'), CI('aos netos.', 'A avó contou-lhes uma história.'))),
    f(2, 'O professor entregou os testes aos alunos.', null, COM(S('O professor'), V('entregou'), CD('os testes', 'os', 'O professor entregou-os aos alunos.'), CI('aos alunos.', 'O professor entregou-lhes os testes.'))),
    f(2, 'A Sofia escreveu uma carta ao tio.', null, COM(S('A Sofia'), V('escreveu'), CD('uma carta', 'a', 'A Sofia escreveu-a ao tio.'), CI('ao tio.', 'A Sofia escreveu-lhe uma carta.'))),
    f(2, 'Os pais compraram uma bicicleta aos filhos.', null, COM(S('Os pais'), V('compraram'), CD('uma bicicleta', 'a', 'Os pais compraram-na aos filhos.'), CI('aos filhos.', 'Os pais compraram-lhes uma bicicleta.'))),
    f(2, 'Gostamos de chocolate.', 'subentendido', COM(V('Gostamos'), OBL('de chocolate.', 'gostar de'))),
    f(2, 'A Teresa gostou do filme.', null, COM(S('A Teresa'), V('gostou'), OBL('do filme.', 'gostar de'))),
    f(2, 'O Miguel precisa de ajuda.', null, COM(S('O Miguel'), V('precisa'), OBL('de ajuda.', 'precisar de'))),
    f(2, 'Moro em Lisboa.', 'subentendido', COM(V('Moro'), OBL('em Lisboa.', 'morar em'))),
    f(2, 'A Inês mora em Coimbra.', null, COM(S('A Inês'), V('mora'), OBL('em Coimbra.', 'morar em'))),
    f(2, 'A Rita pôs o livro na mesa.', null, COM(S('A Rita'), V('pôs'), CD('o livro', 'o', 'A Rita pô-lo na mesa.'), OBL('na mesa.', 'pôr … em'))),
    f(2, 'Ele colocou as chaves na gaveta.', null, COM(S('Ele'), V('colocou'), CD('as chaves', 'as', 'Ele colocou-as na gaveta.'), OBL('na gaveta.', 'colocar … em'))),
    f(2, 'Os turistas foram ao museu.', null, COM(S('Os turistas'), V('foram'), OBL('ao museu.', 'ir a'))),
    f(2, 'Pedro, escuta com atenção.', 'subentendido', COM(VOC('Pedro,', 'Escuta com atenção.'), V('escuta'), MGV('com atenção.', 'Pedro, escuta.'))),
    f(2, 'Professora, os alunos terminaram o teste.', null, COM(VOC('Professora,', 'Os alunos terminaram o teste.'), S('os alunos'), V('terminaram'), CD('o teste.', 'o', 'Professora, os alunos terminaram-no.'))),
    f(2, 'Felizmente, o Rui chegou cedo.', null, COM(MF('Felizmente,', 'O Rui chegou cedo.'), S('o Rui'), V('chegou'), MGV('cedo.', 'Felizmente, o Rui chegou.'))),
    f(2, 'Infelizmente, a loja fechou.', null, COM(MF('Infelizmente,', 'A loja fechou.'), S('a loja'), V('fechou.'))),
    f(2, 'Provavelmente, o jogo começa às nove.', null, COM(MF('Provavelmente,', 'O jogo começa às nove.'), S('o jogo'), V('começa'), MGV('às nove.', 'Provavelmente, o jogo começa.'))),
    f(2, 'A turma visitou o museu no sábado.', null, COM(S('A turma'), V('visitou'), CD('o museu', 'o', 'A turma visitou-o no sábado.'), MGV('no sábado.', 'A turma visitou o museu.'))),
    f(2, 'Roubaram a minha bicicleta.', 'indeterminado', COM(V('Roubaram'), CD('a minha bicicleta.', 'a', 'Roubaram-na.'))),
    f(2, 'Estragaram o computador.', 'indeterminado', COM(V('Estragaram'), CD('o computador.', 'o', 'Estragaram-no.'))),
    f(2, 'Telefonaram ao Pedro ontem.', 'indeterminado', COM(V('Telefonaram'), CI('ao Pedro', 'Telefonaram-lhe ontem.'), MGV('ontem.', 'Telefonaram ao Pedro.'))),
    f(2, 'Choveu toda a noite.', 'expletivo', COM(V('Choveu'), MGV('toda a noite.', 'Choveu.'))),
    f(2, 'Anoitece cedo no inverno.', 'expletivo', COM(V('Anoitece'), MGV('cedo', 'Anoitece no inverno.'), MGV('no inverno.', 'Anoitece cedo.'))),
    f(2, 'Os alunos ouviram o professor com atenção.', null, COM(S('Os alunos'), V('ouviram'), CD('o professor', 'o', 'Os alunos ouviram-no com atenção.'), MGV('com atenção.', 'Os alunos ouviram o professor.'))),

    // ---- nível 3: passiva, predicativo do complemento direto, funções internas, locuções, ambiguidade
    f(3, 'A porta foi aberta pelo Rui.', null, COM(S('A porta'), V('foi aberta'), AG('pelo Rui.', 'O Rui abriu a porta.'))),
    f(3, 'O bolo foi feito pela avó.', null, COM(S('O bolo'), V('foi feito'), AG('pela avó.', 'A avó fez o bolo.'))),
    f(3, 'Os testes foram corrigidos pela professora.', null, COM(S('Os testes'), V('foram corrigidos'), AG('pela professora.', 'A professora corrigiu os testes.'))),
    f(3, 'A cidade foi visitada por muitos turistas.', null, COM(S('A cidade'), V('foi visitada'), AG('por muitos turistas.', 'Muitos turistas visitaram a cidade.'))),
    f(3, 'A janela foi partida pelos rapazes.', null, COM(S('A janela'), V('foi partida'), AG('pelos rapazes.', 'Os rapazes partiram a janela.'))),
    f(3, 'Os colegas consideram o Pedro inteligente.', null, COM(S('Os colegas'), V('consideram'), CD('o Pedro', 'o', 'Os colegas consideram-no inteligente.'), PCD('inteligente.', 'o Pedro'))),
    f(3, 'A turma elegeu a Marta delegada.', null, COM(S('A turma'), V('elegeu'), CD('a Marta', 'a', 'A turma elegeu-a delegada.'), PCD('delegada.', 'a Marta'))),
    f(3, 'Achei o filme aborrecido.', 'subentendido', COM(V('Achei'), CD('o filme', 'o', 'Achei-o aborrecido.'), PCD('aborrecido.', 'o filme'))),
    f(3, 'A chuva tornou a estrada escorregadia.', null, COM(S('A chuva'), V('tornou'), CD('a estrada', 'a', 'A chuva tornou-a escorregadia.'), PCD('escorregadia.', 'a estrada'))),
    f(3, 'Deixámos a janela aberta.', 'subentendido', COM(V('Deixámos'), CD('a janela', 'a', 'Deixámo-la aberta.'), PCD('aberta.', 'a janela'))),
    f(3, 'O júri considerou a proposta excelente.', null, COM(S('O júri'), V('considerou'), CD('a proposta', 'a', 'O júri considerou-a excelente.'), PCD('excelente.', 'a proposta'))),
    f(3, 'O medo do escuro afeta muitas crianças.', null, COM(comInternos(S('O medo do escuro'), [CN('do escuro', 'medo')]), V('afeta'), CD('muitas crianças.', 'as', 'O medo do escuro afeta-as.'))),
    f(3, 'A construção da ponte terminou em maio.', null, COM(comInternos(S('A construção da ponte'), [CN('da ponte', 'construção')]), V('terminou'), MGV('em maio.', 'A construção da ponte terminou.'))),
    f(3, 'A Rita está orgulhosa dos filhos.', null, COM(S('A Rita'), V('está'), comInternos(PS('orgulhosa dos filhos.', 'estar'), [CA('dos filhos', 'orgulhosa')]))),
    f(3, 'O copo está cheio de água.', null, COM(S('O copo'), V('está'), comInternos(PS('cheio de água.', 'estar'), [CA('de água', 'cheio')]))),
    f(3, 'A Joana é irmã da Marta.', null, COM(S('A Joana'), V('é'), comInternos(PS('irmã da Marta.', 'ser'), [CN('da Marta', 'irmã')]))),
    f(3, 'A minha tia, professora de Matemática, chegou tarde.', null, COM(comInternos(S('A minha tia, professora de Matemática,'), [MA('professora de Matemática', 'tia')]), V('chegou'), MGV('tarde.', 'A minha tia, professora de Matemática, chegou.'))),
    f(3, 'A Rita comprou um casaco azul.', null, COM(S('A Rita'), V('comprou'), comInternos(CD('um casaco azul.', 'o', 'A Rita comprou-o.'), [MR('azul', 'casaco')]))),
    f(3, 'A menina de vestido vermelho sorriu.', null, COM(comInternos(S('A menina de vestido vermelho'), [MR('de vestido vermelho', 'menina')]), V('sorriu.'))),
    f(3, 'O Pedro tem estudado muito.', null, COM(S('O Pedro'), V('tem estudado'), MGV('muito.', 'O Pedro tem estudado.'))),
    f(3, 'Os alunos vão fazer o teste.', null, COM(S('Os alunos'), V('vão fazer'), CD('o teste.', 'o', 'Os alunos vão fazê-lo.'))),
    f(3, 'A Rita está a ler um livro.', null, COM(S('A Rita'), V('está a ler'), CD('um livro.', 'o', 'A Rita está a lê-lo.'))),
    f(3, 'O Rui pode ajudar a mãe.', null, COM(S('O Rui'), V('pode ajudar'), CD('a mãe.', 'a', 'O Rui pode ajudá-la.'))),
    f(3, 'Os alunos viajaram para Paris.', null, COM(S('Os alunos'), V('viajaram'), c('para Paris.', 'complemento oblíquo', AMB_OBL, { ambiguo: true, alternativas: ['modificador do grupo verbal'] }))),
    f(3, 'A Sara vive em Évora.', null, COM(S('A Sara'), V('vive'), c('em Évora.', 'complemento oblíquo', AMB_OBL, { ambiguo: true, alternativas: ['modificador do grupo verbal'] }))),
    f(3, 'O Pedro e a Rita montaram a tenda.', null, COM(S('O Pedro e a Rita'), V('montaram'), CD('a tenda.', 'a', 'O Pedro e a Rita montaram-na.'))),
    f(3, 'A Ana e o Rui ofereceram uma prenda à professora.', null, COM(S('A Ana e o Rui'), V('ofereceram'), CD('uma prenda', 'a', 'A Ana e o Rui ofereceram-na à professora.'), CI('à professora.', 'A Ana e o Rui ofereceram-lhe uma prenda.'))),
    f(3, 'Maria, entregaste o trabalho à professora?', 'subentendido', COM(VOC('Maria,', 'Entregaste o trabalho à professora?'), V('entregaste'), CD('o trabalho', 'o', 'Maria, entregaste-o à professora?'), CI('à professora?', 'Maria, entregaste-lhe o trabalho?'))),
    f(3, 'Certamente, a Rita aceitou o convite.', null, COM(MF('Certamente,', 'A Rita aceitou o convite.'), S('a Rita'), V('aceitou'), CD('o convite.', 'o', 'Certamente, a Rita aceitou-o.'))),
    f(3, 'A Rita ofereceu ontem flores à avó.', null, COM(S('A Rita'), V('ofereceu'), MGV('ontem', 'A Rita ofereceu flores à avó.'), CD('flores', 'as', 'A Rita ofereceu-as ontem à avó.'), CI('à avó.', 'A Rita ofereceu-lhe ontem flores.'))),

    // ---- acrescentadas na Task 7 (fix 1) para equilibrar a posição do alvo e as vírgulas nos geradores (regra 18); análise do DT sem dúvida
    // adjuntos de tempo antepostos e entre vírgulas (modificador do grupo verbal: respondem a «Quando?»)
    f(2, 'Ontem, o Pedro chegou tarde.', null, COM(MGV('Ontem,', 'O Pedro chegou tarde.'), S('o Pedro'), V('chegou'), MGV('tarde.', 'Ontem, o Pedro chegou.'))),
    f(2, 'Hoje, a Ana estudou matemática.', null, COM(MGV('Hoje,', 'A Ana estudou matemática.'), S('a Ana'), V('estudou'), CD('matemática.', 'a', 'Hoje, a Ana estudou-a.'))),
    f(2, 'O Pedro, ontem, chegou tarde.', null, COM(S('O Pedro,'), MGV('ontem,', 'O Pedro chegou tarde.'), V('chegou'), MGV('tarde.', 'O Pedro, ontem, chegou.'))),
    f(2, 'A Ana, hoje, estudou matemática.', null, COM(S('A Ana,'), MGV('hoje,', 'A Ana estudou matemática.'), V('estudou'), CD('matemática.', 'a', 'A Ana, hoje, estudou-a.'))),
    // modificadores de frase e vocativos no interior da frase
    f(2, 'O Pedro, felizmente, chegou cedo.', null, COM(S('O Pedro,'), MF('felizmente,', 'O Pedro chegou cedo.'), V('chegou'), MGV('cedo.', 'O Pedro, felizmente, chegou.'))),
    f(2, 'A Rita, infelizmente, perdeu o autocarro.', null, COM(S('A Rita,'), MF('infelizmente,', 'A Rita perdeu o autocarro.'), V('perdeu'), CD('o autocarro.', 'o', 'A Rita, infelizmente, perdeu-o.'))),
    f(2, 'Escuta, Pedro, com atenção.', 'subentendido', COM(V('Escuta,'), VOC('Pedro,', 'Escuta com atenção.'), MGV('com atenção.', 'Escuta, Pedro.'))),
    f(2, 'Responde, Ana, com calma.', 'subentendido', COM(V('Responde,'), VOC('Ana,', 'Responde com calma.'), MGV('com calma.', 'Responde, Ana.'))),
    // passivas com o sujeito depois do verbo
    passiva(f(3, 'Foi aprovada a proposta.', null, COM(V('Foi aprovada'), S('a proposta.')))),
    passiva(f(3, 'Foram entregues os prémios.', null, COM(V('Foram entregues'), S('os prémios.')))),
    passiva(f(3, 'Foi publicada a notícia.', null, COM(V('Foi publicada'), S('a notícia.')))),
    passiva(f(3, 'Foram vendidos os bilhetes.', null, COM(V('Foram vendidos'), S('os bilhetes.')))),
    // grupos nominais e adjetivais no fim da frase
    f(3, 'A Rita tem medo de cães.', null, COM(S('A Rita'), V('tem'), comInternos(CD('medo de cães.', 'o', 'A Rita tem-no.'), [CN('de cães', 'medo')]))),
    f(3, 'O Pedro tem saudades da avó.', null, COM(S('O Pedro'), V('tem'), comInternos(CD('saudades da avó.', 'as', 'O Pedro tem-nas.'), [CN('da avó', 'saudades')]))),
    f(3, 'O Rui viu a construção da ponte.', null, COM(S('O Rui'), V('viu'), comInternos(CD('a construção da ponte.', 'a', 'O Rui viu-a.'), [CN('da ponte', 'construção')]))),
    f(3, 'O Pedro está cheio de fome.', null, COM(S('O Pedro'), V('está'), comInternos(PS('cheio de fome.', 'estar'), [CA('de fome', 'cheio')]))),
    f(3, 'A Joana é fiel aos amigos.', null, COM(S('A Joana'), V('é'), comInternos(PS('fiel aos amigos.', 'ser'), [CA('aos amigos', 'fiel')]))),
    f(3, 'A sala está cheia de gente.', null, COM(S('A sala'), V('está'), comInternos(PS('cheia de gente.', 'estar'), [CA('de gente', 'cheia')]))),
    f(3, 'O Pedro leu um livro interessante.', null, COM(S('O Pedro'), V('leu'), comInternos(CD('um livro interessante.', 'o', 'O Pedro leu-o.'), [MR('interessante', 'livro')]))),
    f(3, 'A Ana vestiu uma camisola verde.', null, COM(S('A Ana'), V('vestiu'), comInternos(CD('uma camisola verde.', 'a', 'A Ana vestiu-a.'), [MR('verde', 'camisola')]))),
    f(3, 'O Rui comprou um carro velho.', null, COM(S('O Rui'), V('comprou'), comInternos(CD('um carro velho.', 'o', 'O Rui comprou-o.'), [MR('velho', 'carro')]))),
    // apositivos no fim da frase (o apositivo tem de existir também fora do meio da frase)
    f(3, 'Conheci o Pedro, colega de turma.', 'subentendido', COM(V('Conheci'), comInternos(CD('o Pedro, colega de turma.', 'o', 'Conheci-o.'), [MA('colega de turma', 'Pedro')]))),
    f(3, 'Visitei a Rita, amiga de infância.', 'subentendido', COM(V('Visitei'), comInternos(CD('a Rita, amiga de infância.', 'a', 'Visitei-a.'), [MA('amiga de infância', 'Rita')]))),
    f(3, 'Admiro o Rui, jogador da equipa.', 'subentendido', COM(V('Admiro'), comInternos(CD('o Rui, jogador da equipa.', 'o', 'Admiro-o.'), [MA('jogador da equipa', 'Rui')]))),
    f(3, 'Encontrei a Marta, vizinha do primeiro andar.', 'subentendido', COM(V('Encontrei'), comInternos(CD('a Marta, vizinha do primeiro andar.', 'a', 'Encontrei-a.'), [MA('vizinha do primeiro andar', 'Marta')]))),
    f(3, 'Ajudei o Tomás, filho do meu professor.', 'subentendido', COM(V('Ajudei'), comInternos(CD('o Tomás, filho do meu professor.', 'o', 'Ajudei-o.'), [MA('filho do meu professor', 'Tomás')]))),
    f(3, 'Chamei a Sofia, prima da Ana.', 'subentendido', COM(V('Chamei'), comInternos(CD('a Sofia, prima da Ana.', 'a', 'Chamei-a.'), [MA('prima da Ana', 'Sofia')]))),
    // vocativos, modificadores de frase e sujeitos antes de vírgula (alargam o estrato comum do contexto «frase»)
    f(2, 'Ana, fecha a janela.', 'subentendido', COM(VOC('Ana,', 'Fecha a janela.'), V('fecha'), CD('a janela.', 'a', 'Ana, fecha-a.'))),
    f(2, 'Rui, abre a porta.', 'subentendido', COM(VOC('Rui,', 'Abre a porta.'), V('abre'), CD('a porta.', 'a', 'Rui, abre-a.'))),
    f(2, 'Sofia, lê o texto.', 'subentendido', COM(VOC('Sofia,', 'Lê o texto.'), V('lê'), CD('o texto.', 'o', 'Sofia, lê-o.'))),
    f(2, 'Meninos, arrumem os brinquedos.', 'subentendido', COM(VOC('Meninos,', 'Arrumem os brinquedos.'), V('arrumem'), CD('os brinquedos.', 'os', 'Meninos, arrumem-nos.'))),
    f(2, 'Professor, explique a matéria.', 'subentendido', COM(VOC('Professor,', 'Explique a matéria.'), V('explique'), CD('a matéria.', 'a', 'Professor, explique-a.'))),
    f(2, 'Mãe, prepara o jantar.', 'subentendido', COM(VOC('Mãe,', 'Prepara o jantar.'), V('prepara'), CD('o jantar.', 'o', 'Mãe, prepara-o.'))),
    f(2, 'Tiago, chama o Rui.', 'subentendido', COM(VOC('Tiago,', 'Chama o Rui.'), V('chama'), CD('o Rui.', 'o', 'Tiago, chama-o.'))),
    f(2, 'Clara, traz o livro.', 'subentendido', COM(VOC('Clara,', 'Traz o livro.'), V('traz'), CD('o livro.', 'o', 'Clara, trá-lo.'))),
    f(2, 'Infelizmente, o Rui perdeu a chave.', null, COM(MF('Infelizmente,', 'O Rui perdeu a chave.'), S('o Rui'), V('perdeu'), CD('a chave.', 'a', 'Infelizmente, o Rui perdeu-a.'))),
    f(2, 'Felizmente, a Rita encontrou o telemóvel.', null, COM(MF('Felizmente,', 'A Rita encontrou o telemóvel.'), S('a Rita'), V('encontrou'), CD('o telemóvel.', 'o', 'Felizmente, a Rita encontrou-o.'))),
    f(2, 'Sem dúvida, o Pedro ganhou o jogo.', null, COM(MF('Sem dúvida,', 'O Pedro ganhou o jogo.'), S('o Pedro'), V('ganhou'), CD('o jogo.', 'o', 'Sem dúvida, o Pedro ganhou-o.'))),
    f(2, 'Provavelmente, a equipa mereceu a vitória.', null, COM(MF('Provavelmente,', 'A equipa mereceu a vitória.'), S('a equipa'), V('mereceu'), CD('a vitória.', 'a', 'Provavelmente, a equipa mereceu-a.'))),
    f(2, 'Certamente, o aluno estudou a lição.', null, COM(MF('Certamente,', 'O aluno estudou a lição.'), S('o aluno'), V('estudou'), CD('a lição.', 'a', 'Certamente, o aluno estudou-a.'))),
    f(2, 'Evidentemente, a Ana percebeu o problema.', null, COM(MF('Evidentemente,', 'A Ana percebeu o problema.'), S('a Ana'), V('percebeu'), CD('o problema.', 'o', 'Evidentemente, a Ana percebeu-o.'))),
    f(2, 'Obviamente, o Pedro leu o livro.', null, COM(MF('Obviamente,', 'O Pedro leu o livro.'), S('o Pedro'), V('leu'), CD('o livro.', 'o', 'Obviamente, o Pedro leu-o.'))),
    f(2, 'Lamentavelmente, a loja fechou a porta.', null, COM(MF('Lamentavelmente,', 'A loja fechou a porta.'), S('a loja'), V('fechou'), CD('a porta.', 'a', 'Lamentavelmente, a loja fechou-a.'))),
    f(3, 'O Rui, hoje, abriu a porta.', null, COM(S('O Rui,'), MGV('hoje,', 'O Rui abriu a porta.'), V('abriu'), CD('a porta.', 'a', 'O Rui, hoje, abriu-a.'))),
    f(3, 'A Sofia, ontem, leu o livro.', null, COM(S('A Sofia,'), MGV('ontem,', 'A Sofia leu o livro.'), V('leu'), CD('o livro.', 'o', 'A Sofia, ontem, leu-o.'))),
    f(3, 'O João, de manhã, fez o trabalho.', null, COM(S('O João,'), MGV('de manhã,', 'O João fez o trabalho.'), V('fez'), CD('o trabalho.', 'o', 'O João, de manhã, fê-lo.'))),
    f(3, 'A Marta, cedo, preparou o jantar.', null, COM(S('A Marta,'), MGV('cedo,', 'A Marta preparou o jantar.'), V('preparou'), CD('o jantar.', 'o', 'A Marta, cedo, preparou-o.'))),
    f(3, 'Os alunos, ontem, entregaram o teste.', null, COM(S('Os alunos,'), MGV('ontem,', 'Os alunos entregaram o teste.'), V('entregaram'), CD('o teste.', 'o', 'Os alunos, ontem, entregaram-no.'))),
    f(3, 'A professora, hoje, corrigiu os testes.', null, COM(S('A professora,'), MGV('hoje,', 'A professora corrigiu os testes.'), V('corrigiu'), CD('os testes.', 'os', 'A professora, hoje, corrigiu-os.'))),
    f(3, 'O avô, à noite, contou a história.', null, COM(S('O avô,'), MGV('à noite,', 'O avô contou a história.'), V('contou'), CD('a história.', 'a', 'O avô, à noite, contou-a.'))),
    f(3, 'A Ana, agora, abriu a janela.', null, COM(S('A Ana,'), MGV('agora,', 'A Ana abriu a janela.'), V('abriu'), CD('a janela.', 'a', 'A Ana, agora, abriu-a.'))),
    // verbos de transferência montados com as ordens naturais dos 4 constituintes (ver «transferencias» acima)
    ...transferencias(),
  ];
  const frases = brutas.map((x, k) => Object.assign({ id: 'f' + String(k + 1).padStart(2, '0') }, x));

  // ---- orações
  const SUB = 'subordinante';
  const CO = 'coordenada';
  const COP = 'coordenada copulativa';
  const ADV = 'coordenada adversativa';
  const DIS = 'coordenada disjuntiva';
  const CON = 'coordenada conclusiva';
  const EXP = 'coordenada explicativa';
  const COMPL = 'subordinada substantiva completiva';
  const REL = 'subordinada substantiva relativa';
  const RES = 'subordinada adjetiva relativa restritiva';
  const AEX = 'subordinada adjetiva relativa explicativa';
  const adv = (n) => 'subordinada adverbial ' + n;
  const o = (t, tipo, conector, verbo, antecedente) => Object.assign({ t, tipo, conector, verbo }, antecedente ? { antecedente } : {});
  const x = (extra, ...oracoes) => Object.assign({ texto: oracoes.map((q) => q.t).join(' '), oracoes }, extra || {});

  const brutasC = [
    // coordenadas copulativas
    x(null, o('O Pedro estuda', CO, null, 'estuda'), o('e a Rita trabalha.', COP, 'e', 'trabalha')),
    x(null, o('A Maria canta', CO, null, 'canta'), o('e o irmão toca guitarra.', COP, 'e', 'toca')),
    x(null, o('Chegámos a casa', CO, null, 'Chegámos'), o('e jantámos logo.', COP, 'e', 'jantámos')),
    x(null, o('A Rita abriu o portão', CO, null, 'abriu'), o('e entrou no jardim.', COP, 'e', 'entrou')),
    x(null, o('Ele lê muito', CO, null, 'lê'), o('e escreve bem.', COP, 'e', 'escreve')),
    x(null, o('O sol brilhava', CO, null, 'brilhava'), o('e os pássaros cantavam.', COP, 'e', 'cantavam')),
    // coordenadas adversativas
    x(null, o('O Pedro estudou,', CO, null, 'estudou'), o('mas não passou.', ADV, 'mas', 'passou')),
    x(null, o('Saí cedo,', CO, null, 'Saí'), o('mas cheguei tarde.', ADV, 'mas', 'cheguei')),
    x(null, o('A Ana gosta de chocolate,', CO, null, 'gosta'), o('porém o irmão detesta-o.', ADV, 'porém', 'detesta')),
    x(null, o('O jogo era difícil,', CO, null, 'era'), o('contudo a equipa venceu.', ADV, 'contudo', 'venceu')),
    x(null, o('Falámos com ela,', CO, null, 'Falámos'), o('no entanto ela não respondeu.', ADV, 'no entanto', 'respondeu')),
    x(null, o('A casa é pequena,', CO, null, 'é'), o('mas é muito confortável.', ADV, 'mas', 'é')),
    x(null, o('Telefonei-lhe,', CO, null, 'Telefonei'), o('todavia ninguém atendeu.', ADV, 'todavia', 'atendeu')),
    // coordenadas disjuntivas
    x(null, o('Podes ficar aqui', CO, null, 'Podes ficar'), o('ou vais comigo.', DIS, 'ou', 'vais')),
    x(null, o('Queres chá', CO, null, 'Queres'), o('ou queres café?', DIS, 'ou', 'queres')),
    // coordenadas conclusivas
    x(null, o('Choveu toda a noite,', CO, null, 'Choveu'), o('por isso a rua está molhada.', CON, 'por isso', 'está')),
    x(null, o('Penso,', CO, null, 'Penso'), o('logo existo.', CON, 'logo', 'existo')),
    x(null, o('A Rita estudou muito,', CO, null, 'estudou'), o('portanto passou.', CON, 'portanto', 'passou')),
    x(null, o('O Pedro está doente,', CO, null, 'está'), o('por isso não vem à aula.', CON, 'por isso', 'vem')),
    x(null, o('Perdi o autocarro,', CO, null, 'Perdi'), o('por conseguinte cheguei tarde.', CON, 'por conseguinte', 'cheguei')),
    x(null, o('Faz muito frio,', CO, null, 'Faz'), o('por isso vou vestir o casaco.', CON, 'por isso', 'vou vestir')),
    // coordenadas explicativas (imperativo ou afirmação seguidos da razão)
    x(null, o('Anda depressa,', CO, null, 'Anda'), o('que é tarde.', EXP, 'que', 'é')),
    x(null, o('Leva o guarda-chuva,', CO, null, 'Leva'), o('pois vai chover.', EXP, 'pois', 'vai chover')),
    x(null, o('Não saias,', CO, null, 'saias'), o('que está a chover.', EXP, 'que', 'está a chover')),
    x(null, o('Despacha-te,', CO, null, 'Despacha'), o('que o comboio parte já.', EXP, 'que', 'parte')),
    x(null, o('Cala-te,', CO, null, 'Cala'), o('que o bebé dorme.', EXP, 'que', 'dorme')),
    x(null, o('Fecha a janela,', CO, null, 'Fecha'), o('que está frio.', EXP, 'que', 'está')),
    // subordinadas substantivas completivas
    x(null, o('O Pedro disse', SUB, null, 'disse'), o('que vinha.', COMPL, 'que', 'vinha')),
    x(null, o('A Rita sabe', SUB, null, 'sabe'), o('que o exame é difícil.', COMPL, 'que', 'é')),
    x(null, o('Espero', SUB, null, 'Espero'), o('que gostes do presente.', COMPL, 'que', 'gostes')),
    x(null, o('O Pedro acha', SUB, null, 'acha'), o('que vai ganhar.', COMPL, 'que', 'vai ganhar')),
    x(null, o('Prometeu', SUB, null, 'Prometeu'), o('que voltava cedo.', COMPL, 'que', 'voltava')),
    x(null, o('Ela perguntou', SUB, null, 'perguntou'), o('se o jantar estava pronto.', COMPL, 'se', 'estava')),
    x(null, o('Não sei', SUB, null, 'sei'), o('se ele vem.', COMPL, 'se', 'vem')),
    x(null, o('A professora disse', SUB, null, 'disse'), o('que o teste é amanhã.', COMPL, 'que', 'é')),
    // subordinadas substantivas relativas (sem antecedente)
    x(null, o('Quem espera', REL, 'quem', 'espera'), o('alcança.', SUB, null, 'alcança')),
    x(null, o('Convidei', SUB, null, 'Convidei'), o('quem quis.', REL, 'quem', 'quis')),
    x(null, o('Quem não arrisca', REL, 'quem', 'arrisca'), o('não ganha.', SUB, null, 'ganha')),
    x(null, o('Ajudo', SUB, null, 'Ajudo'), o('quem precisa.', REL, 'quem', 'precisa')),
    x(null, o('Quem estuda', REL, 'quem', 'estuda'), o('passa no exame.', SUB, null, 'passa')),
    // subordinadas adjetivas relativas restritivas (sem vírgula, antecedente imediatamente antes)
    x(null, o('Comprei o livro', SUB, null, 'Comprei'), o('que a Ana recomendou.', RES, 'que', 'recomendou', 'o livro')),
    x(null, o('Visitámos a cidade', SUB, null, 'Visitámos'), o('onde o pai nasceu.', RES, 'onde', 'nasceu', 'a cidade')),
    x(null, o('Conheço a rapariga', SUB, null, 'Conheço'), o('que ganhou o prémio.', RES, 'que', 'ganhou', 'a rapariga')),
    x(null, o('Adoro a música', SUB, null, 'Adoro'), o('que passa na rádio.', RES, 'que', 'passa', 'a música')),
    x(null, o('Encontrei o casaco', SUB, null, 'Encontrei'), o('que perdi.', RES, 'que', 'perdi', 'o casaco')),
    x(null, o('Li a notícia', SUB, null, 'Li'), o('que saiu no jornal.', RES, 'que', 'saiu', 'a notícia')),
    // subordinadas adjetivas relativas explicativas (entre vírgulas)
    x(null, o('Falei com o Pedro,', SUB, null, 'Falei'), o('que está doente.', AEX, 'que', 'está', 'o Pedro')),
    x(null, o('Visitei Lisboa,', SUB, null, 'Visitei'), o('que é uma cidade bonita.', AEX, 'que', 'é', 'Lisboa')),
    x(null, o('Chamei a minha avó,', SUB, null, 'Chamei'), o('que mora perto.', AEX, 'que', 'mora', 'a minha avó')),
    x(null, o('Adoro o Porto,', SUB, null, 'Adoro'), o('que tem uma ponte famosa.', AEX, 'que', 'tem', 'o Porto')),
    x(null, o('O jogo foi em Braga,', SUB, null, 'foi'), o('onde chove muito.', AEX, 'onde', 'chove', 'Braga')),
    // subordinadas adverbiais causais
    x(null, o('Faltei à aula', SUB, null, 'Faltei'), o('porque estava doente.', adv('causal'), 'porque', 'estava')),
    x(null, o('Como estava cansada,', adv('causal'), 'como', 'estava'), o('a Rita deitou-se cedo.', SUB, null, 'deitou')),
    x(null, o('Ficámos em casa', SUB, null, 'Ficámos'), o('visto que chovia.', adv('causal'), 'visto que', 'chovia')),
    x(null, o('Uma vez que choveu,', adv('causal'), 'uma vez que', 'choveu'), o('cancelaram o jogo.', SUB, null, 'cancelaram')),
    x(null, o('O Rui não saiu', SUB, null, 'saiu'), o('já que estava frio.', adv('causal'), 'já que', 'estava')),
    // subordinadas adverbiais finais
    x(null, o('Falou alto', SUB, null, 'Falou'), o('para que todos ouvissem.', adv('final'), 'para que', 'ouvissem')),
    x(null, o('Abri a janela', SUB, null, 'Abri'), o('para que entrasse ar.', adv('final'), 'para que', 'entrasse')),
    x(null, o('Fecha a porta', SUB, null, 'Fecha'), o('para que o gato não fuja.', adv('final'), 'para que', 'fuja')),
    x(null, o('A professora explicou a lição duas vezes', SUB, null, 'explicou'), o('a fim de que todos percebessem.', adv('final'), 'a fim de que', 'percebessem')),
    // subordinadas adverbiais temporais
    x(null, o('Quando chegou,', adv('temporal'), 'quando', 'chegou'), o('jantou.', SUB, null, 'jantou')),
    x(null, o('Enquanto estudo,', adv('temporal'), 'enquanto', 'estudo'), o('ouço música.', SUB, null, 'ouço')),
    x(null, o('Assim que o sol nasceu,', adv('temporal'), 'assim que', 'nasceu'), o('partimos.', SUB, null, 'partimos')),
    x(null, o('Logo que saíram,', adv('temporal'), 'logo que', 'saíram'), o('a casa ficou em silêncio.', SUB, null, 'ficou')),
    x(null, o('Antes que anoiteça,', adv('temporal'), 'antes que', 'anoiteça'), o('voltamos a casa.', SUB, null, 'voltamos')),
    x(null, o('Os alunos saíram', SUB, null, 'saíram'), o('quando o professor chegou.', adv('temporal'), 'quando', 'chegou')),
    // subordinadas adverbiais concessivas
    x(null, o('Embora estivesse cansado,', adv('concessiva'), 'embora', 'estivesse'), o('o Rui terminou o trabalho.', SUB, null, 'terminou')),
    x(null, o('Ainda que chova,', adv('concessiva'), 'ainda que', 'chova'), o('vamos à praia.', SUB, null, 'vamos')),
    x(null, o('Mesmo que me peças,', adv('concessiva'), 'mesmo que', 'peças'), o('não digo nada.', SUB, null, 'digo')),
    x(null, o('Embora seja caro,', adv('concessiva'), 'embora', 'seja'), o('compro o casaco.', SUB, null, 'compro')),
    // subordinadas adverbiais condicionais
    x(null, o('Se estudares,', adv('condicional'), 'se', 'estudares'), o('passas.', SUB, null, 'passas')),
    x(null, o('Se chovesse,', adv('condicional'), 'se', 'chovesse'), o('ficávamos em casa.', SUB, null, 'ficávamos')),
    x(null, o('Caso precises,', adv('condicional'), 'caso', 'precises'), o('telefona-me.', SUB, null, 'telefona')),
    x(null, o('A menos que chova,', adv('condicional'), 'a menos que', 'chova'), o('vamos ao parque.', SUB, null, 'vamos')),
    // subordinadas adverbiais consecutivas (tão … que, tanto … que)
    x(null, o('Estava tão cansada', SUB, null, 'Estava'), o('que adormeceu.', adv('consecutiva'), 'que', 'adormeceu')),
    x(null, o('Chovia tanto', SUB, null, 'Chovia'), o('que ficámos em casa.', adv('consecutiva'), 'que', 'ficámos')),
    x(null, o('Comeu tanto', SUB, null, 'Comeu'), o('que ficou doente.', adv('consecutiva'), 'que', 'ficou')),
    x(null, o('O teste era tão difícil', SUB, null, 'era'), o('que ninguém acabou.', adv('consecutiva'), 'que', 'acabou')),
    // subordinadas adverbiais comparativas
    x(null, o('A viagem foi mais longa', SUB, null, 'foi'), o('do que previmos.', adv('comparativa'), 'do que', 'previmos')),
    x(null, o('A Rita correu mais depressa', SUB, null, 'correu'), o('do que pensávamos.', adv('comparativa'), 'do que', 'pensávamos')),
    x(null, o('O exame foi mais fácil', SUB, null, 'foi'), o('do que eu esperava.', adv('comparativa'), 'do que', 'esperava')),

    // ---- acrescentadas na Task 7 (fix 1): vírgulas equilibradas entre os tipos de coordenada (regra 18)
    // copulativas com vírgula (sujeitos diferentes)
    x(null, o('O Pedro lê um livro,', CO, null, 'lê'), o('e a Rita vê um filme.', COP, 'e', 'vê')),
    x(null, o('A Ana canta,', CO, null, 'canta'), o('e o Rui toca guitarra.', COP, 'e', 'toca')),
    x(null, o('A Rita estuda,', CO, null, 'estuda'), o('e a Ana trabalha.', COP, 'e', 'trabalha')),
    x(null, o('O vento soprava,', CO, null, 'soprava'), o('e as folhas caíam.', COP, 'e', 'caíam')),
    // causais com vírgula antes (visto que, já que, uma vez que)
    x(null, o('O Rui ficou em casa,', SUB, null, 'ficou'), o('visto que chovia.', adv('causal'), 'visto que', 'chovia')),
    x(null, o('A Ana não foi,', SUB, null, 'foi'), o('já que estava doente.', adv('causal'), 'já que', 'estava')),
    x(null, o('O jogo foi adiado,', SUB, null, 'foi adiado'), o('uma vez que choveu.', adv('causal'), 'uma vez que', 'choveu')),
    x(null, o('Como chovia,', adv('causal'), 'como', 'chovia'), o('ficámos em casa.', SUB, null, 'ficámos')),
    x(null, o('Já que estás aqui,', adv('causal'), 'já que', 'estás'), o('ajuda-me.', SUB, null, 'ajuda')),
    // relativas substantivas
    x(null, o('Respeito', SUB, null, 'Respeito'), o('quem trabalha.', REL, 'quem', 'trabalha')),
    x(null, o('Admiro', SUB, null, 'Admiro'), o('quem ajuda.', REL, 'quem', 'ajuda')),
    // primeiras orações compridas (o número de orações de um texto precisa de frases com comprimentos variados)
    x(null, o('A turma visitou o museu da cidade,', CO, null, 'visitou'), o('mas não gostou da exposição.', ADV, 'mas', 'gostou')),
    x(null, o('O Pedro comprou dois bilhetes para o concerto,', CO, null, 'comprou'), o('mas perdeu-os.', ADV, 'mas', 'perdeu')),
    x(null, o('A professora corrigiu todos os testes da turma,', CO, null, 'corrigiu'), o('porém esqueceu-se das notas.', ADV, 'porém', 'esqueceu')),
    x(null, o('Os vizinhos plantaram várias árvores no quintal,', CO, null, 'plantaram'), o('por isso o jardim ficou bonito.', CON, 'por isso', 'ficou')),
    x(null, o('O Rui estudou durante toda a tarde,', CO, null, 'estudou'), o('portanto passou no teste.', CON, 'portanto', 'passou')),
    x(null, o('A equipa treinou todos os dias no estádio,', CO, null, 'treinou'), o('por isso venceu o campeonato.', CON, 'por isso', 'venceu')),
    x(null, o('A Ana escreveu uma carta muito longa ao avô,', CO, null, 'escreveu'), o('mas ele não respondeu.', ADV, 'mas', 'respondeu')),
    x(null, o('Os turistas visitaram o castelo da vila,', SUB, null, 'visitaram'), o('visto que estava aberto.', adv('causal'), 'visto que', 'estava')),
  ];
  const complexas = brutasC.map((y, k) => Object.assign({ id: 'c' + String(k + 1).padStart(2, '0') }, y));

  const achaFrase = (id) => frases.find((q) => q.id === id) || null;
  const achaComplexa = (id) => complexas.find((q) => q.id === id) || null;

  // Função do constituinte (ou do grupo interno) com este texto; null para o verbo e para textos que não existem.
  function funcaoDe(fraseId, texto) {
    const fr = achaFrase(fraseId);
    if (!fr) return null;
    const alvo = sem(texto);
    for (const k of fr.constituintes) {
      if (sem(k.t) === alvo) return k.funcao;
      for (const n of k.internos || []) if (sem(n.t) === alvo) return n.funcao;
    }
    return null;
  }
  function contarOracoes(id) {
    const cx = achaComplexa(id);
    if (cx) return cx.oracoes.length;
    return achaFrase(id) ? 1 : 0;
  }
  // Classificação da oração com este texto numa frase complexa; null se não existir.
  function classeDe(id, textoOracao) {
    const cx = achaComplexa(id);
    if (!cx) return null;
    const alvo = sem(textoOracao);
    const q = cx.oracoes.find((r) => sem(r.t) === alvo);
    return q ? q.tipo : null;
  }

  Manual.portugues = Object.assign(Manual.portugues || {}, { FUNCOES, frases, complexas, funcaoDe, contarOracoes, classeDe });
})();
