# Fase 5A — Português, Gramática: plano de implementação

> **Para agentes:** SUB-SKILL OBRIGATÓRIA: superpowers:subagent-driven-development (recomendado) ou superpowers:executing-plans. Os passos usam caixas (`- [ ]`).

**Objetivo:** abrir a disciplina «Português» com o tema «Gramática» (6 subtemas), o quadro de funções sintáticas `pt-funcoes` e cerca de 22 geradores de corpus. As obras, a leitura e a escrita ficam «— em breve».

**Arquitetura:** segue o padrão da 4A–4C, sem mudanças no motor (Treino, Teste, progresso, pesquisa e validador já tratam uma disciplina nova pelo índice). Ficheiros novos:
- `esquemas/port/calculo-portugues.js` (corpora e funções puras, objeto global `Manual.portugues`); se passar das 600 linhas, divide-se em `calculo-portugues-frases.js` e `calculo-portugues-palavras.js`, com o mesmo objeto global (o nome `calculo-*.js` é obrigatório: o validador e `tools/verificar-geradores.js` só carregam esses);
- `esquemas/port/pt-funcoes.js` (o esquema; o caminho vem de `ficheiroEsquema`: `esquemas/<disciplina>/<id>.js`);
- `conteudos/port/ae.js` (`Manual.ae.port`, 5 frases) e `conteudos/port/gramatica.js` (6 subtemas);
- `js/geradores/port/gramatica-palavras.js` (origem, processos, étimo) e `js/geradores/port/gramatica-frases.js` (funções, orações, anáfora).

**A disciplina ainda não está disponível**, por isso o índice só muda na Task 8. Até lá os testes de conteúdo validam com o índice forçado (como `tests/conteudos-bg-biologia2.test.js` fazia na 4C) e `npm run validar` fica verde em todos os commits.

**Tecnologia:** JS clássico no namespace global `Manual`, sem build. Testes com `node --test` (cerca de 9 min) e o DOM falso `tests/dom-minimo.js`. PWA (`lista-cache.js`, `npm run cache`).

**Spec:** docs/superpowers/specs/2026-12-11-manual-10ano-fase5a-gramatica-design.md (lê a §9). AE: `docs/referencias/ae-port-10-2018.txt`, linhas 509–530. Modelos de código: `js/geradores/bg/distribuicao-materia.js` e `tests/geradores-bg-distribuicao.test.js` (geradores de corpus e adivinhos), `esquemas/bg/bg-estoma.js` (esquema com botões e `so-ver`), `conteudos/bg/energia.js` (página), `tests/geradores-bg-texto-visivel.test.js` (texto visível).

## Restrições globais

- **Linguagem:** PT-PT, «tu», AO90. Terminologia do Dicionário Terminológico (DT). Nomes fixos das funções: «sujeito», «predicado», «vocativo», «modificador de frase», «complemento direto», «complemento indireto», «complemento oblíquo», «complemento agente da passiva», «predicativo do sujeito», «predicativo do complemento direto», «modificador do grupo verbal», «complemento do nome», «complemento do adjetivo», «modificador do nome restritivo», «modificador do nome apositivo». Sujeito: «simples», «composto», «nulo subentendido», «nulo indeterminado», «nulo expletivo». Orações: «subordinante»; coordenadas «copulativa», «adversativa», «disjuntiva», «conclusiva», «explicativa»; subordinadas substantivas «completiva» e «relativa»; adjetivas relativas «restritiva» e «explicativa»; adverbiais «causal», «final», «temporal», «concessiva», «condicional», «consecutiva», «comparativa». Processos: os da spec §4 (com «desnasalização»).
- **Corpora:** só análises seguras segundo o DT. Uma análise duvidosa sai do corpus. Nenhuma frase do corpus contém `$`. Os étimos latinos e os excertos medievais ficam nos campos `etimo` e `medieval`.
- **Direitos de autor:** nenhum texto moderno do manual da aluna. As frases são escritas para o manual interativo; os excertos medievais (cantigas, Fernão Lopes) são de domínio público.
- **Fontes:** «Modelo baseado em …» (gramática ou dicionário de referência) ou «a confirmar com o manual»; nunca «consultado em» sem consulta real.
- **Destaque no enunciado:** o constituinte, a oração ou a palavra-alvo vai a negrito e entre aspas («**a carta**»). Não se mexe em `js/texto.js`. O texto destacado aparece **uma só vez** na frase.
- **Contagem de orações:** só frases com verbos finitos; uma locução verbal com auxiliar conta como um verbo. As orações não finitas aparecem na página e nunca nos itens de contagem nem de divisão. O número de orações é item de escolha, não campo numérico.
- **Regras de autoria dos geradores 1–19** (Fases 3–4C), em particular: cada opção errada é um erro típico real e a explicação repete essa opção; a verificação usa um caminho diferente da resolução (aqui: funções de `Manual.portugues` sobre a anotação, não o campo `certo` do item); uma só definição por termo, e o `criterio` copia a frase da página palavra por palavra; nenhum enunciado dá a resposta.
- **Distratores:** sempre funções, classificações ou processos reais. Nunca um processo que também está na cadeia da palavra; nunca uma função que o mesmo constituinte também pode ter (constituintes ambíguos marcados `ambiguo: true` não são alvo).
- **Regra 18 (obrigatória em todos os geradores de escolha e V/F),** como em `tests/geradores-bg-distribuicao.test.js`: escolha ≤ 0,35 (comprimento e banda 0,8–1,25, medoide de Jaccard, eco do enunciado, opção que contém outra, qualificadores de um só lado, adivinhos aprendidos por atributo com DEFATR, «palavra/número/bigrama ⇒ resposta» com DEFINICAO, memorizador de conjuntos de opções treinado em ≥ 30 000 sementes e testado em 3000 novas); V/F «sempre verdadeiro» e «sempre falso» ≤ 0,6. Os testes afirmam os limites reais.
- **Códigos de erro:** um erro de conceção = um código (snake_case em português); cada código novo tem texto em `EXCECOES` (`js/painel.js`), entra no snapshot `tests/fixtures/erros-humanizados.txt` (`ATUALIZAR_SNAPSHOT=1`) e em `CODIGOS_ESCRITOS`; códigos sempre literais completos (o leitor estático lê `codigo: '…'`); cada código corresponde ao sentido do erro da aluna.
- **Texto visível:** nenhum identificador interno (camelCase, snake_case, `Manual.`) nem palavra sem acento no texto que a aluna vê; os campos `etimo` e `medieval` ficam fora do teste de acentos.
- **Esquema:** teclado (setas, Enter), estado também em texto e `aria-pressed`, tema claro e escuro sem cores fixas, `prefers-reduced-motion`, sem deslocamento horizontal a 375 px; `modo: 'so-ver'` sem funções marcadas nem paleta.
- **Ficheiros:** sem dependências novas. Cada ficheiro novo entra no `index.html` e em `lista-cache.js` (`npm run cache` depois da última edição de cada tarefa).
- **Commits:** `git -c user.email=308336117+figueira61@users.noreply.github.com commit`, trailer `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- **Quem faz o quê:** implementadores (Sonnet) e revisores (Opus) não abrem browsers nem chamam o Supabase. O controlador faz o browser e corre `npm test` completo depois de `npm run cache` antes de fechar cada tarefa.

## Foco da revisão

1. **Análise errada no corpus.** Uma frase com uma função mal atribuída ensina o erro. Cada tarefa de corpus tem revisão linguística frase a frase (Opus) e os testes de coerência da Task 1–2.
2. **Constituinte repetido na frase** («O pai deu o livro ao filho do pai»). O destaque fica ambíguo. Teste na Task 6–7: o texto destacado ocorre uma só vez na frase.
3. **Distrator também certo:** um processo que também está na cadeia (luna > lua: síncope e nasalização) ou uma função discutível. Teste na Task 6–7: nenhum distrator está na cadeia nem em `alternativas` do constituinte.
4. **Frase comprida no quadro a 375 px.** Quebra por constituintes, sem deslocamento. Teste com o DOM falso na Task 3 e browser na Task 8.
5. **«Outra frase» depois de marcar.** As marcas antigas não passam para a frase nova e o foco do teclado fica no quadro. Teste na Task 3.

---

### Task 1: Corpora de palavras (origem, processos, étimo, anáfora)

**Ficheiros:**
- Criar: `esquemas/port/calculo-portugues.js`.
- Modificar: `index.html` (etiqueta), `lista-cache.js`.
- Teste: `tests/calculo-portugues.test.js`.

**Interfaces (produz):**
- `Manual.portugues.PROCESSOS`: array de `{ nome, grupo: 'inserção'|'supressão'|'alteração', definicao }` com os nomes da spec §4.
- `Manual.portugues.fonologia`: ≥ 40 `{ id, etimo, palavra, cadeia: [{ de, para, processo }], fonte }` (evolução) e ≥ 10 `{ id, padrao, fala, cadeia, fonte, uso: true }` (uso).
- `Manual.portugues.pares`: ≥ 15 `{ id, tipo: 'divergentes'|'convergentes', etimos: [..], palavras: [{ palavra, via: 'popular'|'erudita'|null, sentido }], fonte }`.
- `Manual.portugues.semantica`: ≥ 10 `{ id, palavra, etimo, sentidoEtimo, sentidoAtual, mudanca: 'alargamento'|'restrição'|'mudança', fonte }`.
- `Manual.portugues.origem`: ≥ 20 `{ id, tipo: 'periodo'|'palavra'|'pais', ... , fonte }` (campos por tipo à escolha do implementador, documentados no ficheiro).
- `Manual.portugues.anaforas`: ≥ 25 `{ id, texto, expressao, antecedente, tipo: 'pronominal'|'repetição'|'sinonímia'|'hiperonímia'|'hiponímia'|'expressão nominal'|'elipse', catafora: false|true }`.
- `Manual.portugues.processosDe(id) -> string[]` (pela ordem da cadeia); `Manual.portugues.temProcesso(id, nome) -> boolean`.

- [ ] **Step 1: escrever os testes, que devem falhar:** contagens mínimas acima; ids únicos em cada corpus; cada `processo` da cadeia existe em `PROCESSOS`; cada passo da cadeia liga (o `para` de um passo é o `de` do seguinte; o último `para` é a `palavra`); `processosDe('lua')` (ou o id que escolheres para luna- > lua) contém «síncope» e «desnasalização» por ordem; cada entrada tem `fonte` sem «consultado em»; em cada anáfora o `antecedente` e a `expressao` aparecem no `texto`, e com `catafora: false` o antecedente vem antes; nenhuma string contém `$`.
- [ ] **Step 2:** confirmar que falham. **Step 3:** escrever os corpora com exemplos clássicos dos manuais (spec §6). **Step 4:** correr o teste, `npm run validar`, `npm run cache` e `tests/lista-cache.test.js`.
- [ ] **Step 5:** commit `feat: corpora de palavras do Português`.

### Task 2: Corpus de frases (funções e orações)

**Ficheiros:**
- Modificar (ou criar `calculo-portugues-frases.js` se passar das 600 linhas): `esquemas/port/calculo-portugues.js`.
- Teste: `tests/calculo-portugues-frases.test.js`.

**Interfaces (produz):**
- `Manual.portugues.FUNCOES`: os 15 nomes das restrições globais, com `{ nome, nivel: 'frase'|'grupo verbal'|'grupo nominal', definicao, teste }`.
- `Manual.portugues.frases`: ≥ 60 `{ id, nivel: 1|2|3, texto, sujeitoNulo: null|'subentendido'|'indeterminado'|'expletivo', constituintes: [{ t, funcao: string|null, teste, ambiguo?: true, alternativas?: string[], internos?: [{ t, funcao, teste }] }] }`. `funcao: null` só no verbo (núcleo do predicado).
- `Manual.portugues.complexas`: ≥ 50 `{ id, texto, oracoes: [{ t, tipo, conector: string|null }] }`; `tipo` é «subordinante», «coordenada copulativa», …, «subordinada adverbial causal», etc.
- `Manual.portugues.funcaoDe(fraseId, texto) -> string|null`; `Manual.portugues.contarOracoes(id) -> number`; `Manual.portugues.classeDe(id, textoOracao) -> string`.

- [ ] **Step 1: escrever os testes, que devem falhar:**
  - contagens mínimas; ids únicos; cada `funcao` está em `FUNCOES`;
  - a concatenação dos `t` (com espaços e pontuação) reconstrói o `texto`;
  - cada frase tem exatamente um verbo (`funcao: null`) e, se `sujeitoNulo` for `null`, um constituinte «sujeito»;
  - cada complemento direto tem um `teste` com «o», «a», «os» ou «as»; cada complemento indireto com «lhe» ou «lhes»; cada complemento agente da passiva começa por «por» ou contração («pelo», «pela»…);
  - cada `alternativas` não contém a `funcao`;
  - nas complexas: cada oração tem um só verbo finito ou locução verbal (lista de auxiliares no teste); as relativas adjetivas têm o antecedente imediatamente antes; as substantivas relativas não; há subordinante sempre que há subordinada; nenhuma oração não finita; a concatenação das orações reconstrói o texto;
  - cada `tipo` de oração está na lista das restrições globais; cada nível 1–3 tem ≥ 15 frases;
  - nenhuma string contém `$`.
- [ ] **Step 2:** confirmar que falham. **Step 3:** escrever o corpus (frases do dia a dia e da escola, sem textos do manual). **Step 4:** correr o teste, `npm run validar`, `npm run cache`.
- [ ] **Step 5:** commit `feat: corpus de frases analisadas`.

### Task 3: Quadro de funções sintáticas `pt-funcoes`

**Ficheiros:**
- Criar: `esquemas/port/pt-funcoes.js`.
- Modificar: `lista-cache.js` (o esquema carrega-se ao abrir o subtema; não vai ao `index.html`, como os esquemas de BG).
- Teste: `tests/esquemas-port-funcoes.test.js`.

**Interfaces:**
- Consome: `Manual.portugues.frases`, `FUNCOES`, `funcaoDe`.
- Produz: `Manual.esquemas.registar('pt-funcoes', { montar(el, opcoes) })`, com `opcoes = { modo?: 'so-ver', fraseId?, nivel?: 1|2|3, semente? }`.

- [ ] **Step 1: escrever os testes, que devem falhar** (DOM falso):
  - monta com cada frase do corpus sem lançar;
  - há um botão por constituinte com função, e o verbo não é marcável;
  - marcar (paleta → constituinte) põe `aria-pressed` e o nome da função em texto no botão;
  - «Verificar» mostra certo/errado por constituinte, a função certa e o `teste` do corpus;
  - «Outra frase» limpa as marcas e muda de frase; o filtro de nível só sorteia frases desse nível;
  - os internos de um grupo nominal só aparecem depois de «abrir» o grupo;
  - teclado: setas movem na paleta e nos constituintes, Enter marca;
  - `modo: 'so-ver'` não tem paleta, nem «Verificar», nem nenhum nome de função no DOM;
  - a frase está num contentor que quebra linha (sem largura fixa) e nenhum texto sai do contentor (com as larguras do DOM falso, em todas as frases de nível 3).
- [ ] **Step 2:** confirmar que falham. **Step 3:** implementar (modelo de botões e `so-ver`: `esquemas/bg/bg-estoma.js`). **Step 4:** correr o teste, `npm run validar`, `npm run cache`.
- [ ] **Step 5:** commit `feat: quadro de funções sintáticas`.

### Task 4: Conteúdo — origem, processos fonológicos, étimo, e frases AE

**Ficheiros:**
- Criar: `conteudos/port/ae.js` (`Manual.ae.port` com as 5 frases da spec §2, palavra por palavra e pela ordem oficial); `conteudos/port/gramatica.js` com os subtemas `origem-portugues`, `processos-fonologicos`, `etimo-semantica`.
- Modificar: `index.html`, `lista-cache.js`, `js/painel.js` (EXCECOES dos códigos do mini-quiz), `tests/fixtures/erros-humanizados.txt`.
- Teste: `tests/conteudos-port-gramatica.test.js` (com o índice forçado: `disponivel: true` e o tema `gramatica`, como `tests/conteudos-bg-biologia2.test.js` fazia antes da ativação).

- [ ] **Step 1: escrever os testes, que devem falhar:** cada subtema tem `minutos`, `essencial`, `resumo`, um quadro-síntese (tabela) e um mini-quiz de 4–6 perguntas com erros típicos; as frases AE 1, 2 e 4 estão cobertas; os exemplos da página (étimos, pares, processos) existem nos corpora da Task 1 com a mesma análise; os nomes dos processos e as definições são os de `PROCESSOS`; uma só opção certa por pergunta; uma opção por erro; nenhuma opção identificável pela forma; os códigos do mini-quiz têm EXCECOES.
- [ ] **Step 2:** confirmar que falham. **Step 3:** escrever as páginas (ordem: a da spec §4). **Step 4:** correr o teste, `npm run validar` (verde, com o índice publicado inalterado), testes de códigos e snapshot, `npm run cache`.
- [ ] **Step 5:** commit `docs: páginas de origem, processos fonológicos e étimo`.

### Task 5: Conteúdo — funções sintáticas, orações, anáfora

**Ficheiros:**
- Modificar: `conteudos/port/gramatica.js` (subtemas `funcoes-sintaticas`, `oracoes`, `coesao-anafora`), `js/painel.js`, `tests/fixtures/erros-humanizados.txt`.
- Teste: `tests/conteudos-port-gramatica.test.js`.

- [ ] **Step 1: escrever os testes, que devem falhar:** os mesmos da Task 4 para estes 3 subtemas; `funcoes-sintaticas` monta `pt-funcoes`; as frases AE 3 e 5 estão cobertas e as 5 frases AE ficam todas cobertas; cada frase de exemplo da página existe no corpus da Task 2 com a mesma análise; as definições das funções e das orações são as de `FUNCOES` e da lista; a página de orações explica as não finitas sem as contar nos exemplos de contagem.
- [ ] **Step 2–4:** como na Task 4.
- [ ] **Step 5:** commit `docs: páginas de funções sintáticas, orações e anáfora`.

### Task 6: Geradores — origem, processos fonológicos, étimo

**Ficheiros:**
- Criar: `js/geradores/port/gramatica-palavras.js`.
- Modificar: `index.html`, `js/painel.js`, `tests/fixtures/erros-humanizados.txt`, `lista-cache.js`.
- Teste: `tests/geradores-port-palavras.test.js`; acrescentar estes geradores a um teste de texto visível `tests/geradores-port-texto-visivel.test.js` (criar).

Tipos (spec §7), ≥ 3 por subtema, ids `<subtema>-<tipo>`, cada um com ≥ 2 formatos ou contextos.

- [ ] **Step 1: escrever os testes, que devem falhar:** para cada gerador — existe com `disciplina: 'port'`; em 500 sementes a resposta é igual à de `Manual.portugues` (`processosDe`, `temProcesso`, pares, origem); nenhum distrator de processo está na cadeia da palavra; o alvo destacado ocorre uma só vez no enunciado; regra 18 (com o memorizador de conjuntos); erros típicos da spec §7 aparecem quando os dados os produzem; texto visível sem identificadores nem palavras sem acento (fora `etimo`); códigos literais e no snapshot.
- [ ] **Step 2:** confirmar que falham. **Step 3:** implementar. **Step 4:** teste, `ATUALIZAR_SNAPSHOT=1` só para o snapshot novo, `npm run validar`, `verificar()` com 2000 sementes nestes geradores (0 erros), `npm run cache`, `npm test` completo em segundo plano.
- [ ] **Step 5:** commit `feat: geradores de origem, processos fonológicos e étimo`.

### Task 7: Geradores — funções sintáticas, orações, anáfora

**Ficheiros:**
- Criar: `js/geradores/port/gramatica-frases.js`.
- Modificar: `index.html`, `js/painel.js`, `tests/fixtures/erros-humanizados.txt`, `lista-cache.js`, `tests/geradores-port-texto-visivel.test.js`.
- Teste: `tests/geradores-port-frases.test.js`.

- [ ] **Step 1: escrever os testes, que devem falhar:** os da Task 6, mais: a resposta é igual a `funcaoDe`, `contarOracoes` ou `classeDe`; constituintes `ambiguo` nunca são alvo e nenhum distrator está em `alternativas`; o constituinte destacado ocorre uma só vez na frase; um sujeito nulo só aparece como opção de resposta, nunca destacado; o número de orações é item de escolha e só usa frases da lista `complexas`; nenhuma frase com oração não finita; no par «coordenada explicativa / subordinada causal» o código segue o sentido do erro.
- [ ] **Step 2–4:** como na Task 6.
- [ ] **Step 5:** commit `feat: geradores de funções sintáticas, orações e anáfora`.

### Task 8: Ativar o Português

**Ficheiros:**
- Modificar: `conteudos/indice.js` (disciplina `port`: `disponivel: true`, tema `gramatica` com os 6 subtemas pela ordem da spec §4, títulos da tabela, `palavras`; `porFazer: ['Poesia trovadoresca', 'Fernão Lopes, Crónica de D. João I', 'Escrita']`); os testes que passam a usar o índice real; `tests/vistas-disciplinas.test.js` (Português disponível, com «— em breve» para os 3 itens); `lista-cache.js`.

- [ ] **Step 1: escrever os testes, que devem falhar:** a página da disciplina `port` mostra o tema Gramática com os 6 subtemas e as 3 notas «— em breve»; o Teste e o Treino mostram Português com os 6 subtemas; as `palavras` encontram «sujeito», «complemento direto», «síncope», «oração relativa» e «anáfora»; `Manual.ae.port.length === 5` e todas cobertas.
- [ ] **Step 2:** confirmar que falham. **Step 3:** implementar. **Step 4:** `npm run validar`, `npm run cache`, `npm test`.
- [ ] **Step 5:** commit `feat: Português — Gramática disponível`.
- [ ] **Step 6 (controlador):** `npm run verificar` em segundo plano (0 erros). Browser (driver CDP, servidor local) a 375 px, em claro e escuro: página da disciplina com as notas «em breve»; os 6 subtemas sem erros na consola; o quadro (marcar, verificar, outra frase, abrir um grupo nominal, só teclado, frase de nível 3 sem deslocamento); o mini-quiz; o Treino e o Teste com Português.
- [ ] **Step 7 (controlador):** registar na memória do projeto os termos «a confirmar com o manual» da spec §9.
