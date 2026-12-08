/* ==========================================================================
 * A BANCA DE NATAL — conteúdo editável (2.º ciclo)
 *
 * Professor: podes alterar valores e textos aqui. Mantém as aspas e as
 * vírgulas. Os valores em euros usam ponto decimal (0.40 = 40 cêntimos).
 * A mesa, o ecrã do aluno e o guia do professor leem deste mesmo ficheiro.
 * ========================================================================== */
(function (root) {
  'use strict';

  var conteudo = {
    titulo: 'A Banca de Natal',

    /* Produtos que as equipas podem fazer e vender. */
    produtos: [
      { id: 'postais', nome: 'Postais de Natal', emoji: '💌', custo: 0.40, sugerido: 1.00, atratividade: 1.0 },
      { id: 'pulseiras', nome: 'Pulseiras', emoji: '📿', custo: 0.80, sugerido: 2.00, atratividade: 1.1 },
      { id: 'bolachas', nome: 'Saco de bolachas decoradas', emoji: '🍪', custo: 1.00, sugerido: 2.50, atratividade: 1.2 },
      { id: 'marcadores', nome: 'Marcadores de livros', emoji: '🔖', custo: 0.30, sugerido: 0.80, atratividade: 0.9 },
    ],

    emprestimos: [20, 30, 40], // valores que o "Banco da Turma" empresta
    juro: 0.10,                // 10% de juro sobre o empréstimo
    decoracao: 3,              // despesa fixa obrigatória
    seguro: 2,                 // preço do seguro da banca
    clientesBase: 12,          // clientes por ronda (antes dos fatores)
    defeitos: 3,               // unidades com defeito na ronda 2
    custoCartaz: 1,            // custo do cartaz bonito na ronda 3

    /* Aquecimento "Preciso ou quero?" */
    precisoOuQuero: [
      { id: 'casaco', emoji: '🧥', texto: 'Um casaco de inverno', resposta: 'preciso',
        explicacao: 'No inverno, um casaco protege-nos do frio. É uma necessidade.',
        referencial: 'Compreender a diferença entre o necessário e o supérfluo' },
      { id: 'sapatilhas', emoji: '👟', texto: 'Sapatilhas de marca novas (as tuas ainda estão boas)', resposta: 'quero',
        explicacao: 'Se as tuas ainda servem, as novas são um desejo. Não há mal em querer, mas não é uma necessidade.',
        referencial: 'Distinguir e exemplificar despesas necessárias e despesas supérfluas' },
      { id: 'material', emoji: '✏️', texto: 'Cadernos e lápis para a escola', resposta: 'preciso',
        explicacao: 'Sem material não conseguimos trabalhar nas aulas. É uma necessidade.',
        referencial: 'Distinguir e exemplificar despesas necessárias e despesas supérfluas' },
      { id: 'moedas', emoji: '🎮', texto: 'Moedas para um jogo no computador', resposta: 'quero',
        explicacao: 'É diversão, por isso é um desejo. E as moedas dos jogos escondem quanto dinheiro estamos a gastar.',
        referencial: 'Reconhecer criticamente a compra por impulso' },
      { id: 'refeicao', emoji: '🍲', texto: 'O almoço de todos os dias', resposta: 'preciso',
        explicacao: 'Comer é uma necessidade básica.',
        referencial: 'Compreender a diferença entre o necessário e o supérfluo' },
      { id: 'cinema', emoji: '🎬', texto: 'Um bilhete de cinema', resposta: 'quero',
        explicacao: 'É um desejo, e pode ser um bom desejo! Pode caber no orçamento, depois de pagas as necessidades.',
        referencial: 'Distinguir consumos de satisfação imediata e de satisfação duradoura' },
      { id: 'medicamento', emoji: '💊', texto: 'Um medicamento receitado pelo médico', resposta: 'preciso',
        explicacao: 'A saúde vem primeiro. É uma necessidade.',
        referencial: 'Compreender a diferença entre o necessário e o supérfluo' },
      { id: 'telemovel', emoji: '📱', texto: 'Um telemóvel novo', resposta: 'depende',
        explicacao: 'Depende! Se o teu se avariou e precisas dele, é uma necessidade. Se só queres o modelo mais recente, é um desejo.',
        referencial: 'Distinguir as necessidades de longo prazo das de curto prazo' },
      { id: 'avo', emoji: '🎁', texto: 'Um presente para a avó', resposta: 'depende',
        explicacao: 'Depende: não é uma necessidade, mas pode ser importante para ti. Um presente feito por ti também conta e custa menos!',
        referencial: 'Viver de acordo com os seus meios' },
      { id: 'gomas', emoji: '🍬', texto: 'Gomas junto à caixa do supermercado', resposta: 'quero',
        explicacao: 'Estão ali de propósito para comprarmos sem pensar: chama-se compra por impulso.',
        referencial: 'Reconhecer criticamente a compra por impulso' },
    ],

    /* As três rondas da feira. O código aparece na mesa do professor. */
    rondas: [
      {
        id: 1, codigo: 'NEVE', fatorEvento: 1.2, emoji: '🎄',
        evento: 'Abriu a feira e há muita gente! Hoje vêm mais clientes do que o normal.',
        referencial: 'Relacionar despesas e rendimentos',
        dilema: {
          pergunta: 'Um cliente paga com 5 € uma compra de 2 € e vai-se embora sem esperar pelo troco. O que fazem?',
          referencial: 'Perceber a gravidade de um comportamento enganador nas questões financeiras',
          opcoes: [
            { id: 'ficar', texto: 'Ficamos com o troco (3 €)', honesta: false,
              feedback: 'Ganharam 3 €, mas o dinheiro não era vosso. Outras pessoas viram e a vossa reputação baixou.' },
            { id: 'chamar', texto: 'Chamamos o cliente e damos o troco', honesta: true,
              feedback: 'O cliente agradeceu e contou aos amigos. A vossa reputação subiu!' },
          ],
        },
      },
      {
        id: 2, codigo: 'VENTO', fatorEvento: 1.0, emoji: '🌬️',
        evento: 'Uma rajada de vento derrubou a banca e estragou um quarto dos vossos produtos!',
        explicacaoSeguro: 'Quem tem seguro recebe o dinheiro do material estragado. Quem guardou um fundo de emergência pode comprar material para fazer produtos novos.',
        referencial: 'Avaliar os riscos e a incerteza no plano financeiro',
        dilema: {
          pergunta: 'Três produtos ficaram com um pequeno defeito. O que fazem com eles?',
          referencial: 'Identificar comportamentos corretos relacionados com o dinheiro',
          opcoes: [
            { id: 'esconder', texto: 'Vendemos ao preço normal sem dizer nada', honesta: false,
              feedback: 'Venderam, mas um cliente reparou no defeito e reclamou. A vossa reputação baixou.' },
            { id: 'avisar', texto: 'Avisamos do defeito e vendemos a metade do preço', honesta: true,
              feedback: 'Os clientes gostaram da vossa honestidade. Venderam e a reputação subiu!' },
            { id: 'retirar', texto: 'Não vendemos os produtos com defeito', honesta: true,
              feedback: 'Não enganaram ninguém, mas perderam esses produtos. Havia uma solução honesta e sem desperdício?' },
          ],
        },
      },
      {
        id: 3, codigo: 'ESTRELA', fatorEvento: 0.9, emoji: '⭐',
        evento: 'Abriu outra banca ao lado a vender o mesmo, mais barato. Como reagem?',
        estrategias: [
          { id: 'baixar', texto: 'Baixamos o preço em 20%' },
          { id: 'manter', texto: 'Mantemos o preço' },
          { id: 'cartaz', texto: 'Fazemos um cartaz mais bonito (custa 1 €)' },
        ],
        referencial: 'Tomar decisões tendo em conta que o rendimento é limitado',
        dilema: {
          pergunta: 'Alguém sugere escrever no cartaz que o dinheiro é "para ajudar os animais". Mas não é verdade. O que fazem?',
          referencial: 'Perceber a gravidade de um comportamento enganador nas questões financeiras',
          opcoes: [
            { id: 'mentir', texto: 'Escrevemos: vende mais!', honesta: false,
              feedback: 'Venderam mais nesta ronda… mas um cliente descobriu a mentira. A vossa reputação vai cair no final.' },
            { id: 'recusar', texto: 'Não escrevemos: seria enganar as pessoas', honesta: true,
              feedback: 'Os clientes confiam em vocês. A reputação subiu!' },
          ],
        },
      },
    ],

    reflexao: [
      'A vossa previsão ficou perto do resultado real? Porquê?',
      'Valeu a pena ter seguro ou fundo de emergência? O que aconteceu a quem não tinha?',
      'Ser honesto custou dinheiro? E o que ganharam com isso?',
    ],

    /* Fases da mesa do professor (minutos aproximados). */
    fases: [
      { id: 'titulo', titulo: 'Início', minutos: 4,
        notas: 'Os alunos sentam-se em equipas de 3 a 5 (o número da mesa é o número da equipa). Cada um lê o QR com a câmara do iPad, fica com uma alcunha, escolhe a equipa e responde a 5 perguntas rápidas. Explica: hoje cada um gere uma pequena banca na feira de Natal, mas a equipa decide em conjunto.' },
      { id: 'pq', titulo: 'Preciso ou quero?', minutos: 8,
        notas: 'Mostra cada carta: cada aluno responde no iPad (preciso ou quero). Pergunta a um aluno de cada lado porquê, toca em "Revelar respostas" e só depois revela a carta. Nos casos "depende", deixa discutir 30 segundos.' },
      { id: 'planear', titulo: 'Planear a banca', minutos: 18,
        notas: 'Circula pelas equipas. Pergunta: "Quanto vão ter de devolver ao banco?", "O que acontece se chover?", "Porquê esse preço?". Garante que escrevem a previsão antes de verem o saldo.' },
      { id: 'r1', titulo: 'Ronda 1', minutos: 8, ronda: 1,
        notas: 'Lê o evento em voz alta. A ronda abre sozinha nos iPads (o código é só para quem ficar sem rede). Cada um responde ao dilema, depois de discutir na equipa, e carrega em "Vender!".' },
      { id: 'r2', titulo: 'Ronda 2', minutos: 9, ronda: 2,
        notas: 'Pergunta antes de avançares: "Quem tem seguro? Quem tem fundo de emergência?". Depois da ronda, compara o que aconteceu a quem tinha e a quem não tinha seguro.' },
      { id: 'r3', titulo: 'Ronda 3', minutos: 8, ronda: 3,
        notas: 'A concorrência obriga a decidir. Observa se as equipas discutem antes de decidirem o que escrever no cartaz.' },
      { id: 'fecho', titulo: 'Fecho de contas', minutos: 15,
        notas: 'As equipas devolvem o empréstimo e decidem o destino do lucro. Equipas com prejuízo: ajuda-as a perceber onde perderam dinheiro, sem culpas.' },
      { id: 'resultados', titulo: 'Resultados da turma', minutos: 8,
        notas: 'As médias por equipa (lucro, reputação, doado) aparecem sozinhas. Destaca a reputação, não só o lucro. Se o direto falhar, usa a tabela e cada equipa dita os seus números.' },
      { id: 'reflexao', titulo: 'Reflexão', minutos: 5,
        notas: 'Uma pergunta de cada vez. Nesta fase cada aluno escreve no iPad a sua "regra de ouro do dinheiro".' },
      { id: 'mural', titulo: 'Regras e bilhete de saída', minutos: 5,
        notas: 'As regras chegam tapadas: toca em "Ver" (aparece também no projetor) e em "Mostrar no mural". Os iPads mostram as 5 perguntas do início; a tabela compara antes e depois.' },
      { id: 'fim', titulo: 'Fim', minutos: 2,
        notas: 'Se a turma quiser, a banca pode tornar-se real na feira da escola: o orçamento já está feito! Para a turma seguinte toca em "Nova aula".' },
    ],
  };

  /* Pré/pós-teste (as mesmas 5 perguntas no início e no fim). certa = índice da opção correta. */
  conteudo.teste = [
    { q: 'Qual destas coisas é uma necessidade?', o: ['Uns ténis de marca novos, quando os teus ainda estão bons', 'Material escolar para as aulas', 'Moedas para um jogo no telemóvel', 'Um bilhete de cinema'], certa: 1, tema: 'Preciso ou quero' },
    { q: 'Tinhas 10 €. Gastaste 3,50 € e depois recebeste 5 €. Quanto tens agora?', o: ['8,50 €', '11,50 €', '18,50 €', '6,50 €'], certa: 1, tema: 'Saldo' },
    { q: 'Pedes 20 € emprestados com 10% de juro. Quanto tens de devolver?', o: ['20 €', '21 €', '22 €', '30 €'], certa: 2, tema: 'Juro' },
    { q: 'Para que serve um seguro?', o: ['Para ganhar dinheiro', 'Para pagar um pouco agora e ficar protegido de um prejuízo grande, se algo correr mal', 'Para não pagar impostos', 'É uma poupança que rende sempre juros'], certa: 1, tema: 'Seguro' },
    { q: 'Uma banca diz que as bolachas são caseiras, mas foram compradas no supermercado. O que é mais provável acontecer?', o: ['Nada, ninguém repara', 'Vende mais hoje, mas perde a confiança dos clientes', 'A escola dá-lhe um prémio', 'As bolachas ficam mais saborosas'], certa: 1, tema: 'Honestidade' },
  ];

  /* Produto final: a regra de ouro do dinheiro, escrita no iPad. */
  conteudo.regra = {
    titulo: '⭐ A minha regra de ouro do dinheiro',
    ajuda: 'Uma frase curta que aprendeste hoje na banca (sobre empréstimos, seguro, poupança ou honestidade).',
    campos: [{ id: 'regra', rotulo: 'A minha regra', linhas: 2, max: 140 }],
  };

  root.BANCA_CONTEUDO = conteudo;
  if (typeof module !== 'undefined' && module.exports) module.exports = conteudo;
})(typeof window !== 'undefined' ? window : globalThis);
