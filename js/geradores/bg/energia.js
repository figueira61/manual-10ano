globalThis.Manual = globalThis.Manual || {};

// Geradores de Biologia e Geologia — Biologia, tema «Transformação e utilização de energia» (conteudos/bg/energia.js).
// Subtemas: respiracao-fermentacao, trocas-plantas e trocas-animais (ids <subtema>-<tipo>).
//
// Dois tipos de gerador (spec §7), como em obtencao-materia.js e distribuicao-materia.js:
// - de corpus (etapa da respiração aeróbia, processo e produto da fermentação, o que acontece a cada etapa sem O₂, variáveis da
//   atividade com leveduras, estado do estoma, sequência da abertura e do fecho, estrutura respiratória e ventilação, característica
//   da superfície respiratória e vantagem de uma estrutura, vantagem da circulação dupla completa e da contracorrente), com a fonte
//   de verdade de cada situação (campo certo) e os atributos de que a verificação independente (regra 5) deduz a resposta por outro
//   caminho (Manual.biologia.etapasRespiracao, semO2 e estadoEstoma);
// - numéricos e de dados: balanço de ATP (e de CO₂) para n glicoses (Manual.biologia.balancoRespiracao), tubos da atividade com
//   leveduras (Manual.biologia.co2Leveduras, com um pequeno ruído arredondado que não troca a ordem das condições) e abertura dos
//   estomas ao longo do dia (Manual.biologia.estadoEstoma aplicado a condições horárias).
//
// Regra 18 (não se adivinha pela forma): as opções de escolha são sempre uma grelha 2 × 2 de duas situações binárias (cada uma com
// o valor certo e a sua confusão típica); as confusões formam famílias (pares de valores) e sorteia-se a família, depois o sentido
// (qual dos dois é o certo) e só depois a situação. As opções repetem uma frase comum, para que os comprimentos fiquem na banda
// 0,8–1,25. Cada valor de cada família é certo em alguma situação (nenhuma opção é sempre certa ou sempre errada). Nos tubos das
// leveduras, a letra de cada tubo é sorteada independentemente do papel do tubo (o conjunto das opções não revela a resposta).
//
// Ciência (as decisões da spec): a glicólise ocorre no hialoplasma e é comum à fermentação e à respiração aeróbia; o ciclo de Krebs
// ocorre na matriz (CO₂, NADH, FADH₂ e 2 ATP por glicose); o O₂ só intervém como aceitador final da cadeia transportadora (cristas);
// sem O₂ a cadeia para, o NAD⁺ e o FAD não se regeneram e o ciclo de Krebs também para; na fermentação a redução do ácido pirúvico
// regenera o NAD⁺ e só a glicólise dá ATP. Nenhum item diz que o ciclo de Krebs «ocorre sem O₂»; «o O₂ entra no ciclo de Krebs» só
// aparece como erro típico. O total de 36 ATP é o valor usado no manual (a confirmar). O estoma abre com luz se houver água e o CO₂
// não for alto; sem água fecha (a falta de água sobrepõe-se à luz). «Ácido lático» e «ácido pirúvico», nunca lactato nem piruvato.
// Manual.dadosBiologia e Manual.biologia só são lidos dentro das funções (carregam depois deste ficheiro no index.html).
(function () {
  const G = Manual.geradores;
  const A = G.ajudas;
  const Bio = () => Manual.biologia;
  const DB = () => Manual.dadosBiologia;
  const inteiro = (rng, a, b) => Manual.aleatorio.inteiro(rng, a, b);
  const escolher = (rng, l) => l[inteiro(rng, 0, l.length - 1)];
  const tentar = (construir) => A.tentar(construir, 'energia');
  const maiuscula = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  // '%' e outros caracteres especiais de LaTeX não podem aparecer crus dentro de \text{…}
  // (₂, ₃ e ⁺ passam a índice ou expoente fora do \text, porque o texto de LaTeX não os desenha)
  const txt = (s) => '\\text{' + String(s).replace(/%/g, '\\%').replace(/₂/g, '}_2\\text{').replace(/₃/g, '}_3\\text{').replace(/⁺/g, '}^+\\text{') + '}';
  const dec = (x) => String(x).replace('.', ',');
  const ORD = ['primeiro', 'segundo'];
  const um = (x) => dec(x.toFixed(1));

  function registar(def) {
    return G.registar(Object.assign({ disciplina: 'bg', tema: 'energia', id: def.subtema + '-' + def.tipo }, def));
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
  //   enunciado2(ctx, s1, s2); enunciado1(ctx, s) (se acabar em vírgula, continua(ctx) é verdadeiro e a afirmação começa por minúscula);
  //   clausula(ctx, valor) → frase do valor («a etapa descrita ocorre na matriz»), da qual saem as opções («No primeiro caso, …; no
  //   segundo, ….») e a afirmação de V/F; codigos: tabela 'certo>errado' → código (e `codigo` da situação, se tiver um próprio);
  //   duplo(ctx) → código do erro nas duas situações; verificar(ctx, s) → valor pelo método independente; calc(ctx, s) e passoVer(ctx)
  //   → verificação; figura(ctx, s[]) → figuraEnunciado (só em V/F); formatos (por omissão escolha e V/F).
  function registarGrelha(o) {
    const achar = (ctx, id) => o.situacoes(ctx).find((e) => e.id === id);
    const molde = (ctx, a, b) => 'No primeiro caso, ' + o.clausula(ctx, a) + '; no segundo, ' + o.clausula(ctx, b) + '.';
    const codigo = (ctx, s) => s.codigo || o.codigos[s.certo + '>' + s.errado];
    const duplo = (ctx) => (typeof o.duplo === 'function' ? o.duplo(ctx) : o.duplo);
    const parte = (ctx, k, s) => 'No ' + ORD[k] + ' caso, ' + o.clausula(ctx, s.certo) + '. ' + o.explica(ctx, s);
    const formatos = o.formatos || ['escolha', 'vf'];
    const def = registar({
      subtema: o.subtema, tipo: o.tipo, nome: o.nome, formatos, contextos: o.contextos, molde,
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
              frase: (x, v) => (o.continua && o.continua(ctx) ? o.clausula(ctx, v) : maiuscula(o.clausula(ctx, v))) + '.',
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
        if (new Set(cs).size > 1 && (o.formatos || ['escolha', 'vf']).includes('escolha')) r.add(duplo(c));
      }
      return [...r];
    });
    return def;
  }

  const PAGINA = 'conteudos/bg/energia.js';
  const FONTE_RES = 'Página «Respiração aeróbia e fermentação» (' + PAGINA + '), de Campbell Biology (Urry et al.), cap. 9';
  const FONTE_TPL = 'Página «Trocas gasosas nas plantas» (' + PAGINA + '), de Campbell Biology (Urry et al.), cap. 36';
  const FONTE_TAN = 'Página «Trocas gasosas nos animais» (' + PAGINA + '), de Campbell Biology (Urry et al.), cap. 42';
  const FONTE_CIR = 'Página «Transporte nos animais» (conteudos/bg/distribuicao-materia.js), de Campbell Biology (Urry et al.), cap. 42';
  const sit = (fonte) => (id, texto, certo, errado, atributos) => Object.assign({ id, texto, certo, errado, fonte }, atributos);

  // «CODIGOS_ESCRITOS»: ver o fim do ficheiro (os códigos que saem de tabelas, escritos por extenso).
  // rótulos em português dos identificadores internos que aparecem na caixa de verificação
  const ROT = {
    glicolise: 'glicólise', acetilCoA: 'formação de acetil-CoA', krebs: 'ciclo de Krebs', cadeia: 'cadeia transportadora', reducaoPiruvato: 'redução do ácido pirúvico',
    camadas: 'camadas de células', distancia: 'distância curta', muco: 'muco', pelicula: 'película de água', numero: 'grande número', dobras: 'dobras', capilares: 'capilares', sangue: 'sangue',
    fina: 'fina', humida: 'húmida', grande: 'grande', vascularizada: 'vascularizada',
    alveolos: 'alvéolos', lamelas: 'lamelas', filamentos: 'filamentos', contracorrente: 'contracorrente', ventilacao: 'ventilação', fluxoAr: 'fluxo de ar',
    area: 'aumenta a área', gradiente: 'mantém o gradiente',
    ave: 'ave', mamifero: 'mamífero', anfibio: 'anfíbio', peixe: 'peixe', inseto: 'inseto', minhoca: 'minhoca',
    oposto: 'sentido oposto', mesmo: 'mesmo sentido',
    aberto: 'aberto', fechado: 'fechado', turgidas: 'túrgidas', flacidas: 'flácidas', abre: 'abre', fecha: 'fecha',
    aguaEntra: 'a água entra', aguaSai: 'a água sai',
    consome: 'consome O₂', liberta: 'liberta CO₂', nao: 'não',
    hialoplasma: 'no hialoplasma', matriz: 'na matriz da mitocôndria', cristas: 'nas cristas da mitocôndria',
    aerobia: 'respiração aeróbia', fermentacao: 'fermentação', para: 'para', continua: 'continua',
  };
  const rot = (x) => (Object.prototype.hasOwnProperty.call(ROT, x) ? ROT[x] : String(x));
  const lista = (l) => (l.length > 1 ? l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1] : l.join(''));

  // ================================================================ respiracao-fermentacao
  // ---------------------------------------------------------------- etapa da respiração aeróbia: local, ATP, O₂ e CO₂
  // etapa: identificador de Manual.biologia.etapasRespiracao('aerobia') (glicolise, acetilCoA, krebs, cadeia). O texto da situação
  // descreve a etapa sem dar o atributo que se pergunta (o local não aparece nas descrições do contexto «local», e assim por diante).
  const et = sit(FONTE_RES);
  const etapaDe = (id) => Bio().etapasRespiracao('aerobia').find((e) => e.etapa === id);
  const NOME_ETAPA = { glicolise: 'a glicólise', acetilCoA: 'a formação de acetil-CoA', krebs: 'o ciclo de Krebs', cadeia: 'a cadeia transportadora de eletrões' };
  const LOCAL_TXT = { hialoplasma: 'no hialoplasma', matriz: 'na matriz da mitocôndria', cristas: 'nas cristas da mitocôndria' };
  const LOCAL_ETAPA = [
    et('loc-gli-1', 'a etapa em que a glicose é degradada em duas moléculas de ácido pirúvico', 'hialoplasma', 'matriz', { etapa: 'glicolise', codigo: 'glicolise_na_matriz' }),
    et('loc-gli-2', 'a primeira etapa da degradação da glicose, comum à fermentação e à respiração aeróbia', 'hialoplasma', 'matriz', { etapa: 'glicolise', codigo: 'glicolise_na_matriz' }),
    et('loc-gli-3', 'a etapa que fornece o ácido pirúvico à fermentação e à respiração aeróbia', 'hialoplasma', 'cristas', { etapa: 'glicolise', codigo: 'glicolise_nas_cristas' }),
    et('loc-gli-4', 'a etapa em que o NAD⁺ é reduzido a NADH pela primeira vez, na degradação da glicose', 'hialoplasma', 'cristas', { etapa: 'glicolise', codigo: 'glicolise_nas_cristas' }),
    et('loc-ace-1', 'a formação de acetil-CoA, em que o ácido pirúvico perde CO₂', 'matriz', 'hialoplasma', { etapa: 'acetilCoA', codigo: 'etapa_da_matriz_no_hialoplasma' }),
    et('loc-kre-1', 'a etapa em que o acetil-CoA entra num ciclo de reações que forma NADH, FADH₂ e ATP', 'matriz', 'hialoplasma', { etapa: 'krebs', codigo: 'etapa_da_matriz_no_hialoplasma' }),
    et('loc-kre-2', 'o ciclo de Krebs', 'matriz', 'cristas', { etapa: 'krebs', codigo: 'ciclo_de_krebs_nas_cristas' }),
    et('loc-kre-3', 'a etapa em que o acetil-CoA é oxidado e se liberta CO₂, com formação de NADH e FADH₂', 'matriz', 'cristas', { etapa: 'krebs', codigo: 'ciclo_de_krebs_nas_cristas' }),
    et('loc-cad-1', 'a cadeia transportadora de eletrões', 'cristas', 'matriz', { etapa: 'cadeia', codigo: 'cadeia_transportadora_na_matriz' }),
    et('loc-cad-2', 'a etapa em que o O₂ é reduzido a H₂O', 'cristas', 'matriz', { etapa: 'cadeia', codigo: 'cadeia_transportadora_na_matriz' }),
    et('loc-cad-3', 'a etapa em que o NADH e o FADH₂ são oxidados', 'cristas', 'matriz', { etapa: 'cadeia', codigo: 'cadeia_transportadora_na_matriz' }),
    et('loc-cad-4', 'a fosforilação oxidativa, em que se forma a maior parte do ATP da respiração aeróbia', 'cristas', 'hialoplasma', { etapa: 'cadeia', codigo: 'cadeia_transportadora_no_hialoplasma' }),
    et('loc-cad-5', 'a etapa em que o O₂ é o aceitador final de eletrões', 'cristas', 'hialoplasma', { etapa: 'cadeia', codigo: 'cadeia_transportadora_no_hialoplasma' }),
  ];
  // ATP por glicose (Manual.dadosBiologia.respiracao.porGlicose): os valores vêm dos dados, não do texto
  const ATP_ETAPA = () => {
    const g = DB().respiracao.porGlicose;
    return { glicolise: g.glicolise.atp, krebs: g.krebs.atp, cadeia: g.cadeia.atp, acetilCoA: 0 };
  };
  const atpSit = (id, texto, etapa, errado, codigo) => et(id, texto, ATP_ETAPA()[etapa], ATP_ETAPA()[errado], { etapa, codigo });
  const ATP_ETAPAS = () => [
    atpSit('atp-gli-1', 'a glicólise, no hialoplasma', 'glicolise', 'cadeia', 'glicolise_com_o_atp_da_cadeia'),
    atpSit('atp-kre-1', 'o ciclo de Krebs, na matriz', 'krebs', 'cadeia', 'ciclo_de_krebs_com_o_atp_da_cadeia'),
    atpSit('atp-cad-1', 'a cadeia transportadora de eletrões, nas cristas', 'cadeia', 'glicolise', 'cadeia_com_o_atp_da_glicolise'),
    atpSit('atp-cad-2', 'a etapa em que o O₂ é reduzido a H₂O', 'cadeia', 'glicolise', 'cadeia_com_o_atp_da_glicolise'),
    atpSit('atp-gli-2', 'a etapa comum à fermentação e à respiração aeróbia', 'glicolise', 'acetilCoA', 'glicolise_sem_atp'),
    atpSit('atp-kre-2', 'a etapa em que o acetil-CoA é oxidado e se formam NADH e FADH₂', 'krebs', 'acetilCoA', 'krebs_sem_atp'),
    atpSit('atp-ace-1', 'a formação de acetil-CoA, na matriz', 'acetilCoA', 'glicolise', 'acetil_coa_com_atp'),
    atpSit('atp-ace-2', 'a etapa em que o ácido pirúvico perde CO₂ e forma NADH', 'acetilCoA', 'glicolise', 'acetil_coa_com_atp'),
    atpSit('atp-cad-3', 'a fosforilação oxidativa', 'cadeia', 'acetilCoA', 'cadeia_sem_atp'),
    atpSit('atp-cad-4', 'a etapa em que o NADH e o FADH₂ são oxidados', 'cadeia', 'acetilCoA', 'cadeia_sem_atp'),
    atpSit('atp-ace-3', 'a etapa entre a glicólise e o ciclo de Krebs', 'acetilCoA', 'cadeia', 'acetil_coa_com_o_atp_da_cadeia'),
    atpSit('atp-ace-4', 'a etapa em que o ácido pirúvico dá acetil-CoA', 'acetilCoA', 'cadeia', 'acetil_coa_com_o_atp_da_cadeia'),
  ];
  const O2_ETAPAS = [
    et('o2-cad-1', 'a cadeia transportadora de eletrões, nas cristas', 'consome', 'nao', { etapa: 'cadeia', codigo: 'o2_nao_consumido_na_cadeia' }),
    et('o2-cad-2', 'a etapa em que se forma H₂O', 'consome', 'nao', { etapa: 'cadeia', codigo: 'o2_nao_consumido_na_cadeia' }),
    et('o2-cad-3', 'a fosforilação oxidativa', 'consome', 'nao', { etapa: 'cadeia', codigo: 'o2_nao_consumido_na_cadeia' }),
    et('o2-cad-4', 'a etapa em que o NADH e o FADH₂ são oxidados', 'consome', 'nao', { etapa: 'cadeia', codigo: 'o2_nao_consumido_na_cadeia' }),
    et('o2-cad-5', 'a etapa em que se forma a maior parte do ATP', 'consome', 'nao', { etapa: 'cadeia', codigo: 'o2_nao_consumido_na_cadeia' }),
    et('o2-gli-1', 'a glicólise, no hialoplasma', 'nao', 'consome', { etapa: 'glicolise', codigo: 'o2_aceitador_na_glicolise' }),
    et('o2-gli-2', 'a etapa comum à fermentação e à respiração aeróbia', 'nao', 'consome', { etapa: 'glicolise', codigo: 'o2_aceitador_na_glicolise' }),
    et('o2-ace-1', 'a formação de acetil-CoA, em que o ácido pirúvico perde CO₂', 'nao', 'consome', { etapa: 'acetilCoA', codigo: 'o2_aceitador_na_formacao_de_acetil_coa' }),
    et('o2-ace-2', 'a etapa entre a glicólise e o ciclo de Krebs', 'nao', 'consome', { etapa: 'acetilCoA', codigo: 'o2_aceitador_na_formacao_de_acetil_coa' }),
    et('o2-kre-1', 'o ciclo de Krebs, na matriz', 'nao', 'consome', { etapa: 'krebs', codigo: 'o2_aceitador_no_ciclo_de_krebs' }),
    et('o2-kre-2', 'a etapa em que se forma FADH₂, na matriz', 'nao', 'consome', { etapa: 'krebs', codigo: 'o2_aceitador_no_ciclo_de_krebs' }),
    et('o2-kre-3', 'a etapa em que o acetil-CoA é oxidado e se liberta CO₂', 'nao', 'consome', { etapa: 'krebs', codigo: 'o2_aceitador_no_ciclo_de_krebs' }),
  ];
  const CO2_ETAPAS = [
    et('co2-ace-1', 'a formação de acetil-CoA, na matriz', 'liberta', 'nao', { etapa: 'acetilCoA', codigo: 'acetil_coa_sem_co2' }),
    et('co2-ace-2', 'a etapa entre a glicólise e o ciclo de Krebs', 'liberta', 'nao', { etapa: 'acetilCoA', codigo: 'acetil_coa_sem_co2' }),
    et('co2-ace-3', 'a etapa em que o ácido pirúvico dá acetil-CoA e forma NADH', 'liberta', 'nao', { etapa: 'acetilCoA', codigo: 'acetil_coa_sem_co2' }),
    et('co2-kre-1', 'o ciclo de Krebs', 'liberta', 'nao', { etapa: 'krebs', codigo: 'krebs_sem_co2' }),
    et('co2-kre-2', 'a etapa em que se formam NADH, FADH₂ e ATP a partir do acetil-CoA', 'liberta', 'nao', { etapa: 'krebs', codigo: 'krebs_sem_co2' }),
    et('co2-kre-3', 'a etapa da matriz em que o acetil-CoA é oxidado', 'liberta', 'nao', { etapa: 'krebs', codigo: 'krebs_sem_co2' }),
    et('co2-gli-1', 'a glicólise, no hialoplasma', 'nao', 'liberta', { etapa: 'glicolise', codigo: 'glicolise_com_libertacao_de_co2' }),
    et('co2-gli-2', 'a etapa em que a glicose é degradada em duas moléculas de ácido pirúvico', 'nao', 'liberta', { etapa: 'glicolise', codigo: 'glicolise_com_libertacao_de_co2' }),
    et('co2-gli-3', 'a primeira etapa da degradação da glicose', 'nao', 'liberta', { etapa: 'glicolise', codigo: 'glicolise_com_libertacao_de_co2' }),
    et('co2-cad-1', 'a cadeia transportadora de eletrões, nas cristas', 'nao', 'liberta', { etapa: 'cadeia', codigo: 'cadeia_com_libertacao_de_co2' }),
    et('co2-cad-2', 'a etapa em que o O₂ é reduzido a H₂O', 'nao', 'liberta', { etapa: 'cadeia', codigo: 'cadeia_com_libertacao_de_co2' }),
    et('co2-cad-3', 'a etapa em que o NADH e o FADH₂ são oxidados', 'nao', 'liberta', { etapa: 'cadeia', codigo: 'cadeia_com_libertacao_de_co2' }),
  ];
  const ETAPA_CORPUS = (ctx) => (ctx === 'local' ? LOCAL_ETAPA : ctx === 'atp' ? ATP_ETAPAS() : ctx === 'o2' ? O2_ETAPAS : CO2_ETAPAS);
  const CLAUSULA_ETAPA = {
    local: (v) => 'a etapa descrita ocorre ' + LOCAL_TXT[v],
    atp: (v) => (v === 0 ? 'a etapa descrita não produz ATP' : 'a etapa descrita produz ' + v + ' ATP por glicose'),
    o2: (v) => (v === 'consome' ? 'o O₂ é consumido na etapa descrita' : 'o O₂ não é consumido na etapa descrita'),
    co2: (v) => (v === 'liberta' ? 'a etapa descrita liberta CO₂' : 'a etapa descrita não liberta CO₂'),
  };
  const PERGUNTA_ETAPA = {
    local: 'Em que parte da célula ocorre cada uma?', atp: 'Quantos ATP produz cada uma, por glicose?',
    o2: 'Em cada uma, o O₂ é consumido?', co2: 'Cada uma liberta CO₂?',
  };
  const CRITERIO_ETAPA = {
    local: 'A glicólise é a primeira etapa e é comum à fermentação e à respiração aeróbia. Com O₂, o ácido pirúvico segue do hialoplasma para a mitocôndria, onde ocorre a maior parte da respiração aeróbia (as etapas depois da glicólise): a formação de acetil-CoA e o ciclo de Krebs, na matriz, e a cadeia transportadora de eletrões com a fosforilação oxidativa, nas cristas (a membrana interna).',
    atp: 'A glicólise é a primeira etapa e é comum à fermentação e à respiração aeróbia. A glicose vai sendo oxidada, e a energia que isso liberta é guardada em ATP.',
    o2: 'O O₂ não entra no ciclo de Krebs: é o aceitador final de eletrões da cadeia transportadora (nas cristas), onde se junta aos eletrões e ao H⁺ e forma H₂O.',
    co2: 'A glicose é oxidada a CO₂ (que sai na formação de acetil-CoA e no ciclo de Krebs) e o O₂ é reduzido a H₂O na cadeia transportadora.',
  };
  const EXPLICA_ETAPA = {
    local: (s) => 'É ' + NOME_ETAPA[s.etapa] + ', que ocorre ' + LOCAL_TXT[etapaDe(s.etapa).local] + (s.etapa === 'glicolise' ? ', comum à fermentação e à respiração aeróbia' : '') + '.',
    atp: (s) => (s.etapa === 'acetilCoA'
      ? 'É a formação de acetil-CoA: o ácido pirúvico perde CO₂ e forma NADH, e não se forma ATP.'
      : 'É ' + NOME_ETAPA[s.etapa] + ', que produz ' + etapaDe(s.etapa).atp + ' ATP por glicose' + (s.etapa === 'krebs' ? ' (além de CO₂, NADH e FADH₂)' : '') + '.'),
    o2: (s) => ({
      cadeia: 'É a cadeia transportadora: o O₂ é o aceitador final de eletrões e, nas cristas, junta-se aos eletrões e ao H⁺ para formar H₂O.',
      glicolise: 'É a glicólise, que degrada a glicose em ácido pirúvico no hialoplasma e não consome O₂; o O₂ só é consumido na cadeia transportadora.',
      acetilCoA: 'É a formação de acetil-CoA: o ácido pirúvico liberta CO₂ e forma NADH, e o O₂ só é consumido na cadeia transportadora.',
      krebs: 'É o ciclo de Krebs: o O₂ não entra nele, porque é o aceitador final de eletrões da cadeia transportadora (sem O₂ a cadeia para e o ciclo também).',
    })[s.etapa],
    co2: (s) => ({
      acetilCoA: 'É a formação de acetil-CoA: o ácido pirúvico perde CO₂ e dá acetil-CoA.',
      krebs: 'É o ciclo de Krebs: liberta CO₂ e forma NADH, FADH₂ e ATP.',
      glicolise: 'É a glicólise: a glicose dá ácido pirúvico, NADH e ATP, e não se liberta CO₂.',
      cadeia: 'É a cadeia transportadora: o O₂ forma H₂O com os eletrões e o H⁺, e não se liberta CO₂.',
    })[s.etapa],
  };
  const VER_ETAPA = {
    local: (s) => etapaDe(s.etapa).local,
    atp: (s) => etapaDe(s.etapa).atp,
    o2: (s) => (etapaDe(s.etapa).entradas.includes('O₂') ? 'consome' : 'nao'),
    co2: (s) => (etapaDe(s.etapa).saidas.includes('CO₂') ? 'liberta' : 'nao'),
  };
  registarGrelha({
    subtema: 'respiracao-fermentacao', tipo: 'etapa', nome: 'Etapa da respiração aeróbia: local, ATP, consumo de O₂ e libertação de CO₂', contextos: ['local', 'atp', 'o2', 'co2'],
    situacoes: ETAPA_CORPUS,
    criterio: (ctx) => ({ passo: 'Lembrar as etapas da respiração aeróbia', porque: CRITERIO_ETAPA[ctx] }),
    explica: (ctx, s) => EXPLICA_ETAPA[ctx](s),
    enunciado2: (ctx, s1, s2) => 'Considera duas etapas da respiração aeróbia de uma célula eucariótica. A primeira é ' + s1.texto + '; a segunda é ' + s2.texto + '. ' + PERGUNTA_ETAPA[ctx],
    enunciado1: (ctx, s) => 'Considera esta etapa da respiração aeróbia de uma célula eucariótica: ' + s.texto + '. ',
    clausula: (ctx, v) => CLAUSULA_ETAPA[ctx](v),
    codigos: {},
    duplo: (ctx) => ({ local: 'errou_o_local_das_duas_etapas', atp: 'errou_o_atp_das_duas_etapas', o2: 'errou_o_consumo_de_o2_nas_duas_etapas', co2: 'errou_a_libertacao_de_co2_nas_duas_etapas' })[ctx],
    verificar: (ctx, s) => VER_ETAPA[ctx](s),
    passoVer: (ctx) => ({ local: 'Ver onde ocorre a etapa', atp: 'Ver quantos ATP produz a etapa', o2: 'Ver se o O₂ entra na etapa', co2: 'Ver se o CO₂ sai da etapa' })[ctx],
    calc: (ctx, s) => txt(NOME_ETAPA[s.etapa].replace(/^(a|o) /, '')) + ' \\Rightarrow ' + txt(rot(VER_ETAPA[ctx](s))) + (ctx === 'atp' ? '\\ ' + txt('ATP') : ''),
  });

  // ---------------------------------------------------------------- balanço de ATP (e de CO₂) para n glicoses (numérico)
  // Manual.biologia.balancoRespiracao dá o resultado; a verificação soma as etapas de Manual.biologia.etapasRespiracao. n de 1 a 6.
  const NOME_PROC = { aerobia: 'a respiração aeróbia', alcoolica: 'a fermentação alcoólica', latica: 'a fermentação lática' };
  const GLIC = (n) => (n === 1 ? 'uma molécula de glicose' : n + ' moléculas de glicose');
  const somaEtapas = (proc) => Bio().etapasRespiracao(proc).reduce((s, e) => s + e.atp, 0);
  const erroBal = (codigo, valor, texto) => ({ codigo, valor, explicacao: 'Respondeste ' + valor + ': ' + texto });
  registar({
    subtema: 'respiracao-fermentacao', tipo: 'balanco', nome: 'Balanço de ATP (e de CO₂) para n glicoses, em respiração aeróbia e em fermentação', formatos: ['numerica'],
    contextos: ['aerobia', 'alcoolica', 'latica', 'diferenca'],
    codigos: ['respiracao_com_o_atp_da_fermentacao', 'respiracao_sem_o_atp_da_cadeia', 'respiracao_so_com_o_atp_da_cadeia', 'balanco_de_uma_so_glicose', 'fermentacao_com_o_atp_da_respiracao', 'fermentacao_com_o_atp_do_ciclo_de_krebs', 'co2_da_respiracao_na_fermentacao', 'uma_molecula_de_co2_por_glicose', 'uma_molecula_de_acido_latico_por_glicose', 'diferenca_com_o_atp_so_da_respiracao', 'diferenca_somando_o_atp_dos_dois_processos', 'diferenca_com_o_atp_so_da_fermentacao'],
    gerar(semente, { contexto, rng }) {
      return tentar(() => {
        const g = DB().respiracao.porGlicose;
        const P = DB().respiracao.processos;
        const aero = g.aerobia, ferm = g.fermentacao;
        const aer = g.glicolise.atp + ' + ' + g.krebs.atp + ' + ' + g.cadeia.atp + ' = ' + aero;
        const base = 'Por glicose, a respiração aeróbia rende ' + aer + ' ATP (' + g.glicolise.atp + ' na glicólise, ' + g.krebs.atp + ' no ciclo de Krebs e ' + g.cadeia.atp + ' na cadeia transportadora) e a fermentação rende ' + ferm + ' ATP (só a glicólise). ';
        let n = inteiro(rng, 1, 6);
        let ex, resposta, erros, unidade = 'ATP', quantidade = 'atp', proc = contexto;
        if (contexto === 'aerobia') {
          resposta = Bio().balancoRespiracao('aerobia', n).atp;
          erros = [
            erroBal('respiracao_com_o_atp_da_fermentacao', ferm * n, 'usaste os ' + ferm + ' ATP da fermentação, mas a respiração aeróbia rende ' + aero + ' ATP por glicose: ' + n + ' × ' + aero + ' = ' + resposta + '.'),
            erroBal('respiracao_sem_o_atp_da_cadeia', (g.glicolise.atp + g.krebs.atp) * n, 'só somaste a glicólise e o ciclo de Krebs (' + (g.glicolise.atp + g.krebs.atp) + ' ATP por glicose) e esqueceste a cadeia transportadora, que rende ' + g.cadeia.atp + ' ATP: ' + n + ' × ' + aero + ' = ' + resposta + '.'),
            erroBal('respiracao_so_com_o_atp_da_cadeia', g.cadeia.atp * n, 'só contaste os ' + g.cadeia.atp + ' ATP da cadeia transportadora e esqueceste a glicólise e o ciclo de Krebs: por glicose são ' + aero + ' ATP, e ' + n + ' × ' + aero + ' = ' + resposta + '.'),
            erroBal('balanco_de_uma_so_glicose', aero, 'deste o balanço de uma só glicose (' + aero + ' ATP), sem multiplicar pelas ' + n + ' glicoses: ' + n + ' × ' + aero + ' = ' + resposta + '.'),
          ];
          ex = {
            enunciado: base + 'Numa célula, ' + NOME_PROC.aerobia + ' degrada ' + GLIC(n) + '. Quantos ATP se formam, no total?',
            resolucao: [
              { passo: 'Ver o balanço por glicose', porque: 'Por glicose, a respiração aeróbia rende ' + g.glicolise.atp + ' ATP na glicólise, ' + g.krebs.atp + ' no ciclo de Krebs e ' + g.cadeia.atp + ' na cadeia transportadora. O total de ' + aero + ' ATP (a confirmar com o manual).', calculo: g.glicolise.atp + ' + ' + g.krebs.atp + ' + ' + g.cadeia.atp + ' = ' + aero },
              { passo: 'Multiplicar pelo número de glicoses', porque: 'Com ' + n + (n === 1 ? ' glicose' : ' glicoses') + ', multiplica-se o balanço por glicose por ' + n + '.', calculo: n + ' \\times ' + aero + ' = ' + resposta },
            ],
          };
        } else if (contexto === 'diferenca') {
          proc = escolher(rng, ['alcoolica', 'latica']);
          n = inteiro(rng, 2, 6);
          resposta = Bio().balancoRespiracao('aerobia', n).atp - Bio().balancoRespiracao(proc, n).atp;
          erros = [
            erroBal('diferenca_com_o_atp_so_da_respiracao', aero * n, 'deste o ATP da respiração aeróbia, ' + n + ' × ' + aero + ' = ' + aero * n + ', sem tirar o da fermentação, ' + n + ' × ' + ferm + ' = ' + ferm * n + ': a diferença é ' + resposta + '.'),
            erroBal('diferenca_somando_o_atp_dos_dois_processos', (aero + ferm) * n, 'somaste o ATP dos dois processos, em vez de o subtraíres: ' + aero * n + ' − ' + ferm * n + ' = ' + resposta + '.'),
            erroBal('diferenca_com_o_atp_so_da_fermentacao', ferm * n, 'deste o ATP da fermentação, ' + n + ' × ' + ferm + ' = ' + ferm * n + ', em vez da diferença: ' + aero * n + ' − ' + ferm * n + ' = ' + resposta + '.'),
            erroBal('balanco_de_uma_so_glicose', aero - ferm, 'deste a diferença de uma só glicose (' + aero + ' − ' + ferm + ' = ' + (aero - ferm) + '), sem multiplicar pelas ' + n + ' glicoses: ' + n + ' × ' + (aero - ferm) + ' = ' + resposta + '.'),
          ];
          ex = {
            enunciado: base + 'Uma célula degrada ' + GLIC(n) + ' pela ' + NOME_PROC.aerobia.replace(/^a /, '') + ' e outra célula degrada ' + GLIC(n) + ' pela ' + NOME_PROC[proc].replace(/^a /, '') + '. Quantos ATP a mais forma a primeira?',
            resolucao: [
              { passo: 'Calcular o ATP de cada processo', porque: 'Com ' + n + ' glicoses, a respiração aeróbia rende ' + n + ' × ' + aero + ' ATP e a fermentação rende ' + n + ' × ' + ferm + ' ATP.', calculo: n + ' \\times ' + aero + ' = ' + aero * n + ';\\ ' + n + ' \\times ' + ferm + ' = ' + ferm * n },
              { passo: 'Subtrair', porque: 'A diferença é o ATP da respiração aeróbia menos o da fermentação. O total de ' + aero + ' ATP (a confirmar com o manual).', calculo: aero * n + ' - ' + ferm * n + ' = ' + resposta },
            ],
          };
        } else {
          // fermentação: ATP, ou CO₂ (alcoólica) ou ácido lático (lática), com n ≥ 2 quando a quantidade não é o ATP
          quantidade = escolher(rng, ['atp', 'outra']);
          if (quantidade === 'atp') {
            resposta = Bio().balancoRespiracao(contexto, n).atp;
            erros = [
              erroBal('fermentacao_com_o_atp_da_respiracao', aero * n, 'usaste os ' + aero + ' ATP da respiração aeróbia, mas a fermentação só rende ' + ferm + ' ATP por glicose, os da glicólise: ' + n + ' × ' + ferm + ' = ' + resposta + '.'),
              erroBal('fermentacao_com_o_atp_do_ciclo_de_krebs', (g.glicolise.atp + g.krebs.atp) * n, 'juntaste os ' + g.krebs.atp + ' ATP do ciclo de Krebs aos da glicólise, mas na fermentação o ciclo de Krebs não funciona: só há os ' + ferm + ' ATP da glicólise por glicose, e ' + n + ' × ' + ferm + ' = ' + resposta + '.'),
              erroBal('balanco_de_uma_so_glicose', ferm, 'deste o balanço de uma só glicose (' + ferm + ' ATP), sem multiplicar pelas ' + n + ' glicoses: ' + n + ' × ' + ferm + ' = ' + resposta + '.'),
            ];
            ex = {
              enunciado: base + 'Numa célula, ' + NOME_PROC[contexto] + ' degrada ' + GLIC(n) + '. Quantos ATP se formam, no total?',
              resolucao: [
                { passo: 'Ver o balanço por glicose', porque: 'Na fermentação só a glicólise produz ATP, por isso rende ' + ferm + ' ATP por glicose (sem O₂, a cadeia transportadora e o ciclo de Krebs param).', calculo: g.glicolise.atp + ' = ' + ferm },
                { passo: 'Multiplicar pelo número de glicoses', porque: 'Com ' + n + (n === 1 ? ' glicose' : ' glicoses') + ', multiplica-se o balanço por glicose por ' + n + '.', calculo: n + ' \\times ' + ferm + ' = ' + resposta },
              ],
            };
          } else {
            n = inteiro(rng, 2, 6);
            if (contexto === 'alcoolica') {
              resposta = Bio().balancoRespiracao('alcoolica', n).co2;
              unidade = 'moléculas de CO₂';
              erros = [
                erroBal('co2_da_respiracao_na_fermentacao', P.aerobia.co2 * n, 'usaste os ' + P.aerobia.co2 + ' CO₂ por glicose da respiração aeróbia, mas a fermentação alcoólica só liberta ' + P.alcoolica.co2 + ' CO₂ por glicose: ' + n + ' × ' + P.alcoolica.co2 + ' = ' + resposta + '.'),
                erroBal('uma_molecula_de_co2_por_glicose', n, 'contaste uma só molécula de CO₂ por glicose, mas a fermentação alcoólica liberta ' + P.alcoolica.co2 + ' CO₂ por glicose: ' + n + ' × ' + P.alcoolica.co2 + ' = ' + resposta + '.'),
              ];
              ex = {
                enunciado: 'Por glicose, a respiração aeróbia liberta ' + P.aerobia.co2 + ' CO₂ e a fermentação alcoólica liberta ' + P.alcoolica.co2 + ' CO₂ (e forma ' + P.alcoolica.etanol + ' etanol). Numa célula de levedura, ' + NOME_PROC.alcoolica + ' degrada ' + GLIC(n) + '. Quantas moléculas de CO₂ se libertam, no total?',
                resolucao: [
                  { passo: 'Ver o CO₂ por glicose', porque: 'Na fermentação alcoólica, o ácido pirúvico perde CO₂ e é reduzido a etanol: por glicose libertam-se ' + P.alcoolica.co2 + ' CO₂.' },
                  { passo: 'Multiplicar pelo número de glicoses', porque: 'Com ' + n + ' glicoses, multiplica-se o CO₂ por glicose por ' + n + '.', calculo: n + ' \\times ' + P.alcoolica.co2 + ' = ' + resposta },
                ],
              };
            } else {
              resposta = Bio().balancoRespiracao('latica', n).acidoLatico;
              unidade = 'moléculas de ácido lático';
              erros = [
                erroBal('uma_molecula_de_acido_latico_por_glicose', n, 'contaste uma só molécula de ácido lático por glicose, mas a fermentação lática forma ' + P.latica.acidoLatico + ' ácido lático por glicose: ' + n + ' × ' + P.latica.acidoLatico + ' = ' + resposta + '.'),
                erroBal('balanco_de_uma_so_glicose', P.latica.acidoLatico, 'deste o ácido lático de uma só glicose (' + P.latica.acidoLatico + '), sem multiplicar pelas ' + n + ' glicoses: ' + n + ' × ' + P.latica.acidoLatico + ' = ' + resposta + '.'),
              ];
              ex = {
                enunciado: 'Por glicose, a fermentação lática forma ' + P.latica.acidoLatico + ' ácido lático e rende ' + ferm + ' ATP. Numa célula muscular com pouco O₂, ' + NOME_PROC.latica + ' degrada ' + GLIC(n) + '. Quantas moléculas de ácido lático se formam, no total?',
                resolucao: [
                  { passo: 'Ver o ácido lático por glicose', porque: 'Na fermentação lática, o ácido pirúvico é reduzido a ácido lático: por glicose formam-se ' + P.latica.acidoLatico + ' ácido lático.' },
                  { passo: 'Multiplicar pelo número de glicoses', porque: 'Com ' + n + ' glicoses, multiplica-se o ácido lático por glicose por ' + n + '.', calculo: n + ' \\times ' + P.latica.acidoLatico + ' = ' + resposta },
                ],
              };
            }
          }
        }
        ex.dados = { contexto, proc, n, quantidade };
        const porEtapas = quantidade === 'atp' || contexto === 'diferenca';
        const ver = contexto === 'diferenca' ? (somaEtapas('aerobia') - somaEtapas(proc)) * n : porEtapas ? somaEtapas(proc) * n : resposta;
        const calculo = contexto === 'diferenca'
          ? txt('ATP') + ' = ' + n + ' \\times (' + somaEtapas('aerobia') + ' - ' + somaEtapas(proc) + ') = ' + ver
          : porEtapas ? txt('ATP') + ' = ' + n + ' \\times ' + somaEtapas(proc) + ' = ' + ver
            : n + ' \\times ' + (contexto === 'alcoolica' ? P.alcoolica.co2 : P.latica.acidoLatico) + ' = ' + ver;
        return A.fechar(rng, 'numerica', ex, {
          resposta, tolerancia: 0, unidade, erros,
          verificacao: { passo: porEtapas ? 'Somar o ATP das etapas de cada processo' : 'Multiplicar pelas moléculas por glicose dos dados', calculo, valor: ver },
        });
      });
    },
    verificarIndependente(p) {
      const { contexto, proc, n, quantidade } = p.dados;
      if (contexto === 'diferenca') return A.confere(p, (somaEtapas('aerobia') - somaEtapas(proc)) * n);
      if (quantidade === 'atp') return A.confere(p, somaEtapas(proc) * n);
      const P = DB().respiracao.processos;
      return A.confere(p, (contexto === 'alcoolica' ? P.alcoolica.co2 : P.latica.acidoLatico) * n);
    },
    limites(p) {
      const { contexto, proc, n } = p.dados;
      return Number.isInteger(n) && n >= 1 && n <= 6 && p.tolerancia === 0 && ['aerobia', 'alcoolica', 'latica', 'diferenca'].includes(contexto) && ['aerobia', 'alcoolica', 'latica'].includes(proc) && p.resposta > 0;
    },
  });

  // ---------------------------------------------------------------- respiração aeróbia ou fermentação (seres e condições); alcoólica ou lática
  // tipo: o O₂ chega à célula (o2: true ⇒ respiração aeróbia) ou falta (fermentação). produto: o produto de que a situação fala
  // (Manual.biologia.etapasRespiracao diz que processo o forma).
  const pr = sit(FONTE_RES);
  const TIPO_PROC = [
    pr('t-aer-1', 'uma célula de levedura num caldo bem arejado, a que o O₂ não falta', 'aerobia', 'fermentacao', { o2: true }),
    pr('t-aer-2', 'uma célula do músculo de um corredor em repouso, a receber todo o O₂ de que precisa', 'aerobia', 'fermentacao', { o2: true }),
    pr('t-aer-3', 'uma bactéria numa camada de solo arejada, com muito O₂ disponível', 'aerobia', 'fermentacao', { o2: true }),
    pr('t-aer-4', 'uma célula da raiz de uma planta, num solo solto e bem arejado', 'aerobia', 'fermentacao', { o2: true }),
    pr('t-aer-5', 'uma célula do cérebro, que recebe O₂ em abundância do sangue', 'aerobia', 'fermentacao', { o2: true }),
    pr('t-aer-6', 'uma célula de levedura numa suspensão agitada, que dissolve o O₂ do ar', 'aerobia', 'fermentacao', { o2: true }),
    pr('t-fer-1', 'uma célula de levedura na massa de pão fechada num recipiente, onde o O₂ se esgotou', 'fermentacao', 'aerobia', { o2: false }),
    pr('t-fer-2', 'uma célula do músculo de um velocista em esforço intenso, a que o sangue já não leva O₂ suficiente', 'fermentacao', 'aerobia', { o2: false }),
    pr('t-fer-3', 'uma bactéria lática no leite de um iogurte, num meio sem O₂', 'fermentacao', 'aerobia', { o2: false }),
    pr('t-fer-4', 'uma célula de levedura no mosto fechado num tonel, sem O₂', 'fermentacao', 'aerobia', { o2: false }),
    pr('t-fer-5', 'uma bactéria no fundo de um lago, num sedimento sem O₂', 'fermentacao', 'aerobia', { o2: false }),
    pr('t-fer-6', 'uma célula de levedura num frasco fechado, com glicose e sem O₂', 'fermentacao', 'aerobia', { o2: false }),
  ];
  const PRODUTO_PROC = [
    pr('p-alc-1', 'a massa de pão que cresce com bolhas de gás, por ação das leveduras', 'alcoolica', 'latica', { produto: 'CO₂' }),
    pr('p-alc-2', 'o mosto de uva que, fechado num tonel, fica com um teor de etanol cada vez maior', 'alcoolica', 'latica', { produto: 'etanol' }),
    pr('p-alc-3', 'a cerveja que se forma a partir dos cereais, por ação de leveduras', 'alcoolica', 'latica', { produto: 'etanol' }),
    pr('p-alc-4', 'uma suspensão de levedura de padeiro com glicose, de onde sai um gás que turva a água de cal', 'alcoolica', 'latica', { produto: 'CO₂' }),
    pr('p-alc-5', 'leveduras num tubo com glicose, de onde sai um gás que enche um balão', 'alcoolica', 'latica', { produto: 'CO₂' }),
    pr('p-alc-6', 'o sumo de uva a fermentar nos primeiros dias, com muitas bolhas de gás', 'alcoolica', 'latica', { produto: 'CO₂' }),
    pr('p-lat-1', 'o leite que coagula e se transforma em iogurte, por ação de bactérias', 'latica', 'alcoolica', { produto: 'ácido lático', codigo: 'latica_de_bacterias_como_alcoolica' }),
    pr('p-lat-2', 'as células musculares de um atleta numa corrida muito intensa, em que o O₂ chega em quantidade insuficiente', 'latica', 'alcoolica', { produto: 'ácido lático' }),
    pr('p-lat-3', 'o queijo que se forma a partir do leite, por ação de bactérias', 'latica', 'alcoolica', { produto: 'ácido lático', codigo: 'latica_de_bacterias_como_alcoolica' }),
    pr('p-lat-4', 'um músculo que, com pouco O₂, acumula uma substância que baixa o pH das células', 'latica', 'alcoolica', { produto: 'ácido lático' }),
    pr('p-lat-5', 'o leite que azeda e fica com o pH mais baixo, por ação de bactérias', 'latica', 'alcoolica', { produto: 'ácido lático', codigo: 'latica_de_bacterias_como_alcoolica' }),
    pr('p-lat-6', 'uma cultura de bactérias em que não se liberta gás nenhum e o pH baixa', 'latica', 'alcoolica', { produto: 'ácido lático', codigo: 'latica_de_bacterias_como_alcoolica' }),
  ];
  const PROC_TXT = { aerobia: 'a respiração aeróbia', fermentacao: 'a fermentação' };
  const FERM_TXT = { alcoolica: 'alcoólica', latica: 'lática' };
  const EXPLICA_TIPO_PROC = {
    aerobia: 'Com O₂ suficiente, o ácido pirúvico segue do hialoplasma para a mitocôndria (ou, nos procariontes, para o citoplasma e a membrana) e a célula faz a respiração aeróbia; o O₂ é o aceitador final da cadeia transportadora.',
    fermentacao: 'Sem O₂ (ou com pouco), a cadeia transportadora e o ciclo de Krebs param, e o ATP vem só da glicólise, com o ácido pirúvico reduzido (fermentação) a regenerar o NAD⁺.',
  };
  const EXPLICA_PRODUTO_PROC = {
    alcoolica: 'Na fermentação alcoólica, o ácido pirúvico perde CO₂ e é reduzido a etanol: é o que fazem as leveduras (pão, vinho, cerveja).',
    latica: 'Na fermentação lática, o ácido pirúvico é reduzido a ácido lático, sem libertar CO₂: é o que fazem as bactérias láticas (iogurte, queijo) e as células musculares com pouco O₂.',
  };
  registarGrelha({
    subtema: 'respiracao-fermentacao', tipo: 'processo', nome: 'Respiração aeróbia ou fermentação (seres e condições) e fermentação alcoólica ou lática', contextos: ['tipo', 'produto'],
    situacoes: (ctx) => (ctx === 'tipo' ? TIPO_PROC : PRODUTO_PROC),
    criterio: (ctx) => (ctx === 'tipo'
      ? { passo: 'Lembrar quando há respiração aeróbia e quando há fermentação', porque: 'Com O₂, o ácido pirúvico segue do hialoplasma para a mitocôndria, onde ocorre a maior parte da respiração aeróbia (as etapas depois da glicólise). Sem O₂, a cadeia transportadora e o ciclo de Krebs param e o ácido pirúvico é reduzido no hialoplasma. É essa redução que regenera o NAD⁺ (o NADH é oxidado) e deixa a glicólise continuar.' }
      : { passo: 'Lembrar os dois tipos de fermentação', porque: 'Na fermentação alcoólica, o ácido pirúvico perde CO₂ e é reduzido a etanol; na fermentação lática, é reduzido a ácido lático. O pão leveda porque a levedura fermenta o açúcar da massa e o CO₂ forma bolhas que a fazem crescer. No iogurte, bactérias láticas fermentam o açúcar do leite (a lactose) em ácido lático, que baixa o pH e faz coagular o leite.' }),
    explica: (ctx, s) => (ctx === 'tipo' ? EXPLICA_TIPO_PROC[s.certo] : EXPLICA_PRODUTO_PROC[s.certo]),
    enunciado2: (ctx, s1, s2) => (ctx === 'tipo'
      ? 'Considera duas células. A primeira é ' + s1.texto + '; a segunda é ' + s2.texto + '. Que processo fornece ATP a cada uma, neste momento?'
      : 'Considera dois casos de fermentação. O primeiro é ' + s1.texto + '; o segundo é ' + s2.texto + '. Que tipo de fermentação ocorre em cada um?'),
    enunciado1: (ctx, s) => (ctx === 'tipo' ? 'Considera esta célula: ' + s.texto + '. ' : 'Considera este caso de fermentação: ' + s.texto + '. '),
    clausula: (ctx, v) => (ctx === 'tipo' ? 'o processo que fornece ATP à célula descrita é ' + PROC_TXT[v] : 'a fermentação em causa é ' + FERM_TXT[v]),
    codigos: {
      'aerobia>fermentacao': 'respiracao_aerobia_como_fermentacao', 'fermentacao>aerobia': 'fermentacao_como_respiracao_aerobia',
      'alcoolica>latica': 'alcoolica_como_latica', 'latica>alcoolica': 'latica_como_alcoolica',
    },
    duplo: (ctx) => (ctx === 'tipo' ? 'errou_o_processo_das_duas_celulas' : 'errou_o_tipo_de_fermentacao_dos_dois_casos'),
    verificar: (ctx, s) => (ctx === 'tipo'
      ? (s.o2 ? 'aerobia' : 'fermentacao')
      : ['alcoolica', 'latica'].find((p) => Bio().etapasRespiracao(p).some((e) => e.saidas.includes(s.produto)))),
    passoVer: (ctx) => (ctx === 'tipo' ? 'Ver se há O₂ na célula' : 'Ver que produto se forma'),
    calc: (ctx, s) => (ctx === 'tipo'
      ? txt(s.o2 ? 'com O₂' : 'sem O₂ ou com pouco') + ' \\Rightarrow ' + txt(s.o2 ? 'respiração aeróbia' : 'fermentação')
      : txt(s.produto) + ' \\Rightarrow ' + txt('fermentação ' + (FERM_TXT[['alcoolica', 'latica'].find((p) => Bio().etapasRespiracao(p).some((e) => e.saidas.includes(s.produto)))]))),
  });

  // ---------------------------------------------------------------- o que acontece a cada etapa quando falta O₂ (Manual.biologia.semO2)
  // etapa: identificador de semO2 (glicolise, reducaoPiruvato, acetilCoA, krebs, cadeia). org: a célula do texto (levedura ou músculo);
  // a figura do enunciado (bg-respiracao em «so-ver») só mostra a condição (sem O₂) e a célula, nunca o que acontece a cada etapa.
  const so = sit(FONTE_RES);
  const SEMO2 = [
    so('so-cad-1', 'a cadeia transportadora de eletrões, nas cristas', 'para', 'continua', { etapa: 'cadeia', org: 'levedura', codigo: 'cadeia_continua_sem_o2' }),
    so('so-cad-2', 'a etapa em que o O₂ é o aceitador final de eletrões', 'para', 'continua', { etapa: 'cadeia', org: 'musculo', codigo: 'cadeia_continua_sem_o2' }),
    so('so-kre-1', 'o ciclo de Krebs, na matriz', 'para', 'continua', { etapa: 'krebs', org: 'levedura', codigo: 'krebs_continua_porque_nao_usa_o2' }),
    so('so-kre-2', 'a etapa em que o acetil-CoA é oxidado e se formam NADH e FADH₂', 'para', 'continua', { etapa: 'krebs', org: 'musculo', codigo: 'krebs_continua_porque_nao_usa_o2' }),
    so('so-ace-1', 'a formação de acetil-CoA, em que o ácido pirúvico perde CO₂', 'para', 'continua', { etapa: 'acetilCoA', org: 'levedura', codigo: 'acetil_coa_continua_sem_o2' }),
    so('so-ace-2', 'a etapa que liga a glicólise ao ciclo de Krebs', 'para', 'continua', { etapa: 'acetilCoA', org: 'musculo', codigo: 'acetil_coa_continua_sem_o2' }),
    so('so-gli-1', 'a glicólise, no hialoplasma', 'continua', 'para', { etapa: 'glicolise', org: 'levedura', codigo: 'glicolise_precisa_de_o2' }),
    so('so-gli-2', 'a etapa em que a glicose é degradada a ácido pirúvico', 'continua', 'para', { etapa: 'glicolise', org: 'musculo', codigo: 'glicolise_precisa_de_o2' }),
    so('so-gli-3', 'a etapa em que o NAD⁺ é reduzido a NADH, no hialoplasma', 'continua', 'para', { etapa: 'glicolise', org: 'levedura', codigo: 'glicolise_precisa_de_o2' }),
    so('so-red-1', 'a redução do ácido pirúvico a etanol e CO₂', 'continua', 'para', { etapa: 'reducaoPiruvato', org: 'levedura', codigo: 'reducao_do_acido_piruvico_precisa_de_o2' }),
    so('so-red-2', 'a redução do ácido pirúvico a ácido lático', 'continua', 'para', { etapa: 'reducaoPiruvato', org: 'musculo', codigo: 'reducao_do_acido_piruvico_precisa_de_o2' }),
    so('so-red-3', 'a etapa em que o NADH é oxidado e o NAD⁺ se regenera', 'continua', 'para', { etapa: 'reducaoPiruvato', org: 'levedura', codigo: 'reducao_do_acido_piruvico_precisa_de_o2' }),
  ];
  const ORG_TXT = { levedura: 'de levedura', musculo: 'muscular' };
  const EXPLICA_SEMO2 = {
    cadeia: 'Sem O₂, a cadeia transportadora para, porque o O₂ é o aceitador final de eletrões.',
    krebs: 'Sem O₂ a cadeia para, o NAD⁺ e o FAD não se regeneram e o ciclo de Krebs também para.',
    acetilCoA: 'Sem O₂ a cadeia para e o NAD⁺ não se regenera, por isso a formação de acetil-CoA também para.',
    glicolise: 'A glicólise continua quando falta O₂, porque a fermentação regenera o NAD⁺.',
    reducaoPiruvato: 'A redução do ácido pirúvico é a fermentação, que regenera o NAD⁺ e por isso continua quando falta O₂.',
  };
  registarGrelha({
    subtema: 'respiracao-fermentacao', tipo: 'semo2', nome: 'O que acontece a cada etapa quando falta O₂ (a cadeia, o ciclo de Krebs e a glicólise)',
    situacoes: () => SEMO2,
    criterio: () => ({ passo: 'Lembrar o que o O₂ faz', porque: 'O O₂ não entra no ciclo de Krebs: é o aceitador final de eletrões da cadeia transportadora (nas cristas), onde se junta aos eletrões e ao H⁺ e forma H₂O. Mas sem O₂ a cadeia para, o NAD⁺ e o FAD não se regeneram e o ciclo de Krebs também para (a formação de acetil-CoA também). Por isso, sem O₂, só a glicólise continua, com a fermentação a regenerar o NAD⁺.' }),
    explica: (ctx, s) => EXPLICA_SEMO2[s.etapa],
    enunciado2: (ctx, s1, s2) => 'Em duas células a que falta O₂, considera duas etapas. A primeira é ' + s1.texto + '; a segunda é ' + s2.texto + '. O que acontece a cada uma delas?',
    enunciado1: (ctx, s) => 'Considera uma célula ' + ORG_TXT[s.org] + ' a que falta O₂ e esta etapa: ' + s.texto + '. ',
    clausula: (ctx, v) => 'a etapa descrita ' + v,
    codigos: {},
    duplo: 'errou_o_que_acontece_a_cada_etapa_sem_o2',
    verificar: (ctx, s) => Bio().semO2(s.etapa),
    passoVer: () => 'Ver o que acontece à etapa quando falta O₂',
    calc: (ctx, s) => txt(rot(s.etapa)) + ' \\Rightarrow ' + txt(rot(Bio().semO2(s.etapa))),
    figura: (ctx, ss) => (ss.length === 1 ? { id: 'bg-respiracao', opcoes: { o2: false, organismo: ss[0].org, modo: 'so-ver' } } : undefined),
  });

  // ---------------------------------------------------------------- variáveis da atividade com leveduras
  // papel: varia (independente), mede (dependente) ou fixa (controlada), como em obtencao-materia.js (os códigos são os mesmos).
  const va = sit(FONTE_RES);
  const VAR_LEV = [
    va('lv-temperatura', 'a temperatura de cada banho-maria em que fica a suspensão de levedura', 'independente', 'dependente', { papel: 'varia' }),
    va('lv-glicose', 'o facto de o tubo levar ou não glicose, que o investigador decide em cada montagem', 'independente', 'controlada', { papel: 'varia' }),
    va('lv-estado', 'o estado da levedura (viva ou fervida) que se põe em cada tubo', 'independente', 'dependente', { papel: 'varia' }),
    va('lv-escolhida', 'a temperatura escolhida pelo investigador para cada montagem, de entre as que quer comparar', 'independente', 'controlada', { papel: 'varia' }),
    va('lv-volume', 'o volume de CO₂ libertado em cada tubo, lido na seringa passado o tempo fixo', 'dependente', 'independente', { papel: 'mede' }),
    va('lv-balao', 'o tempo que o balão ligado a cada tubo demora a encher', 'dependente', 'controlada', { papel: 'mede' }),
    va('lv-cal', 'a turvação da água de cal onde se borbulha o gás de cada tubo', 'dependente', 'independente', { papel: 'mede' }),
    va('lv-aquecimento', 'o aumento de temperatura da suspensão no fim da fermentação', 'dependente', 'controlada', { papel: 'mede' }),
    va('lv-massa', 'a massa de levedura posta em cada tubo, igual em todos', 'controlada', 'independente', { papel: 'fixa' }),
    va('lv-solucao', 'o volume e a concentração da solução de glicose de cada tubo, iguais em todos', 'controlada', 'dependente', { papel: 'fixa' }),
    va('lv-tempo', 'o tempo durante o qual se recolhe o gás, o mesmo em todos os tubos', 'controlada', 'independente', { papel: 'fixa' }),
    va('lv-ph', 'o pH da suspensão, mantido igual em todos os tubos', 'controlada', 'dependente', { papel: 'fixa' }),
  ];
  const PAPEL_LEV = { varia: 'independente', mede: 'dependente', fixa: 'controlada' };
  const EXPLICA_LEV = {
    independente: 'É a variável que o investigador faz variar de propósito para ver o efeito: é a variável independente.',
    dependente: 'É o que se mede para ver o efeito da variável independente, e muda em resposta a ela: é a variável dependente.',
    controlada: 'Mantém-se igual em todos os ensaios, para que só a variável independente possa explicar o resultado: é uma variável controlada.',
  };
  registarGrelha({
    subtema: 'respiracao-fermentacao', tipo: 'variaveis', nome: 'Atividade com leveduras: variável independente, dependente ou controlada',
    situacoes: () => VAR_LEV,
    criterio: () => ({ passo: 'Lembrar os três tipos de variáveis', porque: 'A **variável independente** é a temperatura da suspensão. A **variável dependente** é o volume de CO₂ libertado. As **variáveis controladas** são a massa de levedura, o volume e a concentração da solução de glicose, o tempo e o pH. Um tubo com levedura em água, **sem glicose** (para mostrar que o CO₂ vem da fermentação do açúcar).' }),
    explica: (ctx, s) => EXPLICA_LEV[s.certo],
    enunciado2: (ctx, s1, s2) => 'Numa atividade com leveduras (a fermentação do açúcar em função da temperatura), considera duas variáveis. A primeira é ' + s1.texto + '; a segunda é ' + s2.texto + '. Que tipo de variável é cada uma?',
    enunciado1: (ctx, s) => 'Numa atividade com leveduras (a fermentação do açúcar em função da temperatura), considera esta variável: ' + s.texto + '. ',
    clausula: (ctx, v) => 'a variável é ' + v,
    codigos: {
      'independente>dependente': 'independente_como_dependente', 'dependente>independente': 'dependente_como_independente',
      'independente>controlada': 'independente_como_controlada', 'controlada>independente': 'controlada_como_independente',
      'dependente>controlada': 'dependente_como_controlada', 'controlada>dependente': 'controlada_como_dependente',
    },
    duplo: 'errou_os_dois_tipos_de_variavel',
    verificar: (ctx, s) => PAPEL_LEV[s.papel],
    passoVer: () => 'Ver o que o investigador faz com a variável',
    calc: (ctx, s) => txt({ varia: 'o investigador faz variar', mede: 'mede-se', fixa: 'mantém-se igual' }[s.papel]) + ' \\Rightarrow ' + txt(PAPEL_LEV[s.papel]),
  });

  // ---------------------------------------------------------------- dados da atividade com leveduras: os quatro tubos (Manual.biologia.co2Leveduras)
  // Quatro tubos com a mesma massa de levedura, 10 minutos (o tempo da atividade da página): ótimo (com glicose), abaixo do ótimo, acima do
  // ótimo (ainda sem desnaturar) e controlo sem glicose (0 mL). Os volumes vêm de co2Leveduras mais um ruído de ± 0,2 mL (arredondado a
  // 0,1), que não troca a ordem das condições (a diferença mínima entre o ótimo e os outros, sem ruído, é bem maior do que o ruído; `limites` exige 0,4 mL). A letra de cada tubo é sorteada
  // independentemente do papel do tubo, por isso o conjunto das opções («o tubo A»…«o tubo D») não revela a resposta.
  const MIN_LEV = 10;
  const ROLES = ['otimo', 'baixo', 'alto', 'controlo'];
  const volumeBase = (t, glicose) => Bio().co2Leveduras({ t, glicose, minutos: MIN_LEV });
  const arred1 = (x) => Math.round(x * 10) / 10;
  function sortearTubos(rng) {
    const L = DB().leveduras;
    const temp = {
      otimo: escolher(rng, L.tOtima),
      baixo: L.tOtima[0] - 5 * inteiro(rng, 1, 4),
      alto: L.tDesnatura - 5 * inteiro(rng, 1, 2),
      controlo: escolher(rng, L.tOtima),
    };
    const letras = Manual.aleatorio.baralhar(rng, ['A', 'B', 'C', 'D']);
    const tubos = ROLES.map((papel, i) => {
      const glicose = papel !== 'controlo';
      const base = volumeBase(temp[papel], glicose);
      return { l: letras[i], papel, t: temp[papel], glicose, v: glicose ? arred1(base + inteiro(rng, -2, 2) / 10) : 0 };
    });
    return tubos.sort((a, b) => (a.l < b.l ? -1 : 1));
  }
  const volTxt = (v) => (v === 0 ? '0' : um(v));
  const descTubos = (tubos) => tubos.map((x) => 'o tubo ' + x.l + ', a ' + x.t + ' °C e ' + (x.glicose ? 'com' : 'sem') + ' glicose, libertou ' + volTxt(x.v) + ' mL').join('; ');
  const ENUNCIADO_TUBOS = (tubos) => 'Numa atividade laboratorial, quatro tubos com a mesma massa de levedura de padeiro (Saccharomyces cerevisiae) ficaram ' + MIN_LEV + ' minutos em banhos-maria a temperaturas diferentes, e mediu-se o CO₂ libertado em cada um (valores de um modelo, e não medições). Resultados: ' + descTubos(tubos) + '. ';
  const tuboDe = (tubos, papel) => tubos.find((x) => x.papel === papel);
  const maisCO2 = (tubos) => tubos.reduce((m, x) => (volumeBase(x.t, x.glicose) > volumeBase(m.t, m.glicose) ? x : m)).l;
  const EXPLICA_TUBO = {
    otimo: (tb) => 'O tubo ' + tb.l + ' está a ' + tb.t + ' °C, dentro do ótimo das leveduras (' + DB().leveduras.tOtima[0] + '–' + DB().leveduras.tOtima[1] + ' °C), e tem glicose: é onde a fermentação é mais intensa e se liberta mais CO₂ (' + volTxt(tb.v) + ' mL).',
    baixo: (tb) => 'O tubo ' + tb.l + ' está a ' + tb.t + ' °C, abaixo do ótimo (' + DB().leveduras.tOtima[0] + '–' + DB().leveduras.tOtima[1] + ' °C): as enzimas funcionam mais devagar com menos calor, e libertou menos CO₂ (' + volTxt(tb.v) + ' mL).',
    alto: (tb) => 'O tubo ' + tb.l + ' está a ' + tb.t + ' °C, acima do ótimo (' + DB().leveduras.tOtima[0] + '–' + DB().leveduras.tOtima[1] + ' °C): com mais calor as enzimas começam a desnaturar, e libertou menos CO₂ (' + volTxt(tb.v) + ' mL).',
    controlo: (tb) => 'O tubo ' + tb.l + ' não tem glicose: sem glicose não há fermentação e não se liberta CO₂ (' + volTxt(tb.v) + ' mL).',
  };
  const CODIGO_TUBO_MAIS = { baixo: 'fermentacao_mais_ativa_a_temperatura_mais_baixa', alto: 'fermentacao_mais_ativa_a_temperatura_mais_alta', controlo: 'fermentacao_sem_glicose' };
  const CODIGO_TUBO_NULO = { baixo: 'fermentacao_nula_a_temperatura_baixa', alto: 'fermentacao_nula_a_temperatura_alta' };
  const RESOLUCAO_TUBOS = (tubos, quemMais) => [
    { passo: 'Ler os volumes de CO₂ de cada tubo', porque: 'O CO₂ libertado mede a fermentação. O tubo ' + tuboDe(tubos, 'controlo').l + ' não tem glicose e mostra que sem açúcar não se liberta CO₂. Entre os outros, o volume sobe com a temperatura até ao ótimo (' + DB().leveduras.tOtima[0] + '–' + DB().leveduras.tOtima[1] + ' °C) e desce depois, quando as enzimas começam a desnaturar.' },
    { passo: 'Dizer qual é o tubo com mais CO₂', porque: EXPLICA_TUBO.otimo(tuboDe(tubos, 'otimo')) },
  ];
  registar({
    subtema: 'respiracao-fermentacao', tipo: 'leveduras', nome: 'Dados da atividade com leveduras: o CO₂ libertado em quatro tubos (temperatura e glicose)', formatos: ['escolha', 'vf'],
    codigos: ['fermentacao_mais_ativa_a_temperatura_mais_alta', 'fermentacao_mais_ativa_a_temperatura_mais_baixa', 'fermentacao_sem_glicose', 'fermentacao_nula_a_temperatura_baixa', 'fermentacao_nula_a_temperatura_alta'],
    gerar(semente, { formato, rng }) {
      return tentar(() => {
        const tubos = sortearTubos(rng);
        const otimo = tuboDe(tubos, 'otimo');
        const outros = tubos.filter((x) => x.papel !== 'otimo');
        if (!outros.every((x) => otimo.v - x.v >= 0.4)) return null;
        const ver = maisCO2(tubos);
        const dados = { tubos, mais: ver };
        const verificacao = { passo: 'Ver que tubo tem mais CO₂ nos dados dos tubos', calculo: txt('mais CO₂') + ' \\Rightarrow ' + txt('tubo ' + ver), valor: null };
        if (formato === 'escolha') {
          const erros = ['baixo', 'alto', 'controlo'].map((papel) => {
            const tb = tuboDe(tubos, papel);
            const texto = 'O tubo ' + tb.l + '.';
            return { codigo: CODIGO_TUBO_MAIS[papel], texto, explicacao: 'Escolheste «O tubo ' + tb.l + '». ' + EXPLICA_TUBO[papel](tb) + ' O tubo com mais CO₂ é o ' + otimo.l + ' (' + volTxt(otimo.v) + ' mL).' };
          });
          const ex = { enunciado: ENUNCIADO_TUBOS(tubos) + 'Em qual dos tubos foi mais intensa a fermentação?', resolucao: RESOLUCAO_TUBOS(tubos), dados, verificacao };
          return A.fecharTexto(rng, ex, 'O tubo ' + otimo.l + '.', erros, 'O tubo ' + ver + '.');
        }
        const kind = escolher(rng, ['mais', 'zero']);
        const verdadeira = rng() < 0.5;
        const papel = kind === 'mais' ? (verdadeira ? 'otimo' : escolher(rng, ['baixo', 'alto', 'controlo'])) : (verdadeira ? 'controlo' : escolher(rng, ['baixo', 'alto']));
        const alvo = tuboDe(tubos, papel);
        const frase = kind === 'mais' ? 'O tubo ' + alvo.l + ' é o tubo em que a fermentação foi mais intensa.' : 'No tubo ' + alvo.l + ' não se libertou CO₂.';
        let codigo, explicacao;
        if (kind === 'mais') {
          codigo = verdadeira ? CODIGO_TUBO_MAIS.alto : CODIGO_TUBO_MAIS[papel];
          explicacao = (verdadeira ? 'Respondeste falso, mas é verdade. ' : '') + EXPLICA_TUBO[papel](alvo);
        } else {
          codigo = verdadeira ? CODIGO_TUBO_MAIS.controlo : CODIGO_TUBO_NULO[papel];
          explicacao = (verdadeira ? 'Respondeste falso, mas é verdade. ' : '') + (verdadeira ? EXPLICA_TUBO.controlo(alvo) : 'No tubo ' + alvo.l + ', a ' + alvo.t + ' °C e com glicose, a fermentação continua e libertou ' + volTxt(alvo.v) + ' mL de CO₂: só o tubo sem glicose não liberta CO₂.');
        }
        const real = kind === 'mais' ? ver === alvo.l : volumeBase(alvo.t, alvo.glicose) === 0;
        return {
          enunciado: ENUNCIADO_TUBOS(tubos) + frase,
          resolucao: RESOLUCAO_TUBOS(tubos),
          dados: Object.assign({ kind, alvo: alvo.l }, dados),
          correta: verdadeira,
          errosTipicos: [{ codigo, explicacao }],
          verificacao: Object.assign({}, verificacao, { valor: real }),
        };
      });
    },
    verificarIndependente(p) {
      const { tubos, kind, alvo } = p.dados;
      const mais = maisCO2(tubos);
      if (p.formato === 'escolha') return p.opcoes[p.correta] === 'O tubo ' + mais + '.';
      const t = tubos.find((x) => x.l === alvo);
      if (!t) return false;
      return p.correta === (kind === 'mais' ? alvo === mais : volumeBase(t.t, t.glicose) === 0);
    },
    limites(p) {
      const { tubos } = p.dados;
      if (!Array.isArray(tubos) || tubos.length !== 4 || new Set(tubos.map((x) => x.l)).size !== 4) return false;
      const otimo = tubos.find((x) => x.papel === 'otimo');
      return tubos.every((x) => (x.glicose ? Math.abs(x.v - volumeBase(x.t, true)) <= 0.25 + 1e-9 && x.v > 0 : x.v === 0)) && tubos.filter((x) => x.papel !== 'otimo').every((x) => otimo.v - x.v >= 0.4);
    },
  });

  // ================================================================ trocas-plantas
  // ---------------------------------------------------------------- estado do estoma e das células-guarda segundo as condições
  // luz, agua e co2: as condições da folha. A verdade vem da regra da página (abre com luz se houver água e o CO₂ não for alto);
  // o corpus pede-a a Manual.biologia.estadoEstoma e a verificação aplica a regra escrita, por outro caminho.
  const es = sit(FONTE_TPL);
  const FOLHAS = [
    ['e-ab-1', 'uma folha de uma planta com o solo bem regado e o ar com CO₂ normal, ao sol', true, true, false, 'nenhuma'],
    ['e-ab-2', 'uma folha de uma planta ao meio-dia, num dia de céu limpo, com o solo húmido e CO₂ normal', true, true, false, 'nenhuma'],
    ['e-ab-3', 'uma folha de uma planta de manhã, com a luz do sol, num solo húmido e num ar com a concentração normal de CO₂', true, true, false, 'nenhuma'],
    ['e-ab-4', 'uma folha de uma planta iluminada por candeeiros, com raízes em solo húmido e ar normal', true, true, false, 'nenhuma'],
    ['e-ab-5', 'uma folha de uma planta de feijoeiro, exposta à luz, com água no solo e CO₂ normal', true, true, false, 'nenhuma'],
    ['e-fe-1', 'uma folha de uma planta de noite, no escuro, com o solo húmido e o ar com CO₂ normal', false, true, false, 'luz'],
    ['e-fe-2', 'uma folha de uma planta com o solo regado, dentro de uma caixa fechada, sem luz, com CO₂ normal', false, true, false, 'luz'],
    ['e-fe-3', 'uma folha de uma planta de madrugada, no escuro, com solo húmido e ar normal', false, true, false, 'luz'],
    ['e-fe-4', 'uma folha de uma planta com o solo muito seco e o ar com CO₂ normal, ao sol', true, false, false, 'agua'],
    ['e-fe-5', 'uma folha de uma planta ao meio-dia, com luz forte, que não é regada há semanas, com CO₂ normal', true, false, false, 'agua'],
    ['e-fe-6', 'uma folha de uma planta com luz, num solo que já não tem água disponível, com CO₂ normal', true, false, false, 'agua'],
    ['e-fe-7', 'uma folha de uma planta à luz, com o solo húmido e num ar com muito CO₂', true, true, true, 'co2'],
    ['e-fe-8', 'uma folha de uma planta com o solo regado, à luz, numa estufa com o CO₂ muito alto', true, true, true, 'co2'],
    ['e-fe-9', 'uma folha de uma planta ao sol, com água no solo, numa atmosfera com muito CO₂', true, true, true, 'co2'],
  ];
  const CODIGO_ESTOMA_ABERTO_COMO_FECHADO = { nenhuma: 'estoma_fechado_com_luz_e_agua' };
  const CODIGO_ESTOMA_FECHADO_COMO_ABERTO = { luz: 'estoma_aberto_sem_luz', agua: 'estoma_aberto_so_pela_luz', co2: 'co2_nao_afeta_o_estoma' };
  const CODIGO_CELULAS = { 'turgidas>flacidas': 'celulas_guarda_flacidas_com_o_estoma_aberto', 'flacidas>turgidas': 'celulas_guarda_turgidas_com_o_estoma_fechado' };
  const regraAbre = (luz, agua, co2) => luz && agua && !co2;
  const estomaSits = (ctx) => FOLHAS.map(([id, texto, luz, agua, co2, causa]) => {
    const e = Bio().estadoEstoma({ luz, aguaSolo: agua, co2Alto: co2 });
    const aberto = e.ostiolo === 'aberto';
    if (ctx === 'estado') {
      return es(id, texto, aberto ? 'aberto' : 'fechado', aberto ? 'fechado' : 'aberto', { luz, agua, co2, causa, codigo: aberto ? CODIGO_ESTOMA_ABERTO_COMO_FECHADO[causa] : CODIGO_ESTOMA_FECHADO_COMO_ABERTO[causa] });
    }
    const certo = e.turgidas ? 'turgidas' : 'flacidas';
    const errado = e.turgidas ? 'flacidas' : 'turgidas';
    return es(id, texto, certo, errado, { luz, agua, co2, causa, codigo: CODIGO_CELULAS[certo + '>' + errado] });
  });
  const RAZAO_ESTOMA = {
    nenhuma: 'Há luz, há água no solo e o CO₂ não é alto: entra K⁺ nas células-guarda, entra água por osmose, elas ficam túrgidas e o ostíolo abre.',
    luz: 'Sem luz o estoma não abre (é a luz que o faz abrir): sai K⁺ das células-guarda, sai água por osmose, elas perdem turgescência (ficam flácidas) e o ostíolo fecha.',
    agua: 'Sem água o estoma fecha, mesmo com luz: a falta de água sobrepõe-se à luz, sai K⁺ das células-guarda, sai água por osmose, elas ficam flácidas e o ostíolo fecha.',
    co2: 'Com muito CO₂ o estoma fecha, mesmo com luz e com água: sai K⁺ das células-guarda, sai água por osmose, elas ficam flácidas e o ostíolo fecha.',
  };
  const NOME_ESTADO = { aberto: 'aberto', fechado: 'fechado', turgidas: 'túrgidas', flacidas: 'flácidas' };
  registarGrelha({
    subtema: 'trocas-plantas', tipo: 'estoma', nome: 'Estado do estoma e das células-guarda conforme a luz, a água e o CO₂', contextos: ['estado', 'celulas'],
    situacoes: estomaSits,
    criterio: (ctx) => ({ passo: 'Lembrar o que decide a abertura do estoma', porque: ctx === 'estado'
      ? 'A regra que usamos é: o estoma abre com luz se houver água e o CO₂ não for alto; sem água fecha (a falta de água sobrepõe-se à luz).'
      : 'Quando entra K⁺ nas células-guarda, a solução no seu interior fica com mais solutos e entra água por osmose. Quando sai K⁺, sai água por osmose, as células-guarda perdem turgescência (ficam flácidas) e o ostíolo fecha.' }),
    explica: (ctx, s) => RAZAO_ESTOMA[s.causa],
    enunciado2: (ctx, s1, s2) => 'Considera duas folhas. A primeira é ' + s1.texto + '; a segunda é ' + s2.texto + '. ' + (ctx === 'estado' ? 'Como está o estoma em cada uma?' : 'Como estão as células-guarda em cada uma?'),
    enunciado1: (ctx, s) => 'Considera ' + s.texto + '. ',
    clausula: (ctx, v) => (ctx === 'estado' ? 'o estoma da folha descrita está ' + NOME_ESTADO[v] : 'as células-guarda da folha descrita estão ' + NOME_ESTADO[v]),
    codigos: {},
    duplo: (ctx) => (ctx === 'estado' ? 'errou_o_estado_do_estoma_nas_duas_folhas' : 'errou_a_turgescencia_nas_duas_folhas'),
    verificar: (ctx, s) => { const ab = regraAbre(s.luz, s.agua, s.co2); return ctx === 'estado' ? (ab ? 'aberto' : 'fechado') : (ab ? 'turgidas' : 'flacidas'); },
    passoVer: () => 'Aplicar a regra da luz, da água e do CO₂',
    calc: (ctx, s) => txt('luz ' + (s.luz ? 'sim' : 'não') + ', água ' + (s.agua ? 'sim' : 'não') + ', CO₂ alto ' + (s.co2 ? 'sim' : 'não')) + ' \\Rightarrow ' + txt(regraAbre(s.luz, s.agua, s.co2) ? (ctx === 'estado' ? 'aberto' : 'túrgidas') : (ctx === 'estado' ? 'fechado' : 'flácidas')),
    figura: (ctx, ss) => (ss.length === 1 ? { id: 'bg-estoma', opcoes: { luz: ss[0].luz, aguaSolo: ss[0].agua, co2Alto: ss[0].co2, modo: 'so-ver' } } : undefined),
  });

  // ---------------------------------------------------------------- sequência da abertura e do fecho (o passo seguinte)
  // passo: o que se pergunta (a água, a turgescência ou o ostíolo); cadeia: abre ou fecha. A verdade vem de Manual.biologia.estadoEstoma
  // (luz, água e CO₂ que abrem, ou sem luz, que fecham) e o texto da situação diz só o passo anterior, e não a cadeia inteira.
  const sq = sit(FONTE_TPL);
  const SEQ = [
    sq('s-k-1', 'entrou K⁺ nas células-guarda de um estoma fechado', 'aguaEntra', 'aguaSai', { passo: 'agua', cadeia: 'abre', codigo: 'agua_sai_quando_entra_k' }),
    sq('s-k-2', 'está a entrar K⁺ nas células-guarda, e a solução no seu interior fica com mais solutos', 'aguaEntra', 'aguaSai', { passo: 'agua', cadeia: 'abre', codigo: 'agua_sai_quando_entra_k' }),
    sq('s-k-3', 'saiu K⁺ das células-guarda de um estoma aberto', 'aguaSai', 'aguaEntra', { passo: 'agua', cadeia: 'fecha', codigo: 'agua_entra_quando_sai_k' }),
    sq('s-k-4', 'está a sair K⁺ das células-guarda, e a solução no seu interior fica com menos solutos', 'aguaSai', 'aguaEntra', { passo: 'agua', cadeia: 'fecha', codigo: 'agua_entra_quando_sai_k' }),
    sq('s-a-1', 'entrou água por osmose nas células-guarda', 'turgidas', 'flacidas', { passo: 'turgor', cadeia: 'abre', codigo: 'celulas_flacidas_depois_de_entrar_agua' }),
    sq('s-a-2', 'a água está a entrar por osmose nas células-guarda de um estoma fechado', 'turgidas', 'flacidas', { passo: 'turgor', cadeia: 'abre', codigo: 'celulas_flacidas_depois_de_entrar_agua' }),
    sq('s-a-3', 'saiu água por osmose das células-guarda', 'flacidas', 'turgidas', { passo: 'turgor', cadeia: 'fecha', codigo: 'celulas_turgidas_depois_de_sair_agua' }),
    sq('s-a-4', 'a água está a sair por osmose das células-guarda de um estoma aberto', 'flacidas', 'turgidas', { passo: 'turgor', cadeia: 'fecha', codigo: 'celulas_turgidas_depois_de_sair_agua' }),
    sq('s-t-1', 'as células-guarda ficaram túrgidas', 'abre', 'fecha', { passo: 'ostiolo', cadeia: 'abre', codigo: 'ostiolo_fecha_com_celulas_turgidas' }),
    sq('s-t-2', 'as células-guarda ficaram cheias de água', 'abre', 'fecha', { passo: 'ostiolo', cadeia: 'abre', codigo: 'ostiolo_fecha_com_celulas_turgidas' }),
    sq('s-f-1', 'as células-guarda perderam turgescência', 'fecha', 'abre', { passo: 'ostiolo', cadeia: 'fecha', codigo: 'ostiolo_abre_com_celulas_flacidas' }),
    sq('s-f-2', 'as células-guarda ficaram flácidas, com pouca água', 'fecha', 'abre', { passo: 'ostiolo', cadeia: 'fecha', codigo: 'ostiolo_abre_com_celulas_flacidas' }),
  ];
  const CLAUSULA_SEQ = {
    aguaEntra: 'o passo seguinte é a entrada de água por osmose nas células-guarda', aguaSai: 'o passo seguinte é a saída de água por osmose das células-guarda',
    turgidas: 'o passo seguinte é as células-guarda ficarem túrgidas', flacidas: 'o passo seguinte é as células-guarda ficarem flácidas (perderem turgescência)',
    abre: 'o passo seguinte é o ostíolo abrir', fecha: 'o passo seguinte é o ostíolo fechar',
  };
  const EXPLICA_SEQ = {
    aguaEntra: 'A entrada de K⁺ deixa mais solutos dentro das células-guarda e a água entra por osmose.',
    aguaSai: 'A saída de K⁺ deixa menos solutos dentro das células-guarda e a água sai por osmose.',
    turgidas: 'Com a água a entrar, as células-guarda ficam túrgidas.',
    flacidas: 'Com a água a sair, as células-guarda perdem turgescência e ficam flácidas.',
    abre: 'Com as células-guarda túrgidas e a parede mais espessa do lado do ostíolo, elas arqueiam e o ostíolo abre.',
    fecha: 'Com as células-guarda flácidas, o ostíolo fecha.',
  };
  const verSeq = (s) => {
    const e = Bio().estadoEstoma({ luz: s.cadeia === 'abre', aguaSolo: true, co2Alto: false });
    if (s.passo === 'agua') return e.agua === 'entra' ? 'aguaEntra' : 'aguaSai';
    if (s.passo === 'turgor') return e.turgidas ? 'turgidas' : 'flacidas';
    return e.ostiolo === 'aberto' ? 'abre' : 'fecha';
  };
  registarGrelha({
    subtema: 'trocas-plantas', tipo: 'sequencia', nome: 'Abertura e fecho do estoma: o passo seguinte (K⁺, água, turgescência, ostíolo)',
    situacoes: () => SEQ,
    criterio: () => ({ passo: 'Lembrar a sequência da abertura e do fecho', porque: 'Quando entra K⁺ nas células-guarda, a solução no seu interior fica com mais solutos e entra água por osmose. Quando sai K⁺, sai água por osmose, as células-guarda perdem turgescência (ficam flácidas) e o ostíolo fecha.' }),
    explica: (ctx, s) => EXPLICA_SEQ[s.certo],
    enunciado2: (ctx, s1, s2) => 'Acompanha-se o que acontece nas células-guarda de dois estomas. No primeiro, ' + s1.texto + '; no segundo, ' + s2.texto + '. Qual é o passo seguinte em cada um?',
    enunciado1: (ctx, s) => 'Acompanha-se o que acontece nas células-guarda de um estoma: ' + s.texto + '. ',
    clausula: (ctx, v) => CLAUSULA_SEQ[v],
    codigos: {},
    duplo: 'errou_o_passo_seguinte_nos_dois_estomas',
    verificar: (ctx, s) => verSeq(s),
    passoVer: () => 'Ver o passo seguinte da abertura ou do fecho do estoma',
    calc: (ctx, s) => txt(s.cadeia === 'abre' ? 'o estoma abre' : 'o estoma fecha') + ' \\Rightarrow ' + txt(rot(verSeq(s))),
  });

  // ---------------------------------------------------------------- estomas abertos ao longo do dia (dados de seis momentos)
  // Cada momento tem luz, água no solo e CO₂ (alto ou normal) sorteados com probabilidades que dão metade de momentos abertos
  // (cada uma das condições que abre, com p = ∛0,56, para que cerca de metade dos momentos tenha o estoma aberto depois de se rejeitarem os dias sem dois erros distintos; o CO₂ alto, com 1 − p). A resposta aplica Manual.biologia.estadoEstoma a cada momento.
  const HORAS = [8, 10, 12, 14, 16, 18];
  const P_COND = Math.cbrt(0.56);
  const abertoEm = (x) => Bio().estadoEstoma({ luz: x.luz, aguaSolo: x.agua, co2Alto: x.co2 }).ostiolo === 'aberto';
  const sortearHoras = (rng) => HORAS.map((h) => ({ h, luz: rng() < P_COND, agua: rng() < P_COND, co2: rng() >= P_COND }));
  const descHora = (x) => 'às ' + x.h + ' h, ' + (x.luz ? 'com luz' : 'sem luz') + ', ' + (x.agua ? 'solo com água' : 'solo seco') + ' e ' + (x.co2 ? 'CO₂ alto' : 'CO₂ normal');
  const REGRA_ESTOMA = 'O estoma abre com luz se houver água e o CO₂ não for alto; sem água fecha (a falta de água sobrepõe-se à luz).';
  const ENUNCIADO_DIA = (hs) => 'Registaram-se as condições à volta de uma folha em seis momentos de um dia (valores de um modelo, e não medições): ' + hs.map(descHora).join('; ') + '. ' + REGRA_ESTOMA + ' ';
  const razaoHora = (x) => (!x.luz ? 'sem luz o estoma não abre' : !x.agua ? 'sem água o estoma fecha, mesmo com luz' : x.co2 ? 'com muito CO₂ o estoma fecha, mesmo com luz e com água' : 'com luz, com água e sem CO₂ alto o estoma abre');
  const PASSO_REGRA = (hs) => ({ passo: 'Aplicar a regra a cada momento', porque: maiuscula(hs.map((x) => 'às ' + x.h + ' h, ' + razaoHora(x) + ' (' + (abertoEm(x) ? 'aberto' : 'fechado') + ')').join('; ')) + '.' });
  const primeiraHora = (hs, f) => { const x = hs.find(f); return x ? x.h : null; };
  registar({
    subtema: 'trocas-plantas', tipo: 'dia', nome: 'Estomas ao longo do dia: quantos momentos abertos e quando abriu pela primeira vez', formatos: ['numerica'], contextos: ['quantas', 'primeira'],
    codigos: ['estoma_aberto_so_pela_luz', 'estoma_aberto_sem_luz', 'co2_nao_afeta_o_estoma', 'contou_as_horas_com_o_estoma_fechado'],
    gerar(semente, { contexto, rng }) {
      return tentar(() => {
        const hs = sortearHoras(rng);
        const abertos = hs.filter(abertoEm);
        let resposta, erros, enunciado, unidade, calculo, passoRes2;
        if (contexto === 'quantas') {
          resposta = abertos.length;
          if (resposta < 2 || resposta > 5) return null;
          const nLuz = hs.filter((x) => x.luz).length, nAgua = hs.filter((x) => x.agua).length, nLuzAgua = hs.filter((x) => x.luz && x.agua).length;
          // cada erro só se emite se a sua premissa for verdadeira nestes dados (a explicação tem de ser verdadeira para eles)
          erros = [];
          if (hs.some((x) => x.luz && !x.agua)) erros.push({ codigo: 'estoma_aberto_so_pela_luz', valor: nLuz, explicacao: 'Respondeste ' + nLuz + ': contaste os momentos com luz, mas a luz só abre o estoma se houver água; sem água o estoma fecha, mesmo com luz.' });
          if (hs.some((x) => x.agua && !x.luz)) erros.push({ codigo: 'estoma_aberto_sem_luz', valor: nAgua, explicacao: 'Respondeste ' + nAgua + ': contaste os momentos com água no solo, mas sem luz o estoma não abre, mesmo com água.' });
          if (hs.some((x) => x.luz && x.agua && x.co2)) erros.push({ codigo: 'co2_nao_afeta_o_estoma', valor: nLuzAgua, explicacao: 'Respondeste ' + nLuzAgua + ': contaste os momentos com luz e com água, mas o CO₂ alto também fecha o estoma.' });
          erros.push({ codigo: 'contou_as_horas_com_o_estoma_fechado', valor: 6 - resposta, explicacao: 'Respondeste ' + (6 - resposta) + ': contaste os momentos com o estoma fechado, em vez dos que têm o estoma aberto (' + resposta + ').' });
          enunciado = ENUNCIADO_DIA(hs) + 'Em quantos destes seis momentos o estoma está aberto?';
          unidade = 'momentos';
          calculo = txt('abertos') + ' = ' + resposta;
          passoRes2 = { passo: 'Contar os momentos com o estoma aberto', porque: 'Os momentos com o estoma aberto são os de ' + lista(abertos.map((x) => x.h + ' h')) + ': ' + resposta + ' momentos.' };
        } else {
          resposta = primeiraHora(hs, abertoEm);
          if (resposta === null) return null;
          const pLuz = hs.find((x) => x.luz), pAgua = hs.find((x) => x.agua), pLuzAgua = hs.find((x) => x.luz && x.agua);
          // cada valor só entra se a explicação for verdadeira nestes dados
          const valores = [
            ['estoma_aberto_so_pela_luz', pLuz && !pLuz.agua ? pLuz.h : null, 'o primeiro momento com luz', 'a luz só abre o estoma se houver água; sem água o estoma fecha, mesmo com luz'],
            ['estoma_aberto_sem_luz', pAgua && !pAgua.luz ? pAgua.h : null, 'o primeiro momento com água no solo', 'sem luz o estoma não abre, mesmo com água'],
            ['co2_nao_afeta_o_estoma', pLuzAgua && pLuzAgua.co2 ? pLuzAgua.h : null, 'o primeiro momento com luz e com água', 'o CO₂ alto também fecha o estoma'],
            ['contou_as_horas_com_o_estoma_fechado', primeiraHora(hs, (x) => !abertoEm(x)), 'o primeiro momento com o estoma fechado', 'o que se pergunta é o primeiro momento com o estoma aberto'],
          ];
          erros = valores.filter((v) => v[1] !== null).map((v) => ({ codigo: v[0], valor: v[1], explicacao: 'Respondeste ' + v[1] + ' h: foi ' + v[2] + ', mas ' + v[3] + '.' }));
          enunciado = ENUNCIADO_DIA(hs) + 'A que horas o estoma está aberto pela primeira vez?';
          unidade = 'h';
          calculo = txt('primeiro aberto') + ' = ' + resposta + '\\ ' + txt('h');
          passoRes2 = { passo: 'Ver o primeiro momento com o estoma aberto', porque: 'O primeiro momento com o estoma aberto é o de ' + resposta + ' h.' };
        }
        if (new Set(erros.filter((e) => e.valor !== resposta && e.valor !== 0).map((e) => e.valor)).size < 2) return null;
        const ex = { enunciado, resolucao: [PASSO_REGRA(hs), passoRes2], dados: { contexto, horas: hs } };
        return A.fechar(rng, 'numerica', ex, { resposta, tolerancia: 0, unidade, erros, verificacao: { passo: 'Aplicar a regra do estoma a cada momento', calculo, valor: resposta } });
      });
    },
    verificarIndependente(p) {
      const hs = p.dados.horas;
      const ab = (x) => regraAbre(x.luz, x.agua, x.co2);
      return A.confere(p, p.dados.contexto === 'quantas' ? hs.filter(ab).length : primeiraHora(hs, ab));
    },
    limites(p) {
      const hs = p.dados.horas;
      return Array.isArray(hs) && hs.length === 6 && hs.every((x, i) => x.h === HORAS[i] && typeof x.luz === 'boolean' && typeof x.agua === 'boolean' && typeof x.co2 === 'boolean') && p.tolerancia === 0 && p.resposta >= 1;
    },
  });

  // ---------------------------------------------------------------- afirmação sobre um momento do dia (só V/F)
  // O código segue o sentido do erro: quem pensa «aberto» num momento fechado cai na causa que o fecha (sem luz, sem água ou CO₂ alto, por
  // esta ordem); quem pensa «fechado» num momento aberto cai em «fechado com luz e água». É o mesmo código quer a afirmação seja verdadeira
  // (e o aluno responda falso) quer seja falsa (e responda verdadeiro), porque o erro de ideia é o mesmo.
  registar({
    subtema: 'trocas-plantas', tipo: 'hora', nome: 'Estomas ao longo do dia: o estado do estoma num momento', formatos: ['vf'],
    codigos: ['estoma_fechado_com_luz_e_agua', 'estoma_aberto_sem_luz', 'estoma_aberto_so_pela_luz', 'co2_nao_afeta_o_estoma'],
    gerar(semente, { rng }) {
      return tentar(() => {
        const hs = sortearHoras(rng);
        const querAberto = rng() < 0.5;
        const candidatos = hs.filter((x) => abertoEm(x) === querAberto);
        if (!candidatos.length) return null;
        const x = escolher(rng, candidatos);
        const verdadeira = rng() < 0.5;
        const afirmaAberto = verdadeira ? querAberto : !querAberto;
        const codigo = querAberto ? 'estoma_fechado_com_luz_e_agua' : !x.luz ? 'estoma_aberto_sem_luz' : !x.agua ? 'estoma_aberto_so_pela_luz' : 'co2_nao_afeta_o_estoma';
        const razao = razaoHora(x);
        return {
          enunciado: ENUNCIADO_DIA(hs) + 'Às ' + x.h + ' h, o estoma está ' + (afirmaAberto ? 'aberto' : 'fechado') + '.',
          resolucao: [PASSO_REGRA(hs), { passo: 'Ver o momento da afirmação', porque: 'Às ' + x.h + ' h, ' + razao + ', por isso o estoma está ' + (querAberto ? 'aberto' : 'fechado') + '.' }],
          dados: { horas: hs, h: x.h, afirmaAberto },
          correta: verdadeira,
          errosTipicos: [{ codigo, explicacao: (verdadeira ? 'Respondeste falso, mas é verdade. ' : '') + 'Às ' + x.h + ' h, ' + razao + ', por isso o estoma está ' + (querAberto ? 'aberto' : 'fechado') + '.' }],
          verificacao: { passo: 'Aplicar a regra do estoma ao momento da afirmação', calculo: txt(x.h + ' h') + ' \\Rightarrow ' + txt(querAberto ? 'aberto' : 'fechado'), valor: abertoEm(x) === afirmaAberto },
        };
      });
    },
    verificarIndependente(p) {
      const x = p.dados.horas.find((y) => y.h === p.dados.h);
      if (!x) return false;
      return p.correta === (regraAbre(x.luz, x.agua, x.co2) === p.dados.afirmaAberto);
    },
    limites(p) {
      const hs = p.dados.horas;
      return Array.isArray(hs) && hs.length === 6 && hs.some((y) => y.h === p.dados.h);
    },
  });

  // ================================================================ trocas-animais
  // ---------------------------------------------------------------- estrutura respiratória e ventilação
  const an = sit(FONTE_TAN);
  const ESTR_TXT = { tegumento: 'o tegumento (a pele)', traqueias: 'traqueias', branquias: 'brânquias', pulmoes: 'pulmões' };
  const VENT_DE = { peixe: 'unidirecional', ave: 'unidirecional', mamifero: 'doisSentidos' };
  // «meio»: o meio e a atividade do animal dão a estrutura (tipo → estrutura, pela página «Trocas gasosas nos animais»)
  const TIPO_ESTR = { aquatico: 'branquias', terrestreAtivo: 'pulmoes', mamiferoAquatico: 'pulmoes', terrestreArticulado: 'traqueias', terrestreMole: 'tegumento', duplo: 'pulmoesPele' };
  // nomes em português dos tipos e dos valores, para o texto e para o LaTeX (nunca os identificadores)
  const TIPO_TXT = { aquatico: 'animal aquático', terrestreAtivo: 'vertebrado terrestre ativo', mamiferoAquatico: 'mamífero aquático que respira ar', terrestreArticulado: 'invertebrado articulado terrestre', terrestreMole: 'animal terrestre de corpo mole', duplo: 'animal de pele húmida que vive na água e em terra' };
  const VALOR_TXT = { tegumento: 'tegumento', traqueias: 'traqueias', branquias: 'brânquias', pulmoes: 'pulmões', pulmoesPele: 'pulmões simples e pele', unidirecional: 'um só sentido', doisSentidos: 'dois sentidos' };
  const ANIMAL_TXT = { inseto: 'inseto', minhoca: 'minhoca', peixe: 'peixe', ave: 'ave', mamifero: 'mamífero' };
  const ESTRUTURA_DE = { minhoca: 'tegumento', inseto: 'traqueias', peixe: 'branquias', ave: 'pulmoes', mamifero: 'pulmoes' };
  const ESTRUTURA = [
    an('es-i-1', 'o gafanhoto', 'traqueias', 'tegumento', { animal: 'inseto', codigo: 'inseto_com_respiracao_cutanea' }),
    an('es-i-2', 'a abelha', 'traqueias', 'tegumento', { animal: 'inseto', codigo: 'inseto_com_respiracao_cutanea' }),
    an('es-i-3', 'a barata', 'traqueias', 'pulmoes', { animal: 'inseto', codigo: 'inseto_com_pulmoes' }),
    an('es-i-4', 'a formiga', 'traqueias', 'pulmoes', { animal: 'inseto', codigo: 'inseto_com_pulmoes' }),
    an('es-m-1', 'a minhoca num solo húmido', 'tegumento', 'traqueias', { animal: 'minhoca', codigo: 'minhoca_com_traqueias' }),
    an('es-m-2', 'a minhoca que sai do solo depois da chuva', 'tegumento', 'traqueias', { animal: 'minhoca', codigo: 'minhoca_com_traqueias' }),
    an('es-m-3', 'a minhoca-da-terra de um jardim', 'tegumento', 'pulmoes', { animal: 'minhoca', codigo: 'minhoca_com_pulmoes' }),
    an('es-m-4', 'a minhoca de uma compostagem húmida', 'tegumento', 'pulmoes', { animal: 'minhoca', codigo: 'minhoca_com_pulmoes' }),
    an('es-v-1', 'o pardal', 'pulmoes', 'traqueias', { animal: 'ave', codigo: 'vertebrado_com_traqueias' }),
    an('es-v-2', 'o cão', 'pulmoes', 'traqueias', { animal: 'mamifero', codigo: 'vertebrado_com_traqueias' }),
    an('es-v-3', 'a águia', 'pulmoes', 'tegumento', { animal: 'ave', codigo: 'ave_e_mamifero_com_respiracao_cutanea' }),
    an('es-v-4', 'o cavalo', 'pulmoes', 'tegumento', { animal: 'mamifero', codigo: 'ave_e_mamifero_com_respiracao_cutanea' }),
    an('es-p-1', 'a sardinha', 'branquias', 'pulmoes', { animal: 'peixe', codigo: 'peixe_com_pulmoes' }),
    an('es-p-2', 'a truta', 'branquias', 'pulmoes', { animal: 'peixe', codigo: 'peixe_com_pulmoes' }),
    an('es-p-3', 'o atum', 'branquias', 'pulmoes', { animal: 'peixe', codigo: 'peixe_com_pulmoes' }),
    an('es-p-4', 'o tubarão', 'branquias', 'pulmoes', { animal: 'peixe', codigo: 'peixe_com_pulmoes' }),
    an('es-g-1', 'o golfinho', 'pulmoes', 'branquias', { animal: 'mamifero', codigo: 'mamifero_marinho_com_branquias' }),
    an('es-g-2', 'a baleia-azul', 'pulmoes', 'branquias', { animal: 'mamifero', codigo: 'mamifero_marinho_com_branquias' }),
  ];
  const MEIO = [
    an('me-b-1', 'um animal que vive no mar, nada depressa e precisa de muito O₂, que apanha dissolvido na água', 'branquias', 'pulmoes', { tipo: 'aquatico', codigo: 'peixe_com_pulmoes' }),
    an('me-b-2', 'um animal de água doce, muito ativo, que tira da água o O₂ de que precisa', 'branquias', 'pulmoes', { tipo: 'aquatico', codigo: 'peixe_com_pulmoes' }),
    an('me-b-3', 'um animal que passa a vida debaixo de água e se desloca em grandes cardumes', 'branquias', 'pulmoes', { tipo: 'aquatico', codigo: 'peixe_com_pulmoes' }),
    an('me-b-4', 'um animal aquático, de corpo alongado, que nunca sai da água e nada todo o dia', 'branquias', 'pulmoes', { tipo: 'aquatico', codigo: 'peixe_com_pulmoes' }),
    an('me-p-1', 'um vertebrado terrestre e muito ativo, que corre ou voa e precisa de muito O₂ do ar', 'pulmoes', 'traqueias', { esqueleto: 'interno', tipo: 'terrestreAtivo', codigo: 'vertebrado_com_traqueias' }),
    an('me-p-2', 'um vertebrado terrestre de grande porte, que corre todos os dias e gasta muita energia', 'pulmoes', 'tegumento', { esqueleto: 'interno', tipo: 'terrestreAtivo', codigo: 'ave_e_mamifero_com_respiracao_cutanea' }),
    an('me-p-3', 'um vertebrado que voa a grande altitude, com enormes necessidades de O₂', 'pulmoes', 'traqueias', { esqueleto: 'interno', tipo: 'terrestreAtivo', codigo: 'vertebrado_com_traqueias' }),
    an('me-p-4', 'um animal que vive no mar, mas sobe à superfície para respirar o ar', 'pulmoes', 'branquias', { esqueleto: 'interno', tipo: 'mamiferoAquatico', codigo: 'mamifero_marinho_com_branquias' }),
    an('me-p-5', 'um animal que mergulha fundo no oceano, mas sobe à superfície para respirar ar', 'pulmoes', 'branquias', { esqueleto: 'interno', tipo: 'mamiferoAquatico', codigo: 'mamifero_marinho_com_branquias' }),
    an('me-p-6', 'um vertebrado terrestre muito ativo, de pele seca coberta de pelo ou penas', 'pulmoes', 'pulmoesPele', { esqueleto: 'interno', tipo: 'terrestreAtivo', codigo: 'ave_e_mamifero_com_respiracao_cutanea' }),
    an('me-p-7', 'um vertebrado terrestre que corre ou voa durante horas, com a pele seca', 'pulmoes', 'pulmoesPele', { esqueleto: 'interno', tipo: 'terrestreAtivo', codigo: 'ave_e_mamifero_com_respiracao_cutanea' }),
    an('me-t-1', 'um invertebrado terrestre pequeno, de esqueleto externo, que passa o dia a saltar e a voar', 'traqueias', 'pulmoes', { esqueleto: 'externo', tipo: 'terrestreArticulado', codigo: 'inseto_com_pulmoes' }),
    an('me-t-2', 'um invertebrado terrestre com seis patas, que voa e tem grandes necessidades de O₂', 'traqueias', 'tegumento', { esqueleto: 'externo', tipo: 'terrestreArticulado', codigo: 'inseto_com_respiracao_cutanea' }),
    an('me-t-3', 'um invertebrado terrestre de cutícula espessa, com esqueleto externo, que se desloca em enxames', 'traqueias', 'pulmoes', { esqueleto: 'externo', tipo: 'terrestreArticulado', codigo: 'inseto_com_pulmoes' }),
    an('me-t-4', 'um invertebrado terrestre articulado, de corpo pequeno, que salta nos prados e gasta muita energia', 'traqueias', 'tegumento', { esqueleto: 'externo', tipo: 'terrestreArticulado', codigo: 'inseto_com_respiracao_cutanea' }),
    an('me-g-1', 'um animal terrestre de corpo mole e cilíndrico, de movimentos lentos, que vive em solo muito húmido', 'tegumento', 'traqueias', { tipo: 'terrestreMole', codigo: 'minhoca_com_traqueias' }),
    an('me-g-2', 'um animal que escava galerias no solo, com gasto de energia baixo, de pele coberta de muco', 'tegumento', 'pulmoes', { tipo: 'terrestreMole', codigo: 'minhoca_com_pulmoes' }),
    an('me-g-3', 'um animal sem esqueleto, que sai do solo depois da chuva e seca ao sol', 'tegumento', 'traqueias', { tipo: 'terrestreMole', codigo: 'minhoca_com_traqueias' }),
    an('me-g-4', 'um animal de corpo fino e vida calma, que só sobrevive em ambientes húmidos', 'tegumento', 'pulmoes', { tipo: 'terrestreMole', codigo: 'minhoca_com_pulmoes' }),
    an('me-g-5', 'um animal de corpo cilíndrico e mole, pouco ativo, que escava o solo húmido', 'tegumento', 'pulmoesPele', { tipo: 'terrestreMole', codigo: 'minhoca_com_pulmoes' }),
    an('me-g-6', 'um animal sem esqueleto e de metabolismo lento, que só vive em solos muito húmidos e seca ao sol', 'tegumento', 'pulmoesPele', { tipo: 'terrestreMole', codigo: 'minhoca_com_pulmoes' }),
    an('me-a-1', 'um animal que vive na água em jovem e em terra em adulto, de pele fina e sempre húmida', 'pulmoesPele', 'pulmoes', { tipo: 'duplo', codigo: 'anfibio_so_com_pulmoes' }),
    an('me-a-2', 'um animal que vive junto de lagoas, salta para a água e tem a pele sempre húmida', 'pulmoesPele', 'tegumento', { tipo: 'duplo', codigo: 'anfibio_so_com_respiracao_cutanea' }),
    an('me-a-3', 'um animal de pele nua e húmida, que vive tanto na água como em terra', 'pulmoesPele', 'pulmoes', { tipo: 'duplo', codigo: 'anfibio_so_com_pulmoes' }),
    an('me-a-4', 'um animal com metamorfose, que em adulto vive em terra, mas tem de manter a pele húmida', 'pulmoesPele', 'tegumento', { tipo: 'duplo', codigo: 'anfibio_so_com_respiracao_cutanea' }),
  ];
  const CLAUSULA_MEIO = {
    tegumento: 'pelo tegumento, a pele fina e húmida do animal',
    traqueias: 'por traqueias, tubos que levam o ar às células',
    branquias: 'por brânquias, com filamentos e lamelas finas',
    pulmoes: 'por pulmões, uma superfície respiratória interna',
    pulmoesPele: 'por pulmões simples e pela pele húmida',
  };
  const EXPLICA_MEIO = {
    aquatico: 'O O₂ difunde-se pior na água do que no ar, por isso um animal aquático ativo tem brânquias, com lamelas muito finas e vascularizadas, e ventila-as muito.',
    terrestreAtivo: 'No ar, as superfícies respiratórias são internas para perder menos água: um vertebrado terrestre muito ativo tem pulmões, com muita área para trocar muito O₂.',
    mamiferoAquatico: 'Um mamífero aquático vive na água, mas respira ar: tem pulmões, e não brânquias, e sobe à superfície para renovar o ar.',
    terrestreArticulado: 'No inseto, o O₂ chega às células pelas traqueias, e não pelo sangue (a hemolinfa), o que serve um animal pequeno e muito ativo.',
    terrestreMole: 'Um animal de corpo mole e de pele fina e húmida troca os gases pelo tegumento, e por isso tem de viver em sítios húmidos.',
    duplo: 'O anfíbio tem pulmões simples e a respiração cutânea completa-os: a pele troca gases se estiver húmida, em terra ou na água.',
  };
  const VENTILACAO = [
    an('ve-p-1', 'a sardinha', 'unidirecional', 'doisSentidos', { animal: 'peixe', codigo: 'peixe_com_ventilacao_em_dois_sentidos' }),
    an('ve-p-2', 'a truta', 'unidirecional', 'doisSentidos', { animal: 'peixe', codigo: 'peixe_com_ventilacao_em_dois_sentidos' }),
    an('ve-p-3', 'a carpa', 'unidirecional', 'doisSentidos', { animal: 'peixe', codigo: 'peixe_com_ventilacao_em_dois_sentidos' }),
    an('ve-p-4', 'o atum', 'unidirecional', 'doisSentidos', { animal: 'peixe', codigo: 'peixe_com_ventilacao_em_dois_sentidos' }),
    an('ve-a-1', 'o pardal', 'unidirecional', 'doisSentidos', { animal: 'ave', codigo: 'ave_com_ventilacao_igual_a_do_mamifero' }),
    an('ve-a-2', 'a águia', 'unidirecional', 'doisSentidos', { animal: 'ave', codigo: 'ave_com_ventilacao_igual_a_do_mamifero' }),
    an('ve-a-3', 'a gaivota', 'unidirecional', 'doisSentidos', { animal: 'ave', codigo: 'ave_com_ventilacao_igual_a_do_mamifero' }),
    an('ve-a-4', 'o pato', 'unidirecional', 'doisSentidos', { animal: 'ave', codigo: 'ave_com_ventilacao_igual_a_do_mamifero' }),
    an('ve-m-1', 'o cão', 'doisSentidos', 'unidirecional', { animal: 'mamifero', codigo: 'mamifero_com_fluxo_unidirecional' }),
    an('ve-m-2', 'o cavalo', 'doisSentidos', 'unidirecional', { animal: 'mamifero', codigo: 'mamifero_com_fluxo_unidirecional' }),
    an('ve-m-3', 'o golfinho', 'doisSentidos', 'unidirecional', { animal: 'mamifero', codigo: 'mamifero_com_fluxo_unidirecional' }),
    an('ve-m-4', 'o morcego', 'doisSentidos', 'unidirecional', { animal: 'mamifero', codigo: 'mamifero_com_fluxo_unidirecional' }),
    an('ve-m-5', 'a baleia-azul', 'doisSentidos', 'unidirecional', { animal: 'mamifero', codigo: 'mamifero_com_fluxo_unidirecional' }),
    an('ve-m-6', 'o coelho', 'doisSentidos', 'unidirecional', { animal: 'mamifero', codigo: 'mamifero_com_fluxo_unidirecional' }),
  ];
  const EXPLICA_ESTRUTURA = {
    inseto: 'O inseto respira por traqueias: tubos ramificados que, a partir dos espiráculos, levam o ar diretamente às células.',
    minhoca: 'A minhoca respira pelo tegumento, a pele, que é fina, está sempre húmida (tem muco) e tem capilares por baixo.',
    ave: 'A ave respira por pulmões, superfícies respiratórias internas adaptadas ao meio aéreo.',
    mamifero: 'O mamífero respira por pulmões, mesmo quando vive na água: o ar chega aos alvéolos pela traqueia, pelos brônquios e pelos bronquíolos.',
    peixe: 'O peixe respira por brânquias: a água passa pelos filamentos e pelas lamelas, muito finas e vascularizadas.',
  };
  const EXPLICA_VENTILACAO = {
    peixe: 'No peixe, a água entra pela boca, passa pelas brânquias e sai pelo opérculo, num só sentido (ventilação unidirecional).',
    ave: 'Na ave, o ar passa pelos parabrônquios num só sentido (fluxo unidirecional), com a ajuda dos sacos aéreos.',
    mamifero: 'No mamífero, o ar entra e sai pelo mesmo caminho (traqueia, brônquios, bronquíolos e alvéolos): a ventilação é em dois sentidos.',
  };
  const CLAUSULA_VENTILACAO = {
    unidirecional: 'a água ou o ar atravessa as superfícies de troca do animal descrito num único sentido (fluxo unidirecional)',
    doisSentidos: 'a água ou o ar entra e sai pelo mesmo caminho no animal descrito (ventilação em dois sentidos)',
  };
  registarGrelha({
    subtema: 'trocas-animais', tipo: 'estrutura', nome: 'Estrutura respiratória e ventilação de cada animal', contextos: ['estrutura', 'ventilacao', 'meio'],
    situacoes: (ctx) => (ctx === 'estrutura' ? ESTRUTURA : ctx === 'meio' ? MEIO : VENTILACAO),
    criterio: (ctx) => ctx === 'meio' ? ({ passo: 'Lembrar a relação entre a estrutura, a atividade e o meio', porque: 'Em geral, quanto maior a atividade e as necessidades de O₂, mais eficiente é a estrutura. O meio também conta: na água é preciso ventilar muito e ter lamelas com contracorrente; no ar, as superfícies são internas para perder menos água.' }) : ({ passo: ctx === 'estrutura' ? 'Lembrar a estrutura respiratória de cada animal' : 'Lembrar o sentido da ventilação de cada animal', porque: ctx === 'estrutura'
      ? 'Na minhoca, a troca faz-se pelo tegumento, a pele. No inseto (por exemplo, o gafanhoto), o corpo tem aberturas pequenas, os espiráculos, de onde saem tubos ramificados, as traqueias, até às traqueíolas, finíssimas, que chegam a quase todas as células. No peixe, as brânquias têm arcos branquiais com filamentos, e cada filamento tem lamelas, muito finas, vascularizadas e numerosas. Os pulmões são superfícies respiratórias internas, adaptadas ao meio aéreo.'
      : 'A água entra pela boca, passa pelas brânquias e sai pelo opérculo: é uma ventilação unidirecional, num só sentido. Na ave, o pulmão é pequeno e liga-se a sacos aéreos: o ar passa pelos parabrônquios num só sentido (fluxo unidirecional), por isso chega ar novo às superfícies de troca na inspiração e na expiração. No mamífero, o ar passa pela traqueia, pelos brônquios e pelos bronquíolos até aos alvéolos, bolsas minúsculas rodeadas de capilares, onde se faz a hematose; o ar entra e sai pelo mesmo caminho, e por isso a ventilação é em dois sentidos (inspiração e expiração).' }),
    explica: (ctx, s) => (ctx === 'meio' ? EXPLICA_MEIO[s.tipo] : ctx === 'estrutura' ? EXPLICA_ESTRUTURA[s.animal] : EXPLICA_VENTILACAO[s.animal]),
    enunciado2: (ctx, s1, s2) => 'Considera dois animais. O primeiro é ' + s1.texto + '; o segundo é ' + s2.texto + '. ' + (ctx === 'meio' ? 'Que estrutura respiratória convém a cada um, pelo meio e pela atividade?' : ctx === 'estrutura' ? 'Por que estrutura respira cada um?' : 'Como é a ventilação das superfícies de troca de cada um?'),
    enunciado1: (ctx, s) => 'Considera ' + s.texto + '. ',
    clausula: (ctx, v) => ctx === 'meio' ? 'o animal descrito respira ' + CLAUSULA_MEIO[v] : (ctx === 'estrutura' ? 'o animal descrito respira ' + ({ tegumento: 'pelo tegumento', traqueias: 'por traqueias', branquias: 'por brânquias', pulmoes: 'por pulmões' })[v] : CLAUSULA_VENTILACAO[v]),
    codigos: {},
    duplo: (ctx) => (ctx === 'estrutura' || ctx === 'meio' ? 'errou_a_estrutura_respiratoria_dos_dois_animais' : 'errou_a_ventilacao_dos_dois_animais'),
    verificar: (ctx, s) => (ctx === 'meio' ? TIPO_ESTR[s.tipo] : ctx === 'estrutura' ? ESTRUTURA_DE[s.animal] : VENT_DE[s.animal]),
    passoVer: (ctx) => (ctx === 'meio' ? 'Ver o que o meio e a atividade pedem à estrutura' : ctx === 'estrutura' ? 'Ver a estrutura respiratória do animal' : 'Ver o sentido da ventilação do animal'),
    calc: (ctx, s) => txt(ctx === 'meio' ? TIPO_TXT[s.tipo] : ANIMAL_TXT[s.animal]) + ' \\Rightarrow ' + txt(VALOR_TXT[ctx === 'meio' ? TIPO_ESTR[s.tipo] : ctx === 'estrutura' ? ESTRUTURA_DE[s.animal] : VENT_DE[s.animal]]),
  });

  // ---------------------------------------------------------------- características e estruturas da superfície respiratória
  const su = sit(FONTE_TAN);
  const CARAC_TXT = { fina: 'ser fina', humida: 'ser húmida', grande: 'ser grande', vascularizada: 'ser vascularizada' };
  const INDICIO_CARAC = { camadas: 'fina', distancia: 'fina', muco: 'humida', pelicula: 'humida', numero: 'grande', dobras: 'grande', capilares: 'vascularizada', sangue: 'vascularizada' };
  // o que cada estrutura faz pela troca gasosa (página «Trocas gasosas nos animais»): aumenta a área ou mantém o gradiente
  const EFEITO_DE = { alveolos: 'area', lamelas: 'area', dobras: 'area', filamentos: 'area', contracorrente: 'gradiente', ventilacao: 'gradiente', sangue: 'gradiente', fluxoAr: 'gradiente' };
  const SUPERFICIE = [
    su('sc-f-1', 'a parede de um alvéolo tem uma só camada de células achatadas', 'fina', 'humida', { indicio: 'camadas', codigo: 'espessura_como_humidade' }),
    su('sc-f-2', 'entre a água e o sangue das lamelas das brânquias há apenas uma ou duas camadas de células', 'fina', 'humida', { indicio: 'camadas', codigo: 'espessura_como_humidade' }),
    su('sc-f-3', 'o O₂ percorre uma distância muito curta entre o alvéolo e o capilar', 'fina', 'vascularizada', { indicio: 'distancia', codigo: 'espessura_como_vascularizacao' }),
    su('sc-f-4', 'a barreira entre o meio e o sangue é estreita', 'fina', 'vascularizada', { indicio: 'distancia', codigo: 'espessura_como_vascularizacao' }),
    su('sc-h-1', 'a pele da minhoca está coberta de muco', 'humida', 'fina', { indicio: 'muco', codigo: 'humidade_como_espessura' }),
    su('sc-h-2', 'a superfície interna dos alvéolos está coberta por uma película de água', 'humida', 'fina', { indicio: 'pelicula', codigo: 'humidade_como_espessura' }),
    su('sc-h-3', 'a pele de uma rã mantém-se sempre molhada, mesmo fora da água', 'humida', 'grande', { indicio: 'pelicula', codigo: 'humidade_como_area' }),
    su('sc-h-4', 'a minhoca sai dos solos secos e procura solos húmidos quando a pele começa a secar ao sol', 'humida', 'grande', { indicio: 'muco', codigo: 'humidade_como_area' }),
    su('sc-g-1', 'os pulmões de um mamífero têm milhões de alvéolos', 'grande', 'humida', { indicio: 'numero', codigo: 'area_como_humidade' }),
    su('sc-g-2', 'cada filamento das brânquias tem lamelas que multiplicam o contacto com a água', 'grande', 'humida', { indicio: 'numero', codigo: 'area_como_humidade' }),
    su('sc-g-3', 'as dobras dos pulmões aumentam a superfície em contacto com o ar', 'grande', 'vascularizada', { indicio: 'dobras', codigo: 'area_como_vascularizacao' }),
    su('sc-g-4', 'um pulmão com muitos alvéolos pequenos tem mais superfície do que um saco liso do mesmo volume', 'grande', 'vascularizada', { indicio: 'dobras', codigo: 'area_como_vascularizacao' }),
    su('sc-v-1', 'por baixo da pele da minhoca há uma rede de capilares', 'vascularizada', 'grande', { indicio: 'capilares', codigo: 'vascularizacao_como_area' }),
    su('sc-v-2', 'cada alvéolo está rodeado por uma rede de capilares', 'vascularizada', 'grande', { indicio: 'capilares', codigo: 'vascularizacao_como_area' }),
    su('sc-v-3', 'as lamelas das brânquias estão cheias de capilares, por onde passa o sangue', 'vascularizada', 'fina', { indicio: 'capilares', codigo: 'vascularizacao_como_espessura' }),
    su('sc-v-4', 'o sangue que passa junto à superfície respiratória leva o O₂ e traz o CO₂, mantendo o gradiente', 'vascularizada', 'fina', { indicio: 'sangue', codigo: 'vascularizacao_como_espessura' }),
  ];
  const SUPERFICIE_ESTR = [
    su('se-a-1', 'os milhões de alvéolos de um pulmão de mamífero, bolsas minúsculas', 'area', 'gradiente', { estrutura: 'alveolos', codigo: 'aumento_da_area_como_manutencao_do_gradiente' }),
    su('se-a-2', 'as lamelas das brânquias, que são muito numerosas', 'area', 'gradiente', { estrutura: 'lamelas', codigo: 'aumento_da_area_como_manutencao_do_gradiente' }),
    su('se-a-3', 'os filamentos das brânquias, cada um com muitas lamelas', 'area', 'gradiente', { estrutura: 'filamentos', codigo: 'aumento_da_area_como_manutencao_do_gradiente' }),
    su('se-a-4', 'as dobras da superfície respiratória, que põem muita área num espaço pequeno', 'area', 'gradiente', { estrutura: 'dobras', codigo: 'aumento_da_area_como_manutencao_do_gradiente' }),
    su('se-a-5', 'os alvéolos, no fim dos bronquíolos', 'area', 'gradiente', { estrutura: 'alveolos', codigo: 'aumento_da_area_como_manutencao_do_gradiente' }),
    su('se-a-6', 'as lamelas finas e numerosas de cada filamento do peixe', 'area', 'gradiente', { estrutura: 'lamelas', codigo: 'aumento_da_area_como_manutencao_do_gradiente' }),
    su('se-a-7', 'os alvéolos, que dividem o pulmão em milhões de bolsas minúsculas', 'area', 'gradiente', { estrutura: 'alveolos', codigo: 'aumento_da_area_como_manutencao_do_gradiente' }),
    su('se-a-8', 'as dobras da superfície de troca de um peixe, que multiplicam o contacto', 'area', 'gradiente', { estrutura: 'dobras', codigo: 'aumento_da_area_como_manutencao_do_gradiente' }),
    su('se-g-1', 'a circulação do sangue em sentido oposto ao da água nas lamelas, a contracorrente', 'gradiente', 'area', { estrutura: 'contracorrente', codigo: 'manutencao_do_gradiente_como_aumento_da_area' }),
    su('se-g-2', 'a renovação da água junto das brânquias', 'gradiente', 'area', { estrutura: 'ventilacao', codigo: 'manutencao_do_gradiente_como_aumento_da_area' }),
    su('se-g-3', 'o sangue dos capilares, que leva o O₂ e traz o CO₂ da superfície respiratória', 'gradiente', 'area', { estrutura: 'sangue', codigo: 'manutencao_do_gradiente_como_aumento_da_area' }),
    su('se-g-4', 'a inspiração e a expiração, que renovam o ar dos alvéolos', 'gradiente', 'area', { estrutura: 'ventilacao', codigo: 'manutencao_do_gradiente_como_aumento_da_area' }),
    su('se-g-5', 'a água que entra pela boca e sai pelo opérculo', 'gradiente', 'area', { estrutura: 'ventilacao', codigo: 'manutencao_do_gradiente_como_aumento_da_area' }),
    su('se-g-6', 'o fluxo contínuo de sangue nos capilares', 'gradiente', 'area', { estrutura: 'sangue', codigo: 'manutencao_do_gradiente_como_aumento_da_area' }),
    su('se-g-7', 'o fluxo unidirecional do ar pelos parabrônquios, com os sacos aéreos, que traz ar novo', 'gradiente', 'area', { estrutura: 'fluxoAr', codigo: 'manutencao_do_gradiente_como_aumento_da_area' }),
    su('se-g-8', 'os sacos aéreos de uma ave, que ajudam o ar a passar sempre no mesmo sentido', 'gradiente', 'area', { estrutura: 'fluxoAr', codigo: 'manutencao_do_gradiente_como_aumento_da_area' }),
  ];
  const EXPLICA_CARAC = {
    fina: 'É a característica de ser fina: o caminho de difusão é curto, por isso os gases atravessam depressa.',
    humida: 'É a característica de ser húmida: os gases dissolvem-se na película de água da superfície para atravessarem as membranas.',
    grande: 'É a característica de ser grande: há mais área para a difusão, e as dobras (lamelas, alvéolos) aumentam-na.',
    vascularizada: 'É a característica de ser vascularizada: o sangue leva o O₂ e traz o CO₂, e mantém o gradiente de concentração.',
  };
  registarGrelha({
    subtema: 'trocas-animais', tipo: 'superficie', nome: 'Características e estruturas da superfície respiratória (fina, húmida, grande, vascularizada; área e gradiente)', contextos: ['caracteristica', 'estrutura'],
    situacoes: (ctx) => (ctx === 'caracteristica' ? SUPERFICIE : SUPERFICIE_ESTR),
    criterio: (ctx) => ({ passo: 'Lembrar o que faz uma superfície respiratória eficiente', porque: ctx === 'caracteristica'
      ? 'Uma superfície respiratória eficiente é fina, húmida, grande e vascularizada: o caminho de difusão é curto, por isso os gases atravessam depressa; os gases dissolvem-se na película de água da superfície para atravessarem as membranas; há mais área para a difusão, e as dobras (lamelas, alvéolos) aumentam-na; o sangue leva o O₂ e traz o CO₂, e mantém o gradiente de concentração.'
      : 'Superfície grande: há mais área para a difusão, e as dobras (lamelas, alvéolos) aumentam-na. Vascularizada: o sangue leva o O₂ e traz o CO₂, e mantém o gradiente de concentração.' }),
    explica: (ctx, s) => (ctx === 'caracteristica' ? EXPLICA_CARAC[s.certo]
      : s.certo === 'area' ? 'Aumenta a área da superfície respiratória: há mais área para a difusão, e as dobras (lamelas, alvéolos) aumentam-na.'
        : 'Mantém o gradiente de concentração: renova a água ou o ar (na ave, o fluxo unidirecional com os sacos aéreos faz chegar ar novo na inspiração e na expiração) e leva o sangue embora, e assim há sempre mais O₂ de um lado do que do outro.'),
    enunciado2: (ctx, s1, s2) => (ctx === 'caracteristica'
      ? 'Em duas superfícies respiratórias, observa-se o seguinte. Na primeira, ' + s1.texto + '; na segunda, ' + s2.texto + '. Que característica de uma superfície respiratória eficiente ilustra cada uma?'
      : 'Considera duas estruturas de animais. Primeira estrutura: ' + s1.texto + '. Segunda estrutura: ' + s2.texto + '. O que faz cada uma pela troca gasosa: aumenta a área ou mantém o gradiente?'),
    enunciado1: (ctx, s) => (ctx === 'caracteristica' ? 'Numa superfície respiratória, ' + s.texto + '. ' : 'Considera esta estrutura de um animal: ' + s.texto + '. '),
    clausula: (ctx, v) => (ctx === 'caracteristica' ? 'a característica que a situação descrita ilustra é ' + CARAC_TXT[v] : v === 'area' ? 'a estrutura descrita aumenta a área da superfície respiratória' : 'a estrutura descrita mantém o gradiente de concentração'),
    codigos: {},
    duplo: (ctx) => (ctx === 'caracteristica' ? 'errou_a_caracteristica_nas_duas_superficies' : 'errou_a_funcao_das_duas_estruturas'),
    verificar: (ctx, s) => (ctx === 'caracteristica' ? INDICIO_CARAC[s.indicio] : EFEITO_DE[s.estrutura]),
    passoVer: (ctx) => (ctx === 'caracteristica' ? 'Ver que característica a situação ilustra' : 'Ver o que a estrutura faz'),
    calc: (ctx, s) => txt(rot(ctx === 'caracteristica' ? s.indicio : s.estrutura)) + ' \\Rightarrow ' + txt(rot(ctx === 'caracteristica' ? INDICIO_CARAC[s.indicio] : EFEITO_DE[s.estrutura])),
  });

  // ---------------------------------------------------------------- vantagem da circulação dupla completa e da contracorrente (só V/F)
  const ci = sit(FONTE_CIR);
  const CIRC = [
    ci('ci-a-1', 'o pardal', 'bem', 'mistura', { animal: 'ave' }),
    ci('ci-a-2', 'a águia', 'bem', 'mistura', { animal: 'ave' }),
    ci('ci-a-3', 'a gaivota', 'bem', 'mistura', { animal: 'ave' }),
    ci('ci-a-4', 'o pato', 'bem', 'mistura', { animal: 'ave' }),
    ci('ci-m-1', 'o cão', 'bem', 'mistura', { animal: 'mamifero' }),
    ci('ci-m-2', 'o cavalo', 'bem', 'mistura', { animal: 'mamifero' }),
    ci('ci-m-3', 'o morcego', 'bem', 'mistura', { animal: 'mamifero' }),
    ci('ci-m-4', 'o golfinho', 'bem', 'mistura', { animal: 'mamifero' }),
    ci('ci-r-1', 'a rã', 'mistura', 'bem', { animal: 'anfibio' }),
    ci('ci-r-2', 'o sapo', 'mistura', 'bem', { animal: 'anfibio' }),
    ci('ci-r-3', 'a salamandra', 'mistura', 'bem', { animal: 'anfibio' }),
    ci('ci-r-4', 'a rela', 'mistura', 'bem', { animal: 'anfibio' }),
    ci('ci-r-5', 'o tritão', 'mistura', 'bem', { animal: 'anfibio' }),
  ];
  const co = sit(FONTE_TAN);
  const CONTRA = [
    co('co-r-1', 'um modelo de lamela em que o sangue circula em sentido oposto ao da água', 'mantem', 'cai', { sentido: 'oposto' }),
    co('co-r-2', 'um modelo de lamela em que a água e o sangue circulam em sentidos opostos', 'mantem', 'cai', { sentido: 'oposto' }),
    co('co-r-3', 'um modelo de lamela em que o sangue circula em contracorrente com a água', 'mantem', 'cai', { sentido: 'oposto' }),
    co('co-r-4', 'um modelo de lamela em que a água entra por uma ponta e o sangue entra pela ponta contrária', 'mantem', 'cai', { sentido: 'oposto' }),
    co('co-r-5', 'um modelo de lamela em que o sangue vai da saída da água para a entrada da água', 'mantem', 'cai', { sentido: 'oposto' }),
    co('co-r-6', 'um modelo de lamela em que o sangue corre, a cada ponto, ao encontro da água', 'mantem', 'cai', { sentido: 'oposto' }),
    co('co-h-1', 'um modelo de lamela em que o sangue circula no mesmo sentido da água', 'cai', 'mantem', { sentido: 'mesmo' }),
    co('co-h-2', 'um modelo de lamela em que a água e o sangue circulam no mesmo sentido', 'cai', 'mantem', { sentido: 'mesmo' }),
    co('co-h-3', 'um modelo de lamela em que o sangue acompanha a água ao longo de toda a lamela', 'cai', 'mantem', { sentido: 'mesmo' }),
    co('co-h-4', 'um modelo de lamela em que a água e o sangue entram juntos numa ponta e saem juntos na outra', 'cai', 'mantem', { sentido: 'mesmo' }),
    co('co-h-5', 'um modelo de lamela em que o sangue e a água correm lado a lado e no mesmo sentido', 'cai', 'mantem', { sentido: 'mesmo' }),
    co('co-h-6', 'um modelo de lamela em que o sangue corre, a cada ponto, para onde a água corre', 'cai', 'mantem', { sentido: 'mesmo' }),
  ];
  const CODIGO_CIRC = { 'bem>mistura': 'dupla_completa_como_dupla_incompleta', 'mistura>bem': 'anfibio_com_circulacao_dupla_completa' };
  const CODIGO_CONTRA = { 'mantem>cai': 'contracorrente_sem_gradiente_mantido', 'cai>mantem': 'fluxo_paralelo_com_gradiente_mantido' };
  registarGrelha({
    subtema: 'trocas-animais', tipo: 'vantagem', nome: 'Vantagem da circulação dupla completa e da contracorrente (verdadeiro ou falso)', formatos: ['vf'], contextos: ['circulacao', 'contracorrente'],
    situacoes: (ctx) => (ctx === 'circulacao' ? CIRC : CONTRA),
    criterio: (ctx) => ({ passo: ctx === 'circulacao' ? 'Lembrar a circulação das aves, dos mamíferos e dos anfíbios' : 'Lembrar a contracorrente nas brânquias', porque: ctx === 'circulacao'
      ? 'Na ave e no mamífero, o coração tem duas aurículas e dois ventrículos: o lado direito tem sangue venoso e o esquerdo sangue arterial, sem mistura. No anfíbio (por exemplo, a rã), o coração tem duas aurículas e um ventrículo: o sangue venoso, vindo do corpo, e o arterial, vindo dos pulmões, misturam-se um pouco no ventrículo.'
      : 'Nas lamelas o sangue circula em sentido oposto ao da água (contracorrente), por isso o sangue encontra sempre água com mais O₂ do que ele, ao longo de toda a lamela, e o peixe retira muito O₂ da água.' }),
    explica: (ctx, s) => (ctx === 'circulacao'
      ? (s.certo === 'bem' ? 'Na ave e no mamífero o lado direito do coração tem sangue venoso e o esquerdo sangue arterial, sem mistura: o sangue que vai para o corpo é só arterial, bem oxigenado.' : 'No anfíbio o sangue venoso e o arterial misturam-se um pouco no ventrículo: o sangue que vai para o corpo não é só arterial.')
      : (s.certo === 'mantem' ? 'Com o sangue em sentido oposto ao da água, o sangue encontra sempre água com mais O₂ do que ele, ao longo de toda a lamela: o gradiente mantém-se e o peixe retira muito O₂ da água.' : 'Se o sangue e a água fossem no mesmo sentido, o sangue ganharia O₂ e a água perderia, e os dois ficariam com o mesmo O₂ a certa altura da lamela: o gradiente iria diminuindo e a troca pararia (é por isso que os peixes têm contracorrente).')),
    enunciado2: () => '',
    enunciado1: (ctx, s) => 'Considera ' + s.texto + '. ',
    clausula: (ctx, v) => (ctx === 'circulacao'
      ? (v === 'bem' ? 'o sangue que o coração do animal descrito envia ao corpo é só sangue arterial, bem oxigenado' : 'no coração do animal descrito, o sangue venoso e o arterial misturam-se um pouco antes de seguirem para o corpo')
      : (v === 'mantem' ? 'o gradiente de O₂ entre a água e o sangue mantém-se ao longo de toda a lamela do caso descrito' : 'o gradiente de O₂ entre a água e o sangue vai diminuindo ao longo da lamela do caso descrito, até o O₂ do sangue e o da água ficarem iguais')),
    codigos: Object.assign({}, CODIGO_CIRC, CODIGO_CONTRA),
    verificar: (ctx, s) => (ctx === 'circulacao' ? (s.animal === 'anfibio' ? 'mistura' : 'bem') : (s.sentido === 'oposto' ? 'mantem' : 'cai')),
    passoVer: (ctx) => (ctx === 'circulacao' ? 'Ver se o sangue se mistura no coração do animal' : 'Ver o sentido do sangue e da água'),
    calc: (ctx, s) => txt(ctx === 'circulacao' ? rot(s.animal) : rot(s.sentido)) + ' \\Rightarrow ' + txt(ctx === 'circulacao' ? (s.animal === 'anfibio' ? 'mistura' : 'sem mistura') : (s.sentido === 'oposto' ? 'gradiente mantido' : 'gradiente a cair')),
  });

  // Códigos de erro emitidos a partir de tabelas e de argumentos (que o painel.test.js não apanha escritos como «codigo: '…'»), escritos
  // por extenso, um por linha, para o painel e os testes os verem de forma estática: ver o texto de cada um em EXCECOES (js/painel.js).
  // Os códigos já escritos noutros ficheiros (a página do tema e os geradores anteriores) não se repetem aqui.
  const CODIGOS_ESCRITOS = [
    { codigo: 'acetil_coa_com_atp' },
    { codigo: 'acetil_coa_com_o_atp_da_cadeia' },
    { codigo: 'alcoolica_como_latica' },
    { codigo: 'balanco_de_uma_so_glicose' },
    { codigo: 'cadeia_com_o_atp_da_glicolise' },
    { codigo: 'cadeia_sem_atp' },
    { codigo: 'celulas_guarda_flacidas_com_o_estoma_aberto' },
    { codigo: 'celulas_guarda_turgidas_com_o_estoma_fechado' },
    { codigo: 'ciclo_de_krebs_com_o_atp_da_cadeia' },
    { codigo: 'co2_da_respiracao_na_fermentacao' },
    { codigo: 'contracorrente_sem_gradiente_mantido' },
    { codigo: 'diferenca_com_o_atp_so_da_fermentacao' },
    { codigo: 'diferenca_com_o_atp_so_da_respiracao' },
    { codigo: 'diferenca_somando_o_atp_dos_dois_processos' },
    { codigo: 'errou_a_caracteristica_nas_duas_superficies' },
    { codigo: 'errou_a_estrutura_respiratoria_dos_dois_animais' },
    { codigo: 'errou_a_funcao_das_duas_estruturas' },
    { codigo: 'errou_a_libertacao_de_co2_nas_duas_etapas' },
    { codigo: 'errou_a_turgescencia_nas_duas_folhas' },
    { codigo: 'errou_a_ventilacao_dos_dois_animais' },
    { codigo: 'errou_o_atp_das_duas_etapas' },
    { codigo: 'errou_o_consumo_de_o2_nas_duas_etapas' },
    { codigo: 'errou_o_estado_do_estoma_nas_duas_folhas' },
    { codigo: 'errou_o_local_das_duas_etapas' },
    { codigo: 'errou_o_passo_seguinte_nos_dois_estomas' },
    { codigo: 'errou_o_processo_das_duas_celulas' },
    { codigo: 'errou_o_que_acontece_a_cada_etapa_sem_o2' },
    { codigo: 'errou_o_tipo_de_fermentacao_dos_dois_casos' },
    { codigo: 'estoma_fechado_com_luz_e_agua' },
    { codigo: 'fermentacao_com_o_atp_da_respiracao' },
    { codigo: 'fermentacao_com_o_atp_do_ciclo_de_krebs' },
    { codigo: 'fermentacao_como_respiracao_aerobia' },
    { codigo: 'fermentacao_mais_ativa_a_temperatura_mais_alta' },
    { codigo: 'fermentacao_mais_ativa_a_temperatura_mais_baixa' },
    { codigo: 'fermentacao_nula_a_temperatura_alta' },
    { codigo: 'fermentacao_nula_a_temperatura_baixa' },
    { codigo: 'fermentacao_sem_glicose' },
    { codigo: 'fluxo_paralelo_com_gradiente_mantido' },
    { codigo: 'glicolise_com_o_atp_da_cadeia' },
    { codigo: 'glicolise_sem_atp' },
    { codigo: 'respiracao_aerobia_como_fermentacao' },
    { codigo: 'respiracao_com_o_atp_da_fermentacao' },
    { codigo: 'respiracao_sem_o_atp_da_cadeia' },
    { codigo: 'respiracao_so_com_o_atp_da_cadeia' },
    { codigo: 'uma_molecula_de_acido_latico_por_glicose' },
    { codigo: 'uma_molecula_de_co2_por_glicose' },
  ];
})();
