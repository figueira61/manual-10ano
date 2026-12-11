const { test, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const { carregar } = require('./ajuda.js');

let P;
beforeEach(() => {
  P = carregar('esquemas/port/calculo-portugues.js').portugues;
});

const unicos = (a) => new Set(a.map((e) => e.id)).size === a.length;
const letra = (c) => c !== undefined && /[\p{L}\p{N}]/u.test(c);
// Posição da primeira ocorrência de `x` em `t` como palavra inteira, a partir de `de`; -1 se não houver.
function pos(t, x, de = 0) {
  let i = t.indexOf(x, de);
  while (i >= 0) {
    if (!letra(t[i - 1]) && !letra(t[i + x.length])) return i;
    i = t.indexOf(x, i + 1);
  }
  return -1;
}
function textos(v, acc = []) {
  if (typeof v === 'string') acc.push(v);
  else if (Array.isArray(v)) v.forEach((x) => textos(x, acc));
  else if (v && typeof v === 'object') Object.values(v).forEach((x) => textos(x, acc));
  return acc;
}

test('contagens mínimas e ids únicos', () => {
  const evo = P.fonologia.filter((e) => !e.uso);
  const uso = P.fonologia.filter((e) => e.uso);
  assert.ok(evo.length >= 40, 'evolução ' + evo.length);
  assert.ok(uso.length >= 10, 'uso ' + uso.length);
  assert.ok(P.pares.length >= 15);
  assert.ok(P.semantica.length >= 10);
  assert.ok(P.origem.length >= 20);
  assert.ok(P.anaforas.length >= 25);
  for (const k of ['fonologia', 'pares', 'semantica', 'origem', 'anaforas']) assert.ok(unicos(P[k]), 'ids repetidos em ' + k);
  assert.equal(new Set(P.PROCESSOS.map((p) => p.nome)).size, P.PROCESSOS.length);
});

test('PROCESSOS: nomes da spec, grupos corretos', () => {
  const grupos = {
    inserção: ['prótese', 'epêntese', 'paragoge'],
    supressão: ['aférese', 'síncope', 'apócope'],
    alteração: ['assimilação', 'dissimilação', 'metátese', 'sonorização', 'palatalização', 'vocalização', 'nasalização',
      'desnasalização', 'ditongação', 'monotongação', 'crase', 'sinérese', 'redução vocálica'],
  };
  for (const [g, nomes] of Object.entries(grupos)) {
    assert.deepEqual(P.PROCESSOS.filter((p) => p.grupo === g).map((p) => p.nome), nomes);
  }
  for (const p of P.PROCESSOS) assert.ok(p.definicao.length > 10);
});

test('fonologia: processos existentes e cadeia que liga do étimo à palavra', () => {
  const nomes = P.PROCESSOS.map((p) => p.nome);
  for (const e of P.fonologia) {
    assert.ok(e.cadeia.length >= 1, e.id);
    const inicio = e.uso ? e.padrao : e.etimo;
    const fim = e.uso ? e.fala : e.palavra;
    assert.equal(e.cadeia[0].de, inicio, e.id + ' início');
    assert.equal(e.cadeia[e.cadeia.length - 1].para, fim, e.id + ' fim');
    e.cadeia.forEach((p, i) => {
      assert.ok(nomes.includes(p.processo), e.id + ': processo ' + p.processo);
      assert.notEqual(p.de, p.para, e.id + ' passo sem mudança');
      if (i > 0) assert.equal(p.de, e.cadeia[i - 1].para, e.id + ' passo ' + i);
    });
  }
});

test('processosDe e temProcesso', () => {
  const lua = P.processosDe('lua');
  assert.ok(lua.includes('síncope') && lua.includes('desnasalização'));
  assert.ok(lua.indexOf('síncope') < lua.indexOf('desnasalização'));
  assert.ok(P.temProcesso('lua', 'nasalização'));
  assert.ok(!P.temProcesso('lua', 'prótese'));
  assert.deepEqual(P.processosDe('estar'), ['prótese', 'apócope']);
  assert.deepEqual(P.processosDe('cheio').slice(-2), ['desnasalização', 'epêntese']);
  for (const id of ['leite', 'feito', 'primeiro']) assert.ok(P.temProcesso(id, 'assimilação'), id);
  assert.deepEqual(P.processosDe('uso-ta'), ['aférese']);
  assert.deepEqual(P.processosDe('inexistente'), []);
  assert.equal(P.temProcesso('inexistente', 'síncope'), false);
});

test('fontes: «Modelo baseado em …» ou «a confirmar», nunca «consultado em»', () => {
  for (const k of ['fonologia', 'pares', 'semantica', 'origem']) {
    for (const e of P[k]) {
      assert.ok(typeof e.fonte === 'string' && e.fonte.length > 0, k + ' ' + e.id);
      assert.ok(!/consultado em/i.test(e.fonte), e.id);
      assert.ok(/^Modelo baseado em /.test(e.fonte) || /a confirmar com o manual/.test(e.fonte), e.id);
    }
  }
  for (const e of P.origem.filter((o) => o.tipo === 'periodo')) assert.equal(e.datasAConfirmar, true);
});

test('toda a entrada de todos os corpora tem fonte', () => {
  for (const k of ['fonologia', 'pares', 'semantica', 'origem', 'anaforas']) {
    for (const e of P[k]) {
      assert.ok(typeof e.fonte === 'string' && e.fonte.length > 0, k + ' ' + e.id);
      assert.ok(!/consultado em/i.test(e.fonte), e.id);
    }
  }
  for (const e of P.anaforas) assert.equal(e.fonte, 'Texto escrito para o manual interativo');
});

test('pares: tipos, vias e étimos coerentes', () => {
  for (const p of P.pares) {
    assert.ok(['divergentes', 'convergentes'].includes(p.tipo), p.id);
    assert.ok(p.palavras.length >= 2, p.id);
    if (p.tipo === 'divergentes') {
      assert.equal(p.etimos.length, 1, p.id);
      assert.ok(p.palavras.some((w) => w.via === 'popular') && p.palavras.some((w) => w.via === 'erudita'), p.id);
      assert.equal(new Set(p.palavras.map((w) => w.palavra)).size, p.palavras.length, p.id);
    } else {
      assert.ok(p.etimos.length >= 2, p.id);
      assert.equal(new Set(p.palavras.map((w) => w.palavra)).size, 1, p.id + ' mesma forma');
      for (const w of p.palavras) {
        assert.equal(w.via, null);
        assert.ok(p.etimos.includes(w.etimo), p.id);
      }
      assert.equal(new Set(p.palavras.map((w) => w.etimo)).size, p.palavras.length, p.id);
    }
    for (const w of p.palavras) assert.ok(w.sentido && w.sentido.length > 2, p.id);
  }
  assert.ok(P.pares.some((p) => p.tipo === 'divergentes') && P.pares.some((p) => p.tipo === 'convergentes'));
});

test('semântica: mudança válida e campos preenchidos', () => {
  for (const s of P.semantica) {
    assert.ok(['alargamento', 'restrição', 'mudança'].includes(s.mudanca), s.id);
    for (const c of ['palavra', 'etimo', 'sentidoEtimo', 'sentidoAtual']) assert.ok(s[c] && s[c].length > 1, s.id + ' ' + c);
    assert.notEqual(s.sentidoEtimo, s.sentidoAtual);
  }
  for (const m of ['alargamento', 'restrição', 'mudança']) assert.ok(P.semantica.some((s) => s.mudanca === m), m);
});

test('origem: campos por tipo; os nove países da CPLP', () => {
  for (const o of P.origem) {
    assert.ok(['periodo', 'palavra', 'pais'].includes(o.tipo), o.id);
    if (o.tipo === 'periodo') for (const c of ['nome', 'inicio', 'fim']) assert.ok(o[c], o.id + ' ' + c);
    if (o.tipo === 'palavra') {
      for (const c of ['palavra', 'lingua', 'etimo', 'sentido']) assert.ok(o[c], o.id + ' ' + c);
      assert.ok(['substrato', 'superstrato'].includes(o.estrato), o.id);
    }
    if (o.tipo === 'pais') for (const c of ['nome', 'capital', 'continente']) assert.ok(o[c], o.id + ' ' + c);
  }
  const paises = P.origem.filter((o) => o.tipo === 'pais').map((o) => o.nome).sort();
  assert.deepEqual(paises, ['Angola', 'Brasil', 'Cabo Verde', 'Guiné Equatorial', 'Guiné-Bissau', 'Moçambique', 'Portugal',
    'São Tomé e Príncipe', 'Timor-Leste'].sort());
  assert.ok(P.origem.filter((o) => o.tipo === 'periodo').length >= 5);
  assert.ok(P.origem.some((o) => o.tipo === 'palavra' && o.lingua === 'árabe'));
  assert.ok(P.origem.some((o) => o.tipo === 'palavra' && o.lingua === 'germânico'));
});

test('anáforas: expressão e antecedente no texto, na ordem certa', () => {
  const tipos = ['pronominal', 'repetição', 'sinonímia', 'hiperonímia', 'hiponímia', 'expressão nominal', 'elipse'];
  for (const a of P.anaforas) {
    assert.ok(tipos.includes(a.tipo), a.id);
    assert.equal(typeof a.catafora, 'boolean', a.id);
    const ia = a.texto.indexOf(a.antecedente);
    assert.ok(ia >= 0, a.id + ' antecedente no texto');
    assert.ok(pos(a.texto, a.expressao) >= 0, a.id + ' expressão no texto');
    if (a.catafora === false) {
      assert.ok(pos(a.texto, a.expressao, ia + a.antecedente.length) >= 0, a.id + ' antecedente antes da expressão');
    } else {
      assert.ok(pos(a.texto, a.expressao) < ia, a.id + ' catáfora: expressão antes');
    }
  }
  for (const t of tipos) assert.ok(P.anaforas.filter((a) => a.tipo === t && !a.catafora).length >= 3, t);
  assert.ok(P.anaforas.some((a) => a.catafora));
});

test('nenhuma string contém $', () => {
  for (const t of textos([P.PROCESSOS, P.fonologia, P.pares, P.semantica, P.origem, P.anaforas])) {
    assert.ok(!t.includes('$'), t);
  }
});
