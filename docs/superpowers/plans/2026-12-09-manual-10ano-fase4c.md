# Fase 4C — Biologia e Geologia, Biologia (Domínios 5–6): plano de implementação

> **Para agentes:** SUB-SKILL OBRIGATÓRIA: superpowers:subagent-driven-development (recomendado) ou superpowers:executing-plans. Os passos usam caixas (`- [ ]`).

**Objetivo:** juntar à disciplina «Biologia e Geologia» os temas «Distribuição de matéria» e «Transformação e utilização de energia pelos seres vivos» (6 subtemas, 4 esquemas, figuras explodidas e geradores). No fim a BG fica completa e a página deixa de mostrar notas «— em breve».

**Arquitetura:** segue o padrão da 4B, sem mudanças no motor. Ficheiros novos:
- `esquemas/bg/`: 4 esquemas (`bg-seiva`, `bg-circulacao`, `bg-respiracao`, `bg-estoma`) e os ficheiros de figura;
- `conteudos/bg/`: `distribuicao-materia.js` e `energia.js`;
- `js/geradores/bg/`: `distribuicao-materia.js` e `energia.js`.

Os dados e cálculos acrescentam-se a `esquemas/bg/calculo-dados-biologia.js` (174 linhas) e `esquemas/bg/calculo-biologia.js` (260 linhas). Só se separam em `…2.js` se algum passar das 600 linhas (spec §3).

**A disciplina já está publicada**, por isso o índice e as frases AE novas só entram na Task 10. Até lá:
- os novos temas não estão em `conteudos/indice.js`;
- as 15 frases ficam em `Manual.aeBgBiologia2`, dentro de `conteudos/bg/ae.js`;
- os testes de conteúdo validam com o índice e as frases forçados;
- `npm run validar` fica verde em todos os commits.

**Tecnologia:** JS clássico no namespace global `Manual`, sem build. Testes com `node --test` (cerca de 7 min) e o DOM falso `tests/dom-minimo.js`. KaTeX vendorizado. PWA (`lista-cache.js`, `npm run cache`).

**Spec:** docs/superpowers/specs/2026-12-09-manual-10ano-fase4c-biologia-design.md, incluindo a §9 com as decisões de construção. Modelo: o plano da 4B (`docs/superpowers/plans/2026-12-03-manual-10ano-fase4b.md`) e o código da 4B.

## Restrições globais

- **Linguagem:**
  - PT-PT, tratamento por «tu», AO90.
  - Terminologia das AE: tecidos condutores, xilema, floema, monocotiledóneas, dicotiledóneas, pressão radicular, tensão-coesão-adesão, fluxo de massa, sistema aberto e fechado, circulação simples, dupla incompleta e dupla completa, fermentação alcoólica e lática, respiração aeróbia, fosforilação, desfosforilação, oxidação, redução, estomas, tegumento, traqueias, brânquias, pulmões.
  - Nomes fixos: «seiva xilémica (bruta)» e «seiva floémica (elaborada)», com o do índice primeiro; «células de companhia» (floema); «células-guarda» e «células anexas» (estoma); «ácido lático» (nunca «lactato»); «hialoplasma».
  - A mitocôndria é «onde ocorre a maior parte da respiração aeróbia (as etapas depois da glicólise)». A glicólise ocorre no hialoplasma e é comum à fermentação e à respiração.
  - O O₂ não entra no ciclo de Krebs. É o aceitador final da cadeia transportadora. Sem O₂ a cadeia para, o NAD⁺ e o FAD não se regeneram e o ciclo de Krebs também para. Nenhum item diz que o ciclo de Krebs «ocorre sem O₂».
- **Ficheiros:** sem dependências novas nem CDN. Cada ficheiro novo entra no `index.html` (se carregar logo) e em `lista-cache.js` (`npm run cache` depois da última edição de cada tarefa).
- **Valores:**
  - os valores de Biologia vêm só de `Manual.dadosBiologia`;
  - fontes verdadeiras: os modelos dizem «Modelo baseado em …»; nunca se escreve «consultado em» sem consulta real; o conhecimento geral fica «a confirmar» na fonte (regra da 4B);
  - os enunciados dão os valores de que a aluna precisa.
- **Balanço por glicose:** glicólise 2 ATP e 2 NADH; ciclo de Krebs 2 ATP; cadeia transportadora e fosforilação oxidativa 32 ATP; respiração aeróbia 36 no total; fermentação 2 no total.
- **Sangue:** eritrócitos 4,0–5,0 milhões por mm³ nas mulheres e 4,5–5,5 nos homens. Cada item com eritrócitos diz o sexo e nunca mistura os dois.
- **Regras de autoria dos geradores** (Fases 3–4B):
  1. Cada opção errada é um erro típico real. A explicação repete o texto ou o valor exato dessa opção.
  2. A verificação usa um método diferente da resolução (regra 5).
  3. Usa-se «≈» só para valores arredondados.
  4. Não se usam erros típicos que caiam perto de 0.
  5. Uma só notação por item. A aritmética mostrada é exata. Os dados são plausíveis.
  6. A `figuraEnunciado` nunca revela a resposta (modo `so-ver`).
  7. Usam-se só erros típicos plausíveis para a situação.
  8. Há uma só definição por termo nas páginas, figuras, geradores e EXCECOES. O `criterio` copia a frase da página palavra por palavra.
  9. As opções são baralhadas por `js/quiz.js`. A posição não conta.
  10. Nenhum enunciado dá a resposta (por exemplo, dizer que uma condição «faz subir»). Dão-se dados para comparar.
- **Regra 18 — teste de adivinhos, obrigatório em todos os geradores de escolha e V/F** (modelo: `tests/geradores-bg-biodiversidade.test.js` e `tests/geradores-bg-obtencao.test.js`):
  - **Escolha, ≤ 0,35 cada:**
    - os adivinhos de comprimento e a banda 0,8–1,25;
    - o medoide de Jaccard;
    - o eco do enunciado, também por item;
    - a opção que contém outra;
    - os qualificadores de um só lado, com a regex `(?<!\p{L})(só|apenas|também|todos|nenhum|mas)(?!\p{L})` e a flag `u`;
    - os adivinhos aprendidos por tipo, por nome de ser e **por cada atributo da situação**, treinados nas sementes 1–1500 e testados nas 5001+, com a tabela DEFATR (cada atributo com razão escrita);
    - o teste genérico «palavra/número/bigrama ⇒ resposta», com a tabela DEFINICAO; só se exclui a palavra que é a própria definição.
  - **V/F:** «sempre verdadeiro» e «sempre falso» ficam ≤ 0,6 cada.
  - Os testes afirmam os limites reais, nunca um teto acima do valor medido.
- **Geradores de corpus:** ≥ 10 situações por gerador, sem repetições (testado). Cada situação tem a sua fonte de verdade escrita no gerador.
- **Códigos de erro:**
  - um erro de conceção = um código; reutilizar os códigos existentes (Geologia e 4B) antes de criar outro;
  - snake_case em português; cada código novo leva texto em `EXCECOES` (`js/painel.js`), entra no snapshot `tests/fixtures/erros-humanizados.txt` (`ATUALIZAR_SNAPSHOT=1`) e na lista `CODIGOS_ESCRITOS` do teste, que tem de ser igual aos códigos emitidos.
- **Figuras e esquemas:**
  - figuras em vista explodida (`Manual.figura.criarEsquema`);
  - funcionam pelo teclado e mostram os valores também em texto;
  - tema claro e escuro, sem cores fixas; respeitam `prefers-reduced-motion`;
  - setas e textos dentro da viewBox no estado separado a 375 px, testado em muitas sementes (não só 1–300);
  - legendas legíveis a 480 e 540 px.
- **Fórmulas:** as longas têm de poder quebrar. Nada de um único `\mathrm{}` com operadores lá dentro.
- **Commits:** email `308336117+figueira61@users.noreply.github.com` e trailer `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- **Quem faz o quê:**
  - Implementadores e revisores **não abrem browsers**. A verificação no browser é do controlador.
  - Os testes nunca chamam o Supabase.
  - Implementadores em Sonnet; revisões e correções difíceis em Opus.
  - O controlador corre `npm test` completo depois de `npm run cache` antes de fechar cada tarefa.

## Foco da revisão

1. **ATP do ciclo de Krebs.** Uma afirmação «no ciclo de Krebs produz-se ATP» é verdadeira. A barra de `bg-respiracao` mostra 2 + 2 + 32. Coberto nas Tasks 2, 5 e 9.
2. **Ciclo de Krebs sem O₂.** Sem O₂ o esquema mostra o ciclo de Krebs parado e explica porquê (NAD⁺ e FAD não se regeneram). Nenhum gerador pergunta se o ciclo «ocorre sem O₂». Coberto nas Tasks 5 e 9.
3. **Glóbulos vermelhos de uma mulher.** Uma mulher com 4,2 milhões por mm³ está dentro do normal. Coberto nas Tasks 2 e 8.
4. **Artéria pulmonar.** Leva sangue venoso. A resposta nunca diz que «as artérias levam sempre sangue arterial». Coberto nas Tasks 2, 4 e 8.
5. **Estoma com luz mas sem água.** Fica fechado: a falta de água sobrepõe-se à luz. Coberto nas Tasks 2, 5 e 9.

---

### Task 1: Correção da mitocôndria na 4B

**Ficheiros:**
- Modificar: `conteudos/bg/biodiversidade.js` (tabela de organelos, cerca da linha 551, e resposta do mini-quiz, cerca da linha 629); `js/geradores/bg/biodiversidade.js` (frase da mitocôndria, cerca da linha 924, e `criterio`, cerca da linha 937); `esquemas/bg/fig-celula-animal.js` e `fig-celula-vegetal.js` se o texto da mitocôndria disser o mesmo.
- Teste: `tests/conteudos-bg-biologia.test.js` e `tests/geradores-bg-biodiversidade.test.js`.

Texto novo, igual em todos os sítios: «onde ocorre a maior parte da respiração aeróbia (as etapas depois da glicólise)». A palavra «mitocôndria» continua a ser a resposta certa. As afirmações que mudam têm de continuar dentro da banda de comprimento.

- [ ] **Step 1: escrever o teste, que deve falhar.** Nenhum ficheiro de `conteudos/bg/`, `esquemas/bg/` ou `js/geradores/bg/` contém «onde ocorre a respiração aeróbia» nem «onde decorre a respiração aeróbia». O texto novo aparece na tabela, no mini-quiz, no gerador e nas duas figuras de célula.
- [ ] **Step 2:** confirmar que falha. **Step 3:** mudar o texto. **Step 4:** correr os dois testes, os testes de adivinhos de `celulas`, `npm run validar` e `npm run cache`.
- [ ] **Step 5:** commit `fix: mitocôndria com a maior parte da respiração aeróbia`.

### Task 2: Dados e cálculos dos Domínios 5–6

**Ficheiros:**
- Modificar: `esquemas/bg/calculo-dados-biologia.js` e `esquemas/bg/calculo-biologia.js`.
- Teste: `tests/calculo-biologia.test.js` (estender).

**Interfaces (produz):**
- `Manual.dadosBiologia`, blocos novos:
  - `respiracao`: `{ porGlicose: { glicolise: { atp: 2, nadh: 2 }, krebs: { atp: 2 }, cadeia: { atp: 32 }, aerobia: 36, fermentacao: 2 }, locais: { glicolise: 'hialoplasma', acetilCoA: 'matriz', krebs: 'matriz', cadeia: 'cristas' } }`;
  - `circulacao`: `{ inseto: { sistema: 'aberto' }, minhoca: { sistema: 'fechado' }, peixe: { sistema: 'fechado', auriculas: 1, ventriculos: 1, circulacao: 'simples' }, anfibio: { …, auriculas: 2, ventriculos: 1, circulacao: 'dupla incompleta' }, ave: { …, 2, 2, 'dupla completa' }, mamifero: { …, 2, 2, 'dupla completa' } }`;
  - `sangue`: `{ plasmaPct: 55, eritrocitos: { mulher: [4.0, 5.0], homem: [4.5, 5.5] }, leucocitos: [4000, 11000], plaquetas: [150000, 400000] }` (eritrócitos em milhões por mm³, os outros por mm³; aproximados de adultos);
  - `leveduras`: `{ tOtima: [30, 35], tDesnatura: 50 }` (modelo);
  - `fontes`: um texto por bloco novo, na forma da 4B («Modelo baseado em …» ou «a confirmar em …»).
- `Manual.biologia`, funções novas (puras, sem DOM):
  - `balancoRespiracao(processo: 'aerobia'|'alcoolica'|'latica', n) -> { atp, co2, o2, h2o, etanol, acidoLatico }`. Por glicose: aeróbia 36 ATP, 6 CO₂, 6 O₂, 6 H₂O; alcoólica 2 ATP, 2 CO₂, 2 etanol; lática 2 ATP, 2 ácido lático. As chaves que não se aplicam valem 0.
  - `etapasRespiracao(processo, { procariotica }) -> [{ etapa, local, entradas: [], saidas: [], atp }]`. Na aeróbia: glicólise, formação de acetil-CoA, ciclo de Krebs, cadeia transportadora. Na fermentação: glicólise e redução do piruvato (regenera NAD⁺). Com `procariotica: true` os locais são «citoplasma» e «membrana».
  - `semO2(etapa) -> 'continua'|'para'`: a glicólise continua (com fermentação); acetil-CoA, Krebs e cadeia param.
  - `tipoCirculacao(animal) -> { sistema, circulacao, auriculas, ventriculos, mistura: bool }`, com `mistura` verdadeira só no anfíbio.
  - `percursoSangue(animal) -> string[]` e `passagensCoracao(animal) -> 1|2`. No mamífero e na ave: ventrículo direito → artéria pulmonar → pulmões → veias pulmonares → aurícula esquerda → ventrículo esquerdo → artéria aorta → órgãos → veias cavas → aurícula direita. No peixe: ventrículo → brânquias → órgãos → aurícula.
  - `tipoSangueVaso(vaso) -> 'arterial'|'venoso'`, com `'arteria-pulmonar'` venoso e `'veias-pulmonares'` arterial.
  - `foraDoNormal(grandeza, valor, sexo?) -> 'baixo'|'normal'|'alto'`. `sexo` é obrigatório para os eritrócitos e lança erro se faltar.
  - `co2Leveduras({ t, glicose: bool, minutos }) -> number` (mL, modelo): 0 sem glicose ou com `t ≥ tDesnatura`; cresce com o tempo; a taxa cresce com t até ao ótimo e desce depois.
  - `estadoEstoma({ luz: bool, aguaSolo: bool, co2Alto: bool }) -> { k: 'entra'|'sai', agua: 'entra'|'sai', turgidas: bool, ostiolo: 'aberto'|'fechado' }`. Regra: sem água → fechado; senão, com luz e sem CO₂ alto → aberto; senão fechado. Aberto ⇔ K⁺ entra, água entra, células-guarda túrgidas.
  - `subidaSeiva({ transpiracao: 'baixa'|'media'|'alta', aguaSolo: bool }) -> { tensao, velocidade, pressaoRadicularRelevante: bool }`. Tensão e velocidade são níveis 0–3 que crescem com a transpiração (0 sem água no solo). A pressão radicular só é relevante com transpiração baixa e solo húmido.
  - `sentidoFloema(fonte, dreno) -> 'sobe'|'desce'`, pela altura dos órgãos (folha, fruto, flor, raiz, tubérculo) num catálogo com alturas.

- [ ] **Step 1: escrever os testes, que devem falhar.**
  - `balancoRespiracao('aerobia', 2).atp === 72`; `balancoRespiracao('alcoolica', 3)` dá `{ atp: 6, co2: 6, etanol: 6, o2: 0 }` nas chaves certas;
  - glicólise + Krebs + cadeia somam `aerobia`, e Krebs tem `atp: 2`;
  - em `etapasRespiracao('aerobia', {})`, o O₂ só aparece nas entradas da cadeia transportadora e o ciclo de Krebs tem ATP nas saídas;
  - `semO2('krebs') === 'para'` e `semO2('glicolise') === 'continua'`;
  - `tipoCirculacao('anfibio')` dá `{ circulacao: 'dupla incompleta', auriculas: 2, ventriculos: 1, mistura: true }`, e `passagensCoracao('peixe') === 1`;
  - `tipoSangueVaso('arteria-pulmonar') === 'venoso'`;
  - `foraDoNormal('eritrocitos', 4.2, 'mulher') === 'normal'`, `foraDoNormal('eritrocitos', 4.2, 'homem') === 'baixo'`, e sem sexo lança erro;
  - `co2Leveduras({ t: 32, glicose: false, minutos: 30 }) === 0`, e a 32 °C dá mais do que a 15 °C e do que a 45 °C;
  - `estadoEstoma({ luz: true, aguaSolo: false, co2Alto: false }).ostiolo === 'fechado'` e com água fica aberto, com `k: 'entra'`;
  - `subidaSeiva` com transpiração alta dá velocidade maior do que com baixa, e `pressaoRadicularRelevante` só com baixa e solo húmido;
  - `sentidoFloema('folha', 'raiz') === 'desce'` e `sentidoFloema('folha', 'fruto')` segue o catálogo;
  - cada bloco novo tem entrada em `fontes`, e nenhum texto de `fontes` contém «consultad».
- [ ] **Step 2:** confirmar que falham. **Step 3:** implementar. **Step 4:** correr o teste, `npm run validar` e `npm run cache`.
- [ ] **Step 5:** commit `feat: dados e cálculos dos Domínios 5–6`.

### Task 3: Figuras explodidas dos Domínios 5–6

**Ficheiros:**
- Criar em `esquemas/bg/`: `fig-raiz.js`, `fig-caule-dicotiledonea.js`, `fig-caule-monocotiledonea.js`, `fig-folha.js`, `fig-xilema-floema.js`, `fig-coracao-peixe.js`, `fig-coracao-anfibio.js`, `fig-coracao-mamifero.js`, `fig-mitocondria.js`, `fig-estoma.js`, `fig-branquia.js`, `fig-traqueias.js`, `fig-pulmao.js`. Decisão do plano: as figuras que a spec diz «podem ser várias» ficam separadas, para caberem a 375 px.
- Modificar: `lista-cache.js`.
- Teste: `tests/esquemas-bg-figuras-bio2.test.js`.

Segue-se o padrão das figuras da 4B (por exemplo `esquemas/bg/fig-cloroplasto.js`). As peças são as da spec §5.

- [ ] **Step 1: escrever os testes, que devem falhar.** Cada figura monta com estas peças legendadas:
  - raiz 6: epiderme, pelo radicular, córtex, endoderme, xilema, floema;
  - caule dicotiledónea 5: epiderme, córtex, feixe condutor, xilema, floema (texto: «feixes em anel»);
  - caule monocotiledónea 4: epiderme, feixe condutor, xilema, floema (texto: «feixes dispersos»);
  - folha 8: cutícula, epiderme superior, parênquima em paliçada, parênquima lacunoso, xilema, floema, epiderme inferior, estoma;
  - xilema e floema 6: elemento de vaso, traqueído, tubo crivoso, placa crivosa, célula de companhia, fibra;
  - coração de peixe 2, de anfíbio 3, de mamífero 4 cavidades (aurícula/ventrículo, com «direita/esquerdo» no anfíbio e no mamífero);
  - mitocôndria 6: membrana externa, membrana interna, cristas, espaço intermembranar, matriz, DNA e ribossomas;
  - estoma 4: célula-guarda, ostíolo, célula anexa, cloroplasto;
  - brânquia 3: arco branquial, filamento, lamela; traqueias 2: espiráculo, traqueíola; pulmão 4: brônquio, bronquíolo, alvéolo, capilares.

  E ainda:
  - o texto da matriz diz «ciclo de Krebs» e o das cristas «cadeia transportadora»; o da mitocôndria nunca diz «onde ocorre a respiração aeróbia» sem «a maior parte»;
  - os elementos de vaso e os traqueídos dizem «células mortas»; o tubo crivoso diz «células vivas sem núcleo»;
  - o xilema fica do lado da página superior na folha;
  - cada legenda aparece no texto alternativo;
  - no estado separado, todos os getBBox ficam dentro da viewBox.
- [ ] **Step 2:** confirmar que falham. **Step 3:** implementar. **Step 4:** correr o teste e `npm run cache`. **Step 5:** commit `feat: figuras explodidas dos Domínios 5–6`.

### Task 4: Esquemas do tema Distribuição de matéria

**Ficheiros:**
- Criar: `esquemas/bg/bg-seiva.js` e `esquemas/bg/bg-circulacao.js`.
- Teste: `tests/esquemas-bg-distribuicao.test.js`.

**Interfaces:**
- Usa `subidaSeiva`, `sentidoFloema`, `tipoCirculacao`, `percursoSangue` e `tipoSangueVaso`.
- Cada esquema aceita `opcoes`, por exemplo `{ semente, animal, modo: 'so-ver' }`. Em `so-ver` não mostra o tipo de circulação, os sentidos nem os níveis.

- [ ] **Step 1: escrever os testes, que devem falhar.**
  - `bg-seiva`, separador «Xilema»: transpiração alta mostra tensão e velocidade maiores do que baixa (texto igual a `subidaSeiva`); noite com solo húmido mostra a pressão radicular. A legenda diz que é um modelo qualitativo.
  - `bg-seiva`, separador «Floema (Münch)»: folha → raiz mostra «desce»; os passos aparecem por ordem: sacarose entra (transporte ativo), água entra por osmose, pressão sobe, descarga no dreno.
  - `bg-circulacao`: para cada um dos 4 animais, o texto é igual a `tipoCirculacao`; o anfíbio mostra onde se mistura o sangue; no mamífero, a artéria pulmonar aparece com a cor de sangue venoso.
  - Os dois separadores e a escolha do animal funcionam pelo teclado. Os 2 esquemas montam no tema escuro e ficam dentro da viewBox em 2000 sementes.
- [ ] **Step 2:** confirmar que falham. **Step 3:** implementar. **Step 4:** correr o teste e `npm run cache`. **Step 5:** commit `feat: esquemas de Distribuição de matéria`.

### Task 5: Esquemas do tema Transformação de energia

**Ficheiros:**
- Criar: `esquemas/bg/bg-respiracao.js` e `esquemas/bg/bg-estoma.js`.
- Teste: `tests/esquemas-bg-energia.test.js`.

**Interfaces:** usa `etapasRespiracao`, `semO2`, `balancoRespiracao`, `dadosBiologia.respiracao` e `estadoEstoma`. Aceita `opcoes` e o modo `so-ver`, como na Task 4.

- [ ] **Step 1: escrever os testes, que devem falhar.**
  - `bg-respiracao`:
    - com O₂, mostra as 4 etapas com os locais de `etapasRespiracao` e uma barra 2 + 2 + 32 = 36 ATP;
    - sem O₂ (levedura), mostra a glicólise e a fermentação alcoólica, 2 ATP, e o ciclo de Krebs e a cadeia «parados», com a frase «sem O₂ a cadeia para, o NAD⁺ e o FAD não se regeneram e o ciclo de Krebs também para»;
    - sem O₂ (célula muscular), mostra a fermentação lática com «ácido lático»;
    - nenhum texto diz que o O₂ entra no ciclo de Krebs.
  - `bg-estoma`: nos 8 casos (luz × água × CO₂), o estado mostrado é igual a `estadoEstoma`; com luz e sem água fica «fechado»; a regra está escrita no esquema.
  - Os 2 esquemas montam no tema escuro, funcionam pelo teclado e ficam dentro da viewBox.
- [ ] **Step 2:** confirmar que falham. **Step 3:** implementar. **Step 4:** correr o teste e `npm run cache`. **Step 5:** commit `feat: esquemas de Transformação de energia`.

### Task 6: Conteúdo — Distribuição de matéria e frases AE

**Ficheiros:**
- Criar: `conteudos/bg/distribuicao-materia.js`.
- Modificar: `conteudos/bg/ae.js` (novo array `Manual.aeBgBiologia2` e cabeçalho atualizado).
- Teste: `tests/conteudos-bg-biologia2.test.js`.

**Regras:**
- `Manual.aeBgBiologia2` leva as 15 frases das AE (7 de «Distribuição de matéria» e 8 de «Transformação e utilização de energia pelos seres vivos», `docs/referencias/ae-bg-10-2026.txt`, linhas 493–572):
  - literais e pela ordem do texto oficial, com as linhas partidas juntas;
  - maiúscula no início e ponto final, como as outras.
  - O `Manual.ae.bg` não muda nesta tarefa.
- Subtemas: `tecidos-condutores`, `transporte-plantas` e `transporte-animais`, com os títulos e conteúdos da spec §4, pela ordem do índice (spec §9). Cada frase fica no subtema da tabela da spec §4.
- Modelo de página: o de `conteudos/bg/obtencao-materia.js` (essencial, resumo, mini-quiz de 4–6 perguntas com erros típicos). Cada subtema leva os seus esquemas e figuras das Tasks 3–4.
- A atividade da subida da seiva (corante) e o modelo de Münch vão em `transporte-plantas`, com variáveis, controlo e hipótese.
- A osmose da raiz remete para `membrana-transportes` (4B) com a mesma definição.
- Curiosidades do «Explorar+»: no máximo uma frase.

- [ ] **Step 1: teste que falha.** Acrescenta a uma cópia da entrada `bg` do índice o tema `distribuicao-materia` com os 3 subtemas. Corre `validar` com esse índice e com as frases do tema. O resultado tem de ser `[]`. Testa ainda:
  - `Manual.aeBgBiologia2.length === 15`;
  - cada frase aparece no texto oficial normalizado (espaços juntos);
  - cada subtema tem ≥ 1 esquema ou figura e 4–6 perguntas;
  - a página nunca diz «as artérias levam sempre sangue arterial».
- [ ] **Step 2:** confirmar que falha. **Step 3:** escrever o conteúdo. **Step 4:** correr o teste, `npm run validar` e `npm run cache`. **Step 5:** commit `docs: conteúdo de Distribuição de matéria`.

### Task 7: Conteúdo — Transformação e utilização de energia

**Ficheiros:**
- Criar: `conteudos/bg/energia.js`.
- Modificar: `tests/conteudos-bg-biologia2.test.js`, para cobrir os 2 temas, os 6 subtemas e as 15 frases.

**Regras:** as mesmas da Task 6, e ainda:
- os subtemas são `respiracao-fermentacao`, `trocas-plantas` e `trocas-animais`;
- `respiracao-fermentacao` liga às reações exo e endoenergéticas e à oxidação e redução, com os nomes da Química de FQ-A; diz «a mitocôndria, onde ocorre a maior parte da respiração aeróbia (as etapas depois da glicólise)»; tem a equação global e a repartição 2 + 2 + 32;
- a atividade com *Saccharomyces cerevisiae* (variáveis, controlo, hipótese) e as experiências clássicas vão em `respiracao-fermentacao`; iogurte e pão em texto curto;
- a observação de estomas vai em `trocas-plantas`, ligada a `fig-estoma`;
- `trocas-animais` diz porque o O₂ se difunde pior na água e o que faz uma superfície respiratória eficiente.

- [ ] **Step 1:** estender o teste: a página de energia diz «ácido lático» e nunca «lactato»; não diz que o O₂ entra no ciclo de Krebs; diz que o ciclo de Krebs produz ATP. **Step 2:** confirmar que falha. **Step 3:** escrever o conteúdo. **Step 4:** correr o teste, `npm run validar` e `npm run cache`. **Step 5:** commit `docs: conteúdo de Transformação de energia`.

### Task 8: Geradores — Distribuição de matéria

**Ficheiros:**
- Criar: `js/geradores/bg/distribuicao-materia.js`.
- Modificar: `index.html`, `js/painel.js` (EXCECOES), `tests/fixtures/erros-humanizados.txt`, `tests/geradores-codigos.test.js` (se for preciso) e `lista-cache.js`.
- Teste: `tests/geradores-bg-distribuicao.test.js`.

Faz ≥ 11 geradores, ≥ 3 por subtema, com os tipos da spec §7. Ids na forma `<subtema>-<tipo>`. A verificação usa só `Manual.biologia`, `Manual.dadosBiologia` e os objetos do item (regra 5). As figuras usam os esquemas e figuras das Tasks 3–4 em `so-ver`.

- [ ] **Step 1: escrever os testes, que devem falhar.** Para cada gerador:
  - existe, com `disciplina: 'bg'`, e tem ≥ 2 formatos ou contextos;
  - em 500 sementes, a resposta é igual ao cálculo de `Manual.biologia` ou à fonte de verdade do corpus;
  - os corpus têm ≥ 10 situações sem duplicados;
  - os adivinhos da regra 18 ficam dentro dos limites;
  - os itens de eritrócitos dizem sempre o sexo, e uma mulher com 4,0–5,0 milhões por mm³ nunca tem «fora do normal» como resposta;
  - a artéria pulmonar tem sempre sangue venoso nas resoluções;
  - os erros típicos da spec §7 deste tema aparecem quando os dados os produzem.
- [ ] **Step 2:** confirmar que falham. **Step 3:** implementar. **Step 4:** correr o teste, `ATUALIZAR_SNAPSHOT=1` só para o snapshot novo, `npm test` (em segundo plano, com a saída num ficheiro), `npm run validar` e `verificar()` com 2000 sementes nos geradores novos, com 0 erros. Correr `npm run cache` depois da última edição. **Step 5:** commit `feat: geradores de Distribuição de matéria`.

### Task 9: Geradores — Transformação e utilização de energia

**Ficheiros:**
- Criar: `js/geradores/bg/energia.js`.
- Modificar: os mesmos da Task 8.
- Teste: `tests/geradores-bg-energia.test.js`.

Faz ≥ 11 geradores, ≥ 3 por subtema, com os tipos da spec §7.
- O balanço usa n de 1 a 6 glicoses, em respiração e nas duas fermentações.
- Os dados da atividade com leveduras vêm de `co2Leveduras`, com um pequeno ruído arredondado que não troca a ordem das condições.
- Os dados de abertura de estomas ao longo do dia vêm de `estadoEstoma` aplicado a condições horárias.

- [ ] **Step 1: escrever os testes, que devem falhar.** Os mesmos critérios da Task 8, e ainda:
  - nenhum enunciado nem opção diz que o ciclo de Krebs «ocorre sem O₂» ou «não precisa de O₂»;
  - «o O₂ entra no ciclo de Krebs» só aparece como erro típico;
  - uma afirmação «o ciclo de Krebs produz ATP» nunca é falsa;
  - o estado do estoma vem sempre de `estadoEstoma`, e com luz sem água a resposta é «fechado»;
  - nos dados de leveduras, o controlo sem glicose dá 0.
- [ ] **Step 2:** confirmar que falham. **Step 3:** implementar. **Step 4:** como na Task 8. **Step 5:** commit `feat: geradores de Transformação de energia`.

### Task 10: Ativar a Biologia dos Domínios 5–6

**Ficheiros:**
- Modificar:
  - `conteudos/indice.js`: os temas `distribuicao-materia` e `energia` depois dos da 4B, com os subtemas, os títulos da spec §4 e `palavras`; `porFazer: []`;
  - `conteudos/bg/ae.js`: juntar `Manual.aeBgBiologia2` ao fim de `Manual.ae.bg` e retirar o array à parte;
  - `tests/conteudos-bg-biologia2.test.js`: passa a usar o índice real;
  - `tests/vistas-disciplinas.test.js`, cerca da linha 213: passa a exigir `porFazer` vazio;
  - `lista-cache.js` e o que o validador e a cache exigirem.

- [ ] **Step 1: escrever os testes, que devem falhar.**
  - A página da disciplina `bg` mostra os 6 temas e nenhuma nota «— em breve».
  - O Teste com a disciplina `bg` mostra os 6 temas.
  - O Treino agrupa `bg` com os 20 subtemas.
  - `Manual.ae.bg.length` é igual ao valor de antes mais 15.
  - As `palavras` dos subtemas novos encontram «xilema», «estoma», «fermentação» e «brânquias».
- [ ] **Step 2:** confirmar que falham. **Step 3:** implementar. **Step 4:** correr `npm run validar` (verde), `npm run cache` e `npm test`.
- [ ] **Step 5:** commit `feat: Biologia dos Domínios 5–6 disponível`.
- [ ] **Step 6 (controlador):** correr `npm run verificar` em segundo plano (0 erros). Fazer a verificação no browser (driver CDP, servidor local) a 375 px, em claro e escuro:
  - página da disciplina sem notas «em breve»;
  - os 6 subtemas novos, sem erros de KaTeX nem na consola;
  - cada esquema e figura, a separar e a juntar;
  - as legendas a 480 e 540 px;
  - o mini-quiz;
  - o Treino e o Teste com a disciplina BG;
  - a célula animal e a vegetal da 4B com o texto novo da mitocôndria.
- [ ] **Step 7 (controlador):** registar na memória do projeto os termos «a confirmar com o manual» da spec §9.
