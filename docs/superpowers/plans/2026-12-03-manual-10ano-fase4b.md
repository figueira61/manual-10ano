# Fase 4B — Biologia e Geologia, Biologia (Domínios 3–4): plano de implementação

> **Para agentes:** SUB-SKILL OBRIGATÓRIA: superpowers:subagent-driven-development (recomendado) ou superpowers:executing-plans. Os passos usam caixas (`- [ ]`).

**Objetivo:** juntar à disciplina «Biologia e Geologia» os temas «Biodiversidade» e «Obtenção de matéria» (7 subtemas, esquemas, figuras explodidas e geradores). A página passa a mostrar só os Domínios 5–6 como «em breve».

**Arquitetura:** segue o padrão da 4A, sem mudanças no motor. Ficheiros novos:
- `esquemas/bg/`:
  - `calculo-dados-biologia.js` e `calculo-biologia.js`;
  - 6 esquemas;
  - 8 ficheiros de figura.
- `conteudos/bg/`: `biodiversidade.js` e `obtencao-materia.js`.
- `js/geradores/bg/`: `biodiversidade.js` e `obtencao-materia.js`.

**A disciplina já está publicada**, por isso o índice e as frases AE de Biologia só entram na Task 9. Até lá:
- os novos temas não estão em `conteudos/indice.js`;
- as 16 frases ficam em `Manual.aeBgBiologia`, dentro de `conteudos/bg/ae.js`;
- os testes de conteúdo validam com o índice e as frases forçados;
- `npm run validar` fica verde em todos os commits.

**Tecnologia:** JS clássico no namespace global `Manual`, sem build. Testes com `node --test` (cerca de 5 min) e o DOM falso `tests/dom-minimo.js`. KaTeX vendorizado. PWA (`lista-cache.js`, `npm run cache`).

**Spec:** docs/superpowers/specs/2026-12-03-manual-10ano-fase4b-biologia-design.md, incluindo a §9 com as decisões de construção.

## Restrições globais

- **Linguagem:**
  - PT-PT, tratamento por «tu», AO90.
  - Terminologia das AE: hierarquia biológica, produtores, consumidores, decompositores, procariótica, eucariótica, organelos, prótidos, glícidos, lípidos, ácidos nucleicos, mosaico fluido, transporte passivo e ativo, difusão, osmose, endocitose, exocitose, digestão intracelular e extracelular, fase fotoquímica, fase química, quimiossíntese.
  - Células em meio hipertónico: a animal fica «enrugada (crenada)» e a vegetal «plasmolisada». Em meio hipotónico: a animal sofre «lise» e a vegetal fica «túrgida».
  - «Hipotónico», «isotónico» e «hipertónico» dizem sempre o meio exterior em relação ao interior da célula.
- **Ficheiros:** sem dependências novas nem CDN. Cada ficheiro novo entra no `index.html` (se carregar logo) e em `lista-cache.js` (`npm run cache` depois da última edição de cada tarefa).
- **Valores:**
  - os valores de Biologia vêm só de `Manual.dadosBiologia`, e cada bloco tem fonte e data de consulta (spec §6);
  - os modelos estão declarados como modelos;
  - os enunciados dão os valores de que a aluna precisa.
- **Lista Vermelha (spec §9):**
  - cada item diz a escala, «em Portugal» (Livro Vermelho) ou «globalmente» (UICN), e nunca mistura as duas;
  - as categorias vêm só por descrição, sem os critérios numéricos.
- **Regras de autoria dos geradores** (Fases 3–4A):
  1. Cada opção errada é um erro típico real. A explicação repete o texto ou o valor exato dessa opção.
  2. A verificação usa um método diferente da resolução (regra 5).
  3. Usa-se «≈» só para valores arredondados.
  4. Não se usam erros típicos que caiam perto de 0.
  5. Uma só notação por item. A aritmética mostrada é exata. Os dados são plausíveis.
  6. A `figuraEnunciado` nunca revela a resposta (usa o modo `so-ver` quando o esquema o tem).
  7. Usam-se só erros típicos plausíveis para a situação.
  8. Há uma só definição por termo nas páginas, figuras, geradores e EXCECOES.
  9. As opções são baralhadas por `js/quiz.js` (`ordemOpcoes`). A posição não conta.
- **Regra 18 — teste de adivinhos, obrigatório em todos os geradores de escolha e V/F** (com as lições da 4A, ver `tests/geradores-bg-geosfera.test.js` como modelo):
  - **Escolha, ≤ 0,35 cada:**
    - a mais comprida, a mais curta, a 2.ª e a 3.ª por comprimento;
    - a opção fora da banda;
    - tirar a de fora da banda e ficar com a mais curta ou a mais comprida;
    - o medoide de Jaccard (palavras de ≥ 3 letras, sem acentos, empates a 1/k);
    - o eco das palavras de conteúdo do enunciado;
    - a opção que contém outra;
    - os qualificadores de um só lado («só», «também», «todos», «mas», «nenhum»);
    - os adivinhos aprendidos pelo tipo de ser ou de situação;
    - o teste genérico «palavra/número/unidade/bigrama ⇒ resposta», com a tabela DEFINICAO de exclusões e uma razão escrita para cada uma.
  - **Banda de comprimento:** cada opção mede entre 0,8 e 1,25 da média das outras. Usam-se frases paralelas ou grelhas 2×2.
  - **V/F:** «sempre verdadeiro» e «sempre falso» ficam ≤ 0,6 cada. Um item verdadeiro também tem erro típico para «falso».
- **Geradores de corpus:**
  - ≥ 10 situações por gerador, sem repetições (testado);
  - cada situação tem a sua fonte de verdade escrita no gerador, e os seres e casos reais têm fonte.
- **Códigos de erro:**
  - snake_case em português; os partilhados só da allowlist;
  - cada código novo leva texto em `EXCECOES` (`js/painel.js`) e entra no snapshot `tests/fixtures/erros-humanizados.txt` (`ATUALIZAR_SNAPSHOT=1`).
- **Figuras e esquemas:**
  - figuras em vista explodida (`Manual.figura.criarEsquema`);
  - funcionam pelo teclado e mostram os valores também em texto;
  - tema claro e escuro, sem cores fixas;
  - respeitam `prefers-reduced-motion`;
  - ficam dentro da viewBox no estado separado, a 375 px;
  - as legendas ficam legíveis a 480 e 540 px.
- **Fórmulas:** as longas têm de poder quebrar. Nada de um único `\mathrm{}` com operadores lá dentro.
- **Commits:** email `308336117+figueira61@users.noreply.github.com` e trailer `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- **Quem faz o quê:**
  - Implementadores e revisores **não abrem browsers**. A verificação no browser é do controlador.
  - Os testes nunca chamam o Supabase.
  - Implementadores em Sonnet; revisões e correções difíceis em Opus.

## Foco da revisão

1. **Ponto isotónico.** Se os dados de variação de massa não mudam de sinal, `pontoIsotonico` devolve `null`. O gerador nunca mostra esses dados. Coberto nas Tasks 1 e 8.
2. **Remoção na teia.** Um ser pode ficar com efeitos opostos (presa e predador de alguém afetado). O resultado é então «incerto», e o esquema e o gerador nunca o pedem como resposta. Coberto nas Tasks 1, 3 e 7.
3. **Unidades no microscópio.** A imagem é medida em mm e a dimensão real dá-se em µm. Uma resposta 1000 vezes maior ou menor é um erro típico, nunca a resposta. Coberto nas Tasks 1 e 7.
4. **Disciplina com 4 temas.** A página mostra os 4 temas e duas notas «— em breve». O Teste e o Treino incluem os 14 subtemas. Coberto na Task 9.
5. **Um termo, uma definição.** O estado da célula nos meios vem só de `Manual.biologia.estadoCelula`, usado pelo esquema, pelos geradores e pelo conteúdo. Coberto nas Tasks 1, 4 e 8.

---

### Task 1: Dados e cálculos de Biologia

**Ficheiros:**
- Criar: `esquemas/bg/calculo-dados-biologia.js` e `esquemas/bg/calculo-biologia.js`.
- Modificar: `index.html` (junto aos de Geologia) e `lista-cache.js`.
- Teste: `tests/calculo-biologia.test.js`.

**Interfaces (produz):**
- `Manual.dadosBiologia`:
  - `dimensoes`: `{ bacteria: [1, 10], celulaAnimal: [10, 30], celulaVegetal: [10, 100], nucleo: [5, 10], mitocondria: [0.5, 1], cloroplasto: [2, 10] }` em µm, `{ ribossoma: 25, membrana: [7, 10] }` em nm;
  - `microscopio`: `{ ocular: 10, objetivas: [4, 10, 40, 100], campoMm: { 4: …, 10: …, 40: …, 100: … } }`, com o campo tirado de uma fonte citada (modelo);
  - `enzimas`: `{ amilase: { nome: 'amilase salivar', pHOtimo: 6.8, tOtima: 37 }, pepsina: { pHOtimo: 2, tOtima: 37 }, tripsina: { pHOtimo: 8, tOtima: 37 } }`;
  - `espetros`: `{ nm: [400, 410, …, 700], clorofilaA: […], clorofilaB: […], carotenoides: […], acao: […] }`, valores relativos de 0 a 1 (modelo), com os picos da spec §6;
  - `fotossintese`: `{ porGlicose: { co2: 6, h2o: 12, o2: 6, h2oProduzida: 6, atp: 18, nadph: 12 } }`;
  - `osmose`: `{ isotonica: [0.2, 0.35] }` em mol/dm³ (batata ou cenoura, modelo);
  - `eficienciaTrofica: 0.1`;
  - `listaVermelha`: `{ categorias: [{ sigla: 'EX', nome: 'extinta', descricao }, … 'EW', 'CR', 'EN', 'VU', 'NT', 'LC'], especies: [{ nome, escala: 'portugal'|'global', categoria, fonte }] }`;
  - `fontes`: um texto por bloco, «consultadas em 2026-12-03».
- `Manual.biologia` (puro, sem DOM):
  - `ampliacaoTotal(ocular, objetiva) -> number`, igual a ocular × objetiva;
  - `dimensaoRealUm(imagemMm, ampliacao) -> number`, igual a imagemMm × 1000 / ampliacao;
  - `estadoEnzima(chave, { t, pH }) -> 'ativa'|'inativa'|'desnaturada'`, inativa abaixo de 10 °C e desnaturada acima de 50 °C ou a mais de 3 unidades de pH do ótimo;
  - `atividadeEnzima(chave, { t, pH }) -> number`, de 0 a 1, máxima no ótimo e 0 quando desnaturada (modelo);
  - `meioRelativo(cInterior, cExterior) -> 'hipotonico'|'isotonico'|'hipertonico'`;
  - `estadoCelula(tipo: 'animal'|'vegetal', meio) -> string`, que dá:
    - na animal: hipotónico «lise», isotónico «normal», hipertónico «enrugada (crenada)»;
    - na vegetal: hipotónico «túrgida», isotónico «flácida», hipertónico «plasmolisada»;
  - `sentidoAgua(meio) -> 'entra'|'sai'|'equilibrio'`;
  - `variacaoMassa(c, cIso, k) -> number`, em %, igual a k × (cIso − c) (modelo linear);
  - `pontoIsotonico(pares: [{ c, dm }]) -> number|null`, por interpolação linear onde dm passa por 0, ou `null` se não muda de sinal;
  - `balancoFotossintese(nGlicose) -> { co2, h2o, o2, atp, nadph }`;
  - `energiaNivel(energiaProdutores, nivel) -> number`, igual a E × 0,1^(nivel − 1), com os produtores no nível 1;
  - `absorcao(pigmento, nm) -> number`, por interpolação em `espetros`;
  - `gerarTeia(rng) -> { seres: [{ id, nome, tipo: 'produtor'|'consumidor'|'decompositor' }], ligacoes: [[presaId, predadorId]] }`, com 6 a 9 seres e um catálogo pequeno de seres terrestres e aquáticos com fonte;
  - `papelNaTeia(teia, id) -> { papel, ordens: [n] }`, com consumidor de 1.ª ordem = 1 (um ser pode ter várias ordens);
  - `efeitoRemocao(teia, id) -> { [outroId]: 'aumenta'|'diminui'|'igual'|'incerto' }`. A regra:
    - as presas diretas do ser retirado aumentam;
    - os predadores diretos diminuem;
    - as presas das presas diretas diminuem (passo indireto);
    - os restantes ficam iguais;
    - um ser com dois efeitos opostos fica «incerto»;
    - os decompositores ficam iguais.

- [ ] **Step 1: escrever os testes, que devem falhar.** Em `tests/calculo-biologia.test.js`:
  - `ampliacaoTotal(10, 40) === 400` e `dimensaoRealUm(4, 400) === 10`;
  - `estadoEnzima('pepsina', { t: 37, pH: 2 }) === 'ativa'`, `estadoEnzima('amilase', { t: 70, pH: 6.8 }) === 'desnaturada'` e `estadoEnzima('amilase', { t: 4, pH: 6.8 }) === 'inativa'`;
  - `atividadeEnzima` é máxima no ótimo e 0 quando desnaturada;
  - `meioRelativo(0.3, 0.5) === 'hipertonico'` e `estadoCelula('vegetal', 'hipertonico') === 'plasmolisada'`;
  - `estadoCelula('animal', 'hipotonico') === 'lise'` e `sentidoAgua('hipotonico') === 'entra'`;
  - `pontoIsotonico([{c:0.1,dm:4},{c:0.3,dm:-2}])` ≈ 0,2333, e `pontoIsotonico([{c:0.1,dm:4},{c:0.3,dm:1}]) === null`;
  - `balancoFotossintese(2)` dá `{ co2: 12, h2o: 24, o2: 12, atp: 36, nadph: 24 }`;
  - `energiaNivel(10000, 3) === 100`;
  - `absorcao('clorofilaA', 662)` > `absorcao('clorofilaA', 550)`, e o mesmo para a clorofila b a 453;
  - em 2000 sementes, `gerarTeia`:
    - não tem ciclos de predação;
    - tem pelo menos um produtor e um consumidor de ordem ≥ 2;
    - cada consumidor tem pelo menos uma presa;
  - numa teia fixa à mão, `efeitoRemocao` dá os 4 tipos de resultado, incluindo um «incerto»;
  - cada bloco de `dadosBiologia` tem entrada em `fontes`, e cada espécie de `listaVermelha` tem `escala` e `fonte`.
- [ ] **Step 2:** confirmar que falham. **Step 3:** implementar. **Step 4:** correr o teste novo, `npm run validar` e `npm run cache`.
- [ ] **Step 5:** commit `feat: dados e cálculos de Biologia`.

### Task 2: Figuras explodidas de Biologia

**Ficheiros:**
- Criar em `esquemas/bg/`:
  - `fig-celula-animal.js`, `fig-celula-vegetal.js`, `fig-celula-procariotica.js`;
  - `fig-mosaico-fluido.js`;
  - `fig-tubo-hidra.js`, `fig-tubo-minhoca.js`, `fig-tubo-humano.js` (três figuras, decisão do plano, para caberem a 375 px);
  - `fig-cloroplasto.js`.
- Modificar: `lista-cache.js`.
- Teste: `tests/esquemas-bg-figuras-bio.test.js`.

Segue-se o padrão de `esquemas/bg/fig-vulcao.js`. As peças são as da spec §5.

- [ ] **Step 1: escrever os testes, que devem falhar.** Cada figura monta com o número exato de peças legendadas:
  - animal 11: membrana, citoplasma, invólucro nuclear, nucléolo, RE rugoso, RE liso, complexo de Golgi, mitocôndria, lisossoma, ribossomas, centríolos;
  - vegetal 13: as comuns sem lisossoma e sem centríolos, mais parede celulósica, vacúolo hídrico, cloroplasto e plasmodesmos;
  - procariótica 7: parede, membrana, citoplasma, nucleoide, ribossomas, flagelo, cápsula;
  - mosaico 8: cabeça hidrofílica, caudas hidrofóbicas, proteína integral, proteína periférica, colesterol, glicolípido, glicoproteína, proteína de canal;
  - hidra 3: boca, tentáculos, cavidade gastrovascular;
  - minhoca 6: boca, faringe, papo, moela, intestino, ânus;
  - humano 8: boca, esófago, estômago, fígado, pâncreas, intestino delgado, intestino grosso, ânus;
  - cloroplasto 9: membrana externa, membrana interna, estroma, tilacoide, granum, lamela, DNA, ribossomas, grão de amido. O texto do tilacoide diz «fase fotoquímica» e o do estroma «fase química».

  E ainda:
  - cada legenda aparece no texto alternativo;
  - no estado separado, todos os getBBox ficam dentro da viewBox;
  - as figuras são coerentes entre si: a mitocôndria, o RE e o Golgi têm o mesmo texto de função na animal e na vegetal.
- [ ] **Step 2:** confirmar que falham. **Step 3:** implementar. **Step 4:** correr o teste e `npm run cache`. **Step 5:** commit `feat: figuras explodidas de Biologia`.

### Task 3: Esquemas do tema Biodiversidade

**Ficheiros:**
- Criar: `esquemas/bg/bg-teia.js`, `bg-microscopio.js` e `bg-enzima.js`.
- Teste: `tests/esquemas-bg-biodiversidade.test.js`.

**Interfaces:**
- Usa `gerarTeia`, `papelNaTeia`, `efeitoRemocao`, `ampliacaoTotal`, `dimensaoRealUm`, `atividadeEnzima`, `estadoEnzima` e `dadosBiologia`.
- Cada esquema aceita `opcoes`, por exemplo `{ semente, modo: 'so-ver' }`. Em `so-ver` não mostra papéis, efeitos nem valores calculados (serve à `figuraEnunciado`).

- [ ] **Step 1: escrever os testes, que devem falhar.**
  - `bg-teia`, com uma semente fixa:
    - tocar num ser mostra o papel e as ordens de `papelNaTeia`;
    - «retirar» mostra os efeitos de `efeitoRemocao`, com a regra escrita no esquema;
    - funciona pelo teclado.
  - `bg-microscopio`: ocular 10× e objetiva 40× mostram «400×», o campo de `campoMm[40]` e a dimensão real, em texto.
  - `bg-enzima`:
    - pepsina a pH 2 e 37 °C mostra «ativa» e a atividade máxima;
    - amilase a 70 °C mostra «desnaturada (irreversível)»;
    - amilase a 4 °C mostra «inativa (reversível)».
  - Os 3 esquemas montam no tema escuro sem cores fixas e ficam dentro da viewBox.
- [ ] **Step 2:** confirmar que falham. **Step 3:** implementar. **Step 4:** correr o teste e `npm run cache`. **Step 5:** commit `feat: esquemas de Biodiversidade`.

### Task 4: Esquemas do tema Obtenção de matéria

**Ficheiros:**
- Criar: `esquemas/bg/bg-osmose.js`, `bg-fotossintese-fases.js` e `bg-taxa-fotossintese.js`.
- Teste: `tests/esquemas-bg-obtencao.test.js`.

**Interfaces:** usa `meioRelativo`, `estadoCelula`, `sentidoAgua`, `variacaoMassa`, `pontoIsotonico`, `absorcao` e `dadosBiologia.fotossintese`. Aceita `opcoes` e o modo `so-ver`, como na Task 3.

- [ ] **Step 1: escrever os testes, que devem falhar.**
  - `bg-osmose`:
    - em cada um dos 6 casos (2 tipos × 3 meios), o texto mostrado é igual a `estadoCelula`, com a água a entrar, a sair ou em equilíbrio;
    - o gráfico marca o ponto de `pontoIsotonico`.
  - `bg-fotossintese-fases`:
    - «sem luz» mostra que faltam ATP e NADPH e que a fixação de CO₂ para;
    - «sem CO₂» mostra que se acumulam ATP e NADPH e que a fase química para.
  - `bg-taxa-fotossintese`:
    - no separador «Fatores», o troço inicial diz «fator limitante: luz» e o patamar diz «fator limitante: CO₂» (ou temperatura);
    - no separador «Espetro», as curvas vêm de `absorcao`, e o texto indica as cores mais absorvidas (azul-violeta e vermelho) e a menos absorvida (verde).
  - Todos montam no tema escuro e ficam dentro da viewBox. Os dois separadores funcionam pelo teclado.
- [ ] **Step 2:** confirmar que falham. **Step 3:** implementar. **Step 4:** correr o teste e `npm run cache`. **Step 5:** commit `feat: esquemas de Obtenção de matéria`.

### Task 5: Conteúdo — tema Biodiversidade e frases AE

**Ficheiros:**
- Criar: `conteudos/bg/biodiversidade.js`.
- Modificar: `conteudos/bg/ae.js` (novo array `Manual.aeBgBiologia` e cabeçalho atualizado).
- Teste: `tests/conteudos-bg-biologia.test.js`.

**Regras:**
- `Manual.aeBgBiologia` leva as 16 frases de Biologia das AE (5 de «Biodiversidade» e 11 de «Obtenção de matéria»):
  - literais e pela ordem do texto oficial, com as linhas partidas juntas;
  - maiúscula no início e ponto final, como as de Geologia;
  - «CO₂» e «H₂O» com índices.
  - O `Manual.ae.bg` não muda nesta tarefa.
- Cada frase fica no subtema da tabela da spec §4. Os subtemas seguem os pontos do índice (spec §9).
- O modelo de página é o de `conteudos/bg/geosfera.js`: essencial, resumo e mini-quiz de 4–6 perguntas com erros típicos. Cada subtema leva os seus esquemas e figuras das Tasks 2–3.
- A observação ao MOC vai em `celulas` e a Bioblitz em `conservacao`. Os textos de curiosidade são no máximo uma frase.

- [ ] **Step 1: teste que falha.** `tests/conteudos-bg-biologia.test.js` carrega o índice, `biodiversidade.js` e `ae.js`. Acrescenta a uma cópia da entrada `bg` o tema `biodiversidade`, com os subtemas `ecossistemas`, `conservacao`, `celulas` e `biomoleculas` e os títulos da spec §4. Corre `validar` com esse índice e com `ae: { bg: aeBgBiologia nas frases deste tema }`. O resultado tem de ser `[]`.

  Testa ainda:
  - `Manual.aeBgBiologia.length === 16`;
  - cada frase aparece, sem os índices, no texto oficial normalizado (espaços juntos);
  - cada subtema tem ≥ 1 esquema ou figura e 4–6 perguntas.
- [ ] **Step 2:** confirmar que falha. **Step 3:** escrever o conteúdo. **Step 4:** correr o teste, `npm run validar` (continua verde, porque o índice publicado não muda) e `npm run cache`. **Step 5:** commit `docs: conteúdo de Biodiversidade`.

### Task 6: Conteúdo — tema Obtenção de matéria

**Ficheiros:**
- Criar: `conteudos/bg/obtencao-materia.js`.
- Modificar: `tests/conteudos-bg-biologia.test.js`, para cobrir os 2 temas, os 7 subtemas e as 16 frases.

**Regras:** as mesmas da Task 5, e ainda:
- os subtemas são `heterotrofia`, `membrana-transportes` e `fotossintese`;
- a atividade de osmose em células vegetais (planificar: variáveis, controlo, hipótese) vai em `membrana-transportes`;
- o impulso nervoso e o cotransporte sacarose/H⁺ ficam no essencial;
- a fotossíntese diz «a fase química não precisa de luz diretamente, mas depende dos produtos da fase fotoquímica»;
- as experiências de Hill, ¹⁸O e Calvin vão em `fotossintese`.

- [ ] **Step 1:** estender o teste. **Step 2:** confirmar que falha. **Step 3:** escrever o conteúdo. **Step 4:** correr o teste, `npm run validar` e `npm run cache`. **Step 5:** commit `docs: conteúdo de Obtenção de matéria`.

### Task 7: Geradores — Biodiversidade

**Ficheiros:**
- Criar: `js/geradores/bg/biodiversidade.js`.
- Modificar:
  - `index.html`;
  - `js/painel.js` (EXCECOES);
  - `tests/fixtures/erros-humanizados.txt`;
  - `tests/geradores-codigos.test.js` (a allowlist, se for preciso);
  - `lista-cache.js`.
- Teste: `tests/geradores-bg-biodiversidade.test.js`.

Faz ≥ 13 geradores, ≥ 3 por subtema, com os tipos da spec §7. Os ids seguem a forma `<subtema>-<tipo>`. A verificação usa só `Manual.biologia`, `Manual.dadosBiologia` e os objetos do item (regra 5). As teias aparecem em `figuraEnunciado: { id: 'bg-teia', opcoes: { semente, modo: 'so-ver' } }`.

- [ ] **Step 1: escrever os testes, que devem falhar.** Para cada gerador:
  - existe, com `disciplina: 'bg'`, e tem ≥ 2 formatos ou contextos;
  - em 500 sementes, a resposta é igual ao cálculo de `Manual.biologia` ou à fonte de verdade do corpus;
  - os corpus têm ≥ 10 situações sem duplicados;
  - os adivinhos da regra 18 ficam dentro dos limites;
  - o efeito de remoção nunca pede um ser «incerto»;
  - a dimensão real nunca tem como resposta um valor 1000× maior ou menor, que só aparece como erro típico (`unidades_mm_um`);
  - os itens da Lista Vermelha dizem a escala;
  - os erros típicos da spec §7 deste tema aparecem quando os dados os produzem.
- [ ] **Step 2:** confirmar que falham. **Step 3:** implementar. **Step 4:** correr o teste, `ATUALIZAR_SNAPSHOT=1` só para o snapshot novo, `npm test` (em segundo plano, com a saída num ficheiro), `npm run validar` e `verificar()` com 2000 sementes nos geradores novos, com 0 erros. Correr `npm run cache` depois da última edição. **Step 5:** commit `feat: geradores de Biodiversidade`.

### Task 8: Geradores — Obtenção de matéria

**Ficheiros:**
- Criar: `js/geradores/bg/obtencao-materia.js`.
- Modificar: os mesmos da Task 7.
- Teste: `tests/geradores-bg-obtencao.test.js`.

Faz ≥ 12 geradores, ≥ 3 por subtema, com os tipos da spec §7.
- Os dados de osmose vêm de `variacaoMassa`, com 5–6 concentrações, `cIso` dentro de `dadosBiologia.osmose.isotonica`, um pequeno ruído arredondado e uma mudança de sinal garantida. A resposta aceita ±0,02 mol/dm³.
- O balanço usa n de 1 a 6 glicoses.
- As figuras de osmose usam `bg-osmose` em `so-ver`.

- [ ] **Step 1: escrever os testes, que devem falhar.** Os mesmos critérios da Task 7, e ainda:
  - `pontoIsotonico` dos dados de cada item nunca é `null`;
  - o estado da célula vem sempre de `estadoCelula`;
  - o O₂ vem da água em todas as resoluções de fotossíntese, e «o O₂ vem do CO₂» só aparece como erro típico;
  - na via de secreção, a ordem certa é RE → complexo de Golgi → vesícula → exocitose.
- [ ] **Step 2:** confirmar que falham. **Step 3:** implementar. **Step 4:** como na Task 7. **Step 5:** commit `feat: geradores de Obtenção de matéria`.

### Task 9: Ativar a Biologia dos Domínios 3–4

**Ficheiros:**
- Modificar:
  - `conteudos/indice.js`: os temas `biodiversidade` e `obtencao-materia` depois dos de Geologia, com os subtemas, os títulos da spec §4 e `palavras`; `porFazer: ['Distribuição de matéria', 'Transformação e utilização de energia']`;
  - `conteudos/bg/ae.js`: juntar `Manual.aeBgBiologia` ao fim de `Manual.ae.bg` e retirar o array à parte;
  - `tests/conteudos-bg-biologia.test.js`: passa a usar o índice real;
  - `tests/vistas-disciplinas.test.js`: o teste da 4A que exige `porFazer` igual a `['Biologia']` passa a exigir as duas entradas novas;
  - `lista-cache.js` e o que o validador e a cache exigirem.

- [ ] **Step 1: escrever os testes, que devem falhar.**
  - A página da disciplina `bg` mostra os 4 temas e as duas notas «Distribuição de matéria — em breve» e «Transformação e utilização de energia — em breve», sem ligação.
  - O Teste com a disciplina `bg` mostra os 4 temas.
  - O Treino agrupa `bg` com os 14 subtemas.
  - `Manual.ae.bg.length` é igual ao número de frases de Geologia mais 16.
- [ ] **Step 2:** confirmar que falham. **Step 3:** implementar. **Step 4:** correr:
  - `npm run validar`, verde, com ≥ 46 geradores de `bg`;
  - `npm test`;
  - `npm run cache`.
- [ ] **Step 5:** commit `feat: Biologia dos Domínios 3–4 disponível`.
- [ ] **Step 6 (controlador):** correr `npm run verificar` em segundo plano. Fazer a verificação no browser (driver CDP, servidor local) a 375 px, em claro e escuro:
  - página da disciplina com as notas;
  - os 7 subtemas novos, sem erros de KaTeX nem na consola;
  - cada esquema e figura, a separar e a juntar;
  - as legendas a 480 e 540 px;
  - o mini-quiz;
  - o Treino e o Teste com a disciplina BG.
- [ ] **Step 7 (controlador):** registar na memória do projeto os três termos «a confirmar com o manual» da spec §9.
