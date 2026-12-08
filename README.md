# Literacia Financeira em 90 minutos

Três atividades interativas de literacia financeira para Cidadania e Desenvolvimento, prontas a usar numa aula de 90 minutos, feitas para iPad:

| Atividade | Ciclo | Em resumo |
|---|---|---|
| 🎄 **A Banca de Natal** | 2.º ciclo | Cada equipa é uma pequena empresa com uma banca solidária. Pede um empréstimo, faz o orçamento, enfrenta imprevistos e dilemas éticos, e decide o que fazer ao lucro. |
| 📱 **Swipe** | 3.º ciclo | Cada aluno gere o dinheiro de um jovem de 15 anos durante 4 meses, num telemóvel simulado. Entre mensagens, anúncios e lojas escondem-se 8 armadilhas reais. No fim, a turma escreve alertas para os alunos mais novos. |
| 🧭 **Aos 18** | Secundário | O primeiro ano depois do 12.º: o primeiro recibo de vencimento, a casa, o orçamento, um imprevisto, uma proposta de crédito ilegal, um finfluencer e a máquina do tempo. |

O professor projeta o seu iPad (a **mesa**). Cada aluno lê o QR com a câmara do seu iPad e joga no **ecrã do aluno**; os alunos sentam-se em equipas e a equipa conta pela média. As respostas aparecem no projetor em direto. Não há nada para imprimir.

## Como usar numa aula (3 passos)

1. **Projetar:** na página inicial, tocar em **Começar a aula (projetar este ecrã)** e espelhar o iPad no projetor.
2. **Mostrar o QR:** cada aluno lê o QR, fica com uma alcunha e escolhe a equipa (o número da mesa).
3. **Tocar ▶:** avançar com **Seguinte →**. Os iPads dos alunos acompanham a fase que está no projetor.

Cada atividade tem um **Guia do professor** (`*/guia.html`) para ler no iPad antes da aula, em 10 minutos: minuto a minuto, frases-chave, valores do jogo, rubrica e alinhamento curricular.

**Uma vez por escola, uns dias antes:** abrir `teste-ligacao.html` no iPad do professor e no de um aluno, na rede da escola, para confirmar que as mensagens em direto passam.

**Se a rede falhar:** a aula continua. O código de cada fase aparece no projetor e os alunos escrevem-no no iPad para avançar. Se um aluno recarregar a página, volta onde estava (o progresso fica guardado no próprio iPad).

## Privacidade

- Não há contas nem inscrições. Não se recolhem nomes: cada aluno recebe uma alcunha ("Lontra Azul") e escolhe o número da equipa.
- O direto usa o **Supabase Realtime** (canais Broadcast e Presence), alojado na UE. As respostas passam pelo canal da aula até ao iPad do professor e **não ficam guardadas em nenhum servidor**: o projeto não tem tabelas.
- O que o aluno envia: a alcunha, o número da equipa, as escolhas de cada fase, um resumo numérico do jogo, as respostas ao pré/pós-teste e o texto final (que fica tapado até o professor o mostrar).
- As mensagens da mesa são assinadas: um aluno não consegue fazer-se passar pelo professor.
- Os resultados da aula ficam só no iPad do professor (`localStorage`); **Nova aula** apaga-os.
- Sem estatísticas de utilização, cookies de terceiros nem tipos de letra externos. A biblioteca do Supabase está incluída no site (`partilhado/vendor/`).
- As marcas, pessoas e valores do jogo são fictícios. As entidades de apoio reais (Banco de Portugal, CMVM, DECO, PSP, Linha Internet Segura) são referidas pelo nome, nunca imitadas.

## Como alterar valores e textos

Todo o conteúdo editável está nos ficheiros `conteudo.js` de cada atividade (`banca/`, `swipe/`, `aos18/`). A mesa, o ecrã do aluno e o guia do professor leem destes ficheiros, por isso tudo se atualiza junto.

Em **Aos 18**, cada valor real tem a fonte e a data num comentário. As TAEG máximas mudam a cada trimestre (Banco de Portugal); o salário mínimo, o IAS, as tabelas de retenção de IRS, as propinas e as bolsas, uma vez por ano. O guia do professor diz onde mexer.

Depois de alterar, correr os testes (é preciso o Node.js 18 ou mais recente):

```bash
npm test
```

## Publicar a sua própria cópia

1. Fazer **fork** deste repositório no GitHub.
2. Em [vercel.com](https://vercel.com), escolher **Add New → Project** e importar o fork. Não há passo de build: o preset é **Other**.
3. Criar o serviço em direto (gratuito):
   1. Em [supabase.com](https://supabase.com), criar um projeto novo na região **Europe (Frankfurt)**. Não é preciso criar tabelas.
   2. Em **Project Settings → API**, copiar o **Project URL** e a chave **publishable** (ou "anon").
   3. Colá-los em `partilhado/direto-config.js`. Esta chave é pública por natureza. **Nunca** pôr ali a chave *secret* / *service_role*.
4. Cada alteração enviada para o GitHub fica publicada automaticamente.

Os projetos Supabase gratuitos pausam ao fim de uma semana sem uso. Para o evitar, o Vercel chama `api/acordar.js` uma vez por dia (`vercel.json`), que faz um pedido ao projeto. Se mesmo assim o projeto pausar, reativa-se no painel do Supabase (**Restore project**); entretanto a aula funciona com os códigos.

Sem o passo 3, o site funciona na mesma, sem direto: os alunos abrem o ecrã do aluno e avançam com os códigos do projetor.

## Alinhamento curricular

- **ENEC 2025:** Estratégia Nacional de Educação para a Cidadania, Resolução do Conselho de Ministros n.º 127/2025. "Literacia Financeira e Empreendedorismo" é obrigatória em todos os anos, incluindo o secundário.
- **Aprendizagens Essenciais de Cidadania e Desenvolvimento** (2.º e 3.º ciclos).
- **Referencial de Educação Financeira** (2013). Nos 2.º e 3.º ciclos, cada situação no `conteudo.js` indica o descritor que trabalha.

O guia de cada atividade tem o alinhamento e uma rubrica de avaliação (4 critérios × 4 níveis). O pré/pós-teste faz-se no iPad do aluno e o resultado aparece no projetor.

## Para quem desenvolve

- HTML, CSS e JavaScript simples, sem build. A única dependência é a biblioteca do Supabase, incluída em `partilhado/vendor/`.
- A lógica dos jogos está em `*/logica.js`, coberta por testes em `testes/` (`npm test`).
- `partilhado/direto.js` é o núcleo do direto (mensagens assinadas, presença); `aula-mesa.js` e `aula-aluno.js` são as peças da mesa e do ecrã do aluno.
- Para testar o direto sem Supabase, num só browser: abrir `*/mesa.html?direto=local` e o QR noutro separador.

## Licenças

- **Código:** MIT (ver [LICENSE](LICENSE)).
- **Conteúdos** (textos, situações, cartões e guias do professor): Creative Commons Atribuição-CompartilhaIgual 4.0 Internacional, CC BY-SA 4.0 (ver [LICENSE-CONTEUDOS.md](LICENSE-CONTEUDOS.md)).

Pode copiar, adaptar e partilhar, desde que indique a origem e partilhe as adaptações com a mesma licença.
