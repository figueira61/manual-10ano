# Manual Interativo do 10.º Ano — Fase 5A: Português, Gramática

- **Data:** 2026-12-11
- **Estado:**
  - O utilizador escolheu o caminho A: a gramática numa fase própria (5A) e as obras depois (5B). De C fica só o quadro de funções sintáticas para marcar à mão.
  - Razão dada: a aluna tem mais dificuldade na gramática nos testes.
  - O índice do manual de Português da aluna tem só as Unidades 0–2 (Antes de começar; Poesia trovadoresca; Fernão Lopes). O utilizador confirmou que não há mais.
  - Mantém-se: sub-agentes em Sonnet, Opus a verificar e a corrigir; tudo em PT-PT; pedir antes de merge e push.
  - Tudo o resto são **[decisões minhas]**.
- **Depende de:** Fases 1–4C. Mantêm-se o modelo de página, Treino, Teste e progresso, as regras de autoria dos geradores 1–19 (com a regra 18 e os adivinhos da 4A–4C), os códigos de erro (um erro de conceção = um código, EXCECOES, snapshot) e o browser a 375 px, em claro e escuro.

## 1. Intenção

Abrir a disciplina de Português pela gramática, com exercícios sempre diferentes e corrigidos na hora, porque é onde a aluna mais falha nos testes. A gramática do manual repete-se nas Unidades 1 e 2; aqui fica num só sítio, por assuntos. As obras (cantigas, Fernão Lopes), a leitura, a oralidade e a escrita ficam para a Fase 5B.

**Sucesso:** a aluna treina funções sintáticas, orações e processos fonológicos até acertar com segurança; cada erro tem uma explicação com o teste que a resolve (por exemplo, substituir por «lhe»).

**Anti-objetivos:**
- uma análise errada dada como certa (é o pior que pode acontecer: ensina o erro);
- termos diferentes dos da escola (o Dicionário Terminológico, DT);
- copiar textos do manual com direitos de autor.

## 2. Referencial curricular

- **AE de Português, 10.º ano (DGE, 2018, Despacho n.º 8476-A/2018).** Não há revisão publicada (verificado no site da DGE a 2026-12-11). O texto está em `docs/referencias/ae-port-10-2018.txt`; o domínio Gramática está nas linhas 509–530.
- **Frases das AE desta fase** (5 de 8, em `conteudos/port/ae.js`, `Manual.ae.port`, pela ordem oficial):
  1. «Conhecer a origem, a evolução e a distribuição geográfica do Português no mundo.»
  2. «Reconhecer processos fonológicos que ocorrem no português (na evolução e no uso).»
  3. «Analisar com segurança frases simples e complexas (identificação de constituintes e das respetivas funções sintáticas, incluindo complemento do nome e do adjetivo, divisão e classificação de orações, incluindo orações subordinadas substantivas relativas).»
  4. «Reconhecer valores semânticos de palavras considerando o respetivo étimo.»
  5. «Reconhecer a anáfora como mecanismo de coesão e de progressão do texto.»
- **Ficam para depois** (não estão nas Unidades 0–2 do manual): formação de palavras, valores modais, atos de fala e registos. **[decisão minha]**
- **Ordem do manual da aluna** (fotos do índice, pp. 2–3): Gramática da Unidade 1 (processos fonológicos, funções sintáticas, divisão e classificação de orações, valores semânticos das palavras) e da Unidade 2 (processos fonológicos, funções sintáticas, anáfora); fichas informativas 2 (origem e evolução do português), 4 (processos fonológicos na evolução e no uso), 5 (orações subordinadas substantivas relativas) e 6 (valores semânticos de palavras considerando o étimo).
- **Terminologia:** a do Dicionário Terminológico (DT), usada nas escolas e nos exames.

## 3. Âmbito

### Incluído

- **Sem mudanças no motor:** Treino, Teste, progresso, pesquisa e o validador já tratam uma disciplina nova pelo índice (`disponivel`); a cor `--d-port` já existe. O esquema fica em `esquemas/port/pt-funcoes.js`.
- **Disciplina `port`** passa a disponível, com um tema `gramatica` e 6 subtemas (secção 4). `porFazer: ['Poesia trovadoresca', 'Fernão Lopes, Crónica de D. João I', 'Escrita']`, mostrados «— em breve». **[decisão minha]**
- **Páginas** no modelo habitual: o essencial, quadros-síntese (tabelas), exemplos, resumo e mini-quiz de 4–6 perguntas com erros típicos. Sem figuras explodidas (não há figuras densas na gramática).
- **Um esquema para mexer:** o quadro de funções sintáticas (secção 5).
- **Exercícios:** ≥ 3 geradores por subtema (≥ 18; objetivo cerca de 22), cada um com ≥ 2 formatos ou contextos (escolha e V/F). Verificação de 2000 sementes sem erros.
- **Corpora escritos à mão** com a análise completa (secção 6), partilhados pelo esquema e pelos geradores.
- **Treino, Teste e progresso** com a disciplina Português.

### Fora do âmbito

- Educação literária, leitura, oralidade e escrita (Fase 5B).
- As frases das AE de formação de palavras, valores modais, atos de fala e registos.
- Respostas abertas escritas pela aluna (o motor só corrige escolha, V/F e números).
- Textos modernos do manual (direitos de autor). Os exemplos são frases escritas para o manual interativo ou excertos medievais de domínio público (cantigas, Fernão Lopes).
- A calculadora e os acertos pendentes de outras fases.

## 4. Conteúdos

**Tema «Gramática» (`gramatica`).**

| Subtema (id) | Conteúdo | Frase das AE |
|---|---|---|
| Origem e evolução do português (`origem-portugues`) | Latim vulgar e romanização; substratos e superstratos (pré-romano, germânico, árabe) com exemplos de palavras; galego-português; períodos (português antigo, médio, clássico, moderno) com datas aproximadas e marcos; distribuição geográfica: países de língua oficial portuguesa, CPLP, crioulos de base portuguesa. | 1 |
| Processos fonológicos (`processos-fonologicos`) | Inserção (prótese, epêntese, paragoge); supressão (aférese, síncope, apócope); alteração (assimilação, dissimilação, metátese, sonorização, palatalização, vocalização, nasalização, desnasalização, ditongação, monotongação, crase, sinérese, redução vocálica). Na evolução (do latim ao português, com o étimo) e no uso (fala corrente, por exemplo «p'ra»). Uma palavra pode ter vários processos. | 2 |
| Étimo e valores semânticos (`etimo-semantica`) | Étimo; palavras convergentes (étimos diferentes, a mesma forma) e divergentes (o mesmo étimo, formas e sentidos diferentes, via popular e via erudita); evolução do significado (alargamento, restrição, mudança); valores semânticos de palavras pelo étimo. | 4 |
| Funções sintáticas (`funcoes-sintaticas`) | Constituintes da frase (grupo nominal, verbal, preposicional, adjetival, adverbial). Funções ao nível da frase: sujeito (simples, composto, nulo subentendido, nulo indeterminado), predicado, vocativo, modificador de frase. Internas ao grupo verbal: complemento direto, complemento indireto, complemento oblíquo, complemento agente da passiva, predicativo do sujeito, predicativo do complemento direto, modificador do grupo verbal. Internas ao grupo nominal e adjetival: complemento do nome, complemento do adjetivo, modificador do nome restritivo e apositivo. Testes: substituição pronominal (o/a, lhe), passiva, pergunta, deslocação, eliminação. Sujeito nulo também expletivo («Chove»). | 3 (constituintes e funções) |
| Divisão e classificação de orações (`oracoes`) | Frase simples e complexa; divisão em orações (um verbo principal por oração); oração subordinante. Orações não finitas (infinitivas, gerundivas, participiais) explicadas na página, mas fora dos itens de contagem (secção 9). Coordenadas: copulativa, adversativa, disjuntiva, conclusiva, explicativa. Subordinadas substantivas: completiva e relativa (sem antecedente). Subordinadas adjetivas relativas: restritiva e explicativa. Subordinadas adverbiais: causal, final, temporal, concessiva, condicional, consecutiva, comparativa. Conectores e o que distingue os casos difíceis (relativa substantiva vs adjetiva; explicativa coordenada vs causal subordinada; restritiva vs explicativa pela vírgula). | 3 (orações) |
| Anáfora e coesão (`coesao-anafora`) | Coesão referencial; anáfora e antecedente; anáfora pronominal, por repetição, por sinonímia, por hiperonímia ou hiponímia, por expressão nominal, por elipse (sujeito nulo); catáfora (só para distinguir); papel na progressão do texto. | 5 |

**Ordem dos subtemas** (pela ordem das fichas e do índice): `origem-portugues`, `processos-fonologicos`, `etimo-semantica`, `funcoes-sintaticas`, `oracoes`, `coesao-anafora`.

## 5. Esquema: quadro de funções sintáticas (`pt-funcoes`)

- Na página `funcoes-sintaticas`. Mostra uma frase do corpus partida em constituintes (botões).
- A aluna escolhe uma função numa paleta e toca num constituinte (ou o contrário); pode marcar todos e carregar em «Verificar».
- A correção mostra, para cada constituinte, certo ou errado, a função certa e o teste que a justifica (do corpus: por exemplo «substitui-se por "lhe" → complemento indireto»).
- Botão «Outra frase» sorteia outra; filtro por nível (frase simples curta; com complementos do nome e do adjetivo; com predicativos e modificadores).
- **Acessível:** teclado (setas na paleta e nos constituintes, Enter para marcar), estado em texto (não só cor), `aria-pressed`.
- **375 px:** a frase quebra por constituintes, sem deslocamento horizontal.
- `modo: 'so-ver'` mostra a frase sem nenhuma função marcada nem a paleta de respostas, para os geradores usarem no enunciado se quiserem.
- Só funções ao nível da frase e do grupo verbal na marcação de topo; as funções dentro do grupo nominal (complemento do nome, modificador do nome) marcam-se num segundo nível, ao tocar «abrir» num grupo nominal. **[decisão minha]**

## 6. Corpora (fonte de verdade)

Em `esquemas/port/calculo-portugues.js` (dados puros, testados, partilhados por esquema e geradores), num objeto global `Manual.portugues`. O nome `calculo-*.js` é obrigatório: o validador e a verificação de 2000 sementes só carregam esses ficheiros. Se passar das 600 linhas, divide-se em vários `calculo-*.js` com o mesmo objeto global. Precisa da etiqueta em `index.html` e de entrada em `lista-cache.js`.
- **Frases** (≥ 60 para funções, ≥ 50 frases complexas para orações): cada frase com os constituintes, a função de cada um, as funções internas dos grupos nominais, e o teste que a justifica; nas complexas, a divisão em orações, a classificação de cada uma e o conector.
- **Evolução fonológica** (≥ 40 pares étimo → palavra): o étimo latino, a palavra, a cadeia completa de processos por ordem (com as formas intermédias, por exemplo luna- > lũa > lua), com fonte. Cada item pergunta por um só processo alvo; os outros processos da cadeia nunca são distratores. Só exemplos clássicos dos manuais e gramáticas (por exemplo lupu- > lobo, luna- > lua, stare > estar, mare- > mar, plenu- > cheio). Os processos no uso têm ≥ 10 exemplos da fala.
- **Pares divergentes e convergentes** (≥ 15) e evolução de significado (≥ 10), com étimo e fonte.
- **Origem e distribuição** (≥ 20 situações): factos com data e fonte (palavras de origem árabe e germânica, períodos, países).
- **Anáfora** (≥ 25 pequenos textos de 2–3 frases escritos para o manual): a expressão anafórica, o antecedente e o tipo.
- **Fontes:** cada entrada diz «Modelo baseado em …» (gramática ou dicionário etimológico de referência) ou «a confirmar com o manual»; nunca «consultado em» sem consulta feita.
- **Testes de coerência dos corpora** (sem rede): cada frase tem predicado; o sujeito nulo está marcado como tal; um complemento direto tem o teste «o/a/os/as» e um indireto o teste «lhe/lhes»; cada oração tem um verbo principal; as relativas adjetivas têm antecedente e as substantivas relativas não; nenhum id repetido; os processos usam só nomes da lista do subtema.

## 7. Geradores (≥ 3 por subtema)

Todos de corpus: o item sorteia uma entrada e um alvo dentro dela, e as opções são sorteadas. A verificação compara com a anotação do corpus.

| Subtema | Tipos de gerador |
|---|---|
| origem-portugues | período ou marco de uma mudança; origem de uma palavra (latim, árabe, germânico…); país ou região de língua oficial portuguesa (V/F) |
| processos-fonologicos | processo que ocorre na passagem do étimo à palavra (um alvo marcado); ordem ou conjunto de processos; processo no uso da fala |
| etimo-semantica | divergentes ou convergentes; via popular ou erudita de um par; valor semântico pelo étimo |
| funcoes-sintaticas | função do constituinte destacado; constituinte que desempenha a função X; distinguir pares difíceis (CD/CI, complemento oblíquo/modificador, predicativo do sujeito/CD, modificador restritivo/apositivo, complemento do nome/modificador do nome) |
| oracoes | número de orações de uma frase (numérico); classificação da oração destacada; conector e valor (V/F) |
| coesao-anafora | antecedente de uma expressão anafórica; tipo de anáfora; anáfora ou catáfora |

**O constituinte destacado** aparece no enunciado a negrito e entre aspas («**a carta**»). O motor de texto (`js/texto.js`) só conhece `$…$` e `**…**`, e não se mexe nele nesta fase. As frases do corpus nunca têm `$`. **[decisão minha]**

**Cada item responde-se pelo texto visível:** nenhum item depende do quadro. Um sujeito nulo é uma resposta possível («sujeito nulo subentendido»), não um constituinte a destacar.

**Número de orações** é um item de escolha (2, 3, 4, 5…), não um campo numérico, para não mostrar a ajuda de notação científica do campo de números. **[decisão minha]**

**Teste do texto visível** (como na 4C): os étimos latinos e os excertos medievais ficam em campos marcados (`etimo`, `medieval`) que o teste de acentos ignora; o resto do texto passa pelo teste.

**Erros típicos a usar** (só quando os dados os produzem):
- complemento direto confundido com indireto (e o contrário);
- complemento oblíquo tomado por modificador do grupo verbal (e o contrário);
- predicativo do sujeito tomado por complemento direto;
- sujeito nulo não reconhecido (ou o sujeito posposto não reconhecido);
- complemento agente da passiva tomado por complemento oblíquo;
- complemento do nome tomado por modificador do nome restritivo;
- modificador apositivo tomado por restritivo (vírgulas);
- relativa substantiva tomada por adjetiva (sem antecedente) e o contrário;
- adjetiva restritiva tomada por explicativa (vírgulas);
- coordenada explicativa tomada por subordinada causal;
- completiva tomada por relativa (o «que» conjunção vs pronome);
- contar orações pelos verbos auxiliares;
- síncope confundida com apócope ou aférese (posição na palavra);
- sonorização confundida com palatalização;
- divergentes confundidas com convergentes.

**Teste obrigatório (regra 18):** escolha ≤ 0,35 e V/F ≤ 0,6 com os adivinhos da 4A–4C (estrutura, comprimento, eco, medoide, por atributo, conjuntos de opções treinados em ≥ 30 000 sementes). Distratores são sempre funções ou classificações reais, sorteadas de forma que o conjunto não denuncie a resposta.

## 8. Qualidade

- **Revisão linguística de cada tarefa (Opus)**, com foco na correção de cada análise do corpus segundo o DT. Uma análise duvidosa sai do corpus em vez de ficar.
- Testes de coerência dos corpora (secção 6), dos geradores (2000 sementes) e do esquema com o DOM falso (frase dentro do quadro, sem sobreposição, teclado).
- Teste do texto visível: nenhum identificador interno, nenhuma palavra sem acento (como na 4C).
- Browser real a 375 px, em claro e escuro: página, quadro (marcar, verificar, outra frase, teclado), mini-quiz, Treino e Teste com Português.
- `npm test` completo depois de `npm run cache` antes de fechar cada tarefa.

**Modelos:** implementadores em Sonnet; revisões de tarefa, revisão final e correções difíceis em Opus.

## 9. Decisões de construção

**Termos «a confirmar com o manual»** (registar na memória no fim):
- «complemento oblíquo» e «modificador do grupo verbal» (nomes do DT; alguns manuais dizem «modificador» só);
- «oração subordinada substantiva relativa» (o manual usa este nome na ficha 5);
- os nomes e a lista de processos fonológicos da ficha 4;
- as datas dos períodos do português;
- o árabe como superstrato ou adstrato (os manuais divergem);
- «coordenada» como etiqueta da primeira oração de uma coordenação (as seguintes levam «copulativa», «adversativa», etc.);
- a contagem de orações não finitas. **[decisão minha]** Os itens de contagem e de divisão usam só frases com verbos finitos (e locuções verbais com auxiliar contadas como um verbo). As orações não finitas aparecem na página, mas nenhum item depende de as contar, porque os manuais e os professores divergem («Ele quer sair»).

**Ficam com o construtor:**
- as frases e os exemplos concretos de cada corpus, desde que a análise seja segura e a fonte verdadeira;
- o desenho visual do quadro, dentro da secção 5;
- o texto do cabeçalho de `conteudos/port/ae.js`.
