/* Aos 18 — mesa do professor (iPad projetado) */
(function () {
  'use strict';
  var C = window.AOS18_CONTEUDO;
  var L = window.Aos18Logica;
  var h = LF.h;
  var eur = LF.euros;

  function direto(ctx) { return !!(ctx.aula && ctx.aula.ativa); }
  function pct(x) { return String(Math.round(x * 1000) / 10).replace('.', ',') + '%'; }
  function euroInteiro(n) { return Math.round(n) + ' €'; }
  function fase(id) { return C.fases.filter(function (f) { return f.id === id; })[0]; }

  function enderecoAluno() {
    var url = location.href.replace(/mesa\.html.*$/, 'aluno.html');
    return url.indexOf('file:') === 0 ? 'Abram o ficheiro aos18/aluno.html' : url.replace(/^https?:\/\//, '');
  }

  /* Código do momento: pequeno em direto (só para quem fica sem rede), gigante sem direto. */
  function codigo(ctx, id) {
    var c = fase(id).codigo;
    if (direto(ctx)) return h('p', { class: 'discreto-mesa' }, 'Sem rede? Código: ', h('strong', null, c));
    return h('div', null, h('p', { style: 'margin:16px 0 0' }, 'Código:'), h('div', { class: 'codigo-gigante' }, c));
  }

  /* Quantos alunos já passaram de um mês (pelo resumo que cada iPad envia). */
  function progresso(ctx, mesDepois, texto) {
    if (!direto(ctx)) return null;
    var el = h('p', { class: 'discreto-mesa' });
    return ctx.aula.vivo(el, function () {
      var al = ctx.aula.alunos();
      var ja = al.filter(function (a) { return (a.resumo.mes || 0) >= mesDepois; }).length;
      el.textContent = ja + ' de ' + al.length + ' ' + texto;
    });
  }

  /* Total da turma de um campo do resumo (ex.: juros pagos, perdas em burlas). */
  function total(ctx, campo, rotulo) {
    var el = h('div', { class: 'painel-direto cartao' });
    return ctx.aula.vivo(el, function () {
      var al = ctx.aula.alunos();
      var t = 0, n = 0;
      al.forEach(function (a) { var v = Number(a.resumo[campo]); if (!isNaN(v) && a.resumo[campo] !== undefined) { t += v; if (v > 0) n++; } });
      el.replaceChildren(h('div', { class: 'painel-titulo' }, rotulo), h('div', { class: 'total-mesa' }, eur(LF.arred(t))),
        h('div', { class: 'painel-info' }, n + (n === 1 ? ' aluno' : ' alunos')));
    });
  }

  /* ---------- Entrar ---------- */
  function entrar(ctx) {
    return h('div', null, h('h1', null, '🧭 Aos 18 · entrem na aula'),
      h('p', null, 'Hoje vão viver o primeiro ano depois do 12.º ano: o primeiro salário, a casa, os imprevistos e as tentações.'),
      direto(ctx) ? ctx.aula.entrada() : h('div', { class: 'centro' }, (ctx.aula ? ctx.aula.qr(240) : null), h('p', { class: 'cartao', style: 'display:inline-block;font-weight:800' }, enderecoAluno())));
  }

  /* ---------- Gancho: dois palpites ---------- */
  var PALPITES = [
    { pergunta: { id: 'palpite-salario', tipo: 'numero', texto: 'Ganhas o salário mínimo: 920 € brutos por mês. Quanto entra na tua conta?', min: 500, max: 920, passo: 5, inicial: 700, unidade: '€' },
      hist: { min: 500, max: 950, intervalo: 50, certo: 818.8 },
      certo: 818.8, explicacao: 'Descontas 11% para a Segurança Social (101,20 €). Com 920 € não há retenção de IRS.' },
    { pergunta: { id: 'palpite-quarto', tipo: 'numero', texto: 'Quanto custa, por mês, um quarto em Lisboa?', min: 100, max: 1000, passo: 10, inicial: 300, unidade: '€' },
      hist: { min: 100, max: 1000, intervalo: 100, certo: 602 },
      certo: 602, explicacao: 'Mediana de 2026 (3.º trimestre). No Porto: 479 €. Em Coimbra: 335 €.' },
  ];

  function gancho(S, ctx) {
    var i = Math.min(S.palpite || 0, PALPITES.length - 1);
    var p = PALPITES[i];
    var revelado = !!(S.palpiteRevelado || {})[i];
    if (direto(ctx)) ctx.aula.perguntar(p.pergunta);
    function revelar() { ctx.mudar(function (s) { s.palpiteRevelado = Object.assign({}, s.palpiteRevelado); s.palpiteRevelado[i] = true; }); }
    function proximo() { ctx.mudar(function (s) { s.palpite = Math.min(PALPITES.length - 1, (s.palpite || 0) + 1); }); }
    ctx.espaco = revelado ? (i < PALPITES.length - 1 ? proximo : null) : revelar;
    var esquerda = h('div', null,
      h('p', { class: 'discreto-mesa' }, 'Palpite ' + (i + 1) + ' de ' + PALPITES.length + (direto(ctx) ? ' · respondam no iPad' : ' · digam um valor em voz alta')),
      h('p', { class: 'pergunta-gancho' }, p.pergunta.texto),
      revelado ? h('div', null, h('div', { class: 'revelado' }, eur(p.certo)), h('p', null, p.explicacao),
        i === PALPITES.length - 1 ? h('p', { style: 'font-weight:800' }, 'Então, dá para viver sozinho em Lisboa com o salário mínimo?') : null) : null,
      h('div', { class: 'linha-flex', style: 'margin-top:16px' },
        revelado
          ? (i < PALPITES.length - 1 ? h('button', { type: 'button', class: 'botao botao--grande', onclick: proximo }, 'Segundo palpite →') : null)
          : h('button', { type: 'button', class: 'botao botao--grande', onclick: revelar }, 'Revelar o valor real'),
        i > 0 ? h('button', { type: 'button', class: 'botao botao--pequeno botao-claro', onclick: function () { ctx.mudar(function (s) { s.palpite = 0; }); } }, '← Primeiro palpite') : null));
    return h('div', { class: 'lado-a-lado' }, esquerda,
      direto(ctx) ? ctx.aula.palpites(p.pergunta.id, Object.assign({ titulo: 'Os palpites da turma', formato: euroInteiro, mostrarCerto: revelado }, p.hist)) : null);
  }

  /* ---------- O teu caminho ---------- */
  function caminho(ctx) {
    return h('div', { class: 'lado-a-lado' },
      h('div', null, h('h1', null, '🛤️ O teu caminho'),
        h('ul', null,
          h('li', null, '💼 Trabalhar: contrato a ' + eur(C.empregos.contrato.bruto) + ' brutos, ou estágio INICIAR a ' + eur(C.empregos.estagio.bruto) + '.'),
          h('li', null, '🎓 Estudar: licenciatura longe de casa, com bolsa, complemento de alojamento e um trabalho ao fim de semana.')),
        h('p', { style: 'font-size:.8em' }, 'Na mesma equipa podem escolher caminhos diferentes: vai ser bom comparar.')),
      direto(ctx) ? ctx.aula.painel('caminho', [
        { id: 'contrato', texto: '💼 Contrato de trabalho' }, { id: 'estagio', texto: '🎓 Estágio INICIAR' }, { id: 'estudar', texto: '📚 Estudar' },
      ], { titulo: 'Os caminhos da turma' }) : null);
  }

  /* ---------- Mês 1 ---------- */
  function mes1(ctx) {
    return h('div', { class: 'lado-a-lado' },
      h('div', null, h('h1', null, '📄 Mês 1 · O recibo e a casa'),
        h('ol', null,
          h('li', null, 'O recibo: calculem a Segurança Social (11%) e o líquido.'),
          h('li', null, 'Quem trabalha decide: pede o IRS Jovem?'),
          h('li', null, 'Onde vão viver?'),
          h('li', null, 'O orçamento mensal tem de fechar a zero. E a poupança?')),
        progresso(ctx, 3, 'alunos já fecharam o mês 1'),
        codigo(ctx, 'mes1')),
      direto(ctx) ? h('div', { class: 'paineis-compactos' },
        ctx.aula.painel('irsJovem', [{ id: 'sim', texto: '✋ Pediu IRS Jovem' }, { id: 'nao', texto: 'Não pediu' }], { titulo: 'IRS Jovem' }),
        ctx.aula.painel('casa', Object.keys(C.casas).map(function (k) { return { id: k, texto: C.casas[k].emoji + ' ' + C.casas[k].nome.replace('Quarto em ', '').replace('Quarto no ', '') }; }), { titulo: 'Onde vivem' }),
        ctx.aula.medias('poupanca', '🐷 Poupança por mês (média)', eur)) : null);
  }

  /* ---------- Mês 3 ---------- */
  var OPCOES_IMPREVISTO = [
    { id: 'fundo', texto: '🐷 O que poupou', certa: true }, { id: 'cartao', texto: '💳 Cartão (mínimo)' },
    { id: 'pessoal', texto: '🏦 Crédito pessoal' }, { id: 'familia', texto: '👪 Família' },
  ];
  function mes3(ctx) {
    var base = L.estadoInicial('trabalhar', { emprego: 'contrato', irsJovem: false, casa: 'pais' }, C);
    var custos = L.custosImprevisto(base, C);
    var nomes = { fundo: '🐷 Com o que poupou', cartao: '💳 Cartão, pagando o mínimo', pessoal: '🏦 Crédito pessoal', familia: '👪 Empréstimo da família' };
    return h('div', { class: 'lado-a-lado' },
      h('div', null, h('h1', null, '💻 Mês 3 · O portátil avariou: ' + eur(C.imprevisto.valor)),
        h('table', { class: 'tabela-mesa-clara' },
          h('tr', null, h('th', null, 'Como paga'), h('th', { class: 'num' }, 'Juros'), h('th', { class: 'num' }, 'Meses')),
          custos.map(function (c) {
            return h('tr', null, h('td', null, nomes[c.id]), h('td', { class: 'num' }, c.juros ? eur(c.juros) : '0 €'), h('td', { class: 'num' }, c.meses ? String(c.meses) : '–'));
          })),
        progresso(ctx, 6, 'alunos já fecharam o mês 3'),
        codigo(ctx, 'mes3')),
      direto(ctx) ? h('div', { class: 'paineis-compactos' },
        ctx.aula.painel('imprevisto', OPCOES_IMPREVISTO, { titulo: 'Como pagaram' }),
        total(ctx, 'juros', '💸 A turma já pagou em juros')) : null);
  }

  /* ---------- Mês 6 ---------- */
  function mes6(ctx) {
    return h('div', { class: 'lado-a-lado' },
      h('div', null, h('h1', null, '🛍️ Mês 6 · "Sem entrada!"'),
        h('p', { style: 'font-size:.8em' }, 'Duas propostas de crédito para um carro usado ou um telemóvel. Uma delas tem uma TAEG acima do máximo legal.'),
        h('table', { class: 'tabela-mesa-clara' },
          h('tr', null, h('th', null, 'TAEG máxima (BdP, 4.º trim. 2026)'), h('th', { class: 'num' }, '')),
          h('tr', null, h('td', null, 'Crédito pessoal'), h('td', { class: 'num' }, pct(C.taegMax.pessoal))),
          h('tr', null, h('td', null, 'Carro usado'), h('td', { class: 'num' }, pct(C.taegMax.usado))),
          h('tr', null, h('td', null, 'Cartões de crédito'), h('td', { class: 'num' }, pct(C.taegMax.cartao)))),
        h('p', { style: 'font-size:.8em;margin-top:12px' }, 'Pergunta: a prestação mais baixa é a mais barata?'),
        progresso(ctx, 12, 'alunos já fecharam o mês 6'),
        codigo(ctx, 'mes6')),
      direto(ctx) ? h('div', { class: 'paineis-compactos' },
        ctx.aula.painel('taegIlegal', [{ id: 'A', texto: '🚩 A proposta A', certa: true }, { id: 'B', texto: 'A proposta B' }, { id: 'nenhuma', texto: 'Nenhuma' }], { titulo: 'Qual tinha TAEG ilegal?' }),
        ctx.aula.painel('credito', [{ id: 'A', texto: 'Aceitou a A' }, { id: 'B', texto: 'Aceitou a B' }, { id: 'juntar', texto: '🐷 Juntar primeiro' }, { id: 'nao', texto: 'Não comprou' }], { titulo: 'O que decidiram' })) : null);
  }

  /* ---------- Mês 12 ---------- */
  function mes12(ctx) {
    var F = C.finfluencer;
    return h('div', { class: 'lado-a-lado' },
      h('div', null, h('h1', null, '📲 Mês 12 · O finfluencer'),
        h('div', { class: 'post-mesa' }, h('strong', null, '😎 ' + F.nome), h('p', { style: 'margin:8px 0 0' }, F.texto)),
        h('ul', { style: 'margin-top:12px' },
          h('li', null, 'Ganhos "garantidos" e pressa: os dois sinais de burla.'),
          h('li', null, 'Antes de investir: a entidade está autorizada? (CMVM, Banco de Portugal)')),
        progresso(ctx, 13, 'alunos já fecharam o ano'),
        codigo(ctx, 'mes12')),
      direto(ctx) ? h('div', { class: 'paineis-compactos' },
        ctx.aula.painel('finfluencer', [
          { id: 'investir', texto: '🚀 Investiu' }, { id: 'verificar', texto: '🔍 Verificou', certa: true },
          { id: 'fundoAutorizado', texto: '📈 Fundo autorizado' }, { id: 'nada', texto: 'Nada' },
        ], { titulo: 'O que fizeram' }),
        total(ctx, 'burla', '🕳️ Perdido em burlas')) : null);
  }

  /* ---------- Máquina do tempo ---------- */
  function maquina(ctx) {
    var t = C.taxaMaquina;
    var cedo = L.maquinaDoTempo(50, 18, [40], t)[40];
    var tarde = L.maquinaDoTempo(50, 30, [40], t)[40];
    return h('div', null,
      h('h1', null, '⏳ A máquina do tempo'),
      h('p', { style: 'font-size:.8em' }, '50 € por mês, a ' + pct(t) + ' ao ano (hipótese, não promessa). Valor aos 40 anos:'),
      h('div', { class: 'comparar-maquina' },
        h('div', { class: 'cartao' }, 'Desde os 18', h('strong', { class: 'positivo' }, eur(cedo)), h('span', { class: 'discreto' }, 'puseste ' + eur(50 * 12 * 22))),
        h('div', { class: 'cartao' }, 'Desde os 30', h('strong', null, eur(tarde)), h('span', { class: 'discreto' }, 'puseste ' + eur(50 * 12 * 10)))),
      direto(ctx) ? ctx.aula.medias('aos40', 'A turma aos 40 (média, se continuar a poupar como este ano)', eur) : codigo(ctx, 'maquina'),
      direto(ctx) ? codigo(ctx, 'maquina') : null);
  }

  /* ---------- Fecho e saída ---------- */
  function fecho(ctx) {
    if (!direto(ctx)) {
      return h('div', { class: 'mesa-centro', style: 'padding-top:12px' }, h('h1', null, '✉️ Fecho'),
        h('p', null, 'As mesmas 5 perguntas do início: respondam em voz alta ou de braço no ar. No fim, alguns dizem em voz alta uma regra para o dia do primeiro ordenado.'),
        LF.perguntasNoQuadro(ctx, C.teste));
    }
    return h('div', null,
      h('h1', null, '✉️ Fecho'),
      h('p', { style: 'font-size:.8em' }, 'No iPad: as 5 perguntas do início e depois "uma regra para o meu eu de 18 anos".'),
      h('div', { class: 'resultados-grelha' }, ctx.aula.mural('Regras para o meu eu de 18 anos'), ctx.aula.teste(C.teste)));
  }

  function saida(ctx) {
    return h('div', null,
      h('h1', null, '📞 Se precisares de ajuda'),
      h('div', { class: 'contactos' }, C.contactos.map(function (c) {
        return h('div', { class: 'cartao' }, h('strong', null, c.nome), h('span', null, c.para), h('div', { class: 'discreto' }, c.url));
      })),
      direto(ctx)
        ? h('div', { class: 'linha-flex', style: 'justify-content:center;margin-top:32px' },
            h('button', { type: 'button', class: 'botao botao--pequeno botao-claro', onclick: ctx.aula.terminar }, 'Terminar a sessão'),
            h('button', { type: 'button', class: 'botao botao--pequeno botao-claro', onclick: ctx.novaAula }, 'Nova aula (QR novo)'))
        : h('button', { type: 'button', class: 'botao botao--pequeno botao-claro', style: 'margin-top:32px', onclick: ctx.reiniciar }, 'Recomeçar (nova turma)'));
  }

  LF.criarMesa({
    chave: 'lf-aos18-mesa',
    fases: C.fases,
    aula: {
      atividade: 'aos18',
      codigos: function (f) {
        if (f.codigo) return [f.codigo];
        if (f.id === 'fecho') return ['#pos', '#texto'];
        return [];
      },
    },
    estadoExtra: { palpite: 0, palpiteRevelado: {} },
    render: function (f, S, ctx) {
      switch (f.id) {
        case 'entrar': return entrar(ctx);
        case 'gancho': return gancho(S, ctx);
        case 'caminho': return caminho(ctx);
        case 'mes1': return mes1(ctx);
        case 'mes3': return mes3(ctx);
        case 'mes6': return mes6(ctx);
        case 'mes12': return mes12(ctx);
        case 'maquina': return maquina(ctx);
        case 'fecho': return fecho(ctx);
        default: return saida(ctx);
      }
    },
  });
})();
