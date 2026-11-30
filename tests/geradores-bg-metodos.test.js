// Geradores de Biologia e Geologia — Geologia, tema «Geologia e métodos» (js/geradores/bg/geologia-metodos.js).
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

const IDS = [
  'subsistemas-interacao', 'subsistemas-elemento', 'subsistemas-sistema',
  'ciclo-rochas-amostra', 'ciclo-rochas-processo', 'ciclo-rochas-arrefecimento',
  'raciocinio-tempo-corte', 'raciocinio-tempo-datacao', 'raciocinio-tempo-metodos', 'raciocinio-tempo-escala',
  'tectonica-limite', 'tectonica-expansao', 'tectonica-argumento',
];
const SUBTEMAS = ['subsistemas', 'ciclo-rochas', 'raciocinio-tempo', 'tectonica'];
const defs = () => G.todos().filter((d) => d.disciplina === 'bg' && d.tema === 'geologia-metodos');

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

// ------------------------------------------------------------------------------------------------ registo

test('regista os 13 geradores de Geologia e métodos, ≥ 3 por subtema, cada um com ≥ 2 formatos ou contextos', () => {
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
      for (const e of c) assert.ok(e.texto && e.certo !== undefined, id + ' ' + e.id + ': sem texto ou sem fonte de verdade');
    }
  }
  // os geradores de corpus são todos menos os dois numéricos
  assert.deepEqual(IDS.filter((id) => !G.obter(id).corpus), ['raciocinio-tempo-corte', 'raciocinio-tempo-datacao', 'tectonica-expansao']);
});

test('as situações usadas cobrem todo o corpus (2000 sementes)', () => {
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

// Texto da opção certa de cada gerador de duas situações, refeito a partir da fonte de verdade do corpus (campo certo).
const DUPLAS = {
  'subsistemas-elemento': { default: (a, b) => 'O primeiro é da ' + a + '; o segundo, da ' + b + '.' },
  'subsistemas-sistema': { default: (a, b) => 'O primeiro é ' + a + '; o segundo, ' + b + '.' },
  'ciclo-rochas-amostra': { default: (a, b) => 'A amostra 1 é um ' + a + '; a amostra 2, um ' + b + '.' },
  'ciclo-rochas-arrefecimento': {
    textura: (a, b) => 'A primeira é ' + a + '; a segunda, ' + b + '.',
    local: (a, b) => 'Na primeira, os cristais ' + a + '; na segunda, ' + b + '.',
  },
  'raciocinio-tempo-metodos': {
    fosseis: (a, b) => 'O primeiro é um fóssil de ' + a + '; o segundo, de ' + b + '.',
    datacao: (a, b) => 'A primeira pede datação ' + a + '; a segunda, ' + b + '.',
  },
  'tectonica-argumento': { teoria: (a, b) => 'A primeira é da ' + a + '; a segunda, da ' + b + '.' },
};

test('em 500 sementes, a resposta de cada gerador de corpus é a da fonte de verdade', () => {
  const NOME_PROC = {
    cristalizacao: 'Consolidação, com formação de cristais.', meteorizacao: 'Meteorização e erosão dos materiais.',
    diagenese: 'Diagénese: compactação e cimentação.', metamorfismo: 'Metamorfismo, no estado sólido.', fusao: 'Fusão, com passagem a estado líquido.',
  };
  for (const id of IDS) {
    const d = G.obter(id);
    if (!d.corpus && id !== 'raciocinio-tempo-corte') continue;
    for (const p of itens(id, 500)) {
      const ctx = p.contexto;
      if (p.formato === 'vf' && id !== 'raciocinio-tempo-corte') {
        const e = entrada(id, ctx, p.dados.id);
        assert.equal(p.correta, JSON.stringify(p.dados.afirma) === JSON.stringify(e.certo), id + ' ' + p.semente);
        continue;
      }
      if (p.formato === 'vf') {
        // corte: a afirmação diz [mais antigo, mais recente, princípio]; certa se coincidir com a relação direta do corte
        const corte = Geo.gerarCorte(M.aleatorio.criar(p.dados.sementeCorte));
        const [x, y, pr] = p.dados.afirma;
        const [a, b] = p.dados.pares[0];
        const rel = Geo.relacoesCorte(corte).filter((r) => (r[0] === a && r[1] === b) || (r[0] === b && r[1] === a));
        assert.equal(rel.length, 1);
        assert.equal(p.correta, rel[0][0] === x && rel[0][1] === y && rel[0][2] === pr, String(p.semente));
        // a afirmação é sempre coerente com os tipos (uma das duas relações possíveis desse par de tipos)
        const tipo = (id) => corte.elementos.find((e) => e.id === id).tipo;
        assert.equal(d.orientacoes[tipo(x) + '<' + tipo(y)], pr, 'afirmação incoerente com os tipos: ' + p.enunciado);
        continue;
      }
      const certa = p.opcoes[p.correta];
      if (DUPLAS[id] && (DUPLAS[id][ctx] || (DUPLAS[id].default && !(id === 'tectonica-argumento')))) {
        const f = DUPLAS[id][ctx] || DUPLAS[id].default;
        const [a, b] = p.dados.ids.map((x) => entrada(id, ctx, x).certo);
        const r = d.rotulos || {};
        assert.equal(certa, f(r[a] || a, r[b] || b), id + ' ' + ctx + ' ' + p.semente);
      } else if (id === 'subsistemas-interacao') {
        const e = entrada(id, ctx, p.dados.id);
        assert.equal(certa, 'A ' + e.certo[0] + ' e a ' + e.certo[1] + '.', p.semente + ': ' + e.id);
      } else if (id === 'ciclo-rochas-processo') {
        assert.equal(certa, NOME_PROC[entrada(id, ctx, p.dados.id).certo], String(p.semente));
      } else if (id === 'raciocinio-tempo-metodos' && ctx === 'atualismo') {
        assert.equal(certa, d.rotulos[entrada(id, ctx, p.dados.id).certo], String(p.semente));
      } else if (id === 'raciocinio-tempo-escala') {
        assert.equal(certa, 'No ' + entrada(id, ctx, p.dados.id).certo + '.', String(p.semente));
      } else if (id === 'tectonica-limite') {
        assert.equal(certa, d.rotulos[entrada(id, ctx, p.dados.id).certo], String(p.semente));
      } else if (id === 'tectonica-argumento' && ctx === 'wegener') {
        assert.equal(certa, 'Argumento ' + entrada(id, ctx, p.dados.id).certo + '.', String(p.semente));
      } else if (id === 'raciocinio-tempo-corte') {
        // a ordem e o princípio de cada par vêm do corte (Manual.geologia.ordemCorte e relacoesCorte)
        const corte = Geo.gerarCorte(M.aleatorio.criar(p.dados.sementeCorte));
        const { ordem } = Geo.ordemCorte(corte);
        const rot = (x) => corte.elementos.find((e) => e.id === x).rotulo;
        const tipo = (x) => corte.elementos.find((e) => e.id === x).tipo;
        const partes = p.dados.pares.map(([a, b]) => {
          const velho = ordem.indexOf(a) < ordem.indexOf(b) ? a : b;
          const novo = velho === a ? b : a;
          const rel = Geo.relacoesCorte(corte).find((r) => r[0] === velho && r[1] === novo);
          assert.ok(rel, 'relação direta');
          return rot(velho) + ' é mais antiga do que ' + rot(novo) + ' (' + d.rotulos[rel[2]] + ')';
        });
        assert.equal(certa, partes.join('; ') + '.', String(p.semente));
        // todas as opções são coerentes com os tipos: cada afirmação é uma das duas relações possíveis desse par de tipos
        const porLetra = {};
        for (const e of corte.elementos) porLetra[e.rotulo] = e.tipo;
        for (const o of p.opcoes) for (const m of o.matchAll(/([A-G]) é mais antiga do que ([A-G]) \((\S+)\)/g)) {
          const pr = Object.keys(d.rotulos).find((k) => d.rotulos[k] === m[3]);
          assert.equal(d.orientacoes[porLetra[m[1]] + '<' + porLetra[m[2]]], pr, 'opção incoerente com os tipos: ' + o);
        }
        void tipo;
      } else {
        assert.fail('gerador sem teste de fonte de verdade: ' + id + ' ' + ctx);
      }
    }
  }
});

test('nenhuma opção ou afirmação de texto é sempre certa ou sempre errada (1000 sementes)', () => {
  for (const id of IDS) {
    const d = G.obter(id);
    if (!d.corpus && id !== 'raciocinio-tempo-corte') continue;
    const visto = {};
    for (const p of itens(id, 1000)) {
      const marca = (t, v) => { const k = p.formato + ' ' + p.contexto + ': ' + t; (visto[k] = visto[k] || new Set()).add(v); };
      // nas opções de corte, as letras mudam: conta-se o padrão com os tipos dos elementos no lugar das letras
      const tapar = (t) => (id === 'raciocinio-tempo-corte' ? t.replace(/\b[A-G]\b/g, (l) => p.dados.tipos[l]) : t);
      // no corte, cada opção junta duas afirmações: conta-se cada afirmação (certa se for a da opção certa nesse par)
      if (p.formato === 'escolha' && id === 'raciocinio-tempo-corte') {
        const certas = p.opcoes[p.correta].replace(/\.$/, '').split('; ');
        p.opcoes.forEach((o) => o.replace(/\.$/, '').split('; ').forEach((a, k) => marca(tapar(a), a === certas[k])));
      } else if (p.formato === 'escolha') p.opcoes.forEach((o, i) => marca(tapar(o), i === p.correta));
    }
    for (const [k, v] of Object.entries(visto)) assert.equal(v.size, 2, id + ' ' + k);
  }
});

// ------------------------------------------------------------------------------------------------ numéricos

const SUP = { '¹': 1, '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6, '⁷': 7, '⁸': 8, '⁹': 9, '⁰': 0 };

test('datação: n inteiro de 1 a 5, t = n × meia-vida, sem ⁴⁰K nem ¹⁴C na razão filho/pai, idade ≤ idade da Terra', () => {
  const vistos = new Set();
  for (const p of itens('raciocinio-tempo-datacao', 500)) {
    const { par, n, contexto, unidade } = p.dados;
    assert.ok(Number.isInteger(n) && n >= 1 && n <= 5, 'n ' + n);
    assert.notEqual(par, 'Rb-87');
    if (contexto === 'razao') assert.ok(!['K-40', 'C-14'].includes(par), par);
    const anos = Geo.idadeRadiometrica(par, n);
    const v = unidade === 'Ma' ? anos / 1e6 : anos;
    assert.ok(Math.abs(p.resposta - v) < 1e-6, p.semente + ': ' + p.resposta + ' ≠ ' + v);
    assert.ok(anos / 1e6 <= D.escalaTempo[0].inicioMa, 'mais velha do que a Terra: ' + anos);
    assert.equal(p.esquema.id, 'bg-decaimento');
    assert.deepEqual(p.esquema.opcoes, { par, n });
    if (contexto === 'fracao') assert.ok(p.enunciado.includes('\\tfrac{1}{' + 2 ** n + '}'), p.enunciado);
    else assert.ok(p.enunciado.includes('razão filho/pai = ' + (2 ** n - 1)), p.enunciado);
    assert.ok(!/\\log|logaritm/i.test(JSON.stringify(p)));
    vistos.add(par + ' ' + contexto);
    const c = p.errosTipicos.map((e) => e.codigo);
    assert.ok(c.includes('usou_o_denominador_como_numero_de_meias_vidas'), String(p.semente));
    if (n >= 2) assert.ok(c.includes('dividiu_a_meia_vida_pelo_numero_de_meias_vidas'), String(p.semente));
    if (contexto === 'razao' && n >= 2) assert.ok(c.includes('usou_a_razao_filho_pai_como_numero_de_meias_vidas'), String(p.semente));
  }
  for (const x of ['C-14 fracao', 'K-40 fracao', 'U-235 fracao', 'U-235 razao', 'U-238 fracao', 'U-238 razao']) assert.ok(vistos.has(x), x);
});

test('datação: há uma amostra extraterrestre (meteorito ou rocha da Lua)', () => {
  let n = 0;
  for (const p of itens('raciocinio-tempo-datacao', 300)) if (/meteorito|Lua/.test(p.enunciado)) n++;
  assert.ok(n > 30, String(n));
});

test('expansão: taxas de 2 a 15 cm/ano; v = distância/idade com 1 km/Ma = 0,1 cm/ano; km/Ma ≠ cm/ano no item', () => {
  const [min, max] = D.expansao.cmPorAno;
  for (const p of itens('tectonica-expansao', 500)) {
    const d = p.dados;
    assert.ok(d.v >= min && d.v <= max / 2, 'um lado: ' + d.v);
    assert.ok(2 * d.v >= min && 2 * d.v <= max, 'abertura: ' + 2 * d.v);
    assert.ok(Number.isInteger(d.t) && d.t > 0 && d.t <= 180, 'idade ' + d.t);
    assert.ok(Math.abs(Geo.taxaExpansao(d.dist, d.t) - d.v) < 1e-9);
    const certo = d.contexto === 'taxa' ? d.v : d.contexto === 'abertura' ? 2 * d.v : d.t;
    assert.ok(Math.abs(p.resposta - certo) < 1e-9, d.contexto + ' ' + p.semente);
    const c = p.errosTipicos.map((e) => e.codigo);
    if (d.contexto === 'idade') assert.ok(c.includes('tratou_cm_por_ano_como_km_por_ma'));
    else assert.ok(c.includes('deu_km_por_ma_como_cm_por_ano'));
    for (const e of p.errosTipicos) assert.ok(Math.abs(e.valor - p.resposta) > p.tolerancia, e.codigo);
  }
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
    if (Math.abs(p.resposta) >= 1e4) assert.ok(p.toleranciaRelativa > 0 && p.tolerancia === undefined);
    // regra 7: nenhum erro típico perto de 0 (pelo menos 2 % da resposta)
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
  const corte = codigos('raciocinio-tempo-corte');
  for (const c of ['inverteu_o_principio_da_intersecao', 'inverteu_o_principio_da_inclusao', 'inverteu_o_principio_da_sobreposicao',
    'tomou_um_corte_por_sobreposicao', 'tomou_a_sobreposicao_por_um_corte', 'tomou_um_corte_por_inclusao', 'errou_as_duas_relacoes_de_idade',
    'rejeitou_uma_relacao_de_idade_correta']) assert.ok(corte.has(c), c);
  const dat = codigos('raciocinio-tempo-datacao');
  for (const c of ['usou_o_denominador_como_numero_de_meias_vidas', 'dividiu_a_meia_vida_pelo_numero_de_meias_vidas',
    'usou_a_razao_filho_pai_como_numero_de_meias_vidas', 'multiplicou_a_meia_vida_pela_fracao_de_pai']) assert.ok(dat.has(c), c);
  const exp = codigos('tectonica-expansao');
  for (const c of ['deu_km_por_ma_como_cm_por_ano', 'somou_os_dois_lados_da_dorsal', 'deu_a_velocidade_de_um_so_lado', 'tratou_cm_por_ano_como_km_por_ma']) assert.ok(exp.has(c), c);
  const arr = codigos('ciclo-rochas-arrefecimento');
  for (const c of ['intrusiva_como_extrusiva', 'extrusiva_como_intrusiva', 'trocou_intrusiva_com_extrusiva']) assert.ok(arr.has(c), c);
  assert.ok(codigos('subsistemas-elemento').has('atmosfera_como_biosfera'));
  assert.ok(codigos('raciocinio-tempo-metodos').has('trocou_fossil_de_idade_com_facies'));
});

test('cada código de erro emitido tem texto em EXCECOES e no snapshot', () => {
  const linhas = new Set(fs.readFileSync(path.join(__dirname, 'fixtures', 'erros-humanizados.txt'), 'utf8').split(/\r?\n/).map((l) => l.split(' → ')[0]));
  for (const id of IDS) for (const p of itens(id, 150)) for (const e of p.errosTipicos) {
    assert.ok(e.codigo in M.painel.EXCECOES, 'sem texto em EXCECOES: ' + e.codigo);
    assert.ok(linhas.has(e.codigo), 'sem linha no snapshot: ' + e.codigo);
  }
});

test('escolha: cada explicação de erro repete o texto exato da sua opção', () => {
  for (const id of escolhas()) for (const p of itens(id, 200, ['escolha'])) {
    // «Escolheste «texto da opção».» (sem o ponto final da opção, que fecha a frase depois das aspas)
    for (const e of p.errosTipicos) assert.ok(e.explicacao.includes('«' + p.opcoes[e.opcao].replace(/\.$/, '') + '»'), id + ' ' + e.codigo + ': «' + p.opcoes[e.opcao] + '» :: ' + e.explicacao);
  }
});

test('V/F: cada afirmação (verdadeira ou falsa) traz um erro típico de quem responde ao contrário', () => {
  for (const id of vfs()) for (const p of itens(id, 200, ['vf'])) {
    assert.ok(p.errosTipicos.length >= 1, id + ' ' + p.semente);
    if (p.correta) assert.match(p.errosTipicos[0].explicacao, /^Respondeste falso/, id);
  }
});

test('textos: sem NaN, undefined nem logaritmos; sem dois «dois pontos» na mesma frase', () => {
  const semFormulas = (t) => String(t).replace(/\$\$[\s\S]*?\$\$/g, 'F').replace(/\$[^$]*\$/g, 'F');
  for (const id of IDS) for (const p of itens(id, 60)) {
    const ts = [p.enunciado].concat(p.opcoes || [], p.resolucaoDetalhada.map((r) => r.porque + ' ' + (r.calculo || '')), p.errosTipicos.map((e) => e.explicacao), [p.verificacao.calculo]);
    for (const t of ts) {
      assert.ok(!/NaN|Infinity|undefined|\\log|logaritm/.test(String(t)), id + ': ' + t);
      for (const frase of semFormulas(t).split(/(?<=[.?!])\s+/)) assert.ok((frase.match(/:\s/g) || []).length < 2, id + ': ' + frase);
    }
  }
});

test('o corte do enunciado vai em bg-estratos no modo so-ver (sem revelar a ordem); o da resolução, no modo normal', () => {
  for (const p of itens('raciocinio-tempo-corte', 100)) {
    assert.deepEqual(p.figuraEnunciado, { id: 'bg-estratos', opcoes: { semente: p.dados.sementeCorte, modo: 'so-ver' } });
    assert.equal(p.esquema.id, 'bg-estratos');
    assert.equal(p.esquema.opcoes.semente, p.dados.sementeCorte);
  }
});

test('a biosfera é só o conjunto dos seres vivos (a mesma definição da página)', () => {
  for (const p of itens('subsistemas-elemento', 200)) {
    const t = JSON.stringify(p);
    assert.ok(!/biosfera[^.]*(inclui|é) (o solo|a água|o ar)/.test(t), t);
  }
  assert.match(JSON.stringify(G.obter('subsistemas-elemento').definicoes), /conjunto de todos os seres vivos/);
});

// ------------------------------------------------------------------------------------------------ adivinhos (regra 18)

// Opções em escolha: nenhuma se destaca pelo comprimento (0,8 a 1,25 da média das outras), nem por palavras de um lado só.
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

// Taxa de acerto de cada adivinho (empates entre k opções valem 1/k).
const parte = (p, idx) => (idx.includes(p.correta) ? 1 / idx.length : 0);
const extremos = (xs, f) => { const m = f(...xs); return xs.map((x, i) => (Math.abs(x - m) < 1e-9 ? i : -1)).filter((i) => i >= 0); };
const palavras = (t) => new Set(t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').match(/[a-z0-9]{3,}/g) || []);
// Palavras de conteúdo: ≥ 3 letras, sem acentos, sem palavras vazias, cortadas a 5 letras.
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
    const L = p.opcoes.map((o, i) => (i === fora ? Infinity : o.length));
    return parte(p, extremos(L, Math.min));
  },
  'sem a fora do padrão, a mais longa': (p) => {
    const f = foraDoPadrao(p); const fora = f.indexOf(Math.max(...f));
    const L = p.opcoes.map((o, i) => (i === fora ? -Infinity : o.length));
    return parte(p, extremos(L, Math.max));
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
  'números repetidos': (p) => {
    const ns = p.opcoes.map((o) => o.match(/\d+/g) || []);
    const sc = ns.map((n, i) => n.reduce((s, x) => s + ns.filter((m, j) => j !== i && m.includes(x)).length, 0));
    return parte(p, extremos(sc, Math.max));
  },
};

// Afirmações de uma opção do corte, com os tipos no lugar das letras: [[tipo do mais antigo, tipo do mais recente, princípio], …].
const afirmacoesCorte = (p, o) => [...o.matchAll(/([A-G]) é mais antiga do que ([A-G]) \((\S+)\)/g)].map((m) => [p.dados.tipos[m[1]], p.dados.tipos[m[2]], m[3]]);

// Regra de bolso de cada tema: o atalho que uma aluna usaria sem perceber o conceito (com acesso ao corpus do item).
const opcaoCom = (p, f) => parte(p, p.opcoes.map((o, i) => (f(o) ? i : -1)).filter((i) => i >= 0));
const REGRAS = {
  'subsistemas-interacao': { 'a geosfera entra sempre': (p) => opcaoCom(p, (o) => /geosfera/.test(o)) },
  'subsistemas-elemento': {
    'tudo o que vem de seres vivos é biosfera': (p) => {
      const [a, b] = p.dados.ids.map((x) => entrada('subsistemas-elemento', p.contexto, x));
      const escolha = (e) => ([e.certo, e.errado].includes('biosfera') ? 'biosfera' : null);
      return opcaoCom(p, (o) => [escolha(a), escolha(b)].every((s, k) => !s || o.split(';')[k].includes(s)));
    },
  },
  'subsistemas-sistema': {
    '«fechado», «tapado» ou «selado» no texto quer dizer sistema fechado': (p) => {
      const tipo = (x) => (/fechad|tapad|selad/.test(entrada('subsistemas-sistema', p.contexto, x).texto) ? 'fechado' : 'aberto');
      const [a, b] = p.dados.ids.map(tipo);
      return opcaoCom(p, (o) => o === 'O primeiro é ' + a + '; o segundo, ' + b + '.');
    },
    'um objeto fabricado é fechado e o que é natural é aberto': (p) => {
      const tipo = (x) => (entrada('subsistemas-sistema', p.contexto, x).fabricado ? 'fechado' : 'aberto');
      const [a, b] = p.dados.ids.map(tipo);
      return opcaoCom(p, (o) => o === 'O primeiro é ' + a + '; o segundo, ' + b + '.');
    },
  },
  'ciclo-rochas-amostra': {
    'efervescência é sempre calcário': (p) => {
      const [a, b] = p.dados.ids.map((x) => entrada('ciclo-rochas-amostra', p.contexto, x));
      const r = (e) => (/efervesc(ência|e)(?! com)|faz efervescência/.test(e.texto) && !/não faz efervescência/.test(e.texto) ? 'calcário' : null);
      return opcaoCom(p, (o) => [r(a), r(b)].every((s, k) => !s || o.split(';')[k].includes(s)));
    },
  },
  'ciclo-rochas-processo': {
    '«profundidade» é metamorfismo e «superfície» é meteorização': (p) => {
      const t = entrada('ciclo-rochas-processo', p.contexto, p.dados.id).texto;
      const r = /profundidade/.test(t) ? 'Metamorfismo' : /superfície/.test(t) ? 'Meteorização' : null;
      return r ? opcaoCom(p, (o) => o.startsWith(r)) : 1 / 4;
    },
  },
  'ciclo-rochas-arrefecimento': {
    'rocha escura é extrusiva (basalto) e clara é intrusiva (granito)': (p) => {
      if (p.contexto !== 'textura') return 1 / 4;
      const tipo = (x) => (/escur|negr/.test(entrada('ciclo-rochas-arrefecimento', 'textura', x).texto) ? 'extrusiva' : 'intrusiva');
      const [a, b] = p.dados.ids.map(tipo);
      return opcaoCom(p, (o) => o === 'A primeira é ' + a + '; a segunda, ' + b + '.');
    },
  },
  'raciocinio-tempo-corte': {
    'a falha ou a intrusão é sempre a mais recente': (p) => opcaoCom(p, (o) => afirmacoesCorte(p, o).every(([x, y]) => {
      const estr = (t) => t === 'falha' || t === 'intrusao';
      return estr(x) === estr(y) || estr(y);
    })),
    'a camada é sempre a mais recente': (p) => opcaoCom(p, (o) => afirmacoesCorte(p, o).every(([x, y]) => (x === 'camada') === (y === 'camada') || y === 'camada')),
  },
  'raciocinio-tempo-metodos': {
    'se há fósseis é datação relativa; se fala do ambiente é fóssil de fácies': (p) => {
      if (p.contexto === 'atualismo') return opcaoCom(p, (o) => /água/.test(o));
      const regra = p.contexto === 'datacao'
        ? (e) => (/fósse|trilobite|amonite|osso/.test(e.texto) ? 'relativa' : 'numérica')
        : (e) => (/mar|água|clima|ambiente|litora|costa/.test(e.texto) ? 'fácies' : 'idade');
      const [a, b] = p.dados.ids.map((x) => regra(entrada('raciocinio-tempo-metodos', p.contexto, x)));
      return opcaoCom(p, (o) => o === DUPLAS['raciocinio-tempo-metodos'][p.contexto](a, b));
    },
  },
  'raciocinio-tempo-escala': {
    'dinossauros e grandes animais no Mesozoico, «primeiros» no Paleozoico': (p) => {
      const t = entrada('raciocinio-tempo-escala', p.contexto, p.dados.id).texto;
      return opcaoCom(p, (o) => o === (/primeir/.test(t) ? 'No Paleozoico.' : 'No Mesozoico.'));
    },
  },
  'tectonica-limite': {
    'vulcões ou sismos é sempre subducção': (p) => opcaoCom(p, (o) => /subducção/.test(o)),
    'montanhas querem dizer colisão': (p) => {
      const t = entrada('tectonica-limite', p.contexto, p.dados.id).texto;
      return /montanha|cordilheira/.test(t) ? opcaoCom(p, (o) => /colisão/.test(o)) : 1 / 4;
    },
  },
  'tectonica-argumento': {
    'depósitos de glaciares e carvão são rochas (litológico); fósseis são da Deriva Continental': (p) => {
      if (p.contexto === 'wegener') {
        const t = entrada('tectonica-argumento', 'wegener', p.dados.id).texto;
        return /glaciar|carvão|estria/.test(t) ? opcaoCom(p, (o) => o === 'Argumento litológico.') : 1 / 4;
      }
      const r = (x) => (/fóssil|fósseis/.test(entrada('tectonica-argumento', 'teoria', x).texto) ? 'Deriva Continental' : 'Expansão dos Fundos Oceânicos');
      const [a, b] = p.dados.ids.map(r);
      return opcaoCom(p, (o) => o === 'A primeira é da ' + a + '; a segunda, da ' + b + '.');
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
      // também em cada contexto (≥ 800 sementes), com uma folga para o ruído da amostra mais pequena
      if (nCtx > 1) for (const c of G.contextosDe(d)) {
        const q = ps.filter((p) => p.contexto === c);
        const tc = q.reduce((s, p) => s + f(p), 0) / q.length;
        tabela[id][nome + ' [' + c + ']'] = Number(tc.toFixed(3));
        assert.ok(tc <= 0.37, id + ' ' + c + ', ' + nome + ': ' + tc.toFixed(3));
      }
    }
  }
  if (process.env.MOSTRAR_ADIVINHOS) console.log(JSON.stringify(tabela, null, 1));
});

// Corte: quem vê os tipos dos elementos (no enunciado ou na legenda) e o princípio de cada afirmação, mas não lê a figura.
// Aprende num lote que padrão (tipos e princípio de cada afirmação) costuma estar certo e aplica-o noutro.
test('corte: ver só os tipos dos elementos e os princípios não ajuda (escolha ≤ 0,35; vf ≤ 0,6)', () => {
  const padrao = (p, t) => afirmacoesCorte(p, t).map((a) => a.join(' ')).join(' | ');
  // escolha: a pontuação de cada opção é a frequência com que o seu padrão foi certo no treino
  const treino = {};
  for (const p of lista('raciocinio-tempo-corte', 2000, ['escolha'])) {
    p.opcoes.forEach((o, i) => {
      const k = padrao(p, o);
      const t = (treino[k] = treino[k] || { certo: 0, total: 0 });
      t.total++;
      if (i === p.correta) t.certo++;
    });
  }
  const teste = lista('raciocinio-tempo-corte', 2000, ['escolha'], 5001);
  let acerto = 0;
  for (const p of teste) {
    const sc = p.opcoes.map((o) => { const t = treino[padrao(p, o)]; return t ? t.certo / t.total : 0; });
    acerto += parte(p, extremos(sc, Math.max));
  }
  const taxa = acerto / teste.length;
  // V/F: pelo padrão da afirmação (tipos e princípio), o valor mais frequente no treino
  const treinoVf = {};
  const afirmVf = (p) => padrao(p, p.enunciado.split('. Pelo princípio da ')[1].replace(/^(\S+), ([A-G]) é mais antiga do que ([A-G])\.$/, '$2 é mais antiga do que $3 ($1)'));
  for (const p of lista('raciocinio-tempo-corte', 2000, ['vf'])) {
    const k = afirmVf(p);
    const t = (treinoVf[k] = treinoVf[k] || { v: 0, f: 0 });
    if (p.correta) t.v++; else t.f++;
  }
  const testeVf = lista('raciocinio-tempo-corte', 2000, ['vf'], 5001);
  let acertoVf = 0;
  for (const p of testeVf) {
    const t = treinoVf[afirmVf(p)] || { v: 0, f: 0 };
    const palpite = t.v === t.f ? null : t.v > t.f;
    acertoVf += palpite === null ? 0.5 : palpite === p.correta ? 1 : 0;
  }
  const taxaVf = acertoVf / testeVf.length;
  if (process.env.MOSTRAR_ADIVINHOS) console.log('corte pelos tipos: escolha ' + taxa.toFixed(3) + ', vf ' + taxaVf.toFixed(3));
  assert.ok(taxa <= 0.35, 'escolha: ' + taxa.toFixed(3));
  assert.ok(taxaVf <= 0.6, 'vf: ' + taxaVf.toFixed(3));
});

// Quem aprende, em 2000 sementes, que opção costuma estar certa em cada conjunto de opções (letras tapadas) e o aplica
// noutras 2000: não pode passar de 0,35.
test('escolha: decorar que opção está certa em cada conjunto de opções não ajuda (≤ 0,35)', () => {
  const tapar = (t) => t.replace(/\b[A-G]\b/g, 'X');
  for (const id of escolhas()) {
    const chaveDe = (p) => p.contexto + ' || ' + p.opcoes.map(tapar).sort().join(' | ');
    const treino = {};
    for (const p of lista(id, 1000, ['escolha'])) {
      const t = (treino[chaveDe(p)] = treino[chaveDe(p)] || {});
      const c = tapar(p.opcoes[p.correta]);
      t[c] = (t[c] || 0) + 1;
    }
    const teste = lista(id, 1000, ['escolha'], 5001);
    let certos = 0;
    for (const p of teste) {
      const t = treino[chaveDe(p)] || {};
      const palpite = Object.keys(t).sort((x, y) => t[y] - t[x])[0];
      // com as letras tapadas, duas opções podem ficar iguais: o palpite acerta 1/k
      if (palpite === tapar(p.opcoes[p.correta])) certos += 1 / p.opcoes.filter((o) => tapar(o) === palpite).length;
    }
    const taxa = certos / teste.length;
    if (process.env.MOSTRAR_ADIVINHOS) console.log('decorar conjuntos, ' + id + ': ' + taxa.toFixed(3));
    assert.ok(taxa <= 0.35, id + ': ' + taxa.toFixed(3));
  }
});

test('V/F: «sempre verdadeiro» e «sempre falso» acertam ≤ 0,6 (≥ 1500 sementes por gerador)', () => {
  for (const id of vfs()) {
    const d = G.obter(id);
    const ps = lista(id, Math.ceil(1600 / G.contextosDe(d).length), ['vf']);
    const v = ps.filter((p) => p.correta).length / ps.length;
    if (process.env.MOSTRAR_ADIVINHOS) console.log('V/F, ' + id + ': sempre verdadeiro ' + v.toFixed(3) + ', sempre falso ' + (1 - v).toFixed(3));
    assert.ok(v <= 0.6 && 1 - v <= 0.6, id + ': verdadeiras ' + v.toFixed(3));
  }
});
