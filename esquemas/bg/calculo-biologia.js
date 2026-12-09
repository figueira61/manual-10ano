globalThis.Manual = globalThis.Manual || {};

// Cálculos de Biologia do 10.º ano (funções puras, sem DOM). Valores de referência só de Manual.dadosBiologia.
// O estado da célula nos meios (hipotónico, isotónico, hipertónico) vem só de estadoCelula: o meio é sempre o exterior
// em relação ao interior da célula.
Manual.biologia = (function () {
  const D = () => {
    if (!Manual.dadosBiologia) throw new Error('biologia: Manual.dadosBiologia não carregado');
    return Manual.dadosBiologia;
  };
  const numero = (v, nome) => {
    if (!Number.isFinite(v)) throw new Error(`biologia: ${nome} tem de ser um número`);
    return v;
  };
  const positivo = (v, nome) => {
    if (!Number.isFinite(v) || v <= 0) throw new Error(`biologia: ${nome} tem de ser positivo`);
    return v;
  };
  // Remove ruído de vírgula flutuante (p. ex. 10000 × 0,1² = 100,00000000000001).
  const limpa = (x) => Number(x.toPrecision(12));

  // ---------- microscópio (imagem em mm, dimensão real em µm) ----------

  const ampliacaoTotal = (ocular, objetiva) => positivo(ocular, 'a ocular') * positivo(objetiva, 'a objetiva');
  const dimensaoRealUm = (imagemMm, ampliacao) => limpa((positivo(imagemMm, 'a imagem') * 1000) / positivo(ampliacao, 'a ampliação'));

  // ---------- enzimas (modelo) ----------

  const enzima = (chave) => {
    const e = D().enzimas[chave];
    if (!e) throw new Error(`biologia: enzima desconhecida: ${chave}`);
    return e;
  };
  // Inativa até 10 °C (reversível); desnaturada a partir de 50 °C ou a 3 ou mais unidades de pH do ótimo.
  // Só é «ativa» (e só então a atividade é > 0) entre 10 °C e 50 °C, exclusive, e a menos de 3 unidades de pH.
  const LIMITES_ENZIMA = Object.freeze({ tInativa: 10, tDesnatura: 50, dpHDesnatura: 3 });
  function estadoEnzima(chave, { t, pH }) {
    const e = enzima(chave);
    numero(t, 't');
    numero(pH, 'pH');
    if (t >= LIMITES_ENZIMA.tDesnatura || Math.abs(pH - e.pHOtimo) >= LIMITES_ENZIMA.dpHDesnatura) return 'desnaturada';
    if (t <= LIMITES_ENZIMA.tInativa) return 'inativa';
    return 'ativa';
  }
  // Atividade relativa (0 a 1): o produto de um fator de temperatura (sobe linearmente de 10 °C ao ótimo e desce até 50 °C)
  // por um fator de pH (parábola, nula a 3 unidades do ótimo).
  function atividadeEnzima(chave, { t, pH }) {
    const e = enzima(chave);
    if (estadoEnzima(chave, { t, pH }) !== 'ativa') return 0;
    const { tInativa, tDesnatura, dpHDesnatura } = LIMITES_ENZIMA;
    const ft = t <= e.tOtima ? (t - tInativa) / (e.tOtima - tInativa) : (tDesnatura - t) / (tDesnatura - e.tOtima);
    const fp = 1 - ((pH - e.pHOtimo) / dpHDesnatura) ** 2;
    return limpa(Math.max(0, ft) * Math.max(0, fp));
  }

  // ---------- osmose ----------

  function meioRelativo(cInterior, cExterior) {
    numero(cInterior, 'a concentração interior');
    numero(cExterior, 'a concentração exterior');
    if (Math.abs(cExterior - cInterior) < 1e-9) return 'isotonico';
    return cExterior > cInterior ? 'hipertonico' : 'hipotonico';
  }
  const ESTADOS = {
    animal: { hipotonico: 'lise', isotonico: 'normal', hipertonico: 'enrugada (crenada)' },
    vegetal: { hipotonico: 'túrgida', isotonico: 'flácida', hipertonico: 'plasmolisada' },
  };
  function estadoCelula(tipo, meio) {
    const e = ESTADOS[tipo] && ESTADOS[tipo][meio];
    if (!e) throw new Error(`biologia: tipo de célula ou meio desconhecido: ${tipo}, ${meio}`);
    return e;
  }
  function sentidoAgua(meio) {
    if (meio === 'hipotonico') return 'entra';
    if (meio === 'hipertonico') return 'sai';
    if (meio === 'isotonico') return 'equilibrio';
    throw new Error(`biologia: meio desconhecido: ${meio}`);
  }
  // Modelo linear: variação percentual de massa = k × (cIso − c).
  const variacaoMassa = (c, cIso, k) => limpa(numero(k, 'k') * (numero(cIso, 'cIso') - numero(c, 'c')));
  // Interpolação linear onde dm passa por 0; null se os dados não mudam de sinal.
  function pontoIsotonico(pares) {
    if (!Array.isArray(pares) || pares.length < 2 || pares.some((q) => !q || !Number.isFinite(q.c) || !Number.isFinite(q.dm))) {
      throw new Error('biologia: pontoIsotonico precisa de uma lista de pelo menos dois pares { c, dm } numéricos');
    }
    const p = pares.slice().sort((a, b) => a.c - b.c);
    for (let i = 0; i < p.length; i++) if (p[i].dm === 0) return p[i].c;
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      if ((a.dm < 0) !== (b.dm < 0)) return a.c + ((b.c - a.c) * (0 - a.dm)) / (b.dm - a.dm);
    }
    return null;
  }

  // Modelo do esquema bg-osmose: concentração interior = ponto médio do intervalo isotónico de dadosBiologia.
  function modeloOsmose() {
    const o = D().osmose;
    return { cIso: limpa((o.isotonica[0] + o.isotonica[1]) / 2), k: o.k, cMax: o.cMax, exemplos: o.exemplos };
  }

  // ---------- fotossíntese ----------

  // Modelo de Blackman (qualitativo): taxa = mínimo dos limites de luz, CO₂ e temperatura (ver dadosBiologia.fatoresFotossintese).
  function limitesFotossintese({ luz, co2, temperatura }) {
    const f = D().fatoresFotossintese;
    numero(luz, 'a luz'); numero(co2, 'o CO₂'); numero(temperatura, 'a temperatura');
    return {
      luz: f.alfa * Math.max(0, luz),
      co2: f.kCo2 * Math.max(0, co2),
      temperatura: f.kTemp * Math.max(0, 1 - ((temperatura - f.tOtima) / f.larguraT) ** 2),
    };
  }
  function taxaFotossintese(c) {
    const l = limitesFotossintese(c);
    return limpa(Math.min(l.luz, l.co2, l.temperatura));
  }
  // Fator que fixa a taxa (o de menor limite; em empate, a luz, depois o CO₂).
  function fatorLimitante(c) {
    const l = limitesFotossintese(c);
    const m = Math.min(l.luz, l.co2, l.temperatura);
    return ['luz', 'co2', 'temperatura'].find((k) => Math.abs(l[k] - m) < 1e-9);
  }

  function balancoFotossintese(nGlicose) {
    if (!Number.isInteger(nGlicose) || nGlicose < 1) throw new Error('biologia: nGlicose tem de ser um inteiro positivo');
    const p = D().fotossintese.porGlicose;
    return { co2: p.co2 * nGlicose, h2o: p.h2o * nGlicose, o2: p.o2 * nGlicose, atp: p.atp * nGlicose, nadph: p.nadph * nGlicose };
  }
  // Interpolação linear no espetro tabelado; null fora de 400–700 nm.
  function absorcao(pigmento, nm) {
    const e = D().espetros;
    if (!Array.isArray(e[pigmento]) || pigmento === 'nm') throw new Error(`biologia: pigmento desconhecido: ${pigmento}`);
    if (!Number.isFinite(nm) || nm < e.nm[0] || nm > e.nm[e.nm.length - 1]) return null;
    const ys = e[pigmento];
    for (let i = 1; i < e.nm.length; i++) {
      if (nm <= e.nm[i]) return ys[i - 1] + ((ys[i] - ys[i - 1]) * (nm - e.nm[i - 1])) / (e.nm[i] - e.nm[i - 1]);
    }
    return null;
  }

  // Absorção média de um pigmento em cada banda de cor, da mais para a menos absorvida (amostras de 5 em 5 nm).
  // O «pigmento» 'pigmentos' é a média da clorofila a, da clorofila b e dos carotenoides. (O espetro de ação mede a eficácia
  // da luz na fotossíntese, não a absorção: não serve para dizer que cores são absorvidas.)
  function absorcaoPorBanda(pigmento) {
    const valor = (nm) => (pigmento === 'pigmentos' ? (absorcao('clorofilaA', nm) + absorcao('clorofilaB', nm) + absorcao('carotenoides', nm)) / 3 : absorcao(pigmento, nm));
    const r = D().bandasCor.map((b) => {
      let soma = 0, n = 0;
      for (let nm = b.de; nm <= b.ate; nm += 5) { soma += valor(nm); n++; }
      return { nome: b.nome, de: b.de, ate: b.ate, media: limpa(soma / n) };
    });
    return r.sort((a, b) => b.media - a.media);
  }

  // ---------- cadeias e teias alimentares ----------

  // Os produtores estão no nível 1.
  const energiaNivel = (energiaProdutores, nivel) => {
    if (!Number.isInteger(nivel) || nivel < 1) throw new Error('biologia: o nível tem de ser um inteiro ≥ 1');
    return limpa(numero(energiaProdutores, 'a energia') * D().eficienciaTrofica ** (nivel - 1));
  };

  // Teia: seres [{ id, nome, tipo }], ligacoes [[presaId, predadorId]].
  function gerarTeia(rng) {
    if (typeof rng !== 'function') throw new Error('biologia: gerarTeia precisa de um gerador rng()');
    const int = (a, b) => a + Math.floor(rng() * (b - a + 1));
    const baralhar = (l) => {
      const r = l.slice();
      for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
      return r;
    };
    const cat = D().teia;
    const meios = Object.keys(cat);
    for (let tentativa = 0; tentativa < 500; tentativa++) {
      const catalogo = cat[meios[int(0, meios.length - 1)]];
      const n = int(6, 9);
      const escolha = baralhar(catalogo).slice(0, n);
      const ids = new Set(escolha.map((s) => s.id));
      if (!escolha.some((s) => s.tipo === 'produtor')) continue;
      if (escolha.some((s) => s.tipo === 'consumidor' && !s.come.some((p) => ids.has(p)))) continue;
      const seres = escolha.map((s) => ({ id: s.id, nome: s.nome, tipo: s.tipo }));
      const ligacoes = [];
      for (const s of escolha) for (const p of s.come) if (ids.has(p)) ligacoes.push([p, s.id]);
      const teia = { seres, ligacoes };
      if (!seres.some((s) => s.tipo === 'consumidor' && Math.max(...papelNaTeia(teia, s.id).ordens) >= 2)) continue;
      return teia;
    }
    throw new Error('biologia: não foi possível gerar uma teia');
  }

  function ser(teia, id) {
    const s = teia.seres.find((x) => x.id === id);
    if (!s) throw new Error(`biologia: ser desconhecido na teia: ${id}`);
    return s;
  }
  const presasDe = (teia, id) => teia.ligacoes.filter((l) => l[1] === id).map((l) => l[0]);
  const predadoresDe = (teia, id) => teia.ligacoes.filter((l) => l[0] === id).map((l) => l[1]);

  // Ordem de consumo = número de ligações desde um produtor (consumidor de 1.ª ordem = 1); um ser pode ter várias.
  function papelNaTeia(teia, id) {
    const s = ser(teia, id);
    if (s.tipo !== 'consumidor') return { papel: s.tipo, ordens: [] };
    const memo = new Map();
    const ordens = (x) => {
      if (memo.has(x)) return memo.get(x);
      const r = new Set();
      for (const p of presasDe(teia, x)) {
        if (ser(teia, p).tipo === 'produtor') r.add(1);
        else if (ser(teia, p).tipo === 'consumidor') for (const o of ordens(p)) r.add(o + 1);
      }
      memo.set(x, r);
      return r;
    };
    return { papel: 'consumidor', ordens: [...ordens(id)].sort((a, b) => a - b) };
  }

  // Retirar um ser: as presas diretas aumentam; os predadores diretos diminuem; as presas das presas diretas diminuem
  // (passo indireto); efeitos opostos dão «incerto». «Igual» só para os seres sem nenhuma ligação alimentar ao retirado
  // (em qualquer sentido, por cadeias de setas, sem contar decompositores); os outros seres ligados, mas só indiretamente
  // (por exemplo, concorrentes), e os decompositores ficam «incerto» (difícil de prever neste modelo).
  function efeitoRemocao(teia, id) {
    ser(teia, id);
    const efeitos = new Map();
    const marca = (x, e) => { if (x !== id) { if (!efeitos.has(x)) efeitos.set(x, new Set()); efeitos.get(x).add(e); } };
    const presas = presasDe(teia, id);
    for (const p of presas) {
      marca(p, 'aumenta');
      for (const pp of presasDe(teia, p)) marca(pp, 'diminui');
    }
    for (const q of predadoresDe(teia, id)) marca(q, 'diminui');
    // seres ligados ao retirado por uma cadeia alimentar (em qualquer sentido das setas)
    const ligados = new Set([id]);
    const fila = [id];
    while (fila.length) {
      const x = fila.pop();
      for (const l of teia.ligacoes) {
        const y = l[0] === x ? l[1] : l[1] === x ? l[0] : null;
        if (y !== null && !ligados.has(y) && ser(teia, y).tipo !== 'decompositor') { ligados.add(y); fila.push(y); }
      }
    }
    const r = {};
    const retiradoDecompositor = ser(teia, id).tipo === 'decompositor'; // recicla a matéria dos produtores: efeito difícil de prever
    for (const s of teia.seres) {
      if (s.id === id) continue;
      const e = efeitos.get(s.id);
      if (retiradoDecompositor || s.tipo === 'decompositor') r[s.id] = 'incerto';
      else if (!ligados.has(s.id)) r[s.id] = 'igual';
      else if (!e || e.size > 1) r[s.id] = 'incerto';
      else r[s.id] = [...e][0];
    }
    return r;
  }

  // ---------- respiração e fermentação (Domínio 5) ----------

  // Por glicose (dados em D().respiracao.processos). As chaves que não se aplicam valem 0.
  function processo(p) {
    const t = D().respiracao.processos;
    if (!Object.hasOwn(t, p)) throw new Error(`biologia: processo desconhecido: ${p}`);
    return t[p];
  }
  function balancoRespiracao(p, n) {
    const t = processo(p);
    positivo(n, 'o número de glicoses');
    const r = {};
    for (const [k, v] of Object.entries(t)) r[k] = v * n;
    return r;
  }

  // Etapas por glicose. `etapa` é o identificador (usado por semO2); o O₂ só entra na cadeia transportadora.
  function etapasRespiracao(p, { procariotica = false } = {}) {
    processo(p);
    const g = D().respiracao.porGlicose;
    const L = D().respiracao.locais;
    const cito = procariotica ? 'citoplasma' : null;
    const gli = { etapa: 'glicolise', nome: 'glicólise', local: cito || L.glicolise, entradas: ['glicose', 'NAD⁺', 'ADP + Pi'], saidas: ['ácido pirúvico', 'NADH', 'ATP'], atp: g.glicolise.atp };
    if (p === 'aerobia') {
      return [
        gli,
        { etapa: 'acetilCoA', nome: 'formação de acetil-CoA', local: cito || L.acetilCoA, entradas: ['ácido pirúvico', 'NAD⁺'], saidas: ['acetil-CoA', 'CO₂', 'NADH'], atp: 0 },
        { etapa: 'krebs', nome: 'ciclo de Krebs', local: cito || L.krebs, entradas: ['acetil-CoA', 'NAD⁺', 'FAD', 'ADP + Pi'], saidas: ['CO₂', 'NADH', 'FADH₂', 'ATP'], atp: g.krebs.atp },
        { etapa: 'cadeia', nome: 'cadeia transportadora de eletrões', local: procariotica ? 'membrana' : L.cadeia, entradas: ['NADH', 'FADH₂', 'O₂', 'ADP + Pi'], saidas: ['H₂O', 'NAD⁺', 'FAD', 'ATP'], atp: g.cadeia.atp },
      ];
    }
    const produto = p === 'alcoolica' ? ['etanol', 'CO₂'] : ['ácido lático'];
    return [gli, { etapa: 'reducaoPiruvato', nome: 'redução do ácido pirúvico', local: cito || L.glicolise, entradas: ['ácido pirúvico', 'NADH'], saidas: [...produto, 'NAD⁺'], atp: 0 }];
  }

  // Sem O₂ a cadeia para; o NAD⁺ e o FAD não se regeneram, por isso formação de acetil-CoA e ciclo de Krebs também param.
  const SEM_O2 = { glicolise: 'continua', reducaoPiruvato: 'continua', acetilCoA: 'para', krebs: 'para', cadeia: 'para' };
  function semO2(etapa) {
    if (!Object.hasOwn(SEM_O2, etapa)) throw new Error(`biologia: etapa desconhecida: ${etapa}`);
    return SEM_O2[etapa];
  }

  // ---------- circulação e sangue (Domínio 6) ----------

  function animal(a) {
    const c = Object.hasOwn(D().circulacao, a) ? D().circulacao[a] : null;
    if (!c) throw new Error(`biologia: animal desconhecido: ${a}`);
    return c;
  }
  // inseto e minhoca: sem circulação simples/dupla nem aurículas e ventrículos (circulacao: null); só o anfíbio mistura sangue.
  function tipoCirculacao(a) {
    const c = animal(a);
    return { sistema: c.sistema, circulacao: c.circulacao ?? null, auriculas: c.auriculas ?? null, ventriculos: c.ventriculos ?? null, mistura: a === 'anfibio' };
  }
  // No anfíbio a artéria pulmocutânea leva o sangue do ventrículo aos pulmões e à pele; só o dos pulmões volta à aurícula esquerda
  // (o da pele regressa à aurícula direita, com o dos outros órgãos: «órgãos e pele»).
  const PERCURSOS = {
    peixe: ['ventrículo', 'brânquias', 'órgãos', 'aurícula'],
    anfibio: ['ventrículo', 'pulmões', 'aurícula esquerda', 'ventrículo', 'órgãos e pele', 'aurícula direita'],
    dupla: ['ventrículo direito', 'artéria pulmonar', 'pulmões', 'veias pulmonares', 'aurícula esquerda', 'ventrículo esquerdo', 'artéria aorta', 'órgãos', 'veias cavas', 'aurícula direita'],
  };
  function percursoSangue(a) {
    animal(a);
    const p = a === 'ave' || a === 'mamifero' ? PERCURSOS.dupla : PERCURSOS[a]; // `a` já validado por animal()
    if (!p) throw new Error(`biologia: sem percurso em vasos para: ${a}`);
    return [...p];
  }
  function passagensCoracao(a) {
    const c = animal(a);
    if (!c.circulacao) throw new Error(`biologia: sem passagens pelo coração para: ${a}`);
    return c.circulacao === 'simples' ? 1 : 2;
  }
  const SANGUE_VASO = { 'arteria-pulmonar': 'venoso', 'veias-pulmonares': 'arterial', aorta: 'arterial', 'veias-cavas': 'venoso' };
  function tipoSangueVaso(v) {
    if (!Object.hasOwn(SANGUE_VASO, v)) throw new Error(`biologia: vaso desconhecido: ${v}`);
    return SANGUE_VASO[v];
  }
  function foraDoNormal(grandeza, valor, sexo) {
    numero(valor, 'o valor');
    const S = D().sangue;
    let faixa = Object.hasOwn(S, grandeza) ? S[grandeza] : null;
    if (!Array.isArray(faixa) && grandeza !== 'eritrocitos') throw new Error(`biologia: grandeza desconhecida: ${grandeza}`);
    if (grandeza === 'eritrocitos') {
      faixa = Object.hasOwn(S.eritrocitos, sexo) ? S.eritrocitos[sexo] : null;
      if (!faixa) throw new Error('biologia: o sexo («mulher» ou «homem») é obrigatório para os eritrócitos');
    }
    return valor < faixa[0] ? 'baixo' : valor > faixa[1] ? 'alto' : 'normal';
  }

  // ---------- leveduras, estomas e seiva (Domínios 5–6, modelo) ----------

  // Taxa (mL/min) = taxaMax × fator: sobe linearmente de 0 (a 0 °C) até 1 no início do ótimo, fica em 1 no ótimo e desce
  // linearmente até 0 à temperatura de desnaturação. Sem glicose não há fermentação.
  function co2Leveduras({ t, glicose, minutos }) {
    numero(t, 't');
    numero(minutos, 'os minutos');
    if (minutos < 0) throw new Error('biologia: os minutos não podem ser negativos');
    const { tOtima, tDesnatura, taxaMax } = D().leveduras;
    if (!glicose || t >= tDesnatura || t <= 0) return 0;
    const f = t < tOtima[0] ? t / tOtima[0] : t <= tOtima[1] ? 1 : (tDesnatura - t) / (tDesnatura - tOtima[1]);
    return limpa(taxaMax * f * minutos);
  }
  function estadoEstoma({ luz, aguaSolo, co2Alto }) {
    for (const [v, nome] of [[luz, 'luz'], [aguaSolo, 'aguaSolo'], [co2Alto, 'co2Alto']]) if (typeof v !== 'boolean') throw new Error(`biologia: ${nome} tem de ser verdadeiro ou falso`);
    const aberto = aguaSolo && luz && !co2Alto;
    return aberto
      ? { k: 'entra', agua: 'entra', turgidas: true, ostiolo: 'aberto' }
      : { k: 'sai', agua: 'sai', turgidas: false, ostiolo: 'fechado' };
  }
  const NIVEL_TRANSPIRACAO = { baixa: 1, media: 2, alta: 3 };
  function subidaSeiva({ transpiracao, aguaSolo }) {
    const n = Object.hasOwn(NIVEL_TRANSPIRACAO, transpiracao) ? NIVEL_TRANSPIRACAO[transpiracao] : 0;
    if (!n) throw new Error(`biologia: transpiração desconhecida: ${transpiracao}`);
    // Sem água no solo o fluxo para (velocidade 0), mas a tensão no xilema é máxima (3): o potencial hídrico fica mais negativo.
    return { tensao: aguaSolo ? n : 3, velocidade: aguaSolo ? n : 0, pressaoRadicularRelevante: !!aguaSolo && transpiracao === 'baixa' };
  }
  // O fluxo de massa vai da fonte para o dreno, em qualquer sentido. Cada argumento é o nome de um caso do catálogo
  // D().floema.casos (só pares inequívocos) ou `{ orgao, altura }` (metros, cenário explícito): então compara-se a altura.
  // Qualquer outro par do catálogo, alturas iguais ou argumentos de tipos diferentes lançam erro.
  function sentidoFloema(fonte, dreno) {
    const casos = D().floema.casos;
    if (typeof fonte === 'string' && typeof dreno === 'string') {
      if (!Object.hasOwn(casos, fonte) || !Object.hasOwn(casos[fonte], dreno)) throw new Error(`biologia: par sem sentido fixo no catálogo: ${fonte} → ${dreno}`);
      return casos[fonte][dreno];
    }
    const cenario = (o) => o !== null && typeof o === 'object' && typeof o.orgao === 'string' && Number.isFinite(o.altura);
    if (!cenario(fonte) || !cenario(dreno)) throw new Error('biologia: fonte e dreno são ambos nomes do catálogo ou ambos { orgao, altura }');
    if (fonte.altura === dreno.altura) throw new Error('biologia: alturas iguais: o sentido não se define');
    return dreno.altura > fonte.altura ? 'sobe' : 'desce';
  }

  return {
    ampliacaoTotal, dimensaoRealUm,
    LIMITES_ENZIMA, estadoEnzima, atividadeEnzima,
    meioRelativo, estadoCelula, sentidoAgua, variacaoMassa, pontoIsotonico, modeloOsmose,
    balancoFotossintese, taxaFotossintese, fatorLimitante, absorcao, absorcaoPorBanda,
    energiaNivel, gerarTeia, papelNaTeia, efeitoRemocao,
    balancoRespiracao, etapasRespiracao, semO2, tipoCirculacao, percursoSangue, passagensCoracao, tipoSangueVaso, foraDoNormal,
    co2Leveduras, estadoEstoma, subidaSeiva, sentidoFloema,
  };
})();
