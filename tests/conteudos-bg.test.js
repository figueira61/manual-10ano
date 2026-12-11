const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { carregar } = require('./ajuda.js');

const RAIZ = path.join(__dirname, '..');
const existeFicheiro = (c) => fs.existsSync(path.join(RAIZ, c));

// Temas de Biologia e Geologia já escritos e os seus subtemas (os 7 subtemas de Geologia).
const TEMAS = {
  'geologia-metodos': ['subsistemas', 'ciclo-rochas', 'raciocinio-tempo', 'tectonica'],
  geosfera: ['vulcanismo', 'sismologia', 'estrutura-interna'],
};

// Carrega como o validador (tools/validar-conteudos.js): núcleo, índice, cálculo de Geologia, ficheiros de tema e ae.js.
function carregarBg() {
  const ficheiros = ['js/nucleo.js', 'conteudos/indice.js', 'esquemas/bg/calculo-dados-geologia.js', 'esquemas/bg/calculo-geologia.js'];
  for (const t of Object.keys(TEMAS)) ficheiros.push('conteudos/bg/' + t + '.js');
  ficheiros.push('conteudos/bg/ae.js', 'js/painel.js');
  const Manual = carregar(...ficheiros);
  const disc = Manual.indice.find((d) => d.id === 'bg');
  const temas = Object.keys(TEMAS).map((t) => Manual.obterTema('bg', t));
  return { Manual, disc, temas };
}

function subtemas() {
  const { temas } = carregarBg();
  return temas.flatMap((t) => t.subtemas);
}

test('bg: o validador não dá erros com a disciplina forçada a disponível (temas já escritos)', () => {
  const { Manual, disc, temas } = carregarBg();
  assert.ok(temas.every(Boolean), 'falta um ficheiro de tema');
  delete require.cache[require.resolve('../tools/validar-conteudos.js')];
  const { validar } = require('../tools/validar-conteudos.js');
  const indice = [Object.assign({}, disc, { disponivel: true, temas: disc.temas.filter((t) => TEMAS[t.id]) })];
  const erros = validar({ indice, temas: { bg: temas }, ae: { bg: Manual.ae.bg.slice(0, 22) }, existeFicheiro });
  assert.deepEqual(erros, []);
});

test('bg: cada frase AE de Geologia está num subtema, e os subtemas seguem a ordem do índice', () => {
  const { Manual, disc, temas } = carregarBg();
  // todas as frases de Geologia das AE: 4 de «Geologia e métodos» e 18 de «Estrutura e dinâmica da geosfera»
  assert.ok(Array.isArray(Manual.ae.bg) && Manual.ae.bg.length === 22 + 16 + 15, 'frases AE: ' + (Manual.ae.bg || []).length);
  assert.equal(new Set(Manual.ae.bg).size, Manual.ae.bg.length, 'frases AE repetidas');
  const cobertas = new Set(temas.flatMap((t) => t.subtemas.flatMap((s) => s.ae)));
  for (const f of Manual.ae.bg.slice(0, 22)) assert.ok(cobertas.has(f), 'não coberta: ' + f);
  for (const f of cobertas) assert.ok(Manual.ae.bg.includes(f), 'frase de subtema fora de Manual.ae.bg: ' + f);
  for (const t of temas) {
    const doIndice = disc.temas.find((x) => x.id === t.id).subtemas.map((s) => s.id);
    assert.deepEqual(t.subtemas.map((s) => s.id), doIndice);
    assert.deepEqual(doIndice, TEMAS[t.id]);
  }
});

test('bg: as frases AE são as das AE de 2026 (cada palavra no texto oficial, pela mesma ordem)', () => {
  const { Manual } = carregarBg();
  const oficial = fs.readFileSync(path.join(RAIZ, 'docs/referencias/ae-bg-10-2026.txt'), 'utf8');
  const palavras = (s) => s.toLowerCase().match(/[a-zà-ÿ]{4,}/g) || [];
  const todas = palavras(oficial);
  for (const f of Manual.ae.bg) {
    let i = 0;
    for (const p of palavras(f)) {
      const j = todas.indexOf(p, i);
      assert.ok(j >= 0, '«' + p + '» de «' + f + '» não está no texto oficial (pela ordem)');
      i = j + 1;
    }
  }
});

test('bg: cada subtema tem ≥ 1 esquema ou figura que existe e 4–6 perguntas', () => {
  for (const s of subtemas()) {
    const esq = s.essencial.filter((b) => b.tipo === 'esquema');
    assert.ok(esq.length >= 1, s.id + ': sem esquema nem figura');
    for (const b of esq) {
      assert.ok(existeFicheiro('esquemas/bg/' + b.id + '.js'), s.id + ': ' + b.id + ' não existe');
      assert.ok(b.legenda && b.legenda.length > 20, s.id + ': ' + b.id + ' sem legenda');
    }
    assert.ok(s.quiz.length >= 4 && s.quiz.length <= 6, s.id + ': ' + s.quiz.length + ' perguntas');
  }
});

test('bg: cada opção errada e cada V/F tem o seu erro típico, com texto em EXCECOES', () => {
  const { Manual } = carregarBg();
  for (const s of subtemas()) {
    for (const p of s.quiz) {
      if (p.tipo === 'numerica') assert.ok(p.resolucao.length >= 1, p.id + ': sem resolução');
      else assert.ok(p.explicacao && p.explicacao.length > 20, p.id + ': sem explicação');
      const erros = p.errosTipicos || [];
      if (p.tipo === 'escolha') {
        const cobertas = new Set(erros.map((e) => e.opcao));
        p.opcoes.forEach((o, i) => { if (i !== p.correta) assert.ok(cobertas.has(i), p.id + ': opção sem erro típico: ' + o); });
      } else {
        assert.ok(erros.length >= 1, p.id + ': sem erro típico');
      }
      for (const e of erros) assert.ok(e.codigo in Manual.painel.EXCECOES, p.id + ': ' + e.codigo + ' sem texto em EXCECOES');
    }
  }
});

test('bg: as perguntas de escolha não se adivinham pela forma das opções', () => {
  const ps = subtemas().flatMap((s) => s.quiz).filter((p) => p.tipo === 'escolha');
  assert.ok(ps.length >= 10);
  const argmax = (xs) => xs.indexOf(Math.max(...xs));
  const argmin = (xs) => xs.indexOf(Math.min(...xs));
  const contem = (p) => p.opcoes.findIndex((o, i) => p.opcoes.some((x, j) => j !== i && o.includes(x.replace(/[.…]$/, ''))));
  // índices das opções por ordem de comprimento (empates pela ordem do ficheiro)
  const porComprimento = (p) => p.opcoes.map((o, i) => i).sort((a, b) => p.opcoes[a].length - p.opcoes[b].length || a - b);
  const palavras = (t) => new Set(t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').match(/[a-z0-9]{3,}/g) || []);
  // a opção que partilha mais palavras com as outras (a «mais parecida com todas»)
  const partilhadas = (p) => {
    const ps = p.opcoes.map(palavras);
    return argmax(ps.map((w, i) => ps.reduce((n, x, j) => n + (j === i ? 0 : [...w].filter((k) => x.has(k)).length), 0)));
  };
  // a opção cujo comprimento mais se afasta da média das outras (a «fora do padrão»)
  const desvio = (p) => {
    const L = p.opcoes.map((o) => o.length);
    return argmax(L.map((x, i) => { const r = L.filter((y, j) => j !== i); return Math.abs(x - r.reduce((a, b) => a + b, 0) / r.length); }));
  };
  const adivinhos = {
    'mais longa': (p) => argmax(p.opcoes.map((o) => o.length)),
    'mais curta': (p) => argmin(p.opcoes.map((o) => o.length)),
    'medoide (2.ª por comprimento)': (p) => porComprimento(p)[1],
    '3.ª por comprimento': (p) => porComprimento(p)[2],
    'comprimento mais afastado da média das outras': desvio,
    'sem a fora do padrão, a mais curta': (p) => porComprimento(p).filter((i) => i !== desvio(p))[0],
    'sem a fora do padrão, a mais longa': (p) => porComprimento(p).filter((i) => i !== desvio(p)).pop(),
    'a que contém outra': contem,
    'mais palavras partilhadas com as outras': partilhadas,
    primeira: () => 0,
    'última': (p) => p.opcoes.length - 1,
  };
  for (const [nome, f] of Object.entries(adivinhos)) {
    const taxa = ps.filter((p) => f(p) === p.correta).length / ps.length;
    assert.ok(taxa <= 0.35, nome + ': ' + taxa.toFixed(2));
  }
  // Medoide por palavras: a opção mais parecida com as outras (soma das semelhanças de Jaccard entre conjuntos de palavras);
  // num empate entre k opções, o adivinho acerta 1/k. Apanha a opção certa que é a «interseção» dos distratores.
  const jaccard = (a, b) => {
    const i = [...a].filter((k) => b.has(k)).length;
    const u = new Set([...a, ...b]).size;
    return u ? i / u : 0;
  };
  const acertoMedoide = (p) => {
    const W = p.opcoes.map(palavras);
    const sc = W.map((w, i) => W.reduce((n, x, j) => n + (j === i ? 0 : jaccard(w, x)), 0));
    const max = Math.max(...sc);
    const topo = sc.map((v, i) => i).filter((i) => sc[i] > max - 1e-9);
    return topo.includes(p.correta) ? 1 / topo.length : 0;
  };
  const taxaMedoide = ps.reduce((n, p) => n + acertoMedoide(p), 0) / ps.length;
  assert.ok(taxaMedoide <= 0.35, 'medoide por palavras (Jaccard): ' + taxaMedoide.toFixed(3));
});

// N2 da revisão final: o «eco do enunciado» (a opção que repete mais palavras do enunciado) não pode passar de 0,35.
// Quatro variantes: contagem ou Jaccard, com todas as palavras (≥ 3 letras) ou só as de conteúdo (sem palavras vazias,
// cortadas a 5 letras). Num empate entre k opções, o adivinho acerta 1/k.
test('bg: as perguntas de escolha não se adivinham pelo eco do enunciado (≤ 0,35)', () => {
  const ps = subtemas().flatMap((s) => s.quiz).filter((p) => p.tipo === 'escolha');
  const palavras = (t) => new Set(t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').match(/[a-z0-9]{3,}/g) || []);
  const VAZIAS = new Set(('que com dos das por para uma uns umas num numa nos nas aos sem mais muito pouco cada este esta esse essa isto '
    + 'qual quais como onde quando seu sua seus suas ele ela eles elas ser sao foi era ter tem tinha sobre entre ate desde pela pelo pelas '
    + 'pelos ainda tambem nao sim').split(' '));
  const conteudo = (t) => new Set([...palavras(t)].filter((w) => !VAZIAS.has(w)).map((w) => w.slice(0, 5)));
  const jaccard = (a, b) => { const i = [...a].filter((k) => b.has(k)).length; const u = new Set([...a, ...b]).size; return u ? i / u : 0; };
  const comuns = (a, b) => [...a].filter((k) => b.has(k)).length;
  const acerto = (sc, certa) => { const m = Math.max(...sc); const topo = sc.map((v, i) => i).filter((i) => sc[i] > m - 1e-9); return topo.includes(certa) ? 1 / topo.length : 0; };
  const variantes = {
    'contagem, todas as palavras': [palavras, comuns], 'contagem, palavras de conteúdo': [conteudo, comuns],
    'Jaccard, todas as palavras': [palavras, jaccard], 'Jaccard, palavras de conteúdo': [conteudo, jaccard],
  };
  for (const [nome, [w, f]] of Object.entries(variantes)) {
    const taxa = ps.reduce((n, p) => { const E = w(p.enunciado); return n + acerto(p.opcoes.map((o) => f(w(o), E)), p.correta); }, 0) / ps.length;
    assert.ok(taxa <= 0.35, 'eco do enunciado (' + nome + '): ' + taxa.toFixed(3));
  }
});

test('bg: as V/F não se adivinham respondendo sempre o mesmo (sempre falso e sempre verdadeiro ≤ 0,6)', () => {
  const vf = subtemas().flatMap((s) => s.quiz).filter((p) => p.tipo === 'vf');
  assert.ok(vf.length >= 5);
  const falsas = vf.filter((p) => p.correta === false).length / vf.length;
  const verdadeiras = vf.filter((p) => p.correta === true).length / vf.length;
  assert.ok(falsas <= 0.6, 'sempre falso: ' + falsas.toFixed(2));
  assert.ok(verdadeiras <= 0.6, 'sempre verdadeiro: ' + verdadeiras.toFixed(2));
});

test('bg: em cada pergunta de escolha, nenhuma opção se destaca pelo comprimento (0,8 a 1,25 da média das outras)', () => {
  for (const p of subtemas().flatMap((s) => s.quiz).filter((x) => x.tipo === 'escolha')) {
    const L = p.opcoes.map((o) => o.length);
    L.forEach((x, i) => {
      const outras = L.filter((y, j) => j !== i);
      const razao = x / (outras.reduce((a, b) => a + b, 0) / outras.length);
      assert.ok(razao >= 0.8 && razao <= 1.25, p.id + ' opção ' + i + ': ' + razao.toFixed(2) + ' (' + L.join(' ') + ')');
    });
  }
});

test('bg: datação só com meias-vidas inteiras, sem logaritmos e sem a razão ⁴⁰Ar/⁴⁰K', () => {
  const s = subtemas().find((x) => x.id === 'raciocinio-tempo');
  const txt = JSON.stringify(s);
  assert.ok(!/\\log|logaritm|\bln\b/i.test(txt), 'há logaritmos no texto');
  assert.ok(txt.includes('⁴⁰Ca'), 'falta dizer que o ⁴⁰K também dá ⁴⁰Ca');
  assert.ok(!/⁴⁰Ar\s*\/\s*⁴⁰K|Ar\/K/.test(txt), 'usa a razão ⁴⁰Ar/⁴⁰K');
  for (const b of s.essencial.filter((x) => x.tipo === 'esquema' && x.id === 'bg-decaimento')) {
    assert.ok(Number.isInteger(b.opcoes.n) && b.opcoes.n >= 1 && b.opcoes.n <= 5);
    assert.notEqual(b.opcoes.par, 'K-40');
  }
  // a escala do tempo: idades aproximadas e a nota da base do Cretácico (≈ 143 Ma na carta atual; ≈ 145 Ma em muitos manuais)
  assert.match(txt, /≈ 66 Ma/);
  assert.match(txt, /≈ 143 Ma/);
  assert.match(txt, /≈ 145 Ma/);
  // (os resultados dos exemplos e das perguntas numéricas são verificados pelo validador, com `verificar`)
});

test('bg: a biosfera tem uma só definição (o conjunto dos seres vivos), no texto e na figura', () => {
  const { Manual } = carregarBg();
  const s = subtemas().find((x) => x.id === 'subsistemas');
  assert.ok(!/locais onde vivem'|e os locais onde vivem/.test(JSON.stringify(s)), 'o quadro inclui os locais na biosfera');
  const fig = fs.readFileSync(path.join(RAIZ, 'esquemas/bg/fig-subsistemas.js'), 'utf8');
  assert.match(fig, /id: 'biosfera'[^\n]*O conjunto de todos os seres vivos/);
  assert.ok(Manual.painel);
});

test('bg: a atividade de identificação de rochas em amostras de mão está em ciclo-rochas, com as 10 rochas', () => {
  const s = subtemas().find((x) => x.id === 'ciclo-rochas');
  const quadros = s.essencial.filter((b) => b.tipo === 'quadro');
  const q = quadros.find((b) => b.linhas.some((l) => /granito/i.test(l[0])) && b.cabecalho.length >= 4);
  assert.ok(q, 'falta o quadro das amostras de mão');
  const rochas = ['granito', 'basalto', 'calcário', 'arenito', 'argilito', 'xisto', 'mármore', 'gnaisse', 'conglomerado', 'quartzito'];
  const nomes = q.linhas.map((l) => l[0].replace(/\*/g, '').toLowerCase());
  for (const r of rochas) assert.ok(nomes.some((n) => n.startsWith(r)), 'falta ' + r);
  assert.equal(q.linhas.length, rochas.length);
  for (const l of q.linhas) assert.ok(l.every((c) => typeof c === 'string' && c.trim().length > 0), l[0]);
});

test('bg: as frases AE da geosfera tratadas no Domínio 2 estão todas, pela ordem do texto oficial, no subtema certo', () => {
  const { Manual } = carregarBg();
  const s = Object.fromEntries(subtemas().map((x) => [x.id, x]));
  const esperado = [
    ['vulcanismo', 'Relacionar a composição de lavas'],
    ['vulcanismo', 'Distinguir, com exemplos, vulcanismo ativo'],
    ['vulcanismo', 'Localizar evidências de atividade vulcânica atual em Portugal'],
    ['vulcanismo', 'Planificar e realizar atividades laboratoriais de simulação'],
    ['sismologia', 'Caracterizar as ondas sísmicas de volume'],
    ['sismologia', 'Relacionar as características das ondas sísmicas, do substrato e do edificado'],
    ['sismologia', 'Compreender formas de avaliar os sismos'],
    ['sismologia', 'Interpretar sismogramas simplificados'],
    ['estrutura-interna', 'Interpretar dados de propagação de ondas sísmicas'],
    ['estrutura-interna', 'Relacionar a existência de zonas de sombra'],
    ['sismologia', 'Analisar dados de vulcanismo e sismicidade em Portugal'],
    ['estrutura-interna', 'Distinguir métodos diretos e indiretos'],
    ['estrutura-interna', 'Interpretar modelos da estrutura interna da Terra'],
  ];
  const dominio2 = Manual.ae.bg.slice(9, 22);
  assert.equal(dominio2.length, esperado.length);
  esperado.forEach(([sub, inicio], i) => {
    assert.ok(dominio2[i].startsWith(inicio), 'frase ' + (i + 1) + ': ' + dominio2[i]);
    assert.ok(s[sub].ae.includes(dominio2[i]), sub + ' não tem: ' + dominio2[i]);
  });
});

test('bg: cada subtema da geosfera tem os seus esquemas e figuras', () => {
  const s = Object.fromEntries(subtemas().map((x) => [x.id, x]));
  const ids = (id) => s[id].essencial.filter((b) => b.tipo === 'esquema').map((b) => b.id);
  for (const id of ['fig-vulcao', 'bg-vulcao-lava']) assert.ok(ids('vulcanismo').includes(id), 'vulcanismo sem ' + id);
  for (const id of ['bg-ondas', 'bg-epicentro', 'bg-nomograma']) assert.ok(ids('sismologia').includes(id), 'sismologia sem ' + id);
  for (const id of ['bg-sombra', 'fig-interior-terra', 'fig-interior-terra-fisico']) assert.ok(ids('estrutura-interna').includes(id), 'estrutura-interna sem ' + id);
});

test('bg: vulcanismo tem a interação lava/água e a simulação de uma erupção (procedimento, analogias, escalas)', () => {
  const s = subtemas().find((x) => x.id === 'vulcanismo');
  const txt = JSON.stringify(s.essencial);
  assert.match(txt, /hidromagmátic/);
  assert.match(txt, /surtseian/i);
  assert.match(txt, /Atividade prática: simular uma erupção/);
  assert.match(txt, /[Pp]rocedimento/);
  assert.match(txt, /[Aa]nalogias/);
  assert.match(txt, /escala temporal/);
  assert.match(txt, /escala espacial/);
  for (const t of ['ativo', 'adormecido', 'extinto', 'Açores', 'geotérmic', 'caldeira', 'fumarola', 'géiser']) assert.ok(txt.includes(t), 'falta ' + t);
});

test('bg: sismologia — substrato e edificado; epicentro pela dromocrónica e magnitude pelo nomograma, nunca misturados', () => {
  const s = subtemas().find((x) => x.id === 'sismologia');
  const txt = JSON.stringify(s);
  assert.match(txt, /substrato/);
  assert.match(txt, /edificado/);
  // a nota que diz que são dois gráficos diferentes
  assert.ok(s.essencial.some((b) => /dromocrónica/.test(b.texto || '') && /nomograma/.test(b.texto || '') && /dois gráficos diferentes/.test(b.texto || '')), 'falta a nota dos dois gráficos');
  // nenhuma pergunta (enunciado, opções, resolução, explicações) mistura os dois modelos
  for (const p of s.quiz) {
    const t = JSON.stringify(p);
    assert.ok(!(/dromocrónica|curva tempo–distância/.test(t) && /nomograma/.test(t)), p.id + ' mistura a dromocrónica com o nomograma');
  }
  // o epicentro usa S–P em minutos; a magnitude, S–P em segundos
  const bEp = s.essencial.find((b) => b.tipo === 'esquema' && b.id === 'bg-epicentro');
  const bNo = s.essencial.find((b) => b.tipo === 'esquema' && b.id === 'bg-nomograma');
  assert.match(bEp.legenda, /minutos/);
  assert.match(bNo.legenda, /segundos/);
});

test('bg: geosfera sem logaritmos nem a fórmula do nomograma; zona de sombra 103°–142° em distâncias epicentrais', () => {
  const geo = subtemas().filter((x) => TEMAS.geosfera.includes(x.id));
  const txt = JSON.stringify(geo);
  assert.ok(!/\\log|logaritm|log₁₀|log10|\bln\b|2,92|2\.92/i.test(txt), 'há logaritmos ou a fórmula do nomograma');
  const ei = JSON.stringify(geo.find((x) => x.id === 'estrutura-interna'));
  assert.match(ei, /103°/);
  assert.match(ei, /142°/);
  assert.match(ei, /distância epicentral/);
});

test('bg: na geosfera, a litosfera, a astenosfera e o magma não têm definições novas', () => {
  const geo = subtemas().filter((x) => TEMAS.geosfera.includes(x.id));
  for (const s of geo) {
    for (const b of s.essencial.filter((x) => x.tipo === 'definicao')) {
      assert.ok(!/^\*\*(Litosfera|Astenosfera|Magma)\*\*/.test(b.texto), s.id + ': redefine ' + b.texto.slice(0, 30));
    }
  }
});
