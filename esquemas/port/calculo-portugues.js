globalThis.Manual = globalThis.Manual || {};

// Corpora de Português (Gramática): palavras. Fonte de verdade dos exercícios de origem, processos fonológicos,
// étimo e anáfora; nenhum outro ficheiro escreve estes factos à mão.
//
// Campos por corpus:
//  - fonologia: { id, etimo, palavra, cadeia: [{ de, para, processo }], fonte }. O primeiro `de` é o étimo, o último
//    `para` é a palavra; as formas intermédias são as da gramática histórica. Os étimos latinos escrevem-se pelo
//    acusativo sem -m final, com hífen quando a forma é um tema (lupu-).
//  - fonologia (uso): { id, padrao, fala, cadeia, fonte, uso: true } com o mesmo tipo de cadeia, da forma padrão
//    para a forma da fala corrente.
//  - pares: divergentes (um étimo, várias palavras, via popular e via erudita) e convergentes (étimos diferentes,
//    a mesma forma; cada palavra leva o seu `etimo`).
//  - semantica: { id, palavra, etimo, sentidoEtimo, sentidoAtual, mudanca }.
//  - origem, por `tipo`:
//      'periodo': { nome, inicio, fim, marcos: [..], datasAConfirmar: true }
//      'palavra': { palavra, lingua, estrato: 'substrato'|'superstrato', etimo, sentido }
//      'pais':    { nome, capital, continente, cplp: <ano de adesão à CPLP>, crioulo: <nome>|null }
//  - anaforas: `expressao` é a forma que retoma (na elipse, a forma verbal de sujeito nulo); `catafora: true` quando
//    a expressão vem antes do referente.
// Estende o objeto partilhado: esquemas/port/calculo-portugues-frases.js junta-lhe as frases; a ordem de carga é indiferente.
Manual.portugues = Object.assign(Manual.portugues || {}, (function () {
  const PROCESSOS = [
    { nome: 'prótese', grupo: 'inserção', definicao: 'Acrescento de um som no início da palavra (schola > escola).' },
    { nome: 'epêntese', grupo: 'inserção', definicao: 'Acrescento de um som no interior da palavra (humile- > humilde).' },
    { nome: 'paragoge', grupo: 'inserção', definicao: 'Acrescento de um som no fim da palavra.' },
    { nome: 'aférese', grupo: 'supressão', definicao: 'Queda de um som no início da palavra (está > tá).' },
    { nome: 'síncope', grupo: 'supressão', definicao: 'Queda de um som no interior da palavra (para > pra).' },
    { nome: 'apócope', grupo: 'supressão', definicao: 'Queda de um som no fim da palavra (mare- > mar).' },
    { nome: 'assimilação', grupo: 'alteração', definicao: 'Um som torna-se semelhante a outro som vizinho (nostru- > nosso).' },
    { nome: 'dissimilação', grupo: 'alteração', definicao: 'Um som torna-se diferente de outro som semelhante (peregrinu- > pelegrino).' },
    { nome: 'metátese', grupo: 'alteração', definicao: 'Troca de posição de um som dentro da palavra (primariu- > primeiro).' },
    { nome: 'sonorização', grupo: 'alteração', definicao: 'Uma consoante surda passa a sonora (lupu- > lobo).' },
    { nome: 'palatalização', grupo: 'alteração', definicao: 'Um som passa a ser pronunciado no palato (filiu- > filho).' },
    { nome: 'vocalização', grupo: 'alteração', definicao: 'Uma consoante passa a vogal ou semivogal (lacte- > leite).' },
    { nome: 'nasalização', grupo: 'alteração', definicao: 'Uma vogal passa a ser pronunciada com ressonância nasal (manu- > mão).' },
    { nome: 'desnasalização', grupo: 'alteração', definicao: 'Uma vogal nasal passa a vogal oral (lũa > lua).' },
    { nome: 'ditongação', grupo: 'alteração', definicao: 'Uma vogal passa a ditongo.' },
    { nome: 'monotongação', grupo: 'alteração', definicao: 'Um ditongo passa a vogal (ouro > oro).' },
    { nome: 'crase', grupo: 'alteração', definicao: 'Fusão de duas vogais iguais numa só (soo > só).' },
    { nome: 'sinérese', grupo: 'alteração', definicao: 'Um hiato passa a ditongo (teatro > tiatro).' },
    { nome: 'redução vocálica', grupo: 'alteração', definicao: 'Uma vogal átona passa a ser pronunciada de forma mais fechada ou fraca.' },
  ];

  const s = (de, para, processo) => ({ de, para, processo });
  const FH = 'Modelo baseado em gramática histórica do português (Williams, Nunes)';
  const FU = 'Modelo baseado em descrição da fala corrente do português europeu; a confirmar com o manual';
  const FD = 'Modelo baseado em Dicionário Terminológico e gramática histórica do português';
  const ev = (id, etimo, palavra, cadeia) => ({ id, etimo, palavra, cadeia, fonte: FH });
  const uso = (id, padrao, fala, processo) => ({ id, padrao, fala, cadeia: [s(padrao, fala, processo)], fonte: FU, uso: true });

  const fonologia = [
    ev('lobo', 'lupu-', 'lobo', [s('lupu-', 'lobo', 'sonorização')]),
    ev('lua', 'luna-', 'lua', [s('luna-', 'lũna', 'nasalização'), s('lũna', 'lũa', 'síncope'), s('lũa', 'lua', 'desnasalização')]),
    ev('cheio', 'plenu-', 'cheio', [s('plenu-', 'chenu', 'palatalização'), s('chenu', 'chẽnu', 'nasalização'), s('chẽnu', 'chẽo', 'síncope'), s('chẽo', 'cheo', 'desnasalização'), s('cheo', 'cheio', 'epêntese')]),
    ev('estar', 'stare', 'estar', [s('stare', 'estare', 'prótese'), s('estare', 'estar', 'apócope')]),
    ev('mar', 'mare-', 'mar', [s('mare-', 'mar', 'apócope')]),
    ev('so', 'solu-', 'só', [s('solu-', 'soo', 'síncope'), s('soo', 'só', 'crase')]),
    ev('olho', 'oculu-', 'olho', [s('oculu-', 'oclu', 'síncope'), s('oclu', 'olho', 'palatalização')]),
    ev('nosso', 'nostru-', 'nosso', [s('nostru-', 'nosso', 'assimilação')]),
    ev('vosso', 'vostru-', 'vosso', [s('vostru-', 'vosso', 'assimilação')]),
    ev('vida', 'vita-', 'vida', [s('vita-', 'vida', 'sonorização')]),
    ev('roda', 'rota-', 'roda', [s('rota-', 'roda', 'sonorização')]),
    ev('lago', 'lacu-', 'lago', [s('lacu-', 'lago', 'sonorização')]),
    ev('fogo', 'focu-', 'fogo', [s('focu-', 'fogo', 'sonorização')]),
    ev('amigo', 'amicu-', 'amigo', [s('amicu-', 'amigo', 'sonorização')]),
    ev('pagar', 'pacare', 'pagar', [s('pacare', 'pagare', 'sonorização'), s('pagare', 'pagar', 'apócope')]),
    ev('cabra', 'capra-', 'cabra', [s('capra-', 'cabra', 'sonorização')]),
    ev('escola', 'schola-', 'escola', [s('schola-', 'escola', 'prótese')]),
    ev('escudo', 'scutu-', 'escudo', [s('scutu-', 'escutu', 'prótese'), s('escutu', 'escudo', 'sonorização')]),
    ev('lebre', 'lepore-', 'lebre', [s('lepore-', 'lepre', 'síncope'), s('lepre', 'lebre', 'sonorização')]),
    ev('amar', 'amare', 'amar', [s('amare', 'amar', 'apócope')]),
    ev('cantar', 'cantare', 'cantar', [s('cantare', 'cantar', 'apócope')]),
    ev('sal', 'sale-', 'sal', [s('sale-', 'sal', 'apócope')]),
    ev('mao', 'manu-', 'mão', [s('manu-', 'mãnu', 'nasalização'), s('mãnu', 'mão', 'síncope')]),
    ev('la', 'lana-', 'lã', [s('lana-', 'lãna', 'nasalização'), s('lãna', 'lãa', 'síncope'), s('lãa', 'lã', 'crase')]),
    ev('filho', 'filiu-', 'filho', [s('filiu-', 'filho', 'palatalização')]),
    ev('folha', 'folia-', 'folha', [s('folia-', 'folha', 'palatalização')]),
    ev('palha', 'palea-', 'palha', [s('palea-', 'palha', 'palatalização')]),
    ev('vinha', 'vinea-', 'vinha', [s('vinea-', 'vinha', 'palatalização')]),
    ev('leite', 'lacte-', 'leite', [s('lacte-', 'laite', 'vocalização'), s('laite', 'leite', 'assimilação')]),
    ev('noite', 'nocte-', 'noite', [s('nocte-', 'noite', 'vocalização')]),
    ev('muito', 'multu-', 'muito', [s('multu-', 'muito', 'vocalização')]),
    ev('feito', 'factu-', 'feito', [s('factu-', 'faito', 'vocalização'), s('faito', 'feito', 'assimilação')]),
    ev('oito', 'octo', 'oito', [s('octo', 'oito', 'vocalização')]),
    ev('dor', 'dolore-', 'dor', [s('dolore-', 'doore', 'síncope'), s('doore', 'door', 'apócope'), s('door', 'dor', 'crase')]),
    ev('cor', 'colore-', 'cor', [s('colore-', 'coore', 'síncope'), s('coore', 'coor', 'apócope'), s('coor', 'cor', 'crase')]),
    ev('fe', 'fide-', 'fé', [s('fide-', 'fee', 'síncope'), s('fee', 'fé', 'crase')]),
    ev('pe', 'pede-', 'pé', [s('pede-', 'pee', 'síncope'), s('pee', 'pé', 'crase')]),
    ev('saber', 'sapere', 'saber', [s('sapere', 'sabere', 'sonorização'), s('sabere', 'saber', 'apócope')]),
    ev('mesa', 'mensa-', 'mesa', [s('mensa-', 'mesa', 'síncope')]),
    ev('mes', 'mense-', 'mês', [s('mense-', 'mese', 'síncope'), s('mese', 'mês', 'apócope')]),
    ev('primeiro', 'primariu-', 'primeiro', [s('primariu-', 'primairo', 'metátese'), s('primairo', 'primeiro', 'assimilação')]),
    ev('pelegrino', 'peregrinu-', 'pelegrino', [s('peregrinu-', 'pelegrino', 'dissimilação')]),
    ev('humilde', 'humile-', 'humilde', [s('humile-', 'humilde', 'epêntese')]),
    ev('esperar', 'sperare', 'esperar', [s('sperare', 'esperare', 'prótese'), s('esperare', 'esperar', 'apócope')]),
    // Processos no uso (fala corrente; `padrao` é a forma padrão, `fala` a forma pronunciada).
    uso('uso-pra', 'para', 'pra', 'síncope'),
    uso('uso-ta', 'está', 'tá', 'aférese'),
    uso('uso-tou', 'estou', 'tou', 'aférese'),
    uso('uso-pera', 'espera', 'pera', 'aférese'),
    uso('uso-brigado', 'obrigado', 'brigado', 'aférese'),
    uso('uso-peneu', 'pneu', 'peneu', 'epêntese'),
    uso('uso-ritimo', 'ritmo', 'ritimo', 'epêntese'),
    uso('uso-alembrar', 'lembrar', 'alembrar', 'prótese'),
    uso('uso-pqueno', 'pequeno', "p'queno", 'síncope'),
    uso('uso-professor', 'professor', "prof'ssor", 'síncope'),
    uso('uso-mulhe', 'mulher', 'mulhé', 'apócope'),
    uso('uso-tiatro', 'teatro', 'tiatro', 'sinérese'),
    uso('uso-poeta', 'poeta', 'pueta', 'sinérese'),
    uso('uso-oro', 'ouro', 'oro', 'monotongação'),
    uso('uso-ropa', 'roupa', 'ropa', 'monotongação'),
  ];

  const pop = (palavra, sentido) => ({ palavra, via: 'popular', sentido });
  const eru = (palavra, sentido) => ({ palavra, via: 'erudita', sentido });
  const conv = (palavra, etimo, sentido) => ({ palavra, via: null, etimo, sentido });
  const div = (id, etimo, a, b) => ({ id, tipo: 'divergentes', etimos: [etimo], palavras: [a, b], fonte: FD });
  const cv = (id, etimos, palavras) => ({ id, tipo: 'convergentes', etimos, palavras, fonte: FD });

  const pares = [
    div('direito', 'directu-', pop('direito', 'justo; conjunto de normas'), eru('direto', 'em linha reta, sem intermediários')),
    div('cheio-pleno', 'plenu-', pop('cheio', 'completamente ocupado'), eru('pleno', 'completo, total')),
    div('estreito', 'strictu-', pop('estreito', 'de pouca largura'), eru('estrito', 'rigoroso, exato')),
    div('cadeira', 'cathedra-', pop('cadeira', 'assento com costas'), eru('cátedra', 'lugar de professor universitário')),
    div('cabedal', 'capitale-', pop('cabedal', 'bens, riqueza'), eru('capital', 'principal; dinheiro investido')),
    div('cuidar', 'cogitare', pop('cuidar', 'tratar, ter atenção'), eru('cogitar', 'pensar, imaginar')),
    div('delgado', 'delicatu-', pop('delgado', 'fino, magro'), eru('delicado', 'frágil, suave')),
    div('leal', 'legale-', pop('leal', 'fiel, honesto'), eru('legal', 'conforme à lei')),
    div('real', 'regale-', pop('real', 'relativo ao rei'), eru('regal', 'próprio de um rei, majestoso')),
    div('madeira', 'materia-', pop('madeira', 'matéria do tronco das árvores'), eru('matéria', 'substância de que as coisas são feitas')),
    div('inteiro', 'integru-', pop('inteiro', 'completo, sem faltar nada'), eru('íntegro', 'honesto; completo')),
    div('frio', 'frigidu-', pop('frio', 'de temperatura baixa'), eru('frígido', 'extremamente frio; sem afeto')),
    div('soldo', 'solidu-', pop('soldo', 'pagamento de militar'), eru('sólido', 'rijo, firme')),
    div('pesar', 'pensare', pop('pesar', 'determinar o peso; lamentar'), eru('pensar', 'raciocinar')),
    div('caldo', 'calidu-', pop('caldo', 'líquido em que se cozeu comida'), eru('cálido', 'quente')),
    div('redondo', 'rotundu-', pop('redondo', 'de forma circular'), eru('rotundo', 'arredondado; categórico')),
    cv('sao', ['sanu-', 'sanctu-', 'sunt'], [conv('são', 'sanu-', 'saudável'), conv('são', 'sanctu-', 'santo'), conv('são', 'sunt', 'forma do verbo ser')]),
    cv('rio', ['rivu-', 'rideo'], [conv('rio', 'rivu-', 'curso de água'), conv('rio', 'rideo', 'forma do verbo rir')]),
    { ...cv('vao', ['vanu-', 'vadunt'], [conv('vão', 'vanu-', 'vazio, sem conteúdo'), conv('vão', 'vadunt', 'forma do verbo ir')]), fonte: 'a confirmar com o manual' },
    cv('pena', ['poena-', 'penna-'], [conv('pena', 'poena-', 'castigo; compaixão'), conv('pena', 'penna-', 'peça que cobre o corpo das aves')]),
  ];

  const sem = (id, palavra, etimo, sentidoEtimo, sentidoAtual, mudanca) => ({ id, palavra, etimo, sentidoEtimo, sentidoAtual, mudanca, fonte: FD });
  const semantica = [
    sem('companheiro', 'companheiro', 'companione-', 'aquele que come o mesmo pão', 'pessoa que acompanha outra', 'alargamento'),
    sem('estar', 'estar', 'stare', 'estar de pé', 'encontrar-se num lugar ou num estado', 'alargamento'),
    sem('passaro', 'pássaro', 'passere-', 'pardal', 'ave de pequeno porte em geral', 'alargamento'),
    sem('homem', 'homem', 'homine-', 'ser humano', 'ser humano adulto do sexo masculino', 'restrição'),
    sem('pessoa', 'pessoa', 'persona-', 'máscara de teatro', 'indivíduo da espécie humana', 'mudança'),
    sem('rival', 'rival', 'rivale-', 'o que usa o mesmo curso de água', 'concorrente, adversário', 'mudança'),
    sem('pagar', 'pagar', 'pacare', 'apaziguar, acalmar', 'entregar o dinheiro devido', 'mudança'),
    sem('livro', 'livro', 'libru-', 'parte interior da casca das árvores', 'obra escrita encadernada', 'mudança'),
    sem('lidar', 'lidar', 'litigare', 'litigar, disputar', 'tratar de, ocupar-se', 'mudança'),
    sem('ministro', 'ministro', 'ministru-', 'servidor, criado', 'membro do governo', 'mudança'),
    sem('viagem', 'viagem', 'viaticu-', 'provisões para o caminho', 'deslocação a outro lugar', 'mudança'),
    sem('pagao', 'pagão', 'paganu-', 'habitante da aldeia', 'pessoa que não é cristã', 'mudança'),
    sem('palavra', 'palavra', 'parabola-', 'comparação, parábola', 'unidade da língua', 'mudança'),
  ];

  const FP = 'Modelo baseado em gramática histórica do português; datas a confirmar com o manual';
  const per = (id, nome, inicio, fim, marcos) => ({ id, tipo: 'periodo', nome, inicio, fim, marcos, datasAConfirmar: true, fonte: FP });
  const pal = (id, palavra, lingua, estrato, etimo, sentido) => ({ id, tipo: 'palavra', palavra, lingua, estrato, etimo, sentido, fonte: FH });
  const pais = (id, nome, capital, continente, cplp, crioulo) => ({
    id, tipo: 'pais', nome, capital, continente, cplp, crioulo,
    fonte: 'Modelo baseado em informação da CPLP; a confirmar com o manual',
  });

  const origem = [
    per('romanizacao', 'Romanização e latim vulgar', '218 a. C.', 'séc. V', ['chegada dos romanos à Península Ibérica em 218 a. C.', 'o latim vulgar substitui as línguas pré-romanas']),
    per('galego-portugues', 'Galego-português', 'séc. IX', 'séc. XIV', ['língua comum do noroeste peninsular', 'cantigas medievais']),
    per('port-antigo', 'Português antigo', 'séc. XII', 'séc. XIV', ['primeiros textos escritos em português', 'cantigas trovadorescas']),
    per('port-medio', 'Português médio', 'séc. XIV', 'séc. XVI', ['crónicas de Fernão Lopes', 'início dos Descobrimentos']),
    per('port-classico', 'Português clássico', 'séc. XVI', 'séc. XVIII', ['Sermões do Padre António Vieira (séc. XVII)', 'Os Lusíadas (1572)']),
    per('port-moderno', 'Português moderno', 'séc. XVIII', 'atualidade', ['normalização ortográfica', 'acordos ortográficos']),
    pal('azeite', 'azeite', 'árabe', 'superstrato', 'az-zayt', 'óleo extraído da azeitona'),
    pal('alface', 'alface', 'árabe', 'superstrato', 'al-khass', 'planta hortícola de folhas'),
    pal('almofada', 'almofada', 'árabe', 'superstrato', 'al-mikhadda', 'saco recheado para apoio'),
    pal('aldeia', 'aldeia', 'árabe', 'superstrato', "ad-day'a", 'pequena povoação rural'),
    pal('arroz', 'arroz', 'árabe', 'superstrato', 'ar-ruzz', 'cereal de que se faz a refeição'),
    pal('algodao', 'algodão', 'árabe', 'superstrato', 'al-qutn', 'planta de que se obtém fibra têxtil'),
    pal('azulejo', 'azulejo', 'árabe', 'superstrato', 'az-zulayj', 'peça de cerâmica vidrada'),
    pal('acucar', 'açúcar', 'árabe', 'superstrato', 'as-sukkar', 'substância doce'),
    pal('guerra', 'guerra', 'germânico', 'superstrato', 'werra', 'conflito armado'),
    pal('guardar', 'guardar', 'germânico', 'superstrato', 'wardon', 'vigiar, conservar'),
    pal('branco', 'branco', 'germânico', 'superstrato', 'blank', 'da cor da neve'),
    pal('roubar', 'roubar', 'germânico', 'superstrato', 'raubon', 'tirar o que é de outrem'),
    pal('rico', 'rico', 'germânico', 'superstrato', 'riki', 'que tem muitos bens'),
    pal('tregua', 'trégua', 'germânico', 'superstrato', 'treuwa', 'suspensão temporária de hostilidades'),
    pal('cerveja', 'cerveja', 'pré-romano (céltico)', 'substrato', 'cervesia', 'bebida fermentada de cereais'),
    pal('carro', 'carro', 'pré-romano (céltico)', 'substrato', 'carru-', 'veículo de rodas'),
    pal('bico', 'bico', 'pré-romano (céltico)', 'substrato', 'beccu-', 'parte saliente da boca das aves'),
    pais('angola', 'Angola', 'Luanda', 'África', 1996, null),
    pais('brasil', 'Brasil', 'Brasília', 'América', 1996, null),
    pais('cabo-verde', 'Cabo Verde', 'Praia', 'África', 1996, 'crioulo cabo-verdiano'),
    pais('guine-bissau', 'Guiné-Bissau', 'Bissau', 'África', 1996, 'crioulo da Guiné-Bissau'),
    pais('guine-equatorial', 'Guiné Equatorial', 'Malabo', 'África', 2014, "crioulo de Ano Bom (fá d'ambô)"),
    pais('mocambique', 'Moçambique', 'Maputo', 'África', 1996, null),
    pais('portugal', 'Portugal', 'Lisboa', 'Europa', 1996, null),
    pais('sao-tome', 'São Tomé e Príncipe', 'São Tomé', 'África', 1996, 'crioulos de São Tomé e Príncipe'),
    pais('timor-leste', 'Timor-Leste', 'Díli', 'Ásia', 2002, null),
  ];

  // Papel do antecedente na primeira frase do texto, anotado à mão: 'sujeito', 'complemento direto' ou 'frase' (a primeira frase toda). Fica
  // de fora (null) o antecedente que não é nenhum destes (sujeito posposto, «Na praça havia um mercado») e as catáforas.
  const PAPEIS = {
    'an-pron-1': 'sujeito', 'an-pron-2': 'complemento direto', 'an-pron-3': 'sujeito', 'an-pron-4': 'complemento direto',
    'an-rep-2': 'complemento direto', 'an-rep-4': 'complemento direto',
    'an-sin-1': 'sujeito', 'an-sin-2': 'complemento direto', 'an-sin-3': 'complemento direto', 'an-sin-4': 'sujeito',
    'an-hiper-1': 'complemento direto', 'an-hiper-2': 'complemento direto', 'an-hiper-3': 'complemento direto', 'an-hiper-4': 'complemento direto',
    'an-hipo-1': 'complemento direto', 'an-hipo-2': 'complemento direto', 'an-hipo-3': 'complemento direto', 'an-hipo-4': 'complemento direto',
    'an-nom-1': 'frase', 'an-nom-2': 'frase', 'an-nom-3': 'frase', 'an-nom-4': 'frase',
    'an-el-1': 'sujeito', 'an-el-2': 'sujeito', 'an-el-3': 'sujeito', 'an-el-4': 'sujeito', 'an-el-5': 'sujeito',
  };
  const an = (id, texto, expressao, antecedente, tipo, catafora) => ({ id, texto, expressao, antecedente, tipo, catafora: !!catafora, papelAntecedente: PAPEIS[id] || null, fonte: 'Texto escrito para o manual interativo' });
  const anaforas = [
    an('an-pron-1', 'O Rui encontrou uma velha amiga na estação. Ele não a via há dez anos.', 'Ele', 'O Rui', 'pronominal'),
    an('an-pron-2', 'O João comprou uma bicicleta. Ela é azul.', 'Ela', 'uma bicicleta', 'pronominal'),
    an('an-pron-3', 'Os alunos entraram na sala. Eles sentaram-se em silêncio.', 'Eles', 'Os alunos', 'pronominal'),
    an('an-pron-4', 'Vi a Teresa e o Pedro no café. Eles falavam de férias.', 'Eles', 'a Teresa e o Pedro', 'pronominal'),
    an('an-rep-1', 'Na praça havia um mercado. O mercado abria ao domingo.', 'O mercado', 'um mercado', 'repetição'),
    an('an-rep-2', 'O Rui leu um poema. O poema falava do mar.', 'O poema', 'um poema', 'repetição'),
    an('an-rep-3', 'Chegou um comboio atrasado. O comboio trazia muitos turistas.', 'O comboio', 'um comboio', 'repetição'),
    an('an-rep-4', 'A professora entregou um teste. O teste tinha dez perguntas.', 'O teste', 'um teste', 'repetição'),
    an('an-sin-1', 'O médico examinou o doente. O clínico receitou repouso.', 'O clínico', 'O médico', 'sinonímia'),
    an('an-sin-2', 'A Ana comprou um carro novo. O automóvel é muito silencioso.', 'O automóvel', 'um carro', 'sinonímia'),
    an('an-sin-3', 'Compraram uma casa antiga. A habitação precisa de obras.', 'A habitação', 'uma casa antiga', 'sinonímia'),
    an('an-sin-4', 'O ladrão fugiu pela janela. O gatuno foi apanhado na rua.', 'O gatuno', 'O ladrão', 'sinonímia'),
    an('an-hiper-1', 'O Tomás adotou um cão e um gato. Os animais dormem no quintal.', 'Os animais', 'um cão e um gato', 'hiperonímia'),
    an('an-hiper-2', 'A avó plantou rosas no jardim. As flores perfumam a casa.', 'As flores', 'rosas', 'hiperonímia'),
    an('an-hiper-3', 'Comprei uma laranja e uma maçã. A fruta estava madura.', 'A fruta', 'uma laranja e uma maçã', 'hiperonímia'),
    an('an-hiper-4', 'O Pedro tocou violino no concerto. O instrumento soou muito bem.', 'O instrumento', 'violino', 'hiperonímia'),
    an('an-hipo-1', 'A Rita comprou um animal de estimação. O cão chama-se Bolt.', 'O cão', 'um animal de estimação', 'hiponímia'),
    an('an-hipo-2', 'Encontrei uma flor no caminho. A rosa tinha um perfume intenso.', 'A rosa', 'uma flor', 'hiponímia'),
    an('an-hipo-3', 'O avô tinha uma ave na gaiola. O canário cantava de manhã.', 'O canário', 'uma ave', 'hiponímia'),
    an('an-hipo-4', 'A Maria conduz um veículo antigo. O jipe pertenceu ao pai.', 'O jipe', 'um veículo antigo', 'hiponímia'),
    an('an-nom-1', 'O Pedro esqueceu-se dos documentos. Este descuido irritou a chefe.', 'Este descuido', 'O Pedro esqueceu-se dos documentos', 'expressão nominal'),
    an('an-nom-2', 'O governo aumentou os impostos. A medida provocou protestos.', 'A medida', 'O governo aumentou os impostos', 'expressão nominal'),
    an('an-nom-3', 'Perdeu-se um turista na serra durante a noite. O incidente mobilizou os bombeiros.', 'O incidente', 'Perdeu-se um turista na serra durante a noite', 'expressão nominal'),
    an('an-nom-4', 'O ator entrou em cena e esqueceu o texto. A situação deixou o público inquieto.', 'A situação', 'O ator entrou em cena e esqueceu o texto', 'expressão nominal'),
    an('an-el-1', 'A Inês chegou cedo. Preparou o jantar.', 'Preparou', 'A Inês', 'elipse'),
    an('an-el-2', 'O Miguel abriu a janela. Olhou para a rua.', 'Olhou', 'O Miguel', 'elipse'),
    an('an-el-3', 'A Sofia estuda Biologia. Quer ser médica.', 'Quer', 'A Sofia', 'elipse'),
    an('an-el-4', 'Os vizinhos mudaram-se em maio. Deixaram a casa vazia.', 'Deixaram', 'Os vizinhos', 'elipse'),
    an('an-el-5', 'O treinador falou aos jogadores. Pediu calma.', 'Pediu', 'O treinador', 'elipse'),
    an('an-cat-1', 'Quando ele chegou a casa, o Rui estava cansado.', 'ele', 'o Rui', 'pronominal', true),
    an('an-cat-2', 'Embora ela não dissesse nada, a Beatriz estava a chorar.', 'ela', 'a Beatriz', 'pronominal', true),
    an('an-cat-3', 'Antes de ele sair, o Paulo trancou a porta.', 'ele', 'o Paulo', 'pronominal', true),
  ];

  const achar = (id) => fonologia.find((e) => e.id === id) || null;
  function processosDe(id) {
    const e = achar(id);
    return e ? e.cadeia.map((p) => p.processo) : [];
  }
  function temProcesso(id, nome) {
    return processosDe(id).includes(nome);
  }

  return { PROCESSOS, fonologia, pares, semantica, origem, anaforas, processosDe, temProcesso };
})());
