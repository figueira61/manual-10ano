# Manual Interativo do 10.º Ano — Fase 4A: Biologia e Geologia, componente de Geologia

- **Data:** 2026-11-25
- **Estado:**
  - O utilizador enviou os índices do manual da educanda e pediu que se seguisse a ordem do manual: primeiro a Geologia, depois a Biologia.
  - Escolheu duas fases, como em FQ-A: 4A Geologia e 4B Biologia.
  - Tudo o resto são **[decisões minhas]**, no seguimento das Fases 3A–3C.
- **Depende de:** Fases 3A–3C. Mantêm-se todas as suas regras:
  - formatos de pergunta e figura no enunciado;
  - figuras explodidas (`Manual.figura.criarEsquema`);
  - dados com fonte;
  - regras de autoria dos geradores 1–17;
  - ajuda de formato nas respostas numéricas;
  - browser a 375 px em claro e escuro.

## 1. Intenção

A aluna tem Biologia e Geologia no 10.º ano e começa pela Geologia. Passa a ter, para a Geologia, o mesmo que já tem em Matemática A e FQ-A:
- páginas curtas com o essencial;
- esquemas que se mexem;
- figuras densas que se separam em peças quando se toca (pedido do encarregado de educação, que vale para todas as disciplinas e sobretudo para esta);
- exercícios sempre diferentes, verificados por código;
- Treino, Teste e progresso.

A disciplina «Biologia e Geologia» passa a disponível, com a nota «Biologia — em breve», como foi feito com a Física em FQ-A.

## 2. Referencial curricular

- **AE de Biologia e Geologia, 10.º ano, março de 2026 (DGE).** O texto está em `docs/referencias/ae-bg-10-2026.txt`. Os temas de Geologia são «Geologia e métodos» e «Estrutura e dinâmica da geosfera».
- **Ordem e divisão do manual da aluna** (Domínios 1 e 2). As frases das AE são cobertas literalmente: o validador exige que cada frase de Geologia esteja num subtema.
- As AE põem a datação e a Tectónica de Placas em «Estrutura e dinâmica da geosfera», mas o manual põe-nas no Domínio 1. **Segue-se o manual** (pedido do utilizador). As frases das AE ficam nos subtemas onde o manual as trata.

## 3. Âmbito

### Incluído

- **Disciplina:** `bg` passa a `disponivel: true`, com `porFazer: ['Biologia']`.
- **Conteúdo:** 2 temas com 7 subtemas (secção 4), no modelo de página habitual: o essencial, um resumo e um mini-quiz de 4–6 perguntas com erros típicos.
- **Esquemas e figuras:** os da secção 5, com pelo menos 4 figuras explodidas.
- **Exercícios:** pelo menos 3 geradores por subtema (≥ 21), cada um com ≥ 2 formatos ou contextos. A verificação de 2000 sementes não pode dar erros.
- **Dados de Geologia com fonte:** em `esquemas/bg/calculo-dados-geologia.js`, com os cálculos em `calculo-geologia.js`.
- **Atividades práticas pedidas nas AE:**
  - simulação de uma erupção vulcânica (texto com procedimento, analogias e diferenças de escala);
  - determinação gráfica do epicentro (esquema e gerador);
  - observação e identificação de rochas em amostras de mão (texto e gerador de identificação).

### Fora do âmbito

- Os separadores «Explorar+» do manual (estudos de caso extra, curiosidades, Google Earth).
- A Biologia (Domínios 3–6), que fica para a Fase 4B.
- Os minerais em detalhe (propriedades, sistemas cristalinos), que são do 11.º ano. Aqui só se distingue rocha de mineral.
- A calculadora (pendente, fase própria).

## 4. Conteúdos

**Tema «Geologia e métodos» (`geologia-metodos`)**, Domínio 1 do manual.

| Subtema (id) | Conteúdo |
|---|---|
| Subsistemas terrestres (`subsistemas`) | Sistema Terra: sistema fechado ou aberto, conforme as trocas de matéria e de energia. Os quatro subsistemas: geosfera, atmosfera, hidrosfera e biosfera. Interações entre eles, com exemplos (erupção, erosão, fotossíntese, ciclo da água). |
| Ciclo das rochas (`ciclo-rochas`) | Rocha e mineral. Rochas sedimentares (meteorização, erosão, transporte, sedimentação, diagénese; detríticas, quimiogénicas e biogénicas). Rochas magmáticas (intrusivas e extrusivas; textura e arrefecimento). Rochas metamórficas (pressão e temperatura; foliação). O ciclo litológico. Atividade prática de identificação de rochas em amostras de mão (granito, basalto, calcário, arenito, argilito, xisto, mármore, gnaisse, conglomerado, quartzito). |
| Princípios do raciocínio geológico e idade da Terra (`raciocinio-tempo`) | Atualismo. Princípios da horizontalidade, sobreposição, continuidade lateral, sucessão e identidade paleontológica, interseção e inclusão. Fósseis de idade e de fácies. Datação relativa e datação numérica (radiométrica): meia-vida, isótopo-pai e isótopo-filho, potencialidades, limitações e complementaridade. Escala do tempo geológico (éons e eras, com os períodos principais) relacionada com eventos biológicos e geológicos. |
| Mobilismo e Tectónica de Placas (`tectonica`) | Deriva Continental (argumentos de Wegener). Expansão dos fundos oceânicos (dorsais, idade e simetria do fundo, paleomagnetismo). Tectónica de Placas: placas litosféricas; limites divergentes, convergentes e transformantes; riftes e dorsais; subducção e fossas; cadeias de montanhas. Motores: puxão de placa, empurrão de placa, convecção mantélica, plumas, isostasia. |

**Tema «Estrutura e dinâmica da geosfera» (`geosfera`)**, Domínio 2 do manual.

| Subtema (id) | Conteúdo |
|---|---|
| Vulcanismo (`vulcanismo`) | Vulcanismo primário: edifício vulcânico, câmara magmática, chaminé e cratera. Composição das lavas (ácidas, intermédias, básicas) e viscosidade, gases, tipo de atividade (explosiva, mista, efusiva), materiais expelidos (piroclastos, lavas, gases) e forma do edifício. Caldeiras. Vulcanismo secundário (fumarolas, géiseres, nascentes termais). Vulcanismo ativo, adormecido e extinto. Vulcões e Tectónica de Placas (dorsais, subducção, pontos quentes). Vulcanismo em Portugal (Açores) e os seus benefícios (geotermia, turismo, construção). Atividade prática de simulação de uma erupção. |
| Sismologia (`sismologia`) | Sismo, foco (hipocentro) e epicentro. Teoria do ressalto elástico. Ondas P e S (de volume) e L e R (de superfície): origem, propagação e registo. Sismógrafo e sismograma. Determinação gráfica do epicentro pelo intervalo S–P e por três estações. Magnitude (Richter) e intensidade (Mercalli modificada; isossistas). Sismicidade e Tectónica de Placas. Risco sísmico e prevenção (Portugal). |
| Estrutura interna da Terra (`estrutura-interna`) | Métodos diretos e indiretos (geomagnetismo, geotermia, gravimetria, sismologia). Velocidade das ondas e descontinuidades de Mohorovičić, Gutenberg e Lehmann. Zonas de sombra. Modelo composicional (crosta continental e oceânica, manto, núcleo) e modelo físico (litosfera, astenosfera, mesosfera, núcleo externo líquido e núcleo interno sólido). Astenosfera e dinâmica da litosfera (isostasia). |

## 5. Esquemas e figuras

| Esquema (id) | Subtema | O que a aluna faz |
|---|---|---|
| `bg-ciclo-rochas` | ciclo-rochas | Toca num tipo de rocha ou num processo do ciclo e vê os caminhos possíveis (por exemplo, magmática → meteorização → sedimentar), com o nome de cada processo. |
| `bg-estratos` | raciocinio-tempo | Vê um corte geológico gerado: camadas, uma falha e uma intrusão. Arrasta os elementos pela ordem do mais antigo para o mais recente e, ao verificar, vê o princípio aplicado em cada passo. |
| `bg-decaimento` | raciocinio-tempo | Escolhe um par isótopo-pai/isótopo-filho (de uma tabela com fonte) e o número de meias-vidas. Vê a curva da fração de pai e de filho e a idade correspondente. |
| `bg-limites` | tectonica | Escolhe o tipo de limite (divergente, convergente oceânica–continental, oceânica–oceânica, continental–continental, transformante). Vê o corte com o movimento das placas e as estruturas que se formam. |
| `bg-vulcao-lava` | vulcanismo | Muda o teor de sílica (ou a temperatura) da lava e vê a viscosidade, a retenção de gases, o tipo de atividade, os materiais e a forma do edifício. |
| `bg-epicentro` | sismologia | Lê três sismogramas simplificados (intervalo S–P), obtém as distâncias pela curva tempo–distância e traça três círculos num mapa esquemático. O epicentro fica onde os círculos se cruzam. |
| `bg-ondas` | sismologia, estrutura-interna | Vê a animação das ondas P, S, L e R (movimento das partículas em relação ao sentido de propagação). Respeita `prefers-reduced-motion`, com uma imagem parada e o texto. |
| `bg-sombra` | estrutura-interna | Escolhe o ângulo de partida de um raio sísmico a partir do foco. Vê a trajetória refratada no modelo da Terra e as zonas de sombra das ondas P (cerca de 103°–142°) e das ondas S (para lá de cerca de 103°). |

**Figuras explodidas (mínimo 4; peças com legenda e texto):**
- `fig-subsistemas`: geosfera, hidrosfera, atmosfera e biosfera numa paisagem, com uma seta de interação.
- `fig-vulcao`: câmara magmática, chaminé principal, chaminé secundária, cratera, cone vulcânico, cone adventício, escoada de lava, nuvem de piroclastos e fumarola.
- `fig-interior-terra`: crosta continental, crosta oceânica, manto superior, manto inferior, núcleo externo e núcleo interno, com as três descontinuidades. Leva ainda uma camada «física» que se pode alternar: litosfera, astenosfera e mesosfera.
- `fig-dorsal-subduccao`: dorsal com rifte, crosta oceânica nova, placa em subducção, fossa, arco vulcânico e plano de Benioff.

## 6. Dados de Geologia **[decisões minhas]**

Cada bloco tem fonte e data de consulta.
- **Meias-vidas** (IUPAC/NNDC ou USGS):
  - ¹⁴C → ¹⁴N: 5730 anos;
  - ⁴⁰K → ⁴⁰Ar: 1,25 × 10⁹ anos;
  - ²³⁸U → ²⁰⁶Pb: 4,47 × 10⁹ anos;
  - ⁸⁷Rb → ⁸⁷Sr: 4,9 × 10¹⁰ anos;
  - ²³⁵U → ²⁰⁷Pb: 7,04 × 10⁸ anos.
- **Escala do tempo geológico:** Carta Cronoestratigráfica Internacional, ICS v2023/xx. Inclui as idades dos limites de éons, eras e períodos e os eventos de referência (por exemplo, a extinção do fim do Cretácico, 66 Ma).
- **Velocidades sísmicas típicas** (modelo PREM ou manual de referência): crosta P ≈ 6 km/s e S ≈ 3,5 km/s. Usa-se ainda uma curva tempo–distância modelo para o epicentro, declarada como modelo.
- **Descontinuidades:**
  - Moho a 5–10 km sob os oceanos e 30–70 km sob os continentes;
  - Gutenberg a cerca de 2900 km;
  - Lehmann a cerca de 5150 km;
  - zonas de sombra entre 103° e 142° (ondas P) e para lá de 103° (ondas S).
- **Lavas:** teor de SiO₂ das ácidas (> 63 %), das intermédias (52–63 %) e das básicas (45–52 %), com as temperaturas típicas. Fonte: um manual de petrologia citado.
- **Magnitude:**
  - nomograma de Richter na forma $M_L = \log_{10} A + 3\log_{10}(8\,\Delta t) - 2{,}92$ ($A$ em mm, $\Delta t$ = intervalo S–P em s), declarado como fórmula do nomograma usado nas escolas;
  - cada grau de magnitude corresponde a uma amplitude 10 vezes maior e a cerca de 32 vezes mais energia.
- **Taxas de expansão oceânica:** de cerca de 2 cm/ano a cerca de 15 cm/ano, consoante a dorsal. São gamas plausíveis, citadas.

## 7. Geradores (≥ 3 por subtema)

Há dois tipos de gerador:
- **Numéricos**, com dados sorteados e verificados por código.
- **De corpus**, com situações escritas à mão. Cada situação tem a sua «fonte de verdade» no gerador; há ≥ 10 situações por gerador, sem repetições, e as opções são sorteadas.

| Subtema | Tipos de gerador (exemplos) |
|---|---|
| subsistemas | subsistemas envolvidos numa interação descrita (corpus); sistema aberto ou fechado (matéria e energia); identificar o subsistema de cada elemento |
| ciclo-rochas | tipo de rocha a partir da génese ou da descrição (corpus de amostras de mão); processo que liga duas etapas do ciclo; textura e velocidade de arrefecimento (intrusiva ou extrusiva) |
| raciocinio-tempo | ordem cronológica num corte gerado (falha, intrusão, discordância), com o princípio usado; idade radiométrica a partir da fração de isótopo-pai ou da razão filho/pai e do número de meias-vidas (numérico); fóssil de idade ou de fácies e datação relativa ou numérica; posição de um evento na escala do tempo geológico |
| tectonica | tipo de limite a partir das estruturas e dos fenómenos; idade do fundo oceânico e taxa de expansão (distância/idade, numérico em cm/ano); argumento de Wegener ou da expansão dos fundos |
| vulcanismo | tipo de atividade, materiais e forma do edifício a partir da composição da lava (corpus de vulcões reais); vulcanismo ativo, adormecido ou extinto; vulcanismo primário ou secundário; contexto tectónico de um vulcão |
| sismologia | distância epicentral a partir do intervalo S–P, pela curva modelo (numérico); magnitude pelo nomograma (numérico) e razão de amplitudes ou de energias entre magnitudes; magnitude ou intensidade (afirmações); tipo de onda pelas características |
| estrutura-interna | descontinuidade a partir da profundidade e da variação de velocidade; zona de sombra (receção ou não de P e S num ângulo dado); camada segundo o critério composicional ou físico; método direto ou indireto |

**Erros típicos a usar** (só quando os dados os produzem):
- dividir em vez de multiplicar o número de meias-vidas, ou usar a razão filho/pai como se fosse a fração do pai;
- trocar P com S;
- confundir magnitude com intensidade;
- inverter a ordem da interseção ou da inclusão;
- confundir litosfera com crosta;
- trocar ácida com básica na viscosidade;
- usar cm/ano como se fossem km/Ma, quando não são iguais nesse item.

**Teste obrigatório:** em todos os geradores de escolha e V/F, adivinhos só pela estrutura das opções (a mais comprida, a mais curta, o medoide, a que contém outra, os números que se repetem) acertam ≤ 0,35 (escolha) e ≤ 0,6 (V/F). É a lição da Fase 3C.

## 8. Qualidade

Igual às Fases 3A–3C:
- testes dos cálculos e dos dados;
- testes dos esquemas com o DOM falso;
- harness de 2000 sementes sem erros;
- revisão científica de cada tarefa;
- browser real a 375 px, em claro e escuro, sem fórmulas com erro e sem deslocamento horizontal, com as figuras dentro da viewBox no estado separado.

## 9. Decisões de construção (resposta à verificação do construtor) **[decisões minhas]**

1. **Sismos: dois modelos, nunca misturados no mesmo item.**
   - **Epicentro.** Usa-se a curva tempo–distância global (dromocrónica): intervalo S–P em minutos, distâncias em milhares de km. É a curva habitual nos manuais e nos exames nacionais. `bg-epicentro` e o gerador de distância usam esta curva, que é tabelada e tem fonte (modelo IASP91 ou equivalente, declarado como modelo).
   - **Magnitude.** Usa-se o nomograma de Richter de sismos locais (S–P em segundos, até cerca de 600 km), lido no gráfico. Junta-se o esquema `bg-nomograma`: a aluna une a amplitude à distância (ou ao S–P) e lê M. O gerador pede uma leitura com tolerância de ±0,2. A fórmula fica só em `calculo-geologia.js`, para verificar.
   - Os itens que combinam epicentro e magnitude usam sempre o nomograma local, com S–P em segundos.
2. **Sem logaritmos para a aluna.** Os logaritmos não fazem parte da Matemática A do 10.º ano e a calculadora do site está pendente.
   - A datação radiométrica pede só números inteiros de meias-vidas (1 a 5). Isso dá frações de pai 1/2, 1/4, 1/8…, razões filho/pai 1, 3, 7… e leituras na curva de `bg-decaimento`.
   - Na magnitude, as comparações usam diferenças inteiras: 10^ΔM na amplitude e cerca de 32^ΔM na energia, com ΔM de 1 a 3.
3. **Índice do manual** (fotos enviadas pelo utilizador, Domínios 1–2). Cada subtema segue estes pontos, por esta ordem:
   - **1.1:** Sistema Terra; subsistemas; interações (estudos de caso).
   - **1.2:** rochas e minerais; sedimentares; magmáticas; metamórficas; ciclo litológico; identificação de rochas em amostras de mão.
   - **1.3:** princípios do raciocínio geológico; idade e história da Terra; escala do tempo geológico.
   - **1.4:** da Deriva Continental à Tectónica de Placas; Deriva Continental; Expansão dos Fundos Oceânicos; Tectónica de Placas.
   - **2.1:** vulcanismo primário; produtos; tipos de atividade; caldeiras; vulcanismo secundário; vulcões e tectónica de placas; ativo e inativo; vulcanismo em Portugal; simulação de uma erupção.
   - **2.2:** sismos; ressalto elástico; conceitos básicos; ondas sísmicas; ondas e descontinuidades; determinação gráfica do epicentro; sismicidade e tectónica de placas; escalas; avaliação e prevenção do risco sísmico.
   - **2.3:** métodos de estudo do interior; modelos da estrutura interna; astenosfera e dinâmica da litosfera.
   
   As frases das AE que o resumo da secção 4 não referia têm lugar certo:
   - interação lava/água (vulcanismo hidromagmático, «ilhas» surtseianas) → `vulcanismo`;
   - datação de rochas extraterrestres (meteoritos, idade da Terra ≈ 4,57 Ga) → `raciocinio-tempo`;
   - características do substrato e do edificado nos efeitos dos sismos → `sismologia`.
4. **Os pormenores ficam com o construtor:**
   - em `conteudos/bg/ae.js` entram só as frases de Geologia;
   - a carta da ICS é a versão atual, com a data de consulta;
   - `fig-interior-terra` pode ser duas figuras (composicional e física) se o componente só alternar entre montada e explodida;
   - 1 cm/ano = 10 km/Ma, por isso esse distrator só se usa onde os valores diferem.
