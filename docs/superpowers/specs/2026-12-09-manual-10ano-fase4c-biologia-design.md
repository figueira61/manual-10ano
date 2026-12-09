# Manual Interativo do 10.º Ano — Fase 4C: Biologia e Geologia, Biologia (Domínios 5–6)

- **Data:** 2026-12-09
- **Estado:**
  - O utilizador aprovou o desenho: 2 temas, 6 subtemas, as figuras explodidas, 4 esquemas para mexer e cerca de 24 geradores. Pediu para seguir sem mais conversa.
  - Mantém-se: sub-agentes em Sonnet, com o Opus a verificar e a corrigir. Tudo em PT-PT.
  - Tudo o resto são **[decisões minhas]**, no seguimento das Fases 4A e 4B.
- **Depende de:** Fases 3A–4B. Mantêm-se todas as suas regras:
  - formatos de pergunta e figura no enunciado (`modo: 'so-ver'`);
  - figuras explodidas (`Manual.figura.criarEsquema`);
  - dados com fonte verdadeira;
  - regras de autoria dos geradores 1–19;
  - ajuda de formato nas respostas numéricas;
  - browser a 375 px, em claro e escuro.

## 1. Intenção

A Geologia e a primeira metade da Biologia (Domínios 3–4) já estão publicadas. A Fase 4C completa a Biologia do 10.º ano, pela ordem do manual da aluna:
- páginas curtas com o essencial;
- esquemas que se mexem;
- figuras densas que se separam em peças quando se toca (pedido do encarregado de educação: vale para todas as disciplinas);
- exercícios sempre diferentes, verificados por código;
- Treino, Teste e progresso.

No fim, a disciplina BG fica completa e a página deixa de mostrar notas «— em breve».

## 2. Referencial curricular

- **AE de Biologia e Geologia, 10.º ano, março de 2026 (DGE).** O texto está em `docs/referencias/ae-bg-10-2026.txt` (linhas 493–572).
  - «Distribuição de matéria»: 7 frases.
  - «Transformação e utilização de energia pelos seres vivos»: 8 frases.
- **Ordem e divisão do manual da aluna** (fotos do índice, Domínios 5–6, pp. 146–248). Os pontos de cada subtema estão na secção 9.
- **Cobertura literal das frases.**
  - As 15 frases entram em `conteudos/bg/ae.js`, no fim de `Manual.ae.bg`, pela ordem do texto oficial.
  - O validador exige que cada uma esteja num subtema. A tabela da secção 4 diz em qual.
  - A extração do PDF parte as frases e mistura-as com a coluna «ações estratégicas». Juntam-se as linhas, como na 4A e na 4B.
  - Durante a construção as 15 frases ficam num array à parte (`Manual.aeBgBiologia2`), e só se juntam a `Manual.ae.bg` na ativação, como na 4B.

## 3. Âmbito

### Incluído

- **Disciplina:** os 2 temas novos aparecem depois dos da 4B. `porFazer` passa a `[]`, por isso a página deixa de ter notas «— em breve».
- **Conteúdo:** 2 temas com 6 subtemas (secção 4), no modelo de página habitual: o essencial, um resumo e um mini-quiz de 4–6 perguntas com erros típicos.
- **Esquemas e figuras:** os da secção 5, com pelo menos 8 figuras explodidas e 4 esquemas.
- **Exercícios:** pelo menos 3 geradores por subtema (≥ 18; objetivo cerca de 24), cada um com ≥ 2 formatos ou contextos. A verificação de 2000 sementes não pode dar erros.
- **Dados com fonte:** acrescentam-se a `esquemas/bg/calculo-dados-biologia.js`, com os cálculos em `esquemas/bg/calculo-biologia.js` (secção 6). **[decisão minha]** Mantém-se um só ficheiro de dados e um só de cálculos para toda a Biologia. Se algum passar das 600 linhas, os dados dos Domínios 5–6 vão para `calculo-dados-biologia2.js` e `calculo-biologia2.js`, com os mesmos objetos globais.
- **Atividades práticas pedidas nas AE e no índice:**
  - subida da seiva bruta (corante no caule de aipo ou de cravo) e modelo de fluxo de massa de Münch: texto com o procedimento e um gerador de variáveis e de resultados;
  - fermentação com *Saccharomyces cerevisiae* (CO₂ libertado com e sem glicose, a temperaturas diferentes): texto com o procedimento e um gerador de variáveis e de interpretação de resultados;
  - observação de estomas (epiderme de folha, ao MOC): texto com o procedimento, ligado à figura do estoma;
  - iogurte e pão: só texto curto, como exemplos de biotecnologia.

### Fora do âmbito

- Os separadores «Explorar+» e as caixas de curiosidades do manual: árvores recordistas, pescoço da girafa, eritrócitos diferentes, salamandra sem pulmões. Cada uma pode ter no máximo uma frase na página, como exemplo.
- A química dos passos da respiração para lá das AE: os nomes dos intermediários do ciclo de Krebs, os complexos da cadeia transportadora e o pormenor da ATP sintase. Ficam as etapas, onde ocorrem, o que entra e o que sai, a oxidação, a redução, a fosforilação e o balanço.
- O controlo nervoso e hormonal da circulação e da respiração, que não está nas AE do 10.º ano.
- Os acertos pendentes da 4A e da 4B (lista na memória do projeto). O utilizador não os pediu.
- A calculadora, que tem fase própria.

## 4. Conteúdos

**Tema «Distribuição de matéria» (`distribuicao-materia`)**, Domínio 5 do manual.

| Subtema (id) | Conteúdo | Frases das AE |
|---|---|---|
| Plantas e tecidos condutores (`tecidos-condutores`) | Plantas avasculares (musgos: difusão e osmose de célula a célula) e vasculares. Xilema: elementos de vaso, traqueídos (células mortas, parede lenhificada), fibras, parênquima. Floema: tubos crivosos (placas crivosas, células vivas sem núcleo), células de companhia, fibras, parênquima. Localização na raiz (xilema e floema alternados no cilindro central), no caule (feixes em anel nas dicotiledóneas, dispersos nas monocotiledóneas) e na folha (nervuras, xilema voltado para a página superior). | localizar os tecidos condutores…; caracterizar as diferentes células… |
| Transporte nas plantas (`transporte-plantas`) | Absorção de água e sais minerais pela raiz (pelos radiculares; água por osmose; iões por transporte ativo, que cria a diferença de concentração). Seiva xilémica (bruta) e floémica (elaborada). Pressão radicular (exsudação, gutação) e os seus limites. Tensão-coesão-adesão: a transpiração cria tensão, a coesão mantém a coluna de água, a adesão às paredes dos vasos. Seiva floémica pela hipótese do fluxo de massa (Münch): carregamento ativo de sacarose na fonte, entrada de água por osmose, pressão, descarga no local de consumo ou de reserva. Experiências: anel de Malpighi, afídios, corante no xilema, modelo de Münch. | interpretar dados experimentais… transporte em xilema e floema; explicar movimentos de fluidos…; planificar e executar atividades… transporte nas plantas |
| Transporte nos animais (`transporte-animais`) | Estrutura básica: fluido, órgão propulsor, vasos. Sistema aberto (inseto: hemolinfa, coração dorsal tubular, lacunas) e fechado (minhoca: vaso dorsal e ventral, «corações» laterais). Vertebrados: circulação simples (peixe: coração com uma aurícula e um ventrículo, sangue venoso no coração), dupla incompleta (anfíbio: duas aurículas e um ventrículo, mistura de sangue) e dupla completa (ave e mamífero: quatro cavidades, sem mistura). Circulação pulmonar e sistémica. Vasos: artérias, veias (válvulas), capilares (trocas). Sangue (plasma, eritrócitos, leucócitos, plaquetas) e linfa (vasos linfáticos, gânglios). Relação com a atividade e o meio. | relacionar características estruturais e funcionais de diferentes sistemas de transporte…; interpretar dados sobre composição de fluidos circulantes… |

**Tema «Transformação e utilização de energia pelos seres vivos» (`energia`)**, Domínio 6 do manual.

| Subtema (id) | Conteúdo | Frases das AE |
|---|---|---|
| Respiração aeróbia e fermentação (`respiracao-fermentacao`) | Metabolismo: anabolismo e catabolismo; reações exoenergéticas e endoenergéticas (ligação à Química); ATP como intermediário. Glicólise no hialoplasma (glicose → 2 piruvato, saldo de 2 ATP e 2 NADH), comum à fermentação e à respiração. Fermentação alcoólica (etanol + CO₂; leveduras, pão, vinho) e lática (ácido lático; bactérias láticas, iogurte, músculo com pouco O₂), sem O₂, regenerando o NAD⁺. Respiração aeróbia na mitocôndria: formação de acetil-CoA e ciclo de Krebs na matriz (CO₂, NADH, FADH₂ e 2 ATP por glicose), cadeia transportadora e fosforilação oxidativa nas cristas, O₂ como aceitador final (forma-se água). O O₂ não entra no ciclo de Krebs, mas sem O₂ a cadeia para, o NAD⁺ e o FAD não se regeneram e o ciclo de Krebs também para. Equação global. Balanço energético: 2 ATP na fermentação contra cerca de 36 na respiração aeróbia (secção 9). Procariontes: as etapas da respiração ocorrem no citoplasma e na membrana. Experiências clássicas (Pasteur) e atividade com leveduras. Oxidação e redução, fosforilação e desfosforilação em cada etapa. | as 5 primeiras frases do tema (comparar processos…; comparar… balanço energético; interpretar dados experimentais…; relacionar a ultraestrutura…; planificar e realizar… metabolismo) |
| Trocas gasosas nas plantas (`trocas-plantas`) | Trocas gasosas em meio aquático e aéreo (o O₂ difunde-se muito pior na água). Nas plantas: estomas (células-guarda, ostíolo, células anexas), lentículas. Abertura e fecho: entrada de K⁺ nas células-guarda, entrada de água por osmose, turgescência e abertura; saída de K⁺ e de água, perda de turgescência e fecho. Fatores: a luz abre; a falta de água fecha (hormona ácido abscísico); muito CO₂ fecha; a temperatura alta fecha. Equilíbrio entre entrada de CO₂ e perda de água. Observação de estomas. | interpretar dados experimentais sobre mecanismos de abertura e fecho de estomas…; observar estomas… |
| Trocas gasosas nos animais (`trocas-animais`) | Superfícies respiratórias: finas, húmidas, grandes e vascularizadas. Difusão direta (seres simples). Tegumento (minhoca, anfíbio: respiração cutânea). Traqueias (inseto: espiráculos, o ar chega às células sem passar pelo sangue). Brânquias (peixe: lamelas, contracorrente, ventilação unidirecional). Pulmões: anfíbio (simples, com ajuda da pele), ave (sacos aéreos, fluxo unidirecional nos parabrônquios), mamífero (alvéolos, ventilação em dois sentidos). Hematose. Relação com a atividade e o meio. | relacionar a diversidade de estruturas respiratórias… |

## 5. Esquemas e figuras

| Esquema (id) | Subtema | O que a aluna faz |
|---|---|---|
| `bg-seiva` | transporte-plantas | Dois separadores. **Xilema:** muda a transpiração (luz, vento, humidade do ar) e a água no solo; vê a tensão na coluna de água e a velocidade de subida, com a pressão radicular à parte (noite, solo húmido). **Floema (Münch):** escolhe a fonte (folha ao sol) e o local de consumo ou de reserva (raiz, fruto); vê a sacarose a entrar, a água a entrar por osmose, a pressão e o sentido do fluxo. Modelos qualitativos declarados. |
| `bg-circulacao` | transporte-animais | Escolhe o animal (peixe, anfíbio, ave ou mamífero). Vê o coração (cavidades), o circuito ou os circuitos, a cor do sangue (arterial e venoso) e onde se mistura. Diz «simples», «dupla incompleta» ou «dupla completa». |
| `bg-respiracao` | respiracao-fermentacao | Escolhe com ou sem O₂, e levedura ou célula muscular. Vê as etapas e onde ocorrem (hialoplasma, matriz, cristas), o que entra e o que sai, e uma barra com o ATP produzido por glicose. Retirar o O₂ para a cadeia transportadora e o ciclo de Krebs; fica só a glicólise e a fermentação. |
| `bg-estoma` | trocas-plantas | Muda a luz, a água no solo e o CO₂. Vê o K⁺ e a água a entrar ou sair das células-guarda, a turgescência e o ostíolo a abrir ou fechar, com a regra escrita. |

**Figuras explodidas (mínimo 8; peças com legenda e texto):**
- `fig-raiz`: corte transversal de raiz de dicotiledónea: epiderme com pelos radiculares, córtex, endoderme, periciclo, xilema e floema alternados.
- `fig-caule`: cortes de caule de dicotiledónea (feixes em anel) e de monocotiledónea (feixes dispersos); cada feixe com xilema e floema. **[decisão minha]** Duas figuras se ficar denso a 375 px.
- `fig-folha`: corte transversal: cutícula, epiderme superior, parênquima em paliçada, parênquima lacunoso, nervura (xilema em cima, floema em baixo), epiderme inferior com estomas.
- `fig-xilema-floema`: elemento de vaso, traqueído, tubo crivoso com placa crivosa, célula de companhia, fibra, parênquima.
- `fig-coracoes`: corações de peixe, anfíbio e mamífero lado a lado, com as cavidades e o sentido do sangue. **[decisão minha]** Três figuras se ficar denso.
- `fig-mitocondria`: membrana externa, membrana interna, cristas, espaço intermembranar, matriz, DNA e ribossomas, com a indicação de onde ocorre cada etapa.
- `fig-estoma`: células-guarda, ostíolo, células anexas, cloroplastos, parede mais espessa do lado do ostíolo.
- `fig-respiratorias`: brânquia (arco, filamentos, lamelas), traqueias (espiráculo, traqueíolas), pulmão de mamífero (brônquio, bronquíolo, alvéolo com capilares). **[decisão minha]** Três figuras se ficar denso.

## 6. Dados de Biologia **[decisões minhas]**

Regra da 4B: os modelos dizem «Modelo baseado em …». Nunca se escreve «consultado em» sem consulta real. Dados de conhecimento geral ficam «a confirmar» na fonte.
- **Balanço energético por glicose:**
  - glicólise: saldo de 2 ATP e 2 NADH;
  - fermentação: 2 ATP no total;
  - respiração aeróbia: 36 ATP no total (secção 9), repartidos em glicólise 2 + ciclo de Krebs 2 + cadeia transportadora e fosforilação oxidativa 32; a barra de `bg-respiracao` mostra esta repartição;
  - respiração aeróbia: C₆H₁₂O₆ + 6 O₂ → 6 CO₂ + 6 H₂O;
  - fermentação alcoólica: C₆H₁₂O₆ → 2 C₂H₅OH + 2 CO₂;
  - fermentação lática: C₆H₁₂O₆ → 2 C₃H₆O₃.
- **Localização das etapas:** glicólise no hialoplasma; acetil-CoA e ciclo de Krebs na matriz; cadeia transportadora e fosforilação oxidativa nas cristas (membrana interna); nos procariontes, no citoplasma e na membrana.
- **Corações e circulação:** peixe 1 aurícula + 1 ventrículo, simples; anfíbio 2 aurículas + 1 ventrículo, dupla incompleta; réptil não crocodiliano fora do âmbito; ave e mamífero 2 + 2, dupla completa.
- **Composição do sangue** (para leitura de tabelas): plasma cerca de 55 % do volume (cerca de 90 % de água); eritrócitos cerca de 4,0–5,0 milhões por mm³ nas mulheres e 4,5–5,5 nos homens (cada item diz o sexo; nunca se mistura); leucócitos cerca de 4000–11 000 por mm³; plaquetas cerca de 150 000–400 000 por mm³. Valores de referência típicos de adultos, declarados como aproximados.
- **Fermentação com leveduras (modelo):** volume de CO₂ ao longo do tempo, crescente com a glicose disponível e com a temperatura até um ótimo (cerca de 30–35 °C), nulo sem açúcar e a temperaturas que desnaturam as enzimas. Modelo declarado, dados gerados com pequeno ruído arredondado.
- **Estomas (modelo qualitativo):** abertura como função da luz, da água no solo e do CO₂, com regra fixa e escrita: abre com luz se houver água e o CO₂ não for alto; fecha sem água (sobrepõe-se à luz).
- **Seiva (modelo qualitativo):** velocidade de subida do xilema cresce com a transpiração; pressão radicular só relevante com transpiração baixa e solo húmido.

## 7. Geradores (≥ 3 por subtema)

Há dois tipos de gerador, como na 4A e na 4B:
- **numéricos**, com dados sorteados e verificados por código;
- **de corpus**, com ≥ 10 situações escritas à mão. Cada situação tem a sua fonte de verdade, sem repetições, e as opções são sorteadas.

| Subtema | Tipos de gerador |
|---|---|
| tecidos-condutores | tecido e célula pela descrição (corpus: viva ou morta, parede, função); localização dos tecidos na raiz, no caule ou na folha (mono ou dicotiledónea, com figura em `so-ver`); planta avascular ou vascular e consequências (altura, meio) |
| transporte-plantas | mecanismo que explica uma observação (corpus: gutação, exsudação, subida em dia de vento, afídios, anel de Malpighi); efeito de uma condição na transpiração e na subida da seiva; sentido do fluxo no floema entre fonte e local de consumo; variáveis e resultados da atividade do corante ou do modelo de Münch |
| transporte-animais | tipo de sistema e de circulação de um animal; percurso do sangue (ordem dos passos, numérico na contagem de passagens pelo coração); leitura de uma tabela de composição do sangue (valor fora do normal e consequência); vaso pela descrição |
| respiracao-fermentacao | etapa, local, entradas e saídas de um passo; balanço de ATP para n glicoses em respiração ou fermentação (numérico); fermentação ou respiração (seres e condições); interpretação de dados da atividade com leveduras (variáveis, gráfico de CO₂) |
| trocas-plantas | efeito de uma condição no estoma (luz, água, CO₂); sequência da abertura (K⁺ → água → turgescência → ostíolo abre); leitura de dados de abertura de estomas ao longo do dia |
| trocas-animais | estrutura respiratória de um animal e porquê (corpus: atividade, meio); característica de uma superfície respiratória e vantagem (contracorrente, sacos aéreos, alvéolos); vantagem da circulação dupla completa e da contracorrente (V/F) |

**Erros típicos a usar** (só quando os dados os produzem):
- o xilema transporta seiva elaborada (ou o floema seiva bruta);
- os elementos de vaso são células vivas;
- a pressão radicular explica a subida da água nas árvores altas;
- a seiva floémica só desce;
- os iões entram na raiz por osmose;
- o anfíbio tem circulação dupla completa (ou o peixe dupla);
- as artérias transportam sempre sangue arterial (a artéria pulmonar leva sangue venoso);
- o coração do peixe recebe sangue arterial;
- a fermentação usa O₂, ou ocorre na mitocôndria;
- a glicólise só existe na respiração;
- a fermentação produz tanto ATP como a respiração;
- o ciclo de Krebs ocorre nas cristas;
- o O₂ é usado no ciclo de Krebs (é o aceitador final da cadeia; mas nenhum item diz que o ciclo de Krebs «ocorre sem O₂», porque depende dele indiretamente);
- as plantas só fazem fotossíntese e não respiram;
- o estoma abre por perda de água nas células-guarda;
- a luz fecha os estomas;
- os insetos levam o O₂ pelo sangue;
- a ventilação nos pulmões das aves é igual à dos mamíferos.

**Teste obrigatório (regra 18, com as lições da 4A e da 4B):**
- **Escolha (≤ 0,35):**
  - adivinhos de estrutura: banda de comprimento 0,8–1,25; medoide de Jaccard; eco do enunciado (também por item); opção que contém outra; qualificadores de um lado;
  - adivinhos aprendidos por tipo, por nome de ser e **por cada atributo da situação** (treino num lote de sementes, teste noutro), com a tabela DEFATR de atributos que são o próprio conhecimento, cada um com razão escrita;
  - teste genérico «palavra/número/bigrama ⇒ resposta», com a tabela DEFINICAO; só se exclui a palavra que é a própria definição.
- **V/F:** «sempre verdadeiro» e «sempre falso» ≤ 0,6 cada.
- Os testes afirmam os limites reais, nunca um teto acima do valor medido.
- **Uma definição por termo** em páginas, figuras, geradores e EXCECOES; o `criterio` do gerador copia a frase da página palavra por palavra.
- **Um erro de conceção = um código.** Reutilizam-se os códigos existentes (Geologia e 4B) antes de criar outro; `CODIGOS_ESCRITOS` igual aos códigos emitidos.
- Nenhum enunciado dá a resposta (por exemplo, dizer que condição «faz subir»); dá-se dados para comparar.

## 8. Qualidade

Igual à 4B:
- testes dos cálculos e dos dados;
- testes dos esquemas com o DOM falso, com as setas e os textos dentro da viewBox em muitas sementes (não só 1–300);
- harness de 2000 sementes sem erros;
- revisão científica de cada tarefa (Opus);
- browser real a 375 px, em claro e escuro, sem fórmulas com erro e sem deslocamento horizontal, com as figuras dentro da viewBox no estado separado e as legendas legíveis a 480 e 540 px;
- o controlador corre `npm test` completo depois de `npm run cache` antes de dar uma tarefa por fechada.

**Modelos:** os implementadores e os corretores mecânicos correm em Sonnet. As revisões de tarefa, a revisão final e as correções que o Sonnet não consiga fazer correm em Opus.

## 9. Decisões de construção

**Índice do manual** (fotos enviadas pelo utilizador). Cada subtema segue estes pontos, por esta ordem:
- **5.1 → `tecidos-condutores`, `transporte-plantas`:**
  - `tecidos-condutores`: distribuição de matéria nas plantas avasculares e vasculares; tecidos vasculares;
  - `transporte-plantas`: absorção de água e sais minerais pela raiz; transporte da seiva xilémica; transporte da seiva floémica; atividades (subida da seiva bruta; modelo de Münch).
- **5.2 → `transporte-animais`:** sistemas de transporte nos animais (estrutura básica e funções); sistema aberto e fechado; sistemas nos vertebrados; vasos sanguíneos; fluidos circulantes (sangue e linfa).
- **6.1 → `respiracao-fermentacao`:** anabolismo e catabolismo; respiração aeróbia; fermentação; atividade com *Saccharomyces cerevisiae*; experiências clássicas; biotecnologia alimentar (iogurte, pão).
- **6.2 → `trocas-plantas`, `trocas-animais`:**
  - `trocas-plantas`: trocas gasosas em diferentes meios; trocas gasosas nas plantas; atividade de abertura e fecho dos estomas;
  - `trocas-animais`: trocas gasosas nos animais.

**Texto da 4B que muda [decisão minha]:** a 4B diz que a mitocôndria é «onde ocorre a respiração aeróbia» (`conteudos/bg/biodiversidade.js`, tabela de organelos e mini-quiz; `js/geradores/bg/biodiversidade.js`, frase da mitocôndria e `criterio`). Com a glicólise no hialoplasma, isto contradiz a regra «uma definição por termo». Muda-se, nos dois ficheiros e nos testes, para «onde ocorre a maior parte da respiração aeróbia (as etapas depois da glicólise)». É uma correção científica obrigada pela 4C, não um dos acertos pendentes da 4B. A palavra «mitocôndria» continua a ser a resposta certa nesses itens.

**Ligações a outras disciplinas e fases:**
- reações exo e endoenergéticas, oxidação e redução seguem os nomes da Química de FQ-A;
- a mitocôndria e o sistema endomembranar reutilizam o texto de `celulas` e de `membrana-transportes` (4B); a osmose da raiz e das células-guarda remete para `membrana-transportes`;
- os seres (minhoca, inseto, peixe) usam os mesmos nomes da 4B.

**Sem páginas do manual** (o utilizador não as tem para esta parte): constrói-se sem elas, como na 4A e na 4B. Ficam «a confirmar com o manual» e registados na memória do projeto:
- o total de ATP da respiração aeróbia por glicose (usa-se 36; há manuais com 38 e textos recentes com cerca de 30–32);
- os nomes «seiva xilémica/bruta» e «seiva floémica/elaborada» (usam-se os dois, com o do índice primeiro);
- «células de companhia» do floema e «células anexas» do estoma (nomes podem variar);
- se o manual chama «coração» aos vasos contráteis da minhoca.

**Ficam com o construtor:**
- os seres e casos concretos de cada corpus, desde que a fonte seja verdadeira;
- a forma exata de cada esquema, dentro do que a secção 5 diz;
- o texto do comentário de cabeçalho de `conteudos/bg/ae.js`.
