# Literacia Financeira em 90 minutos

Duas atividades interativas de literacia financeira para Cidadania e Desenvolvimento, prontas a usar numa aula de 90 minutos:

| Atividade | Ciclo | Em resumo |
|---|---|---|
| 🎄 **A Banca de Natal** | 2.º ciclo | Cada equipa é uma pequena empresa com uma banca solidária. Pede um empréstimo, faz o orçamento, enfrenta imprevistos e dilemas éticos, e decide o que fazer ao lucro. |
| 📱 **Swipe** | 3.º ciclo | Cada equipa gere o dinheiro de um jovem de 15 anos durante 4 meses, num telemóvel simulado. Entre mensagens, anúncios e lojas escondem-se 8 armadilhas reais. No fim, a turma cria alertas para os alunos mais novos. |

Não há exposição longa. O professor conduz a aula a partir da **mesa** (projetor). As equipas decidem no **ecrã de equipa**, um portátil por equipa, ou em papel. Os alunos não precisam do telemóvel pessoal.

## Como usar numa aula (3 passos)

1. **Antes da aula:** abrir o **Kit do professor** e imprimir o guião, o pré/pós-teste e, no Swipe, o modelo de alerta. Ler o guião minuto a minuto, que tem 2 páginas.
2. **No projetor:** abrir a mesa do professor (`banca/mesa.html` ou `swipe/mesa.html`).
   - **→ / ←** mudam de fase.
   - **Espaço** revela o passo seguinte ou inicia o temporizador.
   - **N** mostra as notas do professor.
3. **Em cada portátil:** abrir o ecrã de equipa (`banca/equipa.html` ou `swipe/equipa.html`). As equipas avançam com os códigos que aparecem no projetor.

Sem portáteis? O kit tem um **plano B em papel** completo: cartões, fichas, extratos, folha de registo e a chave do professor.

## Funciona sem internet

São páginas HTML simples, sem servidor e sem instalação.

1. Descarregar o ZIP do repositório (botão **Code → Download ZIP** no GitHub).
2. Descompactar numa pen ou no computador.
3. Abrir `index.html` no browser.

O progresso de cada equipa fica guardado no próprio browser (`localStorage`). Se a página for recarregada a meio, a equipa continua onde estava. Para começar de novo, usar o botão **Recomeçar** no ecrã de equipa, ou **Apagar resultados** na última fase da mesa.

## Como alterar valores e textos

Todo o conteúdo editável está em dois ficheiros:

- `banca/conteudo.js`: produtos, preços, empréstimos, juro, rondas, dilemas, cartas "Preciso ou quero?", perguntas de reflexão e notas do professor;
- `swipe/conteudo.js`: mesada, meta, situações, opções, custos, códigos dos meses, cartões da revelação e notas do professor.

Exemplo: para passar a meta do Swipe de 250 € para 300 €, alterar em `swipe/conteudo.js`:

```js
inicio: { conta: 20, mesada: 40, explicacoes: 30, meta: 300 },
```

O jogo, a mesa e o kit imprimível leem estes ficheiros, por isso tudo se atualiza junto. Depois de alterar, convém correr os testes (é preciso ter o Node.js instalado):

```bash
npm test
```

## Publicar a sua própria cópia

1. Fazer **fork** deste repositório no GitHub.
2. Em [vercel.com](https://vercel.com), escolher **Add New → Project** e importar o fork. Não há passo de build: o preset é **Other** e a pasta de saída é a raiz do repositório.
3. Cada alteração enviada para o GitHub fica publicada automaticamente.

Também funciona com o GitHub Pages ou com qualquer alojamento de páginas estáticas.

## Privacidade

- Não há contas, inscrições nem recolha de dados.
- Nada sai do browser: não há servidor, estatísticas de utilização, cookies de terceiros nem tipos de letra externos.
- Os nomes das equipas ficam apenas no computador onde foram escritos.
- As marcas, pessoas e valores são fictícios. As entidades de apoio reais (Banco de Portugal, CMVM, DECO, PSP, Linha Internet Segura) são referidas pelo nome, nunca imitadas.

## Alinhamento curricular

- **ENEC 2025:** Estratégia Nacional de Educação para a Cidadania, Resolução do Conselho de Ministros n.º 127/2025. "Literacia Financeira e Empreendedorismo" é obrigatória em todos os anos.
- **Aprendizagens Essenciais de Cidadania e Desenvolvimento** (2.º e 3.º ciclos).
- **Referencial de Educação Financeira** (2013). Cada situação e carta no `conteudo.js` indica o descritor que trabalha.

A tabela completa está no kit: **Kit do professor → Alinhamento curricular**. O kit inclui também uma rubrica de avaliação (4 critérios × 4 níveis, por ciclo) e um pré/pós-teste com folha de contagem.

## Para quem desenvolve

- HTML, CSS e JavaScript simples, sem dependências nem build.
- Toda a lógica dos jogos está em `banca/logica.js` e `swipe/logica.js`, coberta por testes em `testes/`, que se correm com `npm test` (Node 18 ou mais recente).
- Os ficheiros partilhados estão em `partilhado/`. O kit imprimível está em `kit/`.

## Licenças

- **Código:** MIT (ver [LICENSE](LICENSE)).
- **Conteúdos** (textos, situações, cartões, guiões e fichas): Creative Commons Atribuição-CompartilhaIgual 4.0 Internacional, CC BY-SA 4.0 (ver [LICENSE-CONTEUDOS.md](LICENSE-CONTEUDOS.md)).

Pode copiar, adaptar e partilhar, desde que indique a origem e partilhe as adaptações com a mesma licença.
