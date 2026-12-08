# iPad, QR code e direto + "Aos 18" (secundário) — Design

Data: 2026-12-08. Complementa `2026-12-08-literacia-financeira-design.md` (as atividades da Banca e do Swipe continuam a valer como estão desenhadas; muda a forma como se jogam).

## 1. Intenção

O professor quer usar as três atividades nas aulas do fim do 1.º período (esta semana e a próxima), numa sala onde **o professor e cada aluno têm um iPad 10**:

- O professor projeta o próprio iPad. **Um só ecrã** para o professor: não há segundo monitor nem portátil.
- Os alunos entram **lendo um QR code no projetor** e abrem no seu iPad um ecrã diferente, o do aluno.
- **Nada para imprimir.**
- Tudo otimizado para iPad 10 (Safari, iPadOS).
- Faltava a atividade do **secundário**: o professor escolheu o conceito **"Aos 18"**.

Respostas do professor (8 dez):
- um iPad por aluno;
- cada aluno joga no seu iPad, sentado em equipa, e a equipa discute antes de cada decisão; a equipa conta pela média;
- os resultados aparecem **em direto** no projetor;
- a mudança aplica-se **às três** atividades;
- as aulas são **de 9 a 15 de dezembro**, dadas por **vários professores**: cada um escolhe uma atividade e um dos dias. Qualquer das três pode ser usada logo a 9;
- projeto Supabase novo, só para isto, criado na conta do professor que pediu o trabalho.

## 2. Objetivos, não-objetivos, anti-objetivos

**Objetivos**
- Entrar numa atividade em menos de 1 minuto: ler o QR, escolher alcunha e equipa, jogar.
- O projetor mostra em direto: quem entrou, a distribuição das escolhas da turma em cada decisão, a média por equipa, pré/pós-teste contados automaticamente.
- O professor controla tudo por toque no iPad projetado.
- "Aos 18" com números reais de Portugal em 2026, com fonte, editáveis em `aos18/conteudo.js`.

**Não-objetivos**
- Contas de utilizador, histórico entre aulas, notas por aluno guardadas num servidor.
- Funcionar sem internet (o QR aponta para o site publicado). Há só um modo de recurso (ver 4.6).
- Suporte a telemóveis e portáteis como alvo principal (devem continuar a funcionar, sem otimização específica).

**Anti-objetivos (falha mesmo que "funcione")**
- Nomes reais de alunos a passar pela rede ou a aparecer no projetor.
- Texto livre de um aluno projetado sem o professor o aprovar.
- Uma aula parada porque a rede falhou num iPad ou o serviço em direto está em baixo.
- Notas do professor visíveis no projetor sem o professor as abrir.
- Algo para imprimir.

## 3. Restrições

- iPad 10 (10,9", 820×1180 pontos CSS na vertical, 1180×820 na horizontal), Safari em iPadOS recente. O iPad do professor fica na horizontal e é espelhado (AirPlay ou cabo) para o projetor.
- Sem teclado físico: nada pode depender de teclas (hoje a mesa usa →, ←, Espaço e N).
- Site estático no Vercel, a partir do GitHub (como hoje). Sem passo de build.
- Português europeu; alunos menores: nenhum dado pessoal guardado fora do iPad.
- Prazo: a primeira aula pode ser a 9 de dezembro (amanhã). As três atividades têm de estar prontas o mais cedo possível, por esta ordem: plataforma, Swipe, Banca, "Aos 18".
- Quem dá a aula não é necessariamente quem preparou o site: tudo tem de se perceber sem explicação (ver 4.11).

## 4. Plataforma comum (iPad + direto)

### 4.1 Abordagens para o direto (decisão do autor do design)

| Abordagem | A favor | Contra |
|---|---|---|
| **Supabase Realtime (Broadcast + Presence), sem tabelas** — escolhida | Mensagens empurradas em tempo real por WebSocket; nada guardado no servidor; plano gratuito chega (200 ligações em simultâneo); a conta Supabase do professor já está ligada | Projetos gratuitos pausam ao fim de 7 dias sem atividade → precisa de um "manter acordado" diário |
| Funções Vercel + Redis (Upstash), com consultas periódicas | Tudo no Vercel | Muitos pedidos por aula (~50 000); o limite gratuito do Redis dá poucas aulas por mês; atraso de segundos |
| Cloudflare Durable Objects | Tecnicamente ideal | Mudar de alojamento e criar outra conta a uma semana da aula |

### 4.2 Sessão

- No iPad do professor, a mesa cria uma **sessão** com um código de 4 letras (sem letras ambíguas, ex. `KTRM`).
- Canal Realtime: `lf:<atividade>:<código>`.
- O **QR code** aponta para `https://<site>/<atividade>/aluno.html?s=<código>`. Por baixo do QR aparecem o endereço curto e o código, para quem preferir escrever.
- O QR é gerado no próprio browser, sem serviços externos: biblioteca `qrcode-generator` (MIT), copiada do npm para `partilhado/vendor/` com a versão fixada.
- O cliente Realtime é o `@supabase/supabase-js` oficial (build UMD), também copiado do npm para `partilhado/vendor/`, versão fixada. Nada é carregado de CDNs.
- O botão do QR fica sempre à mão na mesa (alunos atrasados).

### 4.3 Aluno

- Ao entrar: escolhe uma **alcunha gerada** (ex. "Lince Azul"; pode pedir outra) e o **número da equipa** (1–8). Nunca escreve o nome.
- O estado do jogo de cada aluno vive no seu iPad (`localStorage`, como hoje). Recarregar a página não perde nada.
- O ecrã do aluno avança quando a mesa liberta a fase seguinte (mensagem da mesa). Enquanto espera, mostra "Espera pelo professor" e o que a equipa pode discutir.

### 4.4 Mensagens (o iPad do professor é o centro)

- Aluno → mesa: `entrar {id, alcunha, equipa}`, `resposta {id, decisao, valor}`, `resumo {id, indicadores}` (depois de cada decisão), `teste {id, momento: 'pre'|'pos', certas: [..]}`, `texto {id, texto}` (produto final).
- Mesa → alunos: `fase {fase, libertadas}`, `pedido-resumo` (quando a mesa recarrega), `texto-aprovado {id}`, `fim`.
- Presence mostra quem está ligado. Quem volta a ligar-se reenvia `entrar` e o último `resumo`; a mesa reenvia `fase`.
- `id` é aleatório, gerado no iPad do aluno. A mesa guarda as respostas no seu próprio `localStorage`. **Nada fica no servidor.**
- No fim, "Terminar sessão" envia `fim`. Os iPads dos alunos mostram "Sessão terminada" e não apagam nada sozinhos por causa de uma mensagem (ver abaixo).
- **Só a mesa manda** (decisão do autor do design, depois da revisão): ao criar a sessão, a mesa gera um par de chaves ECDSA P-256 (WebCrypto). A chave pública vai no URL do QR (`&k=…`). As mensagens da mesa (`fase`, `texto-aprovado`, `fim`, `pedido-resumo`) são assinadas e os alunos ignoram as que não verificam. Um aluno que leia o código da página não consegue fazer-se passar pela mesa.
- **iPads partilhados entre turmas:** o estado do aluno fica guardado com o código da sessão e expira ao fim de 6 horas. Um QR de outra sessão começa um jogo novo.

### 4.5 Mesa (iPad do professor, projetado)

- Barra inferior fixa com botões grandes: ◀ fase anterior, ▶ fase seguinte, ⏱ temporizador, QR, 👥 quem está ligado (n.º), 📝 notas.
- Os gestos de deslizar também mudam de fase. As teclas continuam a funcionar se houver teclado.
- **Notas do professor** fechadas por defeito. Abrem num painel com o aviso "Estás a projetar", e fecham-se sozinhas ao mudar de fase.
- Em cada decisão: gráfico de barras em direto ("Turma: 12 escolheram A, 7 B…"), o contador "19 de 24 já responderam" e as médias por equipa. O gráfico fica tapado até o professor tocar "Revelar", para não influenciar quem ainda não respondeu.
- A tabela de resultados escrita à mão (`LF.tabelaEquipas`) dá lugar aos resultados automáticos; mantém-se só como recurso (4.6).
- **Screen Wake Lock** ativo para o iPad não adormecer durante a aula.

### 4.6 Se a rede falhar

- A mesa mostra sempre também o **código da fase** (como hoje). Se o aluno estiver sem ligação há mais de 10 s, o ecrã dele mostra um campo "Código do quadro" e avança com o código. É o mecanismo atual, que se mantém.
- Indicador discreto de ligação em cada ecrã: verde = ligado, amarelo = a ligar.
- Se o serviço em direto estiver em baixo, a aula decorre na mesma: os alunos jogam com códigos e o professor recolhe as médias de cada equipa com a tabela manual.

### 4.7 Otimização iPad

- Alvos de toque ≥ 48 px; nada depende de "hover"; `touch-action: manipulation` (sem zoom com duplo toque).
- Campos com letra ≥ 16 px (o Safari não faz zoom); o teclado do ecrã não pode tapar o campo ativo nem o botão de confirmar.
- Usar `dvh` em vez de `vh`; `viewport-fit=cover` com margens seguras; `overscroll-behavior: none`, para não recarregar a página sem querer ao puxar.
- Mesa desenhada para 1180×820 na horizontal; no projetor, letra mínima de 28 px nos textos para a turma.
- Ecrã do aluno a funcionar na vertical e na horizontal.
- Manifesto web e ícones: o professor pode pôr a mesa no ecrã principal.
- Testar no simulador de tamanho e, antes da primeira aula, num iPad real (o professor).

### 4.8 Teste de ligação na escola

A primeira coisa a publicar é uma página `teste-ligacao.html`. O professor abre-a no seu iPad e num iPad de aluno, na rede da escola, e vê se as mensagens em direto passam. Se a rede da escola bloquear o serviço, isso fica a saber-se dias antes da aula e não na aula.

### 4.9 Configuração e manutenção

- `partilhado/direto-config.js` com o URL do projeto Supabase e a chave pública ("anon"). Esta chave é pública por natureza; só dá acesso a canais Realtime, porque não há tabelas.
- Projeto Supabase na região da UE (Frankfurt).
- "Manter acordado": tarefa diária (cron do Vercel ou GitHub Actions) que faz um pedido ao projeto, para não pausar.
- O README explica como criar o projeto Supabase gratuito numa cópia (fork) e onde pôr as duas chaves.

### 4.10 O que sai e o que entra no lugar

| Hoje | Passa a ser |
|---|---|
| Kit imprimível (`kit/`): guiões, cartões, fichas, folha de registo, plano B em papel, modelo de alerta, pré/pós-teste, rubrica | **Guia do professor** digital por atividade, para ler no iPad antes da aula (guião minuto a minuto, rubrica, alinhamento curricular). Pré/pós-teste e produto final passam para o iPad do aluno, com resultados na mesa. Sem plano B em papel. |
| Ecrã de equipa (portátil por equipa) | Ecrã do aluno (iPad por aluno) |
| Mesa com teclas | Mesa por toque |
| Tabela de resultados escrita à mão | Resultados automáticos (a tabela fica como recurso) |

### 4.11 Para professores que nunca viram o site

- A página inicial tem, para cada atividade, um só botão grande: "Começar a aula (projetar este ecrã)".
- A primeira fase da mesa explica em 3 passos o que o professor faz: projetar, mostrar o QR, tocar ▶.
- O Guia do professor de cada atividade lê-se em 10 minutos no iPad.
- Várias turmas podem jogar ao mesmo tempo: cada mesa tem o seu código de sessão.

### 4.12 Até a nova versão estar publicada

A versão atual já abre no Safari do iPad: a mesa muda de fase com os botões do topo e o ecrã de equipa funciona por toque. Um professor com aula antes de a nova versão estar pronta pode usar a versão atual, com um iPad por equipa a abrir o ecrã de equipa pelo endereço escrito no quadro. Não há QR nem direto, e os resultados escrevem-se à mão na última fase.

## 5. Banca de Natal e Swipe no novo formato

A lógica (`banca/logica.js`, `swipe/logica.js`) e o conteúdo mantêm-se. Muda:

- Cada aluno tem a sua banca, ou o seu telemóvel simulado, no seu iPad. A equipa discute e cada um decide.
- A mesa mostra em direto as escolhas da turma nos momentos-chave:
  - **Banca:** produto, preço, empréstimo, seguro, cada dilema, repartição do lucro.
  - **Swipe:** cada armadilha (caiu / evitou) e o palpite inicial.
- **Pré/pós-teste:** as mesmas 5 perguntas de hoje, no início e no fim, no iPad. A mesa mostra os acertos antes e depois, por pergunta.
- **Produto final:**
  - **Banca:** a "regra de ouro do dinheiro", escrita no iPad.
  - **Swipe:** o alerta para o 5.º ano, preenchido no iPad com os mesmos campos do modelo atual.
  - Os textos chegam à mesa; o professor aprova antes de projetar e mostra-os num mural.
- As fases da mesa continuam em `C.fases`. Os códigos das fases continuam a existir, como recurso.

## 6. "Aos 18" — secundário (90 min)

### 6.1 Ideia

Cada aluno vive **o primeiro ano depois do 12.º ano** e escolhe um caminho:

- **Trabalhar:** contrato a 1 000 € brutos, ou estágio INICIAR (nível 4) a 913,12 €.
- **Estudar:** licenciatura longe de casa, com bolsa, complemento de alojamento, trabalho a tempo parcial ao fim de semana e ajuda da família (valores de cenário, ver 6.4).

**Caminho "Estudar" (decisões do autor do design):**
- Também tem recibo de vencimento: o do trabalho a tempo parcial ao fim de semana (valor de cenário). Desconta 11% para a SS e, por ser abaixo de 920 €, não tem retenção de IRS. A decisão "pedir IRS Jovem" aparece só no caminho Trabalhar.
- Paga a propina (697 €/ano, em 10 prestações de 69,70 €) do orçamento mensal.
- Recebe a bolsa (mensalizada) e o complemento de alojamento.
- Vive longe de casa: escolhe entre quarto em Lisboa, Porto ou Coimbra, ou residência universitária (valor de cenário). "Em casa dos pais" só existe no caminho Trabalhar.
- Os dois caminhos usam os mesmos ecrãs; muda o conteúdo dos rendimentos e das despesas fixas.

O ano passa em **4 momentos**: mês 1, 3, 6 e 12. O orçamento mensal repete-se entre momentos. No fim, uma **máquina do tempo** projeta as escolhas até aos 30 e aos 40 anos.

Referencial de Educação Financeira, secundário: rendimento bruto e líquido; orçamento; fundo de emergência; TAEG e MTIC, comparar propostas, taxa de esforço; juro composto; risco e rendimento; prevenção de fraude e entidades autorizadas; reclamações e reguladores. ENEC 2025: Literacia Financeira e Empreendedorismo é obrigatória no 10.º, 11.º e 12.º anos.

### 6.2 Momentos e tempos

| Min | Fase (mesa) | No iPad do aluno | No projetor |
|---|---|---|---|
| 0–5 | Entrar + pré-teste | QR, alcunha, equipa; 5 perguntas | Quem entrou; acertos do pré-teste |
| 5–12 | Gancho | Dois palpites com barra: "Com o salário mínimo (920 €), quanto recebes por mês?" e "Quanto custa um quarto em Lisboa?" | Distribuição dos palpites; revelar: 818,80 € e 602 € |
| 12–15 | O teu caminho | Escolher Trabalhar ou Estudar (e o contrato ou o estágio) | Quantos em cada caminho |
| 15–30 | Mês 1 — O recibo e a casa | (1) Recibo de vencimento interativo: completar SS 11% e retenção de IRS; decisão **pedir IRS Jovem** (no 1.º ano a retenção é 0). (2) Onde viver: quarto em Lisboa 602 €, Porto 479 €, Coimbra 335 €, ou em casa dos pais com contribuição. (3) Orçamento mensal com barras: casa, transportes, alimentação, telemóvel, lazer, **poupança**; tem de fechar a zero | % que pediu IRS Jovem; poupança média por equipa; onde vivem |
| 30–40 | Mês 3 — O imprevisto | O portátil avaria: 400 €. Pagar com o fundo de emergência, com o cartão de crédito (TAEG 18,5%, pagando o mínimo), com crédito pessoal (15%), ou pedir à família. Ver o custo de cada opção | Distribuição das escolhas; quanto a turma pagou em juros |
| 40–52 | Mês 6 — A proposta de crédito | Carro usado ou telemóvel topo de gama "sem entrada": duas propostas com prestação, prazo, TAEG e MTIC; a taxa de esforço aparece calculada. Uma das propostas tem TAEG **acima do máximo legal** (14,3% para carro usado): é sinal de alerta. Opções: proposta A, proposta B, juntar dinheiro e comprar depois, não comprar | Escolhas; quantos detetaram a TAEG ilegal |
| 52–62 | Mês 12 — O finfluencer | "Cripto X: 20% por mês, GARANTIDO", com contagem decrescente. Opções: investir 500 €; verificar primeiro na lista da CMVM (o ecrã mostra "não autorizado"); pôr 50 €/mês num fundo autorizado de baixo custo; não fazer nada | Quantos verificaram; perdas em burlas |
| 62–72 | Máquina do tempo | Projeção aos 30 e 40 anos: poupança mensal com juro composto (taxa de cenário, dita como hipótese), dívidas e perdas | "Começar a poupar 50 €/mês aos 18 vs aos 30" e a média da turma |
| 72–85 | Fecho | Pós-teste (5 perguntas) e "Uma regra para o meu eu de 18 anos" (texto curto) | Pré vs pós por pergunta; mural de regras aprovadas |
| 85–90 | Saída | — | Contactos úteis: Portal do Cliente Bancário, CMVM, DECO, Livro de Reclamações |

### 6.3 Indicadores do aluno (iguais em todos os ecrãs)

Saldo da conta, fundo de emergência (em meses de despesas), dívidas, taxa de esforço, dinheiro perdido (juros, burla, taxas). A equipa conta pela média destes indicadores.

### 6.4 Valores (2026, Portugal continental) e fontes

Todos ficam em `aos18/conteudo.js`, cada um com a fonte e a data num comentário.

| Valor | Fonte |
|---|---|
| Salário mínimo 920 € (2026) | DL 139/2025 |
| SS do trabalhador 11% | Segurança Social, taxas contributivas |
| Retenção de IRS: tabela I de 2026 (não casado, sem dependentes). 920 € → 0; 1 000 € → 36,00 €. Líquido de 1 000 €: 854,00 € | Despacho 233-A/2026 |
| IRS Jovem: isenção de 100% no 1.º ano, 75% do 2.º ao 4.º, 50% do 5.º ao 7.º, 25% do 8.º ao 10.º; até 35 anos; limite de 55 × IAS; aplica-se à retenção | art. 12.º-B CIRS (Lei 45-A/2024) |
| Estágio INICIAR nível 4: 913,12 € (1,7 IAS); IAS 2026 = 537,13 € | IEFP, ficha de 16-07-2026 |
| Quarto: Lisboa 602 €, Porto 479 € (3.º trim. 2026); Coimbra 335 € (2.º trim. 2026) | idealista, via imprensa (privado) |
| Propina máxima 697 €; bolsa mínima ≈ 871,25 €/ano; complemento de alojamento ≈ 161,14 €/mês | imprensa (**a confirmar na DGES**) |
| TAEG máximas no 4.º trim. 2026: crédito pessoal 15,0%; automóvel usado 14,3%; cartões 18,5% | BdP, via imprensa (**a confirmar no Portal do Cliente Bancário**; mudam a 1 de janeiro) |
| Serviços mínimos bancários: até 5,37 €/ano; Fundo de Garantia de Depósitos: 100 000 € | BdP |
| Passe Ferroviário Verde 20 €; Navegante metropolitano 40 € | CP; Metro de Lisboa, tarifário 2026 |
| Trabalho a tempo parcial, ajuda da família, alimentação, telemóvel, preço do portátil e do carro | **valores de cenário**, assinalados como tal no ecrã |

As TAEG máximas mudam a cada trimestre. O guia do professor diz onde as atualizar.

Os valores marcados "a confirmar" são verificados nas páginas oficiais (DGES, Portal do Cliente Bancário) durante a construção, com o browser. Se não for possível, ficam com a fonte de imprensa e a nota "valor de referência" no ecrã. As aulas de dezembro usam as TAEG do 4.º trimestre de 2026. Para aulas a partir de janeiro de 2027, o professor (ou quem mantiver o site) atualiza os três valores em `aos18/conteudo.js`.

### 6.5 Marcas e nomes

Fictícios: empresa, banco ("Banco Horizonte"), stand de automóveis, finfluencer, "Cripto X". As entidades reais (Banco de Portugal, CMVM, DECO, Segurança Social, Portal das Finanças) são referidas pelo nome e nunca imitadas.

## 7. Testes e verificação

- Lógica de "Aos 18" (`aos18/logica.js`) com testes em `testes/`, como as outras:
  - recibo (bruto → líquido, com e sem IRS Jovem, para os valores da tabela);
  - orçamento;
  - imprevisto (custo de cada opção);
  - crédito (prestação, MTIC, taxa de esforço);
  - burla;
  - máquina do tempo.
- Protocolo do direto (`partilhado/direto.js`) testado com um transporte falso: entrar, responder, voltar a ligar-se, `fim`, agregação na mesa.
- Mesa e ecrã do aluno verificados no browser a 1180×820 e 820×1180, com toque. Antes da aula, ensaio pelo professor num iPad real com 2–3 iPads de alunos.
- Teste de carga simples: 30 clientes simulados num canal.

## 8. Deixado ao construtor

Desenho visual de "Aos 18" (na linha das outras duas), lista de alcunhas, texto das perguntas do pré/pós-teste do secundário (5 perguntas, uma por tema: líquido, fundo de emergência, TAEG/MTIC, juro composto, burla/entidade autorizada), formato exato das mensagens, taxa de juro de cenário da máquina do tempo (sugestão: 3% reais/ano, dita como hipótese).

## 9. Ordem de construção

1. Plataforma: teste de ligação (publicado primeiro), sessão, QR, direto assinado, mesa por toque, ecrã do aluno, otimização iPad, recurso com códigos.
2. Swipe no novo formato.
3. Banca no novo formato.
4. "Aos 18".
5. Guias do professor digitais; retirar o kit imprimível; README (privacidade e configuração do Supabase).

Cada passo fica publicável sozinho. Uma atividade que não esteja pronta continua a funcionar no formato antigo.

## 10. Decisões do autor do design (para o professor confirmar)

- Supabase Realtime, sem guardar dados, no projeto Supabase da conta do professor (criar o projeto precisa da tua autorização).
- Alcunhas geradas em vez de nomes.
- O gráfico de cada decisão fica tapado até o professor tocar "Revelar".
- Notas do professor fechadas por defeito, com aviso de projeção.
- Sem plano B em papel. O recurso para falhas de rede são os códigos no projetor.
- Valores de cenário assinalados no ecrã do aluno como "cenário".
