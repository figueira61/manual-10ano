const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { carregar } = require('./ajuda.js');

const RAIZ = path.join(__dirname, '..');
const existeFicheiro = (c) => fs.existsSync(path.join(RAIZ, c));

// Temas «Distribuição de matéria» (Domínio 5 do manual) e «Transformação e utilização de energia pelos seres vivos» (Domínio 6), já
// publicados no índice real; as 15 frases das AE são as últimas de Manual.ae.bg (a partir da posição 38).
const SUBTEMAS = [
  { id: 'tecidos-condutores', titulo: 'Plantas e tecidos condutores', palavras: ['plantas avasculares', 'plantas vasculares', 'tecidos condutores', 'xilema', 'floema', 'elementos de vaso', 'traqueídos', 'tubos crivosos', 'células de companhia', 'monocotiledóneas', 'dicotiledóneas'] },
  { id: 'transporte-plantas', titulo: 'Transporte nas plantas', palavras: ['pelos radiculares', 'seiva xilémica (bruta)', 'seiva floémica (elaborada)', 'pressão radicular', 'tensão-coesão-adesão', 'fluxo de massa', 'hipótese de Münch', 'fonte e dreno'] },
  { id: 'transporte-animais', titulo: 'Transporte nos animais', palavras: ['sistema aberto', 'sistema fechado', 'circulação simples', 'circulação dupla incompleta', 'circulação dupla completa', 'artérias', 'veias', 'capilares', 'sangue', 'linfa'] },
];

const SUBTEMAS_ENERGIA = [
  { id: 'respiracao-fermentacao', titulo: 'Respiração aeróbia e fermentação', palavras: ['anabolismo', 'catabolismo', 'glicólise', 'ciclo de Krebs', 'cadeia transportadora', 'fermentação alcoólica', 'fermentação lática', 'respiração aeróbia', 'fosforilação', 'ATP', 'mitocôndria'] },
  { id: 'trocas-plantas', titulo: 'Trocas gasosas nas plantas', palavras: ['estomas', 'células-guarda', 'células anexas', 'ostíolo', 'lentículas'] },
  { id: 'trocas-animais', titulo: 'Trocas gasosas nos animais', palavras: ['tegumento', 'traqueias', 'brânquias', 'pulmões', 'hematose'] },
];
const TITULO_ENERGIA = 'Transformação e utilização de energia pelos seres vivos';

function carregarTudo() {
  const Manual = carregar('js/nucleo.js', 'conteudos/indice.js', 'esquemas/bg/calculo-dados-geologia.js', 'esquemas/bg/calculo-geologia.js', 'conteudos/bg/geologia-metodos.js', 'conteudos/bg/geosfera.js',
    'esquemas/bg/calculo-dados-biologia.js', 'esquemas/bg/calculo-biologia.js',
    'conteudos/bg/biodiversidade.js', 'conteudos/bg/obtencao-materia.js', 'conteudos/bg/distribuicao-materia.js', 'conteudos/bg/energia.js', 'conteudos/bg/ae.js', 'js/painel.js');
  const tema = Manual.obterTema('bg', 'distribuicao-materia');
  const energia = Manual.obterTema('bg', 'energia');
  return { Manual, tema, energia };
}
const subtemas = () => carregarTudo().tema.subtemas;
const subtemasEnergia = () => carregarTudo().energia.subtemas;
const todosSub = () => { const c = carregarTudo(); return [...c.tema.subtemas, ...c.energia.subtemas]; };
const porId = () => Object.fromEntries(subtemas().map((s) => [s.id, s]));

// Início de cada uma das 15 frases das AE (7 de «Distribuição de matéria» e 8 de «Transformação e utilização de energia»).
const INICIOS = [
  'Localizar os tecidos condutores',
  'Caracterizar as diferentes células que constituem o xilema e o floema',
  'Interpretar dados experimentais sobre mecanismos de transporte em xilema e floema',
  'Explicar movimentos de fluidos nas plantas vasculares',
  'Planificar e executar atividades laboratoriais/experimentais relativas ao transporte nas plantas',
  'Relacionar características estruturais e funcionais de diferentes sistemas de transporte',
  'Interpretar dados sobre composição de fluidos circulantes',
  'Comparar os processos de fermentação',
  'Comparar fermentação e respiração aeróbia em termos do nível do balanço energético',
  'Interpretar dados experimentais relativos a fermentação e respiração aeróbia',
  'Relacionar a ultraestrutura de células procarióticas e eucarióticas',
  'Planificar e realizar atividades laboratoriais/experimentais sobre metabolismo',
  'Interpretar dados experimentais sobre mecanismos de abertura e fecho de estomas',
  'Observar estomas',
  'Relacionar a diversidade de estruturas respiratórias',
];

// Coluna da esquerda («o aluno deve ficar capaz de») das páginas 18–20 do texto oficial, com as linhas juntas: tira o nome do tema
// na margem, os cabeçalhos de página, o «§» e a coluna das ações estratégicas (separada por 2 ou mais espaços).
function oficialEsquerda() {
  const linhas = fs.readFileSync(path.join(RAIZ, 'docs/referencias/ae-bg-10-2026.txt'), 'utf8').replace(/\r/g, '').split('\n');
  const i0 = linhas.findIndex((l) => /localizar os tecidos condutores/.test(l));
  assert.ok(i0 > 0, 'não encontrei as páginas de Distribuição de matéria no texto oficial');
  const CABECALHO = /^(ORIENTADAS|PÁG[.]|APRENDIZAGENS|ORGANIZADOR|O aluno deve|ALUNOS|[(]Exemplos|Tema( |$))/;
  let t = '';
  // a janela acaba na linha da última frase das AE de Biologia (estruturas respiratórias), e não num número fixo de linhas
  const i1 = linhas.findIndex((l, i) => i > i0 && /às condições do meio em que vivem[.]?\s*$/.test(l) && /respiratórias|dos animais|adapta|vivem/.test(l) && linhas.slice(i0, i).some((x) => /estruturas respiratórias/.test(x)));
  assert.ok(i1 > i0, 'não encontrei o fim das AE de Biologia no texto oficial');
  for (const bruta of linhas.slice(i0, i1 + 1)) {
    if (CABECALHO.test(bruta.trim())) continue;
    const l = bruta.replace(/^\S.*?\s{2,}/, '').trim().replace(/\s{2,}.*$/, '').replace(/^§\s*/, '');
    if (!l) continue;
    t += (t === '' || t.endsWith('-') ? '' : ' ') + l;
  }
  return t.replace(/\s+/g, ' ');
}

test('distribuição de matéria: Manual.ae.bg.slice(38) tem as 15 frases, pela ordem do texto oficial, e o array à parte foi retirado', () => {
  const { Manual } = carregarTudo();
  const f = Manual.ae.bg.slice(38);
  assert.ok(Array.isArray(f) && f.length === 15, 'frases: ' + (f || []).length);
  assert.equal(new Set(f).size, 15);
  INICIOS.forEach((ini, i) => assert.ok(f[i].startsWith(ini), 'frase ' + (i + 1) + ': ' + f[i]));
  for (const x of f) assert.match(x, /^[A-ZÁÉÍÓÚÂÊÔÃÕÇ].*\.$/, 'maiúscula e ponto final: ' + x);
  assert.equal(Manual.ae.bg.length, 38 + 15);
  assert.equal(Manual.aeBgBiologia2, undefined, 'o array à parte foi retirado');
  for (const x of f) assert.ok(!Manual.ae.bg.slice(0, 38).includes(x), 'já estava nas 38 primeiras de Manual.ae.bg: ' + x);
});

test('distribuição de matéria: cada frase aparece no texto oficial (coluna da esquerda, linhas juntas)', () => {
  const { Manual } = carregarTudo();
  const oficial = oficialEsquerda();
  for (const f of Manual.ae.bg.slice(38)) {
    const procurada = f.replace(/\.$/, '').replace(/^./, (c) => c.toLowerCase()).replace(/\s+/g, ' ');
    assert.ok(oficial.includes(procurada), 'não está no texto oficial: ' + f);
  }
});

test('distribuição de matéria e energia: o validador não dá erros com o índice real e todas as frases de Manual.ae.bg', () => {
  const { Manual, tema, energia } = carregarTudo();
  assert.ok(tema, 'falta o ficheiro de tema');
  assert.ok(energia, 'falta o ficheiro do tema de energia');
  const disc = Manual.indice.find((d) => d.id === 'bg');
  assert.deepEqual(disc.temas.map((t) => t.id), ['geologia-metodos', 'geosfera', 'biodiversidade', 'obtencao-materia', 'distribuicao-materia', 'energia']);
  assert.deepEqual(disc.porFazer, []);
  assert.deepEqual(disc.temas.slice(4).map((t) => [t.id, t.titulo, t.subtemas.map((s) => [s.id, s.titulo, s.palavras])]),
    [['distribuicao-materia', 'Distribuição de matéria', SUBTEMAS.map((s) => [s.id, s.titulo, s.palavras])], ['energia', TITULO_ENERGIA, SUBTEMAS_ENERGIA.map((s) => [s.id, s.titulo, s.palavras])]].map(([i, t, ss]) => [i, t, ss]));
  delete require.cache[require.resolve('../tools/validar-conteudos.js')];
  const { validar } = require('../tools/validar-conteudos.js');
  const outros = ['geologia-metodos', 'geosfera', 'biodiversidade', 'obtencao-materia'].map((t) => Manual.obterTema('bg', t));
  const erros = validar({ indice: [disc], temas: { bg: [...outros, tema, energia] }, ae: { bg: Manual.ae.bg }, existeFicheiro });
  assert.deepEqual(erros, []);
  assert.equal(tema.id, 'distribuicao-materia');
  assert.equal(tema.titulo, 'Distribuição de matéria');
  assert.deepEqual(tema.subtemas.map((s) => [s.id, s.titulo]), SUBTEMAS.map((s) => [s.id, s.titulo]));
  assert.equal(energia.id, 'energia');
  assert.equal(energia.titulo, TITULO_ENERGIA);
  assert.deepEqual(energia.subtemas.map((s) => [s.id, s.titulo]), SUBTEMAS_ENERGIA.map((s) => [s.id, s.titulo]));
  assert.equal(tema.subtemas.length + energia.subtemas.length, 6, 'seis subtemas nos dois temas');
});

test('distribuição de matéria: cada frase AE está no subtema certo da spec §4, uma só vez', () => {
  const { Manual } = carregarTudo();
  const s = porId();
  const f = Manual.ae.bg.slice(38);
  assert.deepEqual(s['tecidos-condutores'].ae, [f[0], f[1]]);
  assert.deepEqual(s['transporte-plantas'].ae, [f[2], f[3], f[4]]);
  assert.deepEqual(s['transporte-animais'].ae, [f[5], f[6]]);
  const todas = subtemas().flatMap((x) => x.ae);
  assert.deepEqual(todas, f.slice(0, 7));
  // tema de energia: 5 + 2 + 1 (spec §4)
  const e = Object.fromEntries(subtemasEnergia().map((x) => [x.id, x]));
  assert.deepEqual(e['respiracao-fermentacao'].ae, f.slice(7, 12));
  assert.deepEqual(e['trocas-plantas'].ae, [f[12], f[13]]);
  assert.deepEqual(e['trocas-animais'].ae, [f[14]]);
  assert.deepEqual(subtemasEnergia().flatMap((x) => x.ae), f.slice(7));
  assert.deepEqual(todosSub().flatMap((x) => x.ae), f, 'as 15 frases, cada uma uma só vez, pela ordem do texto oficial');
});

test('distribuição de matéria: cada subtema tem ≥ 1 esquema ou figura que existe e 4–6 perguntas', () => {
  for (const s of todosSub()) {
    const esq = s.essencial.filter((b) => b.tipo === 'esquema');
    assert.ok(esq.length >= 1, s.id + ': sem esquema nem figura');
    for (const b of esq) {
      assert.ok(existeFicheiro('esquemas/bg/' + b.id + '.js'), s.id + ': ' + b.id + ' não existe');
      assert.ok(b.legenda && b.legenda.length > 20, s.id + ': ' + b.id + ' sem legenda');
    }
    assert.ok(s.quiz.length >= 4 && s.quiz.length <= 6, s.id + ': ' + s.quiz.length + ' perguntas');
    assert.ok(s.resumo.length >= 4, s.id + ': resumo curto');
    assert.ok(s.minutos > 0);
  }
});

test('distribuição de matéria: cada subtema tem os seus esquemas e figuras (spec §5)', () => {
  const s = porId();
  const ids = (id) => s[id].essencial.filter((b) => b.tipo === 'esquema').map((b) => b.id);
  for (const id of ['fig-xilema-floema', 'fig-raiz', 'fig-caule-dicotiledonea', 'fig-caule-monocotiledonea', 'fig-folha']) assert.ok(ids('tecidos-condutores').includes(id), 'tecidos-condutores sem ' + id);
  assert.ok(ids('transporte-plantas').includes('bg-seiva'));
  const seiva = s['transporte-plantas'].essencial.filter((b) => b.id === 'bg-seiva').map((b) => (b.opcoes || {}).separador || 'xilema');
  assert.ok(seiva.includes('xilema') && seiva.includes('floema'), 'bg-seiva: ' + seiva.join(','));
  assert.ok(ids('transporte-animais').includes('bg-circulacao'));
  for (const id of ['fig-coracao-peixe', 'fig-coracao-anfibio', 'fig-coracao-mamifero']) assert.ok(ids('transporte-animais').includes(id), 'transporte-animais sem ' + id);
  // os esquemas com opções pedem animais ou separadores que existem
  for (const b of s['transporte-animais'].essencial.filter((x) => x.id === 'bg-circulacao')) assert.ok(['peixe', 'anfibio', 'ave', 'mamifero'].includes(b.opcoes.animal));
});

test('distribuição de matéria: cada opção errada e cada V/F tem o seu erro típico, com texto em EXCECOES, e cada explicação repete a opção escolhida', () => {
  const { Manual } = carregarTudo();
  for (const s of todosSub()) {
    for (const p of s.quiz) {
      assert.ok(p.explicacao && p.explicacao.length > 20, p.id + ': sem explicação');
      const erros = p.errosTipicos || [];
      if (p.tipo === 'escolha') {
        const cobertas = new Set(erros.map((e) => e.opcao));
        p.opcoes.forEach((o, i) => { if (i !== p.correta) assert.ok(cobertas.has(i), p.id + ': opção sem erro típico: ' + o); });
        for (const e of erros) assert.ok(e.explicacao.includes(p.opcoes[e.opcao]), p.id + ': a explicação não repete a opção «' + p.opcoes[e.opcao] + '»');
      } else {
        assert.equal(p.tipo, 'vf');
        assert.ok(erros.length >= 1, p.id + ': sem erro típico');
      }
      for (const e of erros) assert.ok(e.codigo in Manual.painel.EXCECOES, p.id + ': ' + e.codigo + ' sem texto em EXCECOES');
    }
  }
});

test('distribuição de matéria: códigos de erro únicos no tema e que não repetem os de Geologia nem os da 4B', () => {
  const todos = subtemas().flatMap((s) => s.quiz.flatMap((p) => (p.errosTipicos || []).map((e) => e.codigo)));
  assert.ok(todos.length >= 20);
  // o mesmo erro de conceção (pressão radicular como força principal da subida) aparece em duas perguntas e tem um só código
  const repetidos = todos.filter((c, i) => todos.indexOf(c) !== i);
  assert.deepEqual([...new Set(repetidos)], ['pressao_radicular_como_forca_principal'], 'código repetido no tema');
  assert.ok(todos.every((c) => /^[a-z0-9_]+$/.test(c)));
  const outros = ['conteudos/bg/geologia-metodos.js', 'conteudos/bg/geosfera.js', 'conteudos/bg/biodiversidade.js', 'conteudos/bg/obtencao-materia.js']
    .map((f) => fs.readFileSync(path.join(RAIZ, f), 'utf8')).join('\n');
  for (const c of todos) assert.ok(!outros.includes("codigo: '" + c + "'"), 'código já usado: ' + c);
});

// ---------- as perguntas de escolha e V/F não se adivinham ----------
// os limites valem para as perguntas dos dois temas juntas e para as do tema de energia sozinhas
const ESCOPOS = ['todos', 'energia'];
const escolhas = (escopo = 'todos') => (escopo === 'energia' ? subtemasEnergia() : todosSub()).flatMap((s) => s.quiz).filter((p) => p.tipo === 'escolha');

for (const escopo of ESCOPOS) test('distribuição de matéria e energia [' + escopo + ']: as perguntas de escolha não se adivinham pela forma das opções (≤ 0,35)', () => {
  const ps = escolhas(escopo);
  assert.ok(ps.length >= 10, 'poucas perguntas de escolha: ' + ps.length);
  const argmax = (xs) => xs.indexOf(Math.max(...xs));
  const argmin = (xs) => xs.indexOf(Math.min(...xs));
  const contem = (p) => p.opcoes.findIndex((o, i) => p.opcoes.some((x, j) => j !== i && o.includes(x.replace(/[.…]$/, ''))));
  const porComprimento = (p) => p.opcoes.map((o, i) => i).sort((a, b) => p.opcoes[a].length - p.opcoes[b].length || a - b);
  const palavras = (t) => new Set(t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').match(/[a-z0-9]{3,}/g) || []);
  const partilhadas = (p) => {
    const w = p.opcoes.map(palavras);
    return argmax(w.map((a, i) => w.reduce((n, x, j) => n + (j === i ? 0 : [...a].filter((k) => x.has(k)).length), 0)));
  };
  const desvio = (p) => {
    const L = p.opcoes.map((o) => o.length);
    return argmax(L.map((x, i) => { const r = L.filter((y, j) => j !== i); return Math.abs(x - r.reduce((a, b) => a + b, 0) / r.length); }));
  };
  const adivinhos = {
    'mais longa': (p) => argmax(p.opcoes.map((o) => o.length)),
    'mais curta': (p) => argmin(p.opcoes.map((o) => o.length)),
    '2.ª por comprimento': (p) => porComprimento(p)[1],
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
  const jaccard = (a, b) => { const i = [...a].filter((k) => b.has(k)).length; const u = new Set([...a, ...b]).size; return u ? i / u : 0; };
  const acerto = (sc, certa) => { const m = Math.max(...sc); const topo = sc.map((v, i) => i).filter((i) => sc[i] > m - 1e-9); return topo.includes(certa) ? 1 / topo.length : 0; };
  const medoide = ps.reduce((n, p) => { const W = p.opcoes.map(palavras); return n + acerto(W.map((w, i) => W.reduce((s, x, j) => s + (j === i ? 0 : jaccard(w, x)), 0)), p.correta); }, 0) / ps.length;
  assert.ok(medoide <= 0.35, 'medoide por palavras (Jaccard): ' + medoide.toFixed(3));
});

for (const escopo of ESCOPOS) test('distribuição de matéria e energia [' + escopo + ']: as perguntas de escolha não se adivinham pelo eco do enunciado nem por qualificadores de um só lado (≤ 0,35)', () => {
  const ps = escolhas(escopo);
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
  const QUAL = /(?<!\p{L})(só|apenas|também|todos|nenhum|mas)(?!\p{L})/iu;
  const taxaQ = ps.reduce((n, p) => {
    const com = p.opcoes.map((o, i) => i).filter((i) => QUAL.test(p.opcoes[i]));
    return n + (com.length && com.length < p.opcoes.length && com.includes(p.correta) ? 1 / com.length : 0);
  }, 0) / ps.length;
  assert.ok(taxaQ <= 0.35, 'qualificadores de um só lado: ' + taxaQ.toFixed(3));
  // por pergunta, a opção certa nunca é a única a partilhar um radical de 5 letras com o enunciado
  for (const p of ps) {
    const E = conteudo(p.enunciado);
    const com = p.opcoes.map((o, i) => i).filter((i) => [...conteudo(p.opcoes[i])].some((k) => E.has(k)));
    assert.ok(!(com.length === 1 && com[0] === p.correta), p.id + ': só a opção certa repete o enunciado');
  }
});

test('distribuição de matéria: nenhuma opção se destaca pelo comprimento (0,8 a 1,25 da média das outras) e nenhuma contém outra', () => {
  for (const p of escolhas()) {
    const L = p.opcoes.map((o) => o.length);
    L.forEach((x, i) => {
      const outras = L.filter((y, j) => j !== i);
      const razao = x / (outras.reduce((a, b) => a + b, 0) / outras.length);
      assert.ok(razao >= 0.8 && razao <= 1.25, p.id + ' opção ' + i + ': ' + razao.toFixed(2) + ' (' + L.join(' ') + ')');
    });
    p.opcoes.forEach((o, i) => p.opcoes.forEach((x, j) => {
      if (i !== j) assert.ok(!o.includes(x.replace(/[.…]$/, '')), p.id + ': a opção ' + i + ' contém a ' + j);
    }));
  }
});

test('distribuição de matéria: as V/F não se adivinham respondendo sempre o mesmo (≤ 0,6)', () => {
  const vf = todosSub().flatMap((s) => s.quiz).filter((p) => p.tipo === 'vf');
  assert.ok(vf.length >= 8);
  assert.ok(vf.filter((p) => p.correta === false).length / vf.length <= 0.6);
  assert.ok(vf.filter((p) => p.correta === true).length / vf.length <= 0.6);
  const ve = subtemasEnergia().flatMap((s) => s.quiz).filter((p) => p.tipo === 'vf');
  assert.ok(ve.length >= 4);
  assert.ok(ve.filter((p) => p.correta === false).length / ve.length <= 0.6);
  assert.ok(ve.filter((p) => p.correta === true).length / ve.length <= 0.6);
});

// ---------- definições, valores e ciência ----------
const tudo = () => JSON.stringify(subtemas().map((s) => [s.essencial, s.resumo, s.quiz]));
const txt = (id) => JSON.stringify([porId()[id].essencial, porId()[id].resumo]);

test('distribuição de matéria: nomes fixos das seivas e das células, uma só definição', () => {
  const t = tudo();
  assert.ok(t.includes('seiva xilémica (bruta)') && t.includes('seiva floémica (elaborada)'));
  assert.ok(t.includes('células de companhia') || t.includes('célula de companhia'));
  // o nome do índice vem primeiro: nunca se escreve «seiva bruta» ou «seiva elaborada» sem o nome do índice antes
  for (const m of t.matchAll(/seiva (bruta|elaborada)/g)) assert.match(t.slice(Math.max(0, m.index - 12), m.index), /xilémica \(|floémica \(/, 'nome alternativo sem o do índice: ' + t.slice(m.index - 20, m.index + 20));
  // xilema: células mortas de parede lenhificada; floema: tubos crivosos vivos sem núcleo, com placas crivosas
  const tc = txt('tecidos-condutores');
  assert.match(tc, /elementos? de vaso/);
  assert.match(tc, /traqueídos?/);
  assert.match(tc, /células mortas/);
  assert.match(tc, /lenhificad/);
  assert.match(tc, /tubos? crivosos?[^"]{0,160}(vivas|vivo)[^"]{0,80}sem núcleo|sem núcleo[^"]{0,120}vivas/);
  assert.match(tc, /placas? crivosas?/);
  assert.match(tc, /fibras/);
  assert.match(tc, /parênquima/);
  // plantas avasculares (musgos), difusão e osmose de célula a célula
  assert.match(tc, /musgos/);
  assert.match(tc, /avasculares/);
  assert.match(tc, /célula a célula/);
  // localização
  assert.match(tc, /alternad/);
  assert.match(tc, /em anel/);
  assert.match(tc, /dispers/);
  assert.match(tc, /página superior/);
  for (const w of ['raiz', 'caule', 'folha', 'monocotiledóneas', 'dicotiledóneas']) assert.ok(tc.includes(w), 'falta ' + w);
});

test('distribuição de matéria: transporte nas plantas — absorção, pressão radicular com limites, tensão-coesão-adesão, solo seco', () => {
  const t = txt('transporte-plantas');
  for (const w of ['pelos radiculares', 'osmose', 'transporte ativo', 'exsudação', 'gutação', 'pressão radicular', 'tensão', 'coesão', 'adesão', 'transpiração', 'fluxo de massa', 'Münch', 'fonte', 'dreno', 'anel de Malpighi', 'afídios', 'corante']) assert.ok(t.includes(w), 'falta ' + w);
  // a osmose remete para «Membrana e transportes», com a mesma definição da 4B
  assert.match(t, /Membrana e transportes/);
  assert.ok(t.includes('difusão da água através da membrana, do meio com menos solutos para o meio com mais solutos'));
  // a mesma definição que a página da 4B
  const mem = fs.readFileSync(path.join(RAIZ, 'conteudos/bg/obtencao-materia.js'), 'utf8');
  assert.ok(mem.includes('difusão da água através da membrana, do meio com menos solutos para o meio com mais solutos'));
  // a pressão radicular só importa com transpiração baixa e solo húmido
  assert.match(t, /pressão radicular[^"]{0,300}(transpiração baixa|pouca transpiração)/);
  assert.match(t, /solo húmido/);
  assert.match(t, /não explica/);
  // solo seco: a tensão sobe e o fluxo para
  assert.match(t, /solo seco[^"]{0,200}tensão[^"]{0,120}(sobe|aumenta)[^"]{0,120}(fluxo|subida)[^"]{0,60}par/);
  // os iões entram por transporte ativo, a água por osmose
  assert.match(t, /iões[^"]{0,120}transporte ativo/);
  // Münch: carregamento ativo de sacarose na fonte, entrada de água por osmose, pressão, descarga no dreno
  assert.match(t, /sacarose[^"]{0,160}transporte ativo/);
  assert.match(t, /pressão[^"]{0,200}dreno/);
  // nunca um sentido universal para o floema
  assert.ok(!/(o floema|a seiva floémica (\(elaborada\) )?)(desce|sobe) sempre/i.test(t.replace(/não (desce|sobe) sempre/gi, '')), 'sentido universal do floema');
  assert.match(t, /depende[^"]{0,120}fonte[^"]{0,120}dreno/);
  assert.match(t, /folha adulta[^"]{0,40}raiz[^"]{0,60}desce/);
  assert.match(t, /folha adulta[^"]{0,40}gomo apical[^"]{0,60}sobe/);
  // as células do xilema estão mortas: a subida não gasta ATP no xilema
  assert.match(t, /mortas/);
});

test('distribuição de matéria: sentido do floema nos exemplos vem de Manual.biologia.sentidoFloema', () => {
  const { Manual } = carregarTudo();
  const B = Manual.biologia;
  assert.equal(B.sentidoFloema('folha-adulta', 'raiz'), 'desce');
  assert.equal(B.sentidoFloema('folha-adulta', 'gomo-apical'), 'sobe');
  assert.equal(B.sentidoFloema('tuberculo', 'gomo-apical'), 'sobe');
  const q = subtemas().flatMap((s) => s.essencial).filter((b) => b.tipo === 'quadro' && b.cabecalho.join(' ').includes('Dreno'));
  assert.equal(q.length, 1, 'falta o quadro fonte → dreno');
  const linhas = q[0].linhas.map((l) => l.join(' | ').replace(/\*/g, ''));
  assert.equal(linhas.length, 4);
  for (const [f, d] of [['folha-adulta', 'raiz'], ['folha-adulta', 'tuberculo'], ['folha-adulta', 'gomo-apical'], ['tuberculo', 'gomo-apical']]) {
    const s = B.sentidoFloema(f, d);
    const nome = (x) => ({ 'folha-adulta': 'folha adulta', tuberculo: 'tubérculo', raiz: 'raiz', 'gomo-apical': 'gomo apical' }[x]);
    assert.ok(linhas.some((l) => l.includes(nome(f)) && l.includes(nome(d)) && l.includes(s)), nome(f) + ' → ' + nome(d) + ' ' + s);
  }
});

test('distribuição de matéria: a atividade da subida da seiva (corante) e o modelo de Münch têm hipótese, variáveis e controlo', () => {
  const t = JSON.stringify(porId()['transporte-plantas'].essencial);
  for (const w of ['hipótese', 'variável independente', 'variável dependente', 'variáveis controladas', 'controlo', 'Procedimento', 'Resultados']) assert.match(t, new RegExp(w, 'i'), 'atividades sem ' + w);
  const ativ = porId()['transporte-plantas'].essencial.filter((b) => b.tipo === 'texto' && /^\*\*Atividade prática/.test(b.texto));
  assert.equal(ativ.length, 2, 'duas atividades: corante e modelo de Münch');
  assert.match(ativ[0].texto, /corante/);
  assert.match(ativ[1].texto, /Münch/);
  // cada atividade tem as suas secções
  const blocos = porId()['transporte-plantas'].essencial.filter((b) => b.tipo === 'texto').map((b) => b.texto);
  for (const palavra of ['corante', 'Münch']) {
    const i = blocos.findIndex((x) => /^\*\*Atividade prática/.test(x) && x.includes(palavra));
    const seguintes = blocos.slice(i, i + 6).join(' ');
    for (const w of ['Hipótese', 'variável independente', 'variável dependente', 'variáveis controladas', 'Controlo', 'Procedimento']) assert.ok(seguintes.includes(w), palavra + ': falta ' + w);
  }
});

test('distribuição de matéria: transporte nos animais — circulação, vasos, sangue e linfa', () => {
  const t = txt('transporte-animais');
  for (const w of ['hemolinfa', 'lacunas', 'sistema aberto', 'sistema fechado', 'minhoca', 'inseto', 'circulação simples', 'dupla incompleta', 'dupla completa', 'circulação pulmonar', 'circulação sistémica',
    'artérias', 'veias', 'válvulas', 'capilares', 'plasma', 'eritrócitos', 'leucócitos', 'plaquetas', 'linfa', 'vasos linfáticos', 'gânglios']) assert.ok(t.includes(w), 'falta ' + w);
  // peixe: 1 aurícula e 1 ventrículo, só sangue venoso no coração; anfíbio: 2 + 1 e mistura; ave e mamífero: 2 + 2
  assert.match(t, /peixe[^"]{0,200}uma aurícula[^"]{0,80}um ventrículo|1 aurícula \+ 1 ventrículo/);
  assert.match(t, /só sangue venoso/);
  assert.match(t, /anfíbio[^"]{0,200}duas aurículas[^"]{0,80}um ventrículo|2 aurículas \+ 1 ventrículo/);
  assert.match(t, /mistur/);
  assert.match(t, /pele[^"]{0,120}aurícula direita/);
  assert.match(t, /(ave|mamífero)[^"]{0,200}(duas aurículas[^"]{0,60}dois ventrículos|2 aurículas \+ 2 ventrículos)/);
  // a artéria pulmonar leva sangue venoso; nunca «as artérias levam sempre sangue arterial»
  assert.match(t, /artéria pulmonar[^"]{0,120}sangue venoso/);
  assert.ok(!/artérias levam sempre sangue arterial/i.test(tudo()));
  assert.ok(!/artérias[^"]{0,40}sempre[^"]{0,40}arterial/i.test(tudo().replace(/não[^"]{0,60}sempre[^"]{0,40}arterial/gi, '')), 'afirma que as artérias levam sempre sangue arterial');
  // minhoca: sistema fechado; os «corações» ficam como «por vezes chamados»
  assert.ok(!/minhoca[^"]{0,80}tem (cinco|cinco pares de|vários) corações/i.test(t));
  // eritrócitos: cada linha ou item diz o sexo e usa o intervalo certo
  assert.match(t, /Eritrócitos \(mulheres\)[^"]{0,160}4,0–5,0 milhões/);
  assert.match(t, /Eritrócitos \(homens\)[^"]{0,160}4,5–5,5 milhões/);
});

test('distribuição de matéria: valores do sangue de Manual.dadosBiologia e cada item com eritrócitos diz o sexo', () => {
  const { Manual } = carregarTudo();
  const S = Manual.dadosBiologia.sangue;
  const dec = (x) => String(x).replace('.', ',');
  const gama = (g) => dec(g[0].toFixed ? g[0].toFixed(1) : g[0]) + '–' + dec(g[1].toFixed ? g[1].toFixed(1) : g[1]);
  assert.equal(gama(S.eritrocitos.mulher), '4,0–5,0');
  assert.equal(gama(S.eritrocitos.homem), '4,5–5,5');
  const unidades = subtemas().flatMap((s) => [...s.essencial.map((b) => JSON.stringify(b)), ...s.quiz.map((p) => JSON.stringify(p))]);
  for (const u of unidades.filter((x) => /eritrócitos/i.test(x) && /milhões/.test(x))) {
    const m = /mulher/i.test(u);
    const h = /homens?(?!\w)/i.test(u.replace(/humano|homem-/gi, ''));
    assert.ok(m || h, 'eritrócitos com valores sem dizer o sexo: ' + u.slice(0, 120));
  }
  // os itens do quiz com eritrócitos não misturam os dois sexos como valor de comparação do mesmo caso
  const q = subtemas().flatMap((s) => s.quiz).filter((p) => /eritrócitos/i.test(p.enunciado) && /milhões/.test(p.enunciado));
  assert.ok(q.length >= 1, 'falta a pergunta de leitura de eritrócitos');
  for (const p of q) {
    assert.ok(/mulher/.test(p.enunciado) !== /homem/.test(p.enunciado), p.id + ': o enunciado diz um só sexo');
  }
  const t = txt('transporte-animais');
  assert.match(t, /55 %/);
  assert.match(t, /4000–11 000|4 000–11 000/);
  assert.match(t, /150 000–400 000/);
});

test('distribuição de matéria: curiosidades de uma só frase e terminologia das AE', () => {
  const todo = JSON.stringify(subtemas().map((s) => [s.essencial, s.resumo]));
  for (const sub of subtemas()) {
    const cur = sub.essencial.filter((x) => x.tipo === 'texto' && /^\*\*Curiosidade/.test(x.texto));
    assert.equal(cur.length, 1, sub.id + ': uma curiosidade');
    const corpo = cur[0].texto.replace(/^\*\*Curiosidade\.\*\*\s*/, '');
    assert.equal((corpo.match(/[.!?](\s|$)/g) || []).length, 1, sub.id + ': a curiosidade tem mais de uma frase');
  }
  for (const t of ['tecidos condutores', 'xilema', 'floema', 'monocotiledóneas', 'dicotiledóneas', 'pressão radicular', 'tensão', 'coesão', 'adesão', 'fluxo de massa',
    'sistema aberto', 'sistema fechado', 'circulação simples', 'dupla incompleta', 'dupla completa']) assert.ok(todo.includes(t), 'falta o termo ' + t);
  assert.ok(!/replicação|tradução|transcrição/i.test(todo));
  // a respiração e as trocas gasosas são de outros subtemas (Tasks 7+)
  assert.ok(!/ciclo de Krebs|fermentação/i.test(todo));
});

// ---------- valores só de Manual.dadosBiologia; um erro de conceção, um código; ordem das secções ----------
test('distribuição de matéria: todos os valores do sangue no tema são os de Manual.dadosBiologia.sangue (texto, quadros e perguntas)', () => {
  const { Manual } = carregarTudo();
  const S = Manual.dadosBiologia.sangue;
  const um = (x) => x.toFixed(1).replace('.', ',');
  const mil = (n) => (n >= 10000 ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : String(n));
  const permitidas = new Set([
    um(S.eritrocitos.mulher[0]) + '–' + um(S.eritrocitos.mulher[1]),
    um(S.eritrocitos.homem[0]) + '–' + um(S.eritrocitos.homem[1]),
    mil(S.leucocitos[0]) + '–' + mil(S.leucocitos[1]),
    mil(S.plaquetas[0]) + '–' + mil(S.plaquetas[1]),
  ]);
  const t = JSON.stringify(porId()['transporte-animais']);
  const intervalos = [...t.matchAll(/[0-9][0-9 ]*(?:,[0-9]+)?–[0-9][0-9 ]*(?:,[0-9]+)?/g)].map((m) => m[0].trim());
  assert.ok(intervalos.length >= 5, 'poucos intervalos encontrados: ' + intervalos.length);
  for (const r of intervalos) assert.ok(permitidas.has(r), 'intervalo que não vem de dadosBiologia: ' + r);
  // percentagens do plasma
  const pcts = [...t.matchAll(/([0-9]+) %/g)].map((m) => Number(m[1]));
  assert.deepEqual([...new Set(pcts)].sort((a, b) => a - b), [S.plasmaPct, S.plasmaAguaPct].sort((a, b) => a - b));
  assert.equal(S.plasmaAguaPct, 90);
  assert.match(Manual.dadosBiologia.fontes.sangue, /90 %/);
  // a pergunta de leitura de análises usa os intervalos dos dados, só de mulheres
  const q = porId()['transporte-animais'].quiz.find((p) => p.id === 'transporte-animais-q06');
  for (const r of [...permitidas].filter((x) => x !== um(S.eritrocitos.homem[0]) + '–' + um(S.eritrocitos.homem[1]))) assert.ok(q.enunciado.includes(r), 'q06 sem ' + r);
  assert.ok(!q.enunciado.includes(um(S.eritrocitos.homem[0])), 'q06 mistura o intervalo dos homens');
  // o caso do enunciado: eritrócitos abaixo do mínimo, leucócitos e plaquetas dentro, segundo Manual.biologia.foraDoNormal
  const nums = (g) => Number(g.replace(/ /g, '').replace(',', '.'));
  const e = q.enunciado.match(/eritrócitos deram ([0-9,]+) milhões/)[1];
  const l = q.enunciado.match(/leucócitos ([0-9 ]+) por/)[1];
  const p = q.enunciado.match(/plaquetas ([0-9 ]+) por/)[1];
  assert.equal(Manual.biologia.foraDoNormal('eritrocitos', nums(e), 'mulher'), 'baixo');
  assert.equal(Manual.biologia.foraDoNormal('leucocitos', nums(l)), 'normal');
  assert.equal(Manual.biologia.foraDoNormal('plaquetas', nums(p)), 'normal');
  assert.match(q.opcoes[q.correta], /^Os eritrócitos estão abaixo/);
  assert.match(q.enunciado, /mulher/);
  assert.ok(!/homem/.test(q.enunciado));
});

test('distribuição de matéria: um erro de conceção, um código (nenhum código novo repete um dos geradores ou de EXCECOES com outro nome de erro)', () => {
  const { Manual } = carregarTudo();
  const REUTILIZADOS = ['osmose_como_difusao_simples'].concat([
    // códigos das perguntas desta página que os geradores da Task 8 reutilizam de propósito (mesmo erro, mesmo nome)
    'elemento_de_vaso_como_tubo_crivoso',
    'elemento_de_vaso_como_fibra',
    'elemento_de_vaso_como_celula_de_companhia',
    'feixes_dispersos_como_dicotiledonea',
    'raiz_com_feixes_como_no_caule',
    'pressao_radicular_como_forca_principal',
    'corante_conduzido_pelo_floema',
    'floema_movido_pela_tensao_da_transpiracao',
    'floema_movido_pela_pressao_radicular',
    'floema_sempre_para_a_raiz',
    'trocou_fonte_com_dreno',
    'dupla_incompleta_como_circulacao_simples',
    'arteria_pulmonar_com_sangue_arterial',
    'inseto_com_sistema_fechado',
    'leucocitos_abaixo_do_normal_pelo_maximo',
    'todos_normais_por_olhar_so_o_maximo',
    'plaquetas_com_o_intervalo_dos_leucocitos',
  ]); // o primeiro (4B) é reutilizado de propósito: a água entra por osmose, não por difusão simples
  const todos = subtemas().flatMap((s) => s.quiz.flatMap((p) => (p.errosTipicos || []).map((e) => e.codigo)));
  const geradores = [];
  const pasta = path.join(RAIZ, 'js/geradores');
  const ler = (d) => fs.readdirSync(d, { withFileTypes: true }).forEach((x) => (x.isDirectory() ? ler(path.join(d, x.name)) : geradores.push(fs.readFileSync(path.join(d, x.name), 'utf8'))));
  ler(pasta);
  const fonteGeradores = geradores.join('\n');
  for (const c of todos) {
    if (REUTILIZADOS.includes(c)) { assert.ok(fonteGeradores.includes(c), 'reutilizado mas inexistente: ' + c); continue; }
    assert.ok(!fonteGeradores.includes(c), 'código já usado num gerador: ' + c);
  }
  // dois códigos novos nunca têm o mesmo texto em EXCECOES
  const textos = [...new Set(todos)].filter((c) => !REUTILIZADOS.includes(c)).map((c) => Manual.painel.EXCECOES[c]);
  assert.equal(new Set(textos).size, textos.length);
  // os dois erros de «pressão radicular» da subida da seiva são um só código
  const comPressao = [...new Set(todos)].filter((c) => /pressao_radicular/.test(c));
  assert.deepEqual(comPressao.sort(), ['coesao_como_pressao_radicular', 'floema_movido_pela_pressao_radicular', 'pressao_radicular_como_forca_principal']);
  assert.equal(todos.filter((c) => c === 'pressao_radicular_como_forca_principal').length, 2);
  assert.ok(!('subida_mais_rapida_por_pressao_radicular' in Manual.painel.EXCECOES));
  assert.ok(!(('floema_do_dreno_para_a_fonte') in Manual.painel.EXCECOES));
  // transporte-plantas-q01: um erro por opção (água por osmose, iões por transporte ativo)
  const q1 = porId()['transporte-plantas'].quiz.find((p) => p.id === 'transporte-plantas-q01');
  assert.deepEqual(q1.errosTipicos.map((e) => e.codigo).sort(), ['agua_por_transporte_ativo', 'ioes_por_osmose_sem_atp', 'osmose_como_difusao_simples']);
  assert.ok(q1.opcoes.every((o) => (o.match(/ por /g) || []).length <= 2));
});

test('distribuição de matéria: transporte-plantas segue o índice do manual (spec §9): raiz → xilema → floema → atividades, com as experiências depois da teoria', () => {
  const b = porId()['transporte-plantas'].essencial;
  const pos = (re) => b.findIndex((x) => x.tipo === 'texto' && re.test(x.texto));
  const posEsq = (id, sep) => b.findIndex((x) => x.id === id && (x.opcoes || {}).separador === sep);
  const ordem = [
    pos(/^[*][*]Absorção de água/),
    pos(/^[*][*]Pressão radicular/),
    pos(/^[*][*]Tensão-coesão-adesão/),
    posEsq('bg-seiva', 'xilema'),
    pos(/^[*][*]Seiva floémica \(elaborada\): fluxo de massa/),
    pos(/^[*][*]Os passos do fluxo de massa/),
    posEsq('bg-seiva', 'floema'),
    pos(/^[*][*]Experiências clássicas/),
    pos(/^[*][*]Atividade prática: subida da seiva xilémica com corante/),
    pos(/^[*][*]Atividade prática: modelo de Münch/),
  ];
  assert.ok(ordem.every((i) => i >= 0), 'falta uma secção: ' + ordem.join(','));
  assert.deepEqual([...ordem].sort((x, y) => x - y), ordem, 'secções fora de ordem: ' + ordem.join(','));
});

// =====================================================================================================================
// Tema «Transformação e utilização de energia pelos seres vivos» (`energia`): respiracao-fermentacao, trocas-plantas, trocas-animais
// =====================================================================================================================
const porIdE = () => Object.fromEntries(subtemasEnergia().map((s) => [s.id, s]));
const txtE = (id) => JSON.stringify([porIdE()[id].essencial, porIdE()[id].resumo]);
const tudoE = () => JSON.stringify(subtemasEnergia().map((s) => [s.essencial, s.resumo, s.quiz]));
const blocosTexto = (id) => porIdE()[id].essencial.filter((b) => b.tipo === 'texto').map((b) => b.texto);
const OSMOSE = 'difusão da água através da membrana, do meio com menos solutos para o meio com mais solutos';
const MITOCONDRIA = 'a mitocôndria, onde ocorre a maior parte da respiração aeróbia (as etapas depois da glicólise)';
const SEM_O2 = 'sem O₂ a cadeia para, o NAD⁺ e o FAD não se regeneram e o ciclo de Krebs também para';
const O2_AGUA = 'O O₂ difunde-se pior na água do que no ar';

test('energia: ácido lático e ácido pirúvico (nunca lactato nem piruvato); o O₂ não entra no ciclo de Krebs e o ciclo de Krebs produz ATP', () => {
  const t = tudoE();
  assert.ok(t.includes('ácido lático') && t.includes('ácido pirúvico'));
  assert.ok(!/lactato|piruvato/i.test(t), 'lactato ou piruvato');
  // o O₂ não entra no ciclo de Krebs; nenhum item diz que o ciclo de Krebs «ocorre sem O₂»
  assert.ok(!/O₂ (entra|é consumido|é usado|participa|intervém)[^"]{0,12} no ciclo de Krebs/i.test(t), 'diz que o O₂ entra no ciclo de Krebs');
  assert.ok(!/ciclo de Krebs[^"]{0,60}(ocorre|continua|funciona|decorre|prossegue) sem (o )?O₂/i.test(t), 'diz que o ciclo de Krebs ocorre sem O₂');
  assert.ok(!/sem (o )?O₂[^"]{0,60}ciclo de Krebs (ocorre|continua|funciona|decorre|prossegue)/i.test(t));
  const r = txtE('respiracao-fermentacao');
  assert.match(r, /O₂ não entra no ciclo de Krebs/);
  assert.match(r, /ciclo de Krebs[^"]{0,120}produz[^"]{0,20}ATP/);
  assert.ok(r.includes(SEM_O2), 'falta «' + SEM_O2 + '»');
  // a pergunta do ATP do ciclo de Krebs é V/F verdadeira
  const q = porIdE()['respiracao-fermentacao'].quiz.find((p) => p.id === 'respiracao-fermentacao-q02');
  assert.equal(q.tipo, 'vf');
  assert.equal(q.correta, true);
  assert.match(q.enunciado, /ciclo de Krebs produz ATP/);
});

test('energia: respiração e fermentação — termos, mitocôndria, glicólise comum, procariontes, ligação à Química', () => {
  const t = txtE('respiracao-fermentacao');
  for (const w of ['anabolismo', 'catabolismo', 'exoenergéticas', 'endoenergéticas', 'exotérmicas', 'endotérmicas', 'fosforilação', 'desfosforilação', 'oxidação', 'redução', 'oxidados', 'reduzidos',
    'ATP', 'ADP', 'NAD⁺', 'NADH', 'FAD', 'FADH₂', 'hialoplasma', 'matriz', 'cristas', 'acetil-CoA', 'ciclo de Krebs', 'cadeia transportadora', 'fosforilação oxidativa', 'aceitador final',
    'fermentação alcoólica', 'fermentação lática', 'etanol', 'leveduras', 'bactérias láticas', 'Saccharomyces cerevisiae', 'Pasteur', 'Buchner', 'pão', 'iogurte']) assert.ok(t.includes(w), 'falta ' + w);
  // a mitocôndria: a mesma definição da 4B, com a glicólise de fora
  assert.ok(t.includes(MITOCONDRIA), 'falta a definição da mitocôndria');
  assert.ok(fs.readFileSync(path.join(RAIZ, 'conteudos/bg/biodiversidade.js'), 'utf8').includes(MITOCONDRIA.replace('a mitocôndria, ', '')), 'a 4B tem outra definição');
  assert.ok(!/mitocôndria[^"]{0,40}onde ocorre a respiração aeróbia/.test(t), 'definição antiga');
  // a glicólise ocorre no hialoplasma e é comum à fermentação e à respiração
  assert.match(t, /Glicólise\.\*\*[^"]{0,200}comum à fermentação e à respiração aeróbia[^"]{0,60}hialoplasma/);
  assert.match(t, /duas moléculas de \*\*ácido pirúvico\*\*/);
  // na fermentação, a redução do ácido pirúvico regenera o NAD⁺ e só a glicólise produz ATP
  assert.match(t, /reduzido[^"]{0,40}regenera o NAD⁺|regenera o NAD⁺[^"]{0,120}glicólise poder continuar/);
  assert.match(t, /Só a glicólise produz ATP/);
  // procariontes: citoplasma e membrana
  assert.match(t, /Procariontes\.[^"]{0,400}citoplasma[^"]{0,160}membrana/);
  // oxidação e redução e fosforilação e desfosforilação, com a energia (Química)
  assert.match(t, /oxidação\*\* é a perda de eletrões e a \*\*redução\*\* é o ganho de eletrões/);
  assert.match(t, /fosforilação\*\*[^"]{0,160}absorve energia[^"]{0,160}desfosforilação\*\*[^"]{0,160}liberta energia/);
  // só a cadeia transportadora usa o O₂, como aceitador final, e forma água
  assert.match(t, /aceitador final de eletrões da cadeia transportadora[^"]{0,160}forma H₂O/);
  // a fermentação não tem cadeia nem ciclo de Krebs (param)
  assert.match(t, /Fermentação\.\*\*[^"]{0,100}cadeia transportadora e o ciclo de Krebs param/);
  // a barra: 2 + 2 + 32 = 36 (a confirmar com o manual) contra 2
  assert.match(t, /2 \+ 2 \+ 32 = 36/);
  assert.match(t, /a confirmar com o manual/);
  // iogurte e pão em texto curto
  const bio = blocosTexto('respiracao-fermentacao').find((x) => /^\*\*Biotecnologia alimentar/.test(x));
  assert.ok(bio && bio.length < 450 && /pão/.test(bio) && /iogurte/.test(bio) && /ácido lático/.test(bio));
});

test('energia: respiração e fermentação segue o índice do manual (spec §9): anabolismo → respiração → fermentação → atividade → experiências clássicas → biotecnologia', () => {
  const b = porIdE()['respiracao-fermentacao'].essencial;
  const pos = (re) => b.findIndex((x) => x.tipo === 'texto' && re.test(x.texto));
  const posEsq = (id, o2) => b.findIndex((x) => x.id === id && (x.opcoes || {}).o2 === o2);
  const posQ = (re) => b.findIndex((x) => x.tipo === 'quadro' && re.test(x.cabecalho.join(' ')));
  const ordem = [
    pos(/^[*][*]Metabolismo: anabolismo e catabolismo/),
    pos(/^[*][*]ATP, fosforilação e desfosforilação/),
    pos(/^[*][*]Oxidação e redução/),
    pos(/^[*][*]Glicólise/),
    pos(/^[*][*]Respiração aeróbia[.]/),
    b.findIndex((x) => x.id === 'fig-mitocondria'),
    pos(/^[*][*]O papel do O₂/),
    posEsq('bg-respiracao', true),
    pos(/^[*][*]Equação global da respiração aeróbia/),
    pos(/^[*][*]Procariontes/),
    pos(/^[*][*]Fermentação[.]/),
    posQ(/Fermentação alcoólica/),
    posEsq('bg-respiracao', false),
    pos(/^[*][*]Balanço energético/),
    pos(/^[*][*]Atividade prática: fermentação por leveduras/),
    pos(/^[*][*]Variáveis/),
    pos(/^[*][*]Controlo/),
    pos(/^[*][*]Procedimento/),
    posQ(/CO₂ em/),
    pos(/^[*][*]Resultados/),
    pos(/^[*][*]Experiências clássicas/),
    pos(/^[*][*]Biotecnologia alimentar/),
  ];
  assert.ok(ordem.every((i) => i >= 0), 'falta uma secção: ' + ordem.join(','));
  assert.deepEqual([...ordem].sort((x, y) => x - y), ordem, 'secções fora de ordem: ' + ordem.join(','));
  // a atividade com leveduras: hipótese, variáveis, controlo, procedimento, resultados
  const ativ = blocosTexto('respiracao-fermentacao').filter((x) => /^\*\*Atividade prática/.test(x));
  assert.equal(ativ.length, 1);
  assert.match(ativ[0], /Saccharomyces cerevisiae/);
  assert.match(ativ[0], /\*\*Hipótese:\*\*/);
  const t = txtE('respiracao-fermentacao');
  for (const w of ['variável independente', 'variável dependente', 'variáveis controladas', 'sem glicose', 'fervida']) assert.ok(t.includes(w), 'atividade sem ' + w);
  // balanço antes da atividade (a teoria vem antes das atividades e das experiências)
  const esq = b.filter((x) => x.tipo === 'esquema').map((x) => x.id + ':' + (x.opcoes || {}).o2);
  assert.deepEqual(esq, ['fig-mitocondria:undefined', 'bg-respiracao:true', 'bg-respiracao:false']);
});

test('energia: os valores de ATP, as equações, os locais e as etapas são os de Manual.dadosBiologia (texto, quadros e perguntas)', () => {
  const { Manual } = carregarTudo();
  const D = Manual.dadosBiologia;
  const G = D.respiracao.porGlicose;
  assert.equal(G.glicolise.atp + G.krebs.atp + G.cadeia.atp, G.aerobia);
  assert.deepEqual([G.glicolise.atp, G.krebs.atp, G.cadeia.atp, G.aerobia, G.fermentacao], [2, 2, 32, 36, 2]);
  const t = txtE('respiracao-fermentacao') + JSON.stringify(porIdE()['respiracao-fermentacao'].quiz);
  // todos os «N ATP» do texto são valores dos dados (0 para as etapas que param)
  const atp = [...new Set([...t.matchAll(/([0-9]+) ATP/g)].map((m) => Number(m[1])))].sort((a, b) => a - b);
  const permitidos = [0, G.glicolise.atp, G.krebs.atp, G.cadeia.atp, G.aerobia, G.fermentacao];
  for (const n of atp) assert.ok(permitidos.includes(n), 'ATP que não vem dos dados: ' + n);
  assert.ok(atp.includes(G.aerobia) && atp.includes(G.cadeia.atp));
  assert.match(t, new RegExp(G.glicolise.nadh + ' NADH'));
  // equações: as únicas que o texto escreve são as dos dados, com os mesmos coeficientes
  const P = D.respiracao.processos;
  const mol = (n, f) => (n === 1 ? f : n + ' ' + f);
  const esperadas = [
    'C₆H₁₂O₆ + ' + mol(P.aerobia.o2, 'O₂') + ' → ' + mol(P.aerobia.co2, 'CO₂') + ' + ' + mol(P.aerobia.h2o, 'H₂O'),
    'C₆H₁₂O₆ → ' + mol(P.alcoolica.etanol, 'C₂H₅OH') + ' + ' + mol(P.alcoolica.co2, 'CO₂'),
    'C₆H₁₂O₆ → ' + mol(P.latica.acidoLatico, 'C₃H₆O₃'),
  ];
  assert.deepEqual(esperadas, ['C₆H₁₂O₆ + 6 O₂ → 6 CO₂ + 6 H₂O', 'C₆H₁₂O₆ → 2 C₂H₅OH + 2 CO₂', 'C₆H₁₂O₆ → 2 C₃H₆O₃']);
  const escritas = [...new Set([...t.matchAll(/C₆H₁₂O₆(?: \+ [0-9]* ?O₂)? → [A-Za-z0-9₀-₉ +]*?(?= \+ energia|[.,;"|*])/g)].map((m) => m[0].trim()))];
  assert.deepEqual(escritas.sort(), [...esperadas].sort());
  // locais e etapas: o quadro das etapas vem de Manual.biologia.etapasRespiracao
  const q = porIdE()['respiracao-fermentacao'].essencial.find((b) => b.tipo === 'quadro' && /Etapa \(onde\)/.test(b.cabecalho.join(' ')));
  const etapas = Manual.biologia.etapasRespiracao('aerobia');
  assert.equal(q.linhas.length, etapas.length);
  etapas.forEach((e, i) => {
    const l = q.linhas[i].join(' | ');
    assert.ok(l.toLowerCase().includes(e.nome.toLowerCase()), e.etapa + ': nome');
    assert.ok(l.includes(e.etapa === 'cadeia' ? 'cristas' : e.local), e.etapa + ': local');
    for (const x of [...e.entradas, ...e.saidas]) assert.ok(l.includes(x), e.etapa + ': ' + x);
    assert.ok(l.includes(e.atp ? e.atp + ' ATP' : 'nenhum'), e.etapa + ': ATP');
  });
  assert.deepEqual(D.respiracao.locais, { glicolise: 'hialoplasma', acetilCoA: 'matriz', krebs: 'matriz', cadeia: 'cristas' });
  // leveduras: a temperatura ótima e a de desnaturação são as dos dados e o quadro vem de Manual.biologia.co2Leveduras
  const L = D.leveduras;
  const txt = txtE('respiracao-fermentacao');
  assert.ok(txt.includes(L.tOtima[0] + '–' + L.tOtima[1] + ' °C'));
  assert.ok(txt.includes(L.tDesnatura + ' °C'));
  const ql = porIdE()['respiracao-fermentacao'].essencial.find((b) => b.tipo === 'quadro' && /CO₂ em/.test(b.cabecalho.join(' ')));
  const um = (x) => x.toFixed(1).replace('.', ',');
  const temps = [...new Set([...ql.linhas.map((l) => Number(/^([0-9]+) °C/.exec(l[0])[1]))])];
  assert.deepEqual(temps, [10, 20, 30, 40, 50, 60]);
  for (const l of ql.linhas) {
    const t0 = Number(/^([0-9]+) °C/.exec(l[0])[1]);
    const glicose = /com glicose/.test(l[0]);
    assert.equal(l[1], um(Manual.biologia.co2Leveduras({ t: t0, glicose, minutos: 10 })), l[0]);
  }
  assert.ok(ql.linhas.some((l) => /sem glicose/.test(l[0]) && l[1] === '0,0'));
  // todas as temperaturas do texto da página são as do quadro ou as dos dados
  const ok = new Set([...temps, L.tOtima[0], L.tOtima[1], L.tDesnatura]);
  for (const m of txt.matchAll(/([0-9]+) °C/g)) assert.ok(ok.has(Number(m[1])), 'temperatura que não vem dos dados: ' + m[0]);
});

test('energia: trocas gasosas nas plantas — meios, estomas, abertura e fecho, regra, quadro das oito combinações de Manual.biologia.estadoEstoma', () => {
  const { Manual } = carregarTudo();
  const t = txtE('trocas-plantas');
  for (const w of ['estomas', 'células-guarda', 'células anexas', 'ostíolo', 'lentículas', 'cloroplastos', 'K⁺', 'osmose', 'túrgidas', 'turgescência', 'ácido abscísico', 'transpiração', 'tradescância', 'desenho legendado', 'microscópio ótico composto', 'hipótese', 'variável independente', 'variável dependente', 'variáveis controladas', 'Controlo', 'Procedimento', 'Resultados']) assert.ok(t.includes(w) || t.includes(w[0].toUpperCase() + w.slice(1)), 'falta ' + w);
  assert.ok(t.includes(O2_AGUA), 'trocas em meios: falta que o O₂ se difunde pior na água');
  // a regra escrita
  assert.ok(t.includes('o estoma abre com luz se houver água e o CO₂ não for alto; sem água fecha (a falta de água sobrepõe-se à luz)'));
  // entra K⁺ → entra água por osmose → células-guarda túrgidas → ostíolo abre; sai K⁺ → ostíolo fecha
  assert.match(t, /entra K⁺\*\* nas células-guarda[^"]{0,200}entra água por osmose[^"]{0,260}túrgidas[^"]{0,160}ostíolo abre/);
  assert.match(t, /sai K⁺\*\*[^"]{0,160}sai água por osmose[^"]{0,160}perdem turgescência[^"]{0,120}ostíolo fecha/);
  // a osmose usa a definição de «Membrana e transportes»
  assert.ok(t.includes(OSMOSE));
  assert.match(t, /Membrana e transportes/);
  // luz mas sem água: fechado (a falta de água sobrepõe-se à luz)
  assert.match(t, /Sem água o estoma fecha, mesmo com luz|sem água o estoma fecha, mesmo com luz/i);
  const q1 = porIdE()['trocas-plantas'].quiz.find((p) => p.id === 'trocas-plantas-q01');
  assert.match(q1.opcoes[q1.correta], /^Fechados/);
  assert.match(q1.enunciado, /solo muito seco/);
  // quadro: oito combinações, todas de Manual.biologia.estadoEstoma
  const q = porIdE()['trocas-plantas'].essencial.find((b) => b.tipo === 'quadro' && b.cabecalho[0] === 'Luz');
  assert.equal(q.linhas.length, 8);
  const sn = (x) => x === 'sim';
  for (const l of q.linhas) {
    const e = Manual.biologia.estadoEstoma({ luz: sn(l[0]), aguaSolo: sn(l[1]), co2Alto: sn(l[2]) });
    assert.equal(l[4].replace(/\*/g, ''), e.ostiolo, l.join(' | '));
    assert.equal(l[3], e.k === 'entra' ? 'entram' : 'saem');
    if (l[1] === 'não') assert.equal(l[4], '**fechado**', 'sem água o estoma fecha: ' + l.join(' | '));
  }
  assert.equal(new Set(q.linhas.map((l) => l.slice(0, 3).join())).size, 8);
  // atividade de observação: ligada a fig-estoma, com desenho legendado
  const b = porIdE()['trocas-plantas'].essencial;
  const iAtiv = b.findIndex((x) => x.tipo === 'texto' && /^\*\*Atividade prática: observar estomas/.test(x.texto));
  assert.ok(iAtiv > 0);
  assert.ok(b.slice(iAtiv).some((x) => x.tipo === 'esquema' && x.id === 'fig-estoma'), 'a atividade de observação não liga a fig-estoma');
  assert.ok(!t.includes('Saccharomyces'));
});

test('energia: trocas gasosas nas plantas segue o índice do manual (spec §9): meios → plantas → abertura e fecho → equilíbrio → atividade', () => {
  const b = porIdE()['trocas-plantas'].essencial;
  const pos = (re) => b.findIndex((x) => x.tipo === 'texto' && re.test(x.texto));
  const posId = (id) => b.findIndex((x) => x.id === id);
  const ordem = [
    pos(/^[*][*]Trocas gasosas em diferentes meios/),
    pos(/^[*][*]Trocas gasosas nas plantas/),
    posId('fig-estoma'),
    pos(/^[*][*]Abertura e fecho dos estomas/),
    pos(/^[*][*]O que decide/),
    posId('bg-estoma'),
    pos(/^[*][*]Equilíbrio entre CO₂ e água/),
    pos(/^[*][*]Atividade prática: observar estomas/),
    pos(/^[*][*]Variáveis/),
    pos(/^[*][*]Controlo/),
    pos(/^[*][*]Procedimento/),
    pos(/^[*][*]Resultados/),
  ];
  assert.ok(ordem.every((i) => i >= 0), 'falta uma secção: ' + ordem.join(','));
  assert.deepEqual([...ordem].sort((x, y) => x - y), ordem, 'secções fora de ordem: ' + ordem.join(','));
  assert.ok(b.filter((x) => x.id === 'bg-estoma').length === 1 && !('opcoes' in b[posId('bg-estoma')]));
});

test('energia: trocas gasosas nos animais — meio, superfície eficiente, estruturas e relação com a atividade', () => {
  const t = txtE('trocas-animais');
  for (const w of ['hematose', 'difusão direta', 'hidra', 'tegumento', 'minhoca', 'respiração cutânea', 'espiráculos', 'traqueias', 'traqueíolas', 'inseto', 'brânquias', 'filamentos', 'lamelas', 'opérculo',
    'ventilação unidirecional', 'contracorrente', 'pulmões', 'alvéolos', 'sacos aéreos', 'parabrônquios', 'fluxo unidirecional', 'ventilação é em dois sentidos', 'anfíbio', 'ave', 'mamífero', 'atividade']) assert.ok(t.includes(w), 'falta ' + w);
  // porque o O₂ se difunde pior na água (a mesma frase de trocas-plantas) e o que faz uma superfície eficiente
  assert.ok(t.includes(O2_AGUA));
  assert.ok(t.includes('dissolve pouco O₂') && t.includes('muito mais devagar'));
  const frase = (id) => blocosTexto(id).find((x) => x.includes(O2_AGUA)).match(/O O₂ difunde-se pior[^"]*?num gás\./)[0];
  assert.equal(frase('trocas-animais'), frase('trocas-plantas'), 'uma só definição por termo');
  assert.match(t, /superfície respiratória eficiente\*\* é \*\*fina\*\*, \*\*húmida\*\*, \*\*grande\*\* e \*\*vascularizada\*\*/);
  // inseto: o ar chega diretamente às células, sem passar pelo sangue (hemolinfa)
  assert.match(t, /diretamente às células, sem passar pelo sangue/);
  assert.match(t, /hemolinfa não transporta o O₂/);
  // peixe: contracorrente e ventilação unidirecional; ave: sacos aéreos e fluxo unidirecional; mamífero: alvéolos e dois sentidos; anfíbio: pulmões simples e pele
  assert.match(t, /sentido oposto ao da água[^"]{0,40}contracorrente/);
  assert.match(t, /sacos aéreos[^"]{0,200}parabrônquios[^"]{0,60}só sentido/);
  assert.match(t, /alvéolos[^"]{0,200}dois sentidos/);
  assert.match(t, /anfíbio[^"]{0,60}pulmões são simples[^"]{0,120}a pele ajuda/);
  assert.match(t, /sacos aéreos não fazem trocas gasosas/);
  assert.ok(!/o inseto[^"]{0,80}(pulmões|hemolinfa transporta o O₂)/i.test(t.replace(/hemolinfa não transporta o O₂/g, '')));
  // ordem das secções: teoria geral → difusão direta → tegumento → traqueias → brânquias → pulmões → relação com a atividade
  const b = porIdE()['trocas-animais'].essencial;
  const pos = (re) => b.findIndex((x) => x.tipo === 'texto' && re.test(x.texto));
  const posId = (id) => b.findIndex((x) => x.id === id);
  const ordem = [pos(/^[*][*]Trocas gasosas nos animais/), pos(/^[*][*]Porque é mais difícil na água/), pos(/^[*][*]Uma superfície respiratória eficiente/), pos(/^[*][*]Difusão direta/), pos(/^[*][*]Tegumento/),
    pos(/^[*][*]Traqueias/), posId('fig-traqueias'), pos(/^[*][*]Brânquias/), posId('fig-branquia'), pos(/^[*][*]Pulmões/), posId('fig-pulmao'), pos(/^[*][*]Relação com a atividade e o meio/)];
  assert.ok(ordem.every((i) => i >= 0), 'falta uma secção: ' + ordem.join(','));
  assert.deepEqual([...ordem].sort((x, y) => x - y), ordem, 'secções fora de ordem: ' + ordem.join(','));
});

test('energia: cada subtema tem os seus esquemas e figuras (spec §5) e as figuras existem', () => {
  const s = porIdE();
  const ids = (id) => s[id].essencial.filter((b) => b.tipo === 'esquema').map((b) => b.id);
  assert.ok(ids('respiracao-fermentacao').includes('fig-mitocondria') && ids('respiracao-fermentacao').includes('bg-respiracao'));
  const resp = s['respiracao-fermentacao'].essencial.filter((b) => b.id === 'bg-respiracao').map((b) => b.opcoes);
  assert.deepEqual(resp.map((o) => o.o2).sort(), [false, true], 'bg-respiracao com e sem O₂');
  for (const o of resp) assert.ok(['levedura', 'musculo'].includes(o.organismo));
  assert.ok(ids('trocas-plantas').includes('fig-estoma') && ids('trocas-plantas').includes('bg-estoma'));
  for (const id of ['fig-traqueias', 'fig-branquia', 'fig-pulmao']) assert.ok(ids('trocas-animais').includes(id), 'trocas-animais sem ' + id);
});

test('energia: curiosidades de uma só frase, sem síntese de proteínas, e terminologia das AE', () => {
  for (const sub of subtemasEnergia()) {
    const cur = sub.essencial.filter((x) => x.tipo === 'texto' && /^\*\*Curiosidade/.test(x.texto));
    assert.equal(cur.length, 1, sub.id + ': uma curiosidade');
    const corpo = cur[0].texto.replace(/^\*\*Curiosidade\.\*\*\s*/, '');
    assert.equal((corpo.match(/[.!?](\s|$)/g) || []).length, 1, sub.id + ': a curiosidade tem mais de uma frase');
    assert.ok(sub.essencial.some((x) => x.tipo === 'erro-frequente'), sub.id + ': sem erro frequente');
  }
  const todo = JSON.stringify(subtemasEnergia().map((s) => [s.essencial, s.resumo]));
  for (const t of ['fermentação alcoólica', 'fermentação lática', 'respiração aeróbia', 'fosforilação', 'desfosforilação', 'oxidação', 'redução', 'estomas', 'tegumento', 'traqueias', 'brânquias', 'pulmões']) assert.ok(todo.includes(t), 'falta o termo ' + t);
  assert.ok(!/replicação|tradução|transcrição/i.test(todo));
  assert.ok(!/consultad[oa]s? em/.test(todo), 'não se alega uma consulta que não foi feita');
});

// Códigos das perguntas da página «Transformação e utilização de energia» que os geradores da Task 9 (js/geradores/bg/energia.js) reutilizam
// de propósito: o mesmo erro, o mesmo nome. Todos os outros códigos da página são só da página.
const REUTILIZADOS_PELOS_GERADORES_ENERGIA = [
  'o2_aceitador_na_glicolise', 'o2_aceitador_na_formacao_de_acetil_coa', 'o2_aceitador_no_ciclo_de_krebs',
  'krebs_continua_porque_nao_usa_o2', 'glicolise_precisa_de_o2', 'reducao_do_acido_piruvico_precisa_de_o2', 'krebs_sem_atp', 'latica_como_alcoolica',
  'estoma_aberto_so_pela_luz', 'co2_nao_afeta_o_estoma',
  'inseto_com_pulmoes', 'inseto_com_respiracao_cutanea', 'mamifero_com_fluxo_unidirecional',
];

test('energia: os geradores só reutilizam os códigos da página listados em REUTILIZADOS_PELOS_GERADORES_ENERGIA', () => {
  const codigosPagina = [...new Set(subtemasEnergia().flatMap((s) => s.quiz.flatMap((p) => (p.errosTipicos || []).map((e) => e.codigo))))];
  const gerador = fs.readFileSync(path.join(RAIZ, 'js/geradores/bg/energia.js'), 'utf8');
  for (const c of REUTILIZADOS_PELOS_GERADORES_ENERGIA) {
    assert.ok(codigosPagina.includes(c), c + ': não é um código da página');
    assert.ok(gerador.includes(c), c + ': listado mas não usado pelos geradores');
  }
  const demais = codigosPagina.filter((c) => !REUTILIZADOS_PELOS_GERADORES_ENERGIA.includes(c) && gerador.includes(c));
  assert.deepEqual(demais, [], 'os geradores usam códigos da página que não estão na lista');
});

test('energia: um erro de conceção, um código (reutiliza os de outros temas por constante; nenhum código novo repete outro)', () => {
  const { Manual } = carregarTudo();
  const REUTILIZADOS = ['hemolinfa_do_inseto_com_gases', 'hipertonico_como_hipotonico_na_celula_vegetal'];
  const todos = subtemasEnergia().flatMap((s) => s.quiz.flatMap((p) => (p.errosTipicos || []).map((e) => e.codigo)));
  assert.ok(todos.length >= 30);
  assert.ok(todos.every((c) => /^[a-z0-9_]+$/.test(c)));
  // o mesmo erro (as células anexas é que abrem e fecham o estoma; o CO₂ alto abre o estoma) aparece em duas perguntas e tem um só código; os reutilizados aparecem uma vez
  const repetidos = todos.filter((c, i) => todos.indexOf(c) !== i);
  assert.deepEqual([...new Set(repetidos)], ['celulas_anexas_controlam_o_estoma', 'co2_alto_abre_o_estoma']);
  assert.equal(todos.filter((c) => c === 'co2_alto_abre_o_estoma').length, 2);
  assert.ok(!todos.includes('co2_abre_o_estoma'), 'o mesmo equívoco tem um só código');
  assert.equal(todos.filter((c) => c === 'celulas_anexas_controlam_o_estoma').length, 2);
  for (const c of REUTILIZADOS) assert.ok(todos.includes(c), 'não usa o código reutilizado ' + c);
  // os códigos reutilizados existem noutros ficheiros (conteúdos ou geradores) e entram por constante, não na forma literal
  const lerTudo = (d, acc) => { for (const x of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, x.name); if (x.isDirectory()) lerTudo(p, acc); else if (p.endsWith('.js')) acc.push([p, fs.readFileSync(p, 'utf8')]); } return acc; };
  const fontes = [...lerTudo(path.join(RAIZ, 'js/geradores'), []), ...lerTudo(path.join(RAIZ, 'conteudos'), [])];
  const energiaSrc = fs.readFileSync(path.join(RAIZ, 'conteudos/bg/energia.js'), 'utf8');
  for (const c of REUTILIZADOS) {
    assert.ok(fontes.some(([f, s]) => !f.endsWith('energia.js') && s.includes(c)), 'reutilizado mas inexistente: ' + c);
    assert.ok(!energiaSrc.includes("codigo: '" + c + "'"), c + ' deve entrar por constante (CODIGOS_ESCRITOS)');
  }
  // os novos não existem noutros ficheiros, nem em EXCECOES com outro texto repetido
  const novos = [...new Set(todos)].filter((c) => !REUTILIZADOS.includes(c));
  for (const c of novos) {
    assert.ok(!fontes.some(([f, s]) => !f.endsWith('energia.js') && s.includes(c)), 'código novo já usado noutro ficheiro: ' + c);
    assert.ok(c in Manual.painel.EXCECOES, c + ' sem texto em EXCECOES');
  }
  const textos = novos.map((c) => Manual.painel.EXCECOES[c]);
  assert.equal(new Set(textos).size, textos.length, 'dois códigos novos com o mesmo texto');
  // nem repetem os do tema Distribuição de matéria
  const dist = subtemas().flatMap((s) => s.quiz.flatMap((p) => (p.errosTipicos || []).map((e) => e.codigo)));
  assert.deepEqual(todos.filter((c) => dist.includes(c)).sort(), ['hemolinfa_do_inseto_com_gases']);
  // cada opção errada de cada pergunta de escolha tem um código diferente do das outras opções da mesma pergunta
  for (const p of subtemasEnergia().flatMap((s) => s.quiz)) {
    const cs = (p.errosTipicos || []).map((e) => e.codigo);
    assert.equal(new Set(cs).size, cs.length, p.id + ': dois erros com o mesmo código');
  }
});
