# iPad, QR code, direto e "Aos 18" — Plano de implementação

> **Para quem executa:** SUB-SKILL: superpowers:executing-plans (nativo). Passos com caixas `- [ ]`.

**Objetivo:** as três atividades jogam-se com um iPad por aluno: o aluno entra por QR code e a mesa projetada vê os resultados em direto. Mais a nova atividade "Aos 18".

**Arquitetura:**
- Scripts clássicos sem build, como hoje.
- `partilhado/direto.js` tem a parte pura e testável em Node: assinatura ECDSA, agregação e protocolo sobre um transporte injetável (falso nos testes, Supabase Realtime no browser).
- `partilhado/aula-mesa.js` e `partilhado/aula-aluno.js` ligam o direto às mesas e aos ecrãs de jogo existentes, com o mínimo de alterações a `*/equipa.js`.

**Tecnologia:**
- HTML/CSS/JS ES5 + WebCrypto.
- `@supabase/supabase-js` (UMD) e `qrcode-generator` (MIT), copiados do npm para `partilhado/vendor/` com a versão fixada.
- Testes: `node --test`.

**Spec:** `docs/superpowers/specs/2026-12-08-ipad-direto-e-aos-18-design.md`

## Restrições globais

- PT-PT; sem dependências carregadas de CDNs; sem build.
- Nenhum nome de aluno na rede: só `id` aleatório, alcunha gerada e n.º da equipa.
- As mensagens da mesa são assinadas: ECDSA P-256, chave pública no QR (`&k=`).
- O estado do aluno é guardado por sessão (`lf-<atividade>-aluno-<código>`) e expira ao fim de 6 h.
- A versão atual (`*/equipa.html` e `*/mesa.html` por códigos) continua a funcionar: é o recurso.
- Alvos de toque ≥ 48 px; texto para a turma ≥ 28 px; nada depende de teclas.
- O `main` publica no Vercel. Integra-se no `main` no fim de cada tarefa que deixe o site a funcionar.

## Pontos a rever (não cobertos pelos testes)

1. Um aluno a voltar a ligar-se depois de a mesa recarregar: a mesa pede `pedido-resumo` e as contagens não podem duplicar.
2. Mensagens da mesa com assinatura inválida ou de outra sessão são ignoradas.
3. iPad do aluno na vertical com o teclado aberto: o botão de confirmar continua visível.
4. Dois professores com sessões em simultâneo não se misturam (canal por código).
5. Rede em baixo: passados 10 s o aluno vê o campo do código e continua a jogar.

---

### Tarefa 1: bibliotecas, configuração e página de teste de ligação

**Ficheiros:**
- Criar: `partilhado/vendor/supabase.js`, `partilhado/vendor/qrcode.js`, `partilhado/vendor/LICENCAS.md`.
- Criar: `partilhado/direto-config.js` (`LF_DIRETO_CONFIG = { url, chave }`, vazio até o professor colar os valores).
- Criar: `teste-ligacao.html`.

- [ ] Copiar os builds do npm (`npm pack`) e registar versão e licença.
- [ ] `teste-ligacao.html`:
  - liga-se ao canal `lf-teste` com Presence e mostra "N dispositivos ligados";
  - o botão "Enviar sinal" faz piscar os outros e mostra o tempo de ida e volta;
  - sem configuração, diz "Falta configurar o Supabase".
- [ ] Commit.

### Tarefa 2: `partilhado/direto.js` (núcleo testado)

**Produz:**
- `LF.direto.codigoSessao()`: 4 letras de `BCDFGHJKLMNPQRSTVWXZ`.
- `LF.direto.assinatura`: `gerar()`, `exportarPublica(par)`, `importarPublica(b64url)`, `assinar(par, obj)`, `verificar(pub, obj, assin)`, com JSON canónico (chaves por ordem).
- `LF.direto.transporteFalso()`: barramento em memória com `canal(nome)`, devolvendo `{ enviar, aoReceber, presenca }`.
- `LF.direto.transporteSupabase(config)`: a mesma interface.
- `LF.direto.mesa({ atividade, codigo, transporte, par, guardar, carregar })` → `{ alunos(), libertar(faseId, codigos), contagem(decisao), medias(campo), teste(momento), textos(), aprovar(id), terminar(), aoMudar(fn) }`.
- `LF.direto.aluno({ atividade, codigo, chavePublica, transporte, id })` → `{ entrar(alcunha, equipa), responder(decisao, valor), resumo(obj), teste(momento, certas), texto(t), libertado(codigo), fase(), ligado(), aoMudar(fn) }`.

**Testes (`testes/direto.test.js`):**
- uma assinatura válida verifica; com um campo alterado ou outra chave, falha;
- aluno entra → `mesa.alunos()` tem 1, com alcunha e equipa;
- duas respostas do mesmo aluno à mesma decisão contam 1 (a última);
- `contagem` por opção; `medias(campo)` por equipa;
- `libertar` chega ao aluno; mensagem forjada (assinada por outra chave) é ignorada;
- a mesa recarrega (`carregar`) → `pedido-resumo` → os alunos reenviam → sem duplicados;
- `teste('pre')` agrega acertos por pergunta;
- `fim` → o aluno fica "terminada" sem apagar o jogo.

### Tarefa 3: mesa por toque + QR + painel em direto

**Ficheiros:**
- Modificar: `partilhado/mesa-base.js`, `partilhado/estilo.css`, `*/mesa.html`.
- Criar: `partilhado/aula-mesa.js` (`LF.aulaMesa(ctx, opts)`), `partilhado/alcunhas.js`.

- [ ] Rodapé fixo com botões grandes: ◀ ▶ ⏱ QR 👥 📝.
- [ ] Deslizar o dedo muda de fase; as teclas continuam a funcionar.
- [ ] Notas fechadas por defeito, com o aviso "Estás a projetar"; fecham ao mudar de fase.
- [ ] Wake Lock.
- [ ] Sessão: código e par de chaves guardados na mesa; "Nova aula" gera outros.
- [ ] QR em ecrã inteiro com o endereço curto e o código.
- [ ] `LF.aulaMesa.painel(decisao, opcoes)`: barras, "x de y responderam" e botão "Revelar".
- [ ] `LF.aulaMesa.teste(perguntas)`: pré vs pós por pergunta.
- [ ] `LF.aulaMesa.mural()`: textos pendentes, botão "Aprovar" e mural projetado.
- [ ] CSS para iPad:
  - `dvh`, `touch-action: manipulation`, `overscroll-behavior: none`, margens seguras;
  - letra ≥ 16 px nos campos; manifesto web.
- [ ] Verificar no browser a 1180×820.

### Tarefa 4: ecrã do aluno comum

**Ficheiros:** criar `partilhado/aula-aluno.js` (`LF.aulaAluno`) e `partilhado/teste-quiz.js`.

- [ ] Ler `?s=` e `&k=`; sem eles, o modo é o de hoje.
- [ ] Ecrã de entrada:
  - alcunha gerada com o botão "Outra";
  - equipa 1–8 em botões;
  - depois, o pré-teste (`C.teste`, 5 perguntas).
- [ ] Indicador de ligação; "Espera pelo professor"; o campo do código aparece só sem rede há mais de 10 s.
- [ ] API para os jogos: `ativa`, `libertado(codigo)`, `responder`, `resumo`, `aoMudar`, `nomeEquipa()`.
- [ ] Pós-teste e texto final quando a mesa liberta a fase deles.
- [ ] Verificar a 820×1180 e a 1180×820.

### Tarefa 5: Swipe no novo formato

- `swipe/aluno.html`:
  - carrega `equipa.js` com `LF.aulaAluno`;
  - em `ecraCodigo`, se o mês estiver libertado, aparece só o botão "Começar <mês>";
  - envia `responder(sitId, opcaoId)` e `resumo({ conta, perdido, evitadas })`.
- `C.teste`: as 5 perguntas do Swipe que hoje estão em `kit/testes.html`.
- Alerta para o 5.º ano: formulário no iPad, enviado como texto, que vai para o mural.
- `swipe/mesa.js`:
  - fase inicial com QR e quem entrou;
  - cada mês liberta o código;
  - painel por armadilha; resultados automáticos (a tabela manual fica como recurso);
  - teste pré/pós e mural.
- Teste: `C.teste` tem 5 perguntas com `certa` válida.

### Tarefa 6: Banca no novo formato

Igual à tarefa 5:
- código de cada ronda; painel para produto, preço, empréstimo, seguro, dilemas e repartição;
- "Preciso ou quero?" passa a voto no iPad, com painel na mesa;
- regra de ouro no mural;
- `C.teste` com as 5 perguntas da Banca.

### Tarefa 7: "Aos 18" — conteúdo e lógica (TDD)

**Ficheiros:**
- Criar: `aos18/conteudo.js` (valores da spec 6.4, com fonte e data em comentário).
- Criar: `aos18/logica.js`.
- Criar: `testes/aos18.test.js`.

**Produz:**
- `recibo(bruto, { irsJovem })` → `{ bruto, ss, irs, liquido }`;
- `estadoInicial(caminho, opcoes, C)`;
- `orcamento(estado, distribuicao)`, que fecha a zero;
- `avancarMeses(estado, n)`;
- `imprevisto(estado, opcao, C)`;
- `credito({ montante, taeg, meses })` → `{ prestacao, mtic }`, `taxaEsforco`, `acimaDoMaximo(taeg, tipo, C)`;
- `finfluencer(estado, opcao, C)`;
- `maquinaDoTempo(poupancaMensal, idadeInicio, idades, taxa)`;
- `indicadores(estado)`.

**Testes com os valores da spec:**
- 920 → IRS 0, SS 101,20, líquido 818,80;
- 1 000 → 36,00 / 110,00 / 854,00;
- 1 100 → 76,30;
- 1 200 → 96,22;
- 1 400 → 144,07;
- com IRS Jovem, a retenção é 0;
- prestação e MTIC numa proposta de referência;
- 14,3% num carro usado não está acima do máximo, 16% está;
- a burla perde o valor investido;
- 50 €/mês dos 18 aos 40 vs dos 30 aos 40 a 3%.

### Tarefa 8: "Aos 18" — ecrãs

- `aos18/aluno.html` / `aluno.js`: caminho → mês 1 (recibo interativo, IRS Jovem, casa, orçamento com barras) → mês 3 → mês 6 → mês 12 → máquina do tempo → pós-teste → regra. Os "valores de cenário" aparecem assinalados.
- `aos18/mesa.html` / `mesa.js`, com as fases da spec 6.2:
  - gancho com palpites (barra) e revelação;
  - painéis em direto e teste;
  - mural; contactos úteis.
- `aos18/aos18.css` na linha visual das outras.

### Tarefa 9: guias, página inicial, README, manter acordado

- `*/guia.html`: guião, rubrica, alinhamento e "como começar em 3 passos".
- Retirar o `kit/` e as ligações para ele.
- `index.html`: três atividades; um botão "Começar a aula (projetar este ecrã)" e "Guia".
- README:
  - formato iPad e privacidade (Supabase Realtime, sem guardar dados);
  - como configurar o Supabase numa cópia.
- `vercel.json` com cron diário + `api/acordar.js`, que pede ao Supabase para não pausar.
- Verificar os valores "a confirmar" nas páginas oficiais com o browser.

### Tarefa 10: verificação final e publicação

- [ ] `npm test` todo verde.
- [ ] Browser: mesa 1180×820 + 3 separadores de aluno 820×1180, sessão completa de cada atividade.
- [ ] Revisão de todo o ramo por um revisor novo.
- [ ] Integrar no `main` e publicar; confirmar no site publicado.
