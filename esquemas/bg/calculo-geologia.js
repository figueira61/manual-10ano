globalThis.Manual = globalThis.Manual || {};

// Cálculos de Geologia do 10.º ano (funções puras, sem DOM). Valores de referência só de Manual.dadosGeologia.
// A aluna não usa logaritmos (spec §9.2): a datação usa números inteiros de meias-vidas e a magnitude lê-se no nomograma;
// magnitudeNomograma só serve para verificar as leituras.
Manual.geologia = (function () {
  const D = () => {
    if (!Manual.dadosGeologia) throw new Error('geologia: Manual.dadosGeologia não carregado');
    return Manual.dadosGeologia;
  };
  const numero = (v, nome) => {
    if (!Number.isFinite(v)) throw new Error(`geologia: ${nome} tem de ser um número`);
    return v;
  };
  const positivo = (v, nome) => {
    if (!Number.isFinite(v) || v <= 0) throw new Error(`geologia: ${nome} tem de ser positivo`);
    return v;
  };
  const naoNegativo = (v, nome) => {
    if (!Number.isFinite(v) || v < 0) throw new Error(`geologia: ${nome} tem de ser um número não negativo`);
    return v;
  };

  // ---------- datação radiométrica (n = número de meias-vidas decorridas) ----------

  const fracaoPai = (n) => 2 ** -naoNegativo(n, 'n');
  // Só vale com um único isótopo-filho. Não usar com pares ramificados (campo outroFilho, p. ex. K-40: ⁴⁰K → ⁴⁰Ca ≈ 89 %
  // e ⁴⁰Ar ≈ 11 %): aí ⁴⁰Ar/⁴⁰K ≠ 2ⁿ − 1. Task 7: os geradores da razão filho/pai excluem o K-40 (só fração de pai e idade).
  const razaoFilhoPai = (n) => 2 ** naoNegativo(n, 'n') - 1;
  function idadeRadiometrica(chave, n) {
    const par = D().meiasVidas[chave];
    if (!par) throw new Error(`geologia: par isotópico desconhecido: ${chave}`);
    return naoNegativo(n, 'n') * par.anos;
  }

  // ---------- sismos: dromocrónica global (S–P em minutos, distância em km) ----------

  // Interpolação linear numa tabela crescente xs → ys; null fora da gama.
  function interpolar(xs, ys, x) {
    if (!Number.isFinite(x) || x < xs[0] || x > xs[xs.length - 1]) return null;
    for (let i = 1; i < xs.length; i++) {
      if (x <= xs[i]) return ys[i - 1] + ((ys[i] - ys[i - 1]) * (x - xs[i - 1])) / (xs[i] - xs[i - 1]);
    }
    return null;
  }
  const colunas = () => {
    const t = D().dromocronica;
    return { d: t.map((p) => p.distanciaKm), sp: t.map((p) => p.tS_min - p.tP_min) };
  };
  const spDeDistancia = (dKm) => { const c = colunas(); return interpolar(c.d, c.sp, dKm); };
  const distanciaDeSP = (spMin) => { const c = colunas(); return interpolar(c.sp, c.d, spMin); };

  // ---------- magnitude (nomograma local: A em mm, Δt = S–P em s) ----------

  function magnitudeNomograma(A_mm, dt_s) {
    positivo(A_mm, 'A');
    positivo(dt_s, 'Δt');
    if (dt_s > D().nomograma.dtMax_s) throw new Error(`geologia: Δt acima de ${D().nomograma.dtMax_s} s está fora do nomograma local`);
    return Math.log10(A_mm) + 3 * Math.log10(8 * dt_s) - 2.92;
  }
  const razaoAmplitude = (dM) => 10 ** numero(dM, 'ΔM');
  const razaoEnergia = (dM) => 10 ** (1.5 * numero(dM, 'ΔM'));

  // ---------- tectónica: taxa de expansão em cm/ano (1 km = 10⁵ cm; 1 Ma = 10⁶ anos) ----------

  const taxaExpansao = (distKm, idadeMa) => (naoNegativo(distKm, 'a distância') * 1e5) / (positivo(idadeMa, 'a idade') * 1e6);

  // ---------- estrutura interna ----------

  // anguloGraus: distância angular ao epicentro (0° a 180°).
  function recebeOndas(anguloGraus) {
    const a = numero(anguloGraus, 'o ângulo');
    if (a < 0 || a > 180) throw new Error('geologia: o ângulo tem de estar entre 0° e 180°');
    const s = D().sombra;
    return { P: a < s.P[0] || a > s.P[1], S: a < s.S };
  }

  // Tolerância (km) à volta de Gutenberg e de Lehmann; a Moho é qualquer profundidade na gama oceano–continente (5–70 km,
  // incluindo 10–30 km: há crosta continental fina). Profundidades sem descontinuidade, mesmo > 6371 km, dão null (sem erro);
  // os distratores devem usar profundidades longe destas gamas.
  const TOLERANCIA_KM = 100;
  function descontinuidadeDe(profKm) {
    const p = naoNegativo(profKm, 'a profundidade');
    const d = D().descontinuidades;
    if (p >= d.moho.oceano[0] && p <= d.moho.continente[1]) return 'moho';
    if (Math.abs(p - d.gutenberg) <= TOLERANCIA_KM) return 'gutenberg';
    if (Math.abs(p - d.lehmann) <= TOLERANCIA_KM) return 'lehmann';
    return null;
  }

  // ---------- cortes geológicos e datação relativa ----------
  //
  // Elementos de um corte (ids estáveis; `rotulo` é a letra mostrada à aluna, sorteada):
  //   camada:       { id: 'c1'…, tipo, nivel (1 = base), rocha, rotulo, inclusoes?: [id] }  (inclusoes: fragmentos de outro elemento)
  //   discordancia: { id: 'discordancia', tipo, rotulo, entre: [idAbaixo, idAcima] }      (superfície de erosão entre duas camadas)
  //   falha:        { id: 'falha', tipo, rotulo, corta: [id], coberta: id|null }
  //   intrusao:     { id: 'intrusao', tipo, rocha, rotulo, atravessa: [id], coberta: id|null }
  // `coberta` é o elemento logo acima que a falha ou a intrusão não afeta (null se chega à superfície).

  // Relações de idade [mais antigo, mais recente, princípio], lidas só dos campos do corte.
  function relacoes(corte) {
    const r = [];
    const els = corte.elementos;
    const camadas = els.filter((e) => e.tipo === 'camada').sort((a, b) => a.nivel - b.nivel);
    const disc = els.find((e) => e.tipo === 'discordancia');
    for (let i = 1; i < camadas.length; i++) {
      const a = camadas[i - 1].id, b = camadas[i].id;
      if (!(disc && disc.entre[0] === a && disc.entre[1] === b)) r.push([a, b, 'sobreposicao']);
    }
    if (disc) { r.push([disc.entre[0], disc.id, 'sobreposicao']); r.push([disc.id, disc.entre[1], 'sobreposicao']); }
    for (const e of els) {
      for (const c of e.corta || []) r.push([c, e.id, 'intersecao']);
      for (const c of e.atravessa || []) r.push([c, e.id, 'intersecao']);
    }
    for (const e of els) {
      if (!e.coberta) continue;
      const cob = els.find((x) => x.id === e.coberta);
      const inclui = cob && (cob.inclusoes || []).includes(e.id);
      // camada por cima: sobreposição (deposita-se sobre a falha ou a intrusão, já truncadas pela erosão);
      // discordância por cima: interseção (a superfície de erosão corta a falha ou a intrusão)
      if (!inclui) r.push([e.id, e.coberta, cob && cob.tipo === 'discordancia' ? 'intersecao' : 'sobreposicao']);
    }
    for (const e of els) for (const c of e.inclusoes || []) r.push([c, e.id, 'inclusao']);
    return r;
  }

  // Ordem do mais antigo para o mais recente (ordenação topológica); erro se não for única.
  // O princípio de cada elemento é o da relação com o elemento imediatamente anterior (a ordem é única, por isso essa relação existe).
  const PRIORIDADE = { inclusao: 3, intersecao: 2, sobreposicao: 1 };
  function ordemCorte(corte) {
    const ids = corte.elementos.map((e) => e.id);
    const rel = relacoes(corte);
    const antes = new Map(ids.map((id) => [id, new Set()]));
    for (const [a, b] of rel) {
      if (!antes.has(a) || !antes.has(b)) throw new Error(`geologia: relação com elemento desconhecido (${a}, ${b})`);
      antes.get(b).add(a);
    }
    const ordem = [];
    const feito = new Set();
    while (ordem.length < ids.length) {
      const livres = ids.filter((id) => !feito.has(id) && [...antes.get(id)].every((a) => feito.has(a)));
      if (livres.length !== 1) throw new Error(livres.length ? 'geologia: a ordem do corte não é única' : 'geologia: relações em ciclo');
      ordem.push(livres[0]);
      feito.add(livres[0]);
    }
    const principios = ordem.map((id, i) => {
      if (i === 0) return { id, principio: 'sobreposicao' };
      const ps = rel.filter((x) => x[0] === ordem[i - 1] && x[1] === id).map((x) => x[2]);
      ps.sort((p, q) => PRIORIDADE[q] - PRIORIDADE[p]);
      return { id, principio: ps[0] };
    });
    return { ordem, principios };
  }

  const ROCHAS_CAMADA = ['arenito', 'calcário', 'argilito', 'conglomerado', 'siltito'];
  const ROCHAS_INTRUSAO = ['granito', 'dolerito'];
  const LETRAS = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];

  // Corte pequeno (≤ 7 elementos): 3 a 5 camadas horizontais e pelo menos uma falha ou intrusão; opcionalmente uma discordância.
  // A falha e a intrusão cortam só o que é mais antigo do que elas; se as duas existirem, a mais recente corta a outra.
  function gerarCorte(rng) {
    if (typeof rng !== 'function') throw new Error('geologia: gerarCorte precisa de um gerador rng()');
    const int = (a, b) => a + Math.floor(rng() * (b - a + 1));
    const baralhar = (l) => {
      const r = l.slice();
      for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
      return r;
    };
    for (let tentativa = 0; tentativa < 50; tentativa++) {
      const n = int(3, 5);
      let extras = [];
      const t = int(1, 3); // 1: só falha, 2: só intrusão, 3: as duas
      if (t !== 2) extras.push('falha');
      if (t !== 1) extras.push('intrusao');
      if (rng() < 0.5) extras.push('discordancia');
      while (n + extras.length > 7) extras.splice(int(0, extras.length - 1), 1);
      if (!extras.includes('falha') && !extras.includes('intrusao')) continue;

      const rochas = baralhar(ROCHAS_CAMADA);
      const camadas = [];
      for (let k = 1; k <= n; k++) camadas.push({ id: 'c' + k, tipo: 'camada', nivel: k, rocha: rochas[k - 1] });
      const pilha = camadas.map((c) => c.id); // de baixo para cima
      const elementos = camadas.slice();
      if (extras.includes('discordancia')) {
        const m = int(1, n - 1);
        elementos.push({ id: 'discordancia', tipo: 'discordancia', entre: ['c' + m, 'c' + (m + 1)] });
        pilha.splice(m, 0, 'discordancia');
      }
      // topo de cada corte: índice em `pilha` do último elemento cortado (nunca a própria discordância)
      const topos = pilha.map((id, i) => i).filter((i) => pilha[i] !== 'discordancia');
      const cortantes = [];
      for (const tipo of ['falha', 'intrusao']) {
        if (!extras.includes(tipo)) continue;
        const topo = topos[int(0, topos.length - 1)];
        const el = { id: tipo, tipo };
        if (tipo === 'intrusao') el.rocha = ROCHAS_INTRUSAO[int(0, 1)];
        el[tipo === 'falha' ? 'corta' : 'atravessa'] = pilha.slice(0, topo + 1);
        el.coberta = topo + 1 < pilha.length ? pilha[topo + 1] : null;
        cortantes.push({ el, topo });
        elementos.push(el);
      }
      if (cortantes.length === 2) {
        const [a, b] = cortantes;
        const recente = a.topo > b.topo ? a : b.topo > a.topo ? b : (rng() < 0.5 ? a : b);
        const antigo = recente === a ? b : a;
        recente.el[recente.el.tipo === 'falha' ? 'corta' : 'atravessa'].push(antigo.el.id);
      }
      // fragmentos da intrusão na camada que a cobre (princípio da inclusão), por vezes
      const intr = elementos.find((e) => e.tipo === 'intrusao');
      if (intr && intr.coberta && intr.coberta !== 'discordancia' && rng() < 0.5) {
        elementos.find((e) => e.id === intr.coberta).inclusoes = ['intrusao'];
      }
      const letras = baralhar(LETRAS);
      elementos.forEach((e, i) => { e.rotulo = letras[i]; });
      const corte = { elementos };
      try {
        corte.ordem = ordemCorte(corte).ordem;
      } catch (e) {
        continue; // configuração com mais de uma ordem possível: sorteia outra
      }
      return corte;
    }
    throw new Error('geologia: não foi possível gerar um corte com ordem única');
  }

  return {
    fracaoPai, razaoFilhoPai, idadeRadiometrica,
    distanciaDeSP, spDeDistancia, magnitudeNomograma, razaoAmplitude, razaoEnergia,
    taxaExpansao, recebeOndas, descontinuidadeDe,
    gerarCorte, ordemCorte,
    // relações diretas de idade [mais antigo, mais recente, princípio], para os geradores de corpus/ordenação (Task 7)
    // explicarem cada relação; o bg-estratos usa só ordemCorte
    relacoesCorte: relacoes,
  };
})();
