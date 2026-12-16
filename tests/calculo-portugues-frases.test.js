const { test, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const { carregar } = require('./ajuda.js');

const FRASES = 'esquemas/port/calculo-portugues-frases.js';
const PALAVRAS = 'esquemas/port/calculo-portugues.js';

// Ordem do validador e de verificar-geradores: alfabética (o «-» antecede o «.»), logo as frases carregam primeiro.
let P;
beforeEach(() => {
  P = carregar(FRASES, PALAVRAS).portugues;
});

const NOMES = [
  'sujeito', 'predicado', 'vocativo', 'modificador de frase', 'complemento direto', 'complemento indireto',
  'complemento oblíquo', 'complemento agente da passiva', 'predicativo do sujeito', 'predicativo do complemento direto',
  'modificador do grupo verbal', 'complemento do nome', 'complemento do adjetivo', 'modificador do nome restritivo',
  'modificador do nome apositivo',
];
const TIPOS = [
  'subordinante', 'coordenada', 'coordenada copulativa', 'coordenada adversativa', 'coordenada disjuntiva',
  'coordenada conclusiva', 'coordenada explicativa', 'subordinada substantiva completiva',
  'subordinada substantiva relativa', 'subordinada adjetiva relativa restritiva',
  'subordinada adjetiva relativa explicativa', 'subordinada adverbial causal', 'subordinada adverbial final',
  'subordinada adverbial temporal', 'subordinada adverbial concessiva', 'subordinada adverbial condicional',
  'subordinada adverbial consecutiva', 'subordinada adverbial comparativa',
];
// Auxiliares aceites numa locução verbal (uma locução conta como um só verbo): estar a + inf, ter + particípio,
// ir + inf, haver de, poder e dever + inf.
const AUXILIARES = [
  'estou', 'estás', 'está', 'estamos', 'estão', 'estava', 'estavas', 'estávamos', 'estavam',
  'tenho', 'tens', 'tem', 'temos', 'têm', 'tinha', 'tinhas', 'tínhamos', 'tinham',
  'vou', 'vais', 'vai', 'vamos', 'vão', 'ia', 'ias', 'íamos', 'iam',
  'hei', 'hás', 'há', 'havemos', 'hão',
  'posso', 'podes', 'pode', 'podemos', 'podem', 'devo', 'deves', 'deve', 'devemos', 'devem',
  'foi', 'foram', 'é', 'são', 'era', 'eram',
];
const CONECTORES = {
  'coordenada copulativa': ['e', 'nem'],
  'coordenada adversativa': ['mas', 'porém', 'contudo', 'no entanto', 'todavia'],
  'coordenada disjuntiva': ['ou'],
  'coordenada conclusiva': ['logo', 'portanto', 'por isso', 'por conseguinte'],
  'coordenada explicativa': ['que', 'pois'],
  'subordinada adverbial causal': ['porque', 'como', 'visto que', 'já que', 'uma vez que'],
  'subordinada adverbial final': ['para que', 'a fim de que'],
  'subordinada adverbial temporal': ['quando', 'enquanto', 'assim que', 'logo que', 'depois que', 'antes que'],
  'subordinada adverbial concessiva': ['embora', 'ainda que', 'mesmo que'],
  'subordinada adverbial condicional': ['se', 'caso', 'a menos que'],
  'subordinada adverbial consecutiva': ['que'],
  'subordinada adverbial comparativa': ['do que'],
  'subordinada substantiva completiva': ['que', 'se'],
  'subordinada substantiva relativa': ['quem'],
};

// Heurística: palavras em -ar/-er/-ir/-or/-ndo que não sejam parte de uma locução verbal declarada nem exceções.
const EXCECOES_NAO_FINITO = ['mar', 'ar', 'quando', 'jantar', 'lugar', 'dor', 'amor', 'melhor', 'pior', 'maior', 'menor', 'cor', 'por', 'sempre', 'nem'];
function naoFinitas(texto, verbo) {
  const loc = verbo.split(' ');
  const permitidas = loc.length > 1 ? loc.slice(1) : [];
  return texto.toLowerCase().split(/[^\p{L}]+/u).filter((p) => p &&
    /(ndo|ar|er|ir|ôr)$/.test(p) && !EXCECOES_NAO_FINITO.includes(p) && !permitidas.includes(p) && p !== 'for');
}
const sem = (t) => t.replace(/[,.;:!?]+$/, '');
const letra = (c) => c !== undefined && /[\p{L}\p{N}]/u.test(c);
function ocorrencias(t, x) {
  let n = 0;
  let i = t.indexOf(x);
  while (i >= 0) {
    if (!letra(t[i - 1]) && !letra(t[i + x.length])) n++;
    i = t.indexOf(x, i + 1);
  }
  return n;
}
function textos(v, acc = []) {
  if (typeof v === 'string') acc.push(v);
  else if (Array.isArray(v)) v.forEach((x) => textos(x, acc));
  else if (v && typeof v === 'object') Object.values(v).forEach((x) => textos(x, acc));
  return acc;
}

test('contagens mínimas e ids únicos', () => {
  assert.ok(P.frases.length >= 60);
  assert.ok(P.complexas.length >= 50);
  for (const n of [1, 2, 3]) assert.ok(P.frases.filter((f) => f.nivel === n).length >= 15, 'nível ' + n);
  for (const l of [P.frases, P.complexas]) assert.equal(new Set(l.map((e) => e.id)).size, l.length);
  assert.equal(new Set(P.frases.map((f) => f.texto)).size, P.frases.length);
  assert.equal(new Set(P.complexas.map((f) => f.texto)).size, P.complexas.length);
});

test('FUNCOES: os 15 nomes fixos, com nível, definição e teste', () => {
  assert.deepEqual(P.FUNCOES.map((f) => f.nome).sort(), [...NOMES].sort());
  for (const f of P.FUNCOES) {
    assert.ok(['frase', 'grupo verbal', 'grupo nominal'].includes(f.nivel), f.nome);
    assert.ok(f.definicao.length > 10 && f.teste.length > 10, f.nome);
  }
});

test('frases: funções válidas, reconstrução do texto, um verbo e sujeito coerente', () => {
  for (const f of P.frases) {
    assert.ok([1, 2, 3].includes(f.nivel), f.id);
    assert.ok([null, 'subentendido', 'indeterminado', 'expletivo'].includes(f.sujeitoNulo), f.id);
    assert.equal(f.constituintes.map((c) => c.t).join(' '), f.texto, f.id);
    assert.equal(f.constituintes.filter((c) => c.funcao === null).length, 1, f.id + ': um verbo');
    const sujeitos = f.constituintes.filter((c) => c.funcao === 'sujeito').length;
    assert.equal(sujeitos, f.sujeitoNulo === null ? 1 : 0, f.id + ': sujeito');
    for (const c of f.constituintes) {
      assert.ok(c.funcao === null || NOMES.includes(c.funcao), f.id + ' ' + c.t);
      assert.ok(c.teste && c.teste.length > 10, f.id + ' ' + c.t);
      assert.ok(c.funcao !== 'predicado', f.id);
      for (const i of c.internos || []) {
        assert.ok(NOMES.includes(i.funcao), f.id + ' ' + i.t);
        assert.ok(c.t.includes(i.t), f.id + ': interno dentro do constituinte');
        assert.ok(i.teste && i.teste.length > 10, f.id);
        assert.ok(['complemento do nome', 'complemento do adjetivo', 'modificador do nome restritivo',
          'modificador do nome apositivo'].includes(i.funcao), f.id);
      }
      // cada constituinte surge uma só vez na frase (o destaque não pode ser ambíguo)
      assert.equal(ocorrencias(f.texto, sem(c.t)), 1, f.id + ' repetido: ' + c.t);
    }
  }
});

test('frases: testes de substituição e agente da passiva', () => {
  for (const f of P.frases) {
    for (const c of f.constituintes) {
      if (c.funcao === 'complemento direto') assert.match(c.teste, /^Substitui-se por «(o|a|os|as)»: «.*-(l|n)?(o|a|os|as)\b/u, f.id);
      if (c.funcao === 'complemento indireto') assert.match(c.teste, /lhes?/, f.id);
      if (c.funcao === 'complemento agente da passiva') assert.match(c.t, /^(por|pelo|pela|pelos|pelas)\s/, f.id);
    }
    if (f.constituintes.some((c) => c.funcao === 'complemento agente da passiva')) {
      assert.match(f.constituintes.find((c) => c.funcao === null).t, /^(foi|foram|é|são|era|eram)\s/, f.id);
    }
    if (f.constituintes.some((c) => c.funcao === 'predicativo do complemento direto')) {
      assert.ok(f.constituintes.some((c) => c.funcao === 'complemento direto'), f.id);
    }
  }
});

test('frases: ambiguidades marcadas com alternativas que não repetem a função', () => {
  let n = 0;
  for (const f of P.frases) {
    for (const c of f.constituintes) {
      if (c.alternativas !== undefined) {
        assert.equal(c.ambiguo, true, f.id);
        assert.ok(c.alternativas.length >= 1, f.id);
        assert.ok(!c.alternativas.includes(c.funcao), f.id);
        for (const a of c.alternativas) assert.ok(NOMES.includes(a), f.id + ' ' + a);
      }
      if (c.ambiguo) {
        n++;
        assert.ok(Array.isArray(c.alternativas), f.id);
      }
    }
  }
  assert.ok(n >= 1);
});

test('frases: funcaoDe devolve a função (sem pontuação) ou null', () => {
  assert.equal(P.funcaoDe('f01', 'O Pedro'), 'sujeito');
  assert.equal(P.funcaoDe('f01', 'o jornal'), 'complemento direto');
  assert.equal(P.funcaoDe('f01', 'o jornal.'), 'complemento direto');
  assert.equal(P.funcaoDe('f01', 'lê'), null);
  assert.equal(P.funcaoDe('f01', 'xpto'), null);
  assert.equal(P.funcaoDe('nao-existe', 'O Pedro'), null);
  const f = P.frases.find((x) => x.constituintes.some((c) => c.internos));
  const c = f.constituintes.find((x) => x.internos);
  assert.equal(P.funcaoDe(f.id, c.internos[0].t), c.internos[0].funcao);
  for (const fr of P.frases) for (const k of fr.constituintes) assert.equal(P.funcaoDe(fr.id, k.t), k.funcao, fr.id);
});

test('complexas: reconstrução, tipos, conectores e um só verbo finito por oração', () => {
  for (const c of P.complexas) {
    assert.ok(c.oracoes.length >= 2, c.id);
    assert.equal(c.oracoes.map((o) => o.t).join(' '), c.texto, c.id);
    let pos = 0;
    c.oracoes.forEach((o, k) => {
      assert.ok(TIPOS.includes(o.tipo), c.id + ' ' + o.tipo);
      assert.ok(o.conector === null || typeof o.conector === 'string', c.id);
      if (o.conector !== null) assert.ok(o.t.toLowerCase().includes(o.conector), c.id + ' conector');
      if (CONECTORES[o.tipo]) assert.ok(CONECTORES[o.tipo].includes(o.conector), c.id + ' ' + o.tipo + ' ' + o.conector);
      if (o.tipo === 'subordinante' || o.tipo === 'coordenada') assert.equal(o.conector, null, c.id);
      // verbo finito, ou locução com auxiliar da lista
      assert.ok(o.verbo && o.t.includes(o.verbo), c.id + ' verbo');
      const pal = o.verbo.split(' ');
      if (pal.length > 1) {
        assert.ok(AUXILIARES.includes(pal[0].toLowerCase()), c.id + ' auxiliar ' + pal[0]);
        assert.ok(pal.length <= 3, c.id);
        assert.ok(/(r|ado|ido|to|so|cho)$/.test(pal[pal.length - 1]) || /^a$/.test(pal[1]), c.id + ' ' + o.verbo);
        if (pal[0] === 'está' || pal[0] === 'estava' || pal[0] === 'estão') assert.ok(pal.length === 3 && pal[1] === 'a', c.id);
      } else {
        assert.ok(!/(ndo|ar|er|ir|or)$/.test(pal[0]) || pal[0] === 'for', c.id + ' não finito: ' + pal[0]);
      }
      // cada oração tem um só verbo: nenhuma outra forma verbal do corpus de verbos aparece duas vezes
      assert.equal(ocorrencias(o.t, pal[0]), 1, c.id + ' verbo repetido');
      assert.deepEqual(naoFinitas(o.t, o.verbo), [], c.id + ' forma não finita no texto da oração');
      // uma oração com conector começa por ele (correlativos incluídos); e só os conectores conhecidos aparecem
      if (o.conector !== null) assert.ok(o.t.toLowerCase().startsWith(o.conector + ' '), c.id + ' começa pelo conector');
      const conhecidos = [...new Set(Object.values(CONECTORES).flat()), 'quem', 'onde', 'por conseguinte'];
      const inicio = conhecidos.filter((k) => o.t.toLowerCase().startsWith(k + ' '));
      if (inicio.length && o.tipo !== 'subordinante') assert.notEqual(o.conector, null, c.id + ' começa por conector sem o registar');
      // antecedente das relativas adjetivas imediatamente antes
      const antes = c.texto.slice(0, pos).replace(/[,\s]+$/, '');
      if (o.tipo.startsWith('subordinada adjetiva')) {
        assert.ok(o.antecedente, c.id + ' antecedente');
        assert.ok(antes.endsWith(o.antecedente), c.id + ' antecedente imediatamente antes');
        assert.equal(o.tipo.endsWith('explicativa'), /,\s*$/.test(c.texto.slice(0, pos)), c.id + ' vírgula');
      } else {
        assert.equal(o.antecedente, undefined, c.id + ' antecedente só nas adjetivas');
      }
      if (o.tipo === 'subordinada substantiva relativa') assert.equal(o.conector, 'quem', c.id);
      pos += o.t.length + 1;
      void k;
    });
    const subord = c.oracoes.filter((o) => o.tipo.startsWith('subordinada')).length;
    const subordinantes = c.oracoes.filter((o) => o.tipo === 'subordinante').length;
    const coord = c.oracoes.filter((o) => o.tipo.startsWith('coordenada')).length;
    if (subord > 0) assert.ok(subordinantes >= 1, c.id + ' sem subordinante');
    else assert.equal(subordinantes, 0, c.id + ' subordinante sem subordinada');
    if (coord > 0) {
      assert.equal(subord, 0, c.id + ' mistura de coordenação e subordinação');
      assert.equal(c.oracoes[0].tipo, 'coordenada', c.id);
    }
  }
});

test('complexas: todos os tipos de oração têm exemplos e o conector das explicativas segue um imperativo ou afirmação', () => {
  const tipos = new Set(P.complexas.flatMap((c) => c.oracoes.map((o) => o.tipo)));
  for (const t of TIPOS) assert.ok(tipos.has(t), 'sem exemplos: ' + t);
  for (const c of P.complexas) {
    c.oracoes.forEach((o, k) => {
      if (o.tipo === 'coordenada explicativa') {
        assert.equal(k, 1, c.id);
        assert.ok(c.oracoes[0].t.endsWith(','), c.id + ' a explicativa vem depois de vírgula');
        assert.ok(c.explicativaClara === undefined, c.id + ' campo removido');
      }
    });
  }
});

test('naoFinitas apanha o infinitivo que o campo verbo não mostra (regressão do antigo c09)', () => {
  assert.deepEqual(naoFinitas('mas quis sair.', 'quis'), ['sair']);
  assert.deepEqual(naoFinitas('Quis sair,', 'Quis'), ['sair']);
  assert.deepEqual(naoFinitas('pois vai chover.', 'vai chover'), []);
  assert.deepEqual(naoFinitas('Saí cedo,', 'Saí'), []);
});

test('contarOracoes e classeDe', () => {
  const c = P.complexas[0];
  assert.equal(P.contarOracoes(c.id), c.oracoes.length);
  assert.equal(P.contarOracoes(P.frases[0].id), 1);
  assert.equal(P.contarOracoes('nao-existe'), 0);
  for (const x of P.complexas) for (const o of x.oracoes) assert.equal(P.classeDe(x.id, o.t), o.tipo);
  assert.equal(P.classeDe(c.id, sem(c.oracoes[1].t)), c.oracoes[1].tipo);
  assert.equal(P.classeDe(c.id, 'xpto'), null);
});

test('nenhuma string contém $; o módulo é independente da ordem de carregamento', () => {
  for (const t of textos([P.FUNCOES, P.frases, P.complexas])) assert.ok(!t.includes('$'), t);
  const Q = carregar(PALAVRAS, FRASES).portugues;
  assert.ok(Q.frases.length >= 60 && Q.fonologia.length >= 1 && Q.processosDe && Q.funcaoDe);
  assert.equal(Q.processosDe('lobo')[0], 'sonorização');
});

test('pronominalização: nenhuma forma enclítica mal formada a seguir a -r, -s ou -z', () => {
  const t = require('fs').readFileSync(require('path').join(__dirname, '..', 'esquemas', 'port', 'calculo-portugues-frases.js'), 'utf8');
  assert.doesNotMatch(t, /[rsz]-[oa]s?\b/);
});

test('o teste do complemento oblíquo refuta «o» e «lhe»; «vive em» fala de lugar ou de destino; o apositivo não exige duas vírgulas', () => {
  const obl = P.frases.flatMap((f) => f.constituintes).filter((k) => k.funcao === 'complemento oblíquo' && !k.ambiguo);
  assert.ok(obl.length > 3);
  for (const k of obl) assert.ok(/nem por «lhe»/.test(k.teste), k.teste);
  const sara = P.frases.find((f) => f.texto === 'A Sara vive em Évora.');
  assert.ok(JSON.stringify(sara).includes('lugar ou o destino'));
  assert.ok(P.FUNCOES.find((f) => f.nome === 'modificador do nome apositivo').definicao.includes('isolado por vírgula'));
});

test('as frases de transferência (9 ordens de cada modelo) vêm marcadas `gerada`; as outras não', () => {
  const geradas = P.frases.filter((f) => f.gerada);
  assert.equal(geradas.length, 72);
  assert.ok(geradas.every((f) => f.nivel === 3));
  assert.equal(P.frases.filter((f) => f.nivel === 3 && !f.gerada).length, 57);
});
