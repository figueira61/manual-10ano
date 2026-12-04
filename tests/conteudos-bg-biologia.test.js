const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { carregar } = require('./ajuda.js');

const RAIZ = path.join(__dirname, '..');
const existeFicheiro = (c) => fs.existsSync(path.join(RAIZ, c));

// Tema «Biodiversidade» (Domínio 3). Ainda não está no índice publicado (Task 9): o teste junta-o a uma cópia da entrada `bg`.
const SUBTEMAS = [
  { id: 'ecossistemas', titulo: 'Hierarquia biológica e ecossistemas' },
  { id: 'conservacao', titulo: 'Biodiversidade, extinção e conservação' },
  { id: 'celulas', titulo: 'Células e organelos' },
  { id: 'biomoleculas', titulo: 'Biomoléculas e enzimas' },
];

function carregarBio() {
  const Manual = carregar('js/nucleo.js', 'conteudos/indice.js', 'esquemas/bg/calculo-dados-biologia.js', 'esquemas/bg/calculo-biologia.js',
    'conteudos/bg/biodiversidade.js', 'conteudos/bg/ae.js', 'js/painel.js');
  const disc = Manual.indice.find((d) => d.id === 'bg');
  const tema = Manual.obterTema('bg', 'biodiversidade');
  return { Manual, disc, tema };
}
const subtemas = () => carregarBio().tema.subtemas;
const porId = () => Object.fromEntries(subtemas().map((s) => [s.id, s]));

// As 16 frases de Biologia das AE: as 5 de «Biodiversidade» e as 11 de «Obtenção de matéria», pela ordem do texto oficial.
const INICIOS = [
  'Analisar o impacte das intervenções antrópicas',
  'Sistematizar conhecimentos de hierarquia biológica',
  'Distinguir tipos de células',
  'Caracterizar biomoléculas',
  'Comparar células e/ou tecidos',
  'Interpretar o modelo de membrana celular',
  'Relacionar processos transmembranares',
  'Planificar e realizar atividades laboratoriais/experimentais sobre difusão/osmose',
  'Aplicar conceitos de transporte transmembranar',
  'Integrar processos transmembranares',
  'Distinguir os processos de ingestão',
  'Reconhecer a importância da fotossíntese',
  'Identificar as fases da fotossíntese',
  'Efetuar o balanço dos produtos',
  'Comparar a fotossíntese com a quimiossíntese',
  'Interpretar dados experimentais sobre fotossíntese',
];

// Coluna da esquerda («o aluno deve ficar capaz de») das páginas de Biologia do texto oficial, com as linhas juntas
// (a extração do PDF mistura-a com a coluna das ações estratégicas, que começa por volta do índice 80 e se separa por 2 ou mais espaços).
function oficialEsquerda() {
  const linhas = fs.readFileSync(path.join(RAIZ, 'docs/referencias/ae-bg-10-2026.txt'), 'utf8').split('\n');
  const i0 = linhas.findIndex((l) => /analisar o impacte das/.test(l));
  const i1 = linhas.findIndex((l) => /localizar os tecidos condutores/.test(l));
  assert.ok(i0 > 0 && i1 > i0, 'não encontrei as páginas de Biologia no texto oficial');
  let t = '';
  for (const bruta of linhas.slice(i0, i1)) {
    // (a coluna «Tema» de «Obtenção de matéria» põe o nome do tema na margem esquerda das duas primeiras linhas)
    const l = bruta.replace(/\r/g, '').replace(/^(Obtenção de|matéria)\s+/, '').slice(0, 84).trim().replace(/\s{2,}.*$/, '').replace(/^§\s*/, '');
    if (!l) continue;
    t += (t === '' || t.endsWith('-') ? '' : ' ') + l;
  }
  return t.replace(/\s+/g, ' ');
}
const semIndices = (s) => s.replace(/₂/g, '');

test('biologia: Manual.aeBgBiologia tem as 16 frases das AE, pela ordem do texto oficial, e Manual.ae.bg não muda', () => {
  const { Manual } = carregarBio();
  const f = Manual.aeBgBiologia;
  assert.ok(Array.isArray(f) && f.length === 16, 'frases: ' + (f || []).length);
  assert.equal(new Set(f).size, 16);
  INICIOS.forEach((ini, i) => assert.ok(f[i].startsWith(ini), 'frase ' + (i + 1) + ': ' + f[i]));
  for (const x of f) assert.match(x, /^[A-ZÁÉÍÓÚÂÊÔÃÕÇ].*\.$/, 'maiúscula e ponto final: ' + x);
  assert.equal(Manual.ae.bg.length, 22, 'Manual.ae.bg não muda nesta tarefa');
  assert.ok(f.every((x) => !Manual.ae.bg.includes(x)));
});

test('biologia: cada frase AE aparece, sem os índices, no texto oficial (coluna da esquerda, linhas juntas)', () => {
  const { Manual } = carregarBio();
  const oficial = oficialEsquerda();
  for (const f of Manual.aeBgBiologia) {
    const procurada = semIndices(f).replace(/\.$/, '').replace(/^./, (c) => c.toLowerCase()).replace(/\s+/g, ' ');
    assert.ok(oficial.includes(procurada), 'não está no texto oficial: ' + f);
  }
  // «CO₂» e «H₂O» com índices
  assert.ok(Manual.aeBgBiologia.some((x) => /CO₂ e H₂O/.test(x)));
});

test('biologia: o validador não dá erros com o tema biodiversidade junto a uma cópia do índice bg', () => {
  const { Manual, disc, tema } = carregarBio();
  assert.ok(tema, 'falta o ficheiro de tema');
  delete require.cache[require.resolve('../tools/validar-conteudos.js')];
  const { validar } = require('../tools/validar-conteudos.js');
  const entrada = {
    id: 'biodiversidade',
    titulo: 'Biodiversidade',
    subtemas: SUBTEMAS.map((s) => Object.assign({ palavras: ['palavra'] }, s)),
  };
  const indice = [Object.assign({}, disc, { disponivel: true, temas: [entrada] })];
  const erros = validar({ indice, temas: { bg: [tema] }, ae: { bg: Manual.aeBgBiologia.slice(0, 5) }, existeFicheiro });
  assert.deepEqual(erros, []);
});

test('biologia: cada frase AE de Biodiversidade está no subtema certo da spec §4', () => {
  const { Manual } = carregarBio();
  const s = porId();
  const f = Manual.aeBgBiologia;
  assert.deepEqual(s.conservacao.ae, [f[0]]);
  assert.deepEqual(s.ecossistemas.ae, [f[1]]);
  assert.deepEqual(s.celulas.ae, [f[2], f[4]]);
  assert.deepEqual(s.biomoleculas.ae, [f[3]]);
  assert.deepEqual(subtemas().map((x) => x.id), SUBTEMAS.map((x) => x.id));
  assert.equal(carregarBio().tema.titulo, 'Biodiversidade');
});

test('biologia: cada subtema tem ≥ 1 esquema ou figura que existe e 4–6 perguntas', () => {
  for (const s of subtemas()) {
    const esq = s.essencial.filter((b) => b.tipo === 'esquema');
    assert.ok(esq.length >= 1, s.id + ': sem esquema nem figura');
    for (const b of esq) {
      assert.ok(existeFicheiro('esquemas/bg/' + b.id + '.js'), s.id + ': ' + b.id + ' não existe');
      assert.ok(b.legenda && b.legenda.length > 20, s.id + ': ' + b.id + ' sem legenda');
    }
    assert.ok(s.quiz.length >= 4 && s.quiz.length <= 6, s.id + ': ' + s.quiz.length + ' perguntas');
    assert.ok(s.resumo.length >= 4, s.id + ': resumo curto');
  }
});

test('biologia: cada subtema tem os seus esquemas e figuras (conservação reutiliza a teia, ligada à extinção)', () => {
  const s = porId();
  const ids = (id) => s[id].essencial.filter((b) => b.tipo === 'esquema').map((b) => b.id);
  assert.ok(ids('ecossistemas').includes('bg-teia'));
  for (const id of ['bg-microscopio', 'fig-celula-animal', 'fig-celula-vegetal', 'fig-celula-procariotica']) assert.ok(ids('celulas').includes(id), 'celulas sem ' + id);
  assert.ok(ids('biomoleculas').includes('bg-enzima'));
  const teia = s.conservacao.essencial.find((b) => b.tipo === 'esquema');
  assert.equal(teia.id, 'bg-teia');
  assert.match(teia.legenda, /extin/);
});

test('biologia: cada opção errada e cada V/F tem o seu erro típico, com texto em EXCECOES, e cada explicação repete a opção escolhida', () => {
  const { Manual } = carregarBio();
  for (const s of subtemas()) {
    for (const p of s.quiz) {
      if (p.tipo === 'numerica') assert.ok(p.resolucao.length >= 1, p.id + ': sem resolução');
      else assert.ok(p.explicacao && p.explicacao.length > 20, p.id + ': sem explicação');
      const erros = p.errosTipicos || [];
      if (p.tipo === 'escolha') {
        const cobertas = new Set(erros.map((e) => e.opcao));
        p.opcoes.forEach((o, i) => { if (i !== p.correta) assert.ok(cobertas.has(i), p.id + ': opção sem erro típico: ' + o); });
        for (const e of erros) assert.ok(e.explicacao.includes(p.opcoes[e.opcao]), p.id + ': a explicação não repete a opção «' + p.opcoes[e.opcao] + '»');
      } else {
        assert.ok(erros.length >= 1, p.id + ': sem erro típico');
      }
      for (const e of erros) assert.ok(e.codigo in Manual.painel.EXCECOES, p.id + ': ' + e.codigo + ' sem texto em EXCECOES');
    }
  }
});

test('biologia: nenhum código de erro típico de Biodiversidade repete o de outro subtema ou de Geologia', () => {
  const todos = subtemas().flatMap((s) => s.quiz.flatMap((p) => (p.errosTipicos || []).map((e) => e.codigo)));
  const geo = ['conteudos/bg/geologia-metodos.js', 'conteudos/bg/geosfera.js']
    .map((f) => fs.readFileSync(path.join(RAIZ, f), 'utf8')).join('\n');
  for (const c of todos) assert.ok(!geo.includes("codigo: '" + c + "'"), 'código já usado em Geologia: ' + c);
  assert.ok(todos.every((c) => /^[a-z0-9_]+$/.test(c)));
});

// ---------- as perguntas de escolha e V/F não se adivinham ----------
const escolhas = () => subtemas().flatMap((s) => s.quiz).filter((p) => p.tipo === 'escolha');

test('biologia: as perguntas de escolha não se adivinham pela forma das opções (≤ 0,35)', () => {
  const ps = escolhas();
  assert.ok(ps.length >= 12, 'poucas perguntas de escolha: ' + ps.length);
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

test('biologia: as perguntas de escolha não se adivinham pelo eco do enunciado nem por qualificadores de um só lado (≤ 0,35)', () => {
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
  const QUAL = /(?<!\p{L})(só|também|todos|todas|mas|nenhum|nenhuma|apenas|sempre|nunca)(?!\p{L})/iu;
  const taxaQ = ps.reduce((n, p) => {
    const com = p.opcoes.map((o, i) => i).filter((i) => QUAL.test(p.opcoes[i]));
    return n + (com.length && com.length < p.opcoes.length && com.includes(p.correta) ? 1 / com.length : 0);
  }, 0) / ps.length;
  assert.ok(taxaQ <= 0.35, 'qualificadores de um só lado: ' + taxaQ.toFixed(3));
});

test('biologia: por pergunta, a opção certa nunca é a única a partilhar um radical de 5 letras com o enunciado', () => {
  const palavras = (t) => new Set(t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').match(/[a-z0-9]{3,}/g) || []);
  const VAZIAS = new Set(('que com dos das por para uma uns umas num numa nos nas aos sem mais muito pouco cada este esta esse essa isto '
    + 'qual quais como onde quando seu sua seus suas ele ela eles elas ser sao foi era ter tem tinha sobre entre ate desde pela pelo pelas '
    + 'pelos ainda tambem nao sim').split(' '));
  const radicais = (t) => new Set([...palavras(t)].filter((w) => !VAZIAS.has(w)).map((w) => w.slice(0, 5)));
  // exceções escritas (pergunta → razão); por agora nenhuma
  const EXCECOES_ECO = {};
  for (const p of escolhas()) {
    if (p.id in EXCECOES_ECO) continue;
    const E = radicais(p.enunciado);
    const com = p.opcoes.map((o, i) => i).filter((i) => [...radicais(p.opcoes[i])].some((k) => E.has(k)));
    assert.ok(!(com.length === 1 && com[0] === p.correta), p.id + ': só a opção certa repete o enunciado');
  }
});

test('biologia: em cada pergunta de escolha, nenhuma opção se destaca pelo comprimento (0,8 a 1,25 da média das outras)', () => {
  for (const p of escolhas()) {
    const L = p.opcoes.map((o) => o.length);
    L.forEach((x, i) => {
      const outras = L.filter((y, j) => j !== i);
      const razao = x / (outras.reduce((a, b) => a + b, 0) / outras.length);
      assert.ok(razao >= 0.8 && razao <= 1.25, p.id + ' opção ' + i + ': ' + razao.toFixed(2) + ' (' + L.join(' ') + ')');
    });
  }
});

test('biologia: nenhuma opção contém outra; as V/F não se adivinham respondendo sempre o mesmo (≤ 0,6)', () => {
  for (const p of escolhas()) {
    p.opcoes.forEach((o, i) => p.opcoes.forEach((x, j) => {
      if (i !== j) assert.ok(!o.includes(x.replace(/[.…]$/, '')), p.id + ': a opção ' + i + ' contém a ' + j);
    }));
  }
  const vf = subtemas().flatMap((s) => s.quiz).filter((p) => p.tipo === 'vf');
  assert.ok(vf.length >= 5);
  assert.ok(vf.filter((p) => p.correta === false).length / vf.length <= 0.6);
  assert.ok(vf.filter((p) => p.correta === true).length / vf.length <= 0.6);
});

// ---------- definições e valores ----------
test('biologia: os valores numéricos dos exemplos e das perguntas batem com Manual.biologia (verificar)', () => {
  const { Manual } = carregarBio();
  const B = Manual.biologia;
  assert.equal(B.ampliacaoTotal(10, 40), 400);
  assert.equal(B.dimensaoRealUm(12, 400), 30);
  assert.equal(B.energiaNivel(20000, 3), 200);
  const ex = subtemas().flatMap((s) => s.essencial).filter((b) => b.tipo === 'exemplo');
  assert.ok(ex.length >= 2, 'faltam exemplos resolvidos (energia, ampliação)');
  for (const b of ex) assert.ok(Math.abs(b.verificar() - b.resultado) < 1e-9, b.enunciado);
});

test('biologia: um termo, uma definição (citoplasma, ribossomas, parede, enzimas, microscópio, energia, setas)', () => {
  const { Manual } = carregarBio();
  const txt = (id) => JSON.stringify(porId()[id]);
  const todo = JSON.stringify(subtemas());
  // citoplasma: igual à descrição das figuras
  assert.match(txt('celulas'), /o citosol, meio gelatinoso, e os organelos nele mergulhados/);
  const fig = fs.readFileSync(path.join(RAIZ, 'esquemas/bg/fig-celula-animal.js'), 'utf8');
  assert.ok(fig.includes('o citosol, meio gelatinoso, e os organelos nele mergulhados'));
  // ribossomas sem membrana; centríolos também
  assert.match(txt('celulas'), /[Rr]ibossomas[\s\S]{0,120}(sem membrana|não têm membrana)/);
  assert.ok(!/ribossomas[^"]{0,40}organelos membranares/i.test(txt('celulas').replace(/não são organelos membranares/gi, '')));
  // fungos e bactérias também têm parede celular
  assert.match(txt('celulas'), /fungos/);
  assert.match(txt('celulas'), /peptidoglicano/);
  assert.match(txt('celulas'), /quitina/);
  // microscópio
  assert.match(txt('celulas'), /ampliação total = ocular × objetiva/);
  assert.match(txt('celulas'), /dimensão real = (tamanho da )?imagem ÷ ampliação/);
  assert.match(txt('celulas'), /× 1000|× 1 000|1 mm = 1000 µm/);
  // enzimas: frio inativa (reversível), calor e pH extremo desnaturam (irreversível)
  assert.match(txt('biomoleculas'), /frio[^"]{0,80}inativ/);
  assert.match(txt('biomoleculas'), /reversível/);
  assert.match(txt('biomoleculas'), /irreversível/);
  assert.match(txt('biomoleculas'), /desnatur/);
  // energia: flui e perde-se (≈ 10 % passa); matéria recicla; setas presa → predador
  assert.match(txt('ecossistemas'), /10 %/);
  assert.match(txt('ecossistemas'), /recicla/);
  assert.match(txt('ecossistemas'), /da presa para o predador/);
  // tecnologia de Química: grupos funcionais com os nomes de FQ-A
  for (const g of ['hidroxilo', 'carboxilo', 'amina', 'fosfato']) assert.ok(txt('biomoleculas').includes(g), 'falta o grupo ' + g);
  // ligações
  for (const l of ['glicosídica', 'éster', 'peptídica']) assert.ok(txt('biomoleculas').includes(l), 'falta a ligação ' + l);
  // categorias vêm só por descrição (sem critérios numéricos da UICN)
  assert.ok(!/critério|km²|indivíduos maduros/i.test(txt('conservacao')));
  assert.ok(Manual.dadosBiologia.listaVermelha.categorias.every((c) => txt('conservacao').toLowerCase().includes(c.nome)), 'falta uma categoria da Lista Vermelha');
  assert.ok(todo.includes('Bioblitz'));
});

test('biologia: Lista Vermelha — só espécies verificadas de Manual.dadosBiologia, cada uma com a sua escala e sem anos por confirmar', () => {
  const { Manual } = carregarBio();
  const L = Manual.dadosBiologia.listaVermelha;
  const s = porId().conservacao;
  const verificadas = L.especies.filter((e) => e.verificado === true);
  const porVerificar = L.especies.filter((e) => e.verificado !== true);
  assert.ok(verificadas.length >= 5 && porVerificar.length >= 1);
  const pagina = JSON.stringify([s.essencial, s.quiz, s.resumo]);
  // a página nunca nomeia uma espécie por verificar
  for (const e of porVerificar) assert.ok(!pagina.toLowerCase().includes(e.nome.toLowerCase().split(' (')[0]), 'espécie por verificar na página: ' + e.nome);
  // cada bloco ou pergunta que nomeia uma espécie verificada diz a sua escala
  const unidades = [...s.essencial.map((b) => JSON.stringify(b)), ...s.quiz.map((p) => JSON.stringify(p))];
  for (const u of unidades) {
    for (const e of verificadas) {
      if (!u.includes(e.nome)) continue;
      assert.ok(u.includes(e.escala === 'global' ? 'globalmente' : 'em Portugal'), e.nome + ' sem a escala (' + e.ambito + ')');
      // nunca se misturam as duas escalas no mesmo item
      assert.ok(e.escala === 'global' ? !/em Portugal/.test(u) : !/globalmente/.test(u), e.nome + ': mistura as duas escalas');
    }
  }
  // o quadro lista exatamente as verificadas, cada uma com a categoria e a escala certas, e só mostra o ano verificado
  const quadro = s.essencial.find((b) => b.tipo === 'quadro' && b.linhas.some((l) => l.join(' ').toLowerCase().includes('dodó')));
  assert.ok(quadro, 'falta o quadro de exemplos da Lista Vermelha');
  assert.equal(quadro.linhas.length, verificadas.length);
  for (const e of verificadas) {
    const cat = L.categorias.find((c) => c.sigla === e.categoria).nome;
    const l = quadro.linhas.find((x) => x[0].replace(/\*/g, '').toLowerCase() === e.nome.toLowerCase());
    assert.ok(l, 'falta ' + e.nome);
    assert.ok(l[2].toLowerCase().includes(cat), e.nome + ': categoria ' + cat);
    if (e.escala === 'global') {
      assert.ok(l[1].includes('globalmente') && !l[1].includes('em Portugal'), e.nome + ': escala');
      assert.equal(l[1].includes(String(e.ano)), e.anoVerificado === true, e.nome + ': ano ' + e.ano + ' (verificado: ' + e.anoVerificado + ')');
    } else {
      assert.ok(l[1].includes(e.ambito) && !l[1].includes('globalmente'), e.nome + ': âmbito ' + e.ambito);
    }
  }
  // a foca-monge só se diz «em Portugal», nunca «globalmente»
  const foca = quadro.linhas.find((l) => /foca-monge/i.test(l[0]));
  assert.ok(foca && /em Portugal \(só a população da Madeira\)/.test(foca[1]) && !/globalmente/.test(foca.join(' ')));
  assert.ok(!/globalmente[^"]{0,80}foca-monge|foca-monge[^"]{0,80}globalmente/.test(pagina));
  // as perguntas que falam de estatutos usam espécies verificadas
  const q = s.quiz.find((p) => p.id === 'conservacao-q02');
  assert.match(JSON.stringify(q), /condor-da-Califórnia/);
  // a linha das fontes diz que são secundárias e a data
  assert.match(pagina, /Estatutos verificados em 3 de dezembro de 2026 em fontes secundárias/);
});

test('biologia: atividades práticas e curiosidades — MOC em celulas, Bioblitz em conservacao, curiosidades de uma só frase', () => {
  const s = porId();
  const moc = JSON.stringify(s.celulas.essencial);
  assert.match(moc, /observação de células ao MOC/);
  assert.match(moc, /[Pp]rocedimento/);
  assert.match(moc, /cebola/);
  assert.match(moc, /[Mm]ucosa bucal/);
  assert.match(moc, /elódea/);
  assert.ok(!/Bioblitz/.test(JSON.stringify(s.ecossistemas)) && !/Bioblitz/.test(JSON.stringify(s.biomoleculas)));
  const bio = JSON.stringify(s.conservacao.essencial);
  assert.match(bio, /Bioblitz/);
  assert.match(bio, /[Pp]rocedimento/);
  for (const sub of subtemas()) {
    for (const b of sub.essencial.filter((x) => x.tipo === 'texto' && /^\*\*Curiosidade/.test(x.texto))) {
      const corpo = b.texto.replace(/^\*\*Curiosidade\.\*\*\s*/, '');
      assert.equal((corpo.match(/[.!?](\s|$)/g) || []).length, 1, sub.id + ': a curiosidade tem mais de uma frase');
    }
  }
});

test('biologia: terminologia das AE e sem logaritmos nem DNA-replicação (11.º ano)', () => {
  const todo = JSON.stringify(subtemas());
  for (const t of ['produtores', 'consumidores', 'decompositores', 'procariótica', 'eucariótica', 'organelos', 'prótidos', 'glícidos', 'lípidos', 'ácidos nucleicos']) {
    assert.ok(todo.includes(t), 'falta o termo ' + t);
  }
  assert.ok(!/replicação|tradução|transcrição/i.test(todo), 'síntese de proteínas e replicação são do 11.º ano');
  assert.ok(!/«hipertónico|«hipotónico/.test(todo));
});
