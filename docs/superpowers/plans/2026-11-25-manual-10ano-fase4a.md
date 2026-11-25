# Fase 4A — Biologia e Geologia, componente de Geologia: plano de implementação

> **Para agentes:** SUB-SKILL OBRIGATÓRIA: superpowers:subagent-driven-development (recomendado) ou superpowers:executing-plans. Os passos usam caixas (`- [ ]`).

**Objetivo:** pôr a disciplina «Biologia e Geologia» disponível, com a Geologia completa (2 temas, 7 subtemas, esquemas, figuras explodidas e geradores) e a nota «Biologia — em breve».

**Arquitetura:** segue o padrão de FQ-A, sem mudanças no motor, que já trata várias disciplinas desde a 3A. Ficheiros novos:
- `esquemas/bg/` — dados, cálculos, esquemas e figuras;
- `conteudos/bg/` — `ae.js` e um ficheiro por tema;
- `js/geradores/bg/` — um ficheiro por tema.

Esquemas e figuras carregam a pedido (`Manual.ficheiroEsquema`), como em FQ-A. Os ficheiros de dados, de cálculos e de geradores entram no `index.html`.

**Tecnologia:** JS clássico no namespace global `Manual`, sem build. Testes com `node --test` e o DOM falso `tests/dom-minimo.js`. KaTeX vendorizado. PWA (`lista-cache.js`).

**Spec:** docs/superpowers/specs/2026-11-25-manual-10ano-fase4a-geologia-design.md, incluindo a §9 com as decisões de construção.

## Restrições globais

- Linguagem:
  - PT-PT, tratamento por «tu», AO90;
  - terminologia das AE: geosfera, litosfera, astenosfera, mesosfera, descontinuidade de Mohorovičić/Gutenberg/Lehmann, ondas P, S, L e R, epicentro, hipocentro, magnitude, intensidade, meia-vida, isótopo-pai, isótopo-filho, datação relativa e numérica.
- Sem dependências novas nem CDN. Cada ficheiro novo entra no `index.html` (se for de carregamento imediato) e no `lista-cache.js` (`npm run cache`).
- Os valores de Geologia vêm só de `Manual.dadosGeologia`, e cada bloco tem fonte e data de consulta (spec §6). Os enunciados dão os valores de que a aluna precisa.
- **Sem logaritmos para a aluna (spec §9.2):**
  - a datação usa só números inteiros de meias-vidas (1–5);
  - a magnitude lê-se no nomograma, com tolerância de ±0,2;
  - as comparações de magnitude usam ΔM inteiro (1–3).
- **Sismos (spec §9.1):**
  - o epicentro usa a dromocrónica global, com o intervalo S–P em minutos;
  - a magnitude usa o nomograma local, com o intervalo S–P em segundos;
  - os dois modelos nunca se misturam no mesmo item.
- Geradores: regras de autoria 1–17, no `regras-autoria-geradores.md` do workspace. Em todos os geradores de escolha e V/F há um teste de adivinhos só pela estrutura das opções (a mais comprida, a mais curta, o medoide, a que contém outra, os números que se repetem, a regra de bolso do tema). Têm de dar ≤ 0,35 em escolha e ≤ 0,6 em V/F.
- Geradores de corpus:
  - ≥ 10 situações por gerador, sem repetições (testado);
  - cada situação tem a sua fonte de verdade escrita no gerador.
- Códigos de erro:
  - snake_case em português; os partilhados só da allowlist;
  - cada código novo leva texto em `EXCECOES` (`js/painel.js`) e entra no snapshot (`ATUALIZAR_SNAPSHOT=1`).
- Figuras e esquemas:
  - vista explodida;
  - funcionam pelo teclado e mostram os valores também em texto;
  - tema claro e escuro;
  - respeitam `prefers-reduced-motion`;
  - dentro da viewBox no estado separado, a 375 px.
- As fórmulas longas têm de poder quebrar: nada de um único `\mathrm{}` com operadores lá dentro.
- Commits com o email `308336117+figueira61@users.noreply.github.com` e o trailer `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Implementadores e revisores **não abrem browsers**; quem faz a verificação no browser é o controlador. Os testes nunca chamam o Supabase.

## Foco da revisão

1. **Cortes geológicos gerados.** Cada corte tem de ter uma única ordem cronológica válida. Uma falha corta só as camadas mais antigas do que ela, e uma intrusão é mais recente do que as camadas que atravessa. Coberto pelo teste de unicidade na Task 1.
2. **Dromocrónica.** A conversão S–P → distância tem de ser monótona e de bater com a curva tabelada em todos os pontos. Fora da gama da curva, a função devolve `null` em vez de extrapolar. Coberto na Task 1.
3. **Leitura do nomograma.** Um item pode pedir uma leitura a ±0,2. Isso obriga a que nenhum distrator caia dentro de ±0,2 da resposta. Coberto na Task 8.
4. **Ângulo exatamente no limite da zona de sombra** (103° ou 142°). O resultado tem de ser determinado, sem ambiguidade, e o gerador não deve sortear ângulos a menos de 2° dos limites. Coberto nas Tasks 1 e 8.
5. **«Biologia — em breve».** A disciplina abre com os 2 temas de Geologia. No Teste e no Treino só aparecem os temas de Geologia, e nada parte quando não há temas de Biologia. Coberto na Task 9.

---

### Task 1: Dados e cálculos de Geologia e índice da disciplina

**Ficheiros:**
- Criar:
  - `esquemas/bg/calculo-dados-geologia.js`
  - `esquemas/bg/calculo-geologia.js`
- Modificar:
  - `conteudos/indice.js`: entrada `bg` com os temas e subtemas abaixo, ainda com `disponivel: false` e `porFazer: ['Biologia']`;
  - `index.html`;
  - `lista-cache.js`.
- Teste: `tests/calculo-geologia.test.js`.

**Interfaces (produz):**
- `Manual.dadosGeologia`:
  - `meiasVidas`: `{ 'C-14': { pai: '¹⁴C', filho: '¹⁴N', anos: 5730 }, 'K-40': {…, anos: 1.25e9}, 'U-238': {…, 4.47e9}, 'U-235': {…, 7.04e8}, 'Rb-87': {…, 4.9e10} }`;
  - `escalaTempo`: lista ordenada de `{ nome, nivel: 'eon'|'era'|'periodo', inicioMa, fimMa, eventos: [string] }`, segundo a carta ICS atual;
  - `dromocronica`: lista de `{ distanciaKm, tP_min, tS_min }`, de 0 a 10 000 km (modelo IASP91 ou equivalente, declarado como modelo);
  - `nomograma`: `{ formula: 'ML = log10(A) + 3 log10(8 Δt) − 2,92', dtMax_s: 75 }`;
  - `descontinuidades`: `{ moho: { oceano: [5, 10], continente: [30, 70] }, gutenberg: 2900, lehmann: 5150 }`;
  - `sombra`: `{ P: [103, 142], S: 103 }`;
  - `lavas`: `{ acida: { sio2: [63, 77], tempC: [700, 900] }, intermedia: { sio2: [52, 63], … }, basica: { sio2: [45, 52], tempC: [1000, 1200] } }`;
  - `expansao`: `{ cmPorAno: [2, 15] }`;
  - `fontes`: um texto por bloco, com a data «consultadas em 2026-11-25».
- `Manual.geologia` (puro, sem DOM):
  - `fracaoPai(n) -> number`, igual a 2^−n;
  - `razaoFilhoPai(n) -> number`, igual a 2^n − 1;
  - `idadeRadiometrica(chave, n) -> number`, em anos, igual a n × meia-vida;
  - `distanciaDeSP(sp_min) -> number|null`, por interpolação linear na dromocrónica; dá `null` fora da gama;
  - `spDeDistancia(d_km) -> number|null`;
  - `magnitudeNomograma(A_mm, dt_s) -> number`;
  - `razaoAmplitude(dM) -> number`, igual a 10^dM;
  - `razaoEnergia(dM) -> number`, igual a 10^(1,5·dM) ≈ 31,6^dM;
  - `taxaExpansao(distKm, idadeMa) -> number`, em cm/ano, igual a distKm·10⁵/(idadeMa·10⁶);
  - `recebeOndas(anguloGraus) -> { P: boolean, S: boolean }`;
  - `descontinuidadeDe(profKm) -> 'moho'|'gutenberg'|'lehmann'|null`;
  - `gerarCorte(rng) -> { elementos: [{ id, tipo: 'camada'|'falha'|'intrusao'|'discordancia', … }], ordem: [id] }`;
  - `ordemCorte(corte) -> { ordem: [id], principios: [{ id, principio }] }`.
- Índice `bg`:
  - tema `geologia-metodos`, com os subtemas `subsistemas`, `ciclo-rochas`, `raciocinio-tempo` e `tectonica`;
  - tema `geosfera`, com os subtemas `vulcanismo`, `sismologia` e `estrutura-interna`;
  - os títulos são os da spec §4.

- [ ] **Step 1: escrever os testes, que devem falhar.** Em `tests/calculo-geologia.test.js`:
  - `fracaoPai(3) === 0.125`, `razaoFilhoPai(3) === 7` e `idadeRadiometrica('C-14', 2) === 11460`;
  - `distanciaDeSP(spDeDistancia(d))` ≈ d (com 1 %) para d = 500, 2000, 5000 e 9000; a função é monótona; `distanciaDeSP(-1) === null` e `distanciaDeSP(999) === null`;
  - `magnitudeNomograma(10, 20)` ≈ 1 + 3·log10(160) − 2,92 (com 1e-9);
  - `razaoAmplitude(2) === 100` e `razaoEnergia(1)` ≈ 31,62;
  - `taxaExpansao(100, 2)` ≈ 5 (100 km em 2 Ma dá 5 cm/ano);
  - `recebeOndas(60)` dá `{P: true, S: true}`, `recebeOndas(120)` dá `{P: false, S: false}` e `recebeOndas(160)` dá `{P: true, S: false}`;
  - `descontinuidadeDe(2900) === 'gutenberg'`;
  - em 2000 sementes, `gerarCorte` dá um corte cuja `ordemCorte` é única: nenhuma outra permutação respeita todas as relações de sobreposição, interseção e inclusão (verificado por força bruta com ≤ 7 elementos);
  - cada bloco de `dadosGeologia` tem a sua entrada em `fontes`;
  - a `escalaTempo` está ordenada e é contínua (o `fimMa` de um período é o `inicioMa` do seguinte).
- [ ] **Step 2:** confirmar que falham. **Step 3:** implementar. **Step 4:** correr `npm test`, `npm run validar` (a `bg` ainda está indisponível, por isso não é validada) e `npm run cache`.
- [ ] **Step 5:** commit `feat: dados e cálculos de Geologia; índice de Biologia e Geologia`.

### Task 2: Figuras explodidas de Geologia

**Ficheiros:**
- Criar: `esquemas/bg/fig-subsistemas.js`, `fig-vulcao.js`, `fig-interior-terra.js`, `fig-interior-terra-fisico.js` (duas figuras, porque o componente só alterna entre montada e explodida) e `fig-dorsal-subduccao.js`.
- Modificar: `lista-cache.js`.
- Teste: `tests/esquemas-bg-figuras.test.js`.

As peças são as da spec §5. Segue-se o padrão de `esquemas/fqa/fig-calorimetro.js` (`Manual.figura.criarEsquema(def).montar(el, opcoes)`).

- [ ] **Step 1: escrever os testes, que devem falhar.** Para cada figura:
  - monta com o número exato de peças legendadas da spec §5:
    - subsistemas: 5 (4 subsistemas e a seta de interação);
    - vulcão: 9;
    - interior (composicional): 6 camadas e 3 descontinuidades, 9 ao todo;
    - interior (físico): 5 (litosfera, astenosfera, mesosfera, núcleo externo e interno);
    - dorsal-subducção: 6;
  - cada legenda aparece no texto alternativo;
  - no estado separado, todos os getBBox ficam dentro da viewBox, como no teste de `fig-calorimetro`.
- [ ] **Step 2:** confirmar que falham. **Step 3:** implementar. **Step 4:** correr `npm test` e `npm run cache`. **Step 5:** commit `feat: figuras explodidas de Geologia`.

### Task 3: Esquemas do tema Geologia e métodos

**Ficheiros:**
- Criar: `esquemas/bg/bg-ciclo-rochas.js`, `bg-estratos.js`, `bg-decaimento.js` e `bg-limites.js`.
- Teste: `tests/esquemas-bg-metodos.test.js`.

**Interfaces:**
- Usa `Manual.geologia.gerarCorte`, `ordemCorte`, `fracaoPai` e `razaoFilhoPai`, e `Manual.dadosGeologia.meiasVidas`.
- Cada esquema regista-se como os de `esquemas/fqa/` e aceita `opcoes` para um estado inicial. Isto serve à `figuraEnunciado` e aos testes.

- [ ] **Step 1: escrever os testes, que devem falhar.**
  - `bg-ciclo-rochas`: escolher «magmática» mostra os processos de saída para sedimentar (meteorização e erosão, depois diagénese) e para metamórfica (pressão e temperatura).
  - `bg-estratos`, com uma semente fixa: a ordem certa confirma «certo», e a troca de dois elementos dá «errado» e indica o princípio violado. Funciona só pelo teclado (setas e Enter), sem arrastar.
  - `bg-decaimento`: n = 2 mostra a fração 0,25, a razão 3 e a idade `2 × meia-vida`, também em texto.
  - `bg-limites`: cada um dos 5 tipos mostra as estruturas certas. Por exemplo, convergente oceânica–continental mostra fossa, subducção e arco vulcânico continental.
  - Os 4 esquemas montam no tema escuro sem cores fixas e ficam dentro da viewBox.
- [ ] **Step 2:** confirmar que falham. **Step 3:** implementar. **Step 4:** correr `npm test` e `npm run cache`. **Step 5:** commit `feat: esquemas de Geologia e métodos`.

### Task 4: Esquemas do tema Estrutura e dinâmica da geosfera

**Ficheiros:**
- Criar: `esquemas/bg/bg-vulcao-lava.js`, `bg-epicentro.js`, `bg-nomograma.js`, `bg-ondas.js` e `bg-sombra.js`.
- Teste: `tests/esquemas-bg-geosfera.test.js`.

**Interfaces:** usa `distanciaDeSP`, `magnitudeNomograma`, `recebeOndas`, `dadosGeologia.lavas` e `dadosGeologia.sombra`.

- [ ] **Step 1: escrever os testes, que devem falhar.**
  - `bg-vulcao-lava`:
    - SiO₂ = 70 % mostra «ácida», «viscosidade elevada» e «explosiva»;
    - SiO₂ = 48 % mostra «básica» e «efusiva».
  - `bg-epicentro`: com três estações fixas e os S–P lidos (em minutos), os círculos têm os raios de `distanciaDeSP`, e o ponto de interseção mostrado fica a ≤ 2 % do epicentro verdadeiro.
  - `bg-nomograma`: com A = 10 mm e Δt = 20 s, a magnitude mostrada é igual a `magnitudeNomograma(10, 20)` arredondada a 0,1. A reta une os pontos certos das três escalas.
  - `bg-ondas`: com `prefers-reduced-motion` não há animação, mas há imagem parada e texto. Os 4 tipos de onda descrevem o movimento das partículas.
  - `bg-sombra`:
    - 120° dá «zona de sombra das P e das S»;
    - 160° dá «P sim, S não».
  - Todos os esquemas ficam dentro da viewBox e funcionam no tema escuro.
- [ ] **Step 2:** confirmar que falham. **Step 3:** implementar. **Step 4:** correr `npm test` e `npm run cache`. **Step 5:** commit `feat: esquemas da geosfera`.

### Task 5: Conteúdo — tema Geologia e métodos e objetivos AE

**Ficheiros:**
- Criar: `conteudos/bg/ae.js` e `conteudos/bg/geologia-metodos.js`.
- Teste: as verificações de `npm run validar` sobre esta disciplina. Durante a tarefa, o validador corre com `bg` forçada a disponível num teste próprio, `tests/conteudos-bg.test.js`.

**Regras:**
- `Manual.ae.bg` leva só as frases de Geologia das AE de 2026 (`docs/referencias/ae-bg-10-2026.txt`), literais e por ordem, com as frases partidas pela extração do PDF juntas de novo.
- Cada frase fica num subtema, conforme a spec §4 e a §9.3. As datas e a Tectónica de Placas ficam no Domínio 1, como no manual.
- Os subtemas seguem a ordem dos pontos do índice do manual (spec §9.3).
- O modelo de página é o de `conteudos/fqa/movimentos.js`: essencial, resumo e mini-quiz de 4–6 perguntas com erros típicos.
- Cada subtema leva os seus esquemas e figuras (Tasks 2–3).
- A atividade prática de identificação de rochas vai em `ciclo-rochas`.

- [ ] **Step 1: teste que falha.** `tests/conteudos-bg.test.js` carrega `ae.js` e os ficheiros de tema existentes e corre a validação de cobertura só para os 4 subtemas deste tema. Cada frase AE destes subtemas tem de estar coberta, e cada subtema tem de ter ≥ 1 esquema ou figura e 4–6 perguntas.
- [ ] **Step 2:** confirmar que falha. **Step 3:** escrever o conteúdo. **Step 4:** correr `npm test` e `npm run cache`. **Step 5:** commit `docs: conteúdo de Geologia e métodos`.

### Task 6: Conteúdo — tema Estrutura e dinâmica da geosfera

**Ficheiros:**
- Criar: `conteudos/bg/geosfera.js`.
- Modificar: `tests/conteudos-bg.test.js`, para cobrir os 7 subtemas.

**Regras:** as mesmas da Task 5, e ainda:
- a interação lava/água vai em `vulcanismo`;
- a simulação de uma erupção é um texto com procedimento, analogias e diferenças de escala;
- substrato e edificado vão em `sismologia`;
- o epicentro é explicado com a dromocrónica e a magnitude com o nomograma, com uma nota a dizer que são dois gráficos diferentes.

- [ ] **Step 1:** estender o teste a todas as frases AE de Geologia. **Step 2:** confirmar que falha. **Step 3:** escrever o conteúdo. **Step 4:** correr `npm test` e `npm run cache`. **Step 5:** commit `docs: conteúdo da geosfera`.

### Task 7: Geradores — Geologia e métodos

**Ficheiros:**
- Criar: `js/geradores/bg/geologia-metodos.js`.
- Modificar: `index.html`, `js/painel.js` (EXCECOES), `tests/fixtures/erros-humanizados.txt`, `tests/geradores-codigos.test.js` (allowlist, se for preciso) e `lista-cache.js`.
- Teste: `tests/geradores-bg-metodos.test.js`.

Faz ≥ 12 geradores, ≥ 3 por subtema, com os tipos da spec §7. Os ids seguem a forma `<subtema>-<tipo>`. A verificação usa só `Manual.geologia`, `Manual.dadosGeologia` e os objetos do item (regra 5). Os cortes de `raciocinio-tempo` vão em `figuraEnunciado: { id: 'bg-estratos', opcoes: { semente, modo: 'so-ver' } }`, que não revela a ordem.

- [ ] **Step 1: escrever os testes, que devem falhar.** Para cada gerador:
  - existe e tem ≥ 2 formatos ou contextos;
  - em 500 sementes, a resposta é igual ao cálculo de `Manual.geologia` ou à fonte de verdade do corpus;
  - os corpus têm ≥ 10 situações sem duplicados;
  - os adivinhos de estrutura ficam ≤ 0,35 em escolha e ≤ 0,6 em V/F;
  - na datação, n é inteiro, de 1 a 5;
  - na taxa de expansão, o valor fica entre 2 e 15 cm/ano;
  - os erros típicos da spec §7 aparecem quando os dados os produzem.
- [ ] **Step 2:** confirmar que falham. **Step 3:** implementar. **Step 4:** correr `npm test`, `npm run validar` (`bg` ainda indisponível) e `verificar()` com 2000 sementes em cada gerador novo, com 0 erros. **Step 5:** commit `feat: geradores de Geologia e métodos`.

### Task 8: Geradores — Estrutura e dinâmica da geosfera

**Ficheiros:**
- Criar: `js/geradores/bg/geosfera.js`.
- Modificar: os mesmos da Task 7.
- Teste: `tests/geradores-bg-geosfera.test.js`.

Faz ≥ 9 geradores, ≥ 3 por subtema, com os tipos da spec §7.
- Na distância epicentral, o S–P vem em minutos, com valores na gama da dromocrónica, e a resposta aceita ±2 % de tolerância relativa.
- Na magnitude, a leitura do nomograma aceita ±0,2, e nenhum distrator fica a menos de 0,3 da resposta.
- Os ângulos de sombra ficam a ≥ 2° dos limites.
- O corpus de vulcões reais (Fogo, Capelinhos, Stromboli, Kilauea, Santa Helena, Vesúvio, Pinatubo, Etna, Eyjafjallajökull, Mauna Loa e outros) tem a composição e o contexto tectónico de uma fonte citada.

- [ ] **Step 1: escrever os testes, que devem falhar.** Os mesmos critérios da Task 7, e ainda:
  - a magnitude nunca mistura a dromocrónica com o nomograma (os dados do item usam segundos e A em mm);
  - todos os ângulos de sombra ficam a ≥ 2° de 103° e de 142°.
- [ ] **Step 2:** confirmar que falham. **Step 3:** implementar. **Step 4:** correr `npm test` e `verificar()` com 2000 sementes, com 0 erros. **Step 5:** commit `feat: geradores da geosfera`.

### Task 9: Ativar Biologia e Geologia

**Ficheiros:** modificar `conteudos/indice.js` (`bg.disponivel: true`, mantendo `porFazer: ['Biologia']`), `tests/vistas-disciplinas.test.js`, `lista-cache.js` e o que o validador e a cache exigirem.

- [ ] **Step 1: escrever os testes, que devem falhar.**
  - A página da disciplina `bg` mostra 2 temas e «Biologia — em breve» sem ligação.
  - O Teste com a disciplina `bg` mostra só os 2 temas de Geologia.
  - O Treino agrupa `bg` com os 7 subtemas.
- [ ] **Step 2:** confirmar que falham. **Step 3:** implementar. **Step 4:** correr `npm run validar` (verde, com ≥ 21 geradores de `bg`), `npm test` e `npm run cache`.
- [ ] **Step 5:** commit `feat: Biologia e Geologia disponível (componente de Geologia)`.
- [ ] **Step 6 (controlador):** correr `npm run verificar` em segundo plano. Verificação no browser a 375 px, em claro e escuro:
  - início e página da disciplina;
  - os 7 subtemas, sem erros de KaTeX nem na consola;
  - cada esquema e cada figura, a separar e a juntar;
  - o mini-quiz;
  - o Treino e o Teste com a disciplina BG.
