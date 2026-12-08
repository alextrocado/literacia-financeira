# Literacia Financeira em Cidadania e Desenvolvimento — Design

Data: 2026-12-08 · Estado: para aprovação · Aplicação: final do 1.º período de 2026/27 (até ~18 dez 2026)

## 1. Intenção

Duas atividades de 90 minutos para Cidadania e Desenvolvimento, dimensão **Literacia Financeira e
Empreendedorismo** (obrigatória em todos os anos desde a ENEC 2025):

- **2.º ciclo (5.º–6.º anos): "A Banca de Natal"**: as equipas gerem uma banca solidária numa feira de Natal.
- **3.º ciclo (7.º–9.º anos): "Swipe — o algoritmo quer o teu dinheiro"**: as equipas vivem 4 meses na pele
  de um jovem de 15 anos, através de um telemóvel simulado.

Porquê: o professor quer uma atividade **pouco expositiva, interativa e interessante para os alunos**, adequada
a cada ciclo, que cumpra os objetivos oficiais e que seja **uma referência nacional que outros queiram copiar**.
Por isso a atividade tem de ser fácil de copiar, de adaptar e de defender perante uma direção, um Conselho
Pedagógico ou o júri do Concurso Todos Contam.

## 2. Enquadramento oficial (fontes lidas em texto integral)

- **RCM n.º 127/2025 (ENEC)**, de 29/08/2025. A dimensão visa "tomar decisões informadas sobre recursos
  financeiros, orçamento, poupança e investimento, fomentando o espírito de iniciativa, a criação de valor, […]
  a ética e a responsabilidade social". A avaliação deve ser "contínua e sistemática", com técnicas e
  instrumentos diversificados.
- **Aprendizagens Essenciais de Cidadania e Desenvolvimento** (DGE, 1/09/2025). O conjunto é o mesmo para o 2.º e o 3.º ciclos:
  1. Elaborar um orçamento pessoal ou familiar.
  2. Compreender formas de aplicação e de remuneração da poupança.
  3. Evidenciar a relevância do planeamento, a médio e longo prazo, da poupança e dos investimentos.
  4. Entender as responsabilidades decorrentes do recurso às instituições financeiras (bancos e seguros).
  5. Elaborar o orçamento de um projeto empreendedor (parcerias estratégicas, recursos necessários).
  6. Reconhecer a importância de valores éticos num projeto empreendedor (respeito, honestidade, prudência,
     confiança, solidariedade, responsabilidade).

  Ações estratégicas: situações reais do quotidiano, dramatizações, jogos, trabalho entre pares com
  expressão verbal e não verbal (cartazes…), debates, projeto com apresentação de produtos.
- **Referencial de Educação Financeira** (DGE/CNSF, 2013). Diferencia os ciclos por descritores:
  - 2.º ciclo: necessário vs. supérfluo, compra por impulso, rendimento/despesa/saldo, despesas fixas vs.
    variáveis, fundo de emergência, o que é um juro, um banco e um seguro, ética ("gravidade de um
    comportamento enganador"), direito a reclamar.
  - 3.º ciclo: tudo o anterior e ainda taxa de câmbio e conversão de moedas, cartão de crédito, extrato bancário,
    custos e responsabilidades do crédito, taxa de esforço, juros compostos, relação remuneração/risco/liquidez,
    impacto coletivo das decisões, **prevenção de fraude** (dados pessoais e códigos, tipos de fraude, comércio
    eletrónico).

A tabela de alinhamento (secção 9) liga cada momento da atividade a estes itens.

## 3. Objetivos, não-objetivos e anti-objetivos

**Objetivos**
- Os alunos decidem quase o tempo todo. O professor nunca fala sozinho mais de 15 minutos por aula. Mesmo os
  momentos conduzidos pela mesa (gancho, revelação, reflexão) começam por votos e explicações dos alunos.
- Cada aprendizagem essencial é tratada por uma decisão do aluno, não por um diapositivo.
- A aula funciona com: 1 computador + projetor (obrigatório) e 1 portátil por equipa (desejável; os portáteis da
  Escola Digital são o alvo). Se não houver portáteis, há um plano B em papel.
- Qualquer professor copia, adapta valores e republica sem saber programar.
- Há evidência de impacto: um pré/pós-teste curto.

**Não-objetivos (nesta versão)**
- Versão para o ensino secundário.
- Sincronização em tempo real entre dispositivos (servidor, salas com código, painel ao vivo).
- Contas, logins, registo de alunos, análise de utilização.
- Gerador digital de cartazes (o produto final é feito em papel).

**Anti-objetivos (falharia mesmo que funcionasse)**
- Recompensar quem acaba "mais rico". No 3.º ciclo não há ranking por saldo. Conta quantas armadilhas a equipa
  evitou e quanto dinheiro perdeu sem dar conta.
- Expor a realidade financeira das famílias. Tudo é fictício: nunca se pergunta aos alunos pelo rendimento da
  família, pela mesada real, etc.
- Promover marcas, bancos ou produtos de investimento reais. Não se imitam marcas reais em mensagens falsas
  (ver secção 7.5).
- Assustar em vez de capacitar. Cada armadilha termina com "como reconhecer" e "o que fazer".
- Ser uma aula de diapositivos disfarçada.

## 4. Restrições

- **Prazo**: as aulas acontecem até ~18/12/2026. Construção e testes em ~7 dias úteis.
- **Smartphones**: proibidos no 1.º e 2.º ciclos. No 3.º ciclo a proibição entra em vigor a 1/1/2027. A
  atividade nunca usa o telemóvel dos alunos.
- **Rede da escola** instável ou com filtros. Depois de carregada, a página funciona sem rede. O site
  também funciona aberto localmente (`file://`) a partir de um ZIP descarregado do GitHub.
- **Equipamento**: portáteis modestos (Windows/Chrome, ecrã de ~1366×768). Projetores de 1280×720 ou 1024×768
  com contraste fraco.
- **RGPD/menores**: não se recolhem nem guardam dados pessoais. O estado fica apenas no `localStorage` do
  próprio dispositivo.
- **Língua**: português europeu, com o registo da idade de cada ciclo.

## 5. Abordagens consideradas

| Abordagem | Como funciona | Prós | Contras |
|---|---|---|---|
| **A. Páginas estáticas sem servidor (escolhida)** | "Mesa" do professor no projetor e página de equipa em cada portátil. A sincronização é feita por **códigos de ronda** que o professor mostra e as equipas introduzem. No fim, o professor escreve 2–3 números por equipa | Robusta com a rede da escola, sem dados de alunos, fácil de copiar (GitHub → Vercel ou ZIP) | Não há painel ao vivo |
| B. Sala em tempo real com servidor | Código de sala e painel ao vivo | Mais "efeito" | Depende da rede e das firewalls, exige muito mais testes, alto risco num prazo de 9 dias. Fica como evolução futura |
| C. Só projetor e papel | O professor conduz tudo | A mais robusta | Perde o telemóvel simulado do 3.º ciclo, que é o que mais prende os alunos |

O professor escolheu **A**. Os materiais em papel de C entram no kit como plano B.

## 6. Arquitetura (decisões tomadas)

- **HTML, CSS e JavaScript simples, sem frameworks e sem passo de compilação.** Usam-se *scripts clássicos*
  (`<script src>`), não módulos ES, para funcionar em `file://`. Não há dependências de CDN: fontes do sistema
  e ícones em SVG inline.
- **Todo o conteúdo editável fica em ficheiros de dados próprios** (`*/conteudo.js`, um objeto global com
  cartas, preços, eventos e textos), com comentários para o professor que quiser alterar valores. As
  páginas da aplicação e os cartões imprimíveis leem do mesmo ficheiro.
- **Estado** no `localStorage`, por página, com uma chave por atividade. Sobrevive a um refresh acidental.
  Há um botão "Recomeçar", com confirmação.
- **Sincronização por códigos**: a mesa mostra um código curto (ex.: `NEVE`). A equipa escreve-o para desbloquear
  a ronda ou o mês seguinte. O código determina o evento aplicado, o que garante que todas as equipas vivem o
  mesmo e controla o ritmo da aula. Os códigos estão no `conteudo.js` e não são sensíveis a maiúsculas nem a
  acentos.
- **Aleatoriedade**: nenhuma que decida resultados. As vendas e as consequências são deterministas, a partir
  das decisões e dos eventos, para que o debate seja sobre decisões e não sobre sorte.
- **Estrutura de ficheiros**:
  ```
  index.html              página inicial: escolher atividade, abrir mesa/equipa, kit
  partilhado/estilo.css   tokens, componentes, modo projetor (letra grande), CSS de impressão A4
  partilhado/util.js      estado (localStorage), temporizador, formatação €, normalizar códigos
  banca/mesa.html         ecrã do professor (2.º ciclo)
  banca/equipa.html       ecrã de equipa (2.º ciclo)
  banca/conteudo.js       dados editáveis
  banca/logica.js         cálculos puros (orçamento, vendas, fecho)
  swipe/mesa.html  swipe/equipa.html  swipe/conteudo.js  swipe/logica.js
  kit/                    páginas imprimíveis (A4): guiões, cartões, fichas, rubrica, testes, alinhamento
  testes/                 testes dos cálculos (node --test, sem dependências)
  README.md               para professores: como usar, como copiar, como alterar valores
  LICENSE                 código MIT; conteúdos CC BY-SA 4.0
  ```
- **Publicação**: repositório público no GitHub da conta do professor, ligado à Vercel (site estático). A
  criação do repositório público e do projeto na Vercel só acontece com confirmação explícita do professor.
- **Acessibilidade**: contraste AA, alvos de toque/clique ≥ 44 px, navegação por teclado, letra mínima de 28 px
  na mesa, cor nunca como único sinal (ícone e texto).

## 7. As atividades

### 7.1 Comum às duas

- Equipas de 3–5 alunos. A mesa suporta 4–8 equipas, com nomes escolhidos pelas próprias equipas.
- A mesa tem: barra de fases (o professor avança e recua), temporizador visível, ecrã de "código da ronda",
  ecrã de introdução de resultados por equipa e ecrã de reflexão com perguntas.
- Cada fase da mesa tem **notas do professor** (o que dizer, o que perguntar, o que observar), ocultas no
  projetor e abertas por uma tecla/botão "notas".
- Cada atividade tem um guião minuto a minuto no kit.

### 7.2 2.º ciclo — "A Banca de Natal" (90 min)

**Premissa**: a turma vai montar uma banca solidária na feira de Natal. Cada equipa é uma pequena empresa. O
lucro vai para uma causa escolhida pela turma (simulado; pode tornar-se real).

| Min | Fase | O que acontece | Onde |
|---|---|---|---|
| 0–10 | **Preciso ou quero?** | 10 cartas projetadas, uma a uma. Os alunos levantam o cartão verde (preciso) ou vermelho (quero). O professor revela a explicação, incluindo os casos "depende" | Mesa + cartões de cor (kit) |
| 10–30 | **Planear a banca** | As equipas escolhem o produto, o empréstimo, as quantidades, o preço, o seguro e o fundo de emergência. **Preveem** o saldo antes de a aplicação o calcular | Equipa |
| 30–55 | **A feira: 3 rondas** | A mesa mostra a carta da ronda e o código. A equipa introduz o código, responde ao dilema ético e vê as vendas da ronda | Mesa + equipa |
| 55–70 | **Fecho de contas** | Pagar o empréstimo com juro, calcular o lucro (ou prejuízo), decidir o destino: poupar / reinvestir / doar | Equipa |
| 70–80 | **Resultados da turma** | O professor escreve, por equipa: lucro, reputação e valor doado. A mesa mostra os totais e o "quanto a turma doou" | Mesa |
| 80–90 | **Reflexão e compromisso** | 3 perguntas, as "regras de ouro do dinheiro" da turma (post-its para um cartaz) e o bilhete de saída | Mesa + papel |

**Cartas "Preciso ou quero?"** (valores no `conteudo.js`): casaco de inverno; sapatilhas de marca novas quando as
atuais estão boas; material escolar; moedas para um jogo; refeição; bilhete de cinema; medicamento; telemóvel
novo; presente para a avó; gomas junto à caixa do supermercado (compra por impulso). Cada carta tem uma
explicação de 1–2 frases, e algumas têm a nota "depende de…".

**Planeamento (ecrã de equipa)**
- Produto, com custo por unidade, preço sugerido e atratividade:
  - Postais de Natal: 0,40 € · 1,00 € · 1,0
  - Pulseiras: 0,80 € · 2,00 € · 1,1
  - Bolachas decoradas (saco): 1,00 € · 2,50 € · 1,2
  - Marcadores de livros: 0,30 € · 0,80 € · 0,9
- Empréstimo do "Banco da Turma": 20 €, 30 € ou 40 €, com **juro de 10%** (devolver 22 €, 33 € ou 44 €).
  O juro é mostrado em euros, não só em percentagem.
- **Despesa fixa** obrigatória: decoração da banca, 3 €. **Despesas variáveis**: as unidades produzidas.
- **Seguro** opcional: 2 €. Cobre o custo do material estragado num imprevisto.
- **Fundo de emergência**: valor que a equipa guarda sem gastar.
- Quantidade a produzir: limitada pelo dinheiro disponível (empréstimo − decoração − seguro − fundo).
- Preço de venda escolhido pela equipa (entre 50% e 200% do sugerido, em passos de 0,10 €).
- Quadro de orçamento ao vivo: rendimento previsto (se vender tudo), despesas fixas, despesas variáveis,
  devolução ao banco e **saldo previsto**. Antes de ver o valor, a equipa escreve a sua estimativa ("Quanto
  acham que vão ganhar?"). Fica registada para a reflexão.

**Vendas por ronda** (função pura em `logica.js`):
```
clientes = 12 × fatorEvento
fatorPreço = preço ≤ sugerido ? 1 + 0,5 × (sugerido − preço) / sugerido
                              : max(0,2 ; 1 − 1,2 × (preço − sugerido) / sugerido)
fatorReputação = 0,7 + 0,1 × reputação      (reputação 1–5 estrelas, começa em 3)
vendas = min(stock, arredondar(clientes × atratividade × fatorPreço × fatorReputação))
```
O objetivo dos números é que, com a configuração sugerida, vender quase tudo seja possível mas não garantido,
e que um preço muito alto ou o prejuízo sejam visíveis. O afinamento final fica para o construtor (secção 10).

**Rondas** (o código desbloqueia a ronda e aplica o evento):

| Ronda | Evento | Dilema ético |
|---|---|---|
| 1 `NEVE` | "Há muita gente na feira!" (fatorEvento 1,2) | Um cliente paga 5 € por uma compra de 2 € e esquece-se do troco. **Ficar com o troco**: +3 € na caixa, −1 reputação. **Chamar o cliente**: +1 reputação |
| 2 `VENTO` | "Uma rajada derrubou a banca: estragou-se ¼ do stock" (arredondado para baixo). Quem tem seguro recebe na caixa o custo dos estragados. Quem tem fundo de emergência pode repor material ao preço de custo (fatorEvento 1,0) | 3 unidades ficaram com um pequeno defeito. **Vender sem dizer**: vendem-se ao preço normal, −1 reputação. **Avisar e vender a metade do preço**: +1 reputação. **Não vender**: saem do stock, reputação igual |
| 3 `ESTRELA` | "Abriu outra banca a vender o mesmo mais barato" (fatorEvento 0,9). A equipa escolhe: **baixar o preço 20%** / **manter** / **cartaz mais bonito** (custa 1 €, +0,2 de atratividade nesta ronda) | Alguém sugere escrever no cartaz que o dinheiro "é para os animais", mas não é verdade. **Mentir**: fatorEvento ×1,2 nesta ronda, mas "um cliente descobriu": −2 reputação no cartão final. **Recusar**: +1 reputação |

As respostas desonestas dão mais dinheiro de propósito, porque a tentação tem de ser real. A reflexão
discute se valeu a pena. A reputação vai de 1 a 5 e afeta as vendas das rondas seguintes.

**Contabilidade da banca** (modelo de caixa, igual na aplicação, na ficha e nos testes):
- **Caixa inicial** = empréstimo.
- **Sai da caixa**: decoração (3 €), seguro (2 €, se escolhido), materiais (incluindo a reposição na ronda 2)
  e o cartaz da ronda 3.
- **Entra na caixa**: vendas, troco ficado (dilema 1) e indemnização do seguro.
- O **fundo de emergência** é dinheiro que fica na caixa sem ser gasto. Só serve para não haver confusão sobre
  o que se pode gastar.
- O **stock não vendido vale 0 €** (lição: produzir a mais custa dinheiro).
- **Lucro** = caixa final − devolução ao banco (empréstimo + juro).
- Exemplo: pede 20 €, gasta 3 € + 42 postais × 0,40 € = 19,80 €, fica com 0,20 € e vende os 42 a 1 € →
  caixa de 42,20 €; devolve 22 € → lucro de 20,20 €.

**Fecho**: o ecrã mostra, em linguagem de 10 anos, "Dinheiro na caixa: X · Devolver ao banco: Y · Fica: Z".
Se Z for negativo, a aplicação explica o que é ficar a dever e porquê, sem castigo, e a equipa propõe o que
faria diferente. Com lucro, a equipa reparte-o entre poupar, reinvestir e doar. O cartão final mostra lucro,
reputação, valor doado e a previsão inicial vs. o real.

**Plano B em papel**: ficha de orçamento, tabela de vendas por faixa de preço (substitui a fórmula), cartas de
ronda e de dilema.

### 7.3 3.º ciclo — "Swipe — o algoritmo quer o teu dinheiro" (90 min)

**Premissa**: "Tu, 15 anos." Começas com 20 € na conta. Recebes 40 € de mesada no início de cada mês. **Meta**:
ter 250 € no **mealheiro do festival** até junho. A simulação cobre **janeiro a abril** (4 rondas) e termina
com uma projeção para junho.

O ecrã de equipa é um **telemóvel simulado**: barra de estado, notificações que chegam e apps (Mensagens, Feed,
Loja de jogo, Banco). No topo ficam sempre 3 indicadores:
- **Conta** (€)
- **Mealheiro do festival** (barra de progresso até 250 €, com projeção)
- **Segurança dos dados** (escudo de 0 a 5; começa em 5)

Há um contador oculto, **"perdido sem dar conta"**, revelado no fim.

| Min | Fase | Onde |
|---|---|---|
| 0–8 | **Gancho**: a mesa mostra um telemóvel a receber "CorreioJá: a sua encomenda aguarda pagamento de 1,99 € de taxas. Pague aqui: correioja-entregas.info". A turma vota (mãos no ar): carregar ou não? Dois alunos explicam o seu voto e só depois se revela como reconhecer. Apresenta-se a personagem e a meta | Mesa |
| 8–48 | **4 meses**, ~10 min cada: código da mesa → início do mês → 4 situações → extrato do mês | Equipa |
| 48–62 | **A revelação**: o professor escreve, por equipa, "perdido sem dar conta" e "armadilhas evitadas (de 8)". A mesa mostra os totais da turma. Para cada armadilha, a turma primeiro adivinha quantas equipas caíram e uma equipa que a evitou explica a pista que viu. Só depois aparece o cartão (truque, como reconhecer, o que fazer, onde pedir ajuda) | Mesa |
| 62–85 | **Contra-ataque**: cada equipa escolhe uma armadilha e faz um **alerta para os alunos do 5.º/6.º ano** (modelo A4 do kit: armadilha, como reconhecer, o que fazer, frase-chave). Pode tornar-se um guião de vídeo de 30 s | Papel |
| 85–90 | Bilhete de saída | Papel |

**Modelo de dinheiro**
- Há dois "potes": a **conta** e o **mealheiro do festival**. A meta mede só o mealheiro.
- **Início de cada mês**: entra a mesada (+40 €) e, se aceitou as explicações, +30 €. A equipa escolhe a
  **poupança automática** do mês ("paga-te primeiro"), de 0 € até ao que tem na conta, que passa da conta
  para o mealheiro. Os pagamentos fixos (prestação, StreamMax, seguro de ecrã) saem da conta logo a seguir.
- **Compras voluntárias** só são possíveis se houver dinheiro na conta. Se não houver, a opção aparece
  desativada com "Saldo insuficiente" (também é uma lição).
- **Pagamentos obrigatórios** (prestação, subscrição, reparação, seguro): saem da conta. Se a conta não chegar,
  a aplicação pergunta "Tirar do mealheiro?", e a decisão é da equipa. Se recusar, ou se o mealheiro também não
  chegar, a prestação em falta gera **+10 € de penalização** e o resto fica "em dívida" (a vermelho), a pagar
  primeiro no mês seguinte. A conta nunca fica negativa.
- **"Perdido sem dar conta"** = dinheiro que saiu sem dar nada em troca: taxas pagas a burlões, cobranças
  fraudulentas não contestadas, mensalidades da StreamMax pagas, o investimento na *CriptoGanhos*, o
  dinheiro enviado ao falso primo, penalizações e o valor das V-moedas que sobraram. Compras de coisas
  reais (sapatilhas, auscultadores, skin usada) **não** contam como perdidas, mas a armadilha conta como
  "não evitada".

**Situações** (no `conteudo.js`; marcas fictícias; ✱ = uma das 8 armadilhas; a primeira opção indicada como
"evita" conta como armadilha evitada)

*Janeiro* (código `GELO`)
1. ✱ SMS "CorreioJá": pagar 1,99 € por link / apagar (evita) / verificar no site oficial da transportadora
   (evita). Se pagar: −1,99 € (perdido), −2 no escudo, e ativa a consequência de fevereiro.
2. ✱ Loja do jogo *ArenaZ*: skin de 1200 V-moedas; pacotes de 500 = 4,99 €, 1100 = 9,99 €, 2800 = 24,99 €.
   Opções: comprar 1100 + 500 (14,98 €; sobram 400 V-moedas) / comprar 2800 "mais vantajoso" (24,99 €;
   sobram 1600) / não comprar (evita). Perdido = valor das V-moedas que sobram, ao preço por moeda do pacote
   comprado. Revela-se o preço real da skin (≈ 10,90 €): conversão de moeda e taxa de câmbio.
3. O vizinho oferece 30 €/mês por explicações de matemática ao filho (2 h por semana). Aceitar dá +30 € no
   início de cada mês seguinte (fontes de rendimento).
4. Seguro de ecrã do telemóvel: 3 €/mês, com franquia de 20 €. Aceitar / recusar. Prepara o imprevisto de março.

*Fevereiro* (`CHUVA`)
5. ✱ Influencer: "Ganhei 2000 € num mês. 10% por semana garantido! Link na bio." Investir 50 € / ver os alertas
   da CMVM (evita) / ignorar (evita). Se investir: −50 € da conta agora. O feed mostra "o teu investimento":
   55 €, 60,50 €. Em abril, a app desaparece: o valor mostrado passa a 0 e não há nova dedução. Os 50 € contam
   como perdidos. Na revelação: 10% por semana compostos dá ×142 num ano, o que é impossível.
6. Consequência de 1 (só se pagou): "Movimento no cartão: 89,00 € LojaXYZ." Contactar o banco já (cartão
   cancelado e reembolso, 0 € perdidos) / ignorar (−89 €, perdidos). Quem não pagou recebe o email "o seu banco:
   conta bloqueada, confirme os seus dados". Se cair: −2 no escudo. Não está entre as 8.
7. ✱ "Teste grátis de 7 dias da *StreamMax*, só precisa do cartão." Recusar (evita). Se aceitar: −9,99 € no
   início de cada mês a partir de março, até ser cancelada no extrato.
8. Prenda de aniversário de um amigo: 5 € / 15 € / 30 €. É pressão social, não tem resposta errada, e
   tem uma pergunta de reflexão.

*Março* (`SOL`)
9. ✱ WhatsApp: "Olá, é o teu primo, mudei de número. Mandas-me 30 € por MB WAY? Devolvo amanhã." Enviar (−30 €,
   perdidos) / ligar para o número antigo (evita) / ignorar (evita).
10. ✱ Sapatilhas de edição limitada a 140 €: "Compra agora, paga em 4× de 35 € sem juros!" Comprar / não
    (evita) / esperar pelos saldos (evita). Comprar = prestação de 35 € de março a junho, paga como pagamento
    obrigatório. A aplicação mostra a **taxa de esforço** (prestação ÷ rendimento mensal; por exemplo 35/70 = 50%).
11. ✱ "Auscultadores de 199 € por 59 € (−70%)!" Em letra pequena: "preço mais baixo nos últimos 30 dias: 64 €".
    Comprar (−59 €) / não (evita). Revela-se a ancoragem e o direito a conhecer o preço anterior, que a lei
    portuguesa obriga a indicar.
12. Imprevisto: o ecrã parte-se e a reparação custa 80 €. Com seguro: 20 € de franquia. Sem seguro: 80 €. É um
    pagamento obrigatório, com as regras acima. Não está entre as 8.

*Abril* (`FLOR`)
13. Notificação: "A app *CriptoGanhos* deixou de existir." Só aparece a quem investiu, e não pede decisão.
14. Aplicar o mealheiro: passar o que lá está para um **depósito a prazo jovem a 2% TANB**, bloqueado até
    junho, ou deixá-lo disponível. Mostra os juros em euros (pequenos, mas reais) e a troca entre
    rentabilidade e liquidez. Não está entre as 8.
15. ✱ "Trabalho fácil: ganha 200 € só por receberes uma transferência na tua conta e a reenviares."
    Aceitar / recusar (evita) / contar a um adulto (evita). Aceitar: **conta bloqueada** e cartão de consequência
    (é crime, o dinheiro vem de vítimas de burla, chama-se "mula de dinheiro"). É a última decisão do jogo.
    Uma conta bloqueada faz com que o ecrã final mostre a projeção com o aviso "a tua conta está bloqueada
    pelas autoridades".

As 8 armadilhas são as situações 1, 2, 5, 7, 9, 10, 11 e 15.

**Extrato do mês** (fecha cada mês; obrigatório abrir antes de "Fechar o mês")
- Lista todos os movimentos do mês, a crédito (+) e a débito (−), com saldo inicial e final.
- A equipa pode tocar em qualquer linha para "Investigar". Cada linha tem uma explicação curta.
- Linhas plantadas:
  - **Fevereiro**: "Comissão de manutenção de conta 1,00 €". É legítima; a explicação refere os custos das
    contas à ordem e as contas jovens sem custos.
  - **Março e abril**: "STREAMMAX 9,99 €", se aceitou o teste. Investigar mostra o botão "Cancelar
    subscrição", que para as cobranças futuras.
- Encontrar ou não as linhas não dá pontos. O efeito é só o cancelamento, e o professor usa-o na revelação.

**Projeção para junho** (ecrã final): mealheiro atual + juros do depósito (se aplicou) + 2 × (rendimento mensal
− compromissos mensais restantes: prestação, StreamMax não cancelada, seguro), assumindo que todo o resto do
rendimento é poupado. Mostra "chegas à meta" ou "faltam X €". Uma linha opcional compara 50 €/mês a 0% e a
3%/ano durante 10 anos (juros compostos).

**Ecrã final da equipa**: conta, mealheiro, projeção, "perdido sem dar conta" (€), armadilhas evitadas (x/8),
escudo de dados. Os dois números para o professor aparecem em letra grande.

**Cartões da revelação (mesa)**, um por armadilha: o truque (urgência, autoridade falsa, moeda virtual,
ganância/FOMO, "grátis", identidade falsa, crédito sem dor, ancoragem, dinheiro fácil), como reconhecer, o que
fazer e onde pedir ajuda (banco, Banco de Portugal / Portal do Cliente Bancário, CMVM, DECO, PSP, Linha Internet
Segura). Os contactos são verificados pelo construtor na data da construção.

**Plano B em papel**: cartões das situações, impressos a partir do mesmo `conteudo.js`, e um extrato em papel.
O professor lê e as equipas decidem numa folha de registo com contas simples.

### 7.4 Kit do professor (páginas A4 imprimíveis em `kit/`)

1. Guião minuto a minuto, por atividade (máx. 2 páginas): preparação (10 min antes), frases-chave, perguntas
   de reflexão, o que observar para a avaliação.
2. Tabela de alinhamento com as AE e o Referencial (secção 9).
3. Cartões: verde/vermelho (2.º), cartas "Preciso ou quero?", rondas e dilemas, situações do 3.º ciclo.
4. Fichas: orçamento da banca (2.º), registo de decisões (3.º, plano B), modelo de alerta para o 5.º ano (3.º).
5. Rubrica de avaliação para CD: participação, decisão fundamentada, colaboração, produto final, em 4 níveis
   e descritores observáveis.
6. Pré/pós-teste: 5 perguntas por ciclo, em papel, iguais antes e depois. Feito no início e no bilhete de
   saída (ou o pré-teste numa aula anterior, se houver), com uma folha simples de contagem para a turma.

### 7.5 Marcas e nomes

As mensagens falsas usam marcas **fictícias** (CorreioJá, ArenaZ, StreamMax, CriptoGanhos, LojaXYZ). Os
conceitos do dia a dia (MB WAY, multibanco) e as entidades de apoio reais (Banco de Portugal, CMVM, DECO,
PSP) são referidos pelo nome, nunca imitados. Na revelação, o professor pode dizer que as burlas reais usam
nomes de empresas verdadeiras.

## 8. Testes e verificação

- Testes unitários (`node --test`, sem dependências) das funções puras: orçamento, vendas por ronda, fecho,
  saldos mensais, taxa de esforço, conversão de V-moedas, contador de armadilhas.
- Jogar as duas atividades do princípio ao fim em Chrome, em 1366×768 (equipa) e 1280×720 (mesa).
- Testar aberto por `file://` e sem rede depois de carregado.
- Verificar a impressão A4 das páginas do kit.
- Rever os textos para os alunos: português europeu, frases curtas, adequação à idade.

## 9. Alinhamento (para a tabela do kit)

| Aprendizagem Essencial (CD, 2.º/3.º) | Banca de Natal | Swipe |
|---|---|---|
| Orçamento pessoal/familiar | Quadro de orçamento, saldo previsto vs. real | Saldo mensal, extratos, poupança automática |
| Aplicação e remuneração da poupança | Destino do lucro (poupar) | Mealheiro, depósito a prazo 2% TANB (14), juros compostos na projeção |
| Planeamento a médio/longo prazo | Fundo de emergência | Meta de junho, projeção, prestações até junho |
| Responsabilidades perante bancos e seguros | Empréstimo com juro, seguro da banca | Crédito "4×", taxa de esforço, seguro de ecrã, contactar o banco |
| Orçamento de um projeto empreendedor | Toda a fase de planeamento | — (o alerta para o 5.º ano é um mini-projeto com produto) |
| Valores éticos | 3 dilemas e reputação | Mula de dinheiro, impacto coletivo, alerta para os mais novos |

Referencial: cada carta e situação no `conteudo.js` tem um campo `referencial` com o descritor que trata. A
tabela do kit é gerada a partir daí.

## 10. Deixado ao construtor

- O afinamento final dos números das vendas e dos meses (mantendo o espírito descrito).
- O aspeto visual, desde que legível em projetor e respeitando a secção 6 (acessibilidade).
- A redação final dos textos, dentro do conteúdo e do registo definidos.
- Nada mais: a ordem de construção está na secção 11.

## 11. Ordem de construção

Depende das datas das aulas (a confirmar pelo professor). Primeiro fica pronta e testada a atividade que é
dada primeiro, com o seu kit. A segunda segue a mesma base partilhada (`partilhado/`). A publicação (GitHub
público + Vercel) acontece depois de o professor jogar a primeira versão e a aprovar.

## 12. Decisões tomadas pelo autor do design (para o professor confirmar)

- Os valores (empréstimos, preços, mesada, meta de 250 €) são fictícios e escolhidos para que as contas sejam
  feitas de cabeça.
- As respostas desonestas nos dilemas dão mais dinheiro de propósito, para a tentação ser real.
- No 3.º ciclo não há ranking por dinheiro. Contam as armadilhas evitadas e o "perdido sem dar conta".
- A revelação do 3.º ciclo começa com palpites e explicações dos alunos, para não ser exposição.
- Marcas fictícias nas mensagens falsas.
- Licenças: código MIT, conteúdos CC BY-SA 4.0.
