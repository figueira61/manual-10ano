globalThis.Manual = globalThis.Manual || {};

// Geradores de Biologia e Geologia — Geologia, tema «Estrutura e dinâmica da geosfera» (conteudos/bg/geosfera.js).
// Subtemas: vulcanismo, sismologia, estrutura-interna (ids <subtema>-<tipo>).
//
// Dois tipos de gerador (spec §7):
// - numéricos (distância epicentral e magnitude), com valores só de Manual.dadosGeologia e cálculos de Manual.geologia;
// - de corpus (e as zonas de sombra, com ângulos sorteados), com a fonte de verdade de cada situação (campo certo) e os
//   atributos de que a verificação independente (regra 5) deduz a resposta por outro caminho: a rocha ou o teor de
//   sílica (lavas), os registos escritos e os sinais de magma (estado), a classificação do Global Volcanism Program
//   (contexto tectónico), a saída de magma (primário ou secundário), a grandeza medida (magnitude ou intensidade), o
//   movimento ou a ordem de chegada (ondas), a profundidade (Manual.geologia.descontinuidadeDe), o comportamento ou a
//   composição (camadas) e a origem do material estudado (métodos).
//
// Sismos (spec §9.1): o epicentro usa só a dromocrónica global, com o S–P em minutos; a magnitude usa só o nomograma
// local, com o S–P em segundos e A em mm. Os dois modelos nunca se misturam no mesmo item. Sem logaritmos (spec §9.2):
// a magnitude lê-se no nomograma (±0,2) e as comparações usam ΔM inteiro (1–3). A fórmula do nomograma
// (Manual.dadosGeologia.fontes.nomogramaFormula) nunca se mostra; serve só para verificar a leitura.
//
// Regra 18 (não se adivinha pela forma). As opções de escolha são sempre um conjunto que não depende de qual é a certa:
// - grelha 2 × 2 de duas situações binárias: cada situação tem o valor certo e a sua confusão típica (campo errado). As
//   confusões formam famílias (pares de valores, p. ex. ativo/adormecido e adormecido/extinto); sorteia-se a família, depois
//   o sentido (qual dos dois é o certo) e só depois a situação. Assim, quem vê só as opções (que mostram a família) não
//   sabe qual é a certa: cada uma das 4 é a certa com a mesma probabilidade;
// - um vocabulário fixo de 4 (ondas P, S, L, R), com as respostas equilibradas no corpus.
// Os textos dos enunciados não usam as palavras das opções (eco do enunciado).
// Manual.dadosGeologia e Manual.geologia só são lidos dentro de gerar (carregam depois deste ficheiro).
(function () {
  const G = Manual.geradores;
  const A = G.ajudas;
  const Geo = () => Manual.geologia;
  const D = () => Manual.dadosGeologia;
  const inteiro = (rng, a, b) => Manual.aleatorio.inteiro(rng, a, b);
  const escolher = (rng, l) => l[inteiro(rng, 0, l.length - 1)];
  const tentar = (construir) => A.tentar(construir, 'geosfera');
  const maiuscula = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  const txt = (s) => '\\text{' + s + '}';
  const dec = (x) => String(x).replace('.', ',');
  // inteiros com espaço nos milhares a partir de 10 000 (como no texto da página)
  const milhares = (v) => (Math.abs(v) >= 10000 ? String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : String(v));
  const numTxt = (v) => (Number.isInteger(v) ? milhares(v) : dec(v));
  const ORD = ['primeiro', 'segundo'];
  const ORDF = ['primeira', 'segunda'];

  function registar(def) {
    return G.registar(Object.assign({ disciplina: 'bg', tema: 'geosfera', id: def.subtema + '-' + def.tipo, codigos: CODIGOS }, def));
  }

  // Todos os códigos de erro deste ficheiro (a leitura estática dos testes de códigos e do snapshot do painel só vê
  // «codigo: '…'»; muitos códigos daqui são escolhidos em tabelas). Os marcados * já existiam no banco do mini-quiz
  // (conteudos/bg/geosfera.js e geologia-metodos.js), com o mesmo significado.
  const CODIGOS = [
    // vulcanismo
    { codigo: 'lava_basica_como_viscosa' }, { codigo: 'lava_acida_como_fluida' }, { codigo: 'trocou_as_duas_lavas' },
    { codigo: 'ativo_como_adormecido' }, { codigo: 'adormecido_como_ativo' }, { codigo: 'adormecido_como_extinto' }, { codigo: 'extinto_como_adormecido' }, { codigo: 'errou_os_dois_vulcoes' },
    { codigo: 'ponto_quente_como_limite_divergente' }, { codigo: 'limite_divergente_como_ponto_quente' }, { codigo: 'subduccao_como_ponto_quente' }, { codigo: 'ponto_quente_como_subduccao' }, { codigo: 'errou_os_dois_contextos' },
    { codigo: 'primario_como_secundario' }, { codigo: 'secundario_como_primario' }, { codigo: 'trocou_primario_com_secundario' },
    // sismologia
    { codigo: 'nao_interpolou' }, { codigo: 'leu_minutos_e_segundos_como_decimal' }, { codigo: 'subtraiu_os_segundos_ao_contrario' },
    { codigo: 'trocou_as_escalas_do_nomograma' }, { codigo: 'usou_o_fator_da_energia' }, { codigo: 'multiplicou_10_pela_diferenca' }, { codigo: 'usou_o_fator_da_amplitude' }, { codigo: 'multiplicou_32_pela_diferenca' },
    { codigo: 'intensidade_como_magnitude' }, { codigo: 'magnitude_como_intensidade' }, { codigo: 'confundiu_intensidade_com_magnitude' },
    { codigo: 'trocou_ondas_p_com_s' }, { codigo: 'trocou_ondas_l_com_r' }, { codigo: 'tomou_por_ondas_p' }, { codigo: 'tomou_por_ondas_s' }, { codigo: 'tomou_por_ondas_l' }, { codigo: 'tomou_por_ondas_r' }, { codigo: 'nao_reconheceu_o_tipo_de_onda' },
    // estrutura interna
    { codigo: 'trocou_gutenberg_com_mohorovicic' }, { codigo: 'trocou_gutenberg_com_lehmann' }, { codigo: 'errou_as_duas_descontinuidades' },
    { codigo: 'ignorou_a_zona_de_sombra' }, { codigo: 'esqueceu_que_as_p_voltam_a_chegar' }, { codigo: 'ondas_s_alem_da_sombra_das_s' }, { codigo: 'negou_as_ondas_s_antes_da_sombra' }, { codigo: 'errou_as_duas_estacoes' },
    { codigo: 'confundiu_litosfera_com_crosta' }, { codigo: 'trocou_litosfera_com_astenosfera' }, { codigo: 'trocou_astenosfera_com_mesosfera' }, { codigo: 'trocou_nucleo_externo_com_interno' }, { codigo: 'errou_as_duas_camadas' },
    { codigo: 'direto_como_indireto' }, { codigo: 'indireto_como_direto' }, { codigo: 'trocou_metodo_direto_com_indireto' },
  ].map((c) => c.codigo);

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
    const afirma = verdadeira ? s.certo : (cfg.falso ? cfg.falso(rng, s) : s.errado);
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

  // Gerador de duas situações (escolha: grelha 2 × 2) e de uma (V/F). o:
  //   situacoes(ctx) → corpus; sortear(rng, ctx) e situacao(ctx, id) (opcionais, para situações geradas);
  //   criterio(ctx) → 1.º passo da resolução; explica(ctx, s) → porquê do valor certo; enunciado2(ctx, s1, s2);
  //   enunciado1(ctx, s) e frase(ctx, s, v) → V/F; molde(ctx, a, b) → texto da opção; parte(ctx, k, s) → erro na situação k;
  //   codigo(ctx, s) → código do erro numa situação; duplo → código do erro nas duas (se os códigos forem diferentes);
  //   verificar(ctx, s) → valor pelo método independente; calc(ctx, s) e passoVer(ctx) → verificação; esquema(ctx, s).
  function registarGrelha(o) {
    const sortear = o.sortear || ((rng, ctx) => porFamilia(rng, o.situacoes(ctx)));
    const achar = o.situacao || ((ctx, id) => o.situacoes(ctx).find((e) => e.id === id));
    const def = registar({
      subtema: o.subtema, tipo: o.tipo, nome: o.nome, formatos: ['escolha', 'vf'], contextos: o.contextos, rotulos: o.rotulos,
      gerar(semente, { formato, contexto, rng }) {
        const ctx = contexto;
        return tentar(() => {
          if (formato === 'vf') {
            const s = sortear(rng, ctx);
            const ex = {
              enunciado: o.enunciado1(ctx, s),
              resolucao: [o.criterio(ctx), { passo: 'Aplicar a este caso', porque: o.explica(ctx, s) }],
              dados: { contexto: ctx },
              verificacao: { passo: o.passoVer(ctx), calculo: o.calc(ctx, s) },
            };
            if (o.esquema) ex.esquema = o.esquema(ctx, s);
            if (o.dadosVf) Object.assign(ex.dados, o.dadosVf(s));
            return vfUma(rng, ex, s, {
              frase: (x, v) => o.frase(ctx, x, v),
              erroFalsa: (x) => ({ codigo: o.codigo(ctx, x), explicacao: o.explica(ctx, x) }),
              erroVerdadeira: (x) => ({ codigo: o.codigo(ctx, x), explicacao: respondeuFalso(o.explica(ctx, x)) }),
              verificar: (x) => o.verificar(ctx, x),
            });
          }
          const s1 = sortear(rng, ctx);
          let s2 = sortear(rng, ctx);
          for (let i = 0; i < 50 && s2.id === s1.id; i++) s2 = sortear(rng, ctx);
          if (s2.id === s1.id) return null;
          const ex = {
            enunciado: o.enunciado2(ctx, s1, s2),
            resolucao: [o.criterio(ctx), { passo: 'O ' + ORD[0] + ' caso', porque: o.explica(ctx, s1) }, { passo: 'O ' + ORD[1] + ' caso', porque: o.explica(ctx, s2) }],
            dados: { contexto: ctx, ids: [s1.id, s2.id] },
            verificacao: { passo: o.passoVer(ctx) + ', em cada caso', calculo: o.calc(ctx, s1) + ';\\ ' + o.calc(ctx, s2) },
          };
          if (o.esquema) ex.esquema = o.esquema(ctx, s1);
          if (o.dadosEscolha) Object.assign(ex.dados, o.dadosEscolha(s1, s2));
          return grelha(rng, ex, s1, s2, {
            texto: (a, b) => o.molde(ctx, a, b),
            parte: (k, s) => o.parte(ctx, k, s),
            codigo: (s) => o.codigo(ctx, s),
            codigoDuplo: (a, b) => (o.codigo(ctx, a) === o.codigo(ctx, b) ? o.codigo(ctx, a) : o.duplo),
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
        return p.opcoes[p.correta] === o.molde(ctx, v[0], v[1]);
      },
      limites(p) {
        const ctx = p.dados.contexto;
        const ids = p.dados.ids || [p.dados.id];
        return ids.every((id) => !!achar(ctx, id) && (!o.dentro || o.dentro(ctx, achar(ctx, id)))) && new Set(ids).size === ids.length;
      },
    });
    if (!o.sortear) {
      Object.defineProperty(def, 'corpus', {
        get: () => (o.contextos ? Object.fromEntries(o.contextos.map((c) => [c, o.situacoes(c)])) : o.situacoes(null)),
        enumerable: true,
      });
    }
    return def;
  }

  // ================================================================ vulcanismo
  // Fontes dos vulcões reais: Smithsonian Institution, Global Volcanism Program (volcano.si.edu), ficha de cada vulcão
  // (tipo de rocha dominante, contexto tectónico e erupções; consultada em 2026-12-01), e USGS Volcano Hazards Program
  // (volcanoes.usgs.gov) para os vulcões dos EUA. Os Açores seguem o IVAR/CIVISA e a página (conteudos/bg/geosfera.js).
  const GVP = 'Global Volcanism Program (volcano.si.edu), consultado em 2026-12-01';
  const USGS = 'USGS Volcano Hazards Program (volcanoes.usgs.gov) e ' + GVP;

  // ---------------------------------------------------------------- lavas: composição → atividade e edifício
  // Classe da lava pela rocha (classificação TAS da IUGS, Manual.dadosGeologia.fontes.lavas).
  const CLASSE_ROCHA = { basalto: 'básica', andesito: 'intermédia', dacito: 'ácida', 'riólito': 'ácida' };
  function classeSilica(v) {
    const L = D().lavas;
    if (v >= L.basica.sio2[0] && v < L.basica.sio2[1]) return 'básica';
    if (v >= L.intermedia.sio2[0] && v <= L.intermedia.sio2[1]) return 'intermédia';
    if (v > L.acida.sio2[0] && v <= L.acida.sio2[1]) return 'ácida';
    return null;
  }
  const ATIVIDADE = { 'básica': 'efusiva', 'ácida': 'explosiva' };
  const EDIFICIO = { 'básica': 'escudo', 'ácida': 'cone' };
  const ROTULO_EDIFICIO = { escudo: 'um vulcão em escudo', cone: 'um cone íngreme ou domo' };
  // Lavas sorteadas: teores de SiO₂ inteiros das básicas e das ácidas de Manual.dadosGeologia.lavas, a ≥ 2 pontos
  // percentuais dos limites com as intermédias (52 % e 63 %). As intermédias (atividade mista) ficam de fora da grelha
  // binária efusiva/explosiva.
  let cacheSilica = null;
  function lavasSilica() {
    if (cacheSilica) return cacheSilica;
    const L = D().lavas;
    const r = [];
    for (let v = L.basica.sio2[0]; v <= L.basica.sio2[1] - 2; v++) r.push({ id: 'sio2-' + v, texto: v + ' %', sio2: v, certo: 'efusiva', errado: 'explosiva' });
    for (let v = L.acida.sio2[0] + 2; v <= L.acida.sio2[1]; v++) r.push({ id: 'sio2-' + v, texto: v + ' %', sio2: v, certo: 'explosiva', errado: 'efusiva' });
    return (cacheSilica = r);
  }
  // Vulcões reais com lava básica (vulcões em escudo) ou ácida (cones íngremes e domos de lava). rocha: a rocha dominante
  // da ficha do GVP (fonte de verdade da composição); certo: o edifício.
  const VULCOES_LAVA = [
    { id: 'kilauea', nome: 'o Kilauea', texto: 'o Kilauea (Havai), de lavas basálticas, pobres em sílica', rocha: 'basalto', certo: 'escudo', fonte: USGS },
    { id: 'mauna-loa', nome: 'o Mauna Loa', texto: 'o Mauna Loa, uma das maiores montanhas da Terra em volume, de lavas basálticas, pobres em sílica', rocha: 'basalto', certo: 'escudo', fonte: USGS },
    { id: 'fournaise', nome: 'o Piton de la Fournaise', texto: 'o Piton de la Fournaise (Reunião), de lavas basálticas, pobres em sílica', rocha: 'basalto', certo: 'escudo', fonte: GVP },
    { id: 'fernandina', nome: 'a Fernandina', texto: 'a ilha Fernandina (Galápagos), de lavas basálticas, pobres em sílica', rocha: 'basalto', certo: 'escudo', fonte: GVP },
    { id: 'skjaldbreidur', nome: 'o Skjaldbreiður', texto: 'o Skjaldbreiður (Islândia), feito de escoadas basálticas, pobres em sílica', rocha: 'basalto', certo: 'escudo', fonte: GVP },
    { id: 'santa-helena', nome: 'o monte Santa Helena', texto: 'o monte Santa Helena (EUA), de lavas dacíticas, ricas em sílica', rocha: 'dacito', certo: 'cone', fonte: USGS },
    { id: 'pinatubo', nome: 'o Pinatubo', texto: 'o Pinatubo (Filipinas), de lavas dacíticas, ricas em sílica', rocha: 'dacito', certo: 'cone', fonte: GVP },
    { id: 'unzen', nome: 'o Unzen', texto: 'o Unzen (Japão), de lavas dacíticas, ricas em sílica', rocha: 'dacito', certo: 'cone', fonte: GVP },
    { id: 'chaiten', nome: 'o Chaitén', texto: 'o Chaitén (Chile), de lavas riolíticas, muito ricas em sílica', rocha: 'riólito', certo: 'cone', fonte: GVP },
    { id: 'lassen', nome: 'o Lassen Peak', texto: 'o Lassen Peak (EUA), de lavas dacíticas, ricas em sílica', rocha: 'dacito', certo: 'cone', fonte: USGS },
    { id: 'novarupta', nome: 'o Novarupta', texto: 'o Novarupta (Alasca), de lavas riolíticas, muito ricas em sílica', rocha: 'riólito', certo: 'cone', fonte: USGS },
  ];
  for (const s of VULCOES_LAVA) s.errado = s.certo === 'escudo' ? 'cone' : 'escudo';
  const PORQUE_LAVA = {
    'básica': 'pouco viscosa (fluida): os gases escapam com facilidade',
    'ácida': 'muito viscosa: os gases ficam retidos e a pressão aumenta até se libertarem de forma violenta',
  };
  function explicaLava(ctx, s) {
    if (ctx === 'silica') {
      const c = classeSilica(s.sio2);
      return 'Com ' + s.sio2 + ' % de sílica, a lava é ' + c + ', ' + PORQUE_LAVA[c] + '. A atividade é ' + ATIVIDADE[c] + '.';
    }
    const c = CLASSE_ROCHA[s.rocha];
    return maiuscula(s.nome) + ' tem lava ' + c + ', ' + PORQUE_LAVA[c] + (c === 'básica'
      ? '. A lava escorre para longe e constrói ' + ROTULO_EDIFICIO.escudo + ', largo e de declive suave.'
      : '. A lava escorre pouco e acumula-se em ' + ROTULO_EDIFICIO.cone + ' de lava.');
  }
  const basicaDe = (ctx, s) => (ctx === 'silica' ? s.certo === 'efusiva' : s.certo === 'escudo');

  registarGrelha({
    subtema: 'vulcanismo', tipo: 'lava', nome: 'Atividade e edifício vulcânico a partir da composição da lava',
    contextos: ['silica', 'vulcao'], rotulos: ROTULO_EDIFICIO,
    situacoes: (ctx) => (ctx === 'silica' ? lavasSilica() : VULCOES_LAVA),
    criterio: () => {
      const L = D().lavas;
      return { passo: 'Lembrar a relação', porque: 'Quanto mais sílica (e quanto mais baixa a temperatura), mais viscosa é a lava. As lavas **básicas** (' + L.basica.sio2[0] + '–' + L.basica.sio2[1] + ' % de SiO₂) são fluidas: atividade efusiva e vulcões em escudo. As **ácidas** (mais de ' + L.acida.sio2[0] + ' %) são muito viscosas e retêm os gases: atividade explosiva, cones íngremes ou domos.' };
    },
    explica: explicaLava,
    enunciado2: (ctx, s1, s2) => (ctx === 'silica'
      ? 'Duas lavas têm teores de sílica (SiO₂) diferentes: a primeira tem ' + s1.sio2 + ' % e a segunda ' + s2.sio2 + ' %. Pela composição, que tipo de atividade dá cada uma?'
      : 'Considera dois vulcões: o primeiro é ' + s1.texto + '; o segundo é ' + s2.texto + '. Pela composição da lava, que forma de edifício tem cada um?'),
    enunciado1: (ctx, s) => (ctx === 'silica' ? 'Uma lava tem ' + s.sio2 + ' % de sílica (SiO₂). ' : 'Considera ' + s.texto + '. '),
    frase: (ctx, s, v) => (ctx === 'silica' ? 'Pela composição, dá sobretudo uma atividade ' + v + '.' : 'Pela composição da lava, forma ' + ROTULO_EDIFICIO[v] + '.'),
    molde: (ctx, a, b) => (ctx === 'silica'
      ? 'A primeira dá uma atividade ' + a + '; a segunda, ' + b + '.'
      : 'O primeiro forma ' + ROTULO_EDIFICIO[a] + '; o segundo, ' + ROTULO_EDIFICIO[b] + '.'),
    parte: (ctx, k, s) => (ctx === 'silica'
      ? 'A ' + ORDF[k] + ' lava dá uma atividade ' + s.certo + ', não ' + s.errado + '. '
      : 'O ' + ORD[k] + ' forma ' + ROTULO_EDIFICIO[s.certo] + ', não ' + ROTULO_EDIFICIO[s.errado] + '. ') + explicaLava(ctx, s),
    codigo: (ctx, s) => (basicaDe(ctx, s) ? 'lava_basica_como_viscosa' : 'lava_acida_como_fluida'),
    duplo: 'trocou_as_duas_lavas',
    verificar: (ctx, s) => (ctx === 'silica' ? ATIVIDADE[classeSilica(s.sio2)] : EDIFICIO[CLASSE_ROCHA[s.rocha]]),
    passoVer: (ctx) => (ctx === 'silica' ? 'Classificar a lava pelo teor de sílica, nas gamas de SiO₂' : 'Classificar a lava pela rocha (classificação das rochas magmáticas pela sílica)'),
    calc: (ctx, s) => (ctx === 'silica'
      ? A.tex(s.sio2) + '\\%\\ ' + txt('de sílica') + ' \\Rightarrow ' + txt(classeSilica(s.sio2)) + ' \\Rightarrow ' + txt(ATIVIDADE[classeSilica(s.sio2)])
      : txt(s.rocha) + ' \\Rightarrow ' + txt('lava ' + CLASSE_ROCHA[s.rocha]) + ' \\Rightarrow ' + txt(ROTULO_EDIFICIO[EDIFICIO[CLASSE_ROCHA[s.rocha]]])),
    esquema: (ctx, s) => ({ id: 'bg-vulcao-lava', opcoes: { sio2: ctx === 'silica' ? s.sio2 : (CLASSE_ROCHA[s.rocha] === 'básica' ? 48 : 70) } }),
    dentro: (ctx, s) => ctx !== 'silica' || (Math.abs(s.sio2 - D().lavas.basica.sio2[1]) >= 2 && Math.abs(s.sio2 - D().lavas.acida.sio2[0]) >= 2),
  });

  // ---------------------------------------------------------------- vulcões ativos, adormecidos e extintos
  // Definições da página: ativo = está em erupção ou teve erupções em tempos históricos, com registos escritos;
  // adormecido = sem erupções registadas, mas ainda com magma em profundidade (fumarolas, águas quentes, gases, sismos);
  // extinto = sem atividade há muitos milhares ou milhões de anos e sem magma por baixo.
  // registo: há erupções com registos escritos; magma: há sinais de magma em profundidade (método independente).
  // Famílias de confusões: ativo/adormecido e adormecido/extinto, cada uma nos dois sentidos.
  // Só casos inequívocos pela página: os ativos têm erupções recentes (há menos de um século) e descritas. Ficam de fora
  // os vulcões com a última erupção há séculos, mesmo descrita por escrito (Furnas, 1630; Fogo de São Miguel, 1563), que
  // a linha «Adormecido» da página («séculos ou milhares de anos») também abrange. lugar: a região (adivinho de lugar);
  // cada região tem um vulcão de cada sentido (ativo; adormecido tomado por ativo; adormecido tomado por extinto; extinto).
  const ESTADOS = [
    { id: 'capelinhos', lugar: 'ilhas e África', nome: 'o vulcão dos Capelinhos', texto: 'o vulcão dos Capelinhos (Faial, Açores), que entrou em erupção em 1957–1958, com relatos escritos e fotografias, e que desde então não voltou a ter erupções', prova: 'a erupção de 1957–1958', registo: true, magma: true, certo: 'ativo', errado: 'adormecido', fonte: 'IVAR/CIVISA (Universidade dos Açores) e ' + GVP + '; exemplo da página' },
    { id: 'santa-helena', lugar: 'América', nome: 'o monte Santa Helena', texto: 'o monte Santa Helena (EUA), com erupções em 1980 e em 2004–2008, e desde 2008 só com pequenos sismos', prova: 'as erupções de 1980 e de 2004–2008', registo: true, magma: true, certo: 'ativo', errado: 'adormecido', fonte: USGS },
    { id: 'vesuvio', lugar: 'Europa', nome: 'o Vesúvio', texto: 'o Vesúvio (Itália), com dezenas de erupções descritas por escrito desde a que destruiu Pompeia, e a última em 1944, há cerca de 80 anos; hoje tem fumarolas e nascentes quentes', prova: 'a erupção de 1944', registo: true, magma: true, certo: 'ativo', errado: 'adormecido', fonte: GVP },
    { id: 'yellowstone', lugar: 'América', nome: 'Yellowstone', texto: 'Yellowstone (EUA), com géiseres e fontes termais, onde desde 1872 se registaram milhares de pequenos sismos e nenhuma erupção; as últimas escoadas de lava têm cerca de 70 000 anos', prova: 'géiseres e sismos', registo: false, magma: true, certo: 'adormecido', errado: 'ativo', fonte: USGS + ' (o USGS chama-lhe «active»; «adormecido» é a classificação pela definição da página: sem erupções com registos escritos, mas com magma)' },
    { id: 'laacher-see', lugar: 'Europa', nome: 'o Laacher See', texto: 'o Laacher See (Alemanha), um lago numa caldeira onde sobem bolhas de dióxido de carbono do fundo, sem erupções registadas por escrito; a última foi há cerca de 13 000 anos', prova: 'o dióxido de carbono que sobe do fundo', registo: false, magma: true, certo: 'adormecido', errado: 'extinto', fonte: GVP },
    { id: 'kilimanjaro', lugar: 'ilhas e África', nome: 'o Kilimanjaro', texto: 'o Kilimanjaro (Tanzânia), cujo cone mais alto, o Kibo, tem fumarolas na cratera e nenhuma erupção registada por escrito', prova: 'as fumarolas da cratera', registo: false, magma: true, certo: 'adormecido', errado: 'ativo', fonte: GVP },
    { id: 'pinatubo-1990', lugar: 'ilhas e África', nome: 'o Pinatubo antes de 1991', texto: 'o Pinatubo (Filipinas) antes de 1991, sem nenhuma erupção registada por escrito (a anterior fora há cerca de 500 anos) e com nascentes termais', prova: 'as nascentes termais', registo: false, magma: true, certo: 'adormecido', errado: 'extinto', fonte: GVP + '; exemplo da página' },
    { id: 'puys', lugar: 'Europa', nome: 'a cadeia dos Puys', texto: 'a cadeia dos Puys (França), com a última erupção há cerca de 7000 anos e com nascentes de água gaseificada pelo dióxido de carbono do magma', prova: 'o dióxido de carbono das nascentes', registo: false, magma: true, certo: 'adormecido', errado: 'ativo', fonte: GVP },
    { id: 'el-chichon', lugar: 'América', nome: 'o El Chichón antes de 1982', texto: 'o El Chichón (México) antes de 1982, coberto de floresta e sem nenhuma erupção registada por escrito (a anterior fora há cerca de 600 anos) e com fumarolas e nascentes quentes', prova: 'as fumarolas e as nascentes quentes', registo: false, magma: true, certo: 'adormecido', errado: 'extinto', fonte: GVP },
    { id: 'santa-maria', lugar: 'ilhas e África', nome: 'o maciço vulcânico de Santa Maria', texto: 'o maciço vulcânico da ilha de Santa Maria (Açores), o mais antigo do arquipélago, cuja atividade terminou há milhões de anos e que já não tem magma por baixo', prova: '', registo: false, magma: false, certo: 'extinto', errado: 'adormecido', fonte: 'Formação das Feteiras, os cones mais recentes da ilha, com milhões de anos (cartografia geológica de Santa Maria; Ramalho et al., 2017, GSA Bulletin 129, 372–391, sobre a emersão e a evolução da ilha)' },
    { id: 'lisboa', lugar: 'Europa', nome: 'o Complexo Vulcânico de Lisboa', texto: 'o Complexo Vulcânico de Lisboa, com erupções no fim do Cretácico, há cerca de 70 milhões de anos, e sem nenhum magma por baixo', prova: '', registo: false, magma: false, certo: 'extinto', errado: 'adormecido', fonte: 'LNEG, Carta Geológica de Portugal; exemplo da página' },
    { id: 'ship-rock', lugar: 'América', nome: 'o Ship Rock', texto: 'o Ship Rock (EUA), uma antiga chaminé com cerca de 27 milhões de anos, posta à vista pela erosão, sem nenhum magma por baixo', prova: '', registo: false, magma: false, certo: 'extinto', errado: 'adormecido', fonte: 'USGS (pubs.usgs.gov), consultado em 2026-12-01' },
  ];
  const estadoDe = (s) => (s.registo ? 'ativo' : s.magma ? 'adormecido' : 'extinto');
  const CODIGO_ESTADO = {
    'ativo>adormecido': 'ativo_como_adormecido', 'adormecido>ativo': 'adormecido_como_ativo',
    'adormecido>extinto': 'adormecido_como_extinto', 'extinto>adormecido': 'extinto_como_adormecido',
  };
  function explicaEstado(s) {
    if (s.certo === 'ativo') return 'Teve erupções em tempos históricos, com registos escritos (' + s.prova + '): é um vulcão ativo, que pode voltar a entrar em erupção.';
    if (s.certo === 'adormecido') return 'Não tem erupções registadas por escrito, mas ainda há magma em profundidade (' + s.prova + '): é um vulcão adormecido, que pode voltar a entrar em erupção.';
    return 'Não tem atividade há milhões de anos e já não tem magma por baixo: é um vulcão extinto.';
  }

  registarGrelha({
    subtema: 'vulcanismo', tipo: 'estado', nome: 'Vulcanismo ativo, adormecido ou extinto',
    situacoes: () => ESTADOS,
    criterio: () => ({ passo: 'Lembrar as definições', porque: 'Um vulcão **ativo** está em erupção ou teve erupções em tempos históricos (com registos escritos). Um vulcão **adormecido** não tem erupções há muito tempo, mas ainda há magma em profundidade (fumarolas, águas quentes, gases, pequenos sismos). Um vulcão **extinto** não tem atividade há muitos milhares ou milhões de anos e já não tem magma por baixo.' }),
    explica: (ctx, s) => explicaEstado(s),
    enunciado2: (ctx, s1, s2) => 'Considera dois vulcões. O primeiro é ' + s1.texto + '. O segundo é ' + s2.texto + '. Como classificas cada um?',
    enunciado1: (ctx, s) => 'Considera ' + s.texto + '. ',
    frase: (ctx, s, v) => 'É um vulcão ' + v + '.',
    molde: (ctx, a, b) => 'O primeiro está ' + a + '; o segundo, ' + b + '.',
    parte: (ctx, k, s) => 'O ' + ORD[k] + ', ' + s.nome + ', está ' + s.certo + ', não ' + s.errado + '. ' + explicaEstado(s),
    codigo: (ctx, s) => CODIGO_ESTADO[s.certo + '>' + s.errado],
    duplo: 'errou_os_dois_vulcoes',
    verificar: (ctx, s) => estadoDe(s),
    passoVer: () => 'Ver se há erupções com registos escritos e, se não houver, se ainda há sinais de magma',
    calc: (ctx, s) => txt('registos escritos? ' + (s.registo ? 'sim' : 'não')) + (s.registo ? '' : ',\\ ' + txt('magma? ' + (s.magma ? 'sim' : 'não'))) + ' \\Rightarrow ' + txt(estadoDe(s)),
  });

  // ---------------------------------------------------------------- contexto tectónico
  // gvp: o contexto tectónico da ficha do Global Volcanism Program (fonte de verdade e método independente):
  // Sem a Islândia, os Açores, Afar e o Axial Seamount (ponto quente de Cobb), que ficam ao mesmo tempo num rifte e sobre
  // uma pluma; os divergentes são o Nyiragongo e dois segmentos da dorsal Juan de Fuca sem pluma (CoAxial e Cleft). lugar: a região.
  // «Rift zone» → limite divergente; «Subduction zone» → subducção; «Intraplate» → ponto quente (os quatro do corpus
  // estão sobre pontos quentes conhecidos). Famílias de confusões: ponto quente/divergente (vulcões basálticos no oceano)
  // e ponto quente/subducção (ilhas e estratovulcões), cada uma nos dois sentidos. Os três pontos quentes do Pacífico
  // (Kilauea, Mauna Loa, Macdonald) ficam na família ponto quente/subducção e o Fogo e o Teide na ponto quente/divergente,
  // para que «Pacífico ⇒ subducção; leste de África ⇒ divergente; o resto ⇒ ponto quente» não ajude (revisão final, I2).
  const CONTEXTO_GVP = { 'Rift zone': 'divergente', 'Subduction zone': 'subducção', Intraplate: 'ponto quente' };
  const GVP_PT = { 'Rift zone': 'zona de rifte', 'Subduction zone': 'zona de subducção', Intraplate: 'interior de placa' };
  const ROTULO_CONTEXTO = { 'ponto quente': 'num ponto quente', divergente: 'num limite divergente', 'subducção': 'numa zona de subducção' };
  const CONTEXTOS_T = [
    { id: 'kilauea', lugar: 'Pacífico', nome: 'o Kilauea', texto: 'o Kilauea, na parte mais recente do arquipélago do Havai, a meio da placa do Pacífico, numa cadeia de ilhas cada vez mais antigas para noroeste', gvp: 'Intraplate', certo: 'ponto quente', errado: 'subducção', fonte: USGS },
    { id: 'mauna-loa', lugar: 'Pacífico', nome: 'o Mauna Loa', texto: 'o Mauna Loa, no Havai, de lava basáltica, a milhares de quilómetros das dorsais e das fossas', gvp: 'Intraplate', certo: 'ponto quente', errado: 'subducção', fonte: USGS },
    { id: 'fournaise', lugar: 'África', nome: 'o Piton de la Fournaise', texto: 'o Piton de la Fournaise, na Reunião, no meio da placa Africana, no fim de uma cadeia de montes do fundo do oceano, cada vez mais antigos', gvp: 'Intraplate', certo: 'ponto quente', errado: 'divergente', fonte: GVP },
    { id: 'macdonald', lugar: 'Pacífico', nome: 'o Macdonald', texto: 'o Macdonald, um vulcão submarino de lava basáltica nas ilhas Austrais (Polinésia Francesa), a meio da placa do Pacífico, no fim de uma cadeia de ilhas cada vez mais antigas', gvp: 'Intraplate', certo: 'ponto quente', errado: 'subducção', fonte: GVP + ' (Macdonald, «Intraplate»; ponto quente das ilhas Austrais)' },
    { id: 'nyiragongo', lugar: 'África', nome: 'o Nyiragongo', texto: 'o Nyiragongo (República Democrática do Congo), num vale de rifte do leste de África, onde a placa Africana se está a abrir em duas', gvp: 'Rift zone', certo: 'divergente', errado: 'ponto quente', fonte: GVP },
    { id: 'coaxial', lugar: 'América', nome: 'o segmento CoAxial', texto: 'o segmento CoAxial, no eixo da dorsal Juan de Fuca, ao largo dos EUA, onde em 1993 uma erupção submarina abriu fissuras no fundo enquanto as duas placas se afastavam', gvp: 'Rift zone', certo: 'divergente', errado: 'ponto quente', fonte: GVP + ' (Coaxial Segment, «Rift zone»; fora do ponto quente de Cobb, que fica no Axial Seamount)' },
    { id: 'cleft', lugar: 'América', nome: 'o segmento Cleft', texto: 'o segmento Cleft, no extremo sul da dorsal Juan de Fuca, um vale de rifte submarino onde as placas se afastam e saiu lava basáltica nos anos 1980', gvp: 'Rift zone', certo: 'divergente', errado: 'ponto quente', fonte: GVP + ' (Cleft Segment, «Rift zone»; sem pluma)' },
    { id: 'montserrat', lugar: 'América', nome: 'o Soufrière Hills', texto: 'o Soufrière Hills, na ilha de Montserrat (Antilhas), numa fiada de ilhas vulcânicas paralela a uma fossa, onde uma placa mergulha sob outra', gvp: 'Subduction zone', certo: 'subducção', errado: 'ponto quente', fonte: GVP },
    { id: 'hunga-tonga', lugar: 'Pacífico', nome: 'o Hunga Tonga–Hunga Haʻapai', texto: 'o Hunga Tonga–Hunga Haʻapai, no arquipélago de Tonga, junto à fossa de Tonga, onde a placa do Pacífico desce sob outra placa oceânica', gvp: 'Subduction zone', certo: 'subducção', errado: 'ponto quente', fonte: GVP },
    { id: 'pinatubo', lugar: 'Pacífico', nome: 'o Pinatubo', texto: 'o Pinatubo, em Luzon (Filipinas), de lava rica em sílica, ao lado de uma fossa, sobre uma placa onde outra mergulha', gvp: 'Subduction zone', certo: 'subducção', errado: 'ponto quente', fonte: GVP },
    { id: 'anatahan', lugar: 'Pacífico', nome: 'o Anatahan', texto: 'o Anatahan, na ilha de Anatahan, nas Marianas, no Pacífico ocidental, ao lado da fossa das Marianas, onde a placa do Pacífico mergulha', gvp: 'Subduction zone', certo: 'subducção', errado: 'ponto quente', fonte: GVP },
    { id: 'fogo-cv', lugar: 'África', nome: 'o vulcão do Fogo', texto: 'o vulcão do Fogo, na ilha do Fogo, em Cabo Verde, um grande cone no meio da placa Africana, longe de qualquer fossa, com erupções em 1995 e em 2014–2015', gvp: 'Intraplate', certo: 'ponto quente', errado: 'divergente', fonte: GVP },
    { id: 'teide', lugar: 'África', nome: 'o Teide', texto: 'o Teide, na ilha de Tenerife, nas Canárias, um estratovulcão com erupções explosivas no passado, no meio da placa Africana, longe de qualquer fossa', gvp: 'Intraplate', certo: 'ponto quente', errado: 'divergente', fonte: GVP, nota: 'As erupções explosivas vêm de magmas que ficaram muito tempo na câmara magmática e aí se enriqueceram em sílica; não há nenhuma placa a mergulhar por baixo.' },
    { id: 'yellowstone', lugar: 'América', nome: 'Yellowstone', texto: 'Yellowstone (EUA), com erupções muito explosivas de lava rica em sílica, no meio da placa Norte-Americana, no fim de uma linha de caldeiras cada vez mais antigas', gvp: 'Intraplate', certo: 'ponto quente', errado: 'subducção', fonte: USGS, nota: 'A lava é rica em sílica porque, sob um continente, o calor da pluma funde rochas da crosta continental, que são ricas em sílica; aqui, a sílica não quer dizer subducção.' },
  ];
  const contextoDe = (s) => CONTEXTO_GVP[s.gvp];
  const CODIGO_CONTEXTO = {
    'ponto quente>divergente': 'ponto_quente_como_limite_divergente', 'divergente>ponto quente': 'limite_divergente_como_ponto_quente',
    'subducção>ponto quente': 'subduccao_como_ponto_quente', 'ponto quente>subducção': 'ponto_quente_como_subduccao',
  };
  const PORQUE_CONTEXTO = {
    'ponto quente': 'fica no interior de uma placa, longe dos limites: o magma vem de uma pluma do manto, por baixo de um ponto quente, e a placa desloca-se por cima dele',
    divergente: 'fica onde duas placas se afastam, num rifte ou numa dorsal: é um limite divergente, com magma básico que sobe do manto',
    'subducção': 'fica junto a uma fossa, onde uma placa oceânica mergulha sob outra: é uma zona de subducção, com magma intermédio a ácido',
  };
  const explicaContexto = (s) => maiuscula(s.nome) + ' ' + PORQUE_CONTEXTO[s.certo] + '.' + (s.nota ? ' ' + s.nota : '');

  registarGrelha({
    subtema: 'vulcanismo', tipo: 'contexto', nome: 'Contexto tectónico de um vulcão', rotulos: ROTULO_CONTEXTO,
    situacoes: () => CONTEXTOS_T,
    criterio: () => ({ passo: 'Lembrar os contextos', porque: 'Nos **limites divergentes** (dorsais e riftes) o magma é básico. Nas **zonas de subducção**, junto às fossas, o magma é intermédio a ácido, em cordilheiras e arcos de ilhas. Os **pontos quentes**, por cima das plumas mantélicas, dão vulcões no interior das placas, muitas vezes em cadeias de ilhas cada vez mais antigas.' }),
    explica: (ctx, s) => explicaContexto(s),
    enunciado2: (ctx, s1, s2) => 'Considera dois vulcões. O primeiro é ' + s1.texto + '. O segundo é ' + s2.texto + '. Em que contexto tectónico fica cada um?',
    enunciado1: (ctx, s) => 'Considera ' + s.texto + '. ',
    frase: (ctx, s, v) => 'Este vulcão fica ' + ROTULO_CONTEXTO[v] + '.',
    molde: (ctx, a, b) => 'O primeiro fica ' + ROTULO_CONTEXTO[a] + '; o segundo, ' + ROTULO_CONTEXTO[b] + '.',
    parte: (ctx, k, s) => 'O ' + ORD[k] + ' fica ' + ROTULO_CONTEXTO[s.certo] + ', não ' + ROTULO_CONTEXTO[s.errado] + '. ' + explicaContexto(s),
    codigo: (ctx, s) => CODIGO_CONTEXTO[s.certo + '>' + s.errado],
    duplo: 'errou_os_dois_contextos',
    verificar: (ctx, s) => contextoDe(s),
    passoVer: () => 'Ver o contexto tectónico na ficha do Global Volcanism Program',
    calc: (ctx, s) => txt(GVP_PT[s.gvp]) + ' \\Rightarrow ' + txt(contextoDe(s)),
    esquema: () => ({ id: 'fig-dorsal-subduccao' }),
  });

  // ---------------------------------------------------------------- vulcanismo primário ou secundário
  // saiMagma: a manifestação lança material com origem no magma (lava, piroclastos) → primário (método independente).
  // Cada lugar (Açores, Itália, EUA, Islândia) tem tantas primárias como secundárias, e há primárias com água ou vapor
  // (interação lava/água), para que nem o lugar nem a água deixem adivinhar o tipo. Metade das primárias e metade das
  // secundárias têm um ano no texto, para que «um acontecimento datado é uma erupção» também não ajude.
  const MANIFESTACOES = [
    { id: 'escoada-kilauea', lugar: 'EUA', texto: 'uma escoada de lava que desce a encosta do Kilauea (Havai)', sai: 'lava', saiMagma: true },
    { id: 'domo-santa-helena', lugar: 'EUA', texto: 'o domo de lava que cresceu na cratera do monte Santa Helena (EUA), depois da grande erupção que lhe destruiu o topo', sai: 'lava muito viscosa', saiMagma: true },
    { id: 'old-faithful', lugar: 'EUA', texto: 'os jatos de água quente do géiser Old Faithful, em Yellowstone (EUA), observados e cronometrados desde 1870', sai: 'água quente e vapor', saiMagma: false },
    { id: 'mammoth', lugar: 'EUA', texto: 'as nascentes de água quente de Mammoth Hot Springs, em Yellowstone (EUA), descritas em 1871 e que depositam terraços de calcário', sai: 'água quente, rica em sais minerais', saiMagma: false },
    { id: 'bombas-stromboli', lugar: 'Itália', texto: 'as bombas e os lapilli projetados a cada poucos minutos pelo Stromboli (Itália)', sai: 'piroclastos', saiMagma: true },
    { id: 'escoadas-etna', lugar: 'Itália', texto: 'as escoadas de lava do Etna (Itália) que chegaram a aldeias da encosta', sai: 'lava', saiMagma: true },
    { id: 'solfatara', lugar: 'Itália', texto: 'os gases ricos em enxofre que saem do solo na Solfatara, perto de Nápoles (Itália)', sai: 'gases', saiMagma: false },
    { id: 'fumarolas-vesuvio', lugar: 'Itália', texto: 'o vapor de água quente que sai das fumarolas que se abriram na cratera do Vesúvio (Itália) depois de 1944', sai: 'vapor de água e gases', saiMagma: false },
    { id: 'cinzas-eyjafjallajokull', lugar: 'Islândia', texto: 'a nuvem de cinzas e vapor do Eyjafjallajökull (Islândia), que em 2010 fechou o espaço aéreo europeu', sai: 'cinzas, que são piroclastos', saiMagma: true },
    { id: 'strokkur', lugar: 'Islândia', texto: 'os jatos de água a ferver e vapor que o géiser Strokkur (Islândia) lança a cada poucos minutos desde o sismo de 1789', sai: 'água quente e vapor', saiMagma: false },
    { id: 'cinzas-capelinhos', lugar: 'Açores', texto: 'as cinzas negras e as bombas lançadas no meio de uma coluna de vapor de água pelo vulcão dos Capelinhos (Faial), em 1957', sai: 'cinzas e bombas, que são piroclastos', saiMagma: true },
    { id: 'pomes-fogo', lugar: 'Açores', texto: 'a pedra-pomes que cobriu grande parte de São Miguel na erupção do vulcão do Fogo, em 1563', sai: 'pedra-pomes, que é um piroclasto', saiMagma: true },
    { id: 'baloes-serreta', lugar: 'Açores', texto: 'os «balões» de lava, cheios de gás, que flutuavam no mar na erupção da Serreta, ao largo da Terceira (1998–2001)', sai: 'lava', saiMagma: true },
    { id: 'fumarolas-furnas', lugar: 'Açores', texto: 'as fumarolas das Furnas (São Miguel), de onde saem vapor de água e gases a cerca de 100 °C', sai: 'vapor de água e gases', saiMagma: false },
    { id: 'caldeira-velha', lugar: 'Açores', texto: 'as nascentes de água quente e ferruginosa da Caldeira Velha (São Miguel)', sai: 'água quente, rica em sais minerais', saiMagma: false },
    { id: 'cozido-furnas', lugar: 'Açores', texto: 'o calor do solo das Furnas (São Miguel), onde se coze o cozido em panelas enterradas', sai: 'calor, vapor e gases', saiMagma: false },
  ];
  for (const s of MANIFESTACOES) { s.certo = s.saiMagma ? 'primário' : 'secundário'; s.errado = s.saiMagma ? 'secundário' : 'primário'; }
  const tipoVulcanismo = (s) => (s.saiMagma ? 'primário' : 'secundário');
  const explicaTipo = (s) => (s.saiMagma
    ? 'Sai material com origem no magma (' + s.sai + '): é vulcanismo primário.'
    : 'Não sai magma nem lava: o que sai (' + s.sai + ') foi aquecido por um magma que está em profundidade. É vulcanismo secundário.');

  registarGrelha({
    subtema: 'vulcanismo', tipo: 'tipo', nome: 'Vulcanismo primário ou secundário',
    situacoes: () => MANIFESTACOES,
    criterio: () => ({ passo: 'Lembrar a diferença', porque: 'No **vulcanismo primário** sai, à superfície, material com origem no magma: lava, piroclastos e gases. No **vulcanismo secundário** não sai magma: a água do subsolo e os gases, aquecidos por um magma em profundidade, sobem por fendas (fumarolas, géiseres, nascentes termais).' }),
    explica: (ctx, s) => explicaTipo(s),
    enunciado2: (ctx, s1, s2) => 'Considera duas manifestações. A primeira: ' + s1.texto + '. A segunda: ' + s2.texto + '. De que tipo de vulcanismo é cada uma?',
    enunciado1: (ctx, s) => 'Considera ' + s.texto + '. ',
    frase: (ctx, s, v) => 'É uma manifestação de vulcanismo ' + v + '.',
    molde: (ctx, a, b) => 'A primeira é vulcanismo ' + a + '; a segunda, ' + b + '.',
    parte: (ctx, k, s) => 'A ' + ORDF[k] + ' é vulcanismo ' + s.certo + ', não ' + s.errado + '. ' + explicaTipo(s),
    codigo: (ctx, s) => (s.saiMagma ? 'primario_como_secundario' : 'secundario_como_primario'),
    duplo: 'trocou_primario_com_secundario',
    verificar: (ctx, s) => tipoVulcanismo(s),
    passoVer: () => 'Ver se sai material com origem no magma',
    calc: (ctx, s) => txt('sai magma? ' + (s.saiMagma ? 'sim' : 'não')) + ' \\Rightarrow ' + txt(tipoVulcanismo(s)),
    esquema: () => ({ id: 'fig-vulcao' }),
  });

  // ================================================================ sismologia
  // ---------------------------------------------------------------- distância epicentral (dromocrónica global, S–P em min)
  // Só S–P de 6,9 a 10,8 min (≈ 5300 a 9900 km): aí, ler o S–P com um erro de 0,1 min muda a distância menos de 2 %, a
  // tolerância da resposta (testado; abaixo de ≈ 6,9 min a curva é mais inclinada e 0,1 min dá mais de 2 %).
  // O S–P é um número inteiro de segundos múltiplo de 3, para que em minutos tenha duas casas exatas (24 s = 0,4 min).
  // O enunciado dá o S–P (contexto intervalo) ou as horas de chegada das P e das S (contexto horas) e um extrato da
  // dromocrónica de Manual.dadosGeologia (S–P de 1000 em 1000 km).
  const SP_MIN = 6.9, SP_MAX = 10.8;
  const spTxt = (km) => Geo().spDeDistancia(km).toFixed(2);
  const minTxt = (v) => dec(String(Math.round(v * 100) / 100));
  const mmss = (s) => Math.floor(s / 60) + ' min' + (s % 60 ? ' ' + (s % 60) + ' s' : '');
  const hTxt = (t) => Math.floor(t / 3600) + ' h ' + Math.floor((t % 3600) / 60) + ' min ' + (t % 60) + ' s';
  const hTex = (t) => Math.floor(t / 3600) + '\\ ' + txt('h') + '\\ ' + Math.floor((t % 3600) / 60) + '\\ ' + txt('min') + '\\ ' + (t % 60) + '\\ ' + txt('s');
  // Distância pela dromocrónica, para um S–P em minutos com duas casas (como se lê no quadro).
  const distDe = (sp) => Geo().distanciaDeSP(Math.round(sp * 100) / 100);
  // Bissecção na curva inversa (Manual.geologia.spDeDistancia): método independente da interpolação.
  function distanciaPorBisseccao(sp) {
    let a = 0, b = D().dromocronica[D().dromocronica.length - 1].distanciaKm;
    for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (Geo().spDeDistancia(m) < sp) a = m; else b = m; }
    return (a + b) / 2;
  }
  const lidaDentro = (sp, d) => [-0.1, 0.1].every((x) => { const l = Geo().distanciaDeSP(sp + x); return l !== null && Math.abs(l - d) <= 0.02 * d; });

  registar({
    subtema: 'sismologia', tipo: 'epicentro', nome: 'Distância epicentral a partir do intervalo S–P (dromocrónica)',
    formatos: ['numerica'], contextos: ['intervalo', 'horas'],
    gerar(semente, { formato, contexto, rng }) {
      return tentar(() => {
        const spS = 3 * inteiro(rng, Math.ceil(SP_MIN * 20), Math.floor(SP_MAX * 20));
        const sp = spS / 60;
        const mS = Math.floor(spS / 60), sS = spS % 60;
        const resposta = Math.round(distDe(sp));
        // «≈» só quando a distância lida no quadro não é um número inteiro de km (regra 6)
        const ap = (spx, km) => (Math.abs(Geo().distanciaDeSP(Math.round(spx * 100) / 100) - km) < 1e-9 ? '' : '≈ ');
        const quase = ap(sp, resposta);
        if (!lidaDentro(sp, resposta)) return null;
        // extrato do quadro: as linhas de 1000 em 1000 km à volta da resposta (que existam na dromocrónica)
        const kmDe = D().dromocronica.map((p) => p.distanciaKm).filter((k) => k % 1000 === 0 && k > 0);
        const baixo = Math.floor(resposta / 1000) * 1000;
        const linhas = kmDe.filter((k) => k >= baixo - 1000 && k <= baixo + 2000);
        const k0 = kmDe.filter((k) => Geo().spDeDistancia(k) <= sp).pop();
        const k1 = kmDe.find((k) => Geo().spDeDistancia(k) > sp);
        if (k0 === undefined || k1 === undefined || !linhas.includes(k0) || !linhas.includes(k1)) return null;
        const quadro = 'Na dromocrónica, o intervalo S–P é de ' + linhas.map((k) => dec(spTxt(k)) + ' min a ' + milhares(k) + ' km').join(', ') + '.';
        let enunciado, tP, tS;
        if (contexto === 'horas') {
          tP = inteiro(rng, 1, 22) * 3600 + inteiro(rng, 0, 47) * 60 + inteiro(rng, 0, 59);
          tS = tP + spS;
          enunciado = 'Numa estação sismográfica, as ondas P de um sismo chegaram às ' + hTxt(tP) + ' e as ondas S às ' + hTxt(tS) + '. ';
        } else {
          enunciado = 'Numa estação sismográfica, o intervalo S–P de um sismo foi de ' + mmss(spS) + '. ';
        }
        enunciado += quadro + ' A que distância da estação está o epicentro, em km?';
        const s0 = Number(spTxt(k0)), s1 = Number(spTxt(k1));
        const resolucao = [];
        if (contexto === 'horas') resolucao.push({ passo: 'Intervalo S–P', porque: 'É a diferença entre a hora de chegada das ondas S e a das ondas P.', calculo: hTex(tS) + ' - ' + hTex(tP) + ' = ' + mS + '\\ ' + txt('min') + (sS ? '\\ ' + sS + '\\ ' + txt('s') : '') });
        resolucao.push({ passo: 'S–P em minutos', porque: 'A dromocrónica usa minutos, e 1 min = 60 s.', calculo: sS === 0 ? mS + '\\ ' + txt('min') : sS + '\\ ' + txt('s') + ' = \\dfrac{' + sS + '}{60}\\ ' + txt('min') + ' = ' + A.tex(sS / 60, 2) + '\\ ' + txt('min') + ' \\Rightarrow ' + txt('S–P') + ' = ' + A.tex(sp, 2) + '\\ ' + txt('min') });
        const exata = Math.abs(distDe(sp) - resposta) < 1e-9;
        resolucao.push({ passo: 'Ler a distância na dromocrónica', porque: 'O S–P (' + minTxt(sp) + ' min) fica entre ' + dec(spTxt(k0)) + ' min (' + milhares(k0) + ' km) e ' + dec(spTxt(k1)) + ' min (' + milhares(k1) + ' km): a distância fica entre as duas, na mesma proporção (interpolação).', calculo: 'd = ' + A.tex(k0) + ' + \\dfrac{' + A.tex(sp, 2) + ' - ' + A.tex(s0, 2) + '}{' + A.tex(s1, 2) + ' - ' + A.tex(s0, 2) + '} \\times ' + A.tex(k1 - k0) + (exata ? ' = ' : ' \\approx ') + A.tex(resposta) + '\\ ' + txt('km') });
        resolucao.push({ passo: 'Concluir', porque: 'O epicentro está num círculo com ' + (quase ? 'cerca de ' : '') + milhares(resposta) + ' km de raio à volta da estação; são precisas mais duas estações para saber em que ponto desse círculo.' });
        const erros = [];
        const mais = (spErr) => { const d = Geo().distanciaDeSP(Math.round(spErr * 100) / 100); return d === null ? null : Math.round(d); };
        const perto = Math.abs(sp - s0) <= Math.abs(s1 - sp) ? k0 : k1;
        erros.push({ codigo: 'nao_interpolou', valor: perto, explicacao: 'Ficaste com ' + milhares(perto) + ' km, a distância da linha do quadro mais próxima, sem interpolar. O S–P (' + minTxt(sp) + ' min) fica entre ' + dec(spTxt(k0)) + ' e ' + dec(spTxt(k1)) + ' min: interpolando, a distância é ' + quase + milhares(resposta) + ' km.' });
        const vDec = mais(mS + sS / 100);
        if (vDec !== null && sS > 0) erros.push({ codigo: 'leu_minutos_e_segundos_como_decimal', valor: vDec, explicacao: 'Escreveste ' + mmss(spS) + ' como ' + minTxt(mS + sS / 100) + ' min e obtiveste ' + ap(mS + sS / 100, vDec) + milhares(vDec) + ' km. Mas ' + sS + ' s = ' + sS + '/60 min = ' + minTxt(sS / 60) + ' min: o S–P é ' + minTxt(sp) + ' min e a distância é ' + quase + milhares(resposta) + ' km.' });
        if (contexto === 'horas') {
          const pS = tP % 60, qS = tS % 60;
          if (qS < pS) {
            const mErr = Math.floor(tS / 60) % 60 - Math.floor(tP / 60) % 60;
            const sErr = pS - qS;
            const vSub = mais(mErr + sErr / 60);
            if (vSub !== null) erros.push({ codigo: 'subtraiu_os_segundos_ao_contrario', valor: vSub, explicacao: 'Subtraíste os segundos ao contrário (tiraste ' + qS + ' s a ' + pS + ' s e ficaste com ' + sErr + ' s, sem pedir 1 min emprestado aos minutos) e obtiveste um S–P de ' + mErr + ' min ' + sErr + ' s, que dá ' + ap(mErr + sErr / 60, vSub) + milhares(vSub) + ' km. Como ' + qS + ' s < ' + pS + ' s, pede-se 1 min emprestado: o S–P é ' + mmss(spS) + ' e a distância é ' + quase + milhares(resposta) + ' km.' });
          }
        }
        const dB = distanciaPorBisseccao(Math.round(sp * 100) / 100);
        const ex = {
          enunciado,
          resolucao,
          dados: { contexto, spS, tP, tS },
          esquema: { id: 'bg-epicentro', opcoes: { dromocronicaKm: k1 } },
        };
        const verificacao = {
          passo: 'Confirmar ao contrário: a ' + quase + milhares(Math.round(dB)) + ' km, a dromocrónica dá um S–P de ' + minTxt(sp) + ' min',
          calculo: txt('S–P') + '(' + A.tex(Math.round(dB)) + '\\ ' + txt('km') + ') \\approx ' + A.tex(Geo().spDeDistancia(dB), 2) + '\\ ' + txt('min'),
          valor: dB,
        };
        return A.fechar(rng, formato, ex, { resposta, toleranciaRelativa: 0.02, unidade: 'km', erros, verificacao });
      });
    },
    verificarIndependente(p) {
      const sp = p.dados.spS / 60;
      if (p.dados.contexto === 'horas' && Math.abs(p.dados.tS - p.dados.tP - p.dados.spS) > 1e-9) return false;
      return A.confere(p, distanciaPorBisseccao(Math.round(sp * 100) / 100));
    },
    limites(p) {
      const sp = p.dados.spS / 60;
      return Number.isInteger(p.dados.spS) && sp >= SP_MIN - 1e-9 && sp <= SP_MAX + 1e-9 && lidaDentro(sp, p.resposta);
    },
  });

  // ---------------------------------------------------------------- magnitude (nomograma local; razões com ΔM inteiro)
  // nomograma: Δt = S–P em segundos (5–70 s, dentro dos 75 s do nomograma local) e A em mm; a leitura aceita ±0,2. O erro
  // típico é trocar as escalas (Δt na da amplitude e A na do S–P); só se oferece se ficar a ≥ 0,3 da resposta, por isso A
  // também fica entre 2 e 70 (para caber na escala do S–P). A magnitude certa é a da construção do nomograma
  // (Manual.geologia.magnitudeNomograma), arredondada às décimas; a fórmula nunca se mostra.
  // amplitude e energia: ΔM inteiro de 1 a 3; amplitude 10^ΔM; energia ≈ 32, 1000, ≈ 32 000 (o quadro da página).
  const AMPLITUDES = [2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 40, 50, 60, 70];
  const ENERGIA = { 1: 32, 2: 1000, 3: 32000 };
  const leitura = (A_mm, dt) => Math.round(Geo().magnitudeNomograma(A_mm, dt) * 10) / 10;
  // Verificação (regra 5), por outro caminho: a leitura gráfica da figura bg-nomograma, como a faria a aluna com uma
  // régua. Usa só as marcas desenhadas na figura (posição y de cada marca com valor, lidas no SVG montado; um teste
  // confirma que esta cópia é igual à figura): acha-se a altura de Δt e de A por interpolação linear entre as duas marcas
  // vizinhas, traça-se a reta entre a escala do S–P (x = 70) e a da amplitude (x = 250), lê-se a altura onde ela corta a
  // escala do meio (x = 160) e converte-se pelas marcas de M. Sem fórmula: a leitura difere da resposta no máximo ≈ 0,12
  // (a interpolação linear numa escala logarítmica), dentro da tolerância de ±0,2.
  const NOMOGRAMA_DESENHADO = {
    x: { dt: 70, M: 160, A: 250 },
    dt: [[2, 169.8], [3, 152.9], [4, 140.9], [5, 131.6], [6, 124], [8, 112], [10, 102.7], [15, 85.8], [20, 73.8], [30, 56.9], [40, 44.9], [50, 35.6], [60, 28], [75, 18.7]],
    A: [[0.1, 224], [0.2, 214.4], [0.5, 201.6], [1, 192], [2, 182.4], [5, 169.6], [10, 160], [20, 150.4], [50, 137.6], [100, 128]],
    M: [[-1, 208], [0, 192], [1, 176], [2, 160], [3, 144], [4, 128], [5, 112], [6, 96], [7, 80], [8, 64]],
  };
  function entreMarcas(marcas, v, de, para) {
    const l = marcas.slice().sort((p, q) => p[de] - q[de]);
    for (let k = 1; k < l.length; k++) {
      if (v <= l[k][de] + 1e-9) return l[k - 1][para] + ((l[k][para] - l[k - 1][para]) * (v - l[k - 1][de])) / (l[k][de] - l[k - 1][de]);
    }
    return null;
  }
  function leituraGrafica(A_mm, dt) {
    const N = NOMOGRAMA_DESENHADO;
    const y1 = entreMarcas(N.dt, dt, 0, 1), y2 = entreMarcas(N.A, A_mm, 0, 1);
    if (y1 === null || y2 === null) return null;
    const y = y1 + ((N.x.M - N.x.dt) * (y2 - y1)) / (N.x.A - N.x.dt);
    return entreMarcas(N.M, y, 1, 0);
  }
  const m1 = (v) => dec(v.toFixed(1));

  registar({
    subtema: 'sismologia', tipo: 'magnitude', nomogramaDesenhado: NOMOGRAMA_DESENHADO, nome: 'Magnitude pelo nomograma e razões de amplitude e de energia',
    formatos: ['numerica'], contextos: ['nomograma', 'amplitude', 'energia'],
    gerar(semente, { formato, contexto, rng }) {
      return tentar(() => {
        if (contexto === 'nomograma') {
          const dt = inteiro(rng, 5, 70);
          const a = escolher(rng, AMPLITUDES);
          if (a === dt) return null;
          const M = leitura(a, dt);
          const troca = leitura(dt, a);
          const erros = [];
          if (Math.abs(troca - M) >= 0.3 - 1e-9) {
            erros.push({ codigo: 'trocou_as_escalas_do_nomograma', valor: troca, explicacao: 'Marcaste ' + dt + ' na escala da amplitude e ' + a + ' na do S–P, trocando as escalas, e leste M ≈ ' + m1(troca) + '. O S–P (' + dt + ' s) vai na escala da esquerda e a amplitude (' + a + ' mm) na da direita: M ≈ ' + m1(M) + '.' });
          }
          if (!erros.length) return null;
          const ex = {
            enunciado: 'Num sismograma de um sismo local, o intervalo S–P é de ' + dt + ' s e a amplitude máxima das ondas é de ' + a + ' mm. Lê a magnitude no nomograma.',
            figuraEnunciado: { id: 'bg-nomograma', opcoes: { A_mm: a, dt_s: dt, modo: 'so-ver' } },
            resolucao: [
              { passo: 'Marcar os dois valores', porque: 'No nomograma, marca ' + dt + ' s na escala do S–P (à esquerda) e ' + a + ' mm na escala da amplitude (à direita).' },
              { passo: 'Ler a magnitude', porque: 'Une os dois pontos com uma régua: a reta corta a escala do meio em M ≈ ' + m1(M) + '. Uma leitura entre ' + m1(M - 0.2) + ' e ' + m1(M + 0.2) + ' está certa.' },
            ],
            dados: { contexto, dt_s: dt, A_mm: a },
            esquema: { id: 'bg-nomograma', opcoes: { A_mm: a, dt_s: dt } },
          };
          const verificacao = {
            passo: 'Confirmar no nomograma: a escala do meio está a meio caminho entre as outras duas, por isso a reta corta-a no ponto médio entre as marcas de ' + dt + ' s e de ' + a + ' mm',
            calculo: txt('ponto médio da reta') + ' \\Rightarrow M \\approx ' + A.tex(M, 1),
            valor: leituraGrafica(a, dt),
          };
          return A.fechar(rng, formato, ex, { resposta: M, tolerancia: 0.2, unidade: '', erros, verificacao });
        }
        const dM = inteiro(rng, 1, 3);
        const M1 = inteiro(rng, 20, 59) / 10;
        const M2 = A.limpo(M1 + dM);
        const graus = dM === 1 ? '1 grau' : dM + ' graus';
        const enunciadoBase = 'Dois sismos foram registados na mesma estação, à mesma distância do epicentro: o primeiro teve magnitude ' + m1(M1) + ' e o segundo magnitude ' + m1(M2) + '. ';
        const passoDM = { passo: 'Diferença de magnitude', porque: 'O segundo tem mais ' + graus + ' de magnitude.', calculo: '\\Delta M = ' + A.tex(M2, 1) + ' - ' + A.tex(M1, 1) + ' = ' + dM };
        const erros = [];
        const add = (codigo, valor, explicacao) => { if (Math.abs(valor) >= 0.02 * resposta) erros.push({ codigo, valor, explicacao }); };
        let resposta, ex, verificacao, tol;
        const ampTxt = (d) => milhares(10 ** d);
        const enTxt = (d) => (d === 2 ? '' : '≈ ') + milhares(ENERGIA[d]);
        if (contexto === 'amplitude') {
          resposta = 10 ** dM;
          tol = 0.02;
          ex = {
            enunciado: enunciadoBase + 'Quantas vezes maior é a amplitude máxima das ondas do segundo?',
            resolucao: [passoDM, { passo: 'Razão das amplitudes', porque: 'Cada grau de magnitude a mais quer dizer uma amplitude máxima 10 vezes maior (para a mesma distância).', calculo: dM === 1 ? '10' : Array(dM).fill('10').join(' \\times ') + ' = ' + A.tex(resposta) }],
          };
          add('usou_o_fator_da_energia', ENERGIA[dM], 'Usaste cerca de 32 vezes por grau, que é o fator da energia, e obtiveste ' + enTxt(dM) + '. Na amplitude, cada grau dá 10 vezes mais: ' + ampTxt(dM) + ' vezes.');
          if (dM >= 2) add('multiplicou_10_pela_diferenca', 10 * dM, 'Multiplicaste 10 por ' + dM + ' e obtiveste ' + 10 * dM + '. Cada grau multiplica a amplitude por 10, por isso com ' + graus + ' multiplica-se ' + dM + ' vezes por 10: ' + ampTxt(dM) + ' vezes.');
          verificacao = { passo: 'Contar, grau a grau, desde o primeiro sismo: a amplitude é multiplicada por 10 de cada vez', calculo: [1].concat(Array.from({ length: dM }, (_, i) => 10 ** (i + 1))).map((v) => A.tex(v)).join(' \\to '), valor: 10 ** dM };
        } else {
          resposta = ENERGIA[dM];
          tol = 0.05;
          const passos = { 1: '32', 2: '32 \\times 32 \\approx 1000', 3: '1000 \\times 32 \\approx 32\\,000' };
          ex = {
            enunciado: enunciadoBase + 'Quantas vezes mais energia libertou o segundo, aproximadamente?',
            resolucao: [passoDM, { passo: 'Razão das energias', porque: 'Cada grau de magnitude a mais quer dizer cerca de 32 vezes mais energia libertada no foco: 1 grau ≈ 32 vezes, 2 graus 1000 vezes, 3 graus ≈ 32 000 vezes.', calculo: passos[dM] }],
          };
          add('usou_o_fator_da_amplitude', 10 ** dM, 'Usaste 10 vezes por grau, que é o fator da amplitude, e obtiveste ' + ampTxt(dM) + '. Na energia, cada grau dá cerca de 32 vezes mais: ' + enTxt(dM) + ' vezes.');
          if (dM >= 2) add('multiplicou_32_pela_diferenca', 32 * dM, 'Multiplicaste 32 por ' + dM + ' e obtiveste ' + 32 * dM + '. Cada grau multiplica a energia por cerca de 32, por isso com ' + graus + ' multiplica-se ' + dM + ' vezes por 32: ' + enTxt(dM) + ' vezes.');
          // verificação: a energia cresce como a amplitude elevada a 1,5 (10^1,5 ≈ 32 por grau)
          const e = Geo().razaoEnergia(dM);
          verificacao = { passo: 'Pelo quadro da página: a energia cresce 1000 vezes por cada 2 graus (e ≈ 32 vezes por cada grau)', calculo: '10^{' + A.tex(1.5 * dM, 1) + '} \\approx ' + A.tex(Math.round(e)), valor: e };
        }
        Object.assign(ex, { dados: { contexto, dM, M1, M2 } });
        return A.fechar(rng, formato, ex, { resposta, toleranciaRelativa: tol, unidade: 'vezes', erros, verificacao });
      });
    },
    verificarIndependente(p) {
      const d = p.dados;
      if (d.contexto === 'nomograma') {
        // leitura gráfica nas marcas desenhadas da figura (outro caminho que não a fórmula)
        if (!(d.dt_s <= Manual.dadosGeologia.nomograma.dtMax_s)) return false;
        const v = leituraGrafica(d.A_mm, d.dt_s);
        return v !== null && A.confere(p, v);
      }
      const m = p.enunciado.match(/magnitude (\d+,\d) e o segundo magnitude (\d+,\d)/);
      if (!m) return false;
      const dM = Math.round(Number(m[2].replace(',', '.')) - Number(m[1].replace(',', '.')));
      let v = 1;
      for (let i = 0; i < dM; i++) v *= d.contexto === 'amplitude' ? 10 : 10 ** 1.5;
      return A.confere(p, v);
    },
    limites(p) {
      const d = p.dados;
      if (d.contexto === 'nomograma') return Number.isInteger(d.dt_s) && d.dt_s >= 2 && d.dt_s <= Manual.dadosGeologia.nomograma.dtMax_s && d.A_mm > 0 && d.A_mm <= 100;
      return [1, 2, 3].includes(d.dM) && Math.abs(d.M2 - d.M1 - d.dM) < 1e-9;
    },
  });

  // ---------------------------------------------------------------- magnitude ou intensidade
  // mede: 'energia' (magnitude) ou 'efeitos' (intensidade): o que a característica avalia (método independente).
  const ESCALAS = [
    { id: 'energia-foco', texto: 'mede a energia libertada no foco do sismo', mede: 'energia' },
    { id: 'uma-so', texto: 'tem o mesmo valor para o sismo inteiro, seja qual for o local de onde se observa', mede: 'energia' },
    { id: 'sismograma', texto: 'calcula-se a partir da amplitude máxima das ondas registadas num sismograma', mede: 'energia' },
    { id: 'aberta', texto: 'usa uma escala aberta, sem nenhum valor máximo', mede: 'energia' },
    { id: 'dez-vezes', texto: 'aumenta 1 grau quando a amplitude máxima das ondas é 10 vezes maior', mede: 'energia' },
    { id: 'nomograma', texto: 'lê-se num gráfico, a partir do intervalo S–P e da amplitude das ondas', mede: 'energia' },
    { id: 'efeitos', texto: 'avalia os efeitos do sismo num certo local', mede: 'efeitos' },
    { id: 'romana', texto: 'tem 12 graus, escritos em numeração romana, de I a XII', mede: 'efeitos' },
    { id: 'inqueritos', texto: 'obtém-se por inquéritos à população e pela observação dos danos', mede: 'efeitos' },
    { id: 'epicentro', texto: 'costuma ter um valor maior perto do epicentro e menor longe dele', mede: 'efeitos' },
    { id: 'isossistas', texto: 'permite traçar isossistas, linhas que unem os locais com o mesmo valor', mede: 'efeitos' },
    { id: 'aterro', texto: 'é maior numa cidade construída sobre aterros, que amplificam as ondas, do que noutra sobre rocha dura, à mesma distância', mede: 'efeitos' },
  ];
  for (const s of ESCALAS) { s.certo = s.mede === 'energia' ? 'magnitude' : 'intensidade'; s.errado = s.certo === 'magnitude' ? 'intensidade' : 'magnitude'; }
  const escalaDe = (s) => (s.mede === 'energia' ? 'magnitude' : 'intensidade');
  const explicaEscala = (s) => (s.certo === 'magnitude'
    ? 'É uma característica da magnitude, que mede a energia libertada no foco: é uma só para cada sismo e calcula-se a partir dos sismogramas.'
    : 'É uma característica da intensidade, que avalia os efeitos num local (o que as pessoas sentiram e os danos), muda de local para local e vai de I a XII.');

  registarGrelha({
    subtema: 'sismologia', tipo: 'escala', nome: 'Magnitude ou intensidade de um sismo',
    situacoes: () => ESCALAS,
    criterio: () => ({ passo: 'Lembrar a diferença', porque: 'A **magnitude** mede a energia libertada no foco: é uma só para cada sismo e calcula-se a partir da amplitude das ondas no sismograma. A **intensidade** avalia os efeitos num local (escala de Mercalli modificada, de I a XII): muda de local para local.' }),
    explica: (ctx, s) => explicaEscala(s),
    enunciado2: (ctx, s1, s2) => 'Considera duas formas de descrever um sismo. A primeira ' + s1.texto + '; a segunda ' + s2.texto + '. A que se refere cada uma?',
    enunciado1: (ctx, s) => 'Considera esta característica de uma forma de avaliar os sismos: ' + s.texto + '. ',
    frase: (ctx, s, v) => 'Refere-se à ' + v + '.',
    molde: (ctx, a, b) => 'A primeira refere-se à ' + a + '; a segunda, à ' + b + '.',
    parte: (ctx, k, s) => 'A ' + ORDF[k] + ' refere-se à ' + s.certo + ', não à ' + s.errado + '. ' + explicaEscala(s),
    codigo: (ctx, s) => (s.certo === 'magnitude' ? 'magnitude_como_intensidade' : 'intensidade_como_magnitude'),
    duplo: 'confundiu_intensidade_com_magnitude',
    verificar: (ctx, s) => escalaDe(s),
    passoVer: () => 'Ver se avalia a energia libertada no foco ou os efeitos num local',
    calc: (ctx, s) => txt(s.mede === 'energia' ? 'energia no foco' : 'efeitos num local') + ' \\Rightarrow ' + txt(escalaDe(s)),
  });

  // ---------------------------------------------------------------- tipo de onda (vocabulário fixo: P, S, L, R)
  // prop: o que a descrição diz → onda, pelo quadro das ondas da página (método independente).
  const ONDAS = ['P', 'S', 'L', 'R'];
  const PELA_PROP = {
    ordem: { 1: 'P', 2: 'S', 3: 'L', 4: 'R' },
    movimento: { longitudinal: 'P', transversal: 'S', horizontal: 'L', eliptico: 'R' },
    meio: { liquidos: 'P', 'so-solidos': 'S' },
  };
  const ONDAS_CORPUS = [
    { id: 'p-primeiras', texto: 'são as primeiras a chegar aos sismógrafos à superfície, porque são as mais rápidas', prop: ['ordem', 1] },
    { id: 'p-compressoes', texto: 'as partículas oscilam na direção em que a onda se propaga, em compressões e distensões', prop: ['movimento', 'longitudinal'] },
    { id: 'p-liquidos', texto: 'propagam-se nos sólidos, nos líquidos e nos gases, e atravessam o núcleo externo', prop: ['meio', 'liquidos'] },
    { id: 's-segundas', texto: 'são ondas de volume que chegam ao sismógrafo em segundo lugar', prop: ['ordem', 2] },
    { id: 's-transversais', texto: 'as partículas oscilam perpendicularmente à direção de propagação, em profundidade, como numa corda agitada', prop: ['movimento', 'transversal'] },
    { id: 's-solidos', texto: 'propagam-se pelo interior da Terra, mas só nos sólidos, e param no núcleo externo, que é líquido', prop: ['meio', 'so-solidos'] },
    { id: 'l-terceiras', texto: 'são as primeiras ondas de superfície a chegar, depois das duas ondas de volume', prop: ['ordem', 3] },
    { id: 'l-horizontal', texto: 'as partículas oscilam na horizontal, de um lado para o outro, perpendicularmente à propagação, e o movimento enfraquece em profundidade', prop: ['movimento', 'horizontal'] },
    { id: 'l-lado', texto: 'abanam o solo de lado, na horizontal, com grande amplitude, só junto à superfície', prop: ['movimento', 'horizontal'] },
    { id: 'r-ultimas', texto: 'chegam no fim do sismograma, com grande amplitude, depois de todas as outras', prop: ['ordem', 4] },
    { id: 'r-elipses', texto: 'junto à superfície, as partículas descrevem elipses num plano vertical, em movimento retrógrado', prop: ['movimento', 'eliptico'] },
    { id: 'r-mar', texto: 'fazem o solo subir e descer em elipses, com grande amplitude, como a superfície do mar com a ondulação', prop: ['movimento', 'eliptico'] },
  ];
  for (const s of ONDAS_CORPUS) s.certo = PELA_PROP[s.prop[0]][s.prop[1]];
  const ondaDe = (s) => PELA_PROP[s.prop[0]][s.prop[1]];
  const CARACTERISTICAS = {
    P: 'as ondas P (primárias) são de volume, longitudinais e as mais rápidas, e atravessam sólidos, líquidos e gases',
    S: 'as ondas S (secundárias) são de volume, transversais, chegam em segundo lugar e não atravessam os líquidos',
    L: 'as ondas L (de Love) são de superfície, e as partículas oscilam na horizontal, perpendicularmente à propagação',
    R: 'as ondas R (de Rayleigh) são de superfície e as mais lentas, e as partículas descrevem elipses num plano vertical',
  };
  function codigoOnda(certo, escolhida) {
    const par = [certo, escolhida].sort().join('');
    if (par === 'PS') return 'trocou_ondas_p_com_s';
    if (par === 'LR') return 'trocou_ondas_l_com_r';
    return { P: 'tomou_por_ondas_p', S: 'tomou_por_ondas_s', L: 'tomou_por_ondas_l', R: 'tomou_por_ondas_r' }[escolhida];
  }
  const explicaOnda = (s) => 'São ondas ' + s.certo + ': ' + CARACTERISTICAS[s.certo] + '.';

  registar({
    subtema: 'sismologia', tipo: 'ondas', nome: 'Tipo de onda sísmica pelas características',
    formatos: ['escolha', 'vf'], corpus: ONDAS_CORPUS,
    gerar(semente, { formato, rng }) {
      return tentar(() => {
        const v = escolher(rng, ONDAS);
        const s = escolher(rng, ONDAS_CORPUS.filter((e) => e.certo === v));
        const ex = {
          enunciado: 'Repara nesta descrição de umas ondas sísmicas: ' + s.texto + '. ',
          resolucao: [
            { passo: 'Lembrar as quatro ondas', porque: 'De volume: P (longitudinais, as mais rápidas) e S (transversais, só nos sólidos). De superfície: L (oscilação horizontal) e R (elipses num plano vertical, as mais lentas).' },
            { passo: 'Identificar a onda', porque: explicaOnda(s) },
          ],
          dados: {},
          verificacao: { passo: 'Procurar a característica no quadro das ondas sísmicas', calculo: txt({ ordem: 'ordem de chegada: ', movimento: 'movimento: ', meio: 'meios: ' }[s.prop[0]] + s.prop[1]) + ' \\Rightarrow ' + txt('ondas ' + ondaDe(s)) },
          esquema: { id: 'bg-ondas', opcoes: { tipo: s.certo } },
        };
        if (formato === 'vf') {
          return vfUma(rng, ex, s, {
            falso: (r, x) => escolher(r, ONDAS.filter((o) => o !== x.certo)),
            frase: (x, o) => 'São ondas ' + o + '.',
            erroFalsa: (x, o) => ({ codigo: codigoOnda(x.certo, o), explicacao: maiuscula(CARACTERISTICAS[o]) + '. ' + explicaOnda(x) }),
            erroVerdadeira: (x) => ({ codigo: 'nao_reconheceu_o_tipo_de_onda', explicacao: respondeuFalso(explicaOnda(x)) }),
            verificar: ondaDe,
          });
        }
        const erros = ONDAS.filter((o) => o !== s.certo).map((o) => ({
          codigo: codigoOnda(s.certo, o),
          texto: 'Ondas ' + o + '.',
          explicacao: 'Escolheste «Ondas ' + o + '». Mas ' + CARACTERISTICAS[o] + '. ' + explicaOnda(s),
        }));
        ex.enunciado += 'Que ondas são?';
        ex.dados.id = s.id;
        return A.fecharTexto(rng, ex, 'Ondas ' + s.certo + '.', erros, 'Ondas ' + ondaDe(s) + '.');
      });
    },
    verificarIndependente(p) {
      const s = ONDAS_CORPUS.find((e) => e.id === p.dados.id);
      if (!s) return false;
      if (p.formato === 'vf') return p.correta === (ondaDe(s) === p.dados.afirma);
      return p.opcoes[p.correta] === 'Ondas ' + ondaDe(s) + '.';
    },
    limites(p) {
      return ONDAS_CORPUS.some((e) => e.id === p.dados.id);
    },
  });

  // ================================================================ estrutura-interna
  // ---------------------------------------------------------------- descontinuidades
  // Situações com a profundidade (km) e a variação de velocidade (valores de Manual.dadosGeologia). A verificação usa a
  // profundidade (Manual.geologia.descontinuidadeDe). Famílias: Mohorovičić/Gutenberg e Gutenberg/Lehmann.
  const NOME_DESC = { moho: 'Mohorovičić', gutenberg: 'Gutenberg', lehmann: 'Lehmann' };
  let cacheDesc = null;
  function descontinuidades() {
    if (cacheDesc) return cacheDesc;
    const V = D().velocidades, DS = D().descontinuidades, R = D().camadas.raioKm;
    const v = (x) => '≈ ' + dec(x);
    const c = (km) => milhares(R - km);
    const lista = [
      { id: 'moho-oceano', prof: 7, texto: 'num perfil oceânico, a cerca de 7 km de profundidade, a velocidade das ondas P aumenta bruscamente de ' + v(V.crosta.P) + ' para ' + v(V.mantoSuperior.P) + ' km/s', certo: 'moho', errado: 'gutenberg' },
      { id: 'moho-abissal', prof: 9, texto: 'numa planície abissal, a cerca de 9 km de profundidade, as ondas S passam bruscamente de ' + v(V.crosta.S) + ' para ' + v(V.mantoSuperior.S) + ' km/s', certo: 'moho', errado: 'gutenberg' },
      { id: 'moho-planicie', prof: 35, texto: 'numa planície continental, a cerca de 35 km de profundidade, as ondas P passam bruscamente de ' + v(V.crosta.P) + ' para ' + v(V.mantoSuperior.P) + ' km/s', certo: 'moho', errado: 'gutenberg' },
      { id: 'moho-montanhas', prof: 65, texto: 'numa grande cadeia de montanhas, a cerca de 65 km de profundidade, as ondas P e S aceleram bruscamente (as P de ' + v(V.crosta.P) + ' para ' + v(V.mantoSuperior.P) + ' km/s)', certo: 'moho', errado: 'gutenberg' },
      { id: 'gut-s', prof: DS.gutenberg, texto: 'a cerca de ' + DS.gutenberg + ' km de profundidade, as ondas S deixam de se propagar', certo: 'gutenberg', errado: 'moho' },
      { id: 'gut-p', prof: DS.gutenberg, texto: 'a cerca de ' + DS.gutenberg + ' km de profundidade, a velocidade das ondas P cai bruscamente de ' + v(V.baseManto.P) + ' para ' + v(V.nucleoExterno.P) + ' km/s', certo: 'gutenberg', errado: 'moho' },
      { id: 'gut-centro', prof: DS.gutenberg, texto: 'a cerca de ' + c(DS.gutenberg) + ' km do centro da Terra, as ondas S deixam de se propagar e as P abrandam bruscamente', certo: 'gutenberg', errado: 'lehmann' },
      { id: 'gut-liquido', prof: DS.gutenberg, texto: 'a cerca de ' + DS.gutenberg + ' km de profundidade, as ondas S param e as P passam de ' + v(V.baseManto.P) + ' para ' + v(V.nucleoExterno.P) + ' km/s, ao entrar num meio líquido', certo: 'gutenberg', errado: 'lehmann' },
      { id: 'leh-p', prof: DS.lehmann, texto: 'a cerca de ' + DS.lehmann + ' km de profundidade, a velocidade das ondas P aumenta bruscamente, até ' + v(V.nucleoInterno.P) + ' km/s', certo: 'lehmann', errado: 'gutenberg' },
      { id: 'leh-centro', prof: DS.lehmann, texto: 'a cerca de ' + c(DS.lehmann) + ' km do centro da Terra, as ondas P aceleram bruscamente, ao entrar num meio sólido', certo: 'lehmann', errado: 'gutenberg' },
      { id: 'leh-solido', prof: DS.lehmann, texto: 'a cerca de ' + DS.lehmann + ' km de profundidade, o meio passa de líquido a sólido e as ondas P aceleram até ' + v(V.nucleoInterno.P) + ' km/s', certo: 'lehmann', errado: 'gutenberg' },
    ];
    for (const s of lista) { s.certo = NOME_DESC[s.certo]; s.errado = NOME_DESC[s.errado]; }
    return (cacheDesc = lista);
  }
  const descDe = (s) => NOME_DESC[Geo().descontinuidadeDe(s.prof)];
  const SEPARA = {
    'Mohorovičić': 'separa a crosta do manto: as ondas P e S aceleram bruscamente; fica a 5–10 km sob os oceanos e a 30–70 km sob os continentes',
    Gutenberg: 'separa o manto do núcleo externo, líquido, a cerca de 2900 km: as ondas S deixam de se propagar e as P abrandam bruscamente',
    Lehmann: 'separa o núcleo externo, líquido, do núcleo interno, sólido, a cerca de 5150 km: as ondas P aceleram',
  };
  const explicaDesc = (s) => 'É a descontinuidade de ' + s.certo + ', que ' + SEPARA[s.certo] + '.';

  registarGrelha({
    subtema: 'estrutura-interna', tipo: 'descontinuidade', nome: 'Descontinuidade pela profundidade e pela variação de velocidade',
    situacoes: descontinuidades,
    criterio: () => {
      const DS = D().descontinuidades;
      return { passo: 'Lembrar as descontinuidades', porque: '**Mohorovičić**: crosta–manto, a ' + DS.moho.oceano.join('–') + ' km sob os oceanos e ' + DS.moho.continente.join('–') + ' km sob os continentes; as ondas aceleram. **Gutenberg**: manto–núcleo, a ≈ ' + DS.gutenberg + ' km; as S param e as P abrandam. **Lehmann**: núcleo externo–núcleo interno, a ≈ ' + DS.lehmann + ' km; as P aceleram.' };
    },
    explica: (ctx, s) => explicaDesc(s),
    enunciado2: (ctx, s1, s2) => 'Em dois estudos sísmicos encontrou-se uma descontinuidade. No primeiro, ' + s1.texto + '. No segundo, ' + s2.texto + '. Que descontinuidade é cada uma?',
    enunciado1: (ctx, s) => 'Num estudo sísmico, ' + s.texto + '. ',
    frase: (ctx, s, v) => 'É a descontinuidade de ' + v + '.',
    molde: (ctx, a, b) => 'A primeira é a de ' + a + '; a segunda, a de ' + b + '.',
    parte: (ctx, k, s) => 'A ' + ORDF[k] + ' é a de ' + s.certo + ', não a de ' + s.errado + '. ' + explicaDesc(s),
    codigo: (ctx, s) => ([s.certo, s.errado].includes('Lehmann') ? 'trocou_gutenberg_com_lehmann' : 'trocou_gutenberg_com_mohorovicic'),
    duplo: 'errou_as_duas_descontinuidades',
    verificar: (ctx, s) => descDe(s),
    passoVer: () => 'Ver a que descontinuidade corresponde a profundidade',
    calc: (ctx, s) => A.tex(s.prof) + '\\ ' + txt('km de profundidade') + ' \\Rightarrow ' + txt(descDe(s)),
    esquema: () => ({ id: 'fig-interior-terra' }),
  });

  // ---------------------------------------------------------------- zonas de sombra (ângulos sorteados)
  // Ângulos inteiros a ≥ 2° dos limites de Manual.dadosGeologia.sombra (103°–142° nas P; 103° nas S).
  // Contexto P: a resposta «chegam» usa sempre um ângulo depois da zona de sombra (as P voltam a chegar) e «não chegam»
  // um ângulo dentro dela; contexto S: «chegam» antes dos 103° e «não chegam» depois dos 142°. Assim, as duas regras de
  // bolso erradas («para lá de 103° não chega nada», «as S também voltam depois de 142°») não acertam mais do que ao acaso.
  // A verificação usa a tabela de receção (Manual.geologia.recebeOndas).
  const ESTACOES = ['A', 'B'];
  function zonasSombra(onda) {
    const s = D().sombra;
    return onda === 'P'
      ? { chegam: [s.P[1] + 2, 178], 'não chegam': [s.P[0] + 2, s.P[1] - 2] }
      : { chegam: [5, s.S - 2], 'não chegam': [s.P[1] + 2, 178] };
  }
  const recebe = (onda, a) => (Geo().recebeOndas(a)[onda] ? 'chegam' : 'não chegam');
  function situacaoSombra(onda, a) {
    const certo = recebe(onda, a);
    return { id: onda + '-' + a, angulo: a, certo, errado: certo === 'chegam' ? 'não chegam' : 'chegam' };
  }
  function explicaSombra(onda, s) {
    const S = D().sombra;
    if (onda === 'P') {
      return s.certo === 'chegam'
        ? 'A ' + s.angulo + '°, para lá de ' + S.P[1] + '°, as ondas P diretas voltam a chegar, depois de atravessarem o núcleo, onde se refratam.'
        : 'A ' + s.angulo + '°, entre ' + S.P[0] + '° e ' + S.P[1] + '°, fica a zona de sombra das ondas P: ao entrarem no núcleo, abrandam e refratam-se, e não chegam aí diretamente.';
    }
    return s.certo === 'chegam'
      ? 'A ' + s.angulo + '°, antes dos ' + S.S + '°, as ondas S diretas chegam: o seu caminho não passa pelo núcleo externo.'
      : 'A ' + s.angulo + '°, para lá dos ' + S.S + '°, as ondas S diretas não chegam: teriam de atravessar o núcleo externo, que é líquido.';
  }
  function codigoSombra(onda, s) {
    if (onda === 'P') return s.certo === 'chegam' ? 'esqueceu_que_as_p_voltam_a_chegar' : 'ignorou_a_zona_de_sombra';
    return s.certo === 'chegam' ? 'negou_as_ondas_s_antes_da_sombra' : 'ondas_s_alem_da_sombra_das_s';
  }

  registarGrelha({
    subtema: 'estrutura-interna', tipo: 'sombra', nome: 'Zonas de sombra: receção das ondas P e S diretas', contextos: ['P', 'S'],
    sortear: (rng, onda) => {
      const v = escolher(rng, ['chegam', 'não chegam']);
      const [a, b] = zonasSombra(onda)[v];
      return situacaoSombra(onda, inteiro(rng, a, b));
    },
    situacao: (onda, id) => {
      const m = /^([PS])-(\d+)$/.exec(id);
      return m && m[1] === onda ? situacaoSombra(onda, Number(m[2])) : null;
    },
    dentro: (onda, s) => { const S = D().sombra; return [S.P[0], S.P[1], S.S].every((l) => Math.abs(s.angulo - l) >= 2); },
    dadosVf: (s) => ({ angulo: s.angulo }),
    dadosEscolha: (s1, s2) => ({ angulos: [s1.angulo, s2.angulo] }),
    criterio: () => {
      const S = D().sombra;
      return { passo: 'Lembrar as zonas de sombra', porque: 'As ondas **P** diretas não chegam entre ' + S.P[0] + '° e ' + S.P[1] + '° de distância epicentral (refratam-se ao entrar no núcleo) e voltam a chegar para lá de ' + S.P[1] + '°. As ondas **S** diretas não chegam para lá de ' + S.S + '°, porque não atravessam o núcleo externo, que é líquido.' };
    },
    explica: explicaSombra,
    enunciado2: (onda, s1, s2) => 'Duas estações sismográficas registam o mesmo sismo. A estação A fica a ' + s1.angulo + '° de distância epicentral e a estação B a ' + s2.angulo + '°. Chegam a cada estação ondas ' + onda + ' diretas?',
    enunciado1: (onda, s) => 'Uma estação sismográfica fica a ' + s.angulo + '° de distância epicentral de um sismo. ',
    frase: (onda, s, v) => 'Na estação, as ondas ' + onda + ' diretas ' + v + '.',
    molde: (onda, a, b) => 'Na estação A, as ondas ' + onda + ' diretas ' + a + '; na B, ' + b + '.',
    parte: (onda, k, s) => 'Na estação ' + ESTACOES[k] + ', as ondas ' + onda + ' diretas ' + s.certo + '. ' + explicaSombra(onda, s),
    codigo: codigoSombra,
    duplo: 'errou_as_duas_estacoes',
    verificar: (onda, s) => recebe(onda, s.angulo),
    passoVer: (onda) => 'Ver em que faixa da tabela de receção das ondas ' + onda + ' fica o ângulo',
    calc: (onda, s) => A.tex(s.angulo) + '^\\circ \\Rightarrow ' + txt('ondas ' + onda + ' ' + recebe(onda, s.angulo)),
    esquema: (onda, s) => ({ id: 'bg-sombra', opcoes: { angulo: s.angulo } }),
  });

  // ---------------------------------------------------------------- camadas (modelos composicional e físico)
  // Atributos para a verificação: composicao (a camada define-se pela composição: crosta) ou estado (rigida, plastica,
  // liquida, solida-centro) e, nas rígidas, se é a de fora (topo 0 km: litosfera) ou a de dentro (mesosfera).
  // Famílias: litosfera/crosta, litosfera/astenosfera, astenosfera/mesosfera, núcleo externo/núcleo interno.
  const ROTULO_CAMADA = { litosfera: 'a litosfera', crosta: 'a crosta', astenosfera: 'a astenosfera', mesosfera: 'a mesosfera', 'núcleo externo': 'o núcleo externo', 'núcleo interno': 'o núcleo interno' };
  let cacheCamadas = null;
  function camadas() {
    if (cacheCamadas) return cacheCamadas;
    const C = D().camadas, DS = D().descontinuidades;
    const ast = C.astenosferaKm;
    const lista = [
      { id: 'lito-placas', texto: 'uma camada rígida, com cerca de ' + C.litosferaKm + ' km de espessura média, dividida em placas que se deslocam', estado: 'rigida', topo: 0, certo: 'litosfera', errado: 'crosta' },
      { id: 'lito-dorsais', texto: 'a camada rígida que se forma nas dorsais e que mergulha nas fossas, com cerca de ' + C.litosferaKm + ' km de espessura', estado: 'rigida', topo: 0, certo: 'litosfera', errado: 'crosta' },
      { id: 'crosta-moho', texto: 'a camada mais superficial, de rochas graníticas nos continentes e basálticas nos oceanos, por cima da descontinuidade de Mohorovičić', composicao: true, certo: 'crosta', errado: 'litosfera' },
      { id: 'crosta-espessura', texto: 'a camada definida pela composição que tem ' + DS.moho.oceano.join(' a ') + ' km de espessura sob os oceanos e ' + DS.moho.continente.join(' a ') + ' km sob os continentes', composicao: true, certo: 'crosta', errado: 'litosfera' },
      { id: 'lito-sobre', texto: 'a camada rígida e quebradiça que assenta numa camada plástica e que se parte em placas', estado: 'rigida', topo: 0, certo: 'litosfera', errado: 'astenosfera' },
      { id: 'lito-sismos', texto: 'a camada de fora, que se comporta como um sólido rígido e onde se dão quase todos os sismos', estado: 'rigida', topo: 0, certo: 'litosfera', errado: 'astenosfera' },
      { id: 'asteno-placas', texto: 'a camada sólida, mas plástica, de cerca de ' + ast.topo + ' km até ' + ast.base.join('–') + ' km de profundidade, sobre a qual deslizam as placas', estado: 'plastica', certo: 'astenosfera', errado: 'litosfera' },
      { id: 'asteno-fusao', texto: 'a camada em que as rochas estão perto do ponto de fusão e se deformam muito lentamente, logo abaixo das placas', estado: 'plastica', certo: 'astenosfera', errado: 'litosfera' },
      { id: 'asteno-isostasia', texto: 'a camada pouco rígida em que as placas «flutuam», em equilíbrio isostático, como blocos de madeira na água', estado: 'plastica', certo: 'astenosfera', errado: 'mesosfera' },
      { id: 'asteno-fundir', texto: 'a camada sólida e pouco rígida onde uma pequena parte das rochas pode fundir e dar magma, sob as dorsais', estado: 'plastica', certo: 'astenosfera', errado: 'mesosfera' },
      { id: 'meso-pressao', texto: 'a camada sólida e de novo mais rígida, por causa da enorme pressão, que vai até cerca de ' + DS.gutenberg + ' km', estado: 'rigida', topo: ast.base[1], certo: 'mesosfera', errado: 'astenosfera' },
      { id: 'meso-funda', texto: 'a camada do modelo físico entre a base da camada plástica, a ' + ast.base.join('–') + ' km, e a descontinuidade de Gutenberg', estado: 'rigida', topo: ast.base[1], certo: 'mesosfera', errado: 'astenosfera' },
      { id: 'ne-liquido', texto: 'a camada líquida, entre cerca de ' + DS.gutenberg + ' e ' + DS.lehmann + ' km, que as ondas S não atravessam', estado: 'liquida', certo: 'núcleo externo', errado: 'núcleo interno' },
      { id: 'ne-magnetico', texto: 'a camada de ferro e níquel fundidos, cujos movimentos geram o campo magnético da Terra', estado: 'liquida', certo: 'núcleo externo', errado: 'núcleo interno' },
      { id: 'ni-solido', texto: 'a camada sólida que vai de cerca de ' + DS.lehmann + ' km até ao centro, apesar da temperatura muito elevada', estado: 'solida-centro', certo: 'núcleo interno', errado: 'núcleo externo' },
      { id: 'ni-pressao', texto: 'a esfera central de ferro e níquel, que se mantém sólida por causa da enorme pressão', estado: 'solida-centro', certo: 'núcleo interno', errado: 'núcleo externo' },
    ];
    return (cacheCamadas = lista);
  }
  function camadaDe(s) {
    if (s.composicao) return 'crosta';
    if (s.estado === 'liquida') return 'núcleo externo';
    if (s.estado === 'solida-centro') return 'núcleo interno';
    if (s.estado === 'plastica') return 'astenosfera';
    if (s.estado === 'rigida') return s.topo === 0 ? 'litosfera' : 'mesosfera';
    return null;
  }
  const SOBRE_CAMADA = {
    litosfera: 'a litosfera é a camada rígida de fora, do modelo físico, formada pela crosta e pela parte de cima do manto e dividida em placas',
    crosta: 'a crosta é a camada de fora do modelo composicional, que acaba na descontinuidade de Mohorovičić; é só uma parte da litosfera',
    astenosfera: 'a astenosfera é sólida, mas plástica (pouco rígida), e fica logo por baixo da litosfera',
    mesosfera: 'a mesosfera é sólida e mais rígida do que a astenosfera, por causa da pressão, e vai até ao núcleo',
    'núcleo externo': 'o núcleo externo é líquido (as ondas S não o atravessam), e os seus movimentos geram o campo magnético',
    'núcleo interno': 'o núcleo interno é sólido, apesar da temperatura, por causa da enorme pressão',
  };
  const CODIGO_CAMADA = {
    'crosta|litosfera': 'confundiu_litosfera_com_crosta', 'astenosfera|litosfera': 'trocou_litosfera_com_astenosfera',
    'astenosfera|mesosfera': 'trocou_astenosfera_com_mesosfera', 'núcleo externo|núcleo interno': 'trocou_nucleo_externo_com_interno',
  };
  const explicaCamada = (s) => 'É ' + ROTULO_CAMADA[s.certo] + ': ' + SOBRE_CAMADA[s.certo] + '.';

  registarGrelha({
    subtema: 'estrutura-interna', tipo: 'camada', nome: 'Camada da Terra pelo modelo composicional ou físico', rotulos: ROTULO_CAMADA,
    situacoes: camadas,
    criterio: () => ({ passo: 'Lembrar os dois modelos', porque: 'O **modelo composicional** usa a composição: crosta (continental e oceânica), manto e núcleo. O **modelo físico** usa o comportamento: litosfera (rígida), astenosfera (plástica), mesosfera (rígida), núcleo externo (líquido) e núcleo interno (sólido). A litosfera não é a crosta: inclui também a parte de cima do manto.' }),
    explica: (ctx, s) => explicaCamada(s),
    enunciado2: (ctx, s1, s2) => 'Considera duas camadas da Terra. A primeira é ' + s1.texto + '. A segunda é ' + s2.texto + '. Que camada é cada uma?',
    enunciado1: (ctx, s) => 'Considera ' + s.texto + '. ',
    frase: (ctx, s, v) => 'Esta camada é ' + ROTULO_CAMADA[v] + '.',
    molde: (ctx, a, b) => 'A primeira é ' + ROTULO_CAMADA[a] + '; a segunda, ' + ROTULO_CAMADA[b] + '.',
    parte: (ctx, k, s) => 'A ' + ORDF[k] + ' é ' + ROTULO_CAMADA[s.certo] + ', não ' + ROTULO_CAMADA[s.errado] + '. ' + maiuscula(SOBRE_CAMADA[s.certo]) + '.',
    codigo: (ctx, s) => CODIGO_CAMADA[familia(s)],
    duplo: 'errou_as_duas_camadas',
    verificar: (ctx, s) => camadaDe(s),
    passoVer: () => 'Ver se a descrição usa a composição ou o comportamento (rígido, plástico, líquido, sólido) e a posição',
    calc: (ctx, s) => txt(s.composicao ? 'composição, até à Moho' : { rigida: 'rígida', plastica: 'plástica', liquida: 'líquida', 'solida-centro': 'sólida, no centro' }[s.estado] + (s.estado === 'rigida' ? (s.topo === 0 ? ', à superfície' : ', em profundidade') : '')) + ' \\Rightarrow ' + txt(camadaDe(s)),
    esquema: (ctx, s) => ({ id: s.composicao ? 'fig-interior-terra' : 'fig-interior-terra-fisico' }),
  });

  // ---------------------------------------------------------------- métodos diretos e indiretos
  // doInterior: estuda-se material do interior da Terra que se pode tocar → método direto (método independente).
  // Os meteoritos são um método indireto (a página): não são material do interior da Terra.
  const METODOS = [
    { id: 'xenolitos', texto: 'analisar xenólitos, fragmentos do manto arrancados e trazidos à superfície pelo magma', doInterior: true },
    { id: 'kola', texto: 'examinar as rochas tiradas de uma sondagem com mais de 12 km, na península de Kola (Rússia)', doInterior: true },
    { id: 'mina', texto: 'recolher amostras de rocha no fundo de uma mina de ouro, a quase 4 km de profundidade', doInterior: true },
    { id: 'lavas', texto: 'analisar a composição química das lavas expelidas por um vulcão', doInterior: true },
    { id: 'afloramento', texto: 'estudar rochas formadas em profundidade e hoje à vista, depois de a erosão ter removido as que as cobriam', doInterior: true },
    { id: 'sismologia', texto: 'registar a velocidade das ondas sísmicas que atravessam milhares de km de rochas do interior', doInterior: false },
    { id: 'gravimetria', texto: 'medir pequenas variações do campo gravítico por cima de rochas de densidades diferentes', doInterior: false },
    { id: 'geomagnetismo', texto: 'estudar o campo magnético, gerado no núcleo externo', doInterior: false },
    { id: 'geotermia', texto: 'medir o aumento da temperatura com a profundidade, até 3 km, no fundo de uma mina', doInterior: false },
    { id: 'meteoritos', texto: 'analisar meteoritos, restos de corpos do Sistema Solar formados com os mesmos materiais do nosso planeta', doInterior: false },
  ];
  for (const s of METODOS) { s.certo = s.doInterior ? 'direto' : 'indireto'; s.errado = s.doInterior ? 'indireto' : 'direto'; }
  const metodoDe = (s) => (s.doInterior ? 'direto' : 'indireto');
  const explicaMetodo = (s) => (s.doInterior
    ? 'Observa-se e analisa-se material do interior que se pode tocar: é um método direto.'
    : 'Mede-se uma propriedade física, ou estuda-se material que não vem do interior da Terra, e deduz-se como é o interior: é um método indireto.');

  registarGrelha({
    subtema: 'estrutura-interna', tipo: 'metodo', nome: 'Métodos diretos e indiretos de estudo do interior da Terra',
    situacoes: () => METODOS,
    criterio: () => ({ passo: 'Lembrar a diferença', porque: 'Os **métodos diretos** observam materiais do interior que se podem tocar (afloramentos, minas, sondagens, lavas e xenólitos). Os **métodos indiretos** medem propriedades físicas a partir da superfície (sismologia, gravimetria, geomagnetismo, geotermia) ou estudam os meteoritos.' }),
    explica: (ctx, s) => explicaMetodo(s),
    enunciado2: (ctx, s1, s2) => 'Considera duas formas de estudar o interior da Terra. A primeira é ' + s1.texto + '; a segunda é ' + s2.texto + '. De que tipo é cada uma?',
    enunciado1: (ctx, s) => 'Para estudar o interior da Terra, uma equipa vai ' + s.texto + '. ',
    frase: (ctx, s, v) => 'É um método ' + v + '.',
    molde: (ctx, a, b) => 'A primeira é um método ' + a + '; a segunda, ' + b + '.',
    parte: (ctx, k, s) => 'A ' + ORDF[k] + ' é um método ' + s.certo + ', não ' + s.errado + '. ' + explicaMetodo(s),
    codigo: (ctx, s) => (s.doInterior ? 'direto_como_indireto' : 'indireto_como_direto'),
    duplo: 'trocou_metodo_direto_com_indireto',
    verificar: (ctx, s) => metodoDe(s),
    passoVer: () => 'Ver se se estuda material do interior da Terra que se pode tocar',
    calc: (ctx, s) => txt('material do interior? ' + (s.doInterior ? 'sim' : 'não')) + ' \\Rightarrow ' + txt(metodoDe(s)),
  });
})();
