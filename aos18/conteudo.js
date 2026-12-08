/* Aos 18 — conteúdos e valores (secundário).
 * Valores de 2026, Portugal continental. Cada valor tem a fonte e a data num comentário.
 * "Cenário" = valor inventado para a simulação, assinalado como tal no ecrã do aluno.
 * As TAEG máximas mudam a cada trimestre (a 1 de janeiro, abril, julho e outubro): atualizar em taegMax. */
(function (root) {
  'use strict';

  var conteudo = {
    titulo: 'Aos 18',

    /* Salário mínimo 2026: DL 139/2025. */
    salarioMinimo: 920,
    /* Taxa contributiva do trabalhador: 11% (Segurança Social, taxas contributivas). */
    taxaSS: 0.11,
    /* IAS 2026: 537,13 € (Portaria do IAS para 2026). */
    ias: 537.13,

    /* Retenção na fonte de IRS 2026, tabela I (não casado, sem dependentes), continente.
     * Despacho 233-A/2026, de 6 de janeiro. Retenção = R × taxa − parcela a abater.
     * Nos dois primeiros escalões com taxa a parcela é variável: taxa × fator × (c − R). */
    tabelaIRS: [
      { ate: 920, taxa: 0 },
      { ate: 1042, taxa: 0.125, fator: 2.6, c: 1273.85 },
      { ate: 1108, taxa: 0.157, fator: 1.35, c: 1554.83 },
      { ate: 1154, taxa: 0.157, parcela: 94.71 },
      { ate: 1212, taxa: 0.212, parcela: 158.18 },
      { ate: 1819, taxa: 0.241, parcela: 193.33 },
      { ate: 2119, taxa: 0.311, parcela: 320.66 },
    ],
    /* IRS Jovem (art. 12.º-B do CIRS, Lei 45-A/2024): até aos 35 anos; isenção de 100% no 1.º ano,
     * 75% do 2.º ao 4.º, 50% do 5.º ao 7.º, 25% do 8.º ao 10.º; limite de 55 × IAS por ano.
     * Aplica-se à retenção na fonte (art. 99.º-F, n.º 4): no 1.º ano a retenção é 0. */
    irsJovem: { idadeMax: 35, limiteIAS: 55 },

    /* Trabalhar: contrato a 1 000 € brutos (cenário) ou estágio INICIAR nível 4 (12.º ano):
     * 1,7 × IAS = 913,12 € (IEFP, ficha-síntese de 16-07-2026). */
    empregos: {
      contrato: { nome: 'Contrato de trabalho', emoji: '💼', bruto: 1000, cenario: true,
        texto: 'Assistente de loja na empresa "Lumen Casa" (nome fictício), contrato de 12 meses.' },
      estagio: { nome: 'Estágio INICIAR (IEFP)', emoji: '🎓', bruto: 913.12,
        texto: 'Estágio profissional de 9 meses para quem tem o 12.º ano. A bolsa de estágio é 1,7 × IAS.' },
    },

    /* Estudar: licenciatura numa universidade pública longe de casa.
     * Propina máxima 697 €/ano: em 2026-27 fica congelada no valor de 2025-26 (Lei 73-A/2025, OE2026, art. 161.º).
     * Bolsa mínima 871,25 €/ano = 125% da propina máxima (Despacho 8442-A/2012, republicado pelo Despacho 7253/2024,
     * art. 15.º; mantém-se em 2026-27 pela Portaria 331-B/2026/1). Complemento de alojamento de bolseiro deslocado:
     * 30% do IAS = 161,14 €/mês (Portaria 331-B/2026/1, art. 2.º). Simplificação: quem pediu residência e não teve
     * lugar pode receber uma majoração até ao valor do concelho no anexo II (ex.: Lisboa 500 €), aqui não incluída. */
    estudar: {
      propinaAnual: 697,
      propinaPrestacoes: 10,
      bolsaAnual: 871.25,
      complementoAlojamento: 161.14,
      parcial: 300,      // cenário: trabalho a tempo parcial ao fim de semana (bruto)
      familia: 250,      // cenário: ajuda da família por mês
    },

    /* Quartos (mediana, idealista via imprensa): Lisboa 602 € e Porto 479 € (3.º trim. 2026),
     * Coimbra 335 € (2.º trim. 2026). Residência universitária e contribuição em casa dos pais: cenário. */
    casas: {
      lisboa: { nome: 'Quarto em Lisboa', emoji: '🏙️', valor: 602 },
      porto: { nome: 'Quarto no Porto', emoji: '🌉', valor: 479 },
      coimbra: { nome: 'Quarto em Coimbra', emoji: '🏛️', valor: 335 },
      residencia: { nome: 'Residência universitária', emoji: '🏫', valor: 150, cenario: true, so: 'estudar' },
      pais: { nome: 'Em casa dos pais (contribuição)', emoji: '🏡', valor: 150, cenario: true, so: 'trabalhar' },
    },

    /* Passe Navegante metropolitano: 40 € (Metro de Lisboa, tarifário 2026). */
    transportes: 40,
    /* Cenário: o que o jovem juntou antes de começar. */
    contaInicial: 300,
    /* Cenário: mínimos realistas para o orçamento mensal. */
    minimos: { alimentacao: 120, telemovel: 10 },

    /* TAEG máximas, 4.º trimestre de 2026 (Portal do Cliente Bancário, Banco de Portugal, "Taxas de juro no
     * crédito aos consumidores", confirmado a 8/12/2026): outros créditos pessoais 15,0%; automóveis usados 14,3%;
     * cartões, linhas de crédito e descobertos 18,5%. Mudam a 1 de janeiro de 2027. */
    taegMax: { pessoal: 0.15, usado: 0.143, cartao: 0.185 },

    /* Mês 3: o portátil avaria (cenário: 400 €). */
    imprevisto: {
      valor: 400,
      texto: 'O teu portátil avariou e precisas dele para trabalhar ou estudar. O arranjo custa 400 €.',
      cartaoMinimo: 20,      // cenário: pagamento mínimo mensal do cartão
      pessoalMeses: 12,
      familiaPrestacao: 50,  // cenário: devolver à família 50 € por mês
    },

    /* Mês 6: proposta de crédito "sem entrada". Uma proposta de cada bem tem TAEG acima do máximo. */
    propostas: {
      carro: {
        nome: 'Carro usado', emoji: '🚗', preco: 6000, tipo: 'usado', cenario: true,
        opcoes: [
          { id: 'A', quem: 'Stand "Auto Sol" (fictício)', taeg: 0.164, meses: 72, slogan: 'Sem entrada! Só 128 € por mês!' },
          { id: 'B', quem: 'Banco Horizonte (fictício)', taeg: 0.119, meses: 48, slogan: 'Crédito automóvel usado' },
        ],
      },
      telemovel: {
        nome: 'Telemóvel topo de gama', emoji: '📱', preco: 1200, tipo: 'pessoal', cenario: true,
        opcoes: [
          { id: 'A', quem: 'Loja "MegaFone" (fictícia)', taeg: 0.199, meses: 24, slogan: 'Leva já! 0 € de entrada!' },
          { id: 'B', quem: 'Banco Horizonte (fictício)', taeg: 0.125, meses: 24, slogan: 'Crédito pessoal' },
        ],
      },
    },

    /* Mês 12: o finfluencer (fictício). */
    finfluencer: {
      nome: '@rico.aos.20',
      produto: 'Cripto X',
      valor: 500,
      mensalFundo: 50,
      texto: '🚀 Cripto X: 20% POR MÊS, GARANTIDO! Eu comecei com 500 € e hoje vivo disto. Só faltam 3 vagas! O link está na bio. ⏳',
    },

    /* Máquina do tempo: taxa real de cenário, dita como hipótese. */
    taxaMaquina: 0.03,

    /* Contactos úteis (entidades reais, só referidas pelo nome). */
    contactos: [
      { nome: 'Portal do Cliente Bancário (Banco de Portugal)', para: 'Comparar créditos, TAEG máximas, reclamar de um banco', url: 'clientebancario.bportugal.pt' },
      { nome: 'CMVM', para: 'Ver se uma entidade está autorizada a investir o teu dinheiro; alertas de burlas', url: 'cmvm.pt' },
      { nome: 'DECO', para: 'Apoio ao consumidor e a quem está endividado', url: 'deco.pt' },
      { nome: 'Livro de Reclamações', para: 'Reclamar de uma loja ou serviço, também online', url: 'livroreclamacoes.pt' },
    ],
  };

  /* Pré/pós-teste: as mesmas 5 perguntas no início e no fim. certa = índice da opção correta. */
  conteudo.teste = [
    { q: 'Num contrato de 1 000 € brutos por mês, o que recebes na conta é…', o: ['1 000 €', 'Menos de 1 000 €: descontas para a Segurança Social e, em geral, há retenção de IRS', 'Mais de 1 000 €, por causa dos subsídios', 'Depende só do banco'], certa: 1, tema: 'Bruto e líquido' },
    { q: 'Para que serve um fundo de emergência?', o: ['Para investir em ações', 'Para pagar imprevistos sem pedir crédito', 'Para as férias', 'Para pagar a renda todos os meses'], certa: 1, tema: 'Fundo de emergência' },
    { q: 'Para comparar duas propostas de crédito, o melhor é olhar para…', o: ['A prestação mais baixa', 'O prazo mais longo', 'A TAEG e o MTIC (montante total a pagar)', 'A publicidade'], certa: 2, tema: 'TAEG e MTIC' },
    { q: 'Começar a poupar mais cedo faz diferença porque…', o: ['Os juros também rendem juros (juro composto)', 'Os bancos dão prémios a jovens', 'O dinheiro perde valor com o tempo', 'Não faz diferença'], certa: 0, tema: 'Juro composto' },
    { q: 'Um influencer promete 20% por mês, "garantido". O que fazes primeiro?', o: ['Invisto pouco para experimentar', 'Peço aos amigos para investirem comigo', 'Verifico na CMVM se a entidade está autorizada', 'Invisto tudo antes que acabem as vagas'], certa: 2, tema: 'Burla e entidades autorizadas' },
  ];

  /* Produto final: uma regra para o meu eu de 18 anos. */
  conteudo.regra = {
    titulo: '✉️ Uma regra para o meu eu de 18 anos',
    ajuda: 'Uma frase curta que gostavas de ler quando receberes o primeiro ordenado.',
    campos: [{ id: 'regra', rotulo: 'A minha regra', linhas: 2, max: 160 }],
  };

  /* Fases da mesa do professor (minutos aproximados; somam 90). */
  conteudo.fases = [
    { id: 'entrar', titulo: 'Entrar', minutos: 5,
      notas: 'Cada aluno lê o QR com a câmara do iPad, fica com uma alcunha, escolhe a equipa (o número da mesa) e responde a 5 perguntas rápidas. Não conta para nota.' },
    { id: 'gancho', titulo: 'Gancho', minutos: 7,
      notas: 'Dois palpites no iPad: quanto recebe por mês quem ganha o salário mínimo e quanto custa um quarto em Lisboa. Mostra a distribuição e só depois revela: 818,80 € e 602 €. Pergunta: "Então, dá para viver sozinho em Lisboa com o salário mínimo?"' },
    { id: 'caminho', titulo: 'O teu caminho', minutos: 3, codigo: 'CAMINHO',
      notas: 'Cada aluno escolhe: Trabalhar (contrato ou estágio) ou Estudar (licenciatura longe de casa). A equipa pode ter caminhos diferentes: é bom para comparar.' },
    { id: 'mes1', titulo: 'Mês 1 · Recibo e casa', minutos: 15, codigo: 'RECIBO',
      notas: 'O recibo: o aluno completa a SS (11%) e a retenção de IRS, e decide se pede o IRS Jovem. Depois escolhe onde viver e faz o orçamento, que tem de fechar a zero. Pergunta: "Quem pôs alguma coisa na poupança?"' },
    { id: 'mes3', titulo: 'Mês 3 · O imprevisto', minutos: 10, codigo: 'PORTATIL',
      notas: 'O portátil avaria: 400 €. Cada opção mostra quanto custa no total. Revela a distribuição e compara: quem tinha fundo de emergência não pagou juros.' },
    { id: 'mes6', titulo: 'Mês 6 · Crédito', minutos: 12, codigo: 'CREDITO',
      notas: 'Duas propostas "sem entrada". Uma tem uma TAEG acima do máximo legal (sinal de alerta). Pergunta: "Qual é mais barata no total? Qual tem a prestação mais baixa? São a mesma?"' },
    { id: 'mes12', titulo: 'Mês 12 · O finfluencer', minutos: 10, codigo: 'CRIPTO',
      notas: '"20% por mês, garantido" é sinal de burla. Quem verificar vê "não autorizado" (simulação da lista da CMVM). Reforça: promessas de ganho garantido e pressa são os dois sinais.' },
    { id: 'maquina', titulo: 'Máquina do tempo', minutos: 10, codigo: 'FUTURO',
      notas: 'Projeção aos 30 e aos 40 anos com 3% ao ano (hipótese, não promessa). Compara "50 €/mês desde os 18" com "desde os 30".' },
    { id: 'fecho', titulo: 'Fecho', minutos: 13,
      notas: 'Os iPads mostram as 5 perguntas do início e depois a regra "para o meu eu de 18 anos". As regras chegam tapadas: toca em "Ver" e em "Mostrar no mural".' },
    { id: 'saida', titulo: 'Saída', minutos: 5,
      notas: 'Contactos úteis. Para a turma seguinte toca em "Nova aula".' },
  ];

  root.AOS18_CONTEUDO = conteudo;
  if (typeof module !== 'undefined' && module.exports) module.exports = conteudo;
})(typeof window !== 'undefined' ? window : globalThis);
