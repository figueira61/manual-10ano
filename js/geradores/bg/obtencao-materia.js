globalThis.Manual = globalThis.Manual || {};

// Geradores de Biologia e Geologia — Biologia, tema «Obtenção de matéria» (conteudos/bg/obtencao-materia.js).
// Subtemas: heterotrofia, membrana-transportes (ids membrana-<tipo>) e fotossintese (ids <subtema>-<tipo>).
//
// Dois tipos de gerador (spec §7):
// - de corpus (digestão, sistema digestivo, adaptações, tipo de transporte, estado da célula nos meios, variáveis de uma
//   experiência de osmose, via de secreção, fase e local de um passo da fotossíntese, origem do O₂, fator limitante, cor
//   mais ou menos absorvida, fotossíntese ou quimiossíntese), com a fonte de verdade de cada situação (campo certo) e os
//   atributos de que a verificação independente (regra 5) deduz a resposta por outro caminho;
// - numéricos: ponto isotónico por interpolação (Manual.biologia.variacaoMassa e pontoIsotonico) e balanço da fotossíntese
//   (Manual.biologia.balancoFotossintese).
//
// Regra 18 (não se adivinha pela forma): as opções de escolha são sempre uma grelha 2 × 2 de duas situações binárias (cada
// uma com o valor certo e a sua confusão típica); as confusões formam famílias (pares de valores) e sorteia-se a família, depois
// o sentido (qual dos dois é o certo) e só depois a situação. As opções repetem uma frase comum, para que os comprimentos
// fiquem na banda 0,8–1,25.
//
// Osmose (revisões anteriores): o estado da célula vem sempre de Manual.biologia.estadoCelula; os números e o ponto isotónico
// só aparecem para tecido vegetal (batata ou cenoura), declarados como modelo; nas células animais fica tudo qualitativo.
// Fator limitante: sempre Manual.biologia.fatorLimitante (modelo de Blackman); a temperatura ótima nunca é «o fator limitante».
// O O₂ vem da água: «o O₂ vem do CO₂» só aparece como erro típico. Hidra: cavidade gastrovascular (por vezes chamada tubo
// digestivo incompleto), com uma só abertura; só a minhoca e o humano têm tubo digestivo completo.
// Cores: as bandas de dadosBiologia chamam-se azul-violeta, verde e vermelho; cada enunciado diz a gama de cada uma (a «verde»
// inclui o amarelo e a «vermelho» inclui o laranja), tal como a página.
// Manual.dadosBiologia e Manual.biologia só são lidos dentro das funções (carregam depois deste ficheiro no index.html).
(function () {
  const G = Manual.geradores;
  const A = G.ajudas;
  const Bio = () => Manual.biologia;
  const DB = () => Manual.dadosBiologia;
  const inteiro = (rng, a, b) => Manual.aleatorio.inteiro(rng, a, b);
  const escolher = (rng, l) => l[inteiro(rng, 0, l.length - 1)];
  const tentar = (construir) => A.tentar(construir, 'obtencao-materia');
  const maiuscula = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  // '%' e outros caracteres especiais de LaTeX não podem aparecer crus dentro de \text{…}
  const txt = (s) => '\\text{' + String(s).replace(/%/g, '\\%') + '}';
  const dec = (x) => String(x).replace('.', ',');
  const ORD = ['primeiro', 'segundo'];
  const arred3 = (v) => Math.round(v * 1000) / 1000;
  const num3 = (v) => dec(arred3(v));
  const pct = (v) => (v > 0 ? '+' : v < 0 ? '−' : '') + dec(Math.abs(v)) + ' %';

  function registar(def) {
    return G.registar(Object.assign({ disciplina: 'bg', tema: 'obtencao-materia', id: def.subtema + '-' + def.tipo }, def));
  }
  const soLeitura = (def, nome, get) => Object.defineProperty(def, nome, { get, enumerable: true });

  // ---------------------------------------------------------------- sorteio equilibrado e grelha 2 × 2
  const familia = (e) => [e.certo, e.errado].sort().join('|');
  // Família de confusões ao acaso, depois o sentido (qual dos dois valores é o certo), depois a situação.
  function porFamilia(rng, corpus) {
    const f = escolher(rng, [...new Set(corpus.map(familia))]);
    const dentro = corpus.filter((e) => familia(e) === f);
    const c = escolher(rng, [...new Set(dentro.map((e) => e.certo))]);
    return escolher(rng, dentro.filter((e) => e.certo === c));
  }

  // Uma situação tem: id, texto, certo (fonte de verdade) e errado (a confusão típica).
  // cfg: texto(v1, v2) da opção; parte(k, s) explica o erro na situação k; codigo(s); codigoDuplo(s1, s2); verificar(s).
  function grelha(rng, ex, s1, s2, cfg) {
    const certo = [s1.certo, s2.certo];
    const conf = [s1.errado, s2.errado];
    const erros = [];
    for (const m1 of [certo[0], conf[0]]) for (const m2 of [certo[1], conf[1]]) {
      const e1 = m1 !== certo[0], e2 = m2 !== certo[1];
      if (!e1 && !e2) continue;
      const texto = cfg.texto(m1, m2);
      const partes = [e1 ? cfg.parte(0, s1) : '', e2 ? cfg.parte(1, s2) : ''].filter(Boolean);
      erros.push({
        codigo: e1 && e2 ? cfg.codigoDuplo(s1, s2) : cfg.codigo(e1 ? s1 : s2),
        texto,
        explicacao: 'Escolheste «' + texto.replace(/\.$/, '') + '». ' + partes.join(' '),
      });
    }
    return A.fecharTexto(rng, ex, cfg.texto(certo[0], certo[1]), erros, cfg.texto(cfg.verificar(s1), cfg.verificar(s2)));
  }

  // V/F de uma situação: metade das vezes a afirmação diz o valor certo, metade a confusão típica.
  function vfUma(rng, ex, s, cfg) {
    const verdadeira = rng() < 0.5;
    const afirma = verdadeira ? s.certo : s.errado;
    const erro = verdadeira ? cfg.erroVerdadeira(s) : cfg.erroFalsa(s, afirma);
    return Object.assign(ex, {
      enunciado: ex.enunciado + cfg.frase(s, afirma),
      correta: verdadeira,
      errosTipicos: [erro],
      dados: Object.assign({ id: s.id, afirma }, ex.dados),
      verificacao: Object.assign({}, ex.verificacao, { valor: JSON.stringify(cfg.verificar(s)) === JSON.stringify(afirma) }),
    });
  }
  const respondeuFalso = (texto) => 'Respondeste falso, mas é verdade. ' + texto;

  // Gerador de duas situações (escolha: grelha 2 × 2) e de uma (V/F) com corpus escrito. o:
  //   situacoes(ctx) → corpus; criterio(ctx) → 1.º passo da resolução; explica(ctx, s) → porquê do valor certo;
  //   enunciado2(ctx, s1, s2); enunciado1(ctx, s); clausula(ctx, valor) → frase do valor («a fase é química»), da qual saem
  //   as opções («No primeiro caso, …; no segundo, ….») e a afirmação de V/F; codigos: tabela 'certo>errado' → código (e
  //   `codigo` da situação, se tiver um próprio); duplo(ctx) → código do erro nas duas situações; verificar(ctx, s) → valor pelo
  //   método independente; calc(ctx, s) e passoVer(ctx) → verificação; figura(ctx, s[]) → figuraEnunciado; esquema(ctx, s).
  function registarGrelha(o) {
    const achar = (ctx, id) => o.situacoes(ctx).find((e) => e.id === id);
    const molde = (ctx, a, b) => 'No primeiro caso, ' + o.clausula(ctx, a) + '; no segundo, ' + o.clausula(ctx, b) + '.';
    const codigo = (ctx, s) => s.codigo || o.codigos[s.certo + '>' + s.errado];
    const duplo = (ctx) => (typeof o.duplo === 'function' ? o.duplo(ctx) : o.duplo);
    const parte = (ctx, k, s) => 'No ' + ORD[k] + ' caso, ' + o.clausula(ctx, s.certo) + '. ' + o.explica(ctx, s);
    const def = registar({
      subtema: o.subtema, tipo: o.tipo, nome: o.nome, formatos: ['escolha', 'vf'], contextos: o.contextos, molde,
      gerar(semente, { formato, contexto, rng }) {
        const ctx = contexto;
        const corpus = o.situacoes(ctx);
        return tentar(() => {
          if (formato === 'vf') {
            const s = porFamilia(rng, corpus);
            const ex = {
              enunciado: o.enunciado1(ctx, s),
              resolucao: [o.criterio(ctx), { passo: 'Aplicar a este caso', porque: o.explica(ctx, s) }],
              dados: { contexto: ctx },
              verificacao: { passo: o.passoVer(ctx), calculo: o.calc(ctx, s) },
            };
            const fg = o.figura && o.figura(ctx, [s]);
            if (fg) ex.figuraEnunciado = fg;
            return vfUma(rng, ex, s, {
              frase: (x, v) => maiuscula(o.clausula(ctx, v)) + '.',
              erroFalsa: (x) => ({ codigo: codigo(ctx, x), explicacao: o.explica(ctx, x) }),
              erroVerdadeira: (x) => ({ codigo: codigo(ctx, x), explicacao: respondeuFalso(o.explica(ctx, x)) }),
              verificar: (x) => o.verificar(ctx, x),
            });
          }
          const s1 = porFamilia(rng, corpus);
          let s2 = porFamilia(rng, corpus);
          for (let i = 0; i < 80 && s2.id === s1.id; i++) s2 = porFamilia(rng, corpus);
          if (s2.id === s1.id) return null;
          const ex = {
            enunciado: o.enunciado2(ctx, s1, s2),
            resolucao: [o.criterio(ctx), { passo: 'O ' + ORD[0] + ' caso', porque: o.explica(ctx, s1) }, { passo: 'O ' + ORD[1] + ' caso', porque: o.explica(ctx, s2) }],
            dados: { contexto: ctx, ids: [s1.id, s2.id] },
            verificacao: { passo: o.passoVer(ctx) + ', em cada caso', calculo: o.calc(ctx, s1) + ';\\ ' + o.calc(ctx, s2) },
          };
          const fg = o.figura && o.figura(ctx, [s1, s2]);
          if (fg) ex.figuraEnunciado = fg;
          return grelha(rng, ex, s1, s2, {
            texto: (a, b) => molde(ctx, a, b),
            parte: (k, s) => parte(ctx, k, s),
            codigo: (s) => codigo(ctx, s),
            codigoDuplo: (a, b) => (codigo(ctx, a) === codigo(ctx, b) ? codigo(ctx, a) : duplo(ctx)),
            verificar: (s) => o.verificar(ctx, s),
          });
        });
      },
      verificarIndependente(p) {
        const ctx = p.dados.contexto;
        const es = (p.dados.ids || [p.dados.id]).map((id) => achar(ctx, id));
        if (es.some((e) => !e)) return false;
        const v = es.map((e) => o.verificar(ctx, e));
        if (v.some((x) => x === null || x === undefined)) return false;
        if (p.formato === 'vf') return p.correta === (v[0] === p.dados.afirma);
        return p.opcoes[p.correta] === molde(ctx, v[0], v[1]);
      },
      limites(p) {
        const ctx = p.dados.contexto;
        const ids = p.dados.ids || [p.dados.id];
        return ids.every((id) => !!achar(ctx, id)) && new Set(ids).size === ids.length;
      },
    });
    soLeitura(def, 'corpus', () => (o.contextos ? Object.fromEntries(o.contextos.map((c) => [c, o.situacoes(c)])) : o.situacoes(null)));
    soLeitura(def, 'codigos', () => {
      const r = new Set();
      for (const c of (o.contextos || [null])) {
        const cs = o.situacoes(c).map((s) => codigo(c, s));
        cs.forEach((x) => r.add(x));
        if (new Set(cs).size > 1) r.add(duplo(c));
      }
      return [...r];
    });
    return def;
  }

  const PAGINA = 'conteudos/bg/obtencao-materia.js';
  const FONTE_DIG = 'Página «Ingestão, digestão e absorção» (' + PAGINA + '), de Campbell Biology (Urry et al.), cap. 41';
  const FONTE_MEM = 'Página «Membrana e transportes» (' + PAGINA + '), de Campbell Biology (Urry et al.), cap. 7';
  const FONTE_FOT = 'Página «Fotossíntese e quimiossíntese» (' + PAGINA + '), de Campbell Biology (Urry et al.), cap. 10';
  const sit = (fonte) => (id, texto, certo, errado, atributos) => Object.assign({ id, texto, certo, errado, fonte }, atributos);

  // Códigos de erro emitidos por este ficheiro e que saem de tabelas, escritos por extenso (o painel e os testes leem-nos de
  // forma estática, porque os códigos acima saem de tabelas): ver o texto de cada um em EXCECOES (js/painel.js).
  const CODIGOS_ESCRITOS = [
    { codigo: 'absorcao_como_digestao_mecanica' }, { codigo: 'absorcao_como_digestao_quimica' }, { codigo: 'animal_em_meio_hipotonico_enrugada' }, { codigo: 'hipotonico_como_hipertonico_na_celula_vegetal' },
    { codigo: 'animal_em_meio_hipotonico_turgida' }, { codigo: 'animal_em_meio_isotonico_flacida' }, { codigo: 'azul_violeta_como_banda_mais_absorvida' },
    { codigo: 'azul_violeta_como_banda_mais_eficaz' }, { codigo: 'azul_violeta_como_banda_menos_eficaz' }, { codigo: 'carnivoro_com_tubo_longo' },
    { codigo: 'cavidade_gastrovascular_como_sem_sistema' }, { codigo: 'co2_como_limitante_com_pouca_luz' }, { codigo: 'co2_como_limitante_com_temperatura_longe_da_otima' },
    { codigo: 'comum_como_propria_da_fotossintese' }, { codigo: 'comum_como_propria_da_quimiossintese' }, { codigo: 'controlada_como_dependente' },
    { codigo: 'controlada_como_independente' }, { codigo: 'dependente_como_controlada' }, { codigo: 'dependente_como_independente' },
    { codigo: 'difusao_simples_como_difusao_facilitada' }, { codigo: 'difusao_simples_como_osmose' }, { codigo: 'digestao_extracelular_como_extracorporal' },
    { codigo: 'digestao_extracelular_como_intracelular' }, { codigo: 'digestao_extracorporal_como_extracelular' }, { codigo: 'digestao_extracorporal_como_intracelular' },
    { codigo: 'digestao_mecanica_como_absorcao' }, { codigo: 'digestao_mecanica_como_digestao_quimica' }, { codigo: 'digestao_quimica_como_absorcao' },
    { codigo: 'digestao_quimica_como_digestao_mecanica' }, { codigo: 'endocitose_como_exocitose' }, { codigo: 'errou_as_duas_adaptacoes_ao_regime' },
    { codigo: 'errou_as_duas_amostras_de_cloroplastos' }, { codigo: 'errou_as_duas_caracteristicas' }, { codigo: 'errou_as_duas_experiencias' },
    { codigo: 'errou_as_duas_fases' }, { codigo: 'errou_as_duas_funcoes_do_tubo_digestivo' }, { codigo: 'errou_as_duas_luzes' },
    { codigo: 'errou_os_dois_estados_da_celula' }, { codigo: 'errou_os_dois_fatores_limitantes' }, { codigo: 'errou_os_dois_locais' },
    { codigo: 'errou_os_dois_passos_da_secrecao' }, { codigo: 'errou_os_dois_processos' }, { codigo: 'errou_os_dois_sistemas_digestivos' },
    { codigo: 'errou_os_dois_tipos_de_digestao' }, { codigo: 'errou_os_dois_tipos_de_variavel' }, { codigo: 'errou_os_dois_transportes' },
    { codigo: 'estroma_como_tilacoides' }, { codigo: 'fase_fotoquimica_como_fase_quimica' }, { codigo: 'fase_quimica_como_fase_fotoquimica' },
    { codigo: 'fotossintese_como_quimiossintese' }, { codigo: 'herbivoro_com_tubo_curto' }, { codigo: 'independente_como_controlada' },
    { codigo: 'independente_como_dependente' }, { codigo: 'lisossoma_como_vesicula_de_secrecao' }, { codigo: 'marcador_da_agua_na_glicose' },
    { codigo: 'osmose_como_difusao_simples' }, { codigo: 'propria_da_fotossintese_como_comum' }, { codigo: 'propria_da_quimiossintese_como_comum' },
    { codigo: 'quimiossintese_como_fotossintese' }, { codigo: 'sem_sistema_como_cavidade_gastrovascular' }, { codigo: 'sem_sistema_como_tubo_completo' },
    { codigo: 'temperatura_como_limitante_com_pouca_luz' }, { codigo: 'tilacoides_como_estroma' },
    { codigo: 'trocou_os_comprimentos_de_onda_da_mesma_banda' }, { codigo: 'tubo_completo_como_cavidade_gastrovascular' }, { codigo: 'tubo_completo_como_sem_sistema' },
    { codigo: 'vegetal_em_meio_hipertonico_enrugada' }, { codigo: 'vegetal_em_meio_hipotonico_com_lise' }, { codigo: 'vegetal_em_meio_isotonico_normal' },
    { codigo: 'vermelho_como_banda_mais_absorvida' }, { codigo: 'vermelho_como_banda_mais_eficaz' }, { codigo: 'vermelho_como_banda_menos_eficaz' },
  ];

  // ================================================================ heterotrofia
  // ---------------------------------------------------------------- digestão: intracelular, extracelular ou extracorporal
  // Definições da página: intracelular = dentro das células, em vacúolos digestivos; extracelular = fora das células, numa
  // cavidade ou num tubo digestivo; extracorporal = fora do corpo, com enzimas libertadas para o meio onde está o alimento
  // (bactérias e fungos, que não ingerem). onde: 'celula' | 'cavidade' | 'fora' (o atributo de que se deduz o tipo).
  const dg = sit(FONTE_DIG);
  const DIGESTAO = [
    dg('amiba', 'uma amiba que envolve uma alga unicelular com pseudópodes, ficando a alga num compartimento da célula onde as enzimas a degradam', 'intracelular', 'extracelular', { onde: 'celula' }),
    dg('paramecia', 'uma paramécia que leva partículas de alimento até ao citóstoma e as degrada num vacúolo digestivo', 'intracelular', 'extracelular', { onde: 'celula' }),
    dg('macrofago', 'um glóbulo branco (macrófago) que ingere uma bactéria e a degrada num vacúolo da sua célula', 'intracelular', 'extracorporal', { onde: 'celula' }),
    dg('esponja', 'uma esponja, em que as células do interior capturam partículas do alimento e as digerem em vacúolos', 'intracelular', 'extracorporal', { onde: 'celula' }),
    dg('minhoca', 'uma minhoca, cujo alimento é degradado no intestino por enzimas libertadas dentro do tubo digestivo', 'extracelular', 'intracelular', { onde: 'cavidade' }),
    dg('pessoa', 'uma pessoa, que degrada o alimento no estômago, com enzimas do suco gástrico, e depois no intestino delgado', 'extracelular', 'intracelular', { onde: 'cavidade' }),
    dg('cao', 'um cão que digere a carne no estômago, onde as enzimas atuam fora das células, e depois absorve os nutrientes', 'extracelular', 'extracorporal', { onde: 'cavidade' }),
    dg('gafanhoto', 'um gafanhoto, que degrada as folhas no tubo digestivo com enzimas das glândulas salivares', 'extracelular', 'extracorporal', { onde: 'cavidade' }),
    dg('bolor', 'o bolor do pão, que liberta enzimas para o pão e só depois recebe as moléculas pequenas', 'extracorporal', 'intracelular', { onde: 'fora' }),
    dg('bacteria-solo', 'uma bactéria do solo, que lança enzimas para o meio e recebe as moléculas pequenas que resultam', 'extracorporal', 'intracelular', { onde: 'fora' }),
    dg('cogumelo', 'um cogumelo num tronco morto, cujas hifas deitam enzimas para a madeira e absorvem os nutrientes', 'extracorporal', 'extracelular', { onde: 'fora' }),
    dg('levedura', 'um bolor numa laranja podre, cujas hifas lançam enzimas para a polpa e absorvem os nutrientes', 'extracorporal', 'extracelular', { onde: 'fora' }),
  ];
  const TIPO_DIGESTAO = { celula: 'intracelular', cavidade: 'extracelular', fora: 'extracorporal' };
  const EXPLICA_DIGESTAO = {
    intracelular: 'O alimento é degradado dentro da célula, num vacúolo digestivo: é digestão intracelular.',
    extracelular: 'O alimento é degradado fora das células, numa cavidade ou num tubo digestivo, para onde as enzimas são libertadas: é digestão extracelular.',
    extracorporal: 'O ser liberta as enzimas para o meio onde está o alimento, que é degradado fora do corpo, e só depois absorve os nutrientes: é digestão extracorporal.',
  };
  registarGrelha({
    subtema: 'heterotrofia', tipo: 'digestao', nome: 'Tipo de digestão num ser (intracelular, extracelular ou extracorporal)',
    situacoes: () => DIGESTAO,
    criterio: () => ({ passo: 'Lembrar onde se faz a digestão', porque: 'A digestão é **intracelular** dentro das células (em vacúolos digestivos onde se juntam enzimas dos lisossomas), **extracelular** fora das células (numa cavidade ou num tubo digestivo, para onde as enzimas são libertadas) e **extracorporal** fora do corpo (o ser liberta as enzimas para o meio onde está o alimento, como as bactérias e os fungos).' }),
    explica: (ctx, s) => EXPLICA_DIGESTAO[s.certo],
    enunciado2: (ctx, s1, s2) => 'Considera dois seres. O primeiro é ' + s1.texto + '; o segundo é ' + s2.texto + '. Que tipo de digestão faz cada um?',
    enunciado1: (ctx, s) => 'Considera este ser: ' + s.texto + '. ',
    clausula: (ctx, v) => 'a digestão é ' + v,
    codigos: {
      'intracelular>extracelular': 'digestao_intracelular_como_extracelular', 'intracelular>extracorporal': 'digestao_intracelular_como_extracorporal',
      'extracelular>intracelular': 'digestao_extracelular_como_intracelular', 'extracelular>extracorporal': 'digestao_extracelular_como_extracorporal',
      'extracorporal>intracelular': 'digestao_extracorporal_como_intracelular', 'extracorporal>extracelular': 'digestao_extracorporal_como_extracelular',
    },
    duplo: 'errou_os_dois_tipos_de_digestao',
    verificar: (ctx, s) => TIPO_DIGESTAO[s.onde],
    passoVer: () => 'Ver onde o alimento é degradado',
    calc: (ctx, s) => txt({ celula: 'dentro da célula', cavidade: 'numa cavidade ou num tubo', fora: 'fora do corpo' }[s.onde]) + ' \\Rightarrow ' + txt(TIPO_DIGESTAO[s.onde]),
  });

  // ---------------------------------------------------------------- sistema digestivo: cavidade, tubo completo ou nenhum
  // aberturas: 0 (sem sistema digestivo), 1 (cavidade gastrovascular, só a boca) ou 2 (tubo completo, com boca e ânus).
  // Só a minhoca e o humano, dos seres da página, têm tubo digestivo completo.
  const SISTEMA = { cavidade: 'uma cavidade gastrovascular (com uma abertura)', tubo: 'um tubo digestivo completo (com boca e ânus)', nenhum: 'ausência de sistema digestivo (sem cavidade nem tubo)' };
  const ABERTURAS = { 0: 'nenhum', 1: 'cavidade', 2: 'tubo' };
  const HIDRA = 'cavidade gastrovascular (por vezes chamada tubo digestivo incompleto), com uma só abertura';
  const tb = sit(FONTE_DIG);
  const TUBO = [
    tb('hidra-boca', 'uma hidra, em que o alimento entra e os resíduos saem pelo mesmo orifício, a boca, rodeada de tentáculos', 'cavidade', 'tubo', { aberturas: 1, ser: 'hidra' }),
    tb('hidra-presas', 'uma hidra, que digere as presas apanhadas pelos tentáculos num espaço interior que comunica com o exterior só pela boca', 'cavidade', 'tubo', { aberturas: 1, ser: 'hidra' }),
    tb('planaria-faringe', 'uma planária, que projeta a faringe para fora da boca para capturar o alimento e não tem ânus', 'cavidade', 'nenhum', { aberturas: 1, ser: 'planaria' }),
    tb('planaria-ramificada', 'uma planária, cujo intestino ramificado se abre ao exterior só pela boca', 'cavidade', 'nenhum', { aberturas: 1, ser: 'planaria' }),
    tb('minhoca-regioes', 'uma minhoca, cujo alimento passa pela boca, pela faringe, pelo papo, pela moela e pelo intestino, e acaba no ânus', 'tubo', 'cavidade', { aberturas: 2, ser: 'minhoca' }),
    tb('pessoa-regioes', 'uma pessoa, cujo alimento passa pela boca, pelo esófago, pelo estômago e pelo intestino, e os resíduos saem pelo ânus', 'tubo', 'cavidade', { aberturas: 2, ser: 'humano' }),
    tb('minhoca-sentido', 'uma minhoca, em que o alimento anda sempre num só sentido, ao longo de regiões com funções diferentes', 'tubo', 'nenhum', { aberturas: 2, ser: 'minhoca' }),
    tb('pessoa-glandulas', 'uma pessoa, em que o fígado e o pâncreas lançam secreções num tubo com várias regiões', 'tubo', 'nenhum', { aberturas: 2, ser: 'humano' }),
    tb('amiba-pseudopodes', 'uma amiba, que envolve o alimento com pseudópodes e o digere dentro da sua única célula', 'nenhum', 'cavidade', { aberturas: 0, ser: 'amiba' }),
    tb('paramecia-citostoma', 'uma paramécia, que recebe o alimento por uma depressão da célula (o citóstoma)', 'nenhum', 'cavidade', { aberturas: 0, ser: 'paramecia' }),
    tb('bacteria-membrana', 'uma bactéria do solo, que absorve os nutrientes pela membrana', 'nenhum', 'tubo', { aberturas: 0, ser: 'bacteria' }),
    tb('bolor-hifas', 'um bolor, cujas hifas absorvem os nutrientes do pão em que crescem', 'nenhum', 'tubo', { aberturas: 0, ser: 'fungo' }),
  ];
  const EXPLICA_TUBO = {
    cavidade: 'Tem uma cavidade gastrovascular (por vezes chamada tubo digestivo incompleto), com uma só abertura: o alimento entra e os resíduos saem pelo mesmo orifício, e não tem ânus. A hidra e a planária são exemplos.',
    tubo: 'Tem um tubo digestivo completo, com boca e ânus: o alimento segue num só sentido e cada região tem a sua função. Dos seres da página, só a minhoca e o humano têm tubo digestivo completo.',
    nenhum: 'Não tem sistema digestivo: é um ser unicelular (a amiba e a paramécia digerem dentro da célula) ou digere fora do corpo (a bactéria e o fungo absorvem os nutrientes), sem cavidade nem tubo.',
  };
  registarGrelha({
    subtema: 'heterotrofia', tipo: 'tubo', nome: 'Tipo de sistema digestivo (cavidade gastrovascular, tubo completo ou nenhum)',
    situacoes: () => TUBO,
    criterio: () => ({ passo: 'Contar as aberturas do sistema digestivo', porque: 'Uma **cavidade gastrovascular** (por vezes chamada tubo digestivo incompleto) tem uma só abertura, a boca, e não tem ânus. Um **tubo digestivo completo** tem boca e ânus e regiões especializadas. Os seres unicelulares, as bactérias e os fungos não têm sistema digestivo.' }),
    explica: (ctx, s) => EXPLICA_TUBO[s.certo],
    enunciado2: (ctx, s1, s2) => 'Considera dois seres. O primeiro é ' + s1.texto + '; o segundo é ' + s2.texto + '. Que sistema digestivo tem cada um?',
    enunciado1: (ctx, s) => 'Considera este ser: ' + s.texto + '. ',
    clausula: (ctx, v) => (v === 'nenhum' ? 'o ser não tem sistema digestivo (sem cavidade nem tubo)' : 'o ser tem ' + SISTEMA[v]),
    codigos: {
      'cavidade>tubo': 'cavidade_gastrovascular_como_tubo_completo', 'cavidade>nenhum': 'cavidade_gastrovascular_como_sem_sistema',
      'tubo>cavidade': 'tubo_completo_como_cavidade_gastrovascular', 'tubo>nenhum': 'tubo_completo_como_sem_sistema',
      'nenhum>cavidade': 'sem_sistema_como_cavidade_gastrovascular', 'nenhum>tubo': 'sem_sistema_como_tubo_completo',
    },
    duplo: 'errou_os_dois_sistemas_digestivos',
    verificar: (ctx, s) => ABERTURAS[s.aberturas],
    passoVer: () => 'Contar as aberturas',
    calc: (ctx, s) => txt(s.aberturas + (s.aberturas === 1 ? ' abertura' : ' aberturas')) + ' \\Rightarrow ' + txt({ cavidade: 'cavidade gastrovascular', tubo: 'tubo completo', nenhum: 'nenhum sistema' }[ABERTURAS[s.aberturas]]),
  });

  // ---------------------------------------------------------------- adaptações ao regime alimentar e à absorção
  // regime: herbívoros têm o tubo (intestino) mais longo, porque a celulose é difícil de digerir; carnívoros, mais curto.
  // estrutura: função de cada estrutura do tubo digestivo (absorção: aumenta a superfície; enzimas: digestão química;
  // triturar: digestão mecânica).
  const ad = sit(FONTE_DIG);
  const REGIME = [
    ad('coelho', 'um coelho-bravo', 'longo', 'curto', { regime: 'herbivoro' }),
    ad('cavalo', 'um cavalo', 'longo', 'curto', { regime: 'herbivoro' }),
    ad('ovelha', 'uma ovelha', 'longo', 'curto', { regime: 'herbivoro' }),
    ad('vaca', 'uma vaca', 'longo', 'curto', { regime: 'herbivoro' }),
    ad('veado', 'um veado', 'longo', 'curto', { regime: 'herbivoro' }),
    ad('cabra', 'uma cabra-montesa', 'longo', 'curto', { regime: 'herbivoro' }),
    ad('lobo', 'um lobo-ibérico', 'curto', 'longo', { regime: 'carnivoro' }),
    ad('lince', 'um lince-ibérico', 'curto', 'longo', { regime: 'carnivoro' }),
    ad('gato', 'um gato-bravo', 'curto', 'longo', { regime: 'carnivoro' }),
    ad('leao', 'um leão', 'curto', 'longo', { regime: 'carnivoro' }),
    ad('tigre', 'um tigre', 'curto', 'longo', { regime: 'carnivoro' }),
    ad('doninha', 'uma doninha', 'curto', 'longo', { regime: 'carnivoro' }),
  ];
  const ESTRUTURA = [
    ad('pregas', 'as pregas da parede do intestino delgado', 'absorcao', 'enzimas', { funcao: 'absorcao' }),
    ad('vilosidades', 'as vilosidades, com capilares sanguíneos e um vaso linfático', 'absorcao', 'triturar', { funcao: 'absorcao', codigo: 'vilosidades_como_digestao_mecanica' }),
    ad('microvilosidades', 'as microvilosidades das células que revestem o órgão onde os nutrientes passam para o sangue', 'absorcao', 'triturar', { funcao: 'absorcao' }),
    ad('intestino-dobrado', 'um tubo muito comprido e dobrado em pregas, com muito espaço de contacto com o alimento', 'absorcao', 'enzimas', { funcao: 'absorcao' }),
    ad('pancreas', 'o pâncreas, que liberta o suco pancreático para o intestino delgado', 'enzimas', 'absorcao', { funcao: 'enzimas' }),
    ad('salivares', 'as glândulas salivares, que produzem amilase na boca', 'enzimas', 'absorcao', { funcao: 'enzimas' }),
    ad('estomago', 'as células da parede do estômago que produzem pepsina', 'enzimas', 'triturar', { funcao: 'enzimas' }),
    ad('glandulas-intestino', 'as glândulas do órgão que se segue ao estômago e lançam sucos digestivos no tubo', 'enzimas', 'triturar', { funcao: 'enzimas' }),
    ad('molares', 'os molares largos de um herbívoro', 'triturar', 'absorcao', { funcao: 'triturar' }),
    ad('moela', 'a moela da minhoca', 'triturar', 'absorcao', { funcao: 'triturar' }),
    ad('incisivos', 'os incisivos cortantes de um herbívoro', 'triturar', 'enzimas', { funcao: 'triturar' }),
    ad('carniceiros', 'os dentes carniceiros afiados de um carnívoro', 'triturar', 'enzimas', { funcao: 'triturar' }),
  ];
  const FRASE_ESTRUTURA = { absorcao: 'serve para aumentar a superfície de absorção', enzimas: 'serve para fazer a digestão química, com enzimas', triturar: 'serve para cortar ou triturar o alimento' };
  const EXPLICA_ESTRUTURA = {
    absorcao: 'Pregas, vilosidades e microvilosidades multiplicam a superfície de contacto com o alimento, por isso a absorção é mais rápida e completa.',
    enzimas: 'Estas glândulas libertam enzimas digestivas para o tubo, onde fazem a digestão química do alimento.',
    triturar: 'Os dentes e a moela cortam e trituram o alimento: é digestão mecânica, que prepara a digestão química.',
  };
  registarGrelha({
    subtema: 'heterotrofia', tipo: 'adaptacao', nome: 'Adaptação do tubo digestivo ao regime alimentar e à absorção', contextos: ['regime', 'estrutura'],
    situacoes: (ctx) => (ctx === 'regime' ? REGIME : ESTRUTURA),
    criterio: (ctx) => (ctx === 'regime'
      ? { passo: 'Lembrar a adaptação ao regime', porque: 'Os **herbívoros** têm o intestino mais longo, porque a celulose das plantas é difícil de digerir e precisa de mais tempo (e, muitas vezes, da ajuda de microrganismos). Os **carnívoros** têm o tubo digestivo mais curto, porque a carne digere-se depressa e é rica em energia.' }
      : { passo: 'Lembrar a função de cada estrutura', porque: 'As **pregas**, as **vilosidades** e as **microvilosidades** aumentam a superfície de absorção do intestino delgado. As **glândulas** libertam enzimas para a digestão química. Os **dentes** e a **moela** cortam e trituram o alimento (digestão mecânica).' }),
    explica: (ctx, s) => (ctx === 'regime'
      ? (s.regime === 'herbivoro' ? 'É um herbívoro: a celulose das plantas é difícil de digerir e precisa de mais tempo, por isso o tubo digestivo é mais longo.' : 'É um carnívoro: a carne digere-se depressa e é rica em energia, por isso o tubo digestivo é mais curto.')
      : EXPLICA_ESTRUTURA[s.certo]),
    enunciado2: (ctx, s1, s2) => (ctx === 'regime'
      ? 'Compara o tubo digestivo de dois mamíferos com o de um mamífero do mesmo tamanho que tenha o outro regime alimentar. O primeiro é ' + s1.texto + '; o segundo é ' + s2.texto + '. Como é o tubo digestivo de cada um?'
      : 'Considera duas estruturas do tubo digestivo. A primeira é ' + s1.texto + '; a segunda é ' + s2.texto + '. Para que serve cada uma?'),
    enunciado1: (ctx, s) => (ctx === 'regime'
      ? 'Compara o tubo digestivo de ' + s.texto + ' com o de um mamífero do mesmo tamanho que tenha o outro regime alimentar. '
      : 'Considera esta estrutura do tubo digestivo: ' + s.texto + '. '),
    clausula: (ctx, v) => (ctx === 'regime' ? 'o tubo digestivo é mais ' + v : 'a estrutura ' + FRASE_ESTRUTURA[v]),
    codigos: {
      'longo>curto': 'herbivoro_com_tubo_curto', 'curto>longo': 'carnivoro_com_tubo_longo',
      'absorcao>enzimas': 'absorcao_como_digestao_quimica', 'absorcao>triturar': 'absorcao_como_digestao_mecanica',
      'enzimas>absorcao': 'digestao_quimica_como_absorcao', 'enzimas>triturar': 'digestao_quimica_como_digestao_mecanica',
      'triturar>absorcao': 'digestao_mecanica_como_absorcao', 'triturar>enzimas': 'digestao_mecanica_como_digestao_quimica',
    },
    duplo: (ctx) => (ctx === 'regime' ? 'errou_as_duas_adaptacoes_ao_regime' : 'errou_as_duas_funcoes_do_tubo_digestivo'),
    verificar: (ctx, s) => (ctx === 'regime' ? (s.regime === 'herbivoro' ? 'longo' : 'curto') : s.funcao),
    passoVer: (ctx) => (ctx === 'regime' ? 'Ver o regime alimentar' : 'Ver a função da estrutura'),
    calc: (ctx, s) => (ctx === 'regime' ? txt(s.regime === 'herbivoro' ? 'herbívoro' : 'carnívoro') + ' \\Rightarrow ' + txt(s.regime === 'herbivoro' ? 'tubo mais longo' : 'tubo mais curto')
      : txt(s.id.replace(/-/g, ' ')) + ' \\Rightarrow ' + txt({ absorcao: 'aumenta a superfície de absorção', enzimas: 'digestão química', triturar: 'digestão mecânica' }[s.funcao])),
  });

  // ================================================================ membrana e transportes
  // ---------------------------------------------------------------- tipo de transporte pela descrição
  // via: por onde passa (bicamada, proteina, agua, vesicula-entra, vesicula-sai); energia: gasta ATP (contra o gradiente).
  // Definições da página: difusão simples (atravessa a bicamada, a favor do gradiente), difusão facilitada (proteína de canal ou
  // transportadora, a favor do gradiente, sem gasto de energia), osmose (difusão da água), transporte ativo (proteína
  // transportadora, ATP, contra o gradiente; a bomba de Na⁺/K⁺), endocitose e exocitose (vesículas, com gasto de energia).
  const tp = sit(FONTE_MEM);
  const TRANSPORTES = [
    tp('o2-entra', 'a entrada de O₂ numa célula, através dos fosfolípidos da bicamada, a favor do gradiente', 'simples', 'facilitada', { via: 'bicamada', energia: false }),
    tp('co2-sai', 'a saída de CO₂ de uma célula, que atravessa os fosfolípidos a favor do gradiente, sem gasto de energia', 'simples', 'facilitada', { via: 'bicamada', energia: false }),
    tp('glicose-proteina', 'a entrada de glicose numa célula através de uma proteína transportadora da membrana, a favor do gradiente e sem gasto de energia', 'facilitada', 'simples', { via: 'proteina', energia: false }),
    tp('k-canal', 'a passagem de K⁺ por um canal, a favor do gradiente e sem gasto de energia', 'facilitada', 'simples', { via: 'proteina', energia: false }),
    tp('glicose-eritrocito', 'a entrada de glicose num glóbulo vermelho, por uma proteína da membrana, de uma zona mais concentrada para outra menos concentrada, sem ATP', 'facilitada', 'ativo', { via: 'proteina', energia: false }),
    tp('na-canal', 'a entrada de Na⁺ num neurónio estimulado, pelos canais de Na⁺, a favor do gradiente', 'facilitada', 'ativo', { via: 'proteina', energia: false }),
    tp('bomba-na-k', 'a expulsão de Na⁺ e a entrada de K⁺ por uma bomba da membrana de um neurónio em repouso, com gasto de ATP', 'ativo', 'facilitada', { via: 'proteina', energia: true, codigo: 'bomba_de_na_k_como_transporte_passivo' }),
    tp('glicose-intestino', 'a absorção de glicose por uma célula do intestino delgado, contra o gradiente de concentração, gastando energia (indiretamente, ATP)', 'ativo', 'facilitada', { via: 'proteina', energia: true }),
    tp('fagocitose-amiba', 'a ingestão de uma bactéria por uma amiba, em que a membrana envolve a bactéria e forma uma vesícula', 'endocitose', 'exocitose', { via: 'vesicula-entra', energia: true }),
    tp('pinocitose', 'a entrada de gotas de líquido numa célula, em vesículas formadas pela membrana (pinocitose)', 'endocitose', 'exocitose', { via: 'vesicula-entra', energia: true }),
    tp('secrecao-enzimas', 'a libertação de enzimas digestivas por uma célula do pâncreas, em que a vesícula de secreção se funde com a membrana', 'exocitose', 'endocitose', { via: 'vesicula-sai', energia: true, codigo: 'saida_por_endocitose' }),
    tp('vacuolo-residuos', 'a saída de resíduos de um vacúolo digestivo, que se funde com a membrana e liberta o conteúdo para fora', 'exocitose', 'endocitose', { via: 'vesicula-sai', energia: true }),
    tp('agua-entra', 'a entrada de água numa célula, do meio com menos solutos para o meio com mais solutos, através da membrana', 'osmose', 'simples', { via: 'agua', energia: false }),
    tp('agua-sai', 'a saída de água de uma célula colocada num meio com mais solutos do que o seu interior', 'osmose', 'simples', { via: 'agua', energia: false }),
    tp('acidos-gordos', 'a entrada de ácidos gordos numa célula, através da bicamada lipídica, a favor do gradiente', 'simples', 'osmose', { via: 'bicamada', energia: false }),
    tp('o2-sangue', 'a passagem de O₂ do sangue para as células de um tecido, a favor do gradiente, sem proteínas', 'simples', 'osmose', { via: 'bicamada', energia: false }),
  ];
  const NOME_TRANSPORTE = { simples: 'difusão simples', facilitada: 'difusão facilitada', ativo: 'transporte ativo', osmose: 'osmose', endocitose: 'endocitose', exocitose: 'exocitose' };
  const EXPLICA_TRANSPORTE = {
    simples: 'A substância atravessa os fosfolípidos da bicamada, a favor do gradiente e sem gasto de energia: é difusão simples.',
    facilitada: 'A substância passa por uma proteína da membrana (de canal ou transportadora), a favor do gradiente e sem gasto de energia: é difusão facilitada, um transporte passivo.',
    ativo: 'Uma proteína transportadora gasta ATP e move a substância contra o gradiente de concentração: é transporte ativo.',
    osmose: 'É a difusão da água através da membrana, do meio com menos solutos para o meio com mais solutos: é osmose.',
    endocitose: 'A membrana envolve a substância e forma uma vesícula que entra na célula, com gasto de energia: é endocitose.',
    exocitose: 'Uma vesícula funde-se com a membrana e liberta o conteúdo para o exterior, com gasto de energia: é exocitose.',
  };
  const transporteDe = (s) => (s.via === 'vesicula-entra' ? 'endocitose' : s.via === 'vesicula-sai' ? 'exocitose' : s.via === 'agua' ? 'osmose'
    : s.energia ? 'ativo' : s.via === 'bicamada' ? 'simples' : 'facilitada');
  registarGrelha({
    subtema: 'membrana-transportes', tipo: 'transporte', nome: 'Tipo de transporte através da membrana pela descrição',
    situacoes: () => TRANSPORTES,
    criterio: () => ({ passo: 'Lembrar os transportes', porque: 'No **transporte passivo** a substância move-se a favor do gradiente, sem gasto de energia: **difusão simples** (atravessa a bicamada), **difusão facilitada** (usa uma proteína de canal ou transportadora) e **osmose** (difusão da água). No **transporte ativo** move-se contra o gradiente, com gasto de ATP (a bomba de Na⁺/K⁺). Na **endocitose** e na **exocitose** a membrana forma uma vesícula que entra ou sai da célula, com gasto de energia.' }),
    explica: (ctx, s) => EXPLICA_TRANSPORTE[s.certo],
    enunciado2: (ctx, s1, s2) => 'Considera dois processos. O primeiro é ' + s1.texto + '; o segundo é ' + s2.texto + '. De que tipo de transporte se trata em cada um?',
    enunciado1: (ctx, s) => 'Considera este processo: ' + s.texto + '. ',
    clausula: (ctx, v) => 'o processo é ' + NOME_TRANSPORTE[v],
    codigos: {
      'simples>facilitada': 'difusao_simples_como_difusao_facilitada', 'facilitada>simples': 'difusao_facilitada_como_difusao_simples',
      'facilitada>ativo': 'difusao_facilitada_como_transporte_ativo', 'ativo>facilitada': 'bomba_de_na_k_como_transporte_passivo',
      'endocitose>exocitose': 'endocitose_como_exocitose', 'exocitose>endocitose': 'saida_por_endocitose',
      'osmose>simples': 'osmose_como_difusao_simples', 'simples>osmose': 'difusao_simples_como_osmose',
    },
    duplo: 'errou_os_dois_transportes',
    verificar: (ctx, s) => transporteDe(s),
    passoVer: () => 'Ver a via e a energia do transporte',
    calc: (ctx, s) => txt({ bicamada: 'pela bicamada', proteina: 'por uma proteína', agua: 'a água', 'vesicula-entra': 'vesícula que entra', 'vesicula-sai': 'vesícula que sai' }[s.via] + (s.energia ? ', com ATP' : ', sem ATP')) + ' \\Rightarrow ' + txt(NOME_TRANSPORTE[transporteDe(s)]),
  });

  // ---------------------------------------------------------------- meio e efeito na célula (animal ou vegetal)
  // Manual.biologia.estadoCelula é a única fonte do estado (hipotónico → animal «lise», vegetal «túrgida»; hipertónico → animal
  // «enrugada (crenada)», vegetal «plasmolisada»; isotónico → animal «normal», vegetal «flácida»). O meio é sempre o exterior
  // em relação ao interior da célula. Só o tecido vegetal (batata ou cenoura) tem números (modelo); a célula animal fica
  // qualitativa. solutos: o meio tem menos, igual ou mais solutos do que o interior; ou cInt e cExt (mol/dm³, modelo).
  const NOME_MEIO = { hipotonico: 'hipotónico', isotonico: 'isotónico', hipertonico: 'hipertónico' };
  const DESC_MEIO = { hipotonico: 'com menos solutos do que o interior da célula', isotonico: 'com a mesma concentração de solutos que o interior da célula', hipertonico: 'com mais solutos do que o interior da célula' };
  const SOLUTOS_FORA = { menos: 0.5, igual: 1, mais: 2 };
  const meioDe = (s) => (s.cInt !== undefined ? Bio().meioRelativo(s.cInt, s.cExt) : Bio().meioRelativo(1, SOLUTOS_FORA[s.solutos]));
  const estadoDe = (s) => Bio().estadoCelula(s.tipo, meioDe(s));
  const CLAUSULA_ESTADO = { lise: 'a célula sofre lise', 'enrugada (crenada)': 'a célula fica enrugada (crenada)', 'túrgida': 'a célula fica túrgida', plasmolisada: 'a célula fica plasmolisada', normal: 'a célula mantém-se normal', 'flácida': 'a célula fica flácida' };
  const AGUA_MEIO = { entra: 'a água entra na célula', sai: 'a água sai da célula', equilibrio: 'a água entra e sai ao mesmo ritmo' };
  const MORFOLOGIA = {
    animal: { hipotonico: 'Sem parede celular, a célula animal incha e rebenta.', isotonico: 'A célula animal não muda de forma.', hipertonico: 'A célula animal encolhe e fica com a superfície enrugada.' },
    vegetal: { hipotonico: 'A parede celular segura a célula, que fica cheia de água.', isotonico: 'A célula não está nem cheia de água nem plasmolisada.', hipertonico: 'A membrana descola-se da parede celular e o conteúdo da célula encolhe.' },
  };
  let cacheMeio = null;
  function situacoesMeio() {
    if (cacheMeio) return cacheMeio;
    const cIso = Bio().modeloOsmose().cIso;
    const mol = (c) => dec(c) + ' mol/dm³';
    // [tipo, meio, variante: texto, atributos]; as variantes 0 (o termo), 1 (a descrição) e 2 (uma solução concreta) não repetem palavras
    const base = {
      'animal|hipotonico': [
        ['um glóbulo vermelho humano colocado num meio hipotónico', {}],
        ['uma célula da mucosa da boca de uma pessoa, em contacto com um meio com menos solutos do que o seu interior', { solutos: 'menos' }],
        ['um linfócito colocado em água destilada', { solutos: 'menos' }],
      ],
      'animal|hipertonico': [
        ['um linfócito colocado num meio hipertónico', {}],
        ['uma célula do epitélio do intestino de uma pessoa, em contacto com um meio com mais solutos do que o seu interior', { solutos: 'mais' }],
        ['um glóbulo vermelho humano mergulhado numa solução salina muito concentrada', { solutos: 'mais' }],
      ],
      'animal|isotonico': [
        ['um glóbulo vermelho humano colocado num meio isotónico', {}],
        ['uma célula da mucosa da boca, em contacto com um meio com a mesma concentração de solutos que o seu interior', { solutos: 'igual' }],
        ['um linfócito mergulhado em soro fisiológico, que tem a concentração de solutos do plasma', { solutos: 'igual' }],
      ],
      'vegetal|hipotonico': [
        ['uma célula da epiderme de cebola colocada num meio hipotónico', {}],
        ['uma célula de um cilindro de batata (tecido vegetal), num meio com menos solutos do que o seu interior', { solutos: 'menos' }],
        ['um cilindro de batata (tecido vegetal; modelo) mergulhado numa solução de sacarose de ' + mol(0.05) + ', quando o interior das células tem cerca de ' + mol(cIso), { cInt: cIso, cExt: 0.05 }],
      ],
      'vegetal|hipertonico': [
        ['uma célula de cenoura (tecido vegetal) colocada num meio hipertónico', {}],
        ['uma célula da epiderme de cebola, em contacto com um meio com mais solutos do que o seu interior', { solutos: 'mais' }],
        ['um cilindro de cenoura (tecido vegetal; modelo) mergulhado numa solução de sacarose de ' + mol(0.5) + ', quando o interior das células tem cerca de ' + mol(cIso), { cInt: cIso, cExt: 0.5 }],
      ],
      'vegetal|isotonico': [
        ['uma célula da epiderme de cebola colocada num meio isotónico', {}],
        ['uma célula de um cilindro de batata (tecido vegetal), num meio com a mesma concentração de solutos que o seu interior', { solutos: 'igual' }],
        ['um cilindro de batata (tecido vegetal; modelo) mergulhado numa solução de sacarose de ' + mol(cIso) + ', igual à do interior das células', { cInt: cIso, cExt: cIso }],
      ],
    };
    // o meio de cada texto vem do termo escrito (variante 0)
    const solutosDe = { hipotonico: 'menos', isotonico: 'igual', hipertonico: 'mais' };
    const f = sit(FONTE_MEM);
    const por = (tipo, meio, v) => {
      const [texto, at] = base[tipo + '|' + meio][v];
      const atributos = Object.assign({ tipo, solutos: solutosDe[meio], meioEscrito: v === 0 }, at);
      return { texto, atributos };
    };
    const contexto = { meio: [], tipo: [] };
    for (const tipo of ['animal', 'vegetal']) {
      const outro = tipo === 'animal' ? 'vegetal' : 'animal';
      for (const meio of ['hipotonico', 'hipertonico']) for (const v of [0, 1, 2]) {
        const { texto, atributos } = por(tipo, meio, v);
        const certo = Bio().estadoCelula(tipo, meio);
        const errado = Bio().estadoCelula(tipo, meio === 'hipotonico' ? 'hipertonico' : 'hipotonico');
        contexto.meio.push(f(tipo + '-' + meio + '-' + v, texto, certo, errado, atributos));
      }
      for (const meio of ['hipotonico', 'isotonico', 'hipertonico']) for (const v of [0, 1]) {
        const { texto, atributos } = por(tipo, meio, v);
        contexto.tipo.push(f(tipo + '-' + meio + '-' + v, texto, Bio().estadoCelula(tipo, meio), Bio().estadoCelula(outro, meio), atributos));
      }
    }
    return (cacheMeio = contexto);
  }
  const explicaMeio = (s) => {
    const meio = meioDe(s);
    return 'O meio é ' + NOME_MEIO[meio] + ', ' + DESC_MEIO[meio] + ', por isso ' + AGUA_MEIO[Bio().sentidoAgua(meio)] + '. ' + MORFOLOGIA[s.tipo][meio] + ' Fica ' + (estadoDe(s) === 'lise' ? 'em lise' : estadoDe(s)) + '.';
  };
  registarGrelha({
    subtema: 'membrana-transportes', tipo: 'meio', nome: 'Meio e efeito na célula (animal ou vegetal)', contextos: ['meio', 'tipo'],
    situacoes: (ctx) => situacoesMeio()[ctx],
    criterio: () => ({ passo: 'Lembrar o meio e o estado da célula', porque: 'O meio é **hipotónico**, **isotónico** ou **hipertónico** em relação ao interior da célula (menos, igual ou mais solutos), e a água segue por osmose para o lado com mais solutos. Em meio hipotónico a célula animal sofre **lise** e a vegetal fica **túrgida**; em meio isotónico a animal fica normal e a vegetal flácida; em meio hipertónico a animal fica **enrugada (crenada)** e a vegetal **plasmolisada**.' }),
    explica: (ctx, s) => explicaMeio(s),
    enunciado2: (ctx, s1, s2) => 'Considera duas células. A primeira é ' + s1.texto + '; a segunda é ' + s2.texto + '. Em que estado fica cada uma?',
    enunciado1: (ctx, s) => 'Considera esta célula: ' + s.texto + '. ',
    clausula: (ctx, v) => CLAUSULA_ESTADO[v],
    codigos: {
      'lise>enrugada (crenada)': 'animal_em_meio_hipotonico_enrugada', 'enrugada (crenada)>lise': 'animal_em_meio_hipertonico_com_lise',
      'túrgida>plasmolisada': 'hipotonico_como_hipertonico_na_celula_vegetal', 'plasmolisada>túrgida': 'hipertonico_como_hipotonico_na_celula_vegetal',
      'enrugada (crenada)>plasmolisada': 'animal_em_meio_hipertonico_plasmolisada', 'plasmolisada>enrugada (crenada)': 'vegetal_em_meio_hipertonico_enrugada',
      'lise>túrgida': 'animal_em_meio_hipotonico_turgida', 'túrgida>lise': 'vegetal_em_meio_hipotonico_com_lise',
      'normal>flácida': 'animal_em_meio_isotonico_flacida', 'flácida>normal': 'vegetal_em_meio_isotonico_normal',
    },
    duplo: 'errou_os_dois_estados_da_celula',
    figura: (ctx, ss) => (ss.length === 1 ? { id: 'bg-osmose', opcoes: { tipo: ss[0].tipo, modo: 'so-ver' } } : undefined),
    verificar: (ctx, s) => estadoDe(s),
    passoVer: () => 'Comparar os solutos do meio com os do interior e ler o estado em Manual.biologia.estadoCelula',
    calc: (ctx, s) => txt('meio ' + NOME_MEIO[meioDe(s)] + ', célula ' + s.tipo) + ' \\Rightarrow ' + txt(estadoDe(s)),
  });
  // (o figuraEnunciado só existe com uma célula: undefined em escolha)

  // ---------------------------------------------------------------- ponto isotónico (tecido vegetal, modelo)
  // Os dados vêm do modelo linear de Manual.biologia.variacaoMassa (variação % = k × (cIso − c)), com 5 ou 6 concentrações, um
  // pequeno ruído arredondado às décimas e uma mudança de sinal garantida. A interpolação linear entre os dois pontos em que
  // a variação muda de sinal dá o ponto isotónico (a verificação usa Manual.biologia.pontoIsotonico). Só tecido vegetal.
  const CONCENTRACOES = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6];
  function sortearOsmose(rng) {
    const O = DB().osmose;
    const [lo, hi] = O.isotonica;
    const cIso = Math.round((lo + 0.01 + (hi - lo - 0.02) * rng()) * 200) / 200;
    const n = escolher(rng, [5, 6]);
    const inicios = [];
    for (let i = 0; i + n <= CONCENTRACOES.length; i++) if (CONCENTRACOES[i] < cIso && CONCENTRACOES[i + n - 1] > cIso) inicios.push(i);
    if (!inicios.length) return null;
    const cs = CONCENTRACOES.slice(escolher(rng, inicios)).slice(0, n);
    const dms = cs.map((c) => Math.round((Bio().variacaoMassa(c, cIso, O.k) + (rng() - 0.5) * 0.8) * 10) / 10);
    if (dms.some((d) => d === 0) || dms.some((d, i) => i && !(d < dms[i - 1]))) return null;
    const i2 = dms.findIndex((d) => d < 0);
    if (i2 < 1) return null;
    return { cIso, cs, dms, i1: i2 - 1, i2 };
  }
  registar({
    subtema: 'membrana-transportes', tipo: 'isotonico', nome: 'Ponto isotónico a partir da variação de massa (tecido vegetal, modelo)', formatos: ['numerica'], contextos: ['tabela', 'par'],
    codigos: ['media_das_concentracoes_em_vez_de_interpolar', 'concentracao_de_menor_variacao_como_isotonica', 'interpolou_com_os_pesos_trocados', 'concentracao_do_primeiro_valor_negativo_como_isotonica'],
    gerar(semente, { formato, contexto, rng }) {
      return tentar(() => {
        const s = sortearOsmose(rng);
        if (!s) return null;
        const { cs, dms, i1, i2 } = s;
        const c1 = cs[i1], c2 = cs[i2], d1 = dms[i1], d2 = dms[i2];
        const resposta = arred3(c1 + ((c2 - c1) * d1) / (d1 - d2));
        const mostrados = contexto === 'tabela' ? cs.map((c, i) => i) : [i1, i2];
        const lista = mostrados.map((i) => 'em ' + dec(cs[i]) + ' mol/dm³ a massa variou ' + pct(dms[i])).join('; ');
        const erros = [];
        const media = (c1 + c2) / 2;
        const menor = Math.abs(d1) < Math.abs(d2) ? c1 : c2;
        const trocados = c1 + ((c2 - c1) * Math.abs(d2)) / (Math.abs(d1) + Math.abs(d2));
        erros.push({ codigo: 'media_das_concentracoes_em_vez_de_interpolar', valor: media, explicacao: 'Respondeste ' + num3(media) + ' mol/dm³: fizeste a média das duas concentrações onde a variação muda de sinal (' + dec(c1) + ' e ' + dec(c2) + '). A média só dá o ponto isotónico se as variações forem simétricas; aqui são ' + pct(d1) + ' e ' + pct(d2) + ', e é preciso interpolar.' });
        erros.push({ codigo: 'concentracao_de_menor_variacao_como_isotonica', valor: menor, explicacao: 'Respondeste ' + num3(menor) + ' mol/dm³: escolheste a concentração em que a massa varia menos (' + pct(menor === c1 ? d1 : d2) + '). Essa só está mais perto do ponto isotónico, que é onde a variação é nula e se obtém por interpolação.' });
        erros.push({ codigo: 'interpolou_com_os_pesos_trocados', valor: trocados, explicacao: 'Respondeste ' + num3(trocados) + ' mol/dm³: trocaste os pesos da interpolação, e partiste da variação errada. Com ' + pct(d1) + ' em ' + dec(c1) + ' e ' + pct(d2) + ' em ' + dec(c2) + ', o ponto isotónico está mais perto da concentração com a variação menor.' });
        erros.push({ codigo: 'concentracao_do_primeiro_valor_negativo_como_isotonica', valor: c2, explicacao: 'Respondeste ' + num3(c2) + ' mol/dm³: tomaste a primeira concentração com variação negativa pelo ponto isotónico. A variação é nula entre ' + dec(c1) + ' e ' + dec(c2) + ', e obtém-se por interpolação.' });
        const tex = (v) => A.tex(v);
        const ex = {
          enunciado: 'Numa atividade com cilindros de batata em soluções de sacarose (tecido vegetal; modelo, não são medições), mediu-se a variação percentual da massa de cada cilindro: ' + lista + '. Por interpolação linear, qual é a concentração isotónica (em que a variação é nula)? Dá a resposta em mol/dm³, aproximada às milésimas (aceita-se ±0,02).',
          resolucao: [
            { passo: 'Ver onde a variação muda de sinal', porque: 'A variação é positiva (a água entra, o meio é hipotónico) em ' + dec(c1) + ' mol/dm³ e negativa (a água sai, o meio é hipertónico) em ' + dec(c2) + ' mol/dm³: o ponto isotónico, onde a variação é nula, está entre as duas.' },
            { passo: 'Interpolar', porque: 'Entre as duas concentrações a variação desce de ' + pct(d1) + ' para ' + pct(d2) + ', uma descida total de ' + dec(Math.round((d1 - d2) * 10) / 10) + ' pontos percentuais. A variação anula-se a essa fração do caminho, a contar de ' + dec(c1) + ' mol/dm³.', calculo: tex(c1) + ' + (' + tex(c2) + ' - ' + tex(c1) + ') \\times \\dfrac{' + tex(d1) + '}{' + tex(d1) + ' + ' + tex(Math.abs(d2)) + '} \\approx ' + tex(resposta) },
          ],
          dados: { contexto, cs, dms, cIso: s.cIso, mostrados },
        };
        const pares = mostrados.map((i) => ({ c: cs[i], dm: dms[i] }));
        const valor = Bio().pontoIsotonico(pares);
        if (valor === null) return null;
        return A.fechar(rng, formato, ex, { resposta, tolerancia: 0.02, unidade: 'mol/dm³', erros, verificacao: { passo: 'Calcular o ponto isotónico com Manual.biologia.pontoIsotonico (interpolação nos pares onde o sinal muda)', calculo: txt('pontoIsotonico') + ' \\approx ' + tex(valor), valor } });
      });
    },
    verificarIndependente(p) {
      const { cs, dms, mostrados } = p.dados;
      const v = Bio().pontoIsotonico(mostrados.map((i) => ({ c: cs[i], dm: dms[i] })));
      return v !== null && A.confere(p, v);
    },
    limites(p) {
      const { cs, dms, cIso, mostrados, contexto } = p.dados;
      const [lo, hi] = DB().osmose.isotonica;
      const pares = mostrados.map((i) => ({ c: cs[i], dm: dms[i] }));
      return cs.length >= 5 && cs.length <= 6 && cs.every((c) => CONCENTRACOES.includes(c)) && dms.every((d) => Number.isFinite(d) && d !== 0)
        && cIso >= lo && cIso <= hi && Bio().pontoIsotonico(pares) !== null && (contexto === 'tabela' ? mostrados.length === cs.length : mostrados.length === 2);
    },
  });

  // ---------------------------------------------------------------- variáveis de uma experiência de osmose
  // papel: 'varia' (o investigador faz variar: independente), 'mede' (o que se mede: dependente) ou 'fixa' (mantém-se igual:
  // controlada). Experiência da página: osmose em tecido vegetal (batata ou cenoura em soluções de sacarose).
  const ex = sit(FONTE_MEM);
  const VARIAVEIS = [
    ex('conc-sacarose', 'a concentração de sacarose das soluções em que se mergulham os cilindros de batata', 'independente', 'dependente', { papel: 'varia' }),
    ex('conc-nacl', 'o teor de cloreto de sódio da solução em que se mete cada tira de cenoura', 'independente', 'dependente', { papel: 'varia' }),
    ex('conc-salina', 'a quantidade de sal da solução em que se mergulha cada fragmento de epiderme de cebola', 'independente', 'controlada', { papel: 'varia' }),
    ex('temperatura-solucao', 'a temperatura da solução de sacarose, que se faz variar de recipiente para recipiente', 'independente', 'controlada', { papel: 'varia' }),
    ex('variacao-massa', 'a variação percentual da massa dos cilindros de batata, calculada depois da imersão', 'dependente', 'independente', { papel: 'mede' }),
    ex('massa-cenoura', 'o que ganha ou perde cada tira de cenoura, medido antes e depois da imersão', 'dependente', 'independente', { papel: 'mede' }),
    ex('plasmolisadas', 'a percentagem de células plasmolisadas contadas ao microscópio em cada fragmento de epiderme de cebola', 'dependente', 'controlada', { papel: 'mede' }),
    ex('tempo-perda', 'o tempo que o cilindro de batata demora a perder 5 % da massa', 'dependente', 'controlada', { papel: 'mede' }),
    ex('volume-solucao', 'o volume de solução de cada recipiente, que é o mesmo para todos os cilindros de batata', 'controlada', 'independente', { papel: 'fixa' }),
    ex('tempo-imersao', 'o tempo de imersão das tiras de cenoura, o mesmo em todas as soluções', 'controlada', 'independente', { papel: 'fixa' }),
    ex('temperatura-sala', 'a temperatura da sala, mantida durante a observação dos fragmentos de epiderme de cebola', 'controlada', 'dependente', { papel: 'fixa' }),
    ex('conc-fixa', 'a concentração de sacarose, igual em todos os recipientes de uma atividade em que se varia a temperatura', 'controlada', 'dependente', { papel: 'fixa' }),
  ];
  const PAPEL_VARIAVEL = { varia: 'independente', mede: 'dependente', fixa: 'controlada' };
  const EXPLICA_VARIAVEL = {
    independente: 'É a variável que o investigador faz variar de propósito para ver o efeito: é a variável independente.',
    dependente: 'É o que se mede para ver o efeito da variável independente, e muda em resposta a ela: é a variável dependente.',
    controlada: 'Mantém-se igual em todos os ensaios, para que só a variável independente possa explicar o resultado: é uma variável controlada.',
  };
  registarGrelha({
    subtema: 'membrana-transportes', tipo: 'experiencia', nome: 'Variáveis de uma experiência de osmose (independente, dependente e controlada)',
    situacoes: () => VARIAVEIS,
    criterio: () => ({ passo: 'Lembrar os três tipos de variáveis', porque: 'A **variável independente** é a que o investigador faz variar. A **variável dependente** é a que se mede para ver o efeito. As **variáveis controladas** mantêm-se iguais em todos os ensaios.' }),
    explica: (ctx, s) => EXPLICA_VARIAVEL[s.certo],
    enunciado2: (ctx, s1, s2) => 'Numa atividade experimental sobre osmose em tecidos vegetais, considera duas variáveis. A primeira é ' + s1.texto + '; a segunda é ' + s2.texto + '. Que tipo de variável é cada uma?',
    enunciado1: (ctx, s) => 'Numa atividade experimental sobre osmose em tecidos vegetais, considera esta variável: ' + s.texto + '. ',
    clausula: (ctx, v) => 'a variável é ' + v,
    codigos: {
      'independente>dependente': 'independente_como_dependente', 'dependente>independente': 'dependente_como_independente',
      'independente>controlada': 'independente_como_controlada', 'controlada>independente': 'controlada_como_independente',
      'dependente>controlada': 'dependente_como_controlada', 'controlada>dependente': 'controlada_como_dependente',
    },
    duplo: 'errou_os_dois_tipos_de_variavel',
    verificar: (ctx, s) => PAPEL_VARIAVEL[s.papel],
    passoVer: () => 'Ver o que o investigador faz com a variável',
    calc: (ctx, s) => txt({ varia: 'o investigador faz variar', mede: 'mede-se', fixa: 'mantém-se igual' }[s.papel]) + ' \\Rightarrow ' + txt(PAPEL_VARIAVEL[s.papel]),
  });

  // ---------------------------------------------------------------- via de secreção das enzimas
  // A via certa é RE rugoso → complexo de Golgi → vesícula de secreção → exocitose (passos 1 a 4). A endocitose faz o caminho
  // inverso (entrada) e o lisossoma guarda enzimas para a digestão dentro da célula: nenhum dos dois é da via de secreção.
  // passo: o que o organelo ou o processo faz (a verificação deduz dele o valor); ver PASSOS.
  const sc = sit(FONTE_MEM);
  const SECRECAO = [
    sc('re-sintese', 'o organelo onde os ribossomas ligados à membrana fabricam a proteína que a célula vai secretar', 're', 'golgi', { passo: 'sintese' }),
    sc('re-vesiculas', 'o organelo de onde saem as primeiras vesículas com a proteína acabada de fabricar, a caminho do passo seguinte', 're', 'golgi', { passo: 'sintese' }),
    sc('golgi-empacota', 'o organelo que recebe as vesículas do retículo endoplasmático, modifica as proteínas e empacota-as', 'golgi', 're', { passo: 'empacotamento' }),
    sc('golgi-parte', 'o organelo de onde partem as vesículas com as proteínas já modificadas e empacotadas', 'golgi', 're', { passo: 'empacotamento' }),
    sc('vesicula-leva', 'a estrutura que leva a enzima digestiva do complexo de Golgi até à membrana plasmática', 'vesicula', 'lisossoma', { passo: 'transporte' }),
    sc('vesicula-funde', 'a estrutura que se funde com a membrana plasmática e liberta a enzima para o exterior da célula', 'vesicula', 'lisossoma', { passo: 'transporte' }),
    sc('lisossoma-guarda', 'o organelo que vem do Golgi com enzimas e as guarda para digerir material dentro da célula', 'lisossoma', 'vesicula', { passo: 'digestao-interna' }),
    sc('lisossoma-fagocitose', 'o organelo cujas enzimas digerem o conteúdo de um vacúolo formado por fagocitose', 'lisossoma', 'vesicula', { passo: 'digestao-interna' }),
    sc('exocitose-pancreas', 'o processo em que a vesícula se funde com a membrana e liberta para fora as enzimas digestivas de uma célula do pâncreas', 'exocitose', 'endocitose', { passo: 'saida' }),
    sc('exocitose-geral', 'o processo pelo qual uma célula liberta para o exterior o conteúdo de vesículas, com gasto de energia', 'exocitose', 'endocitose', { passo: 'saida' }),
    sc('endocitose-particula', 'o processo em que a membrana envolve uma partícula sólida e forma uma vesícula que entra na célula', 'endocitose', 'exocitose', { passo: 'entrada' }),
    sc('endocitose-amiba', 'o processo pelo qual uma amiba ingere uma bactéria (fagocitose)', 'endocitose', 'exocitose', { passo: 'entrada' }),
  ];
  const PASSOS = { sintese: 're', empacotamento: 'golgi', transporte: 'vesicula', 'digestao-interna': 'lisossoma', saida: 'exocitose', entrada: 'endocitose' };
  const NOME_SECRECAO = { re: 'o RE rugoso', golgi: 'o complexo de Golgi', vesicula: 'a vesícula de secreção', lisossoma: 'o lisossoma', exocitose: 'a exocitose', endocitose: 'a endocitose' };
  const VIA = 'retículo endoplasmático rugoso (RE rugoso) → complexo de Golgi → vesícula de secreção → exocitose';
  const EXPLICA_SECRECAO = {
    re: 'O RE rugoso, com ribossomas, é o primeiro passo da via: fabrica as proteínas que a célula vai secretar.',
    golgi: 'O complexo de Golgi é o segundo passo da via: modifica, empacota e distribui as proteínas vindas do RE rugoso.',
    vesicula: 'A vesícula de secreção é o terceiro passo da via: leva a enzima do complexo de Golgi até à membrana plasmática.',
    lisossoma: 'O lisossoma não é da via de secreção: é uma vesícula do Golgi com enzimas que digerem dentro da célula.',
    exocitose: 'A exocitose é o último passo da via de secreção: a vesícula funde-se com a membrana e liberta as enzimas para fora.',
    endocitose: 'A endocitose faz o caminho inverso da via de secreção: traz partículas para dentro da célula, em vesículas.',
  };
  registarGrelha({
    subtema: 'membrana-transportes', tipo: 'secrecao', nome: 'Via de secreção das enzimas (RE, complexo de Golgi, vesícula e exocitose)',
    situacoes: () => SECRECAO,
    criterio: () => ({ passo: 'Lembrar a ordem da via de secreção', porque: 'Uma célula do pâncreas fabrica as enzimas digestivas pela via ' + VIA + '. A vesícula funde-se com a membrana plasmática e liberta as enzimas para fora da célula. A endocitose faz o caminho inverso, e o lisossoma guarda enzimas para a digestão dentro da célula.' }),
    explica: (ctx, s) => EXPLICA_SECRECAO[s.certo],
    enunciado2: (ctx, s1, s2) => 'Na via de secreção de uma célula do pâncreas, considera duas descrições. A primeira é ' + s1.texto + '; a segunda é ' + s2.texto + '. De que organelo ou processo se trata em cada uma?',
    enunciado1: (ctx, s) => 'Na via de secreção de uma célula do pâncreas, considera esta descrição: ' + s.texto + '. ',
    clausula: (ctx, v) => 'é ' + NOME_SECRECAO[v],
    codigos: {
      're>golgi': 're_rugoso_como_complexo_de_golgi', 'golgi>re': 'complexo_de_golgi_como_re_rugoso',
      'vesicula>lisossoma': 'lisossoma_na_via_de_secrecao', 'lisossoma>vesicula': 'lisossoma_como_vesicula_de_secrecao',
      'exocitose>endocitose': 'saida_por_endocitose', 'endocitose>exocitose': 'endocitose_como_exocitose',
    },
    duplo: 'errou_os_dois_passos_da_secrecao',
    verificar: (ctx, s) => PASSOS[s.passo],
    passoVer: () => 'Ver o papel na via ' + 'RE, Golgi, vesícula e exocitose',
    calc: (ctx, s) => txt(s.passo.replace(/-/g, ' ')) + ' \\Rightarrow ' + txt(NOME_SECRECAO[PASSOS[s.passo]].replace(/^(o|a) /, '')),
  });

  // ================================================================ fotossintese
  // ---------------------------------------------------------------- fase e local de um passo
  // processo: o passo da fotossíntese (a verificação deduz dele a fase e o local). Fotoquímica (tilacoides): absorção da luz,
  // fotólise da água (o O₂ vem da água), redução do NADP⁺ a NADPH e fosforilação do ADP a ATP. Química (estroma, ciclo de
  // Calvin): fixação do CO₂, consumo de ATP e NADPH e formação de glicose.
  const fs = sit(FONTE_FOT);
  const PASSOS_FOT = [
    fs('fotolise', 'a água é dividida e libertam-se O₂, H⁺ e eletrões', 'fotoquimica', 'quimica', { processo: 'fotolise' }),
    fs('reducao-nadp', 'o NADP⁺ ganha eletrões e H⁺ e passa a NADPH', 'fotoquimica', 'quimica', { processo: 'reducao-nadp' }),
    fs('fosforilacao', 'o ADP e o fosfato (Pi) unem-se e formam ATP, com energia da luz', 'fotoquimica', 'quimica', { processo: 'fosforilacao' }),
    fs('absorcao-luz', 'os pigmentos absorvem energia e os seus eletrões passam a um nível mais alto', 'fotoquimica', 'quimica', { processo: 'absorcao-luz' }),
    fs('libertacao-o2', 'forma-se o O₂ que a folha liberta, e a sua origem é a molécula de água', 'fotoquimica', 'quimica', { processo: 'libertacao-o2' }),
    fs('atp-nadph-formam', 'formam-se as moléculas que levam energia e poder redutor para o passo seguinte', 'fotoquimica', 'quimica', { processo: 'atp-nadph-formam' }),
    fs('fixacao-co2', 'o CO₂ é fixado em compostos orgânicos mais complexos', 'quimica', 'fotoquimica', { processo: 'fixacao-co2' }),
    fs('desfosforilacao', 'o ATP é desfosforilado e liberta a energia de que as reações precisam', 'quimica', 'fotoquimica', { processo: 'desfosforilacao' }),
    fs('oxidacao-nadph', 'o NADPH cede eletrões e H⁺ e volta a NADP⁺, e fornece o poder redutor', 'quimica', 'fotoquimica', { processo: 'oxidacao-nadph' }),
    fs('formacao-glicose', 'forma-se a glicose, o produto final da fotossíntese', 'quimica', 'fotoquimica', { processo: 'formacao-glicose' }),
    fs('ciclo-calvin', 'as reações em ciclo que usam o ATP e o NADPH já formados, mesmo sem luz diretamente', 'quimica', 'fotoquimica', { processo: 'ciclo-calvin' }),
    fs('balanco-gastos', 'gastam-se 18 ATP e 12 NADPH por cada molécula de glicose formada', 'quimica', 'fotoquimica', { processo: 'balanco-gastos' }),
  ];
  const FASE_DE = { fotolise: 'fotoquimica', 'reducao-nadp': 'fotoquimica', fosforilacao: 'fotoquimica', 'absorcao-luz': 'fotoquimica', 'libertacao-o2': 'fotoquimica', 'atp-nadph-formam': 'fotoquimica',
    'fixacao-co2': 'quimica', desfosforilacao: 'quimica', 'oxidacao-nadph': 'quimica', 'formacao-glicose': 'quimica', 'ciclo-calvin': 'quimica', 'balanco-gastos': 'quimica' };
  const LOCAL_DE = { fotoquimica: 'tilacoides', quimica: 'estroma' };
  const casosFase = (ctx) => (ctx === 'fase' ? PASSOS_FOT : PASSOS_FOT.map((s) => Object.assign({}, s, { certo: LOCAL_DE[s.certo], errado: LOCAL_DE[s.errado] })));
  const CLAUSULA_FASE = { fotoquimica: 'o passo é da fase fotoquímica', quimica: 'o passo é da fase química', tilacoides: 'o passo faz-se nos tilacoides', estroma: 'o passo faz-se no estroma' };
  const EXPLICA_FASE = {
    fotoquimica: 'Este passo é da fase fotoquímica, que precisa de luz e se faz nas membranas dos tilacoides (no cloroplasto). O O₂ vem da água, não do CO₂.',
    quimica: 'Este passo é da fase química (ciclo de Calvin), que se faz no estroma. Não precisa de luz diretamente, mas depende do ATP e do NADPH da fase fotoquímica; não é uma fase «só no escuro».',
  };
  registarGrelha({
    subtema: 'fotossintese', tipo: 'fase', nome: 'Fase e local de um passo da fotossíntese', contextos: ['fase', 'local'],
    situacoes: (ctx) => casosFase(ctx),
    criterio: () => ({ passo: 'Lembrar as duas fases', porque: 'A **fase fotoquímica** faz-se nas membranas dos tilacoides e precisa de luz: absorção da luz, fotólise da água (que liberta O₂, e o O₂ vem da água), redução do NADP⁺ a NADPH e formação de ATP. A **fase química** (ciclo de Calvin) faz-se no estroma: fixa o CO₂, gasta ATP e NADPH e forma glicose.' }),
    explica: (ctx, s) => EXPLICA_FASE[FASE_DE[s.processo]],
    enunciado2: (ctx, s1, s2) => 'Considera dois passos da fotossíntese. No primeiro, ' + s1.texto + '; no segundo, ' + s2.texto + '. ' + (ctx === 'fase' ? 'A que fase pertence cada passo?' : 'Onde se faz cada passo no cloroplasto?'),
    enunciado1: (ctx, s) => 'Considera este passo da fotossíntese: ' + s.texto + '. ',
    clausula: (ctx, v) => CLAUSULA_FASE[v],
    codigos: {
      'fotoquimica>quimica': 'fase_fotoquimica_como_fase_quimica', 'quimica>fotoquimica': 'fase_quimica_como_fase_fotoquimica',
      'tilacoides>estroma': 'tilacoides_como_estroma', 'estroma>tilacoides': 'estroma_como_tilacoides',
    },
    duplo: (ctx) => (ctx === 'fase' ? 'errou_as_duas_fases' : 'errou_os_dois_locais'),
    figura: () => ({ id: 'bg-fotossintese-fases', opcoes: { modo: 'so-ver' } }),
    verificar: (ctx, s) => (ctx === 'fase' ? FASE_DE[s.processo] : LOCAL_DE[FASE_DE[s.processo]]),
    passoVer: (ctx) => 'Ver ' + (ctx === 'fase' ? 'a fase' : 'o local') + ' do passo',
    calc: (ctx, s) => txt(s.processo.replace(/-/g, ' ')) + ' \\Rightarrow ' + txt(ctx === 'fase' ? 'fase ' + FASE_DE[s.processo] : LOCAL_DE[FASE_DE[s.processo]]),
  });

  // ---------------------------------------------------------------- balanço do CO₂, do ATP e do NADPH para n glicoses
  // Por glicose (dadosBiologia.fotossintese.porGlicose): 6 CO₂, 18 ATP e 12 NADPH (a confirmar com o manual). A resolução
  // multiplica o valor por glicose por n; a verificação usa Manual.biologia.balancoFotossintese.
  const MOLECULA = { atp: 'ATP', nadph: 'NADPH', co2: 'CO₂' };
  const glicoses = (n) => (n === 1 ? 'uma molécula de glicose' : n + ' moléculas de glicose');
  registar({
    subtema: 'fotossintese', tipo: 'balanco', nome: 'Balanço de CO₂, ATP e NADPH para n moléculas de glicose', formatos: ['numerica'], contextos: ['atp', 'nadph', 'co2'],
    codigos: ['usou_o_nadph_em_vez_do_atp', 'usou_o_atp_em_vez_do_nadph', 'usou_o_nadph_em_vez_do_co2', 'contou_so_uma_glicose', 'somou_o_n_em_vez_de_multiplicar'],
    gerar(semente, { formato, contexto, rng }) {
      return tentar(() => {
        const n = inteiro(rng, 1, 6);
        const P = DB().fotossintese.porGlicose;
        const por = P[contexto];
        const resposta = por * n;
        const M = MOLECULA[contexto];
        const erros = [];
        if (contexto === 'atp') erros.push({ codigo: 'usou_o_nadph_em_vez_do_atp', valor: P.nadph * n, explicacao: 'Respondeste ' + P.nadph * n + ': usaste os ' + P.nadph + ' NADPH por glicose. O ATP gasto por glicose é ' + P.atp + ': ' + n + ' × ' + P.atp + ' = ' + resposta + '.' });
        if (contexto === 'nadph') erros.push({ codigo: 'usou_o_atp_em_vez_do_nadph', valor: P.atp * n, explicacao: 'Respondeste ' + P.atp * n + ': usaste os ' + P.atp + ' ATP por glicose. O NADPH gasto por glicose é ' + P.nadph + ': ' + n + ' × ' + P.nadph + ' = ' + resposta + '.' });
        if (contexto === 'co2') erros.push({ codigo: 'usou_o_nadph_em_vez_do_co2', valor: P.nadph * n, explicacao: 'Respondeste ' + P.nadph * n + ': usaste os ' + P.nadph + ' NADPH por glicose. O CO₂ fixado por glicose é ' + P.co2 + ': ' + n + ' × ' + P.co2 + ' = ' + resposta + '.' });
        erros.push({ codigo: 'contou_so_uma_glicose', valor: por, explicacao: 'Respondeste ' + por + ': é o valor de uma só glicose. Para ' + glicoses(n) + ', ' + n + ' × ' + por + ' = ' + resposta + '.' });
        erros.push({ codigo: 'somou_o_n_em_vez_de_multiplicar', valor: por + n, explicacao: 'Respondeste ' + (por + n) + ': somaste ' + n + ' a ' + por + ', em vez de multiplicares. Cada glicose gasta ' + por + ', e ' + n + ' glicoses gastam ' + n + ' × ' + por + ' = ' + resposta + '.' });
        const ex = {
          enunciado: 'Na fase química da fotossíntese, por cada molécula de glicose formada, fixam-se ' + P.co2 + ' moléculas de CO₂ e gastam-se ' + P.atp + ' ATP e ' + P.nadph + ' NADPH. Quantas moléculas de ' + M + ' ' + (contexto === 'co2' ? 'se fixam' : 'se gastam') + ' para formar ' + glicoses(n) + '?',
          resolucao: [
            { passo: 'Ver o valor por glicose', porque: 'Por cada molécula de glicose, a fase química ' + (contexto === 'co2' ? 'fixa ' : 'gasta ') + por + ' ' + M + '.' },
            { passo: 'Multiplicar por n', porque: 'Com ' + glicoses(n) + ', multiplica-se o valor por glicose por ' + n + '.', calculo: n + ' \\times ' + por + ' = ' + resposta },
          ],
          dados: { contexto, n },
        };
        return A.fechar(rng, formato, ex, { resposta, tolerancia: 0, unidade: M, erros, verificacao: { passo: 'Calcular o balanço com Manual.biologia.balancoFotossintese(' + n + ')', calculo: txt('balanço') + '(' + n + ') = ' + Bio().balancoFotossintese(n)[contexto], valor: Bio().balancoFotossintese(n)[contexto] } });
      });
    },
    verificarIndependente(p) {
      return A.confere(p, Bio().balancoFotossintese(p.dados.n)[p.dados.contexto]);
    },
    limites(p) {
      return Number.isInteger(p.dados.n) && p.dados.n >= 1 && p.dados.n <= 6;
    },
  });

  // ---------------------------------------------------------------- origem do O₂ e experiências (¹⁸O, Hill)
  // O O₂ vem da água: «o O₂ vem do CO₂» só aparece como erro típico. marcador: com H₂¹⁸O o ¹⁸O aparece no O₂ libertado; com
  // C¹⁸O₂ aparece na glicose e na água formada (6 CO₂ + 12 H₂O → C₆H₁₂O₆ + 6 O₂ + 6 H₂O), nunca no O₂. hill: cloroplastos
  // isolados libertam O₂ com luz e um aceitador de eletrões, mesmo sem CO₂; sem luz ou sem aceitador não libertam.
  const or = sit(FONTE_FOT);
  const MARCADOR = [
    or('chlorella-agua', 'uma suspensão de Chlorella (alga verde unicelular) iluminada, com H₂¹⁸O e CO₂ normal', 'o2', 'glicose', { marcado: 'agua' }),
    or('elodea-agua', 'ramos de Elodea (planta aquática) iluminados, com H₂¹⁸O e CO₂ normal', 'o2', 'glicose', { marcado: 'agua' }),
    or('spirogyra-agua', 'filamentos de Spirogyra (alga verde) à luz, com H₂¹⁸O e CO₂ normal', 'o2', 'glicose', { marcado: 'agua' }),
    or('espinafre-agua', 'folhas de espinafre iluminadas, com H₂¹⁸O e CO₂ normal', 'o2', 'glicose', { marcado: 'agua' }),
    or('anabaena-agua', 'uma cultura de cianobactérias (Anabaena) iluminada, com H₂¹⁸O e CO₂ normal', 'o2', 'glicose', { marcado: 'agua' }),
    or('ulva-agua', 'talos de Ulva (alga verde marinha) iluminados, com H₂¹⁸O e CO₂ normal', 'o2', 'glicose', { marcado: 'agua' }),
    or('chlorella-co2', 'uma suspensão de Chlorella (alga verde unicelular) iluminada, com C¹⁸O₂ e H₂O normal', 'glicose', 'o2', { marcado: 'co2' }),
    or('elodea-co2', 'ramos de Elodea (planta aquática) iluminados, com C¹⁸O₂ e H₂O normal', 'glicose', 'o2', { marcado: 'co2' }),
    or('spirogyra-co2', 'filamentos de Spirogyra (alga verde) à luz, com C¹⁸O₂ e H₂O normal', 'glicose', 'o2', { marcado: 'co2' }),
    or('espinafre-co2', 'folhas de espinafre iluminadas, com C¹⁸O₂ e H₂O normal', 'glicose', 'o2', { marcado: 'co2' }),
    or('anabaena-co2', 'uma cultura de cianobactérias (Anabaena) iluminada, com C¹⁸O₂ e H₂O normal', 'glicose', 'o2', { marcado: 'co2' }),
    or('ulva-co2', 'talos de Ulva (alga verde marinha) iluminados, com C¹⁸O₂ e H₂O normal', 'glicose', 'o2', { marcado: 'co2' }),
  ];
  const HILL = [
    or('hill-1', 'cloroplastos isolados de espinafre, iluminados, com um aceitador de eletrões e sem CO₂', 'liberta', 'nao', { luz: true, aceitador: true, codigo: 'o2_da_fotossintese_vem_do_co2' }),
    or('hill-2', 'tilacoides isolados (sem estroma), iluminados, com um aceitador artificial de eletrões e sem CO₂', 'liberta', 'nao', { luz: true, aceitador: true, codigo: 'o2_da_fotossintese_vem_do_co2' }),
    or('hill-3', 'cloroplastos de ervilha, expostos à luz, com um aceitador de eletrões e sem CO₂ dissolvido', 'liberta', 'nao', { luz: true, aceitador: true, codigo: 'o2_da_fotossintese_vem_do_co2' }),
    or('hill-4', 'uma suspensão de tilacoides (sem estroma) sob luz intensa, com aceitador de eletrões e sem nenhum CO₂', 'liberta', 'nao', { luz: true, aceitador: true, codigo: 'o2_da_fotossintese_vem_do_co2' }),
    or('hill-5', 'tilacoides de uma ervilha, sob luz, com aceitador de eletrões, num meio sem CO₂', 'liberta', 'nao', { luz: true, aceitador: true, codigo: 'o2_da_fotossintese_vem_do_co2' }),
    or('hill-6', 'cloroplastos isolados, com luz e um aceitador de eletrões, sem CO₂ no frasco', 'liberta', 'nao', { luz: true, aceitador: true, codigo: 'o2_da_fotossintese_vem_do_co2' }),
    or('hill-7', 'cloroplastos isolados, mantidos no escuro, com um aceitador de eletrões e sem CO₂', 'nao', 'liberta', { luz: false, aceitador: true, codigo: 'o2_libertado_sem_luz' }),
    or('hill-8', 'tilacoides isolados (sem estroma), com luz mas sem aceitador de eletrões e sem CO₂', 'nao', 'liberta', { luz: true, aceitador: false, codigo: 'esqueceu_o_aceitador_de_eletroes' }),
    or('hill-9', 'uma suspensão de cloroplastos às escuras, com um aceitador de eletrões e com CO₂', 'nao', 'liberta', { luz: false, aceitador: true, codigo: 'o2_libertado_sem_luz' }),
    or('hill-10', 'tilacoides isolados (sem estroma), expostos à luz e sem aceitador de eletrões', 'nao', 'liberta', { luz: true, aceitador: false, codigo: 'esqueceu_o_aceitador_de_eletroes' }),
    or('hill-11', 'cloroplastos isolados, sem iluminação, com aceitador artificial de eletrões', 'nao', 'liberta', { luz: false, aceitador: true, codigo: 'o2_libertado_sem_luz' }),
    or('hill-12', 'tilacoides de espinafre (sem estroma), com luz e sem nenhum aceitador de eletrões', 'nao', 'liberta', { luz: true, aceitador: false, codigo: 'esqueceu_o_aceitador_de_eletroes' }),
  ];
  const CLAUSULA_ORIGEM = {
    o2: 'o ¹⁸O aparece no O₂ libertado', glicose: 'o ¹⁸O aparece na glicose e na água formada',
    liberta: 'liberta-se O₂', nao: 'não se liberta O₂',
  };
  const EXPLICA_ORIGEM = {
    o2: 'O O₂ vem da água: na fotólise a água é dividida e o seu oxigénio sai como O₂. Por isso, com H₂¹⁸O, o ¹⁸O aparece no O₂ libertado.',
    glicose: 'O oxigénio do CO₂ passa para a glicose e para a água formada na fase química (6 CO₂ + 12 H₂O → C₆H₁₂O₆ + 6 O₂ + 6 H₂O), e o O₂ vem da água, não do CO₂. Por isso, com C¹⁸O₂, o ¹⁸O aparece na glicose e na água formada, e não no O₂.',
    liberta: 'Na reação de Hill, os cloroplastos ou tilacoides isolados libertam O₂ com luz e um aceitador de eletrões, mesmo sem CO₂: o O₂ vem da água (fotólise), por isso não precisa do CO₂.',
    nao: 'Sem luz não há fotólise; sem aceitador, os eletrões libertados não têm para onde ir: os tilacoides isolados não têm estroma nem NADP⁺ (o aceitador natural de eletrões), por isso, sem um aceitador adicionado, não se liberta O₂.',
  };
  registarGrelha({
    subtema: 'fotossintese', tipo: 'origem', nome: 'Origem do O₂ e experiências (¹⁸O e reação de Hill)', contextos: ['marcador', 'hill'],
    situacoes: (ctx) => (ctx === 'marcador' ? MARCADOR : HILL),
    criterio: (ctx) => (ctx === 'marcador'
      ? { passo: 'Lembrar de onde vem o O₂', porque: 'O O₂ da fotossíntese vem da **água**, na fotólise. O oxigénio do **CO₂** passa para a glicose e para a água formada na fase química: 6 CO₂ + 12 H₂O → C₆H₁₂O₆ + 6 O₂ + 6 H₂O.' }
      : { passo: 'Lembrar a reação de Hill', porque: 'Na **reação de Hill**, cloroplastos ou tilacoides isolados, com luz e um aceitador de eletrões (que faz o papel do NADP⁺, o aceitador natural), libertam O₂ sem CO₂: o O₂ vem da água. Sem luz não há fotólise, e tilacoides isolados, sem estroma nem NADP⁺, só libertam O₂ se houver um aceitador de eletrões.' }),
    explica: (ctx, s) => EXPLICA_ORIGEM[s.certo],
    enunciado2: (ctx, s1, s2) => (ctx === 'marcador'
      ? 'Em duas experiências com oxigénio marcado (¹⁸O), usam-se, no primeiro caso, ' + s1.texto + '. No segundo, usam-se ' + s2.texto + '. Depois de algum tempo, onde se encontra o ¹⁸O em cada caso?'
      : 'Estudam-se duas amostras. A primeira é ' + s1.texto + '; a segunda é ' + s2.texto + '. O que acontece ao O₂ em cada uma?'),
    enunciado1: (ctx, s) => (ctx === 'marcador' ? 'Numa experiência com oxigénio marcado (¹⁸O), usam-se ' + s.texto + '. Depois de algum tempo, onde se encontra o ¹⁸O? ' : 'Estuda-se uma amostra: ' + s.texto + '. '),
    clausula: (ctx, v) => CLAUSULA_ORIGEM[v],
    codigos: { 'o2>glicose': 'marcador_da_agua_na_glicose', 'glicose>o2': 'o2_da_fotossintese_vem_do_co2' },
    duplo: (ctx) => (ctx === 'marcador' ? 'errou_as_duas_experiencias' : 'errou_as_duas_amostras_de_cloroplastos'),
    verificar: (ctx, s) => (ctx === 'marcador' ? (s.marcado === 'agua' ? 'o2' : 'glicose') : (s.luz && s.aceitador ? 'liberta' : 'nao')),
    passoVer: (ctx) => (ctx === 'marcador' ? 'Ver que composto está marcado' : 'Ver se há luz e aceitador de eletrões'),
    calc: (ctx, s) => (ctx === 'marcador' ? txt(s.marcado === 'agua' ? 'água marcada' : 'CO2 marcado') + ' \\Rightarrow ' + txt(s.marcado === 'agua' ? 'no O2 libertado' : 'na glicose e na água')
      : txt((s.luz ? 'com luz' : 'sem luz') + ', ' + (s.aceitador ? 'com aceitador' : 'sem aceitador')) + ' \\Rightarrow ' + txt(s.luz && s.aceitador ? 'liberta O2' : 'não liberta O2')),
  });
  // (os códigos do hill saem de cada situação: s.codigo; os do marcador, da tabela)

  // ---------------------------------------------------------------- fator limitante (modelo de Blackman)
  // Cada cenário dá a luz, o teor de CO₂ e a temperatura de uma folha, e o resultado de aumentar só um fator de cada vez:
  // o fator limitante é o único cujo aumento faz subir a taxa (Manual.biologia.taxaFotossintese). O certo vem de
  // Manual.biologia.fatorLimitante; a temperatura ótima (30 °C) nunca é «o fator limitante». Unidades arbitrárias.
  const NOME_FATOR = { luz: 'a luz', co2: 'o CO₂', temperatura: 'a temperatura' };
  let cacheLimitante = null;
  // Limite de cada fator no modelo de Blackman (a taxa que esse fator, sozinho, permitiria): luz = alfa × luz; CO₂ = kCo2 × teor;
  // temperatura = kTemp × (1 − ((T − tÓtima) / larguraT)²). A taxa é o menor dos três (Manual.biologia.taxaFotossintese).
  function limitesDe(c) {
    const F = DB().fatoresFotossintese;
    return {
      luz: Math.round(F.alfa * c.luz * 10) / 10,
      co2: Math.round(F.kCo2 * c.co2 * 10) / 10,
      temperatura: Math.round(F.kTemp * Math.max(0, 1 - ((c.temperatura - F.tOtima) / F.larguraT) ** 2) * 10) / 10,
    };
  }
  function situacoesLimitante() {
    if (cacheLimitante) return cacheLimitante;
    const F = DB().fatoresFotossintese;
    const f = sit(FONTE_FOT);
    // 36 cenários (12 para cada fator limitante) escolhidos para que nenhum nível isolado de luz, de CO₂ ou de temperatura denuncie o
    // limitante: em cada nível, os três fatores aparecem quase em partes iguais (o adivinho por um só atributo fica abaixo dos limites).
    // [luz, CO₂, temperatura, fator errado da opção falsa]: cada par (certo, errado) tem 6 cenários, para que a amostragem seja uniforme e o errado também se reparta por igual em cada nível.
    const GRELHA = [
      [60, 0.08, 25, 'c'], [60, 0.1, 40, 'c'], [60, 0.08, 35, 'c'], [40, 0.1, 45, 'c'], [40, 0.06, 30, 'c'], [40, 0.06, 40, 'c'],
      [50, 0.08, 45, 't'], [80, 0.1, 30, 't'], [40, 0.06, 20, 't'], [70, 0.1, 35, 't'], [40, 0.06, 15, 't'], [50, 0.08, 15, 't'],
      [40, 0.04, 40, 'l'], [70, 0.08, 35, 'l'], [80, 0.06, 45, 'l'], [60, 0.06, 45, 'l'], [50, 0.04, 25, 'l'], [60, 0.06, 15, 'l'],
      [90, 0.08, 40, 't'], [60, 0.04, 15, 't'], [80, 0.08, 20, 't'], [90, 0.08, 30, 't'], [40, 0.04, 30, 't'], [90, 0.06, 35, 't'],
      [60, 0.08, 45, 'l'], [60, 0.06, 10, 'l'], [70, 0.08, 15, 'l'], [90, 0.1, 35, 'l'], [80, 0.1, 40, 'l'], [50, 0.06, 10, 'l'],
      [80, 0.08, 45, 'c'], [40, 0.04, 10, 'c'], [90, 0.1, 20, 'c'], [90, 0.1, 40, 'c'], [50, 0.04, 10, 'c'], [60, 0.08, 15, 'c'],
    ];
    const ABR = { l: 'luz', c: 'co2', t: 'temperatura' };
    const escolhidos = GRELHA.map(([luz, co2, temperatura, e]) => {
      const base = { luz, co2, temperatura };
      const l = limitesDe(base);
      const v = Object.values(l).sort((x, y) => x - y);
      const certo = Bio().fatorLimitante(base);
      if (v[1] - v[0] < 4 || l[certo] !== v[0] || (temperatura === F.tOtima && certo === 'temperatura') || ABR[e] === certo) throw new Error('cenário do fator limitante inválido: ' + JSON.stringify(base));
      return { base, l, certo, errado: ABR[e] };
    });
    const r = escolhidos.map((c, i) => {
      const { base, l, certo, errado } = c;
      const texto = 'uma folha com luz ' + base.luz + ', CO₂ a ' + dec(base.co2) + ' % e ' + base.temperatura + ' °C. Nestas condições, a luz permitiria, sozinha, uma taxa de '
        + dec(l.luz) + '; o CO₂, de ' + dec(l.co2) + '; e a temperatura, de ' + dec(l.temperatura);
      return f('luz' + base.luz + '-co2' + String(base.co2).replace('.', '') + '-t' + base.temperatura, texto, certo, errado, Object.assign({ base, l }, certo === 'co2' && errado === 'temperatura' && base.temperatura !== F.tOtima ? { codigo: 'temperatura_como_limitante_com_pouco_co2' } : {}));
    });
    return (cacheLimitante = r);
  }
  const EXPLICA_LIMITANTE = {
    luz: () => 'O menor dos limites é o da luz: é a luz que limita (o troço inicial da curva, a subir).',
    co2: (s) => 'O menor dos limites é o do CO₂: é o CO₂ que limita, e a luz já não limita (patamar). ' + (s.base.temperatura === DB().fatoresFotossintese.tOtima
      ? 'A temperatura ótima do modelo não é o fator limitante.'
      : 'A ' + s.base.temperatura + ' °C a temperatura está longe da ótima, mas o seu limite (' + dec(s.l.temperatura) + ' u.a.) é maior do que o do CO₂ (' + dec(s.l.co2) + ' u.a.).'),
    temperatura: () => 'O menor dos limites é o da temperatura: é a temperatura que limita, por estar longe da ótima (' + DB().fatoresFotossintese.tOtima + ' °C).',
  };
  registarGrelha({
    subtema: 'fotossintese', tipo: 'limitante', nome: 'Fator limitante da fotossíntese (modelo)',
    situacoes: () => situacoesLimitante(),
    criterio: () => ({ passo: 'Lembrar o fator limitante', porque: 'A taxa de fotossíntese depende da **luz**, do **CO₂** e da **temperatura**. O fator limitante é o que está mais longe do valor necessário: aproximá-lo desse valor (mais luz ou CO₂; temperatura mais perto da ótima) faz subir a taxa. No modelo (unidades arbitrárias, não são medições), a taxa é o menor dos limites de cada fator, e o fator limitante é o que dá esse menor limite. À temperatura ótima de ' + DB().fatoresFotossintese.tOtima + ' °C, a temperatura não limita.' }),
    explica: (ctx, s) => EXPLICA_LIMITANTE[s.certo](s),
    enunciado2: (ctx, s1, s2) => 'Num modelo da fotossíntese (unidades arbitrárias), considera duas folhas. A primeira é ' + s1.texto + '. A segunda é ' + s2.texto + '. Que fator limita a taxa em cada folha?',
    enunciado1: (ctx, s) => 'Num modelo da fotossíntese (unidades arbitrárias), considera ' + s.texto + '. ',
    clausula: (ctx, v) => 'o fator limitante é ' + NOME_FATOR[v],
    codigos: {
      'luz>co2': 'co2_como_limitante_com_pouca_luz', 'luz>temperatura': 'temperatura_como_limitante_com_pouca_luz',
      'co2>temperatura': 'temperatura_otima_como_limitante', 'co2>luz': 'luz_como_limitante_no_patamar',
      'temperatura>co2': 'co2_como_limitante_com_temperatura_longe_da_otima', 'temperatura>luz': 'luz_como_limitante_no_patamar',
    },
    duplo: 'errou_os_dois_fatores_limitantes',
    figura: () => ({ id: 'bg-taxa-fotossintese', opcoes: { separador: 'fatores', comparar: 'co2', modo: 'so-ver' } }),
    verificar: (ctx, s) => {
      // o menor dos três limites mostrados no enunciado (por outro caminho que Manual.biologia.fatorLimitante)
      const ks = ['luz', 'co2', 'temperatura'].sort((x, y) => s.l[x] - s.l[y]);
      return s.l[ks[1]] - s.l[ks[0]] >= 4 ? ks[0] : null;
    },
    passoVer: () => 'Ver qual dos três limites é o menor',
    calc: (ctx, s) => txt('luz') + ' ' + A.tex(s.l.luz) + ',\\ ' + txt('CO2') + ' ' + A.tex(s.l.co2) + ',\\ ' + txt('temperatura') + ' ' + A.tex(s.l.temperatura) + ' \\Rightarrow ' + txt('o menor é ' + NOME_FATOR[s.certo].replace('CO₂', 'CO2')),
  });

  // ---------------------------------------------------------------- cor mais ou menos absorvida
  // Compara-se a absorção (ou, no espetro de ação, a eficácia) de dois comprimentos de onda de bandas diferentes, lidos nas curvas
  // do modelo (Manual.biologia.absorcao). As bandas são as de Manual.dadosBiologia.bandasCor: azul-violeta (400–500 nm), verde
  // (500–600 nm, inclui o amarelo) e vermelho (600–700 nm, inclui o laranja); cada enunciado diz a gama. A verificação lê os valores
  // nos pontos tabelados de Manual.dadosBiologia.espetros. O espetro de ação mede a eficácia de cada cor, e não a absorção.
  const PIG_COR = { clorofilaA: 'pela clorofila a', clorofilaB: 'pela clorofila b', carotenoides: 'pelos carotenoides' };
  const bandaDe = (nm) => DB().bandasCor.find((b) => nm >= b.de && nm <= b.ate).nome;
  const sublinhado = (t) => t.replace('-', '_');
  // Erro: se a luz errada está noutra banda, o código diz a banda (tomada pela mais ou pela menos absorvida, ou eficaz); se está na
  // mesma banda, trocou os dois comprimentos de onda (lê-se o pico da curva).
  const codigoCor = (pig, sentido, certoNm, eNm) => {
    const banda = bandaDe(eNm);
    if (banda === bandaDe(certoNm)) return 'trocou_os_comprimentos_de_onda_da_mesma_banda';
    if (pig === 'acao') return sublinhado(banda) + '_como_banda_' + (sentido === 'mais' ? 'mais' : 'menos') + '_eficaz';
    return sublinhado(banda) + (sentido === 'mais' ? '_como_banda_mais_absorvida' : '_como_menos_absorvida');
  };
  // Pares de comprimentos de onda: poucos de bandas diferentes e sobretudo da mesma banda, em que a resposta depende do pico da curva
  // (o que não se adivinha pela banda). Em cada tipo de par (AA, AR, RR), metade ganha o comprimento mais curto e metade o mais longo.
  let cacheCor = null;
  function situacoesCor() {
    if (cacheCor) return cacheCor;
    const cr = sit(FONTE_FOT);
    const r = [];
    const NM = [];
    for (let n = 410; n <= 690; n += 10) if (n !== 500 && n !== 600) NM.push(n);
    const letra = { 'azul-violeta': 'A', verde: 'V', vermelho: 'R' };
    const tipo = (n1, n2) => letra[bandaDe(n1)] + letra[bandaDe(n2)];
    const espalha = (l, k) => (l.length <= k ? l : Array.from({ length: k }, (_, i) => l[Math.floor(((i + 0.5) * l.length) / k)]));
    for (const pig of ['clorofilaA', 'clorofilaB', 'carotenoides', 'acao']) {
      const celulas = {};
      for (const n1 of NM) for (const n2 of NM) {
        if (n1 >= n2) continue;
        const d = Bio().absorcao(pig, n1) - Bio().absorcao(pig, n2);
        if (Math.abs(d) < 0.15) continue;
        const t = tipo(n1, n2);
        if (!['AA', 'AR', 'RR'].includes(t)) continue;
        ((celulas[t] = celulas[t] || { c: [], l: [] })[d > 0 ? 'c' : 'l']).push([n1, n2]);
      }
      const pares = [];
      for (const [t, g] of Object.entries(celulas)) {
        const k = pig === 'carotenoides' ? (t === 'AA' ? 3 : 2) : 2;
        pares.push(...espalha(g.c, k), ...espalha(g.l, k));
      }
      pares.forEach(([n1, n2], i) => {
        for (const sentido of ['mais', 'menos']) {
          const maior = Bio().absorcao(pig, n1) > Bio().absorcao(pig, n2) ? n1 : n2;
          const menor = maior === n1 ? n2 : n1;
          const certo = sentido === 'mais' ? maior : menor;
          const errado = sentido === 'mais' ? menor : maior;
          const [x, y] = (i % 2 ? [n2, n1] : [n1, n2]);
          const quanto = pig === 'acao' ? 'é ' + sentido + ' eficaz na fotossíntese (o espetro de ação mede a eficácia)' : 'é ' + sentido + ' absorvida ' + PIG_COR[pig];
          r.push(cr(pig + '-' + n1 + '-' + n2 + '-' + sentido, 'as luzes de ' + x + ' nm e de ' + y + ' nm, e pergunta-se qual delas ' + quanto,
            certo === n1 ? 'curto' : 'longo', certo === n1 ? 'longo' : 'curto', { pigmento: pig, sentido, nm: [n1, n2], certoNm: certo, codigo: codigoCor(pig, sentido, certo, errado) }));
        }
      });
    }
    cacheCor = r;
    return cacheCor;
  }
  const textoBandas = () => {
    const l = DB().bandasCor.map((b) => b.nome + ' (' + b.de + '–' + b.ate + ' nm' + (b.nome === 'verde' ? ', que inclui o amarelo' : b.nome === 'vermelho' ? ', que inclui o laranja' : '') + ')');
    return l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1];
  };
  const cabecalhoCor = () => 'Nas curvas do modelo (esquema), as bandas de cor são ' + textoBandas() + '. ';
  // o valor lido diretamente nos pontos tabelados (de 10 em 10 nm)
  const lido = (pig, nm) => DB().espetros[pig][DB().espetros.nm.indexOf(nm)];
  const certoCor = (s) => {
    const [n1, n2] = s.nm;
    const maior = lido(s.pigmento, n1) > lido(s.pigmento, n2) ? n1 : n2;
    const menor = maior === n1 ? n2 : n1;
    return (s.sentido === 'mais' ? maior : menor) === n1 ? 'curto' : 'longo';
  };
  const explicaCor = (s) => {
    const [n1, n2] = s.nm;
    const v = (nm) => dec(Math.round(lido(s.pigmento, nm) * 100) / 100);
    const quem = s.pigmento === 'acao' ? 'eficácia relativa' : 'absorção relativa';
    return 'Na curva do modelo, a ' + quem + ' é ' + v(n1) + ' a ' + n1 + ' nm (banda ' + bandaDe(n1) + ') e ' + v(n2) + ' a ' + n2 + ' nm (banda ' + bandaDe(n2) + '), por isso a luz de ' + s.certoNm + ' nm é a ' + s.sentido + (s.pigmento === 'acao' ? ' eficaz.' : ' absorvida.');
  };
  registarGrelha({
    subtema: 'fotossintese', tipo: 'cor', nome: 'Cor mais ou menos absorvida pelos pigmentos (modelo)',
    situacoes: () => situacoesCor(),
    criterio: () => ({ passo: 'Ler as curvas do modelo', porque: 'As clorofilas absorvem sobretudo o azul-violeta e o vermelho, e os carotenoides sobretudo o azul-violeta; em média, no conjunto dos pigmentos, o verde é a banda menos absorvida; o espetro de ação mede a eficácia de cada cor. A folha reflete o verde, por isso parece-nos verde; a eficácia na fotossíntese não é a absorção. As curvas são um modelo, não medições.' }),
    explica: (ctx, s) => explicaCor(s),
    enunciado2: (ctx, s1, s2) => cabecalhoCor() + 'No primeiro caso, considera ' + s1.texto + '. No segundo, considera ' + s2.texto + '. Em cada caso, a luz pedida é a de menor ou a de maior comprimento de onda?',
    enunciado1: (ctx, s) => cabecalhoCor() + 'Considera ' + s.texto + '. ',
    clausula: (ctx, v) => 'é a luz de ' + (v === 'curto' ? 'menor' : 'maior') + ' comprimento de onda',
    codigos: {},
    duplo: 'errou_as_duas_luzes',
    figura: () => ({ id: 'bg-taxa-fotossintese', opcoes: { separador: 'espetro', modo: 'so-ver' } }),
    verificar: (ctx, s) => certoCor(s),
    passoVer: () => 'Ler os dois valores nos pontos tabelados do espetro',
    calc: (ctx, s) => txt(s.nm[0] + ' nm') + ' \\rightarrow ' + A.tex(Math.round(lido(s.pigmento, s.nm[0]) * 100) / 100) + ',\\ ' + txt(s.nm[1] + ' nm') + ' \\rightarrow ' + A.tex(Math.round(lido(s.pigmento, s.nm[1]) * 100) / 100) + ' \\Rightarrow ' + txt(certoCor(s) === 'curto' ? 'a de menor comprimento de onda' : 'a de maior comprimento de onda'),
  });

  // ---------------------------------------------------------------- fotossíntese ou quimiossíntese
  // seres: o ser faz fotossíntese (energia da luz) ou quimiossíntese (energia da oxidação de substâncias inorgânicas, sem luz).
  // afirmacoes: a característica é própria de um dos processos ou comum aos dois (ambos fixam CO₂ e formam matéria orgânica).
  // energia: 'luz' | 'oxidacao' (seres); em afirmacoes, propria: 'foto' | 'quimio' | 'ambas'.
  const qm = sit(FONTE_FOT);
  const SERES = [
    qm('cianobacteria', 'uma cianobactéria que vive à superfície da água e recebe a luz do sol', 'foto', 'quimio', { energia: 'luz' }),
    qm('alga-poca', 'uma alga verde numa poça de maré, exposta ao sol durante o dia', 'foto', 'quimio', { energia: 'luz' }),
    qm('sobreiro', 'o sobreiro (Quercus suber) de uma encosta exposto à luz direta durante o dia', 'foto', 'quimio', { energia: 'luz' }),
    qm('fitoplancton', 'algas unicelulares do fitoplâncton dos oceanos na camada iluminada da água', 'foto', 'quimio', { energia: 'luz' }),
    qm('alga-vermelha', 'uma alga vermelha (Rhodophyta) numa rocha do litoral coberta pela água na maré cheia', 'foto', 'quimio', { energia: 'luz' }),
    qm('erva-prado', 'uma erva do prado que cresce em dias soalheiros de primavera', 'foto', 'quimio', { energia: 'luz' }),
    qm('bacterias-fonte', 'bactérias que oxidam o H₂S numa fonte hidrotermal', 'quimio', 'foto', { energia: 'oxidacao' }),
    qm('bacterias-nitrificantes', 'microrganismos do solo que oxidam o amoníaco (NH₃) a nitrito', 'quimio', 'foto', { energia: 'oxidacao' }),
    qm('bacterias-ferro', 'microrganismos que oxidam o ferro (Fe²⁺) da água de uma mina escura', 'quimio', 'foto', { energia: 'oxidacao' }),
    qm('arqueias-h2', 'arqueias que oxidam o hidrogénio (H₂) para fixar o CO₂ em águas profundas', 'quimio', 'foto', { energia: 'oxidacao' }),
    qm('bacterias-gruta', 'seres unicelulares que oxidam compostos de enxofre das rochas de uma gruta sem luz', 'quimio', 'foto', { energia: 'oxidacao' }),
    qm('simbiontes-verme', 'bactérias que vivem em vermes do fundo do mar e oxidam o H₂S', 'quimio', 'foto', { energia: 'oxidacao' }),
  ];
  const AFIRMACOES = [
    qm('fotolise', 'faz a fotólise da água e liberta O₂', 'foto', 'quimio', { propria: 'foto' }),
    qm('clorofilas', 'usa clorofilas para absorver a energia da luz', 'foto', 'ambas', { propria: 'foto' }),
    qm('fase-fotoquimica', 'tem uma fase fotoquímica, nos tilacoides', 'foto', 'quimio', { propria: 'foto' }),
    qm('energia-solar', 'a fonte de energia é a luz do sol', 'foto', 'ambas', { propria: 'foto' }),
    qm('oxidacao', 'a energia vem da oxidação de substâncias inorgânicas', 'quimio', 'foto', { propria: 'quimio' }),
    qm('sem-luz', 'pode ocorrer em locais onde nunca chega luz', 'quimio', 'ambas', { propria: 'quimio' }),
    qm('sem-pigmentos', 'não usa pigmentos nem faz a fotólise da água', 'quimio', 'foto', { propria: 'quimio' }),
    qm('so-procariotas', 'é feita só por certas bactérias e arqueias', 'quimio', 'ambas', { propria: 'quimio' }),
    qm('fixa-co2', 'fixa o CO₂ da atmosfera ou da água em matéria orgânica', 'ambas', 'foto', { propria: 'ambas' }),
    qm('materia-organica', 'o produto final é matéria orgânica, como a glicose', 'ambas', 'quimio', { propria: 'ambas' }),
    qm('autotrofia', 'é um processo de nutrição autotrófica', 'ambas', 'foto', { propria: 'ambas' }),
    qm('biomassa', 'forma biomassa que alimenta os consumidores', 'ambas', 'quimio', { propria: 'ambas' }),
  ];
  const CLAUSULA_QUIMIO = {
    seres: { foto: 'faz-se fotossíntese', quimio: 'faz-se quimiossíntese' },
    afirmacoes: { foto: 'a característica é própria da fotossíntese', quimio: 'a característica é própria da quimiossíntese', ambas: 'a característica é comum aos dois processos' },
  };
  const EXPLICA_QUIMIO = {
    foto: 'A energia vem da luz, absorvida por pigmentos (clorofilas), e há fotólise da água: é fotossíntese. Os seres são plantas, algas e cianobactérias.',
    quimio: 'A energia vem da oxidação de substâncias inorgânicas (como o H₂S ou o NH₃), sem luz e sem pigmentos fotossintéticos nem fotólise da água: é quimiossíntese. Os seres são certas bactérias e arqueias.',
    ambas: 'Os dois processos são autotróficos: fixam o CO₂ em matéria orgânica (como a glicose) e formam a biomassa que sustenta os consumidores. O que muda é a fonte de energia.',
  };
  registarGrelha({
    subtema: 'fotossintese', tipo: 'quimiossintese', nome: 'Fotossíntese ou quimiossíntese (seres e afirmações)', contextos: ['seres', 'afirmacoes'],
    situacoes: (ctx) => (ctx === 'seres' ? SERES : AFIRMACOES),
    criterio: () => ({ passo: 'Comparar os dois processos', porque: 'Na **fotossíntese** a energia vem da luz (há pigmentos e fotólise da água, e liberta-se O₂); na **quimiossíntese** vem da oxidação de substâncias inorgânicas (como o H₂S ou o NH₃), sem luz. Os dois fixam o CO₂ e formam matéria orgânica (glicose).' }),
    explica: (ctx, s) => EXPLICA_QUIMIO[s.certo],
    enunciado2: (ctx, s1, s2) => (ctx === 'seres'
      ? 'Considera dois casos. No primeiro, estuda-se ' + s1.texto + '; no segundo, estuda-se ' + s2.texto + '. Que processo autotrófico faz cada um?'
      : 'Considera duas características de processos autotróficos. A primeira é «' + s1.texto + '»; a segunda é «' + s2.texto + '». A que processo corresponde cada uma?'),
    enunciado1: (ctx, s) => (ctx === 'seres' ? 'Considera este caso: ' + s.texto + '. ' : 'Considera esta característica de um processo autotrófico: «' + s.texto + '». '),
    clausula: (ctx, v) => CLAUSULA_QUIMIO[ctx][v],
    codigos: {
      'foto>quimio': 'fotossintese_como_quimiossintese', 'quimio>foto': 'quimiossintese_como_fotossintese',
      'foto>ambas': 'propria_da_fotossintese_como_comum', 'ambas>foto': 'comum_como_propria_da_fotossintese',
      'quimio>ambas': 'propria_da_quimiossintese_como_comum', 'ambas>quimio': 'comum_como_propria_da_quimiossintese',
    },
    duplo: (ctx) => (ctx === 'seres' ? 'errou_os_dois_processos' : 'errou_as_duas_caracteristicas'),
    verificar: (ctx, s) => (ctx === 'seres' ? (s.energia === 'luz' ? 'foto' : 'quimio') : s.propria),
    passoVer: (ctx) => (ctx === 'seres' ? 'Ver a fonte de energia' : 'Ver se a característica é própria de um processo ou comum'),
    calc: (ctx, s) => (ctx === 'seres' ? txt(s.energia === 'luz' ? 'energia da luz' : 'energia da oxidação') + ' \\Rightarrow ' + txt(s.energia === 'luz' ? 'fotossíntese' : 'quimiossíntese')
      : txt(s.id.replace(/-/g, ' ')) + ' \\Rightarrow ' + txt({ foto: 'própria da fotossíntese', quimio: 'própria da quimiossíntese', ambas: 'comum aos dois' }[s.propria])),
  });
})();
