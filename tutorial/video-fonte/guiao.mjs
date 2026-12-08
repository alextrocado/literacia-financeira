// Guião do vídeo: um diapositivo por entrada. "fala" é o texto narrado (e legendado).
export const SLIDES = [
  { tipo: 'capa', cor: '#1c2740', titulo: 'Dinheiro em jogo', sub: 'Três aulas de literacia financeira no iPad',
    pontos: ['A Banca de Natal · 2.º ciclo', 'Swipe · 3.º ciclo', 'Aos 18 · Secundário'],
    fala: 'Olá! Este vídeo mostra como dar, na sua sala de aula, três aulas de literacia financeira no iPad. A Banca de Natal, para o segundo ciclo. Swipe, para o terceiro ciclo. E Aos 18, para o secundário. Cada aula dura noventa minutos, e não precisa de imprimir nada.' },
  { cor: '#1c2740', titulo: 'Dois ecrãs', imgs: ['b-mesa-entrar', 'a18-aluno-entrar-escolhido'],
    pontos: ['A mesa do professor vai para o projetor', 'Cada aluno joga no seu iPad', 'Sem nomes: cada um recebe uma alcunha'],
    fala: 'Cada aula tem dois ecrãs. A mesa do professor é o que se projeta: tem as fases da aula e, no início, um código QR. Cada aluno lê esse código com a câmara do iPad, recebe uma alcunha, como Lince Verde, e toca no número da mesa onde está sentado. Não se pedem nomes nem contas.' },
  { cor: '#1c2740', titulo: 'Antes da aula', imgs: [],
    pontos: ['Uma vez por escola: a página de teste de ligação', 'iPads carregados e no Wi-Fi da escola', 'O iPad do professor a espelhar no projetor', 'Equipas de 3 a 5, mesas numeradas'],
    fala: 'Antes da primeira aula, uma vez por escola, abra a página de teste de ligação no iPad do professor e em dois ou três iPads de alunos, na rede da escola. No dia, confirme que os iPads estão carregados, espelhe o seu iPad no projetor, e sente os alunos em equipas de três a cinco, com as mesas numeradas.' },
  { cor: '#1c2740', titulo: 'Começar em 3 passos', imgs: ['a18-mesa-entrar'],
    pontos: ['1. Começar a aula: aparece o QR', '2. Os alunos entram e fazem o pré-teste', '3. Seguinte: os iPads acompanham o projetor'],
    fala: 'Começar é simples. Primeiro, no site, toque em Começar a aula. Segundo, os alunos leem o QR e respondem a cinco perguntas rápidas: é o pré-teste, e não conta para nota. Terceiro, toque em Seguinte. A partir daqui, a fase que está no projetor abre sozinha nos iPads dos alunos.' },
  { cor: '#1c2740', titulo: 'A mesa do professor', imgs: ['a18-mesa-mes6'],
    pontos: ['Em cima: as fases da aula', 'Em baixo: cronómetro, QR, Notas, Seguinte', 'Os gráficos chegam tapados: revele depois'],
    fala: 'Em cima, a mesa tem a barra das fases: toque em qualquer uma para saltar para ela. Em baixo, o cronómetro, o botão do QR para quem chega atrasado, o contador de alunos e as Notas, que dizem o que fazer e dizer em cada fase. As respostas da turma chegam tapadas. Revele-as só depois de quase todos responderem.' },
  { cor: '#1c2740', titulo: 'O ritmo de cada fase', imgs: ['a18-mesa-palpites-revelado'],
    pontos: ['Lançar', 'Decidir em equipa', 'Revelar o gráfico', 'Discutir: porquê?'],
    fala: 'Quase todas as fases seguem o mesmo ritmo. Lança o desafio. As equipas discutem e cada aluno decide no seu iPad. Revela o gráfico da turma, sem nomes. E discute: porquê? Quem explica? Nunca diga quem errou. Errar no jogo é bom: aprende-se sem perder dinheiro a sério.' },
  { cor: '#1c2740', titulo: 'Se a rede falhar', imgs: ['b-mesa-semdireto'],
    pontos: ['A aula continua', 'Cada fase tem uma palavra-código no projetor', 'A discussão faz-se de braço no ar'],
    fala: 'E se a rede falhar? A aula continua. O QR abre na mesma o ecrã do aluno, e cada fase mostra uma palavra-código no projetor. O aluno escreve o código e avança. Sem ligação não há gráficos, por isso a turma responde de braço no ar. Os códigos estão todos no tutorial.' },

  { tipo: 'capitulo', cor: '#c8382b', titulo: 'A Banca de Natal', sub: '2.º ciclo · 5.º e 6.º anos',
    pontos: ['Necessidades e desejos', 'Orçamento: despesas fixas e variáveis', 'Empréstimo e juro', 'Seguro e fundo de emergência', 'Honestidade e reputação'],
    fala: 'A Banca de Natal, para o quinto e o sexto anos. Cada equipa é uma pequena empresa com uma banca solidária na feira de Natal. No fim, cada aluno é capaz de distinguir necessidades de desejos, fazer um orçamento com despesas fixas e variáveis, calcular o juro de um empréstimo, explicar para que serve um seguro, e perceber que a honestidade também tem valor.' },
  { cor: '#c8382b', titulo: 'Preciso ou quero?', imgs: ['b-aluno-pq'],
    pontos: ['Uma carta de cada vez', 'Cada um responde no iPad', 'Nos casos que dependem: 30 segundos de discussão'],
    fala: 'A aula começa com cartas. Um casaco de inverno: precisas ou queres? Cada aluno responde no iPad. Peça a dois alunos que expliquem, revele as respostas e só depois a carta. Há casos que dependem, como um telemóvel novo: aí, deixe a turma discutir meio minuto.' },
  { cor: '#c8382b', titulo: 'Planear a banca', imgs: ['b-aluno-planear-escolhido', 'b-aluno-previsao-contas'],
    pontos: ['Produto, empréstimo e seguro', 'Quantos fazem e a que preço', 'Previsão antes de ver as contas'],
    fala: 'Depois, a equipa planeia a banca. Escolhe o produto, pede um empréstimo ao Banco da Turma, com dez por cento de juro, decide se faz seguro e quanto guarda para emergências, e escolhe a quantidade e o preço. Antes de ver as contas, escreve uma previsão. Circule e pergunte: quanto vão ter de devolver ao banco?' },
  { cor: '#c8382b', titulo: 'Três rondas na feira', imgs: ['b-aluno-r1', 'b-mesa-r1'],
    pontos: ['Um evento por ronda', 'Um dilema ético', 'O projetor mostra o que a turma decidiu'],
    fala: 'Na feira há três rondas. Em cada uma acontece algo: muita gente, chuva, concorrência. E há um dilema. Um cliente esquece-se do troco: ficam com ele ou chamam o cliente? A equipa discute, cada aluno decide, e toca em Vender. O projetor mostra o que a turma escolheu, sem nomes.' },
  { cor: '#c8382b', titulo: 'Fecho de contas', imgs: ['b-aluno-cartao', 'b-mesa-resultados'],
    pontos: ['Devolver o empréstimo', 'Doar, poupar e reinvestir', 'Médias por equipa, sem classificação'],
    fala: 'No fecho de contas, a equipa devolve o empréstimo e decide o que fazer ao lucro: quanto doa, quanto poupa e quanto reinveste. Cada aluno vê o cartão final, com a previsão, as contas e o que aconteceu mesmo. No projetor aparecem as médias por equipa. Destaque a reputação, e não só o lucro.' },

  { tipo: 'capitulo', cor: '#5b3fd6', titulo: 'Swipe', sub: '3.º ciclo · 7.º, 8.º e 9.º anos',
    pontos: ['Sinais de burla', 'Custos escondidos e moeda virtual', 'Taxa de esforço, risco e rendimento', 'Ler um extrato', 'Escrever um alerta'],
    fala: 'Swipe, para o terceiro ciclo. Cada aluno gere o dinheiro de um jovem de quinze anos, durante quatro meses, num telemóvel simulado no iPad. A meta é juntar duzentos e cinquenta euros até junho. Pelo caminho escondem-se oito armadilhas reais. No fim, o aluno reconhece os sinais de burla, descobre custos escondidos, lê um extrato e escreve um alerta para os mais novos.' },
  { cor: '#5b3fd6', titulo: 'O gancho', imgs: ['s-mesa-gancho-pistas'],
    pontos: ['Um SMS de uma encomenda', 'Carregavas no link?', 'Primeiro as respostas, depois as pistas'],
    fala: 'A aula abre com um SMS: a sua encomenda aguarda o pagamento de um euro e noventa e nove. Cada aluno vota: carregava no link? Dois alunos explicam o voto. Depois revela as respostas e, só então, as pistas: a urgência, o link estranho, o pedido de dinheiro. Não diga ainda que vem aí mais.' },
  { cor: '#5b3fd6', titulo: 'Quatro meses no telemóvel', imgs: ['s-aluno-m2-n0', 's-aluno-m3-n1'],
    pontos: ['Notificações, mensagens, lojas e e-mails', 'A equipa discute antes de tocar', 'O professor pergunta: porquê?'],
    fala: 'Cada mês abre sozinho nos iPads. Chegam notificações, mensagens, anúncios e e-mails. Um influencer promete dez por cento por semana, garantido. Um falso primo pede trinta euros por MB WAY. A equipa discute antes de tocar. O professor circula, e não ajuda a decidir: pergunta porquê.' },
  { cor: '#5b3fd6', titulo: 'O extrato', imgs: ['s-aluno-m4-extrato', 's-aluno-final'],
    pontos: ['No fim de cada mês, abrir o extrato', 'Comissões e subscrições "grátis"', 'O ecrã final: perdido sem dar conta'],
    fala: 'No fim de cada mês, os alunos abrem o extrato. É lá que aparecem a comissão de manutenção e a subscrição que era grátis. Quem a encontrar pode cancelar. No fim de abril, cada aluno vê o ecrã final, com dois números: quanto perdeu sem dar conta e quantas armadilhas evitou.' },
  { cor: '#5b3fd6', titulo: 'Revelação', imgs: ['s-mesa-resultados', 's-mesa-revelacao'],
    pontos: ['A turma adivinha quantos caíram', 'Quem evitou explica a pista', 'Nunca nomear quem caiu'],
    fala: 'Na revelação, uma armadilha de cada vez. Primeiro a turma adivinha quantos caíram. Depois revela as escolhas reais. Um aluno que a evitou explica a pista, e só então mostra o cartão. Os resultados são médias por equipa: não há classificação por dinheiro.' },
  { cor: '#5b3fd6', titulo: 'Contra-ataque', imgs: ['s-mesa-contra'],
    pontos: ['Um alerta para o 5.º ano', 'Título, pistas, o que fazer, frase-chave', 'O professor escolhe o que vai para o mural'],
    fala: 'No contra-ataque, a equipa escolhe uma armadilha e escreve um alerta para os alunos do quinto ano: um título, duas ou três pistas, o que fazer e uma frase fácil de lembrar. Os alertas chegam tapados. Toque em Ver e, se estiver bem, em Mostrar no mural. Atenção: Ver também mostra o texto no projetor.' },

  { tipo: 'capitulo', cor: '#0b6e78', titulo: 'Aos 18', sub: 'Ensino secundário · 10.º, 11.º e 12.º anos',
    pontos: ['Salário bruto e líquido, IRS Jovem', 'Orçamento e fundo de emergência', 'TAEG, MTIC e taxa de esforço', 'Burlas de investimento', 'Juro composto'],
    fala: 'Aos 18, para o secundário. Cada aluno vive o primeiro ano depois do décimo segundo ano. No fim, distingue o salário bruto do líquido, faz um orçamento que fecha, compara créditos pela TAEG e pelo MTIC, reconhece uma burla de investimento e percebe o efeito do juro composto. Os valores são reais, de dois mil e vinte e seis.' },
  { cor: '#0b6e78', titulo: 'O gancho: dois palpites', imgs: ['a18-mesa-palpites-revelado'],
    pontos: ['Quanto recebe quem ganha o salário mínimo?', 'Quanto custa um quarto em Lisboa?', 'Dá para viver sozinho?'],
    fala: 'Começa com dois palpites. Quem ganha o salário mínimo, novecentos e vinte euros brutos, quanto recebe na conta? E quanto custa um quarto em Lisboa? O projetor mostra a distribuição e só depois o valor real: oitocentos e dezoito euros e oitenta, e seiscentos e dois euros. Então, dá para viver sozinho em Lisboa?' },
  { cor: '#0b6e78', titulo: 'Mês 1: o recibo e a casa', imgs: ['a18-aluno-recibo-irs', 'a18-aluno-orcamento-fecha'],
    pontos: ['Completar a Segurança Social e o IRS', 'Pedir ou não o IRS Jovem', 'Um orçamento que fecha a zero'],
    fala: 'No primeiro mês, o aluno completa o primeiro recibo de vencimento: os onze por cento para a Segurança Social e a retenção de IRS. Decide se pede o IRS Jovem. Depois escolhe onde viver e distribui o dinheiro. O orçamento tem de fechar a zero. Pergunte: quem pôs alguma coisa na poupança?' },
  { cor: '#0b6e78', titulo: 'O imprevisto e o crédito', imgs: ['a18-aluno-mes3', 'a18-aluno-mes6-alerta'],
    pontos: ['Mês 3: o portátil avaria, 400 €', 'Mês 6: duas propostas sem entrada', 'Comparar pela TAEG e pelo MTIC'],
    fala: 'No terceiro mês, o portátil avaria: quatrocentos euros. Cada opção mostra quanto custa no total, e quem tinha fundo de emergência não paga juros. No sexto mês chegam duas propostas de crédito sem entrada. Uma delas tem uma TAEG acima do máximo legal. Pergunte: a prestação mais baixa é a mais barata?' },
  { cor: '#0b6e78', titulo: 'O finfluencer e a máquina do tempo', imgs: ['a18-aluno-mes12-cmvm', 'a18-mesa-maquina'],
    pontos: ['Mês 12: vinte por cento por mês, garantido', 'Verificar na CMVM', 'Poupar desde os 18 ou desde os 30'],
    fala: 'No décimo segundo mês, um finfluencer promete vinte por cento por mês, garantido. Quem verifica descobre que a entidade não está autorizada. Por fim, a máquina do tempo compara poupar cinquenta euros por mês desde os dezoito ou desde os trinta anos, a três por cento ao ano. É uma hipótese, não uma promessa.' },

  { cor: '#1c2740', titulo: 'O fecho, nas três aulas', imgs: ['a18-mesa-fecho'],
    pontos: ['Uma regra ou um alerta, pelas palavras do aluno', 'O mural, moderado pelo professor', 'O pré-teste e o pós-teste lado a lado'],
    fala: 'As três aulas acabam da mesma forma. Cada aluno escreve uma regra, ou um alerta, pelas suas palavras. O professor escolhe o que vai para o mural. E os iPads repetem as cinco perguntas do início: a tabela mostra a percentagem de acertos antes e depois.' },
  { cor: '#1c2740', titulo: 'Depois da aula', imgs: [],
    pontos: ['Fotografar a tabela do pré e pós-teste', 'Rubrica de 4 níveis, formativa', 'Nova aula: QR novo para a turma seguinte'],
    fala: 'Depois da aula, tire uma fotografia à tabela do pré e pós-teste, se quiser guardar o resultado. Use a rubrica de quatro níveis do tutorial: a avaliação é formativa, nunca premeia quem ganhou mais dinheiro. Para a turma seguinte, toque em Nova aula: aparece um QR novo e os resultados anteriores são apagados.' },
  { tipo: 'capa', cor: '#1c2740', titulo: 'Bom trabalho!', sub: 'literacia-financeira.vercel.app',
    pontos: ['Tutorial em PDF', 'Guia do professor em cada atividade', 'Teste de ligação antes da primeira aula'],
    fala: 'Tudo o que viu está no site, com um guia do professor em cada atividade, e no tutorial em PDF. Antes da primeira aula, faça o teste de ligação e ensaie dez minutos. Bom trabalho, e boas aulas!' },
];

/* Grafias para a voz sintética (as legendas mantêm o texto original). */
export function paraVoz(t) {
  return t
    .replace(/\biPads?\b/g, (m) => (m.endsWith('s') ? 'aipads' : 'aipad'))
    .replace(/\bQR\b/g, 'quê érre')
    .replace(/\bTAEG\b/g, 'tê á é guê')
    .replace(/\bMTIC\b/g, 'éme tê i cê')
    .replace(/\bIRS\b/g, 'i érre ésse')
    .replace(/\bCMVM\b/g, 'cê éme vê éme')
    .replace(/\bSMS\b/g, 'ésse éme ésse')
    .replace(/\bMB WAY\b/g, 'émebê uei')
    .replace(/\bSwipe\b/g, 'Suaipe')
    .replace(/\bWi-Fi\b/g, 'uai fai')
    .replace(/\bfinfluencer\b/g, 'finfluêncer')
    .replace(/\binfluencer\b/g, 'influêncer')
    .replace(/\be-mails\b/g, 'imeiles')
    .replace(/\bAos 18\b/g, 'Aos dezoito');
}
