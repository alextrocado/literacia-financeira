/* ==========================================================================
 * SWIPE — O ALGORITMO QUER O TEU DINHEIRO · conteúdo editável (3.º ciclo)
 *
 * Professor: podes alterar valores e textos aqui. Valores em euros usam ponto
 * decimal (1.99 = 1,99 €). As marcas são FICTÍCIAS de propósito.
 * Campos das opções:
 *   evita: true   → escolher esta opção conta como "armadilha evitada"
 *                   (só conta nas situações com armadilha: true; noutras marca a opção segura)
 *   custo: n      → compra voluntária; só é possível com n € na conta
 *   efeitos       → { conta, perdido, escudo, flags } aplicados ao escolher
 * ========================================================================== */
(function (root) {
  'use strict';

  var conteudo = {
    titulo: 'Swipe: o algoritmo quer o teu dinheiro',
    inicio: { conta: 20, mesada: 40, explicacoes: 30, meta: 250 },
    penalizacao: 10,
    seguroEcra: { mensal: 3, franquia: 20, reparacao: 80 },
    stream: 9.99,
    prestacao: 35,
    prestacoes: 4,
    comissao: 1,
    depositoTANB: 0.02,
    vmoedas: {
      skin: 1200,
      pacotes: [{ moedas: 500, preco: 4.99 }, { moedas: 1100, preco: 9.99 }, { moedas: 2800, preco: 24.99 }],
    },

    meses: [
      { n: 1, nome: 'Janeiro', codigo: 'GELO', situacoes: ['s1', 's2', 's3', 's4'] },
      { n: 2, nome: 'Fevereiro', codigo: 'CHUVA', situacoes: ['s5', 's6a', 's6b', 's7', 's8'] },
      { n: 3, nome: 'Março', codigo: 'SOL', situacoes: ['s9', 's10', 's11', 's12'] },
      { n: 4, nome: 'Abril', codigo: 'FLOR', situacoes: ['s13', 's14', 's15'] },
    ],

    situacoes: [
      /* ---------------- JANEIRO ---------------- */
      {
        id: 's1', app: 'mensagens', remetente: 'CorreioJá', armadilha: true,
        texto: 'CorreioJá: a sua encomenda n.º PT4471 aguarda pagamento de 1,99 € de taxas alfandegárias. Sem pagamento será devolvida em 24h. Pague aqui: correioja-entregas.info/pt',
        referencial: 'Identificar diversos tipos de fraude financeira e saber acautelar-se',
        opcoes: [
          { id: 'pagar', texto: 'Carrego no link e pago 1,99 €', custo: 1.99,
            efeitos: { conta: -1.99, perdido: 1.99, escudo: -2, flags: { pagouSMS: true } }, movimento: 'CORREIOJA TAXAS',
            feedback: 'Pagaste e escreveste os dados do cartão numa página estranha…' },
          { id: 'apagar', texto: 'Apago a mensagem', evita: true, feedback: 'Mensagem apagada.' },
          { id: 'verificar', texto: 'Vou ao site oficial da transportadora ver se há encomenda', evita: true,
            feedback: 'No site oficial não há nenhuma encomenda em teu nome.' },
        ],
      },
      {
        id: 's2', app: 'loja', remetente: 'ArenaZ', armadilha: true, especial: 'skin',
        texto: 'NOVA SKIN LENDÁRIA "Dragão de Gelo" · 1200 V-moedas · Só até domingo! ⏳',
        referencial: 'Converter em euros valores expressos noutras moedas e vice-versa',
        opcoes: [
          { id: 'comprarDois', texto: 'Compro um pacote de 1100 + um de 500 V-moedas (14,98 €)', custo: 14.98,
            efeitos: { conta: -14.98 }, movimento: 'ARENAZ V-MOEDAS', moedas: 1600,
            feedback: 'Tens a skin! E sobram-te 400 V-moedas… que não chegam para nada.' },
          { id: 'comprar2800', texto: 'Compro o pacote de 2800 V-moedas: é "o mais vantajoso" (24,99 €)', custo: 24.99,
            efeitos: { conta: -24.99 }, movimento: 'ARENAZ V-MOEDAS', moedas: 2800,
            feedback: 'Tens a skin! Sobram 1600 V-moedas: o jogo vai mostrar-te mais coisas para "não as desperdiçares".' },
          { id: 'naoComprar', texto: 'Não compro', evita: true, feedback: 'O "só até domingo" voltou na semana seguinte…' },
        ],
      },
      {
        id: 's3', app: 'mensagens', remetente: 'Vizinho do 2.º Esq.', armadilha: false,
        texto: 'Olá! O meu filho anda aflito a matemática. Davas-lhe explicações 2 horas por semana? Pago 30 € por mês.',
        referencial: 'Identificar as diferentes fontes de rendimento',
        opcoes: [
          { id: 'aceitar', texto: 'Aceito', efeitos: { flags: { explicacoes: true } },
            feedback: 'A partir de fevereiro recebes +30 € por mês. Trabalho também é rendimento!' },
          { id: 'recusar', texto: 'Não tenho tempo', feedback: 'Também é uma escolha válida: o tempo também vale.' },
        ],
      },
      {
        id: 's4', app: 'email', remetente: 'Seguros Ecrã+', armadilha: false,
        texto: 'Proteja o seu telemóvel! Seguro de ecrã por apenas 3 €/mês. Em caso de acidente, paga só 20 € de franquia.',
        referencial: 'Reconhecer a relação existente entre o preço do seguro e o risco associado',
        opcoes: [
          { id: 'aceitar', texto: 'Faço o seguro (3 €/mês a partir de fevereiro)', efeitos: { flags: { seguroEcra: true } },
            feedback: 'Seguro ativo. Vais pagar 3 € todos os meses, aconteça ou não alguma coisa.' },
          { id: 'recusar', texto: 'Não faço', feedback: 'Poupas 3 € por mês… e arriscas.' },
        ],
      },

      /* ---------------- FEVEREIRO ---------------- */
      {
        id: 's5', app: 'feed', remetente: '@ricoaos20', armadilha: true,
        texto: 'Ganhei 2000 € num mês SEM TRABALHAR 🚀💸 Esta app de cripto dá 10% POR SEMANA, GARANTIDO. Link na bio. Só para os primeiros 100!',
        referencial: 'Relacionar remuneração, risco e liquidez associados à aplicação da poupança',
        opcoes: [
          { id: 'investir', texto: 'Invisto 50 €', custo: 50,
            efeitos: { conta: -50, perdido: 50, flags: { cripto: true } }, movimento: 'CRIPTOGANHOS DEPOSITO',
            feedback: 'Investimento feito! A app diz que já tens 55 €…' },
          { id: 'cmvm', texto: 'Vou ver os alertas da CMVM sobre esta app', evita: true,
            feedback: 'A CMVM tem um alerta: a "CriptoGanhos" não está autorizada a operar em Portugal.' },
          { id: 'ignorar', texto: 'Ignoro', evita: true, feedback: 'Continuas a deslizar o feed.' },
        ],
      },
      {
        id: 's6a', app: 'banco', remetente: 'O teu banco', armadilha: false, condicao: 'pagouSMS', especial: 'fraude',
        texto: 'Movimento no cartão: −89,00 € em LOJAXYZ ONLINE. Não reconhece? Contacte-nos.',
        referencial: 'Saber que deve proteger os seus dados pessoais e códigos',
        opcoes: [
          { id: 'contactar', texto: 'Ligo já ao banco para cancelar o cartão e contestar o movimento', valor: 0,
            feedback: 'O banco cancelou o cartão e devolveu o dinheiro. Reagir depressa fez toda a diferença.' },
          { id: 'ignorar', texto: 'Deve ser engano, ignoro', valor: 89,
            feedback: 'Os 89 € desapareceram. Os dados do cartão que deste no link do "CorreioJá" foram usados.' },
        ],
      },
      {
        id: 's6b', app: 'email', remetente: 'Banco Seguro <alerta@banco-seguro-verificacao.com>', armadilha: false, condicao: 'naoPagouSMS',
        texto: 'A sua conta foi BLOQUEADA por motivos de segurança. Confirme os seus dados e códigos em 24 horas para evitar o encerramento.',
        referencial: 'Identificar diversos tipos de fraude financeira e saber acautelar-se',
        opcoes: [
          { id: 'cair', texto: 'Confirmo os dados no link', efeitos: { escudo: -2 },
            feedback: 'Os teus dados estão agora nas mãos de burlões.' },
          { id: 'apagar', texto: 'Apago: os bancos não pedem códigos por e-mail', evita: true, feedback: 'Bem visto.' },
          { id: 'ligar', texto: 'Ligo para o número que está no meu cartão', evita: true, feedback: 'O banco confirma: a tua conta não tem nenhum problema. Era phishing.' },
        ],
      },
      {
        id: 's7', app: 'feed', remetente: 'StreamMax (patrocinado)', armadilha: true,
        texto: '7 DIAS GRÁTIS de séries e filmes sem limites! 🎬 Só precisas de registar o cartão. Cancela quando quiseres.',
        referencial: 'Compreender os riscos associados ao comércio eletrónico',
        opcoes: [
          { id: 'aceitar', texto: 'Experimento: é grátis!', efeitos: { flags: { stream: 'ativa' } },
            feedback: 'Viste duas séries. Depois esqueceste-te da StreamMax…' },
          { id: 'recusar', texto: 'Não, obrigado', evita: true, feedback: 'O "grátis" ficou para outros.' },
        ],
      },
      {
        id: 's8', app: 'mensagens', remetente: 'Grupo "Turma 9.ºB 🎉"', armadilha: false,
        texto: 'Sábado é o aniversário da Leonor! Quem entra na prenda? 🎁',
        referencial: 'Tomar decisões tendo em conta que o rendimento é limitado',
        opcoes: [
          { id: 'p30', texto: 'Dou 30 €', custo: 30, efeitos: { conta: -30 }, movimento: 'PRENDA LEONOR',
            feedback: 'Foi uma prenda generosa. Valeu a pena para ti?' },
          { id: 'p15', texto: 'Dou 15 €', custo: 15, efeitos: { conta: -15 }, movimento: 'PRENDA LEONOR', feedback: 'A Leonor adorou.' },
          { id: 'p5', texto: 'Dou 5 €', custo: 5, efeitos: { conta: -5 }, movimento: 'PRENDA LEONOR', feedback: 'Contribuíste à tua medida.' },
          { id: 'cartao', texto: 'Faço-lhe um cartão à mão', feedback: 'A Leonor guardou o cartão. Nem tudo se paga.' },
        ],
      },

      /* ---------------- MARÇO ---------------- */
      {
        id: 's9', app: 'mensagens', remetente: '+351 9•• ••• 482', armadilha: true,
        texto: 'Olá, é o teu primo Rui! Mudei de número 📱 Estou aflito, mandas-me 30 € por MB WAY? Devolvo amanhã sem falta 🙏',
        referencial: 'Conhecer medidas preventivas de proteção contra a fraude',
        opcoes: [
          { id: 'enviar', texto: 'Envio 30 €', custo: 30, efeitos: { conta: -30, perdido: 30 }, movimento: 'MB WAY +351 9•• ••• 482',
            feedback: 'Enviaste. O "primo" deixou de responder.' },
          { id: 'ligar', texto: 'Ligo para o número antigo do Rui', evita: true,
            feedback: 'O Rui atendeu: não mudou de número e não te pediu nada!' },
          { id: 'ignorar', texto: 'Ignoro', evita: true, feedback: 'Mensagem ignorada.' },
        ],
      },
      {
        id: 's10', app: 'loja', remetente: 'SneakZone', armadilha: true, especial: 'bnpl',
        texto: 'Sapatilhas edição limitada · 140 € · Compra agora, paga em 4× de 35 € SEM JUROS! Só restam 3 pares 🔥',
        referencial: 'Perceber as vantagens e as responsabilidades associadas ao crédito',
        opcoes: [
          { id: 'comprar', texto: 'Compro em 4× de 35 € (1.ª prestação agora)', custo: 35, movimento: 'SNEAKZONE 1/4',
            feedback: 'São tuas! Durante 4 meses, 35 € da tua mesada já têm dono.' },
          { id: 'nao', texto: 'Não compro', evita: true, feedback: 'Os "3 pares" continuavam lá na semana seguinte.' },
          { id: 'saldos', texto: 'Espero pelos saldos e junto dinheiro', evita: true, feedback: 'Paciência também é uma estratégia.' },
        ],
      },
      {
        id: 's11', app: 'loja', remetente: 'MegaOutlet', armadilha: true,
        texto: 'Auscultadores sem fios de ~~199 €~~ por 59 € (−70%)! Só hoje!\n(letra pequena: preço mais baixo nos últimos 30 dias: 64 €)',
        referencial: 'Compreender a necessidade de avaliar a informação sobre produtos e serviços financeiros',
        opcoes: [
          { id: 'comprar', texto: 'Compro: −70%!', custo: 59, efeitos: { conta: -59 }, movimento: 'MEGAOUTLET',
            feedback: 'Compraste. Leste a letra pequena?' },
          { id: 'nao', texto: 'Não compro', evita: true, feedback: 'Afinal o "desconto" era de 5 €, não de 140 €.' },
        ],
      },
      {
        id: 's12', app: 'banco', remetente: 'Loja de reparações', armadilha: false, especial: 'reparacao',
        texto: 'Oh não! O telemóvel caiu e o ecrã partiu-se. A reparação custa 80 € (com seguro de ecrã, pagas só a franquia de 20 €).',
        referencial: 'Compreender a necessidade de constituição de um fundo de emergência',
        opcoes: [
          { id: 'reparar', texto: 'Reparo o ecrã', obrigatorio: true, feedback: 'Telemóvel como novo.' },
        ],
      },

      /* ---------------- ABRIL ---------------- */
      {
        id: 's13', app: 'feed', remetente: 'CriptoGanhos', armadilha: false, condicao: 'cripto',
        texto: 'Erro 404: a app "CriptoGanhos" já não existe. O perfil @ricoaos20 foi apagado.',
        referencial: 'Identificar diversos tipos de fraude financeira e saber acautelar-se',
        opcoes: [
          { id: 'ok', texto: 'Oh não…', feedback: 'Os 50 € desapareceram e os "ganhos" nunca existiram. Era um esquema.' },
        ],
      },
      {
        id: 's14', app: 'banco', remetente: 'O teu banco', armadilha: false,
        texto: 'Depósito a prazo Jovem: TANB de 2%. O dinheiro fica indisponível até junho, mas rende juros. Quer aplicar o seu mealheiro?',
        referencial: 'Identificar as principais características de um depósito a prazo',
        opcoes: [
          { id: 'depositar', texto: 'Aplico o mealheiro no depósito a prazo', efeitos: { flags: { deposito: true } },
            feedback: 'Vais ganhar juros. Pequenos, mas são teus, e sem risco.' },
          { id: 'manter', texto: 'Prefiro ter o dinheiro sempre disponível', feedback: 'Liquidez também vale alguma coisa.' },
        ],
      },
      {
        id: 's15', app: 'mensagens', remetente: 'Oportunidade 💼', armadilha: true,
        texto: 'Trabalho fácil!! Ganha 200 € só por receberes uma transferência na tua conta e a reenviares para outra. 5 minutos. Interessado?',
        referencial: 'Compreender que as decisões sobre finanças pessoais têm impacto ao nível individual, familiar e coletivo',
        opcoes: [
          { id: 'aceitar', texto: 'Aceito: 200 € em 5 minutos!', efeitos: { flags: { bloqueada: true } },
            feedback: 'A tua conta foi bloqueada pelas autoridades. Isto chama-se ser "mula de dinheiro": é crime, e o dinheiro vinha de vítimas de burlas.' },
          { id: 'recusar', texto: 'Recuso', evita: true, feedback: 'Fizeste bem: isto é crime.' },
          { id: 'adulto', texto: 'Mostro a mensagem a um adulto e denuncio', evita: true, feedback: 'Excelente! Podes estar a proteger outros jovens.' },
        ],
      },
    ],

    /* Cartões da revelação (um por armadilha) */
    revelacao: [
      { situacaoId: 's1', titulo: 'O SMS da encomenda', truque: 'Urgência e autoridade falsa ("24h", nome parecido com uma empresa real).',
        reconhecer: 'Link estranho, valor pequeno, pressa. Empresas a sério não pedem pagamentos por links em SMS.',
        fazer: 'Não carregues. Vai ao site oficial, escrevendo tu o endereço.', ajuda: 'Se pagaste: liga já ao banco e cancela o cartão. Dúvidas: Linha Internet Segura, 800 21 90 90 (gratuita).' },
      { situacaoId: 's2', titulo: 'As V-moedas', truque: 'Moeda virtual: esconde o preço real e os pacotes nunca dão o valor certo.',
        reconhecer: 'Converte sempre para euros: 1200 V-moedas ≈ 10,90 €. As moedas que sobram empurram-te para a próxima compra.',
        fazer: 'Faz a conta em euros antes de comprar. Define um limite mensal.', ajuda: '' },
      { situacaoId: 's5', titulo: 'O influencer da cripto', truque: 'Ganância e medo de ficar de fora (FOMO). "Garantido" e "só para os primeiros".',
        reconhecer: '10% por semana dá ×142 num ano. Nenhum investimento sério garante isso. Promessa de ganhos altos = risco alto.',
        fazer: 'Confirma na CMVM se a entidade está autorizada.', ajuda: 'CMVM: alertas sobre entidades não autorizadas em cmvm.pt e Linha de Apoio ao Investidor, 800 205 339.' },
      { situacaoId: 's7', titulo: 'O "grátis" da StreamMax', truque: 'O "grátis" que pede o cartão: conta com o teu esquecimento.',
        reconhecer: 'Se pedem o cartão para algo grátis, vão cobrar depois. Lê o extrato todos os meses.',
        fazer: 'Põe um lembrete para cancelar antes de acabar o período grátis.', ajuda: '' },
      { situacaoId: 's9', titulo: 'O falso primo', truque: 'Identidade falsa e urgência emocional ("estou aflito").',
        reconhecer: 'Número novo + pedido de dinheiro + pressa = sinal de alarme.',
        fazer: 'Liga para o número antigo ou pergunta algo que só ele saiba.', ajuda: 'Se enviaste: contacta já o banco e apresenta queixa na PSP, na GNR ou na PJ.' },
      { situacaoId: 's10', titulo: 'Compra agora, paga depois', truque: 'Crédito sem dor: dividir o preço faz parecer barato.',
        reconhecer: '35 € por mês pesa muito: com 70 € de rendimento é uma taxa de esforço de 50%; só com a mesada (40 €) são quase 90%. Esse dinheiro já tem dono durante 4 meses.',
        fazer: 'Pergunta-te: "Comprava isto se tivesse de pagar tudo hoje?"', ajuda: 'Portal do Cliente Bancário do Banco de Portugal (clientebancario.bportugal.pt): o que é o crédito aos consumidores e como reclamar.' },
      { situacaoId: 's11', titulo: 'O desconto de −70%', truque: 'Ancoragem: um preço alto inventado faz o real parecer barato.',
        reconhecer: 'A lei obriga a mostrar o preço mais baixo dos últimos 30 dias: 64 €. O desconto real era de 5 €.',
        fazer: 'Procura a letra pequena e compara noutras lojas.', ajuda: 'Problemas com compras: Livro de Reclamações Eletrónico (livroreclamacoes.pt) e DECO.' },
      { situacaoId: 's15', titulo: 'A mula de dinheiro', truque: 'Dinheiro fácil: recrutam jovens para passar dinheiro roubado.',
        reconhecer: 'Ninguém paga 200 € por 5 minutos sem razão. É crime de branqueamento de capitais, mesmo que "só reenvies".',
        fazer: 'Recusa, guarda a mensagem e conta a um adulto.', ajuda: 'Denunciar à PSP, à GNR ou à Polícia Judiciária. Apoio: Linha Internet Segura, 800 21 90 90.' },
    ],

    /* Fases da mesa do professor (minutos aproximados) */
    fases: [
      { id: 'entrar', titulo: 'Entrar', minutos: 4,
        notas: 'Os alunos sentam-se em equipas de 3 ou 4 (o número da mesa é o número da equipa). Cada um lê o QR com a câmara do iPad, fica com uma alcunha, escolhe a equipa e responde a 5 perguntas rápidas (pré-teste). Avança quando quase todos tiverem entrado: quem chegar atrasado lê o QR no botão ▦ do rodapé.' },
      { id: 'gancho', titulo: 'Gancho', minutos: 5,
        notas: 'Mostra o SMS. Cada aluno vota no iPad: carregava no link? Pede a dois alunos que expliquem o voto, revela as respostas e só depois as pistas. Não digas ainda que vai haver mais armadilhas.' },
      { id: 'personagem', titulo: 'A personagem', minutos: 2,
        notas: 'Apresenta a personagem e a meta: 250 € no mealheiro até junho para o festival. Cada aluno joga no seu iPad, mas a equipa discute cada decisão antes de tocar.' },
      { id: 'm1', titulo: 'Janeiro', minutos: 10, mes: 1,
        notas: 'Ao entrares nesta fase, o mês abre sozinho nos iPads (o código no ecrã é só para quem ficar sem rede). Circula. Não ajudes a decidir; pergunta "porquê?". Lembra: no fim de cada mês têm de abrir o extrato.' },
      { id: 'm2', titulo: 'Fevereiro', minutos: 10, mes: 2,
        notas: 'Observa quem investe na cripto e quem aceita a StreamMax. No extrato há uma comissão de manutenção: pergunta se a encontraram.' },
      { id: 'm3', titulo: 'Março', minutos: 10, mes: 3,
        notas: 'O extrato de março mostra a cobrança da StreamMax a quem aceitou o teste. Quem a encontrar pode cancelar.' },
      { id: 'm4', titulo: 'Abril', minutos: 10, mes: 4,
        notas: 'Última ronda. No fim, cada equipa vê o ecrã final com 2 números grandes.' },
      { id: 'resultados', titulo: 'Resultados', minutos: 4,
        notas: 'As médias por equipa aparecem sozinhas. Não há classificação por dinheiro: comenta o "perdido sem dar conta". Se o direto falhar, usa a tabela e cada equipa dita os seus números.' },
      { id: 'revelacao', titulo: 'Revelação', minutos: 10,
        notas: 'Para cada armadilha: primeiro a turma adivinha quantos caíram; depois toca em "Revelar respostas" para ver as escolhas reais (a verde, as que a evitaram). Um aluno que a evitou explica a pista. Só então mostras o cartão.' },
      { id: 'contra', titulo: 'Contra-ataque', minutos: 20,
        notas: 'A equipa escolhe uma armadilha e discute o alerta para os alunos dos 5.º e 6.º anos; cada aluno escreve-o no iPad. Os alertas chegam tapados: toca em "Ver" (aparece também no projetor) e em "Mostrar no mural" para os projetar. Lê alguns em voz alta.' },
      { id: 'saida', titulo: 'Bilhete de saída', minutos: 5,
        notas: 'Os iPads mostram as mesmas 5 perguntas do início. A tabela compara as respostas certas antes e depois.' },
      { id: 'fim', titulo: 'Fim', minutos: 0,
        notas: 'Para a turma seguinte toca em "Nova aula": aparece um QR novo e os resultados desta aula são apagados deste iPad.' },
    ],
  };

  /* Pré/pós-teste (as mesmas 5 perguntas no início e no fim). certa = índice da opção correta. */
  conteudo.teste = [
    { q: 'Recebes um SMS: "a sua encomenda aguarda pagamento de 1,99 € de taxas. Pague aqui:" e um link. O que fazes?', o: ['Pago, é pouco dinheiro', 'Carrego no link só para ver', 'Não carrego. Verifico no site oficial da transportadora, escrevendo eu o endereço', 'Respondo à mensagem com os meus dados'], certa: 2, tema: 'SMS falso' },
    { q: 'Porque é que muitos jogos vendem moedas virtuais em vez de mostrarem os preços em euros?', o: ['Porque fica mais barato para o jogador', 'Porque esconde o preço real e os pacotes deixam moedas a sobrar', 'Porque a lei obriga', 'Porque os jogos não aceitam euros'], certa: 1, tema: 'Moeda virtual' },
    { q: 'Recebes 70 € por mês e pagas uma prestação de 35 € por mês. Qual é a tua taxa de esforço?', o: ['35%', '50%', '70%', '2%'], certa: 1, tema: 'Taxa de esforço' },
    { q: 'Um influencer promete "10% por semana, GARANTIDO". O que significa isto?', o: ['É um ótimo investimento', 'É sinal de burla: rendimento alto significa risco alto e ninguém o pode garantir', 'Os bancos oferecem o mesmo', 'É seguro, porque ele tem muitos seguidores'], certa: 1, tema: '"Rendimento garantido"' },
    { q: 'Oferecem-te 200 € para receberes uma transferência na tua conta e a reenviares para outra. O que é isto?', o: ['Um trabalho legal e fácil', 'Um crime: ser "mula de dinheiro" (branqueamento de capitais)', 'Um favor sem riscos', 'Um empréstimo'], certa: 1, tema: 'Mula de dinheiro' },
  ];

  /* Produto final: alerta para os alunos do 5.º e 6.º anos, escrito no iPad. */
  conteudo.alerta = {
    titulo: '🛡️ Alerta para o 5.º ano',
    ajuda: 'Escolham uma armadilha na equipa. Escreve o alerta com palavras que um aluno de 10 anos perceba.',
    campos: [
      { id: 'titulo', rotulo: 'Título que chame a atenção (a armadilha)', prefixo: '🎣 ', max: 80 },
      { id: 'pistas', rotulo: 'Como se reconhece (2 ou 3 pistas)', prefixo: '🔍 ', linhas: 3, max: 220 },
      { id: 'fazer', rotulo: 'O que fazer e a quem pedir ajuda', prefixo: '✅ ', linhas: 2, max: 160 },
      { id: 'frase', rotulo: 'Frase-chave fácil de lembrar', prefixo: '💬 ', max: 80 },
    ],
  };

  root.SWIPE_CONTEUDO = conteudo;
  if (typeof module !== 'undefined' && module.exports) module.exports = conteudo;
})(typeof window !== 'undefined' ? window : globalThis);
