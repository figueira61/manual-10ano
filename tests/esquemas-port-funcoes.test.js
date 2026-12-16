const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { carregar } = require('./ajuda.js');
const { criarDocumento } = require('./dom-minimo.js');

// Esquema pt-funcoes (quadro de funções sintáticas).
const BASE = ['js/aleatorio.js', 'js/nucleo.js', 'esquemas/port/calculo-portugues-frases.js', 'esquemas/port/calculo-portugues.js', 'esquemas/nucleo/controlos.js', 'esquemas/nucleo/figura.js', 'esquemas/port/pt-funcoes.js'];

function montar(opcoes) {
  globalThis.document = criarDocumento();
  document.documentElement = document.createElement('html');
  const M = carregar(...BASE);
  const el = document.createElement('div');
  const montado = M.esquemas.obter('pt-funcoes').montar(el, opcoes || {});
  return { M, el, montado };
}
const tecla = (alvo, key) => alvo.dispatch('keydown', { key, preventDefault() {}, stopPropagation() {} });
const botoes = (el, cl) => Array.from(el.querySelectorAll('button' + (cl ? '.' + cl : '')));
const constituintes = (el) => botoes(el, 'pt-const');
const paleta = (el, nome) => botoes(el, 'pt-funcao').find((b) => b.textContent === nome);
const todos = (no) => (no.childNodes || []).flatMap((c) => [c].concat(todos(c)));
const norm = (t) => t.replace(/[,.;:!?]+$/, '');

test('monta com cada frase do corpus; um botão por constituinte com função, o verbo não é marcável', () => {
  const { M } = montar();
  assert.ok(M.portugues.frases.length >= 70);
  M.portugues.frases.forEach((f) => {
    const { el } = montar({ fraseId: f.id });
    const esperados = f.constituintes.filter((k) => k.funcao).length;
    assert.equal(constituintes(el).length, esperados, f.id);
    f.constituintes.filter((k) => !k.funcao).forEach((k) => {
      assert.ok(!constituintes(el).some((b) => b.textContent.startsWith(k.t)), 'verbo marcável: ' + k.t);
      assert.ok(el.textContent.includes(k.t), f.id);
    });
  });
});

test('marcar: paleta e constituinte põem aria-pressed e o nome da função no botão (nos dois sentidos)', () => {
  const { el } = montar({ fraseId: 'f01' });
  const [b0, b1] = constituintes(el);
  assert.equal(b0.getAttribute('aria-pressed'), 'false');
  paleta(el, 'sujeito').click();
  assert.equal(paleta(el, 'sujeito').getAttribute('aria-pressed'), 'true');
  b0.click();
  assert.equal(b0.getAttribute('aria-pressed'), 'true');
  assert.ok(b0.textContent.includes('sujeito'));
  assert.equal(paleta(el, 'sujeito').getAttribute('aria-pressed'), 'false');
  // constituinte primeiro, função depois
  b1.click();
  paleta(el, 'complemento direto').click();
  assert.equal(b1.getAttribute('aria-pressed'), 'true');
  assert.ok(b1.textContent.includes('complemento direto'));
});

test('Verificar mostra certo/errado, a função certa e o teste do corpus', () => {
  const { M, el } = montar({ fraseId: 'f01' });
  const f = M.portugues.frases.find((x) => x.id === 'f01');
  const ks = f.constituintes.filter((k) => k.funcao);
  paleta(el, 'sujeito').click();
  constituintes(el)[0].click();
  paleta(el, 'complemento indireto').click(); // errado de propósito
  constituintes(el)[1].click();
  botoes(el, 'pt-verificar')[0].click();
  const fb = el.querySelectorAll('.pt-fb');
  assert.equal(fb.length, ks.length);
  assert.ok(fb[0].textContent.startsWith('Certo'));
  assert.ok(fb[0].classes.has('pt-certo'));
  assert.ok(fb[1].textContent.startsWith('Errado'));
  assert.ok(fb[1].classes.has('pt-errado'));
  assert.ok(fb[1].textContent.includes(ks[1].funcao));
  assert.ok(fb[1].textContent.includes(ks[1].teste));
  assert.ok(el.textContent.includes('Acertaste 1 de 2'));
});

test('constituinte sem marca é dado como errado e mostra a função certa', () => {
  const { M, el } = montar({ fraseId: 'f01' });
  botoes(el, 'pt-verificar')[0].click();
  const fb = el.querySelectorAll('.pt-fb');
  assert.ok(fb[0].textContent.startsWith('Sem marca'));
  assert.ok(fb[0].textContent.includes('sujeito'));
});

test('constituinte ambíguo: aceita a função preferida e as alternativas e diz que também se aceita', () => {
  const { M } = montar();
  const f = M.portugues.frases.find((x) => x.constituintes.some((k) => k.ambiguo));
  const idx = f.constituintes.filter((k) => k.funcao).findIndex((k) => k.ambiguo);
  const k = f.constituintes.filter((x) => x.funcao)[idx];
  assert.ok(k.alternativas.length >= 1);
  const todasFuncoes = [k.funcao].concat(k.alternativas);
  todasFuncoes.forEach((nome) => {
    const { el } = montar({ fraseId: f.id });
    paleta(el, nome).click();
    constituintes(el)[idx].click();
    botoes(el, 'pt-verificar')[0].click();
    const fb = el.querySelectorAll('.pt-fb')[idx];
    assert.ok(fb.textContent.startsWith('Certo'), nome);
    assert.ok(fb.textContent.includes('também se aceita'), nome);
  });
  // uma função fora das aceites continua errada
  const { el } = montar({ fraseId: f.id });
  paleta(el, 'vocativo').click();
  constituintes(el)[idx].click();
  botoes(el, 'pt-verificar')[0].click();
  assert.ok(el.querySelectorAll('.pt-fb')[idx].textContent.startsWith('Errado'));
});

test('sujeito nulo: linha por baixo da frase só depois de Verificar, nunca botão', () => {
  const { M } = montar();
  const f = M.portugues.frases.find((x) => x.sujeitoNulo === 'subentendido');
  const { el } = montar({ fraseId: f.id });
  assert.ok(!el.textContent.includes('Sujeito nulo'));
  botoes(el, 'pt-verificar')[0].click();
  assert.equal(el.querySelector('.pt-nota').textContent, 'Sujeito nulo subentendido.');
  assert.ok(!botoes(el).some((b) => b.textContent.includes('Sujeito nulo')));
  const g = M.portugues.frases.find((x) => x.sujeitoNulo === 'expletivo');
  const outro = montar({ fraseId: g.id }).el;
  botoes(outro, 'pt-verificar')[0].click();
  assert.ok(outro.querySelector('.pt-nota').textContent.includes('expletivo'));
  const h = M.portugues.frases.find((x) => !x.sujeitoNulo);
  const sem = montar({ fraseId: h.id }).el;
  botoes(sem, 'pt-verificar')[0].click();
  assert.equal(sem.querySelector('.pt-nota').textContent, '');
});

test('Outra frase limpa as marcas, muda de frase e põe o foco no quadro; o filtro só sorteia o nível pedido', () => {
  const { M, el } = montar({ semente: 7 });
  const ids = new Set();
  for (let n = 0; n < 15; n++) {
    if (constituintes(el)[0]) { paleta(el, 'sujeito').click(); constituintes(el)[0].click(); }
    const antes = el.querySelector('.pt-frase').textContent;
    botoes(el, 'pt-outra')[0].click();
    assert.notEqual(el.querySelector('.pt-frase').textContent, antes);
    assert.ok(constituintes(el).every((b) => b.getAttribute('aria-pressed') === 'false'), 'marcas antigas');
    assert.ok(botoes(el, 'pt-funcao').every((b) => b.getAttribute('aria-pressed') === 'false'));
    assert.equal(el.querySelectorAll('.pt-fb').length, 0);
    assert.equal(document.activeElement, constituintes(el)[0] || el.querySelector('.pt-frase'), 'foco no quadro');
    ids.add(el.querySelector('.pt-frase').textContent);
  }
  assert.ok(ids.size > 5);
  [1, 2, 3].forEach((n) => {
    const m = montar({ nivel: n, semente: n });
    const textos = new Set(M.portugues.frases.filter((f) => f.nivel === n).map((f) => f.constituintes.map((k) => k.t).join('')));
    for (let k = 0; k < 20; k++) {
      const t = Array.from(m.el.querySelector('.pt-frase').childNodes).map((i) => i.childNodes[0].textContent.replace(/ — .*$/, '')).join('');
      assert.ok(textos.has(t), 'nível ' + n + ': ' + t);
      botoes(m.el, 'pt-outra')[0].click();
    }
  });
  // botão de filtro
  const { M: M2, el: e2 } = montar({ semente: 3 });
  botoes(e2, 'pt-nivel').find((b) => b.textContent.startsWith('Nível 3')).click();
  assert.equal(botoes(e2, 'pt-nivel').find((b) => b.textContent.startsWith('Nível 3')).getAttribute('aria-pressed'), 'true');
  const t3 = new Set(M2.portugues.frases.filter((f) => f.nivel === 3).map((f) => f.constituintes.map((k) => k.t).join('')));
  const lido = Array.from(e2.querySelector('.pt-frase').childNodes).map((i) => i.childNodes[0].textContent.replace(/ — .*$/, '')).join('');
  assert.ok(t3.has(lido));
});

test('os internos de um grupo nominal só aparecem depois de abrir o grupo', () => {
  const { M } = montar();
  const f = M.portugues.frases.find((x) => x.constituintes.some((k) => k.internos));
  const { el } = montar({ fraseId: f.id });
  const k = f.constituintes.find((x) => x.internos);
  const n = k.internos[0];
  const antes = constituintes(el).length;
  assert.ok(!botoes(el).some((b) => b.textContent.startsWith(n.t)) || norm(n.t) === norm(k.t));
  assert.equal(el.querySelectorAll('.pt-interno').length, 0);
  botoes(el, 'pt-abrir')[0].click();
  assert.equal(botoes(el, 'pt-abrir')[0].getAttribute('aria-expanded'), 'true');
  assert.equal(constituintes(el).length, antes + k.internos.length);
  // marcar e verificar um interno
  const bi = constituintes(el).find((b) => b.getAttribute('data-chave').includes('.'));
  paleta(el, n.funcao).click();
  bi.click();
  botoes(el, 'pt-verificar')[0].click();
  const fbs = el.querySelectorAll('.pt-fb');
  assert.equal(fbs.length, antes + k.internos.length);
  assert.ok(Array.from(fbs).some((p) => p.textContent.startsWith('Certo') && p.textContent.includes(n.teste)));
  // fechar volta a esconder
  botoes(el, 'pt-abrir')[0].click();
  assert.equal(el.querySelectorAll('.pt-interno').length, 0);
});

test('teclado: setas movem na paleta e nos constituintes; Enter marca', () => {
  const { el } = montar({ fraseId: 'f01' });
  const pal = botoes(el, 'pt-funcao');
  pal[0].focus();
  tecla(pal[0], 'ArrowRight');
  assert.equal(document.activeElement, pal[1]);
  tecla(pal[1], 'ArrowLeft');
  assert.equal(document.activeElement, pal[0]);
  tecla(pal[0], 'ArrowLeft');
  assert.equal(document.activeElement, pal[pal.length - 1]);
  tecla(paleta(el, 'sujeito'), 'Enter');
  assert.equal(paleta(el, 'sujeito').getAttribute('aria-pressed'), 'true');
  const cs = constituintes(el);
  tecla(cs[0], 'ArrowRight');
  assert.equal(document.activeElement, cs[1]);
  tecla(cs[1], 'ArrowDown');
  assert.equal(document.activeElement, cs[0]);
  tecla(cs[0], 'Enter');
  assert.equal(cs[0].getAttribute('aria-pressed'), 'true');
  assert.ok(cs[0].textContent.includes('sujeito'));
});

test("modo 'so-ver': sem paleta, sem Verificar, sem botões e sem nenhum nome de função", () => {
  const { M } = montar();
  M.portugues.frases.forEach((f) => {
    const { el } = montar({ modo: 'so-ver', fraseId: f.id });
    assert.equal(botoes(el).length, 0, f.id);
    const t = el.textContent;
    M.portugues.FUNCOES.forEach((fn) => assert.ok(!t.includes(fn.nome), f.id + ': ' + fn.nome));
    assert.ok(!/Verificar|Outra frase|Sujeito nulo/.test(t));
    assert.equal(el.querySelectorAll('.pt-paleta').length, 0);
    assert.ok(t.includes(f.constituintes[0].t));
  });
});

test('não deixa texto interno visível e liberta os ouvintes ao destruir', () => {
  const { el, montado } = montar({ fraseId: 'f01' });
  assert.ok(!/Manual\.|undefined|null|\[object/.test(el.textContent));
  botoes(el, 'pt-verificar')[0].click();
  assert.ok(!/Manual\.|undefined|null|\[object/.test(el.textContent));
  const nos = todos(el);
  montado.destruir();
  assert.equal(el.textContent, '');
  assert.ok(nos.every((n) => !n.ouvintes || Object.values(n.ouvintes).every((l) => l.length === 0)));
});

test('a frase quebra linha: contentor flex-wrap, sem largura fixa em px nem nowrap (CSS e estilos em linha, todas as frases)', () => {
  const css = fs.readFileSync(path.join(__dirname, '..', 'css', 'base.css'), 'utf8');
  const regras = css.match(/\.pt-[^{}]*\{[^}]*\}/g) || [];
  assert.ok(regras.length >= 5);
  const frase = regras.find((r) => /^\.pt-frase\s*\{/.test(r));
  assert.ok(/flex-wrap:\s*wrap/.test(frase), 'contentor sem flex-wrap');
  regras.forEach((r) => {
    assert.ok(!/white-space:\s*nowrap/.test(r), r);
    assert.ok(!/(^|[^-\w])(min-)?width:\s*\d+px/.test(r.replace(/^[^{]*\{/, '{')), r);
  });
  assert.ok(!/\.pt-[^{]*\{[^}]*#[0-9a-f]{3,6}/i.test(css), 'cores fixas');
  const { M } = montar();
  M.portugues.frases.filter((f) => f.nivel === 3).forEach((f) => {
    const { el } = montar({ fraseId: f.id });
    botoes(el, 'pt-abrir').forEach((b) => b.click());
    todos(el).filter((n) => n.style).forEach((n) => {
      const s = n.style;
      assert.ok(!/nowrap/.test(String(s.whiteSpace || '')), f.id);
      assert.ok(!/px$/.test(String(s.width || '')), f.id);
    });
    assert.ok(el.querySelector('.pt-frase').classes.has('pt-frase'));
    assert.ok(constituintes(el).length >= 1);
  });
});

test('ambíguo (f68): o feedback nomeia a outra função aceite e nunca repete a marcada', () => {
  const caso = (marcada, outra) => {
    const { el } = montar({ fraseId: 'f68' });
    paleta(el, marcada).click();
    constituintes(el)[1].click();
    botoes(el, 'pt-verificar')[0].click();
    const t = el.querySelectorAll('.pt-fb')[1].textContent;
    assert.ok(t.startsWith('Certo'), t);
    assert.ok(t.includes('«' + outra + '»'), t);
    assert.equal(t.split(' Teste:')[0].split(marcada).length - 1, 1, 'a marcada aparece duas vezes: ' + t);
  };
  caso('modificador do grupo verbal', 'complemento oblíquo');
  caso('complemento oblíquo', 'modificador do grupo verbal');
});

test('a paleta não oferece «predicado»; o texto visível é limpo em todas as frases depois de Verificar', () => {
  const { M, el } = montar({ fraseId: 'f01' });
  assert.ok(!paleta(el, 'predicado'));
  M.portugues.frases.forEach((f) => {
    const r = montar({ fraseId: f.id }).el;
    botoes(r, 'pt-abrir').forEach((b) => b.click());
    botoes(r, 'pt-verificar')[0].click();
    assert.ok(!/Manual[.]|undefined|null|[[]object/.test(r.textContent), f.id);
  });
});

test('o quadro nunca sorteia frases `gerada`, e cada nível tem pelo menos 15 frases sorteáveis', () => {
  const { M } = montar();
  const geradas = M.portugues.frases.filter((f) => f.gerada);
  assert.ok(geradas.length > 0, 'as ordens da transferência continuam no corpus, para os geradores');
  [0, 1, 2, 3].forEach((n) => {
    const sorteaveis = M.portugues.frases.filter((f) => !f.gerada && (!n || f.nivel === n));
    assert.ok(sorteaveis.length >= 15, 'nível ' + n + ': ' + sorteaveis.length);
    const m = montar({ nivel: n, semente: 11 + n });
    const vistas = new Set();
    for (let k = 0; k < 150; k++) {
      const texto = Array.from(m.el.querySelector('.pt-frase').childNodes).map((i) => i.childNodes[0].textContent.replace(/ — .*$/, '')).join('');
      const fr = M.portugues.frases.filter((f) => f.constituintes.map((c) => c.t).join('') === texto);
      assert.ok(fr.length && fr.every((f) => !f.gerada), 'nível ' + n + ' sorteou uma frase gerada: ' + texto);
      vistas.add(texto);
      botoes(m.el, 'pt-outra')[0].click();
    }
    assert.ok(vistas.size >= 10, 'nível ' + n + ' só mostrou ' + vistas.size + ' frases diferentes');
  });
});

test('marca errada num constituinte ambíguo: a função certa não se repete em «também se aceita»', () => {
  const { el } = montar({ fraseId: 'f68' });
  paleta(el, 'vocativo').click();
  constituintes(el)[1].click();
  botoes(el, 'pt-verificar')[0].click();
  const t = el.querySelectorAll('.pt-fb')[1].textContent.split(' Teste:')[0];
  assert.ok(t.startsWith('Errado'), t);
  for (const nome of ['complemento oblíquo', 'modificador do grupo verbal']) assert.equal(t.split(nome).length - 1, 1, nome + ' repetido: ' + t);
});

test('o aria-label do botão do grupo contém o texto visível («abrir grupo» / «fechar grupo»)', () => {
  const { M } = montar();
  const f = M.portugues.frases.find((x) => x.constituintes.some((k) => k.internos));
  const { el } = montar({ fraseId: f.id });
  const b = botoes(el, 'pt-abrir')[0];
  assert.ok(b.getAttribute('aria-label').includes(b.textContent), b.getAttribute('aria-label'));
  b.click();
  const b2 = botoes(el, 'pt-abrir')[0];
  assert.equal(b2.textContent, 'fechar grupo');
  assert.ok(b2.getAttribute('aria-label').includes(b2.textContent), b2.getAttribute('aria-label'));
});

test('os botões de nível dizem o que é cada nível', () => {
  const { el } = montar();
  const ts = botoes(el, 'pt-nivel').map((b) => b.textContent);
  assert.deepEqual(ts.slice(1).map((t) => t.split(':')[0]), ['Nível 1', 'Nível 2', 'Nível 3']);
  assert.ok(ts.slice(1).every((t) => t.split(':')[1].trim().length > 5), ts.join(' | '));
});
