// Geradores de Biologia e Geologia — Biologia, tema «Biodiversidade» (js/geradores/bg/biodiversidade.js).
// Modelo: tests/geradores-bg-geosfera.test.js (regra 18, tabela DEFINICAO, adivinhos aprendidos).
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { carregarTudo, verificar } = require('../tools/verificar-geradores.js');

const M = carregarTudo();
require('../js/quiz.js');
require('../js/aprendizagem.js');
require('../js/painel.js');
const G = M.geradores;
const Bio = M.biologia;
const DB = M.dadosBiologia;

const IDS = [
  'ecossistemas-nivel', 'ecossistemas-interacao', 'ecossistemas-teia', 'ecossistemas-energia',
  'conservacao-ameaca', 'conservacao-estrategia', 'conservacao-nivel', 'conservacao-categoria',
  'celulas-tipo', 'celulas-organelo', 'celulas-ampliacao',
  'biomoleculas-molecula', 'biomoleculas-enzima', 'biomoleculas-afirmacoes',
];
const SUBTEMAS = ['ecossistemas', 'conservacao', 'celulas', 'biomoleculas'];
const defs = () => G.todos().filter((d) => d.disciplina === 'bg' && d.tema === 'biodiversidade');

function* itens(id, sementes, formatos, inicio = 1) {
  const d = G.obter(id);
  for (const formato of d.formatos) {
    if (formatos && !formatos.includes(formato)) continue;
    for (const contexto of G.contextosDe(d)) for (let s = inicio; s < inicio + sementes; s++) yield G.gerar(id, s, { formato, contexto });
  }
}
const lista = (id, n, f, inicio) => [...itens(id, n, f, inicio)];
const escolhas = () => IDS.filter((id) => G.obter(id) && G.obter(id).formatos.includes('escolha'));
const vfs = () => IDS.filter((id) => G.obter(id) && G.obter(id).formatos.includes('vf'));
const numericos = () => IDS.filter((id) => G.obter(id) && G.obter(id).formatos.includes('numerica'));
const corpusDe = (id, contexto) => {
  const c = G.obter(id).corpus;
  return Array.isArray(c) ? c : c[contexto];
};
const entrada = (id, contexto, idEntrada) => corpusDe(id, contexto).find((e) => e.id === idEntrada);
// geradores de situações geradas (sem corpus escrito à mão)
const SEM_CORPUS = ['ecossistemas-teia', 'ecossistemas-energia', 'celulas-ampliacao', 'biomoleculas-enzima'];
// geradores de duas situações (grelha 2 × 2) com corpus
const GRELHAS = ['ecossistemas-nivel', 'ecossistemas-interacao', 'conservacao-ameaca', 'conservacao-estrategia', 'conservacao-nivel', 'conservacao-categoria',
  'celulas-tipo', 'celulas-organelo', 'biomoleculas-molecula'];
const molde = (id, ctx) => (a, b) => G.obter(id).molde(ctx, a, b);

// ------------------------------------------------------------------------------------------------ registo

test('regista os 14 geradores de Biodiversidade, ≥ 3 por subtema, cada um com ≥ 2 formatos ou contextos', () => {
  assert.deepEqual(defs().map((d) => d.id), IDS);
  assert.ok(defs().length >= 13);
  for (const s of SUBTEMAS) assert.ok(defs().filter((d) => d.subtema === s).length >= 3, s);
  for (const d of defs()) {
    assert.equal(d.id, d.subtema + '-' + d.tipo);
    assert.ok(SUBTEMAS.includes(d.subtema), d.id);
    assert.equal(d.disciplina, 'bg');
    assert.ok(d.formatos.length >= 2 || G.contextosDe(d).length >= 2, d.id);
  }
});

for (const id of IDS) {
  test('gerador ' + id + ' passa a verificação (200 sementes)', () => {
    assert.deepEqual(verificar(G.obter(id), { sementes: 200 }), []);
  });
}

// ------------------------------------------------------------------------------------------------ corpus

test('cada corpus tem ≥ 10 situações por contexto, sem ids nem textos repetidos, cada uma com a sua fonte de verdade', () => {
  for (const id of IDS) {
    const d = G.obter(id);
    if (!d.corpus) continue;
    for (const contexto of G.contextosDe(d)) {
      const c = corpusDe(id, contexto);
      assert.ok(Array.isArray(c) && c.length >= 10, id + ' ' + contexto + ': ' + (c && c.length));
      assert.equal(new Set(c.map((e) => e.id)).size, c.length, id + ' ' + contexto + ': ids repetidos');
      const textos = c.map((e) => e.texto || e.certa);
      assert.equal(new Set(textos).size, c.length, id + ' ' + contexto + ': textos repetidos');
      for (const e of c) {
        if (id === 'biomoleculas-afirmacoes') {
          assert.ok(e.certa && e.falsa && e.certa !== e.falsa && e.erro && e.erro.codigo && e.erro.explicacao, id + ' ' + e.id);
        } else assert.ok(e.texto && e.certo !== undefined && e.errado !== undefined && e.certo !== e.errado, id + ' ' + e.id + ': sem texto ou sem fonte de verdade');
      }
    }
  }
  assert.deepEqual(IDS.filter((id) => !G.obter(id).corpus), SEM_CORPUS.filter((id) => id !== 'biomoleculas-afirmacoes'));
});

test('os casos reais e as espécies têm fonte escrita no gerador', () => {
  for (const id of ['conservacao-ameaca', 'conservacao-estrategia']) for (const e of corpusDe(id)) assert.ok(typeof e.fonte === 'string' && e.fonte.length > 10, id + ' ' + e.id + ': sem fonte');
  for (const e of corpusDe('conservacao-categoria')) assert.ok(typeof e.fonte === 'string' && e.fonte.length > 10, e.id + ': sem fonte');
  for (const id of ['ecossistemas-interacao', 'ecossistemas-nivel', 'celulas-tipo', 'celulas-organelo', 'conservacao-nivel', 'biomoleculas-molecula']) {
    for (const e of corpusDe(id)) assert.ok(typeof e.fonte === 'string' && e.fonte.length > 5, id + ' ' + e.id + ': sem fonte');
  }
});

test('as situações usadas cobrem todo o corpus (1000 sementes por formato)', () => {
  for (const id of IDS) {
    const d = G.obter(id);
    if (!d.corpus) continue;
    for (const contexto of G.contextosDe(d)) {
      const vistos = new Set();
      for (const formato of d.formatos) for (let s = 1; s <= 1000; s++) {
        const p = G.gerar(id, s, { formato, contexto });
        (p.dados.ids || [p.dados.id]).forEach((x) => vistos.add(x));
      }
      assert.equal(vistos.size, corpusDe(id, contexto).length, id + ' ' + contexto);
    }
  }
});

// ------------------------------------------------------------------------------------------------ fonte de verdade (grelhas)

test('em 500 sementes, a resposta de cada gerador de grelha (escolha e V/F) é a da fonte de verdade', () => {
  for (const id of GRELHAS) {
    for (const p of itens(id, 500)) {
      const ctx = p.contexto;
      if (p.formato === 'vf') {
        const e = entrada(id, ctx, p.dados.id);
        assert.equal(p.correta, JSON.stringify(p.dados.afirma) === JSON.stringify(e.certo), id + ' ' + p.semente);
        continue;
      }
      const [a, b] = p.dados.ids.map((x) => entrada(id, ctx, x).certo);
      assert.equal(p.opcoes[p.correta], molde(id, ctx)(a, b), id + ' ' + ctx + ' ' + p.semente);
    }
  }
});

test('nenhuma opção ou afirmação de texto é sempre certa ou sempre errada (1000 sementes)', () => {
  for (const id of escolhas()) {
    const visto = {};
    for (const p of itens(id, 1000)) {
      const marca = (t, v) => { const k = p.formato + ' ' + p.contexto + ': ' + t; (visto[k] = visto[k] || new Set()).add(v); };
      if (p.formato === 'escolha') p.opcoes.forEach((o, i) => marca(o, i === p.correta));
      else marca(JSON.stringify(p.dados.afirma), p.correta);
    }
    for (const [k, v] of Object.entries(visto)) assert.equal(v.size, 2, id + ' ' + k);
  }
});

// Fontes de verdade independentes (definições das páginas): o valor certo de cada situação vem dos atributos escritos nela.
const DERIVA = {
  'ecossistemas-nivel': (e) => (e.meio ? 'ecossistema' : e.esp !== 1 ? 'comunidade' : e.ind !== 1 ? 'população' : 'organismo'),
  'ecossistemas-interacao': (e) => {
    const k = e.efeitos.join('');
    return k === '+-' ? (e.mata ? 'predação' : 'parasitismo') : k === '--' ? 'competição' : k === '++' ? 'mutualismo' : k === '+0' ? 'comensalismo' : null;
  },
  'conservacao-ameaca': (e) => ({ retira: 'a sobre-exploração', introduzida: 'as espécies invasoras', contaminante: 'a poluição', habitat: 'a destruição do habitat', clima: 'as alterações climáticas' })[e.mecanismo],
  'conservacao-estrategia': (e) => (e.onde === 'no-habitat' ? 'in situ' : 'ex situ'),
  'conservacao-nivel': (e) => ({ genes: 'genética', especies: 'específica', ecossistemas: 'de ecossistemas' })[e.mede],
  'conservacao-categoria': (e) => DB.listaVermelha.categorias.find((c) => e.texto.includes(c.descricao)).nome,
  'celulas-tipo': (e) => (!e.nucleo ? 'procariótica' : e.parede === 'celulose' ? 'vegetal' : /quitina/.test(e.parede || '') ? 'de fungo' : 'animal'),
  'celulas-organelo': (e) => ({ respiracao: 'mitocôndria', fotossintese: 'cloroplasto', empacota: 'complexo de Golgi', 'proteinas-rugoso': 'RE rugoso', 'sintese-proteinas': 'ribossomas', digestao: 'lisossoma', 'agua-turgescencia': 'vacúolo hídrico' })[e.funcao],
  'biomoleculas-molecula': (e) => ({
    monomero: { monossacarídeo: 'glícidos', 'glicerol e ácido gordo': 'lípidos', aminoácido: 'prótidos', nucleótido: 'ácidos nucleicos' },
    ligacao: { glicosídica: 'glícidos', éster: 'lípidos', peptídica: 'prótidos' },
    funcao: { 'reserva-vegetal': 'glícidos', 'reserva-gordura': 'lípidos', membranas: 'lípidos', enzimas: 'prótidos', 'transporte-defesa': 'prótidos', 'informacao-genetica': 'ácidos nucleicos' },
  })[e.chave[0]][e.chave[1]],
};
test('o valor certo de cada situação de corpus é o que as definições das páginas dão aos seus atributos', () => {
  for (const [id, f] of Object.entries(DERIVA)) for (const e of corpusDe(id)) {
    assert.equal(f(e), e.certo, id + ' ' + e.id);
    assert.notEqual(f(e), e.errado, id + ' ' + e.id);
  }
});

test('ecossistemas-nivel: a definição das páginas (população numa espécie; comunidade em várias; ecossistema com o meio físico)', () => {
  const c = corpusDe('ecossistemas-nivel');
  for (const v of ['organismo', 'população', 'comunidade', 'ecossistema']) assert.ok(c.filter((e) => e.certo === v).length >= 2, v);
  const p = G.gerar('ecossistemas-nivel', 1, { formato: 'escolha' });
  assert.match(p.resolucaoDetalhada[0].porque, /meio físico/);
  assert.match(p.resolucaoDetalhada[0].porque, /mesma espécie/);
});

test('ecossistemas-interacao: os efeitos de cada interação são os da página', () => {
  const c = corpusDe('ecossistemas-interacao');
  for (const v of ['predação', 'competição', 'mutualismo', 'comensalismo', 'parasitismo']) assert.ok(c.some((e) => e.certo === v || e.errado === v), v);
  for (const e of c) assert.ok(Array.isArray(e.efeitos) && e.efeitos.length === 2 && typeof e.mata === 'boolean', e.id);
});

// ------------------------------------------------------------------------------------------------ teias

const teiaDe = (p) => {
  const f = p.figuraEnunciado;
  return Bio.gerarTeia(M.aleatorio.criar(f.opcoes.semente >>> 0));
};
const nomeDe = (teia, id) => teia.seres.find((s) => s.id === id).nome;
const ROTULO_PAPEL = { produtor: 'produtor', consumidor1: 'consumidor de 1.ª ordem', consumidor2: 'consumidor de 2.ª ordem', decompositor: 'decompositor' };
const papelDe = (teia, id) => {
  const r = Bio.papelNaTeia(teia, id);
  if (r.papel === 'produtor' || r.papel === 'decompositor') return r.papel;
  return r.ordens.length === 1 ? { 1: 'consumidor de 1.ª ordem', 2: 'consumidor de 2.ª ordem' }[r.ordens[0]] || null : null;
};
const ROTULO_EFEITO = { aumenta: 'aumenta', diminui: 'diminui', igual: 'não muda' };

test('teia: o enunciado traz a teia gerada em modo «so-ver», o papel e o efeito são os de Manual.biologia, e nunca se pede um ser «incerto»', () => {
  const vistos = { papel: new Set(), efeito: new Set() };
  for (const p of itens('ecossistemas-teia', 3000)) {
    assert.equal(p.figuraEnunciado.id, 'bg-teia');
    assert.equal(p.figuraEnunciado.opcoes.modo, 'so-ver');
    assert.ok(Number.isInteger(p.figuraEnunciado.opcoes.semente));
    assert.deepEqual(Object.keys(p.figuraEnunciado.opcoes).sort(), ['modo', 'semente']);
    const teia = teiaDe(p);
    const ids = new Set(teia.seres.map((s) => s.id));
    if (p.contexto === 'papel') {
      const lista = p.formato === 'vf' ? [p.dados.id] : p.dados.ids;
      for (const x of lista) {
        assert.ok(ids.has(x), x);
        assert.ok(papelDe(teia, x), p.semente + ': papel ambíguo (ordens múltiplas) em ' + x);
        vistos.papel.add(papelDe(teia, x));
      }
      if (p.formato === 'escolha') {
        const [a, b] = p.dados.ids.map((x) => papelDe(teia, x));
        assert.equal(p.opcoes[p.correta], molde('ecossistemas-teia', 'papel')(a, b), String(p.semente));
      } else assert.equal(p.correta, papelDe(teia, p.dados.id) === p.dados.afirma, String(p.semente));
    } else {
      const casos = p.formato === 'vf' ? [p.dados.caso] : p.dados.casos;
      const efs = casos.map((c) => {
        assert.ok(ids.has(c.remove) && ids.has(c.alvo) && c.remove !== c.alvo, JSON.stringify(c));
        const ef = Bio.efeitoRemocao(teia, c.remove)[c.alvo];
        assert.ok(['aumenta', 'diminui', 'igual'].includes(ef), p.semente + ': efeito «' + ef + '» pedido');
        assert.notEqual(teia.seres.find((s) => s.id === c.alvo).tipo, 'decompositor');
        assert.notEqual(teia.seres.find((s) => s.id === c.remove).tipo, 'decompositor');
        vistos.efeito.add(ef);
        if (ef === 'igual') {
          // «não muda» só sem nenhum caminho (em qualquer sentido) entre o ser retirado e o ser pedido
          const viz = (x) => teia.ligacoes.flatMap((l) => (l[0] === x ? [l[1]] : l[1] === x ? [l[0]] : []));
          const alc = new Set([c.remove]);
          const fila = [c.remove];
          while (fila.length) for (const y of viz(fila.pop())) if (!alc.has(y)) { alc.add(y); fila.push(y); }
          assert.ok(!alc.has(c.alvo), p.semente + ': «igual» para um ser ligado: ' + JSON.stringify(c));
        }
        return ef;
      });
      if (p.formato === 'escolha') assert.equal(p.opcoes[p.correta], molde('ecossistemas-teia', 'remocao')(efs[0], efs[1]), String(p.semente));
      else assert.equal(p.correta, efs[0] === p.dados.afirma, String(p.semente));
    }
    // os nomes dos seres citados no enunciado são os da teia
    for (const m of p.enunciado.matchAll(/«([^»]+)»/g)) assert.ok(teia.seres.some((s) => s.nome === m[1]), p.semente + ': «' + m[1] + '» não está na teia');
  }
  // só se pergunta o papel de consumidores de ordem variável (o nome de um produtor ou de um decompositor diria a resposta)
  assert.deepEqual([...vistos.papel].sort(), ['consumidor de 1.ª ordem', 'consumidor de 2.ª ordem']);
  assert.deepEqual([...vistos.efeito].sort(), ['aumenta', 'diminui', 'igual']);
});

test('teia: a seta vai da presa para o predador (setas só no esquema; o texto repete-o)', () => {
  const p = G.gerar('ecossistemas-teia', 1, { formato: 'escolha', contexto: 'papel' });
  assert.match(JSON.stringify(p.resolucaoDetalhada), /presa para o predador|da presa/);
});

// ------------------------------------------------------------------------------------------------ numéricos

test('energia: a resposta é a de Manual.biologia.energiaNivel (regra dos 10 %), com tolerância e unidade', () => {
  const codigos = new Set();
  for (const p of itens('ecossistemas-energia', 500)) {
    assert.equal(p.unidade, 'kJ');
    assert.ok(p.tolerancia !== undefined || p.toleranciaRelativa !== undefined);
    const { E, k } = p.dados;
    assert.ok([1, 2, 3].includes(k));
    if (p.contexto === 'direta') assert.ok(Math.abs(p.resposta - Bio.energiaNivel(E, k + 1)) < 1e-9, p.semente + ': ' + p.resposta);
    else assert.ok(Math.abs(p.resposta - E) < 1e-9 && Math.abs(Bio.energiaNivel(p.resposta, k + 1) - p.dados.Ek) < 1e-9, p.semente);
    assert.match(p.enunciado, /10 %/);
    for (const e of p.errosTipicos) { codigos.add(e.codigo); assert.ok(Math.abs(e.valor - p.resposta) > 1e-9); }
  }
  for (const c of ['tirou_10_por_cento_em_vez_de_passar_10_por_cento']) assert.ok(codigos.has(c), c);
  assert.ok(codigos.has('contou_uma_passagem_so') || codigos.has('contou_uma_passagem_a_mais'));
  assert.ok(!codigos.has('contou_uma_passagem_a_menos'), 'um erro, um código');
});

test('ampliação: ocular × objetiva, imagem em mm, dimensão real em µm; o erro de 1000× é só um erro típico (unidades_mm_um)', () => {
  const codigos = new Set();
  const campo = DB.microscopio.campoMm;
  for (const p of itens('celulas-ampliacao', 600)) {
    const { ocular, objetiva, imagemMm, realUm } = p.dados;
    assert.equal(ocular, DB.microscopio.ocular);
    assert.ok(DB.microscopio.objetivas.includes(objetiva));
    assert.ok(imagemMm >= 2 && imagemMm <= 60, 'imagem ' + imagemMm);
    assert.ok(realUm * 1 <= campo[objetiva] * 1000, 'a célula não cabe no campo: ' + realUm + ' µm a ' + objetiva + '×');
    assert.ok(realUm >= 1 && realUm <= 100, 'dimensão real implausível ' + realUm);
    assert.ok(Math.abs(Bio.dimensaoRealUm(imagemMm, Bio.ampliacaoTotal(ocular, objetiva)) - realUm) < 1e-9, p.semente);
    if (p.contexto === 'dimensao') {
      assert.ok(Math.abs(p.resposta - realUm) < 1e-9);
      assert.ok(p.unidade === 'µm');
      assert.ok(p.enunciado.includes(String(imagemMm).replace('.', ',') + ' mm'), p.enunciado);
      // nunca a resposta 1000× maior ou menor
      for (const f of [1000, 0.001]) assert.ok(Math.abs(p.resposta - realUm * f) > 1e-9 || realUm * f === realUm);
      const mm = p.errosTipicos.find((e) => e.codigo === 'unidades_mm_um');
      assert.ok(mm && Math.abs(mm.valor - realUm / 1000) < 1e-9, 'o erro típico unidades_mm_um tem de existir e valer a dimensão em mm');
      assert.ok(realUm >= 1 && p.resposta >= 1);
    } else {
      assert.equal(p.resposta, objetiva);
      assert.equal(p.unidade, '×');
      const mm = p.errosTipicos.find((e) => e.codigo === 'unidades_mm_um_na_objetiva');
      assert.ok(mm && mm.valor < p.resposta / 100, 'unidades_mm_um_na_objetiva (1000× menor)');
      assert.ok(!p.errosTipicos.some((e) => e.codigo === 'unidades_mm_um'), 'na objetiva usa-se o código próprio');
    }
    for (const e of p.errosTipicos) codigos.add(e.codigo);
    assert.ok(p.toleranciaRelativa > 0 || p.tolerancia > 0 || p.tolerancia === 0);
  }
  for (const c of ['somou_ocular_e_objetiva', 'usou_so_a_objetiva_na_ampliacao', 'unidades_mm_um', 'unidades_mm_um_na_objetiva']) assert.ok(codigos.has(c), c);
  assert.ok(codigos.has('multiplicou_a_imagem_pela_ampliacao'));
});

test('numéricos: cada explicação de erro diz o valor desse erro; uma resposta 0 nunca é um erro típico', () => {
  const textos = (v) => {
    const r = Math.round(v * 1000) / 1000;
    const s = String(r).replace('.', ',');
    return [s, s.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')];
  };
  for (const id of numericos()) for (const p of itens(id, 200)) {
    for (const e of p.errosTipicos) assert.ok(textos(e.valor).some((t) => e.explicacao.includes(t)), id + ' ' + e.codigo + ' ' + e.valor + ': ' + e.explicacao);
    assert.equal(M.aprendizagem.detetarErro(p, '0'), null);
    // o erro de 1000× (unidades_mm_um) fica perto de 0 de propósito (plano, foco da revisão 3); os outros não
    for (const e of p.errosTipicos) if (!/^unidades_mm_um/.test(e.codigo)) assert.ok(Math.abs(e.valor) >= 0.02 * Math.abs(p.resposta), 'erro perto de 0: ' + e.codigo);
  }
});

// ------------------------------------------------------------------------------------------------ enzimas

test('enzima: o estado de cada amostra é o de Manual.biologia.estadoEnzima; a leitura nunca fica nos limites', () => {
  const vistos = new Set();
  for (const p of itens('biomoleculas-enzima', 500)) {
    const casos = p.formato === 'vf' ? [p.dados.caso] : p.dados.casos;
    const est = casos.map((c) => {
      assert.ok(DB.enzimas[c.enzima], c.enzima);
      assert.ok(Number.isFinite(c.t) && Number.isFinite(c.pH) && c.t >= 0 && c.t <= 80 && c.pH >= 0 && c.pH <= 14, JSON.stringify(c));
      // longe dos limites do modelo: ≥ 2 °C de 10 e de 50, e ≥ 0,5 unidades de pH de 3 do ótimo
      assert.ok(Math.abs(c.t - Bio.LIMITES_ENZIMA.tInativa) >= 2 && Math.abs(c.t - Bio.LIMITES_ENZIMA.tDesnatura) >= 2, 't ' + c.t);
      assert.ok(Math.abs(Math.abs(c.pH - DB.enzimas[c.enzima].pHOtimo) - Bio.LIMITES_ENZIMA.dpHDesnatura) >= 0.5, 'pH ' + c.pH);
      const e = Bio.estadoEnzima(c.enzima, { t: c.t, pH: c.pH });
      vistos.add(p.contexto + ' ' + e);
      return e;
    });
    if (p.formato === 'escolha') assert.equal(p.opcoes[p.correta], molde('biomoleculas-enzima', p.contexto)(est[0], est[1]), String(p.semente));
    else assert.equal(p.correta, est[0] === p.dados.afirma, String(p.semente));
    if (p.contexto === 'ph') for (const c of casos) assert.equal(c.t, DB.enzimas[c.enzima].tOtima);
    else for (const c of casos) assert.equal(c.pH, DB.enzimas[c.enzima].pHOtimo);
  }
  for (const k of ['temperatura ativa', 'temperatura inativa', 'temperatura desnaturada', 'ph ativa', 'ph desnaturada']) assert.ok(vistos.has(k), k);
  assert.ok(!vistos.has('ph inativa'));
});

test('enzima: a resolução diz que o frio inativa (reversível) e o calor ou o pH extremo desnaturam (irreversível)', () => {
  let n = 0;
  for (const p of itens('biomoleculas-enzima', 80, ['escolha'])) {
    const t = JSON.stringify(p.resolucaoDetalhada);
    assert.match(t, /reversível/);
    assert.match(t, /irreversível/);
    n++;
  }
  assert.ok(n > 100);
});

// ------------------------------------------------------------------------------------------------ Lista Vermelha (spec §9)

test('categoria: só espécies verificadas, com a escala, sem ano não verificado e sem critérios numéricos', () => {
  const verificadas = DB.listaVermelha.especies.filter((e) => e.verificado === true);
  const proibidas = DB.listaVermelha.especies.filter((e) => e.verificado !== true).map((e) => e.nome.split(' (')[0]);
  const c = corpusDe('conservacao-categoria');
  const comEspecie = c.filter((e) => e.especie);
  assert.equal(comEspecie.length, verificadas.length);
  for (const e of comEspecie) {
    const esp = verificadas.find((x) => x.nome === e.especie);
    assert.ok(esp, e.especie + ' não é uma espécie verificada');
    assert.ok(e.texto.includes(esp.ambito), e.id + ': falta a escala «' + esp.ambito + '»');
    assert.ok(!e.texto.includes('mistura'), e.id);
    assert.equal(e.certo, DB.listaVermelha.categorias.find((x) => x.sigla === esp.categoria).nome);
    assert.ok(/(em Portugal|globalmente)/.test(e.texto), e.id + ': sem escala');
    if (esp.anoVerificado === false || esp.ano === undefined) assert.ok(!/\b(1[5-9]\d\d|20\d\d)\b/.test(e.texto), e.id + ': ano não verificado');
  }
  for (const e of c) {
    for (const n of proibidas) assert.ok(!e.texto.toLowerCase().includes(n.toLowerCase()), e.id + ' usa ' + n + ' (não verificada)');
    assert.ok(!/\d/.test(e.texto), e.id + ': números (critérios da UICN) no texto');
    assert.ok(!/critério|cr[ií]tério|%/.test(e.texto), e.id);
  }
  // cada item de espécie diz a escala, em escolha e em V/F
  for (const p of itens('conservacao-categoria', 400)) {
    const ids = p.dados.ids || [p.dados.id];
    for (const id of ids) {
      const e = entrada('conservacao-categoria', null, id);
      if (e.especie) assert.ok(p.enunciado.includes(e.texto), p.semente);
    }
  }
  // as descrições vêm de Manual.dadosBiologia
  for (const cat of DB.listaVermelha.categorias.slice(0, 6)) assert.ok(c.some((e) => e.texto.includes(cat.descricao)), cat.nome);
});

// ------------------------------------------------------------------------------------------------ erros típicos

test('os erros típicos da spec §7 aparecem quando os dados os produzem', () => {
  const codigos = (id) => {
    const s = new Set();
    for (const p of itens(id, 600)) p.errosTipicos.forEach((e) => s.add(e.codigo));
    return s;
  };
  assert.ok(codigos('ecossistemas-teia').has('consumidor_de_1_ordem_como_de_2') && codigos('ecossistemas-teia').has('consumidor_de_2_ordem_como_de_1'));
  assert.ok(codigos('ecossistemas-energia').has('tirou_10_por_cento_em_vez_de_passar_10_por_cento'));
  assert.ok(codigos('celulas-tipo').has('procariotica_como_eucariotica_vegetal') || codigos('celulas-tipo').has('procariotica_como_vegetal'));
  assert.ok(codigos('celulas-tipo').has('fungo_como_celula_vegetal'));
  assert.ok(codigos('celulas-organelo').has('ribossomas_como_organelo_membranar'));
  assert.ok(codigos('biomoleculas-enzima').has('frio_desnatura_a_enzima'));
  const afs = codigos('biomoleculas-afirmacoes');
  for (const c of ['frio_desnatura_a_enzima', 'enzima_gasta_na_reacao', 'trocou_condensacao_com_hidrolise', 'lipidos_como_polimeros']) assert.ok(afs.has(c), c);
  // produtores não são só as plantas; parede celular não é só das plantas; os fungos têm parede
  const tipo = corpusDe('celulas-tipo');
  assert.ok(tipo.some((e) => e.certo === 'de fungo' && /quitina/.test(e.parede)));
  assert.ok(tipo.some((e) => e.certo === 'procariótica' && e.parede === 'peptidoglicano'));
  assert.ok(tipo.some((e) => e.certo === 'animal' && e.parede === null));
});

test('cada código de erro emitido tem texto em EXCECOES e no snapshot; os códigos listados são todos emitidos', () => {
  const linhas = new Set(fs.readFileSync(path.join(__dirname, 'fixtures', 'erros-humanizados.txt'), 'utf8').split(/\r?\n/).map((l) => l.split(' → ')[0]));
  const emitidos = new Set();
  const listados = new Set();
  for (const id of IDS) {
    for (const c of G.obter(id).codigos || []) listados.add(c);
    for (const p of itens(id, 800)) for (const e of p.errosTipicos) {
      emitidos.add(e.codigo);
      assert.ok(e.codigo in M.painel.EXCECOES, 'sem texto em EXCECOES: ' + e.codigo);
      assert.ok(linhas.has(e.codigo), 'sem linha no snapshot: ' + e.codigo);
    }
  }
  assert.deepEqual([...listados].filter((c) => !emitidos.has(c)), [], 'códigos listados que nunca se emitem');
  assert.deepEqual([...emitidos].filter((c) => !listados.has(c)), [], 'códigos emitidos que não estão listados');
});

test('escolha: cada explicação de erro repete o texto exato da sua opção', () => {
  for (const id of escolhas()) for (const p of itens(id, 200, ['escolha'])) {
    for (const e of p.errosTipicos) assert.ok(e.explicacao.includes('«' + p.opcoes[e.opcao].replace(/\.$/, '') + '»'), id + ' ' + e.codigo + ': «' + p.opcoes[e.opcao] + '» :: ' + e.explicacao);
  }
});

test('V/F: cada afirmação (verdadeira ou falsa) traz um erro típico de quem responde ao contrário', () => {
  for (const id of vfs()) for (const p of itens(id, 200, ['vf'])) {
    assert.ok(p.errosTipicos.length >= 1, id + ' ' + p.semente);
    if (p.correta) assert.match(p.errosTipicos[0].explicacao, /^Respondeste falso/, id);
  }
});

test('textos: sem NaN nem undefined; sem dois «dois pontos» na mesma frase; sem «1 vezes»', () => {
  const semFormulas = (t) => String(t).replace(/\$\$[\s\S]*?\$\$/g, 'F').replace(/\$[^$]*\$/g, 'F');
  for (const id of IDS) for (const p of itens(id, 80)) {
    const ts = [p.enunciado].concat(p.opcoes || [], p.resolucaoDetalhada.map((r) => r.porque + ' ' + (r.calculo || '')), p.errosTipicos.map((e) => e.explicacao), [p.verificacao.calculo]);
    for (const t of ts) {
      assert.ok(!/NaN|Infinity|undefined/.test(String(t)), id + ': ' + t);
      assert.ok(!/\b1 (vezes|passagens|níveis)\b/.test(String(t)), id + ': ' + t);
      for (const frase of semFormulas(t).split(/(?<=[.?!])\s+/)) assert.ok((frase.match(/:\s/g) || []).length < 2, id + ': ' + frase);
    }
  }
});

test('nenhuma figura do enunciado revela a resposta (só a teia, no modo so-ver)', () => {
  for (const id of IDS) for (const p of itens(id, 100)) {
    if (p.figuraEnunciado === undefined) continue;
    assert.equal(id, 'ecossistemas-teia');
    assert.equal(p.figuraEnunciado.id, 'bg-teia');
    assert.equal(p.figuraEnunciado.opcoes.modo, 'so-ver');
  }
});

// ------------------------------------------------------------------------------------------------ adivinhos (regra 18)

test('escolha: comprimentos de 0,8 a 1,25 da média das outras e nenhum qualificador de um lado só', () => {
  const QUALIF = /(?<!\p{L})(só|apenas|também|todos|nenhum|mas)(?!\p{L})/u;
  const MAIS = /(?<!\p{L})(todas|nenhuma|sempre|nunca)(?!\p{L})/u;
  for (const id of escolhas()) for (const p of itens(id, 300, ['escolha'])) {
    const L = p.opcoes.map((o) => o.length);
    L.forEach((x, i) => {
      const outras = L.filter((y, j) => j !== i);
      const r = x / (outras.reduce((a, b) => a + b, 0) / outras.length);
      assert.ok(r >= 0.8 && r <= 1.25, id + ' ' + p.contexto + ' ' + p.semente + ' opção ' + i + ': ' + r.toFixed(2) + ' ' + JSON.stringify(p.opcoes));
    });
    for (const re of [QUALIF, MAIS]) {
      const n = p.opcoes.filter((o) => re.test(o)).length;
      assert.ok(n === 0 || n === p.opcoes.length, id + ': qualificador em ' + n + ' opções: ' + JSON.stringify(p.opcoes));
    }
  }
});

const parte = (p, idx) => (idx.includes(p.correta) ? 1 / idx.length : 0);
const extremos = (xs, f) => { const m = f(...xs); return xs.map((x, i) => (Math.abs(x - m) < 1e-9 ? i : -1)).filter((i) => i >= 0); };
const palavras = (t) => new Set(t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').match(/[a-z0-9]{3,}/g) || []);
const VAZIAS = new Set(('que com dos das por para uma uns umas num numa nos nas aos sem mais muito pouco cada este esta esse essa isto '
  + 'qual quais como onde quando seu sua seus suas ele ela eles elas ser sao foi era ter tem tinha sobre entre ate desde pela pelo pelas '
  + 'pelos ao primeiro primeira segundo segunda outro outra ainda tambem nao sim muitos muitas').split(' '));
const conteudo = (t) => new Set([...palavras(t)].filter((w) => !VAZIAS.has(w) && !/^\d+$/.test(w)).map((w) => w.slice(0, 5)));
const jaccard = (a, b) => { const i = [...a].filter((k) => b.has(k)).length; const u = new Set([...a, ...b]).size; return u ? i / u : 0; };

// Revisão da Task 5: a opção certa nunca é a única a partilhar um radical de 5 letras com o enunciado (palavras vazias fora).
test('escolha: a opção certa nunca é a única a partilhar um radical de 5 letras com o enunciado', () => {
  for (const id of escolhas()) for (const p of itens(id, 400, ['escolha'])) {
    const E = conteudo(p.enunciado);
    const partilha = p.opcoes.map((o) => [...conteudo(o)].some((k) => E.has(k)));
    assert.ok(!(partilha[p.correta] && partilha.filter(Boolean).length === 1), id + ' ' + p.contexto + ' ' + p.semente + ': só a certa ecoa o enunciado: ' + p.enunciado + ' :: ' + JSON.stringify(p.opcoes));
  }
});

const porPosto = (p, k) => {
  const L = p.opcoes.map((o) => o.length);
  const s = L.slice().sort((a, b) => a - b);
  return parte(p, L.map((x, i) => (x === s[k] ? i : -1)).filter((i) => i >= 0));
};
const foraDoPadrao = (p) => {
  const L = p.opcoes.map((o) => o.length);
  return L.map((x, i) => { const r = L.filter((y, j) => j !== i); return Math.abs(x - r.reduce((a, b) => a + b, 0) / r.length); });
};
const ADIVINHOS = {
  'mais longa': (p) => parte(p, extremos(p.opcoes.map((o) => o.length), Math.max)),
  'mais curta': (p) => parte(p, extremos(p.opcoes.map((o) => o.length), Math.min)),
  '2.ª por comprimento': (p) => porPosto(p, 1),
  '3.ª por comprimento': (p) => porPosto(p, 2),
  'fora do padrão (comprimento)': (p) => parte(p, extremos(foraDoPadrao(p), Math.max)),
  'sem a fora do padrão, a mais curta': (p) => {
    const f = foraDoPadrao(p); const fora = f.indexOf(Math.max(...f));
    return parte(p, extremos(p.opcoes.map((o, i) => (i === fora ? Infinity : o.length)), Math.min));
  },
  'sem a fora do padrão, a mais longa': (p) => {
    const f = foraDoPadrao(p); const fora = f.indexOf(Math.max(...f));
    return parte(p, extremos(p.opcoes.map((o, i) => (i === fora ? -Infinity : o.length)), Math.max));
  },
  'medoide de Jaccard (palavras com ≥ 3 letras)': (p) => {
    const W = p.opcoes.map(palavras);
    return parte(p, extremos(W.map((w, i) => W.reduce((n, x, j) => n + (j === i ? 0 : jaccard(w, x)), 0)), Math.max));
  },
  'a que contém outra': (p) => {
    const c = p.opcoes.map((o, i) => (p.opcoes.some((x, j) => j !== i && o.includes(x.replace(/[.…]$/, ''))) ? i : -1)).filter((i) => i >= 0);
    return c.length ? parte(p, c) : 1 / p.opcoes.length;
  },
  'a contida noutra': (p) => {
    const c = p.opcoes.map((o, i) => (p.opcoes.some((x, j) => j !== i && x.includes(o.replace(/[.…]$/, ''))) ? i : -1)).filter((i) => i >= 0);
    return c.length ? parte(p, c) : 1 / p.opcoes.length;
  },
  'eco do enunciado (palavras de conteúdo)': (p) => {
    const E = conteudo(p.enunciado);
    return parte(p, extremos(p.opcoes.map((o) => jaccard(conteudo(o), E)), Math.max));
  },
  'eco do enunciado (com palavras vazias)': (p) => {
    const E = palavras(p.enunciado);
    return parte(p, extremos(p.opcoes.map((o) => jaccard(palavras(o), E)), Math.max));
  },
  'números repetidos': (p) => {
    const ns = p.opcoes.map((o) => o.match(/\d+/g) || []);
    const sc = ns.map((n, i) => n.reduce((s, x) => s + ns.filter((m, j) => j !== i && m.includes(x)).length, 0));
    return parte(p, extremos(sc, Math.max));
  },
};

// Regra de bolso de cada tema: o atalho de quem não percebeu o conceito (com acesso ao corpus do item).
const opcaoCom = (p, f) => {
  const idx = p.opcoes.map((o, i) => (f(o) ? i : -1)).filter((i) => i >= 0);
  return idx.length ? parte(p, idx) : 1 / p.opcoes.length;
};
// Nos geradores de duas situações: o valor que a regra dá a cada situação e a opção que junta os dois.
const regraDupla = (id, regra) => (p) => {
  const f = molde(id, p.contexto);
  const [a, b] = p.dados.ids.map((x) => regra(entrada(id, p.contexto, x), p.contexto));
  const alvo = f(a, b);
  if (p.opcoes.includes(alvo)) return opcaoCom(p, (o) => o === alvo);
  const metade = (k) => (o) => o.split(';')[k] === alvo.split(';')[k];
  const idx = p.opcoes.map((o, i) => (metade(0)(o) || metade(1)(o) ? i : -1)).filter((i) => i >= 0);
  return idx.length ? parte(p, idx) : 1 / p.opcoes.length;
};
const REGRAS = {
  'ecossistemas-nivel': {
    'um plural no início do texto é uma população; o resto é um organismo': regraDupla('ecossistemas-nivel', (e) => (/^(todos|todas|os|as) /.test(e.texto) ? 'população' : 'organismo')),
    'o texto com «e» a juntar seres é uma comunidade; com o meio físico, um ecossistema': regraDupla('ecossistemas-nivel', (e) => (/solo|água|luz|chuva|sol/.test(e.texto) ? 'ecossistema' : / e /.test(e.texto) ? 'comunidade' : 'organismo')),
  },
  'ecossistemas-interacao': {
    'se um ser perde ou morre é predação; se os dois ganham é mutualismo': regraDupla('ecossistemas-interacao', (e) => (/mata|morre|devora|apanha/.test(e.texto) ? 'predação' : /ajuda|juntos/.test(e.texto) ? 'mutualismo' : 'parasitismo')),
  },
  'conservacao-ameaca': {
    'o mar ou a pesca é sobre-exploração; as ilhas, espécies invasoras': regraDupla('conservacao-ameaca', (e) => (/pesca|captur|caça/.test(e.texto) ? 'a sobre-exploração' : /ilha/.test(e.texto) ? 'as espécies invasoras' : 'a poluição')),
  },
  'conservacao-estrategia': {
    'banco, jardim ou cativeiro é ex situ; o resto, in situ': regraDupla('conservacao-estrategia', (e) => (/banco|jardim|cativeiro|zoológico/.test(e.texto) ? 'ex situ' : 'in situ')),
  },
  'conservacao-nivel': {
    'o número ou a pergunta «quantas» é específica; uma lista com dois pontos, de ecossistemas; o resto, genética': regraDupla('conservacao-nivel', (e) => (/d|quantas|número/.test(e.texto) ? 'específica' : /:|,.*e /.test(e.texto) ? 'de ecossistemas' : 'genética')),
  },
  'conservacao-categoria': {
    'o texto mais longo é a categoria mais grave': regraDupla('conservacao-categoria', (e) => (e.texto.length > 120 ? e.certo : e.errado)),
  },
  'celulas-tipo': {
    'se tem parede é vegetal; se não tem núcleo é procariótica; o resto é animal': regraDupla('celulas-tipo', (e) => (/sem núcleo|nucleoide/.test(e.texto) ? 'procariótica' : /parede/.test(e.texto) ? 'vegetal' : 'animal')),
  },
  'celulas-organelo': {
    'energia é mitocôndria; proteínas é ribossomas; o resto é lisossoma': regraDupla('celulas-organelo', (e) => (/energia|ATP/.test(e.texto) ? 'mitocôndria' : /proteínas/.test(e.texto) ? 'ribossomas' : 'lisossoma')),
  },
  'biomoleculas-molecula': {
    'amino é prótidos; gordura é lípidos; açúcar é glícidos; o resto é ácidos nucleicos': regraDupla('biomoleculas-molecula', (e) => (/amino|peptíd/.test(e.texto) ? 'prótidos' : /gordura|ácido gordo|éster/.test(e.texto) ? 'lípidos' : /açúcar|sacarídeo|amido|glico/.test(e.texto) ? 'glícidos' : 'ácidos nucleicos')),
  },
  'ecossistemas-teia': {
    'o ser de nome curto é produtor ou consumidor de 1.ª ordem; o de nome comprido, de 2.ª ordem (sem ler as setas)': (p) => {
      if (p.contexto !== 'papel') return 1 / 4;
      const teia = teiaDe(p);
      const v = (x) => (nomeDe(teia, x).length > 12 ? 'consumidor de 2.ª ordem' : nomeDe(teia, x).length > 8 ? 'consumidor de 1.ª ordem' : 'produtor');
      const f = molde('ecossistemas-teia', 'papel');
      const [a, b] = p.dados.ids.map(v);
      return opcaoCom(p, (o) => o === f(a, b));
    },
    'o efeito é sempre «diminui»': (p) => {
      if (p.contexto !== 'remocao') return 1 / 4;
      return opcaoCom(p, (o) => o === molde('ecossistemas-teia', 'remocao')('diminui', 'diminui'));
    },
  },
  'biomoleculas-enzima': {
    'a enzima citada decide: amilase ativa, pepsina inativa, tripsina desnaturada (sem olhar para os valores)': (p) => {
      const casos = p.dados.casos;
      const v = (c) => ({ amilase: 'ativa', pepsina: 'inativa', tripsina: 'desnaturada' }[c.enzima]);
      const f = molde('biomoleculas-enzima', p.contexto);
      return opcaoCom(p, (o) => o === f(v(casos[0]), v(casos[1])));
    },
  },
};

test('escolha: os adivinhos pela forma das opções e a regra de bolso acertam ≤ 0,35 (≥ 1500 sementes por gerador)', () => {
  const tabela = {};
  for (const id of escolhas()) {
    const d = G.obter(id);
    const nCtx = G.contextosDe(d).length;
    const ps = lista(id, Math.max(800, Math.ceil(1600 / nCtx)), ['escolha']);
    assert.ok(ps.length >= 1500, id);
    const regras = REGRAS[id] || {};
    assert.ok(Object.keys(regras).length >= 1, id + ': sem regra de bolso');
    const todos = Object.assign({}, ADIVINHOS, regras);
    tabela[id] = {};
    for (const [nome, f] of Object.entries(todos)) {
      const t = ps.reduce((s, p) => s + f(p), 0) / ps.length;
      tabela[id][nome] = Number(t.toFixed(3));
      assert.ok(t <= 0.35, id + ', ' + nome + ': ' + t.toFixed(3));
      if (nCtx > 1) for (const c of G.contextosDe(d)) {
        const q = ps.filter((p) => p.contexto === c);
        const tc = q.reduce((s, p) => s + f(p), 0) / q.length;
        tabela[id][nome + ' [' + c + ']'] = Number(tc.toFixed(3));
        assert.ok(tc <= 0.35, id + ' ' + c + ', ' + nome + ': ' + tc.toFixed(3));
      }
    }
  }
  if (process.env.MOSTRAR_ADIVINHOS) console.log(JSON.stringify(tabela, null, 1));
});

// Quem aprende, num lote, que opção costuma estar certa em cada conjunto de opções (o tipo das situações: as duas
// confusões oferecidas) e o aplica noutro lote: não pode passar de 0,35.
test('escolha: decorar que opção está certa em cada conjunto de opções (tipo de situação) não ajuda (≤ 0,35)', () => {
  for (const id of escolhas()) {
    const chaveDe = (p) => p.contexto + ' || ' + p.opcoes.slice().sort().join(' | ');
    const treino = {};
    for (const p of lista(id, 1500, ['escolha'])) {
      const t = (treino[chaveDe(p)] = treino[chaveDe(p)] || {});
      t[p.opcoes[p.correta]] = (t[p.opcoes[p.correta]] || 0) + 1;
    }
    const teste = lista(id, 1500, ['escolha'], 5001);
    let certos = 0;
    for (const p of teste) {
      const t = treino[chaveDe(p)] || {};
      const palpite = Object.keys(t).sort((x, y) => t[y] - t[x])[0];
      if (palpite === undefined) certos += 1 / p.opcoes.length;
      else if (palpite === p.opcoes[p.correta]) certos += 1;
    }
    const taxa = certos / teste.length;
    if (process.env.MOSTRAR_ADIVINHOS) console.log('decorar conjuntos, ' + id + ': ' + taxa.toFixed(3));
    assert.ok(taxa <= 0.35, id + ': ' + taxa.toFixed(3));
  }
});

// Adivinho de lugar ou de tipo de situação: vê só o `lugar` (ou o `grupo`) de cada situação, aprende num lote que valor
// costuma ser o certo e aplica-o noutro: ≤ 0,35 em escolha e ≤ 0,6 em V/F.
test('ver só o lugar ou o grupo de cada situação não ajuda (escolha ≤ 0,35; V/F ≤ 0,6)', () => {
  const ids = GRELHAS.filter((id) => corpusDe(id).every((e) => e.lugar));
  // só os corpora com um atributo de lugar ou de grupo que não decida a resposta por si (a região de cada ameaça decidiria-a: 12 casos chegam para a decorar)
  assert.ok(ids.length >= 2, ids.join());
  const lugarFalhas = [];
  for (const id of ids) {
    const f = molde(id, null);
    const lugar = (x) => entrada(id, null, x).lugar;
    const freq = {};
    for (const p of lista(id, 1500, ['escolha'])) p.dados.ids.forEach((x) => {
      const t = (freq[lugar(x)] = freq[lugar(x)] || {});
      const v = entrada(id, null, x).certo;
      t[v] = (t[v] || 0) + 1;
    });
    const prob = (l, v) => { const t = freq[l] || {}; const n = Object.values(t).reduce((a, b) => a + b, 0); return n ? (t[v] || 0) / n : 0; };
    const valores = [...new Set(corpusDe(id).map((e) => e.certo))];
    let acerto = 0;
    const teste = lista(id, 1500, ['escolha'], 5001);
    for (const p of teste) {
      const [l1, l2] = p.dados.ids.map(lugar);
      const sc = p.opcoes.map((o) => {
        let melhor = 0;
        for (const a of valores) for (const b of valores) if (f(a, b) === o) melhor = Math.max(melhor, prob(l1, a) * prob(l2, b));
        return melhor;
      });
      acerto += parte(p, extremos(sc, Math.max));
    }
    const taxa = acerto / teste.length;
    const tv = {};
    const chave = (p) => lugar(p.dados.id) + ' ' + p.dados.afirma;
    for (const p of lista(id, 1500, ['vf'])) { const t = (tv[chave(p)] = tv[chave(p)] || { v: 0, f: 0 }); if (p.correta) t.v++; else t.f++; }
    const testeVf = lista(id, 1500, ['vf'], 5001);
    const taxaVf = testeVf.reduce((s, p) => { const t = tv[chave(p)] || { v: 0, f: 0 }; return s + (t.v === t.f ? 0.5 : (t.v > t.f) === p.correta ? 1 : 0); }, 0) / testeVf.length;
    if (process.env.MOSTRAR_ADIVINHOS) console.log('lugar, ' + id + ': escolha ' + taxa.toFixed(3) + ', V/F ' + taxaVf.toFixed(3));
    if (!(taxa <= 0.35)) lugarFalhas.push(id + ' (lugar, escolha): ' + taxa.toFixed(3));
    if (!(taxaVf <= 0.6)) lugarFalhas.push(id + ' (lugar, V/F): ' + taxaVf.toFixed(3));
  }
  assert.deepEqual(lugarFalhas, []);
});

// Aprendido pelo tipo de ser (teia): o nome do ser, sozinho, diz o papel? As plantas, as algas, os fungos e as bactérias dizem o
// papel pela própria definição; para os consumidores, o regime não chega para dizer a ordem em todas as teias.
// O nome do ser, sozinho, não pode dizer a ordem de consumo: as perguntas de papel só envolvem consumidores cuja ordem muda de teia para
// teia e os sorteios pesam-se por (ser, ordem). Quem aprende num lote «nome ⇒ ordem mais frequente» e o aplica noutro lote:
// ≤ 0,35 em escolha (dois seres) e ≤ 0,6 em V/F (nome + ordem afirmada).
test('teia: o nome do ser, sozinho, não diz a ordem de consumo (aprendido ≤ 0,35 em escolha; ≤ 0,6 em V/F)', () => {
  const nomeP = (p, x) => nomeDe(teiaDe(p), x);
  const ordemDe = (p, x) => papelDe(teiaDe(p), x);
  const treino = {};
  for (const p of lista('ecossistemas-teia', 1500, ['escolha'])) {
    if (p.contexto !== 'papel') continue;
    for (const x of p.dados.ids) { const t = (treino[nomeP(p, x)] = treino[nomeP(p, x)] || {}); const o = ordemDe(p, x); t[o] = (t[o] || 0) + 1; }
  }
  const f = molde('ecossistemas-teia', 'papel');
  let n = 0, a = 0;
  for (const p of lista('ecossistemas-teia', 1500, ['escolha'], 5001)) {
    if (p.contexto !== 'papel') continue;
    const palp = p.dados.ids.map((x) => { const t = treino[nomeP(p, x)] || {}; return Object.keys(t).sort((u, v) => t[v] - t[u])[0] || 'consumidor de 1.ª ordem'; });
    n++;
    a += p.opcoes[p.correta] === f(palp[0], palp[1]) ? 1 : 0;
  }
  assert.ok(n > 200, 'poucos itens: ' + n);
  const taxa = a / n;
  if (process.env.MOSTRAR_ADIVINHOS) console.log('teia, nome ⇒ ordem (escolha): ' + taxa.toFixed(3) + ' em ' + n);
  assert.ok(taxa <= 0.35, 'nome ⇒ ordem (escolha): ' + taxa.toFixed(3));
  // V/F: chave = nome + ordem afirmada
  const tv = {};
  const chave = (p) => nomeP(p, p.dados.id) + ' | ' + p.dados.afirma;
  for (const p of lista('ecossistemas-teia', 1500, ['vf'])) {
    if (p.contexto !== 'papel') continue;
    const t = (tv[chave(p)] = tv[chave(p)] || { v: 0, f: 0 });
    if (p.correta) t.v++; else t.f++;
  }
  let m = 0, b = 0;
  for (const p of lista('ecossistemas-teia', 1500, ['vf'], 5001)) {
    if (p.contexto !== 'papel') continue;
    const t = tv[chave(p)] || { v: 0, f: 0 };
    m++;
    b += t.v === t.f ? 0.5 : (t.v > t.f) === p.correta ? 1 : 0;
  }
  assert.ok(m > 200, 'poucos itens V/F: ' + m);
  if (process.env.MOSTRAR_ADIVINHOS) console.log('teia, nome + ordem afirmada (V/F): ' + (b / m).toFixed(3) + ' em ' + m);
  assert.ok(b / m <= 0.6, 'nome ⇒ V/F: ' + (b / m).toFixed(3));
});

// N4: nenhuma palavra do enunciado, sozinha, deixa adivinhar a resposta (palavras, números, unidades de 2 letras e bigramas).
const UNIDADES2 = new Set(['km', 'ma', 'ga', 'cm', 'mm', 'kg', 'ms', 'hz', 'um', 'nm']);
const termos = (t) => (t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').match(/[a-z0-9]+/g) || [])
  .filter((w) => /^\d+$/.test(w) || (w.length >= 3 ? !VAZIAS.has(w) : UNIDADES2.has(w)))
  .map((w) => (/^\d+$/.test(w) ? w : w.slice(0, 5)));
const tokens = (t) => { const s = termos(t); return new Set([...s, ...s.slice(1).map((w, i) => s[i] + ' ' + w)]); };
// Palavras excluídas, cada uma com a razão: são a própria definição do valor (o dado que decide).
const DEFINICAO = {
  'celulas-tipo': {
    quiti: 'a quitina é a parede dos fungos (definição da página): quem a descreve diz «de fungo»; é o dado que decide, não um truque',
    celul: 'a celulose é a parede das células vegetais (definição da página); «célula» também aparece em todos os enunciados, por isso só decide com «celulose»',
  },
  'conservacao-categoria': {
    perto: 'a descrição de «quase ameaçada» (perto de ser ameaçada) é o que o enunciado cita; ler a descrição e ligá-la à categoria é a tarefa',
    ameac: 'o mesmo: «ameaçada» faz parte da descrição citada de «quase ameaçada» (e do nome da categoria)',
    poder: 'o mesmo: «pode vir a sê-lo em breve» é a descrição de «quase ameaçada»',
    vir: 'o mesmo: «pode vir a sê-lo em breve» é a descrição de «quase ameaçada»',
    breve: 'o mesmo: «pode vir a sê-lo em breve» é a descrição de «quase ameaçada»',
  },
  'conservacao-estrategia': {
    parqu: 'um parque (área protegida) é o exemplo de conservação in situ da página (proteger no habitat); a palavra é o próprio dado',
    nacio: 'o mesmo: «Parque Nacional» é uma área protegida, ou seja, conservação in situ',
    guard: 'guardar sementes ou plantas fora do habitat é a definição de conservação ex situ da página (bancos de sementes, jardins)',
    semen: 'o mesmo: um banco de sementes é o exemplo de conservação ex situ da página',
  },
};
test('nenhuma palavra do enunciado, sozinha, deixa adivinhar a resposta (escolha ≤ 0,35; V/F ≤ 0,6), fora as da definição', () => {
  const tabela = {};
  const falhas = [];
  for (const id of GRELHAS) {
    const d = G.obter(id);
    for (const ctx of G.contextosDe(d)) {
      const corpus = corpusDe(id, ctx);
      const por = Object.fromEntries(corpus.map((e) => [e.id, e]));
      const W = Object.fromEntries(corpus.map((e) => [e.id, tokens(e.texto)]));
      const valores = [...new Set(corpus.map((e) => e.certo))];
      const f = molde(id, ctx);
      const valoresDe = {};
      for (const a of valores) for (const b of valores) valoresDe[f(a, b)] = [a, b];
      const esc = lista(id, 1500, ['escolha']).filter((p) => p.contexto === ctx);
      const vf = lista(id, 1500, ['vf']).filter((p) => p.contexto === ctx);
      const possivel = (x, v) => v === por[x].certo || v === por[x].errado;
      const regras = [];
      for (const w of new Set(corpus.flatMap((e) => [...W[e.id]]))) {
        if (DEFINICAO[id] && w.split(' ').some((x) => x in DEFINICAO[id])) continue;
        for (const v of valores) regras.push([w, v, (x) => W[x].has(w) && possivel(x, v)]);
      }
      let pior = ['', '', 0, 0];
      for (const [w, v, decide] of regras) {
        let a = 0;
        for (const p of esc) {
          const dec = p.dados.ids.map((x) => (decide(x) ? v : null));
          const comp = p.opcoes.map((o, i) => (dec.every((dv, k) => dv === null || valoresDe[o][k] === dv) ? i : -1)).filter((i) => i >= 0);
          a += comp.length ? parte(p, comp) : 1 / p.opcoes.length;
        }
        let b = 0;
        for (const p of vf) b += decide(p.dados.id) ? ((p.dados.afirma === v) === p.correta ? 1 : 0) : 0.5;
        const ta = a / esc.length, tb = b / vf.length;
        if (Math.max(ta / 0.35, tb / 0.6) > Math.max(pior[2] / 0.35, pior[3] / 0.6)) pior = [w, v, ta, tb];
        if (ta > 0.35) falhas.push(id + ' [' + ctx + '] «' + w + '» ⇒ ' + v + ', escolha: ' + ta.toFixed(3));
        if (tb > 0.6) falhas.push(id + ' [' + ctx + '] «' + w + '» ⇒ ' + v + ', V/F: ' + tb.toFixed(3));
      }
      tabela[id + ' [' + ctx + ']'] = pior[0] ? '«' + pior[0] + '» ⇒ ' + pior[1] + ': ' + pior[2].toFixed(3) + ' / ' + pior[3].toFixed(3) : '—';
    }
  }
  if (process.env.MOSTRAR_ADIVINHOS) console.log('palavras: ' + JSON.stringify(tabela, null, 1));
  assert.ok(!falhas.length, falhas.join(String.fromCharCode(10)));
});

// Afirmações sobre biomoléculas (V/F com pares verdadeira/falsa): nenhum qualificador de um só lado, comprimentos parecidos,
// nenhuma palavra isolada diz se é verdadeira (≤ 0,6) e nenhum adivinho por tamanho ou por texto acerta mais de 0,6.
test('afirmações: sem qualificadores de um só lado, comprimentos parecidos e nenhuma palavra isolada decide (≤ 0,6)', () => {
  const QUALIF = /(?<!\p{L})(só|apenas|também|todos|todas|nenhum|nenhuma|mas|sempre|nunca)(?!\p{L})/u;
  for (const ctx of G.contextosDe(G.obter('biomoleculas-afirmacoes'))) {
    const c = corpusDe('biomoleculas-afirmacoes', ctx);
    for (const e of c) {
      assert.equal(QUALIF.test(e.certa), QUALIF.test(e.falsa), e.id + ': qualificador de um só lado');
      const r = e.certa.length / e.falsa.length;
      assert.ok(r >= 0.8 && r <= 1.25, e.id + ': ' + r.toFixed(2));
    }
    const ps = lista('biomoleculas-afirmacoes', 1600, ['vf']).filter((p) => p.contexto === ctx);
    const por = Object.fromEntries(c.map((e) => [e.id, e]));
    const T = (p) => tokens(p.correta ? por[p.dados.id].certa : por[p.dados.id].falsa);
    const palavrasT = new Set(ps.flatMap((p) => [...T(p)]));
    const falhas = [];
    for (const w of palavrasT) {
      const pcom = ps.filter((p) => T(p).has(w));
      const v = pcom.filter((p) => p.correta).length;
      const acerto = (Math.max(v, pcom.length - v) + 0.5 * (ps.length - pcom.length)) / ps.length;
      if (acerto > 0.6) falhas.push(ctx + ' «' + w + '»: ' + acerto.toFixed(3) + ' (' + pcom.length + ')');
    }
    assert.deepEqual(falhas, []);
    // tamanho do texto ⇒ verdadeira (mais longa que a mediana)
    const med = ps.map((p) => (p.correta ? por[p.dados.id].certa : por[p.dados.id].falsa).length).sort((a, b) => a - b)[Math.floor(ps.length / 2)];
    const acertoLen = ps.filter((p) => ((p.correta ? por[p.dados.id].certa : por[p.dados.id].falsa).length > med) === p.correta).length / ps.length;
    assert.ok(acertoLen <= 0.6 && 1 - acertoLen <= 0.6, ctx + ': ' + acertoLen.toFixed(3));
  }
});

test('V/F: «sempre verdadeiro», «sempre falso» e um adivinho que aprende pelo valor afirmado acertam ≤ 0,6', () => {
  for (const id of vfs()) {
    const d = G.obter(id);
    const ps = lista(id, Math.ceil(1600 / G.contextosDe(d).length), ['vf']);
    const v = ps.filter((p) => p.correta).length / ps.length;
    if (process.env.MOSTRAR_ADIVINHOS) console.log('V/F, ' + id + ': sempre verdadeiro ' + v.toFixed(3) + ', sempre falso ' + (1 - v).toFixed(3));
    assert.ok(v <= 0.6 && 1 - v <= 0.6, id + ': verdadeiras ' + v.toFixed(3));
    const chave = (p) => p.contexto + ' ' + JSON.stringify(p.dados.afirma);
    const treino = {};
    for (const p of lista(id, 1500, ['vf'])) { const t = (treino[chave(p)] = treino[chave(p)] || { v: 0, f: 0 }); if (p.correta) t.v++; else t.f++; }
    let acerto = 0;
    const teste = lista(id, 1500, ['vf'], 5001);
    for (const p of teste) {
      const t = treino[chave(p)] || { v: 0, f: 0 };
      acerto += t.v === t.f ? 0.5 : (t.v > t.f) === p.correta ? 1 : 0;
    }
    const taxa = acerto / teste.length;
    if (process.env.MOSTRAR_ADIVINHOS) console.log('V/F aprendido, ' + id + ': ' + taxa.toFixed(3));
    assert.ok(taxa <= 0.6, id + ' (aprendido pelo valor afirmado): ' + taxa.toFixed(3));
  }
});

// CODIGOS_ESCRITOS (no gerador) tem de ser exatamente os códigos que os geradores emitem e que o painel.test.js não apanharia sozinho
// (os que saem de tabelas e não aparecem escritos como «codigo: '…'» nem como chave com «_»): nem a mais (códigos mortos), nem a menos.
test('CODIGOS_ESCRITOS é igual aos códigos emitidos a partir das tabelas', () => {
  const raiz = path.join(__dirname, '..');
  const ficheiros = [];
  const percorre = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) percorre(p); else if (p.endsWith('.js')) ficheiros.push(p); } };
  percorre(path.join(raiz, 'js', 'geradores'));
  percorre(path.join(raiz, 'conteudos'));
  const proprio = path.join(raiz, 'js', 'geradores', 'bg', 'biodiversidade.js');
  const fonte = fs.readFileSync(proprio, 'utf8');
  const ini = fonte.indexOf('const CODIGOS_ESCRITOS = [');
  const fim = fonte.indexOf('];', ini);
  assert.ok(ini > 0 && fim > ini);
  const bloco = fonte.slice(ini, fim);
  const escritos = new Set([...bloco.matchAll(/\{ codigo: '([a-z0-9_]+)' \}/g)].map((m) => m[1]));
  const lidos = new Set();
  const le = (s) => {
    for (const m of s.matchAll(/codigo: ([^,}]+)/g)) for (const q of m[1].matchAll(/'([a-z0-9_]+)'/g)) lidos.add(q[1]);
    for (const m of s.matchAll(/^\s+([a-z][a-z0-9_]*): '/gm)) if (/_/.test(m[1])) lidos.add(m[1]);
  };
  for (const f of ficheiros) le(f === proprio ? fonte.slice(0, ini) + fonte.slice(fim) : fs.readFileSync(f, 'utf8'));
  const emitidos = new Set();
  for (const id of IDS) for (const p of itens(id, 800)) for (const e of p.errosTipicos) emitidos.add(e.codigo);
  const dasTabelas = [...emitidos].filter((c) => !lidos.has(c)).sort();
  assert.deepEqual([...escritos].sort(), dasTabelas);
});

test('nenhuma fonte alega uma consulta que não foi feita (sem «consultado em …»)', () => {
  const fonte = fs.readFileSync(path.join(__dirname, '..', 'js', 'geradores', 'bg', 'biodiversidade.js'), 'utf8');
  assert.ok(!/consultad[oa]s? em/.test(fonte));
  for (const id of ['conservacao-ameaca', 'conservacao-estrategia', 'conservacao-categoria']) for (const e of corpusDe(id)) assert.ok(!/consultad/.test(e.fonte), e.id);
  assert.ok(corpusDe('conservacao-ameaca').find((e) => e.id === 'bacalhau-terra-nova').fonte.startsWith('Fisheries and Oceans Canada'));
});
