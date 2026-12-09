'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const RAIZ = path.join(__dirname, '..');
const PASTAS = ['conteudos/bg', 'esquemas/bg', 'js/geradores/bg'];
const NOVO = 'onde ocorre a maior parte da respiração aeróbia (as etapas depois da glicólise)';

function ficheiros() {
  const out = [];
  for (const p of PASTAS) {
    for (const f of fs.readdirSync(path.join(RAIZ, p))) {
      if (f.endsWith('.js')) out.push([p + '/' + f, fs.readFileSync(path.join(RAIZ, p, f), 'utf8')]);
    }
  }
  return out;
}

test('nenhum ficheiro diz que a respiração aeróbia ocorre toda na mitocôndria', () => {
  for (const [nome, txt] of ficheiros()) {
    assert.ok(!/onde (ocorre|decorre) a respiração aeróbia/.test(txt), nome);
    assert.ok(!/(libertad[ao]|decorre|ocorre|faz-se|realiza-se)\s+(toda\s+)?na respiração aeróbia/.test(txt), nome + ': respiração aeróbia toda atribuída');
  }
});

test('o texto novo da mitocôndria aparece nos 5 sítios', () => {
  const lido = (f) => fs.readFileSync(path.join(RAIZ, f), 'utf8');
  const cont = lido('conteudos/bg/biodiversidade.js');
  assert.ok(cont.split(NOVO).length - 1 === 2, 'tabela e mini-quiz');
  const ger = lido('js/geradores/bg/biodiversidade.js');
  assert.ok(ger.split(NOVO).length - 1 === 2, 'frase e criterio');
  assert.ok(lido('esquemas/bg/fig-celula-animal.js').includes(NOVO), 'fig animal');
  assert.ok(lido('esquemas/bg/fig-celula-vegetal.js').includes(NOVO), 'fig vegetal');
});
