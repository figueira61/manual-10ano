const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { carregar } = require('./ajuda.js');

const RAIZ = path.join(__dirname, '..');
const existeFicheiro = (c) => fs.existsSync(path.join(RAIZ, c));

// Tema «Distribuição de matéria» (Domínio 5 do manual). O índice publicado ainda não o tem (entra na Task 12 da Fase 4C):
// aqui acrescenta-se a uma cópia da entrada `bg` do índice, pela ordem do índice do manual (spec §9).
const SUBTEMAS = [
  { id: 'tecidos-condutores', titulo: 'Plantas e tecidos condutores', palavras: ['plantas avasculares', 'plantas vasculares', 'tecidos condutores', 'xilema', 'floema', 'elementos de vaso', 'traqueídos', 'tubos crivosos', 'células de companhia'] },
  { id: 'transporte-plantas', titulo: 'Transporte nas plantas', palavras: ['pelos radiculares', 'seiva xilémica (bruta)', 'seiva floémica (elaborada)', 'pressão radicular', 'tensão-coesão-adesão', 'fluxo de massa', 'hipótese de Münch', 'fonte e dreno'] },
  { id: 'transporte-animais', titulo: 'Transporte nos animais', palavras: ['sistema aberto', 'sistema fechado', 'circulação simples', 'circulação dupla incompleta', 'circulação dupla completa', 'artérias', 'veias', 'capilares', 'sangue', 'linfa'] },
];

function carregarTudo() {
  const Manual = carregar('js/nucleo.js', 'conteudos/indice.js', 'esquemas/bg/calculo-dados-geologia.js', 'esquemas/bg/calculo-geologia.js', 'conteudos/bg/geologia-metodos.js', 'conteudos/bg/geosfera.js',
    'esquemas/bg/calculo-dados-biologia.js', 'esquemas/bg/calculo-biologia.js',
    'conteudos/bg/biodiversidade.js', 'conteudos/bg/obtencao-materia.js', 'conteudos/bg/distribuicao-materia.js', 'conteudos/bg/ae.js', 'js/painel.js');
  const tema = Manual.obterTema('bg', 'distribuicao-materia');
  return { Manual, tema };
}
const subtemas = () => carregarTudo().tema.subtemas;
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

test('distribuição de matéria: Manual.aeBgBiologia2 tem as 15 frases, pela ordem do texto oficial, e Manual.ae.bg não mudou', () => {
  const { Manual } = carregarTudo();
  const f = Manual.aeBgBiologia2;
  assert.ok(Array.isArray(f) && f.length === 15, 'frases: ' + (f || []).length);
  assert.equal(new Set(f).size, 15);
  INICIOS.forEach((ini, i) => assert.ok(f[i].startsWith(ini), 'frase ' + (i + 1) + ': ' + f[i]));
  for (const x of f) assert.match(x, /^[A-ZÁÉÍÓÚÂÊÔÃÕÇ].*\.$/, 'maiúscula e ponto final: ' + x);
  assert.equal(Manual.ae.bg.length, 38, 'o Manual.ae.bg não muda nesta tarefa');
  for (const x of f) assert.ok(!Manual.ae.bg.includes(x), 'já estava em Manual.ae.bg: ' + x);
});

test('distribuição de matéria: cada frase aparece no texto oficial (coluna da esquerda, linhas juntas)', () => {
  const { Manual } = carregarTudo();
  const oficial = oficialEsquerda();
  for (const f of Manual.aeBgBiologia2) {
    const procurada = f.replace(/\.$/, '').replace(/^./, (c) => c.toLowerCase()).replace(/\s+/g, ' ');
    assert.ok(oficial.includes(procurada), 'não está no texto oficial: ' + f);
  }
});

test('distribuição de matéria: o validador não dá erros com o índice (cópia) acrescentado do tema e as frases do tema', () => {
  const { Manual, tema } = carregarTudo();
  assert.ok(tema, 'falta o ficheiro de tema');
  const disc0 = Manual.indice.find((d) => d.id === 'bg');
  assert.ok(!disc0.temas.some((t) => t.id === 'distribuicao-materia'), 'o índice publicado não muda nesta tarefa');
  const disc = { ...disc0, temas: [...disc0.temas, { id: 'distribuicao-materia', titulo: 'Distribuição de matéria', subtemas: SUBTEMAS }] };
  delete require.cache[require.resolve('../tools/validar-conteudos.js')];
  const { validar } = require('../tools/validar-conteudos.js');
  const outros = ['geologia-metodos', 'geosfera', 'biodiversidade', 'obtencao-materia'].map((t) => Manual.obterTema('bg', t));
  const erros = validar({ indice: [disc], temas: { bg: [...outros, tema] }, ae: { bg: [...Manual.ae.bg, ...Manual.aeBgBiologia2.slice(0, 7)] }, existeFicheiro });
  assert.deepEqual(erros, []);
  assert.equal(tema.id, 'distribuicao-materia');
  assert.equal(tema.titulo, 'Distribuição de matéria');
  assert.deepEqual(tema.subtemas.map((s) => [s.id, s.titulo]), SUBTEMAS.map((s) => [s.id, s.titulo]));
});

test('distribuição de matéria: cada frase AE está no subtema certo da spec §4, uma só vez', () => {
  const { Manual } = carregarTudo();
  const s = porId();
  const f = Manual.aeBgBiologia2;
  assert.deepEqual(s['tecidos-condutores'].ae, [f[0], f[1]]);
  assert.deepEqual(s['transporte-plantas'].ae, [f[2], f[3], f[4]]);
  assert.deepEqual(s['transporte-animais'].ae, [f[5], f[6]]);
  const todas = subtemas().flatMap((x) => x.ae);
  assert.deepEqual(todas, f.slice(0, 7));
});

test('distribuição de matéria: cada subtema tem ≥ 1 esquema ou figura que existe e 4–6 perguntas', () => {
  for (const s of subtemas()) {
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
  for (const s of subtemas()) {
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
const escolhas = () => subtemas().flatMap((s) => s.quiz).filter((p) => p.tipo === 'escolha');

test('distribuição de matéria: as perguntas de escolha não se adivinham pela forma das opções (≤ 0,35)', () => {
  const ps = escolhas();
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

test('distribuição de matéria: as perguntas de escolha não se adivinham pelo eco do enunciado nem por qualificadores de um só lado (≤ 0,35)', () => {
  const ps = escolhas();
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
  const vf = subtemas().flatMap((s) => s.quiz).filter((p) => p.tipo === 'vf');
  assert.ok(vf.length >= 4);
  assert.ok(vf.filter((p) => p.correta === false).length / vf.length <= 0.6);
  assert.ok(vf.filter((p) => p.correta === true).length / vf.length <= 0.6);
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
  const REUTILIZADOS = ['osmose_como_difusao_simples']; // código da 4B reutilizado de propósito (a água entra por osmose, não por difusão simples)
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
