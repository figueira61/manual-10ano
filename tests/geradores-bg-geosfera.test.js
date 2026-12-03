// Geradores de Biologia e Geologia — Geologia, tema «Estrutura e dinâmica da geosfera» (js/geradores/bg/geosfera.js).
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
const Geo = M.geologia;
const D = M.dadosGeologia;
const TEM_ANO = /\b(1[5-9]\d\d|20\d\d)\b/;

const IDS = [
  'vulcanismo-lava', 'vulcanismo-estado', 'vulcanismo-contexto', 'vulcanismo-tipo',
  'sismologia-epicentro', 'sismologia-magnitude', 'sismologia-escala', 'sismologia-ondas',
  'estrutura-interna-descontinuidade', 'estrutura-interna-sombra', 'estrutura-interna-camada', 'estrutura-interna-metodo',
];
const SUBTEMAS = ['vulcanismo', 'sismologia', 'estrutura-interna'];
const defs = () => G.todos().filter((d) => d.disciplina === 'bg' && d.tema === 'geosfera');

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
const SEM_CORPUS = ['sismologia-epicentro', 'sismologia-magnitude', 'estrutura-interna-sombra'];

// ------------------------------------------------------------------------------------------------ registo

test('regista os 12 geradores da geosfera, ≥ 3 por subtema, cada um com ≥ 2 formatos ou contextos', () => {
  assert.deepEqual(defs().map((d) => d.id), IDS);
  for (const s of SUBTEMAS) assert.ok(defs().filter((d) => d.subtema === s).length >= 3, s);
  for (const d of defs()) {
    assert.equal(d.id, d.subtema + '-' + d.tipo);
    assert.ok(SUBTEMAS.includes(d.subtema), d.id);
    assert.ok(d.formatos.length >= 2 || G.contextosDe(d).length >= 2, d.id);
  }
});

for (const id of IDS) {
  test('gerador ' + id + ' passa a verificação (200 sementes)', () => {
    assert.deepEqual(verificar(G.obter(id), { sementes: 200 }), []);
  });
}

// ------------------------------------------------------------------------------------------------ corpus

test('cada corpus tem ≥ 10 situações por contexto, sem ids nem textos repetidos, e cada uma com a sua fonte de verdade', () => {
  for (const id of IDS) {
    const d = G.obter(id);
    if (!d.corpus) continue;
    for (const contexto of G.contextosDe(d)) {
      const c = corpusDe(id, contexto);
      assert.ok(Array.isArray(c) && c.length >= 10, id + ' ' + contexto + ': ' + (c && c.length));
      assert.equal(new Set(c.map((e) => e.id)).size, c.length, id + ' ' + contexto + ': ids repetidos');
      assert.equal(new Set(c.map((e) => e.texto)).size, c.length, id + ' ' + contexto + ': textos repetidos');
      // no vocabulário fixo (ondas) não há confusão única: as outras três ondas são todas oferecidas
      for (const e of c) assert.ok(e.texto && e.certo !== undefined && (id === 'sismologia-ondas' || (e.errado !== undefined && e.certo !== e.errado)), id + ' ' + e.id + ': sem texto ou sem fonte de verdade');
    }
  }
  assert.deepEqual(IDS.filter((id) => !G.obter(id).corpus), SEM_CORPUS);
});

test('os vulcões reais têm a fonte da composição e do contexto escrita no gerador', () => {
  for (const id of ['vulcanismo-lava', 'vulcanismo-estado', 'vulcanismo-contexto']) {
    const d = G.obter(id);
    for (const contexto of G.contextosDe(d)) {
      if (id === 'vulcanismo-lava' && contexto === 'silica') continue;
      for (const e of corpusDe(id, contexto)) assert.ok(typeof e.fonte === 'string' && e.fonte.length > 10, id + ' ' + e.id + ': sem fonte');
    }
  }
  // o corpus inclui os vulcões pedidos (spread pelos geradores de vulcanismo)
  const nomes = ['vulcanismo-lava', 'vulcanismo-estado', 'vulcanismo-contexto', 'vulcanismo-tipo']
    .flatMap((id) => G.contextosDe(G.obter(id)).flatMap((c) => corpusDe(id, c).map((e) => e.texto))).join(' | ');
  for (const v of ['Fogo', 'Capelinhos', 'Stromboli', 'Kilauea', 'Santa Helena', 'Vesúvio', 'Pinatubo', 'Etna', 'Eyjafjallajökull', 'Mauna Loa']) {
    assert.ok(nomes.includes(v), 'falta ' + v);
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

// ------------------------------------------------------------------------------------------------ fonte de verdade

const DUPLAS = {
  'vulcanismo-lava': {
    silica: (a, b) => 'A primeira dá uma atividade ' + a + '; a segunda, ' + b + '.',
    vulcao: (a, b, r) => 'O primeiro forma ' + r[a] + '; o segundo, ' + r[b] + '.',
  },
  'vulcanismo-estado': { default: (a, b) => 'O primeiro está ' + a + '; o segundo, ' + b + '.' },
  'vulcanismo-contexto': { default: (a, b, r) => 'O primeiro fica ' + r[a] + '; o segundo, ' + r[b] + '.' },
  'vulcanismo-tipo': { default: (a, b) => 'A primeira é vulcanismo ' + a + '; a segunda, ' + b + '.' },
  'sismologia-escala': { default: (a, b) => 'A primeira refere-se à ' + a + '; a segunda, à ' + b + '.' },
  'estrutura-interna-descontinuidade': { default: (a, b) => 'A primeira é a de ' + a + '; a segunda, a de ' + b + '.' },
  'estrutura-interna-camada': { default: (a, b, r) => 'A primeira é ' + r[a] + '; a segunda, ' + r[b] + '.' },
  'estrutura-interna-metodo': { default: (a, b) => 'A primeira é um método ' + a + '; a segunda, ' + b + '.' },
};

test('em 500 sementes, a resposta de cada gerador de escolha e V/F é a da fonte de verdade', () => {
  for (const id of escolhas()) {
    const d = G.obter(id);
    const r = d.rotulos || {};
    for (const p of itens(id, 500)) {
      const ctx = p.contexto;
      if (id === 'estrutura-interna-sombra') {
        // pela tabela de receção (Manual.geologia.recebeOndas), não pelo gerador
        const v = (a) => (Geo.recebeOndas(a)[ctx] ? 'chegam' : 'não chegam');
        if (p.formato === 'vf') {
          assert.equal(p.correta, v(p.dados.angulo) === p.dados.afirma, String(p.semente));
        } else {
          const [a, b] = p.dados.angulos.map(v);
          assert.equal(p.opcoes[p.correta], 'Na estação A, as ondas ' + ctx + ' diretas ' + a + '; na B, ' + b + '.', String(p.semente));
        }
        continue;
      }
      if (p.formato === 'vf') {
        const e = entrada(id, ctx, p.dados.id);
        assert.equal(p.correta, JSON.stringify(p.dados.afirma) === JSON.stringify(e.certo), id + ' ' + p.semente);
        continue;
      }
      const certa = p.opcoes[p.correta];
      if (id === 'sismologia-ondas') {
        assert.equal(certa, 'Ondas ' + entrada(id, ctx, p.dados.id).certo + '.', String(p.semente));
        continue;
      }
      const f = DUPLAS[id] && (DUPLAS[id][ctx] || DUPLAS[id].default);
      assert.ok(f, 'gerador sem teste de fonte de verdade: ' + id + ' ' + ctx);
      const [a, b] = p.dados.ids.map((x) => entrada(id, ctx, x).certo);
      assert.equal(certa, f(a, b, r), id + ' ' + ctx + ' ' + p.semente);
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

test('vulcões: as classes de estado seguem as definições da página (ativo = erupções com registos escritos)', () => {
  const c = G.obter('vulcanismo-estado').corpus;
  const por = (id) => c.find((e) => e.id === id);
  assert.equal(por('capelinhos').certo, 'ativo');
  assert.equal(por('pinatubo-1990').certo, 'adormecido');
  assert.equal(por('lisboa').certo, 'extinto');
  for (const e of c) {
    if (e.certo === 'ativo') assert.ok(e.registo, e.id);
    if (e.certo === 'adormecido') assert.ok(!e.registo && e.magma, e.id);
    if (e.certo === 'extinto') assert.ok(!e.registo && !e.magma, e.id);
  }
  // as definições do critério são as da página (conteudos/bg/geosfera.js)
  const p = G.gerar('vulcanismo-estado', 1, { formato: 'escolha' });
  assert.match(p.resolucaoDetalhada[0].porque, /registos escritos/);
});

// ------------------------------------------------------------------------------------------------ sismos: dois modelos que não se misturam

const r2 = (v) => Math.round(v * 100) / 100;

test('epicentro: S–P em minutos na dromocrónica, sem o nomograma; resposta ±2 %; ler o S–P com 0,1 min de erro fica dentro dos 2 %', () => {
  const vistos = new Set();
  for (const p of itens('sismologia-epicentro', 600)) {
    const sp = p.dados.spS / 60;
    assert.ok(sp >= 6.9 - 1e-9 && sp <= 10.8 + 1e-9, 'S–P ' + sp);
    assert.ok(Number.isInteger(p.dados.spS));
    const d = Geo.distanciaDeSP(r2(sp));
    assert.ok(Math.abs(p.resposta - d) <= 1, p.semente + ': ' + p.resposta + ' ≠ ' + d);
    assert.equal(p.toleranciaRelativa, 0.02);
    for (const delta of [-0.1, 0.1]) {
      const lida = Geo.distanciaDeSP(sp + delta);
      assert.ok(lida !== null && Math.abs(lida - p.resposta) <= 0.02 * p.resposta, 'S–P lido com ' + delta + ' min: ' + lida + ' vs ' + p.resposta);
    }
    assert.ok(!/nomograma|mm\b|amplitude/i.test(p.enunciado), p.enunciado);
    assert.match(p.enunciado, /min/);
    assert.equal(p.figuraEnunciado, undefined);
    // as linhas do quadro do enunciado são as da dromocrónica de Manual.dadosGeologia
    for (const m of p.enunciado.matchAll(/(\d+(?:,\d+)?) min a (\d+(?: \d{3})?) km/g)) {
      const km = Number(m[2].replace(' ', ''));
      assert.equal(m[1], Geo.spDeDistancia(km).toFixed(2).replace('.', ','), m[0]);
    }
    vistos.add(p.contexto);
  }
  assert.deepEqual([...vistos].sort(), ['horas', 'intervalo']);
});

test('magnitude: nomograma com S–P em segundos e A em mm (nunca a dromocrónica); leitura ±0,2; distratores a ≥ 0,3', () => {
  for (const p of itens('sismologia-magnitude', 600)) {
    assert.ok(!/dromocr|min\b|minuto/i.test(p.enunciado), p.enunciado);
    if (p.contexto === 'nomograma') {
      const { dt_s: dt, A_mm: a } = p.dados;
      assert.ok(Number.isInteger(dt) && dt >= 2 && dt <= D.nomograma.dtMax_s, 'Δt ' + dt);
      assert.ok(a > 0 && a <= 100, 'A ' + a);
      assert.ok(p.enunciado.includes(dt + ' s') && p.enunciado.includes(String(a).replace('.', ',') + ' mm'), p.enunciado);
      assert.equal(p.tolerancia, 0.2);
      assert.ok(Math.abs(p.resposta - Math.round(Geo.magnitudeNomograma(a, dt) * 10) / 10) < 1e-9);
      assert.deepEqual(p.figuraEnunciado, { id: 'bg-nomograma', opcoes: { A_mm: a, dt_s: dt, modo: 'so-ver' } });
      for (const e of p.errosTipicos) assert.ok(Math.abs(e.valor - p.resposta) >= 0.3 - 1e-9, e.codigo + ' ' + e.valor + ' vs ' + p.resposta);
    } else {
      const dM = p.dados.dM;
      assert.ok([1, 2, 3].includes(dM), 'ΔM ' + dM);
      assert.ok(Math.abs(p.dados.M2 - p.dados.M1 - dM) < 1e-9);
      const certo = p.contexto === 'amplitude' ? 10 ** dM : { 1: 32, 2: 1000, 3: 32000 }[dM];
      assert.ok(Math.abs(p.resposta - certo) < 1e-9, p.contexto + ' ' + dM);
      if (p.contexto === 'energia') assert.ok(Math.abs(Geo.razaoEnergia(dM) - p.resposta) <= p.toleranciaRelativa * p.resposta);
    }
  }
});

// Regra 5 no nomograma (N3 da revisão): a verificação lê a figura desenhada. Monta-se o bg-nomograma com o DOM falso e:
// 1) as marcas que o gerador usa (def.nomogramaDesenhado) são as da figura;
// 2) em cada item, a reta desenhada na figura corta a escala do meio, lida pelas marcas de M, a ≤ 0,2 da resposta.
test('nomograma: a verificação usa as marcas da figura desenhada, e a reta da figura dá a resposta (±0,2)', () => {
  // os itens geram-se antes de carregar o esquema, que monta um Manual novo; no fim repõe-se o Manual dos geradores
  const itensNomograma = lista('sismologia-magnitude', 150).filter((p) => p.contexto === 'nomograma');
  const N = G.obter('sismologia-magnitude').nomogramaDesenhado;
  const Manual0 = globalThis.Manual;
  const { carregar } = require('./ajuda.js');
  const { criarDocumento } = require('./dom-minimo.js');
  globalThis.window = { matchMedia: () => ({ matches: true, addEventListener() {}, removeEventListener() {} }) };
  globalThis.requestAnimationFrame = () => 1;
  globalThis.cancelAnimationFrame = () => {};
  globalThis.document = criarDocumento();
  const F = carregar('js/aleatorio.js', 'esquemas/bg/calculo-dados-geologia.js', 'esquemas/bg/calculo-geologia.js', 'js/nucleo.js',
    'esquemas/nucleo/controlos.js', 'esquemas/nucleo/figura.js', 'esquemas/bg/bg-nomograma.js');
  const montar = (opcoes) => { const el = document.createElement('div'); F.esquemas.obter('bg-nomograma').montar(el, opcoes); return el; };
  const linhas = (el, c) => Array.from(el.querySelectorAll('line')).filter((x) => x.classes.has(c));
  const marcas = (el, c) => linhas(el, c).map((x) => [Number(x.getAttribute('data-valor')), Number(x.getAttribute('y1'))]).sort((p, q) => p[0] - q[0]);
  const el0 = montar({ A_mm: 10, dt_s: 20 });
  assert.deepEqual(marcas(el0, 'tick-dt'), N.dt);
  assert.deepEqual(marcas(el0, 'tick-a'), N.A);
  assert.deepEqual(marcas(el0, 'tick-m'), N.M);
  assert.equal(Number(linhas(el0, 'tick-dt')[0].getAttribute('x2')), N.x.dt);
  assert.equal(Number(linhas(el0, 'tick-m')[0].getAttribute('x1')), N.x.M);
  assert.equal(Number(linhas(el0, 'tick-a')[0].getAttribute('x1')), N.x.A);
  let n = 0;
  for (const p of itensNomograma) {
    const el = montar({ A_mm: p.dados.A_mm, dt_s: p.dados.dt_s });
    const reta = Array.from(el.querySelectorAll('path')).find((x) => x.classes.has('reta-nomograma'));
    const v = reta.getAttribute('d').match(/-?\d+(?:\.\d+)?/g).map(Number);
    const [x1, y1, x2, y2] = v;
    const y = y1 + ((N.x.M - x1) * (y2 - y1)) / (x2 - x1);
    const mk = marcas(el, 'tick-m');
    const k = mk.findIndex((m) => m[1] <= y);
    assert.ok(k > 0, p.semente + ': a reta corta a escala do meio fora das marcas de M');
    const [m0, ya] = mk[k - 1], [, yb] = mk[k];
    const lido = m0 + (ya - y) / (ya - yb);
    assert.ok(Math.abs(lido - p.resposta) <= 0.2 + 1e-9, p.semente + ': figura ' + lido + ' vs ' + p.resposta);
    n++;
  }
  assert.ok(n >= 100, String(n));
  delete globalThis.window; delete globalThis.requestAnimationFrame; delete globalThis.cancelAnimationFrame; delete globalThis.document;
  globalThis.Manual = Manual0;
});

// N2 da revisão: «um ano no texto ⇒ primário» também no V/F (≤ 0,6).
test('vulcanismo-tipo: um ano no texto não diz se é primário (V/F ≤ 0,6)', () => {
  const ps = lista('vulcanismo-tipo', 1600, ['vf']);
  const taxa = ps.reduce((s, p) => {
    const ano = TEM_ANO.test(entrada('vulcanismo-tipo', null, p.dados.id).texto);
    const palpite = (p.dados.afirma === 'primário') === ano;
    return s + (palpite === p.correta ? 1 : 0);
  }, 0) / ps.length;
  if (process.env.MOSTRAR_ADIVINHOS) console.log('ano ⇒ primário, V/F: ' + taxa.toFixed(3));
  assert.ok(taxa <= 0.6, taxa.toFixed(3));
});

test('a fórmula do nomograma e os logaritmos nunca aparecem', () => {
  for (const id of IDS) for (const p of itens(id, 60)) {
    const t = JSON.stringify(p);
    assert.ok(!/\\log|logaritm|log10|2,92|2\{,\}92|ML =/.test(t), id + ': ' + t);
  }
});

// ------------------------------------------------------------------------------------------------ zonas de sombra

test('sombra: todos os ângulos a ≥ 2° de 103° e de 142°', () => {
  for (const p of itens('estrutura-interna-sombra', 1500)) {
    for (const a of p.dados.angulos || [p.dados.angulo]) {
      assert.ok(Number.isInteger(a) && a > 0 && a < 180, String(a));
      for (const lim of [D.sombra.P[0], D.sombra.P[1], D.sombra.S]) assert.ok(Math.abs(a - lim) >= 2, a + ' perto de ' + lim);
    }
    assert.equal(p.esquema.id, 'bg-sombra');
    assert.equal(p.figuraEnunciado, undefined);
  }
});

// ------------------------------------------------------------------------------------------------ numéricos

test('numéricos: cada explicação de erro diz o valor desse erro; uma resposta 0 nunca é um erro típico', () => {
  const textos = (v) => {
    const r = Math.round(v * 1000) / 1000;
    const s = String(r).replace('.', ',');
    return [s, s.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')];
  };
  for (const id of numericos()) for (const p of itens(id, 200)) {
    for (const e of p.errosTipicos) assert.ok(textos(e.valor).some((t) => e.explicacao.includes(t)), id + ' ' + e.codigo + ' ' + e.valor + ': ' + e.explicacao);
    assert.equal(M.aprendizagem.detetarErro(p, '0'), null);
    if (Math.abs(p.resposta) >= 1e4) assert.ok(p.toleranciaRelativa > 0 && p.tolerancia === undefined);
    for (const e of p.errosTipicos) assert.ok(Math.abs(e.valor) >= 0.02 * Math.abs(p.resposta), 'erro perto de 0: ' + e.codigo);
  }
});

// ------------------------------------------------------------------------------------------------ erros típicos

test('os erros típicos da spec aparecem quando os dados os produzem', () => {
  const codigos = (id) => {
    const s = new Set();
    for (const p of itens(id, 600)) p.errosTipicos.forEach((e) => s.add(e.codigo));
    return s;
  };
  const epi = codigos('sismologia-epicentro');
  for (const c of ['nao_interpolou', 'leu_minutos_e_segundos_como_decimal', 'subtraiu_os_segundos_ao_contrario']) assert.ok(epi.has(c), c);
  const mag = codigos('sismologia-magnitude');
  for (const c of ['trocou_as_escalas_do_nomograma', 'usou_o_fator_da_energia', 'multiplicou_10_pela_diferenca', 'usou_o_fator_da_amplitude', 'multiplicou_32_pela_diferenca']) assert.ok(mag.has(c), c);
  assert.ok(codigos('sismologia-ondas').has('trocou_ondas_p_com_s'));
  assert.ok(codigos('sismologia-escala').has('confundiu_intensidade_com_magnitude'));
  assert.ok(codigos('vulcanismo-lava').has('trocou_as_duas_lavas'));
  assert.ok(codigos('estrutura-interna-camada').has('confundiu_litosfera_com_crosta'));
  const sombra = codigos('estrutura-interna-sombra');
  for (const c of ['ignorou_a_zona_de_sombra', 'esqueceu_que_as_p_voltam_a_chegar', 'ondas_s_alem_da_sombra_das_s', 'negou_as_ondas_s_antes_da_sombra']) assert.ok(sombra.has(c), c);
});

test('cada código de erro emitido tem texto em EXCECOES e no snapshot; os códigos listados são todos emitidos', () => {
  const linhas = new Set(fs.readFileSync(path.join(__dirname, 'fixtures', 'erros-humanizados.txt'), 'utf8').split(/\r?\n/).map((l) => l.split(' → ')[0]));
  const emitidos = new Set();
  for (const id of IDS) for (const p of itens(id, 600)) for (const e of p.errosTipicos) {
    emitidos.add(e.codigo);
    assert.ok(e.codigo in M.painel.EXCECOES, 'sem texto em EXCECOES: ' + e.codigo);
    assert.ok(linhas.has(e.codigo), 'sem linha no snapshot: ' + e.codigo);
  }
  const listados = new Set(G.obter('vulcanismo-lava').codigos);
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

test('textos: sem NaN nem undefined; sem dois «dois pontos» na mesma frase; «1 minuto» no singular', () => {
  const semFormulas = (t) => String(t).replace(/\$\$[\s\S]*?\$\$/g, 'F').replace(/\$[^$]*\$/g, 'F');
  for (const id of IDS) for (const p of itens(id, 80)) {
    const ts = [p.enunciado].concat(p.opcoes || [], p.resolucaoDetalhada.map((r) => r.porque + ' ' + (r.calculo || '')), p.errosTipicos.map((e) => e.explicacao), [p.verificacao.calculo]);
    for (const t of ts) {
      assert.ok(!/NaN|Infinity|undefined/.test(String(t)), id + ': ' + t);
      assert.ok(!/\b1 (minutos|segundos|vezes|graus)\b/.test(String(t)), id + ': ' + t);
      for (const frase of semFormulas(t).split(/(?<=[.?!])\s+/)) assert.ok((frase.match(/:\s/g) || []).length < 2, id + ': ' + frase);
    }
  }
});

test('nenhuma figura do enunciado revela a resposta (só o nomograma, no modo so-ver)', () => {
  for (const id of IDS) for (const p of itens(id, 100)) {
    if (p.figuraEnunciado === undefined) continue;
    assert.equal(p.figuraEnunciado.id, 'bg-nomograma', id);
    assert.equal(p.figuraEnunciado.opcoes.modo, 'so-ver', id);
  }
});

// ------------------------------------------------------------------------------------------------ adivinhos (regra 18)

test('escolha: comprimentos de 0,8 a 1,25 da média das outras e nenhuma palavra qualificadora de um lado só', () => {
  const QUALIF = ['só', 'também', 'todos', 'todas', 'mas', 'nenhuma', 'nenhum', 'sempre', 'nunca', 'apenas'];
  for (const id of escolhas()) for (const p of itens(id, 300, ['escolha'])) {
    const L = p.opcoes.map((o) => o.length);
    L.forEach((x, i) => {
      const outras = L.filter((y, j) => j !== i);
      const r = x / (outras.reduce((a, b) => a + b, 0) / outras.length);
      assert.ok(r >= 0.8 && r <= 1.25, id + ' ' + p.contexto + ' ' + p.semente + ' opção ' + i + ': ' + r.toFixed(2) + ' ' + JSON.stringify(p.opcoes));
    });
    for (const w of QUALIF) {
      const re = new RegExp('(^|[^a-zà-ÿ])' + w + '([^a-zà-ÿ]|$)', 'i');
      const n = p.opcoes.filter((o) => re.test(o)).length;
      assert.ok(n === 0 || n === p.opcoes.length, id + ': «' + w + '» em ' + n + ' opções: ' + JSON.stringify(p.opcoes));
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
// Sem nenhuma opção que siga a regra, o palpite é ao acaso (1/4).
const opcaoCom = (p, f) => {
  const idx = p.opcoes.map((o, i) => (f(o) ? i : -1)).filter((i) => i >= 0);
  return idx.length ? parte(p, idx) : 1 / p.opcoes.length;
};
// Nos geradores de duas situações: o valor que a regra dá a cada situação e a opção que junta os dois.
const regraDupla = (id, regra) => (p) => {
  const d = G.obter(id);
  const f = DUPLAS[id][p.contexto] || DUPLAS[id].default;
  const [a, b] = p.dados.ids.map((x) => regra(entrada(id, p.contexto, x), p.contexto));
  const alvo = f(a, b, d.rotulos || {});
  if (p.opcoes.includes(alvo)) return opcaoCom(p, (o) => o === alvo);
  // o valor da regra não está entre as opções numa das situações: fica com as opções que acertam na outra
  const metade = (k) => (o) => o.split(';')[k] === alvo.split(';')[k];
  const idx = p.opcoes.map((o, i) => (metade(0)(o) || metade(1)(o) ? i : -1)).filter((i) => i >= 0);
  return idx.length ? parte(p, idx) : 1 / p.opcoes.length;
};
// Regras fixas da revisão final (I1 e I2): o valor que cada uma dá a uma situação. Entram nas REGRAS de escolha e no teste
// de V/F abaixo.
const PACIFICO = (e) => (e.lugar === 'Pacífico' ? 'subducção' : /leste de África/.test(e.texto) ? 'divergente' : 'ponto quente');
const KM = (e) => (/km/.test(e.texto) ? 'direto' : 'indireto');
const REGRAS = {
  'vulcanismo-lava': {
    'os vulcões são explosivos': (p) => opcaoCom(p, (o) => !/efusiva|escudo/.test(o)),
  },
  'vulcanismo-estado': {
    'fumarolas, gases ou nascentes ⇒ ativo; milhões de anos ⇒ extinto; o resto ⇒ adormecido': regraDupla('vulcanismo-estado', (e) => (
      /fumarol|gases|dióxido|nascente|géiser|termais/.test(e.texto) ? 'ativo' : /milhões/.test(e.texto) ? 'extinto' : 'adormecido')),
    // (As regras pelas datas e pelos «milhões de anos» do texto são a própria definição de ativo e de extinto: são matéria,
    // como diz a revisão da Task 8, e não entram aqui. O lugar mede-se no teste do adivinho de lugar.)
  },
  'vulcanismo-contexto': {
    'uma ilha no oceano é um ponto quente; lava rica em sílica é subducção': regraDupla('vulcanismo-contexto', (e) => (
      /sílica|explosiv/.test(e.texto) ? 'subducção' : /ilha|submarino/.test(e.texto) ? 'ponto quente' : 'divergente')),
    // I2 da revisão final: a regra geográfica de três partes
    'Pacífico ⇒ subducção; leste de África ⇒ divergente; o resto ⇒ ponto quente': regraDupla('vulcanismo-contexto', PACIFICO),
  },
  'vulcanismo-tipo': {
    'o que é lançado em jato é vulcanismo primário': regraDupla('vulcanismo-tipo', (e) => (/lança|jato/.test(e.texto) ? 'primário' : 'secundário')),
    // N2 da revisão: «um acontecimento datado é uma erupção»
    'o que tem um ano no texto é vulcanismo primário': regraDupla('vulcanismo-tipo', (e) => (TEM_ANO.test(e.texto) ? 'primário' : 'secundário')),
  },
  'sismologia-escala': {
    'o que tem números ou valores é magnitude': regraDupla('sismologia-escala', (e) => (/\d|valor|grau/.test(e.texto) ? 'magnitude' : 'intensidade')),
  },
  'sismologia-ondas': {
    'superfície ⇒ L; mais lentas ⇒ R; o resto ⇒ P': (p) => {
      const t = entrada('sismologia-ondas', p.contexto, p.dados.id).texto;
      const r = /superfície/.test(t) ? 'L' : /lent/.test(t) ? 'R' : 'P';
      return opcaoCom(p, (o) => o === 'Ondas ' + r + '.');
    },
  },
  'estrutura-interna-descontinuidade': {
    // troca de Gutenberg com Lehmann: «onde as S param é Lehmann; onde as P aceleram em profundidade é Gutenberg»
    'perto da superfície é Mohorovičić; as S param em Lehmann; as P aceleram em Gutenberg': regraDupla('estrutura-interna-descontinuidade', (e) => (
      e.prof < 100 ? 'Mohorovičić' : /deixam|param|abrand|cai/.test(e.texto) ? 'Lehmann' : 'Gutenberg')),
  },
  'estrutura-interna-sombra': {
    'P: para lá de 103° não chega nada; S: voltam a chegar depois de 142°, como as P': (p) => {
      const v = (a) => (p.contexto === 'P' ? (a > 103 ? 'não chegam' : 'chegam') : (a < 103 || a > 142 ? 'chegam' : 'não chegam'));
      const [a, b] = p.dados.angulos.map(v);
      return opcaoCom(p, (o) => o === 'Na estação A, as ondas ' + p.contexto + ' diretas ' + a + '; na B, ' + b + '.');
    },
    'as ondas P chegam a todo o lado (só as S têm sombra)': (p) => {
      if (p.contexto !== 'P') return 1 / 4;
      return opcaoCom(p, (o) => o === 'Na estação A, as ondas P diretas chegam; na B, chegam.');
    },
  },
  'estrutura-interna-camada': {
    'a camada rígida de fora é a crosta; plástica ou líquida é a astenosfera': regraDupla('estrutura-interna-camada', (e) => (
      /rígid/.test(e.texto) && !/pressão/.test(e.texto) ? 'crosta' : /plástic|líquid|fund/.test(e.texto) ? 'astenosfera' : 'mesosfera')),
  },
  'estrutura-interna-metodo': {
    'o que se faz numa mina, numa sondagem ou com rochas é direto': regraDupla('estrutura-interna-metodo', (e) => (/mina|sondagem|rocha|meteorito|lava/.test(e.texto) ? 'direto' : 'indireto')),
    // I1 da revisão final: «km ⇒ direto; senão, indireto»
    'uma profundidade em km ⇒ direto; senão, indireto': regraDupla('estrutura-interna-metodo', KM),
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
// confusões oferecidas) e o aplica noutro lote: não pode passar de 0,35. (Nas zonas de sombra, o conjunto de opções é
// sempre o mesmo em cada contexto; a zona de cada estação já é a própria matéria, por isso não entra na chave.)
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

// Revisão final (I1, I2): as mesmas regras fixas em V/F. «Verdadeiro» quando a afirmação diz o valor da regra.
test('V/F: «Pacífico ⇒ subducção…» e «km ⇒ direto; senão, indireto» acertam ≤ 0,6 (e ≤ 0,35 em escolha)', () => {
  for (const [id, regra] of [['vulcanismo-contexto', PACIFICO], ['estrutura-interna-metodo', KM]]) {
    const esc = lista(id, 1500, ['escolha']);
    const ta = esc.reduce((s, p) => s + regraDupla(id, regra)(p), 0) / esc.length;
    const vf = lista(id, 1500, ['vf']);
    const tb = vf.reduce((s, p) => s + ((p.dados.afirma === regra(entrada(id, p.contexto, p.dados.id))) === p.correta ? 1 : 0), 0) / vf.length;
    if (process.env.MOSTRAR_ADIVINHOS) console.log('regra fixa, ' + id + ': escolha ' + ta.toFixed(3) + ', V/F ' + tb.toFixed(3));
    assert.ok(ta <= 0.35, id + ' (escolha): ' + ta.toFixed(3));
    assert.ok(tb <= 0.6, id + ' (V/F): ' + tb.toFixed(3));
  }
});

// Adivinho de lugar (I3 da revisão): vê só a região de cada situação (Açores, Itália, EUA…), aprende num lote que valor
// costuma ser o certo em cada região e aplica-o noutro. No estado e no tipo o lugar não é matéria: ≤ 0,35 em escolha e
// ≤ 0,6 em V/F. Também as regras fixas «Açores ⇒ secundário» e «Açores ou Itália ⇒ ativo».
test('vulcanismo: ver só o lugar de cada situação não ajuda (escolha ≤ 0,35; V/F ≤ 0,6)', () => {
  for (const id of ['vulcanismo-estado', 'vulcanismo-tipo']) {
    const d = G.obter(id);
    const f = DUPLAS[id].default;
    const lugar = (x) => entrada(id, null, x).lugar;
    for (const e of corpusDe(id, null)) assert.ok(e.lugar, id + ' ' + e.id + ': sem lugar');
    // escolha: frequência de cada valor certo por lugar; a opção com mais pontos (produto das duas frequências)
    const freq = {};
    for (const p of lista(id, 1500, ['escolha'])) p.dados.ids.forEach((x) => {
      const t = (freq[lugar(x)] = freq[lugar(x)] || {});
      const v = entrada(id, null, x).certo;
      t[v] = (t[v] || 0) + 1;
    });
    const prob = (l, v) => { const t = freq[l] || {}; const n = Object.values(t).reduce((a, b) => a + b, 0); return n ? (t[v] || 0) / n : 0; };
    const valores = [...new Set(corpusDe(id, null).map((e) => e.certo))];
    let acerto = 0;
    const teste = lista(id, 1500, ['escolha'], 5001);
    for (const p of teste) {
      const [l1, l2] = p.dados.ids.map(lugar);
      const sc = p.opcoes.map((o) => {
        let melhor = 0;
        for (const a of valores) for (const b of valores) if (f(a, b, d.rotulos || {}) === o) melhor = Math.max(melhor, prob(l1, a) * prob(l2, b));
        return melhor;
      });
      acerto += parte(p, extremos(sc, Math.max));
    }
    const taxa = acerto / teste.length;
    // regra fixa de lugar
    const regra = id === 'vulcanismo-tipo'
      ? (x) => (lugar(x) === 'Açores' ? 'secundário' : 'primário')
      : (x) => (['Açores', 'Europa'].includes(lugar(x)) && /Açores|Itália/.test(entrada(id, null, x).texto) ? 'ativo' : 'adormecido');
    const fixa = teste.reduce((s, p) => {
      const [a, b] = p.dados.ids.map(regra);
      const alvo = f(a, b, d.rotulos || {});
      return s + (p.opcoes.includes(alvo) ? parte(p, [p.opcoes.indexOf(alvo)]) : 1 / p.opcoes.length);
    }, 0) / teste.length;
    // V/F: P(verdadeira | lugar, valor afirmado)
    const tv = {};
    const chave = (p) => lugar(p.dados.id) + ' ' + p.dados.afirma;
    for (const p of lista(id, 1500, ['vf'])) { const t = (tv[chave(p)] = tv[chave(p)] || { v: 0, f: 0 }); if (p.correta) t.v++; else t.f++; }
    const testeVf = lista(id, 1500, ['vf'], 5001);
    const taxaVf = testeVf.reduce((s, p) => { const t = tv[chave(p)] || { v: 0, f: 0 }; return s + (t.v === t.f ? 0.5 : (t.v > t.f) === p.correta ? 1 : 0); }, 0) / testeVf.length;
    if (process.env.MOSTRAR_ADIVINHOS) console.log('lugar, ' + id + ': escolha ' + taxa.toFixed(3) + ', regra fixa ' + fixa.toFixed(3) + ', V/F ' + taxaVf.toFixed(3));
    assert.ok(taxa <= 0.35, id + ' (lugar, escolha): ' + taxa.toFixed(3));
    assert.ok(fixa <= 0.35, id + ' (regra fixa de lugar): ' + fixa.toFixed(3));
    assert.ok(taxaVf <= 0.6, id + ' (lugar, V/F): ' + taxaVf.toFixed(3));
  }
});

// N4 da revisão: nenhuma palavra do enunciado, sozinha, deixa adivinhar a resposta. Para cada gerador de escolha e V/F com
// corpus, cada palavra de conteúdo dos textos das situações (≥ 3 letras, sem acentos, sem palavras vazias, cortada a 5
// letras) e cada valor v dá a regra «palavra presente ⇒ v». Numa situação com a palavra e em que v é uma das duas
// respostas oferecidas, a regra escolhe v; nas outras, escolhe ao acaso. Escolha: fica com as opções que batem nas
// situações decididas (ao acaso entre elas). V/F: «verdadeiro» se a afirmação disser v, senão ao acaso.
// Têm de dar ≤ 0,35 em escolha e ≤ 0,6 em V/F, menos as palavras que são a própria definição (lista abaixo, com o porquê).
// T4 da revisão final: além das palavras, entram os números («12», «1957»), as unidades de 2 letras (km, Ma, cm…) e os
// pares de termos seguidos (bigramas, depois de tirar as palavras vazias: «12 km», «placa pacif»). Um bigrama com uma palavra
// da definição fica de fora pela mesma razão que essa palavra (não há exclusões só de bigramas).
const UNIDADES2 = new Set(['km', 'ma', 'ga', 'cm', 'mm', 'kg', 'ms', 'hz']);
const termos = (t) => (t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').match(/[a-z0-9]+/g) || [])
  .filter((w) => /^\d+$/.test(w) || (w.length >= 3 ? !VAZIAS.has(w) : UNIDADES2.has(w)))
  .map((w) => (/^\d+$/.test(w) ? w : w.slice(0, 5)));
const tokens = (t) => { const s = termos(t); return new Set([...s, ...s.slice(1).map((w, i) => s[i] + ' ' + w)]); };
const DEFINICAO = {
  'vulcanismo-lava': {
    ricas: 'lava rica em sílica: é o dado que decide (ácida, viscosa)', pobre: 'lava pobre em sílica: é o dado que decide (básica, fluida)',
    basal: 'o basalto é a lava básica (a rocha é o dado)', dacit: 'o dacito é uma lava ácida (a rocha é o dado)', rioli: 'o riólito é uma lava ácida (a rocha é o dado)',
    muito: '«muito ricas em sílica»: o teor de sílica é o dado',
  },
  'vulcanismo-estado': {
    regis: 'ativo = erupções com registos escritos (definição da página)', escri: 'idem, «registada por escrito»',
    magma: 'extinto = sem magma por baixo; adormecido = com magma (definição)', milho: 'extinto = sem atividade há milhões de anos (definição)',
    baixo: '«sem magma por baixo» (definição de extinto)', nenhu: '«nenhuma erupção registada» (definição de adormecido)',
  },
  'vulcanismo-contexto': {
    meio: 'no meio da placa = interior de placa (definição de ponto quente)', antig: 'cadeia de ilhas cada vez mais antigas (rasto do ponto quente)',
    vez: 'idem, «cada vez mais antigas»', fim: 'idem, «no fim de uma cadeia»', cadei: 'idem, «uma cadeia de ilhas»',
    mergu: 'uma placa mergulha sob outra (definição de subducção)', fossa: 'a fossa é o sinal da subducção', afast: 'as placas afastam-se (definição de divergente)',
    rifte: 'o rifte é o sinal do limite divergente',
  },
  'vulcanismo-tipo': {
    agua: 'sai água quente (definição de secundário, página)', quent: 'idem, «água quente»', vapor: 'idem, vapor de água',
    lava: 'sai lava (definição de primário)', erupc: 'uma erupção lança material do magma (definição de primário)', jatos: 'os géiseres lançam jatos de água quente (definição de secundário)',
  },
  'sismologia-escala': {
    maxim: 'a magnitude calcula-se pela amplitude máxima (definição)', ampli: 'idem, a amplitude das ondas', energ: 'a magnitude mede a energia (definição)',
    efeit: 'a intensidade avalia os efeitos (definição)',
  },
  'sismologia-ondas': {
    horiz: 'L: oscilação horizontal (definição)', lado: 'L: de um lado para o outro (definição)', elips: 'R: elipses (definição)', verti: 'R: plano vertical (definição)',
    super: 'L e R são de superfície (definição)', solid: 'S: só nos sólidos (definição)', liqui: 'P atravessa líquidos; S não (definição)',
  },
  'estrutura-interna-descontinuidade': {
    deixa: 'Gutenberg: as S deixam de se propagar (definição)', propa: 'idem', acele: 'Lehmann e Moho: as ondas aceleram (definição)',
    solid: 'Lehmann: passa a meio sólido (definição)', liqui: 'Gutenberg: entra num meio líquido (definição)', centr: 'distância ao centro = a profundidade dada',
    2900: 'Gutenberg a ≈ 2900 km de profundidade (a profundidade é o dado que define a descontinuidade)',
    13: '≈ 13,7 km/s, as P na base do manto: o salto de 13,7 para 8,1 km/s define Gutenberg (dado)', 7: 'idem, o «7» de 13,7',
    6: '≈ 6 km/s, as P na crosta: o salto de 6 para 8,1 km/s define a Moho (dado)',
  },
  'estrutura-interna-camada': {
    rigid: 'litosfera e mesosfera rígidas (definição do modelo físico)', plast: 'astenosfera plástica (definição)', liqui: 'núcleo externo líquido (definição)',
    solid: 'núcleo interno sólido (definição)',
  },
  'estrutura-interna-metodo': {
    campo: 'campo gravítico ou magnético: medem-se propriedades físicas (método indireto)', medir: 'medir uma propriedade física (definição de indireto)',
  },
};
test('nenhuma palavra do enunciado, sozinha, deixa adivinhar a resposta (escolha ≤ 0,35; V/F ≤ 0,6), fora as da definição', () => {
  const ids = ['vulcanismo-lava', 'vulcanismo-estado', 'vulcanismo-contexto', 'vulcanismo-tipo', 'sismologia-escala', 'sismologia-ondas',
    'estrutura-interna-descontinuidade', 'estrutura-interna-camada', 'estrutura-interna-metodo'];
  const tabela = {};
  const falhas = [];
  for (const id of ids) {
    const d = G.obter(id);
    const r = d.rotulos || {};
    for (const ctx of G.contextosDe(d)) {
      const corpus = corpusDe(id, ctx);
      const por = Object.fromEntries(corpus.map((e) => [e.id, e]));
      const W = Object.fromEntries(corpus.map((e) => [e.id, tokens(e.texto)]));
      const valores = [...new Set(corpus.map((e) => e.certo))];
      const f = id !== 'sismologia-ondas' && (DUPLAS[id][ctx] || DUPLAS[id].default);
      // texto da opção → [valor da 1.ª situação, valor da 2.ª]
      const valoresDe = {};
      if (f) for (const a of valores) for (const b of valores) valoresDe[f(a, b, r)] = [a, b];
      const esc = lista(id, 1500, ['escolha']).filter((p) => p.contexto === ctx);
      const vf = lista(id, 1500, ['vf']).filter((p) => p.contexto === ctx);
      const possivel = (x, v) => id === 'sismologia-ondas' || v === por[x].certo || v === por[x].errado;
      const regras = [];
      for (const w of new Set(corpus.flatMap((e) => [...W[e.id]]))) {
        if (DEFINICAO[id] && w.split(' ').some((x) => x in DEFINICAO[id])) continue;
        for (const v of valores) regras.push([w, v, (x) => W[x].has(w) && possivel(x, v)]);
      }
      // a regra pedida pela revisão: «ilha(s) ⇒ subducção»
      if (id === 'vulcanismo-contexto') regras.push(['ilha(s)', 'subducção', (x) => /\bilhas?\b/.test(por[x].texto)]);
      let pior = ['', '', 0, 0];
      for (const [w, v, decide] of regras) {
        let a = 0;
        for (const p of esc) {
          if (!f) { a += decide(p.dados.id) ? (p.opcoes[p.correta] === 'Ondas ' + v + '.' ? 1 : 0) : 1 / p.opcoes.length; continue; }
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
  assert.deepEqual(falhas, []);
});

test('V/F: «sempre verdadeiro», «sempre falso» e um adivinho que aprende pelo valor afirmado acertam ≤ 0,6', () => {
  for (const id of vfs()) {
    const d = G.obter(id);
    const ps = lista(id, Math.ceil(1600 / G.contextosDe(d).length), ['vf']);
    const v = ps.filter((p) => p.correta).length / ps.length;
    if (process.env.MOSTRAR_ADIVINHOS) console.log('V/F, ' + id + ': sempre verdadeiro ' + v.toFixed(3) + ', sempre falso ' + (1 - v).toFixed(3));
    assert.ok(v <= 0.6 && 1 - v <= 0.6, id + ': verdadeiras ' + v.toFixed(3));
    // aprende P(verdadeira | contexto, valor afirmado) num lote e aplica-o noutro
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
