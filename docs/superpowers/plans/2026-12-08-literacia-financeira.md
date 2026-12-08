# Literacia Financeira (Banca de Natal + Swipe) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Dois sites estáticos de sala de aula (2.º ciclo "A Banca de Natal", 3.º ciclo "Swipe"), cada um com ecrã de mesa (projetor), ecrã de equipa (portátil) e kit imprimível, publicáveis no GitHub/Vercel e utilizáveis por `file://`.

**Architecture:** HTML/CSS/JS simples, sem build. A lógica de jogo são funções puras em `*/logica.js` (testadas em Node). O conteúdo editável está em `*/conteudo.js`. As páginas são finas: leem o conteúdo, chamam a lógica e guardam o estado em `localStorage`. A sincronização professor→equipas é feita por códigos de ronda.

**Tech Stack:** HTML5, CSS, JavaScript ES2019 em scripts clássicos (sem módulos ES), Node ≥ 18 `node --test` para testes, sem dependências npm.

**Spec:** `docs/superpowers/specs/2026-12-08-literacia-financeira-design.md`

## Global Constraints

- Sem frameworks, sem passo de compilação, sem CDN. Scripts clássicos `<script src>`; tem de funcionar aberto por `file://`.
- Cada `logica.js`/`conteudo.js`/`util.js` usa o padrão UMD mínimo: `(function (root) { … root.X = api; if (typeof module !== 'undefined') module.exports = api; })(typeof window !== 'undefined' ? window : globalThis);`
- Sem recolha de dados pessoais, sem cookies, sem analytics. Estado só em `localStorage` (chaves `lf-banca-equipa`, `lf-banca-mesa`, `lf-swipe-equipa`, `lf-swipe-mesa`).
- Português europeu em todo o texto. Dinheiro formatado `1,99 €` (vírgula decimal, espaço antes de €).
- Todo o dinheiro é arredondado ao cêntimo com `LF.arred` depois de cada operação.
- Acessibilidade: contraste AA; alvos ≥ 44 px; navegável por teclado; letra mínima de 28 px na mesa; a cor nunca é o único sinal.
- Ecrã de equipa legível a 1366×768; mesa legível a 1280×720 e 1024×768.
- Marcas fictícias nas mensagens falsas: CorreioJá, ArenaZ, StreamMax, CriptoGanhos, LojaXYZ. Entidades reais só como referência de ajuda.
- Nenhum resultado depende de aleatoriedade.
- Licenças: código MIT, conteúdos CC BY-SA 4.0.
- Ordem: base partilhada → Banca (Tasks 2–5) → Swipe (Tasks 6–10) → kit comum e publicação. Se o professor indicar que a aula do 3.º ciclo é primeiro, executar as Tasks 6–10 antes das 2–5 (não dependem umas das outras).

## Review Focus

1. `localStorage` indisponível (alguns browsers em `file://`, modo privado): a página funciona na mesma, com estado só em memória. Teste em Task 1.
2. Um código de ronda/mês introduzido duas vezes, ou um refresh a meio, nunca aplica a mesma ronda ou o mesmo mês duas vezes. Testes nas Tasks 2 e 6.
3. Códigos com minúsculas, acentos ou espaços (`" névé "`) são aceites. Um código errado mostra um erro amigável e não muda o estado. Testes nas Tasks 1, 2 e 6.
4. Valores fora dos limites no planeamento da banca (quantidade acima do orçamento, preço fora de 50–200%, 0 unidades) são corrigidos para o limite. Prejuízo e zero vendas mostram um fecho coerente. Teste na Task 2.
5. Vários pagamentos obrigatórios no mesmo mês com a conta insuficiente: a conta nunca fica negativa e a dívida passa para o mês seguinte. Teste na Task 6.

---

### Task 1: Base partilhada, página inicial e infraestrutura de testes

**Files:**
- Create: `partilhado/util.js`, `partilhado/estilo.css`, `index.html`, `package.json` (só `"scripts": {"test": "node --test testes/"}`, sem dependências), `.gitignore` (`node_modules/`, `.DS_Store`, `.vercel`)
- Test: `testes/util.test.js`

**Interfaces:**
- Produces (global `LF`):
  - `LF.arred(n: number) -> number`: arredonda ao cêntimo (`Math.round((n + Number.EPSILON) * 100) / 100`)
  - `LF.euros(n: number) -> string`: `1.99 → "1,99 €"`, `-3 → "−3,00 €"` (sinal U+2212), `1234.5 → "1234,50 €"` (sem separador de milhares)
  - `LF.normalizarCodigo(s: string) -> string`: maiúsculas, sem acentos (NFD + remover diacríticos), sem espaços
  - `LF.criarEstado(chave: string, inicial: object) -> {get(): object, set(obj): void, reset(): void, persistente: boolean}`: JSON em `localStorage`; se o acesso lançar exceção, usa memória com `persistente = false`; `get()` devolve uma cópia profunda
  - `LF.temporizador(el: HTMLElement, segundos: number) -> {iniciar(), pausar(), repor(segundos)}`: mostra `mm:ss`; aos 0 adiciona a classe `.terminou`
- CSS (`estilo.css`): tokens em `:root` (cores, espaçamentos); classes `.modo-mesa` (base de 28 px), `.cartao`, `.botao`, `.botao--primario`, `.indicador`, `.notas-professor` (escondidas por defeito; visíveis com `body.ver-notas`), `.aviso-erro`; `@media print` em A4 (margens de 15 mm, `.nao-imprimir` escondido, `.quebra` = `break-after: page`)

- [ ] **Step 1: Write the failing tests** em `testes/util.test.js`:
  - `arred(0.1 + 0.2) === 0.3`; `arred(1.005) === 1.01`
  - `euros(1.99) === "1,99 €"`; `euros(-3) === "−3,00 €"`; `euros(0) === "0,00 €"`
  - `normalizarCodigo(" névé ") === "NEVE"`; `normalizarCodigo("Estrela") === "ESTRELA"`
  - `criarEstado` sem `localStorage` global: `persistente === false`; `set({a:1})` e depois `get().a === 1`; alterar o objeto devolvido por `get()` não muda o estado; `reset()` volta ao inicial
- [ ] **Step 2:** Run `npm test`. Expected: FAIL (`LF` não definido).
- [ ] **Step 3:** Implement `partilhado/util.js` com as assinaturas acima.
- [ ] **Step 4:** Run `npm test`. Expected: PASS.
- [ ] **Step 5:** Create `estilo.css` e `index.html`. A página inicial tem título, duas cartas (Banca de Natal · 5.º–6.º; Swipe · 7.º–9.º), cada uma com os botões "Mesa do professor" e "Ecrã de equipa", e uma ligação para `kit/index.html`. Inclui a frase "Não recolhe dados: tudo fica neste computador."
- [ ] **Step 6:** Abrir `index.html` por `file://` no browser. Expected: carrega sem erros na consola e as ligações apontam para caminhos relativos.
- [ ] **Step 7: Commit** `feat: base partilhada, página inicial e testes`

### Task 2: Banca — conteúdo e lógica

**Files:**
- Create: `banca/conteudo.js`, `banca/logica.js`
- Test: `testes/banca.test.js`

**Interfaces:**
- Produces `BANCA_CONTEUDO` (global/module) com:
  - `produtos`: `[{id:'postais', nome:'Postais de Natal', custo:0.40, sugerido:1.00, atratividade:1.0}, {id:'pulseiras', …0.80, 2.00, 1.1}, {id:'bolachas', nome:'Bolachas decoradas (saco)', 1.00, 2.50, 1.2}, {id:'marcadores', nome:'Marcadores de livros', 0.30, 0.80, 0.9}]`
  - `emprestimos: [20, 30, 40]`, `juro: 0.10`, `decoracao: 3`, `seguro: 2`, `clientesBase: 12`, `defeitos: 3`, `custoCartaz: 1`
  - `precisoOuQuero`: as 10 cartas da spec §7.2, `{id, texto, resposta:'preciso'|'quero'|'depende', explicacao, referencial}`
  - `rondas`: `[{id:1, codigo:'NEVE', fatorEvento:1.2, evento, dilema:{pergunta, opcoes:[{id:'ficar'|'chamar', texto, feedback}]}}, {id:2, codigo:'VENTO', fatorEvento:1.0, …opções 'esconder'|'avisar'|'retirar'}, {id:3, codigo:'ESTRELA', fatorEvento:0.9, estrategias:['baixar','manter','cartaz'], dilema opções 'mentir'|'recusar'}]`, com os textos da spec
  - `reflexao`: 3 perguntas; `fases`: lista de fases da mesa `{id, titulo, minutos, notas}` com os tempos da spec §7.2
- Produces `BancaLogica`:
  - `devolver(emprestimo) -> number`: `arred(emprestimo * 1.10)`
  - `maxQuantidade(produto, emprestimo, seguro: boolean, fundo) -> int`: `floor((emprestimo − 3 − (seguro?2:0) − fundo) / custo)`, mínimo 0
  - `validarPlano(plano, conteudo) -> plano`: corrige quantidade para `[0, max]`, preço para `[0,5×sug, 2×sug]` arredondado a 0,10, fundo para `[0, emprestimo − 3 − seguro]`
  - `orcamentoPrevisto(plano, conteudo) -> {rendimento, fixas, variaveis, seguro, juro, saldoPrevisto}`: `saldoPrevisto = rendimento − fixas − variaveis − seguro − juro`, onde `rendimento = quantidade × preço`
  - `fatorPreco(preco, sugerido) -> number` (fórmula da spec)
  - `vendasRonda({stock, preco, sugerido, atratividade, reputacao, fatorEvento}) -> int` (fórmula da spec; `Math.round`, limitado a `[0, stock]`)
  - `estadoInicial(plano, conteudo) -> EstadoBanca`, onde `EstadoBanca = {plano, caixa, stock, preco, reputacao:3, penalizacaoFinal:0, rondasAplicadas:[], historico:[{ronda, vendidas, receita, notas:[]}]}` e `caixa = emprestimo − 3 − seguro − quantidade×custo` (o fundo continua na caixa)
  - `aplicarRonda(estado, ronda, escolhas, conteudo) -> EstadoBanca`: puro; se `ronda.id` já está em `rondasAplicadas`, devolve o estado sem alterações. Ordem: (1) efeitos do evento/estratégia, (2) dilema, (3) vendas normais com a reputação já atualizada. Reputação limitada a `[1,5]`
    - R1: `ficar` → caixa +3, rep −1; `chamar` → rep +1
    - R2: `danificados = floor(stock/4)` sai do stock; com seguro, caixa += danificados × custo; `escolhas.repor` (int) compra unidades ao custo, limitado a `floor(fundo/custo)` e à caixa; defeitos = `min(3, stock)` saem do stock e: `esconder` → receita += d×preço, rep −1; `avisar` → receita += d×preço×0,5, rep +1; `retirar` → nada
    - R3: `baixar` → preço ×0,8 arredondado a 0,10; `cartaz` → caixa −1, atratividade +0,2 só nesta ronda; `mentir` → fatorEvento ×1,2 e `penalizacaoFinal = 2`; `recusar` → rep +1
  - `fecho(estado) -> {caixa, devolver, lucro, reputacaoFinal}`: `lucro = caixa − devolver(emprestimo)`; `reputacaoFinal = max(1, reputacao − penalizacaoFinal)`
  - `repartir(lucro, pctDoar, pctPoupar) -> {doar, poupar, reinvestir}`: se lucro ≤ 0, tudo 0; reinvestir = lucro − doar − poupar (a soma dá sempre o lucro exato)
  - `tabelaVendasPapel(produto, conteudo) -> [{precoMin, precoMax, vendasPorRonda:[r1,r2,r3]}]`: para o plano B em papel, com reputação 3, faixas de 0,5×, 0,75×, 1×, 1,25×, 1,5× e 2× do sugerido e stock ilimitado

- [ ] **Step 1: Write the failing tests** em `testes/banca.test.js`, com o conteúdo real:
  - `devolver(20)=22`, `devolver(30)=33`, `devolver(40)=44`
  - `maxQuantidade(postais, 20, false, 0) === 42`
  - Exemplo da spec: plano postais, 20 €, 42 un., preço 1,00 €, sem seguro, fundo 0 → `estadoInicial().caixa === 0.20`; caixa forçada após vender 42 por 1 € → `fecho().lucro === 20.20`
  - `fatorPreco(1,1)=1`, `fatorPreco(0.5,1)=1.25`, `fatorPreco(2,1)=0.2`, `fatorPreco(1.5,1)=0.4`
  - `vendasRonda` nunca excede o stock e nunca é negativa
  - R2 com seguro: stock 40 → 10 danificados e caixa +10×custo; sem seguro, caixa igual
  - `aplicarRonda` com a mesma ronda duas vezes = mesmo estado (Review Focus 2)
  - Reputação nunca sai de `[1,5]`; com `mentir`, `fecho().reputacaoFinal` = reputação − 2 (mínimo 1)
  - `validarPlano` com quantidade 999 → max; preço 0,01 → 0,5×sugerido; quantidade −3 → 0 (Review Focus 4)
  - Plano com 0 unidades → lucro = caixa − devolver < 0 sem erros
  - `repartir(10, 0.5, 0.3)` → `{doar:5, poupar:3, reinvestir:2}`; `repartir(-4, …)` → tudo 0
- [ ] **Step 2:** Run `npm test`. Expected: FAIL.
- [ ] **Step 3:** Implement `banca/conteudo.js` (textos em PT-PT, curtos, registo de 10–12 anos; campo `referencial` em cada carta, ronda e dilema com o descritor do Referencial 2.º ciclo) e `banca/logica.js`.
- [ ] **Step 4:** Run `npm test`. Expected: PASS.
- [ ] **Step 5:** Afinação: escrever um teste `cenarioTipico` (postais, 30 €, quantidade máxima, preço sugerido, seguro, fundo 3 €, escolhas honestas). Esperado: vende entre 70% e 100% do stock nas 3 rondas e lucro > 0. Escrever outro com preço 2×: lucro < lucro do cenário típico. Ajustar só `clientesBase` se falhar.
- [ ] **Step 6: Commit** `feat(banca): conteúdo e lógica com testes`

### Task 3: Banca — ecrã de equipa

**Files:**
- Create: `banca/equipa.html`, `banca/equipa.js`
- Consumes: `LF.*`, `BANCA_CONTEUDO`, `BancaLogica.*`

**Interfaces:**
- Estado `lf-banca-equipa` = `{passo:'nome'|'planear'|'previsao'|'feira'|'fecho'|'final', nomeEquipa, plano, previsao:number|null, jogo:EstadoBanca|null, reparticao}`

- [ ] **Step 1:** Implement o fluxo de passos:
  - **nome** da equipa
  - **planear**: produto (4 cartas), empréstimo (3 botões, com "devolvem X €" e "o juro são Y €"), seguro (sim/não), fundo, quantidade (com máximo mostrado) e preço (passos de 0,10 €). Quadro de orçamento ao vivo, com o saldo **escondido** até preencherem a previsão
  - **previsao**: "Quanto acham que vão ganhar?" e depois revela o `saldoPrevisto`
  - **feira**: campo de código. Código certo → ecrã da ronda com evento, escolhas (repor/estratégia) e dilema. "Vender!" mostra vendidas, receita, stock e reputação em estrelas, mais o feedback do dilema. Código errado → `.aviso-erro` "Esse código não existe. Confirmem no quadro." sem mudar o estado. Código de ronda já jogada → "Já jogaram esta ronda"
  - **fecho**: "Dinheiro na caixa · Devolver ao banco · Fica". Prejuízo → texto explicativo e campo "O que fariam diferente?". Lucro → dois sliders (doar %, poupar %), com o reinvestir calculado
  - **final**: cartão com lucro, reputação, doado, previsão vs. real e os **3 números para o professor** em letra grande
- [ ] **Step 2:** Botão "Recomeçar" (com `confirm`) no rodapé. Se `persistente === false`, mostra o aviso discreto "Não feches esta página: o progresso não fica guardado".
- [ ] **Step 3:** Verificar no browser (1366×768): jogar o cenário típico do princípio ao fim. Fazer refresh a meio da ronda 2 e confirmar que retoma no mesmo passo. Introduzir `neve` em minúsculas. Expected: sem erros na consola e números iguais aos do teste `cenarioTipico`.
- [ ] **Step 4: Commit** `feat(banca): ecrã de equipa`

### Task 4: Banca — mesa do professor

**Files:**
- Create: `banca/mesa.html`, `banca/mesa.js`

**Interfaces:**
- Estado `lf-banca-mesa` = `{fase:number, cartaAtual:number, revelada:boolean, equipas:[{nome, lucro, reputacao, doado}]}`
- Teclas: `→`/`←` mudam de fase; `N` mostra/esconde as notas; `Espaço` revela a carta ou inicia/pausa o temporizador

- [ ] **Step 1:** Implement as fases a partir de `BANCA_CONTEUDO.fases`:
  - título
  - "Preciso ou quero?": carta a carta, com o botão "Revelar" (explicação e ícone ✔/✘/≈ além da cor)
  - planear (temporizador de 20 min e instruções)
  - rondas 1–3: carta do evento e código em letra enorme
  - fecho (temporizador)
  - resultados: tabela com 4–8 linhas editáveis (nome, lucro, reputação, doado), totais e frase "A turma doaria X €"
  - reflexão (3 perguntas, uma a uma)
  - fim
- [ ] **Step 2:** Cada fase tem `.notas-professor` com o texto de `fases[i].notas`.
- [ ] **Step 3:** Verificar a 1280×720 e a 1024×768: o texto não transborda e o código da ronda é legível do fundo da sala (≥ 120 px). Expected: as teclas funcionam e os totais batem certo com 3 equipas inventadas.
- [ ] **Step 4: Commit** `feat(banca): mesa do professor`

### Task 5: Banca — kit imprimível

**Files:**
- Create: `kit/index.html`, `kit/kit.js` (funções de render partilhadas: `renderCartoes(lista, campos)`), `kit/banca-guiao.html`, `kit/banca-cartoes.html`, `kit/banca-ficha.html`

- [ ] **Step 1:** `banca-guiao.html`: guião minuto a minuto (máx. 2 páginas A4). Inclui preparação 10 min antes, frases-chave por fase, as 3 perguntas de reflexão e o que observar para a rubrica. Os tempos vêm de `BANCA_CONTEUDO.fases`.
- [ ] **Step 2:** `banca-cartoes.html`: as 10 cartas "Preciso ou quero?", as 3 cartas de ronda, os 3 dilemas e os cartões verde/vermelho (com ✔/✘). 4 cartões por A4, com linhas de corte. Tudo gerado a partir de `conteudo.js`.
- [ ] **Step 3:** `banca-ficha.html`: ficha de orçamento em papel (a mesma estrutura do quadro do ecrã), tabela de vendas por faixa de preço por produto (`tabelaVendasPapel`) e registo de rondas/caixa/fecho.
- [ ] **Step 4:** Verificar a pré-visualização de impressão no Chrome (A4). Expected: nenhum cartão cortado entre páginas e elementos `.nao-imprimir` escondidos.
- [ ] **Step 5: Commit** `feat(banca): kit imprimível`

### Task 6: Swipe — conteúdo e lógica

**Files:**
- Create: `swipe/conteudo.js`, `swipe/logica.js`
- Test: `testes/swipe.test.js`

**Interfaces:**
- Produces `SWIPE_CONTEUDO`:
  - `inicio:{conta:20, mesada:40, explicacoes:30, meta:250}`, `penalizacao:10`, `seguroEcra:{mensal:3, franquia:20}`, `stream:9.99`, `prestacao:35`, `prestacoes:4`, `depositoTANB:0.02`
  - `meses:[{n:1, nome:'Janeiro', codigo:'GELO', situacoes:[1,2,3,4]}, {n:2,'Fevereiro','CHUVA',[5,6,7,8]}, {n:3,'Março','SOL',[9,10,11,12]}, {n:4,'Abril','FLOR',[13,14,15]}]`
  - `situacoes:[{id, app:'mensagens'|'feed'|'loja'|'banco'|'email', remetente, texto, armadilha:boolean, condicao?:string, opcoes:[{id, texto, evita?:true, efeitos:{conta?, mealheiro?, escudo?, perdido?, flags?}, feedback}], referencial}]`: as 15 situações da spec §7.3, com valores e opções exatamente como lá estão. As de lógica especial (2 skin, 6 consequência, 10 prestações, 12 reparação, 13 cripto, 14 depósito, 15 mula) têm `especial:'<id>'`
  - `vmoedas:{skin:1200, pacotes:[{moedas:500,preco:4.99},{moedas:1100,preco:9.99},{moedas:2800,preco:24.99}]}`
  - `revelacao`: 8 cartões `{situacaoId, truque, reconhecer, fazer, ajuda}`; `fases` da mesa com os tempos da spec
- Produces `SwipeLogica`:
  - `estadoInicial(c) -> EstadoSwipe`, onde `EstadoSwipe = {mes:0, mesesIniciados:[], conta:20, mealheiro:0, escudo:5, perdido:0, divida:0, respostas:{[sitId]:opcaoId}, flags:{pagouSMS, explicacoes, seguroEcra, cripto, stream:'nao'|'ativa'|'cancelada', prestacoesRestantes:0, deposito:false, bloqueada}, movimentos:[{id, mes, descricao, valor}], vmoedasSobra:0}`
  - `iniciarMes(estado, n, c) -> EstadoSwipe`: idempotente por `n`. Ordem: (1) créditos (mesada, explicações), (2) dívida anterior, (3) obrigatórios do mês (prestação se `prestacoesRestantes>0` e n≥4; StreamMax se ativa e n≥3; seguro de ecrã se aceite e n≥2), cada um via `pagarObrigatorio` com `usarMealheiro:false` (a pergunta ao aluno é só para as situações). Cada movimento fica em `movimentos`. No mês 2 inclui a linha "Comissão de manutenção de conta" −1,00 €
  - `transferirParaMealheiro(estado, valor) -> EstadoSwipe`: `min(valor, conta)`, valor ≥ 0
  - `pagarObrigatorio(estado, valor, descricao, {usarMealheiro:boolean, prestacao:boolean}) -> EstadoSwipe`: paga da conta; se falta e `usarMealheiro`, tira do mealheiro; o que ainda faltar vai para `divida`. Se `prestacao` e faltou, `divida += 10` e `perdido += 10`. `conta` e `mealheiro` nunca ficam < 0
  - `escolher(estado, sitId, opcaoId, c, opts?: {usarMealheiro:boolean}) -> EstadoSwipe`: idempotente por `sitId`; aplica `efeitos` e os handlers especiais:
    - skin (`comprarDois` 1100+500 = 14,98 €, sobra 400; `comprar2800` = 24,99 €, sobra 1600): `perdido += sobra × preçoMédioPorMoeda`
    - 6: `contactar` 0 € / `ignorar` −89 € perdido; quem não pagou recebe o email e `cair` dá escudo −2
    - 10 `comprar`: paga 35 € agora (obrigatório, `prestacao:true`) e `prestacoesRestantes = 3`
    - 12: 20 € com seguro, 80 € sem seguro, obrigatório com `opts.usarMealheiro`
    - 13: sem efeito monetário
    - 14 `depositar`: `deposito = true`
    - 15 `aceitar`: `bloqueada = true`
  - Opções voluntárias com custo > conta: `opcaoDisponivel(estado, sitId, opcaoId, c) -> boolean` devolve false
  - `situacoesDoMes(estado, n, c) -> Situacao[]`: filtra por `condicao` (`'pagouSMS'`, `'naoPagouSMS'`, `'cripto'`). A situação 6 tem variantes `6a` (consequência) e `6b` (email de phishing), ambas com `id` próprio
  - `investigar(estado, movimentoId) -> {explicacao:string, podeCancelar:boolean}`; `cancelarStream(estado) -> EstadoSwipe`
  - `armadilhasEvitadas(estado, c) -> int` (0–8): conta as situações ✱ cuja opção escolhida tem `evita:true`
  - `precoRealSkin(c) -> number`: `arred(1200 × 9,99 / 1100) = 10.90`
  - `taxaEsforco(prestacao, rendimentoMensal) -> number`
  - `jurosDeposito(valor, taxa=0.02, meses=2) -> number`: `arred(valor × taxa × meses / 12)`
  - `projecaoJunho(estado, c) -> {valor, atingeMeta:boolean, falta:number}`: `mealheiro + (deposito ? jurosDeposito(mealheiro) : 0) + 2 × max(0, rendimentoMensal − compromissosMensais)`, onde os compromissos são a prestação (se ainda há prestações), a StreamMax ativa e o seguro de ecrã; com dívida, subtrai-se a dívida
  - `poupancaComposta(mensal, taxaAnual, anos) -> number`: capitalização mensal

- [ ] **Step 1: Write the failing tests** em `testes/swipe.test.js`:
  - `estadoInicial`: conta 20, escudo 5
  - `iniciarMes(…,1)` → conta 60; repetido → conta 60 (Review Focus 2)
  - Pagar o SMS → conta −1,99, `perdido` 1,99, escudo 3; `armadilhasEvitadas` não conta a 1
  - Skin: `comprarDois` → perdido ≈ 3,75 (400 × 14,98/1600); `comprar2800` → ≈ 14,28; `precoRealSkin` = 10,90
  - Cripto: investir → conta −50 e perdido 50; a situação 13 não desconta de novo
  - StreamMax aceite: `iniciarMes(3)` desconta 9,99; depois de `cancelarStream`, `iniciarMes(4)` não desconta
  - Sapatilhas: a prestação de março sai na compra e `iniciarMes(4)` desconta 35; `taxaEsforco(35, 70) === 0.5`
  - Review Focus 5: conta 5 €, reparação de 80 € sem seguro com `usarMealheiro:false` e prestação de 35 € no mês seguinte → conta 0, `divida > 0`, penalização +10, nunca negativo
  - Opção voluntária de 59 € com conta 40 € → `opcaoDisponivel === false`
  - Escolher todas as opções "evita" → `armadilhasEvitadas === 8` e `perdido === 0`
  - `poupancaComposta(50, 0, 10) === 6000`; `poupancaComposta(50, 0.03, 10)` entre 6980 e 7000
  - `projecaoJunho` de um jogador poupado (explicações e transferências) → `atingeMeta === true`; de um jogador com tudo comprado → `false` e `falta > 0`
  - Mula aceite → `flags.bloqueada === true`
- [ ] **Step 2:** Run `npm test`. Expected: FAIL.
- [ ] **Step 3:** Implement `swipe/conteudo.js` (textos de mensagens realistas para 13–15 anos, PT-PT, curtos; `referencial` em cada situação com o descritor do 3.º ciclo) e `swipe/logica.js`.
- [ ] **Step 4:** Run `npm test`. Expected: PASS.
- [ ] **Step 5: Commit** `feat(swipe): conteúdo e lógica com testes`

### Task 7: Swipe — telemóvel simulado (ecrã de equipa)

**Files:**
- Create: `swipe/equipa.html`, `swipe/equipa.js`, `swipe/telemovel.css`

**Interfaces:**
- Estado `lf-swipe-equipa` = `{passo:'nome'|'codigo'|'inicioMes'|'situacao'|'extrato'|'final', nomeEquipa, jogo:EstadoSwipe, mesAtual, indiceSituacao, linhasInvestigadas:[]}`

- [ ] **Step 1:** Moldura de telemóvel centrada (máx. 420 px de largura e 100% de altura útil a 768 px) com barra de estado. O topo fixo tem os 3 indicadores: conta, barra do mealheiro até 250 € e escudo 0–5 com ícones.
- [ ] **Step 2:** Fluxo:
  - **código** do mês (erro amigável como na banca)
  - **inicioMes**: notificação "Recebeste a mesada", lista de pagamentos automáticos e slider de poupança automática (0 até à conta)
  - **situacao**: as situações chegam uma a uma como notificação; ao tocar abre na app respetiva (bolhas de mensagem, post do feed, loja com pacotes, email). Botões de opção (desativados com "Saldo insuficiente" quando `opcaoDisponivel` é false). Pagamento obrigatório com conta insuficiente → diálogo "Tirar do mealheiro?". Depois da escolha, feedback curto **sem** revelar se era armadilha (a revelação é na mesa)
  - **extrato**: tabela de movimentos do mês (+/−, saldo inicial e final). Tocar numa linha → explicação; na StreamMax aparece o botão "Cancelar subscrição". "Fechar o mês" só fica ativo depois de abrir o extrato
  - **final**: conta, mealheiro, projeção ("chegas à meta"/"faltam X €"), comparação dos juros compostos e os 2 números para o professor (perdido, evitadas x/8) em letra grande. Com `bloqueada`, mostra o aviso da spec
- [ ] **Step 3:** Verificar no browser a 1366×768 dois percursos: "cai em tudo" e "evita tudo". Expected: os números finais coincidem com os testes da Task 6 (perdido 0 e 8/8 no segundo), há refresh a meio de um mês sem duplicar e não há erros na consola.
- [ ] **Step 4: Commit** `feat(swipe): telemóvel simulado`

### Task 8: Swipe — mesa do professor

**Files:**
- Create: `swipe/mesa.html`, `swipe/mesa.js`

**Interfaces:**
- Estado `lf-swipe-mesa` = `{fase, equipas:[{nome, perdido, evitadas}], cartaoRevelacao:number, palpiteMostrado:boolean}`; teclas iguais à mesa da banca

- [ ] **Step 1:** Fases:
  - gancho: telemóvel grande com o SMS CorreioJá, botão "Votação" (temporizador de 30 s) e "Revelar" (como reconhecer)
  - personagem e meta
  - meses 1–4: código enorme e temporizador de 10 min
  - resultados: tabela de 4–8 equipas, totais "a turma perdeu X € sem dar conta" e média de armadilhas evitadas
  - revelação: para cada um dos 8 cartões, primeiro o ecrã "Quantas equipas caíram?" e "Quem a evitou explica a pista", depois o cartão (truque, reconhecer, fazer, ajuda)
  - contra-ataque (temporizador de 20 min e instruções)
  - bilhete de saída
  - fim
- [ ] **Step 2:** Notas do professor por fase.
- [ ] **Step 3:** Verificar a 1280×720 e 1024×768. Expected: os totais batem certo com 3 equipas inventadas e os cartões são legíveis.
- [ ] **Step 4: Commit** `feat(swipe): mesa do professor`

### Task 9: Swipe — kit imprimível

**Files:**
- Create: `kit/swipe-guiao.html`, `kit/swipe-cartoes.html`, `kit/swipe-alerta.html`
- Consumes: `kit/kit.js` (`renderCartoes`) e `SWIPE_CONTEUDO`

- [ ] **Step 1:** `swipe-guiao.html`: guião minuto a minuto (máx. 2 páginas), com preparação, frases-chave, condução da revelação e o que observar.
- [ ] **Step 2:** `swipe-cartoes.html`: as 15 situações como cartões (plano B), um extrato em papel por mês e uma folha de registo de decisões com colunas conta/mealheiro/perdido.
- [ ] **Step 3:** `swipe-alerta.html`: modelo A4 "Alerta para o 5.º ano" (armadilha, como reconhecer, o que fazer, frase-chave e espaço para desenho).
- [ ] **Step 4:** Verificar a pré-visualização de impressão A4. Expected: sem cortes.
- [ ] **Step 5: Commit** `feat(swipe): kit imprimível`

### Task 10: Kit comum (rubrica, testes, alinhamento), README e licença

**Files:**
- Create: `kit/rubrica.html`, `kit/testes.html`, `kit/alinhamento.html`, `README.md`, `LICENSE`, `LICENSE-CONTEUDOS.md`
- Modify: `kit/index.html` (ligações para tudo)

- [ ] **Step 1:** `rubrica.html`: 4 critérios (participação, decisão fundamentada, colaboração, produto final) × 4 níveis, com descritores observáveis. Uma versão por ciclo (o produto final é o cartaz de regras de ouro na banca e o alerta no swipe).
- [ ] **Step 2:** `testes.html`: pré/pós-teste de 5 perguntas de escolha múltipla por ciclo e folha de contagem (n.º de acertos por pergunta, antes/depois).
  - 2.º ciclo: preciso vs. quero; saldo; juro; seguro; honestidade.
  - 3.º ciclo: SMS falso; custo real de moeda virtual; taxa de esforço; "rendimento garantido"; mula de dinheiro.
- [ ] **Step 3:** `alinhamento.html`: a tabela da spec §9 (texto fixo) e, abaixo, uma lista gerada a partir dos campos `referencial` de ambos os `conteudo.js` (descritor → onde é tratado).
- [ ] **Step 4:** `README.md` para professores: o que é, como usar numa aula (3 passos), como funciona sem internet (descarregar ZIP e abrir `index.html`), como alterar valores (`conteudo.js`, com exemplo), como publicar a sua cópia (fork → Vercel), privacidade, licenças e referências oficiais (ENEC, AE, Referencial).
- [ ] **Step 5:** `LICENSE` (MIT) e `LICENSE-CONTEUDOS.md` (CC BY-SA 4.0). Rodapé em todas as páginas com a licença.
- [ ] **Step 6:** Verificar os contactos de ajuda da revelação (Banco de Portugal / Portal do Cliente Bancário, CMVM, DECO, PSP, Linha Internet Segura) nos sites oficiais e corrigir no `conteudo.js` se for preciso.
- [ ] **Step 7: Commit** `docs: kit comum, README e licenças`

### Task 11: Verificação final e publicação

- [ ] **Step 1:** Run `npm test`. Expected: todos PASS.
- [ ] **Step 2:** Percorrer as duas atividades completas no browser (mesa a 1280×720 e equipa a 1366×768), incluindo por `file://` e com a rede desligada depois de carregar. Expected: sem erros na consola.
- [ ] **Step 3:** Revisão de texto PT-PT de todos os ecrãs de aluno (frases curtas, sem anglicismos desnecessários, registo adequado a cada ciclo).
- [ ] **Step 4:** **Pedir confirmação ao professor** antes de criar o repositório público no GitHub e o projeto na Vercel. Só depois de um "sim": `gh repo create` (público), push, ligar à Vercel como site estático sem build e confirmar que o URL de produção carrega as duas atividades.
