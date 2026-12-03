# Manual Interativo do 10.º Ano — Fase 4B: Biologia e Geologia, Biologia (Domínios 3–4)

- **Data:** 2026-12-03
- **Estado:**
  - O utilizador escolheu dividir a Biologia em duas fases. A 4B tem os Domínios 3–4. A 4C terá os Domínios 5–6.
  - Aprovou o desenho: 2 temas, 7 subtemas, as figuras e os exercícios com dados da secção 4.
  - Pediu sub-agentes em Sonnet, com o Opus a verificar e a corrigir.
  - Tudo o resto são **[decisões minhas]**, no seguimento da Fase 4A.
- **Depende de:** Fases 3A–4A. Mantêm-se todas as suas regras:
  - formatos de pergunta e figura no enunciado;
  - figuras explodidas (`Manual.figura.criarEsquema`);
  - dados com fonte;
  - regras de autoria dos geradores 1–19;
  - ajuda de formato nas respostas numéricas;
  - browser a 375 px, em claro e escuro.

## 1. Intenção

A Geologia já está publicada. A aluna passa a ter também a primeira metade da Biologia, pela ordem do manual dela:
- páginas curtas com o essencial;
- esquemas que se mexem;
- figuras densas que se separam em peças quando se toca (pedido do encarregado de educação: vale para todas as disciplinas, sobretudo esta);
- exercícios sempre diferentes, verificados por código;
- Treino, Teste e progresso.

Publica-se no fim da 4B, para a aluna usar já esta parte enquanto se faz a 4C.

## 2. Referencial curricular

- **AE de Biologia e Geologia, 10.º ano, março de 2026 (DGE).** O texto está em `docs/referencias/ae-bg-10-2026.txt`.
  - Nesta fase entram os temas «Biodiversidade» (5 frases) e «Obtenção de matéria» (11 frases).
  - Ficam para a 4C «Distribuição de matéria» e «Transformação e utilização de energia».
- **Ordem e divisão do manual da aluna** (fotos do índice, Domínios 3–4). Os pontos de cada subtema estão na secção 9.
- **Cobertura literal das frases.**
  - As 16 frases entram em `conteudos/bg/ae.js`, depois das de Geologia e pela ordem do texto oficial.
  - O validador exige que cada uma esteja num subtema. A tabela da secção 4 diz em qual.
  - A extração do PDF parte as frases e mistura-as com a coluna «ações estratégicas». Juntam-se as linhas, como na 4A.
  - No texto extraído falta o índice de CO₂ e de H₂O («utilização de CO e HO»). Escreve-se «CO₂» e «H₂O».

## 3. Âmbito

### Incluído

- **Disciplina:** os 2 temas novos aparecem depois dos de Geologia. `porFazer` passa a `['Distribuição de matéria', 'Transformação e utilização de energia']`, por isso a página mostra duas notas «— em breve». **[decisão minha]** O desenho dizia «Biologia fica em breve até a 4C». Mas esconder a 4B ia contra a razão de a publicar cedo. Assim, só a parte que falta fica «em breve».
- **Conteúdo:** 2 temas com 7 subtemas (secção 4), no modelo de página habitual: o essencial, um resumo e um mini-quiz de 4–6 perguntas com erros típicos.
- **Esquemas e figuras:** os da secção 5, com pelo menos 6 figuras explodidas.
- **Exercícios:** pelo menos 3 geradores por subtema (≥ 21; objetivo cerca de 25), cada um com ≥ 2 formatos ou contextos. A verificação de 2000 sementes não pode dar erros.
- **Dados de Biologia com fonte:** em `esquemas/bg/calculo-dados-biologia.js`, com os cálculos em `esquemas/bg/calculo-biologia.js` (secção 6).
- **Atividades práticas pedidas nas AE e no índice:**
  - observação de células ao MOC: texto com o procedimento e um gerador de ampliação e de preparação;
  - difusão e osmose em células vegetais (planificar e realizar): texto com o procedimento, um esquema e um gerador de variáveis e de resultados;
  - Bioblitz: só texto curto, com o procedimento.

### Fora do âmbito

- Os separadores «Explorar+» e as caixas de curiosidades do manual: enzima que digere plástico, intolerâncias alimentares, fotossíntese artificial, estudos de caso. Cada uma pode ter no máximo uma frase na página, como exemplo.
- Os Domínios 5–6, que ficam para a Fase 4C. Aqui as mitocôndrias aparecem só como organelos, sem a respiração.
- Replicação do DNA e síntese de proteínas, que são do 11.º ano. Os ácidos nucleicos ficam só como biomoléculas: nucleótido, DNA e RNA.
- O pormenor da cadeia transportadora de eletrões e do ciclo de Calvin para lá do balanço pedido nas AE.
- A calculadora, que tem fase própria.

## 4. Conteúdos

**Tema «Biodiversidade» (`biodiversidade`)**, Domínio 3 do manual.

| Subtema (id) | Conteúdo | Frases das AE |
|---|---|---|
| Hierarquia biológica e ecossistemas (`ecossistemas`) | Níveis: célula, tecido, órgão, sistema, organismo, população, comunidade, ecossistema, biosfera. Estrutura do ecossistema: produtores, consumidores (1.ª, 2.ª, 3.ª ordem) e decompositores. Cadeias e teias alimentares. Fluxo de energia (perde-se em cada nível, cerca de 10 % passa) e ciclo da matéria. Fatores abióticos e interações bióticas: predação, competição, mutualismo, comensalismo, parasitismo. | sistematizar hierarquia… |
| Biodiversidade, extinção e conservação (`conservacao`) | Biodiversidade genética, específica e de ecossistemas. Ameaças antrópicas: destruição e fragmentação de habitats, espécies invasoras, sobre-exploração, poluição, alterações climáticas. Riscos de extinção (categorias da Lista Vermelha da UICN). Conservação in situ (áreas protegidas, Rede Natura 2000) e ex situ (bancos de sementes, reprodução em cativeiro). Casos portugueses (lince-ibérico, entre outros). Bioblitz. | analisar o impacte das intervenções antrópicas… |
| Células e organelos (`celulas`) | Teoria celular e a descoberta das células. Célula procariótica e eucariótica (membrana, citoplasma, organelos membranares, núcleo, ribossomas). Célula animal e vegetal (parede celulósica, vacúolo hídrico, cloroplastos). Funções dos organelos. Dimensões (µm e nm). Observação ao MOC: preparação, coloração, ampliação total = ocular × objetiva, dimensão real. Seres unicelulares e tecidos. | distinguir tipos de células…; comparar células e/ou tecidos… |
| Biomoléculas e enzimas (`biomoleculas`) | Água e sais minerais. Glícidos (monossacarídeos, dissacarídeos, polissacarídeos; ligação glicosídica). Lípidos (triglicerídeos, fosfolípidos; ligação éster). Prótidos (aminoácidos, ligação peptídica, estrutura e desnaturação). Ácidos nucleicos (nucleótidos, DNA e RNA). Grupos funcionais (hidroxilo, carboxilo, amina, fosfato) ligados à Química. Enzimas: centro ativo, especificidade, não se gastam, efeito da temperatura e do pH. | caracterizar biomoléculas… |

**Tema «Obtenção de matéria» (`obtencao-materia`)**, Domínio 4 do manual.

| Subtema (id) | Conteúdo | Frases das AE |
|---|---|---|
| Ingestão, digestão e absorção (`heterotrofia`) | Heterotrofia e autotrofia. Ingestão, digestão e absorção. Digestão intracelular e extracelular (e extracorporal em bactérias e fungos). Seres de complexidade crescente: bactéria, fungo, amiba ou paramécia (vacúolo digestivo), hidra (cavidade gastrovascular, tubo incompleto), planária, minhoca (tubo completo) e humano. Adaptações ao regime alimentar (herbívoros, carnívoros, ruminantes). Aumento da superfície de absorção: pregas, vilosidades, microvilosidades. | distinguir os processos de ingestão, de digestão… |
| Membrana e transportes (`membrana-transportes`) | Modelo do mosaico fluido: fosfolípidos anfipáticos, proteínas integrais e periféricas, colesterol, glicocálix. Transporte passivo: difusão simples, difusão facilitada, osmose (meios hipotónico, isotónico e hipertónico; turgescência, plasmólise, lise). Transporte ativo (bomba de Na⁺/K⁺). Endocitose (fagocitose, pinocitose) e exocitose. Sistema endomembranar (RE, complexo de Golgi, vesículas, lisossomas, vacúolo digestivo) e a via de secreção das enzimas digestivas. Absorção intestinal. Impulso nervoso (bomba e canais, só o essencial). Cotransporte sacarose/H⁺. Atividade de osmose em células vegetais. | interpretar o modelo de membrana…; relacionar processos transmembranares…; planificar e realizar… difusão/osmose…; aplicar conceitos de transporte… tubo digestivo…; integrar processos transmembranares e funções de organelos… |
| Fotossíntese e quimiossíntese (`fotossintese`) | Importância: biomassa, O₂, ciclo do carbono. Equação global. Cloroplasto (tilacoides, estroma). Pigmentos, espetro de absorção e de ação (Engelmann). Fase fotoquímica: fotólise da água (o O₂ vem da água), oxidação e redução, ATP (fosforilação) e NADPH. Fase química (ciclo de Calvin): fixação de CO₂, uso de ATP e NADPH (desfosforilação, oxidação), produção de glicose. Balanço: 6 CO₂ + 18 ATP + 12 NADPH por glicose. Experiências: reação de Hill, ¹⁸O, Calvin com ¹⁴C. Fatores limitantes: luz, CO₂, temperatura. Quimiossíntese: semelhanças e diferenças. | as 5 frases de fotossíntese |

## 5. Esquemas e figuras

| Esquema (id) | Subtema | O que a aluna faz |
|---|---|---|
| `bg-teia` | ecossistemas | Vê uma teia alimentar. Toca num ser e vê o seu papel (produtor, consumidor de ordem n, decompositor) e as setas de energia. Ao retirar um ser, vê o efeito qualitativo nos outros (aumenta ou diminui), segundo uma regra fixa e explicada. |
| `bg-microscopio` | celulas | Escolhe a ocular (10×) e a objetiva (4×, 10×, 40×, 100×). Vê a ampliação total, o campo de visão e o tamanho da imagem de uma célula, com a dimensão real em µm. |
| `bg-enzima` | biomoleculas | Muda a temperatura ou o pH. Vê a curva de atividade de uma enzima com o ótimo (amilase salivar, pepsina, tripsina), a inativação pelo frio (reversível) e a desnaturação pelo calor (irreversível). |
| `bg-osmose` | membrana-transportes | Põe uma célula vegetal ou animal em meio hipotónico, isotónico ou hipertónico. Vê o movimento da água, o estado da célula (túrgida, plasmolisada, flácida, lisada, enrugada) e o gráfico da variação de massa com a concentração, com o ponto isotónico. |
| `bg-fotossintese-fases` | fotossintese | Vê as duas fases ligadas por ATP, NADPH, ADP, Pi e NADP⁺. Desliga a luz ou o CO₂ e vê o que se acumula e o que se esgota. Por exemplo, sem luz faltam ATP e NADPH e a fixação de CO₂ para. |
| `bg-taxa-fotossintese` | fotossintese | Dois separadores. **Fatores:** taxa contra a intensidade luminosa, com dois teores de CO₂ ou duas temperaturas, e o fator limitante em cada troço. **Espetro:** absorção das clorofilas a e b e dos carotenoides contra o comprimento de onda, com o espetro de ação por cima. |

**Figuras explodidas (mínimo 6; peças com legenda e texto):**
- `fig-celula-animal`: membrana, citoplasma, núcleo (invólucro, nucléolo), RE rugoso, RE liso, complexo de Golgi, mitocôndria, lisossoma, ribossomas, centríolos.
- `fig-celula-vegetal`: as peças comuns, mais parede celulósica, vacúolo hídrico, cloroplasto e plasmodesmos.
- `fig-celula-procariotica`: parede, membrana, citoplasma, nucleoide (DNA circular), ribossomas, flagelo, cápsula.
- `fig-mosaico-fluido`: bicamada de fosfolípidos (cabeça hidrofílica, caudas hidrofóbicas), proteína integral, proteína periférica, colesterol, glicolípido e glicoproteína (glicocálix), canal.
- `fig-tubos-digestivos`: hidra (cavidade gastrovascular, uma abertura), minhoca (faringe, papo, moela, intestino, ânus) e humano (boca, esófago, estômago, fígado, pâncreas, intestino delgado e grosso, ânus). **[decisão minha]** Podem ser três figuras se o componente ficar demasiado denso a 375 px.
- `fig-cloroplasto`: membranas externa e interna, estroma, tilacoide, granum, lamela, DNA e ribossomas, amido, com a indicação de onde ocorre cada fase.

## 6. Dados de Biologia **[decisões minhas]**

Cada bloco tem fonte (Campbell Biology, Alberts ou outra de referência) e data de consulta. Os modelos ficam declarados como modelos.
- **Dimensões típicas:**
  - bactéria 1–10 µm;
  - célula animal 10–30 µm;
  - célula vegetal 10–100 µm;
  - núcleo 5–10 µm;
  - mitocôndria 0,5–1 µm de largura;
  - cloroplasto 2–10 µm;
  - ribossoma cerca de 25 nm;
  - membrana 7–10 nm.
- **Microscópio:**
  - ocular 10×; objetivas 4×, 10×, 40× e 100× (imersão);
  - ampliação total = ocular × objetiva;
  - dimensão real = dimensão da imagem ÷ ampliação.
- **Ótimos enzimáticos:**
  - amilase salivar pH cerca de 6,8;
  - pepsina pH cerca de 2;
  - tripsina pH cerca de 8;
  - enzimas humanas cerca de 37 °C.
  - As curvas são modelos.
- **Espetros:**
  - picos de absorção da clorofila a (cerca de 430 e 662 nm) e da clorofila b (cerca de 453 e 642 nm);
  - carotenoides entre 400 e 500 nm;
  - curvas tabeladas declaradas como modelo.
- **Balanço da fotossíntese:**
  - 6 CO₂ + 12 H₂O → C₆H₁₂O₆ + 6 O₂ + 6 H₂O;
  - 6 CO₂ + 18 ATP + 12 NADPH por glicose;
  - fotólise 2 H₂O → O₂ + 4 H⁺ + 4 e⁻.
- **Osmose em batata ou cenoura:**
  - variação percentual de massa linear na concentração de sacarose (mol/dm³), com ponto isotónico de cerca de 0,2–0,35 mol/dm³;
  - modelo declarado, com dados gerados e um pequeno ruído arredondado.
- **Eficiência trófica:** cerca de 10 % de um nível para o seguinte (regra dos 10 %), declarada como aproximação.
- **Categorias da Lista Vermelha da UICN** e o estatuto de cada espécie do corpus. Fonte: UICN ou Livro Vermelho de Portugal, com data de consulta.

## 7. Geradores (≥ 3 por subtema)

Há dois tipos de gerador, como na 4A:
- **numéricos**, com dados sorteados e verificados por código;
- **de corpus**, com ≥ 10 situações escritas à mão. Cada situação tem a sua fonte de verdade, sem repetições, e as opções são sorteadas.

| Subtema | Tipos de gerador |
|---|---|
| ecossistemas | nível de organização de um exemplo (corpus); papel e ordem de um ser numa teia gerada; tipo de interação biótica (corpus); energia que chega a um nível trófico pela regra dos 10 % (numérico) |
| conservacao | ameaça principal num caso real (corpus com fonte); conservação in situ ou ex situ (corpus); nível de biodiversidade em causa; categoria de ameaça a partir de uma descrição |
| celulas | tipo de célula pelas estruturas observadas; organelo pela função ou pela descrição; ampliação total e dimensão real (numérico); passo ou erro na preparação para o MOC |
| biomoleculas | biomolécula pelo monómero, pela ligação ou pela função; grupo funcional ou ligação numa molécula; leitura da curva de atividade enzimática (temperatura e pH; inativação ou desnaturação); afirmações sobre enzimas (V/F) |
| heterotrofia | digestão intra ou extracelular e ingestão num ser (corpus); tipo de tubo digestivo; adaptação do tubo ao regime alimentar ou à absorção |
| membrana-transportes | tipo de transporte pela descrição (corpus: O₂, glicose, água, Na⁺/K⁺, fagocitose, secreção); meio e efeito na célula (animal ou vegetal); ponto isotónico a partir de dados de variação de massa (numérico, interpolação); variáveis de uma experiência de osmose (independente, dependente, controlada); ordem da via de secreção (RE → Golgi → vesícula → exocitose) |
| fotossintese | fase, local e produtos de um passo; balanço de CO₂, ATP e NADPH para n glicoses (numérico); origem do O₂ e experiências (¹⁸O, Hill); fator limitante num gráfico; cor mais ou menos absorvida; fotossíntese ou quimiossíntese (afirmações e seres) |

**Erros típicos a usar** (só quando os dados os produzem):
- o O₂ vem do CO₂;
- a fase química ocorre «só no escuro»;
- trocar hipotónico com hipertónico (sentido da água);
- difusão facilitada tida como ativa;
- plasmólise em célula animal e lise em célula vegetal;
- somar ocular e objetiva, ou multiplicar a dimensão da imagem pela ampliação;
- procariótica com núcleo ou mitocôndrias;
- ribossomas tidos como organelos membranares;
- parede celular só nas plantas (fungos e bactérias também a têm);
- desnaturação pelo frio;
- enzimas gastas na reação;
- digestão intracelular no tubo humano;
- cavidade gastrovascular tida como tubo completo;
- produtores só plantas;
- decompositores como consumidores de topo;
- a energia recicla-se como a matéria.

**Teste obrigatório (regra 18, com as lições da 4A):**
- **Escolha (≤ 0,35):**
  - adivinhos de estrutura: banda de comprimento 0,8–1,25; medoide de Jaccard; eco do enunciado; opção que contém outra; qualificadores de um lado;
  - adivinhos aprendidos por tipo ou ser;
  - teste genérico «palavra/número/bigrama ⇒ resposta», com a tabela DEFINICAO de exclusões justificadas.
- **V/F:** «sempre verdadeiro» e «sempre falso» ≤ 0,6 cada.
- **Uma definição por termo** em páginas, figuras, geradores e EXCECOES. Por exemplo, «hipertónico» é sempre relativo ao outro meio.

## 8. Qualidade

Igual à 4A:
- testes dos cálculos e dos dados;
- testes dos esquemas com o DOM falso;
- harness de 2000 sementes sem erros;
- revisão científica de cada tarefa (Opus);
- browser real a 375 px, em claro e escuro, sem fórmulas com erro e sem deslocamento horizontal, com as figuras dentro da viewBox no estado separado e as legendas legíveis a 480 e 540 px.

**Modelos:** os implementadores e os corretores mecânicos correm em Sonnet. As revisões de tarefa, a revisão final e as correções que o Sonnet não consiga fazer correm em Opus.

## 9. Decisões de construção

**Índice do manual** (fotos enviadas pelo utilizador). Cada subtema segue estes pontos, por esta ordem:
- **3.1 → `ecossistemas`, `conservacao`:**
  - `ecossistemas`: hierarquia biológica; funcionamento dos ecossistemas;
  - `conservacao`: biodiversidade; extinção e conservação das espécies; Bioblitz.
- **3.2 → `celulas`, `biomoleculas`:**
  - `celulas`: a descoberta das células; tipos de células; funções dos organelos; observação de células ao MOC;
  - `biomoleculas`: a química da vida; biomoléculas.
- **4.1 → `heterotrofia`, `membrana-transportes`:**
  - `heterotrofia`: ingestão, digestão e absorção; evolução dos sistemas digestivos; adaptações ao regime alimentar; adaptações para a absorção;
  - `membrana-transportes`: mosaico fluido; transportes transmembranares; transporte passivo; osmose em células vegetais; transporte ativo; sistema endomembranar; impulso nervoso; cotransporte de sacarose e H⁺.
- **4.2 → `fotossintese`:** fotossíntese; fases; reação de Hill; ciclo de Calvin; como evoluiu o conhecimento.

**Ligações a outras disciplinas:** os grupos funcionais seguem os nomes usados na Química de FQ-A. **[decisão minha]** As moléculas podem usar o catálogo de `esquemas/fqa/calculo-moleculas.js` se lá existirem; se não, desenham-se as fórmulas de estrutura simples.

**Resposta à verificação do construtor [decisões minhas]:**
- **Lista Vermelha:** cada item diz sempre a escala. Espécies portuguesas usam o Livro Vermelho de Portugal («em Portugal»); as outras usam a UICN («globalmente»). Cada estatuto tem fonte e data de consulta. Nunca se mistura num item.
- **Categoria de ameaça:** só descrições qualitativas (extinta, extinta na natureza, criticamente em perigo, em perigo, vulnerável, quase ameaçada, pouco preocupante). Sem os critérios numéricos da UICN, que não são do 10.º ano.
- **`bg-teia`:** retirar um ser mostra os efeitos diretos (presas e predadores) e um passo indireto, com a regra escrita no esquema.
- **`bg-microscopio`:** diâmetros de campo típicos de uma fonte citada, declarados como modelo.

**Sem páginas do manual** (o utilizador não as tem): constrói-se sem elas, como na 4A. Ficam «a confirmar com o manual» e registados na memória do projeto:
- o nome do estado da célula animal em meio hipertónico (usa-se «enrugada», com «crenada» entre parênteses na página);
- a forma do balanço da fotossíntese (18 ATP e 12 NADPH por glicose);
- os nomes dos grupos funcionais (seguem a Química de FQ-A).

**Os acertos pendentes da 4A ficam fora desta fase** (o utilizador não os pediu).

**Ficam com o construtor:**
- o texto do comentário de cabeçalho de `conteudos/bg/ae.js`, que hoje diz «Só a Geologia»;
- os seres e casos concretos de cada corpus, desde que tenham fonte;
- a forma da teia de `bg-teia` (gerada ou de um pequeno catálogo).
