// Regenera a tabela PESOS_N de js/geradores/port/gramatica-frases.js (pesos do gerador «número de orações»).
// Uso: node tools/gerar-pesos-n.js   (correr sempre que o corpus de orações complexas mudar; o teste compara a tabela com a simulação)
const fs = require('node:fs');
const path = require('node:path');
const { carregarTudo } = require('./verificar-geradores.js');

const FICHEIRO = path.join(__dirname, '..', 'js', 'geradores', 'port', 'gramatica-frases.js');
const M = carregarTudo();
const pesos = M.geradores.obter('oracoes-numero').pesosCalculados;
const chaves = Object.keys(pesos).sort();
const linhas = chaves.map((k) => "    '" + k + "': " + pesos[k] + ',');
const bloco = '  // PESOS_N:INICIO (gerado por tools/gerar-pesos-n.js; não editar à mão)\n  const PESOS_N = {\n' + linhas.join('\n') + '\n  };\n  // PESOS_N:FIM';
const src = fs.readFileSync(FICHEIRO, 'utf8');
const novo = src.replace(/  \/\/ PESOS_N:INICIO[\s\S]*?\/\/ PESOS_N:FIM/, () => bloco);
fs.writeFileSync(FICHEIRO, novo);
console.log(chaves.length + ' pesos escritos em ' + path.relative(process.cwd(), FICHEIRO));
