/* A Banca de Natal — mesa do professor (projetor) */
(function () {
  'use strict';
  var C = window.BANCA_CONTEUDO;
  var h = LF.h;
  var eur = LF.euros;

  var ROTULOS = {
    preciso: { texto: 'Preciso', icone: '✔', classe: 'resposta--preciso' },
    quero: { texto: 'Quero', icone: '✘', classe: 'resposta--quero' },
    depende: { texto: 'Depende…', icone: '≈', classe: 'resposta--depende' },
  };

  function enderecoEquipa() {
    var url = location.href.replace(/mesa\.html.*$/, 'equipa.html');
    return url.indexOf('file:') === 0 ? 'Abram o ficheiro banca/equipa.html' : url.replace(/^https?:\/\//, '');
  }

  function titulo() {
    return h('div', { class: 'centro', style: 'padding-top:40px' },
      h('div', { style: 'font-size:3em' }, '🎄'),
      h('h1', { style: 'font-size:2.6em' }, 'A Banca de Natal'),
      h('p', { style: 'font-size:1.1em;opacity:.85' }, 'Hoje cada equipa é uma pequena empresa com uma banca na feira de Natal.'),
      h('p', null, 'Formem equipas de 3 a 5 alunos e abram o ecrã de equipa:'),
      h('p', { class: 'cartao', style: 'display:inline-block;font-weight:800' }, enderecoEquipa()));
  }

  function precisoOuQuero(S, ctx) {
    var cartas = C.precisoOuQuero;
    var i = Math.min(S.cartaAtual, cartas.length - 1);
    var c = cartas[i];
    var r = ROTULOS[c.resposta];
    function revelar() { ctx.mudar(function (s) { s.revelada = true; }); }
    function proxima() { ctx.mudar(function (s) { if (s.cartaAtual < cartas.length - 1) { s.cartaAtual++; s.revelada = false; } }); }
    function anterior() { ctx.mudar(function (s) { if (s.cartaAtual > 0) { s.cartaAtual--; s.revelada = false; } }); }
    ctx.espaco = S.revelada ? proxima : revelar;
    return h('div', null,
      h('p', { class: 'centro', style: 'opacity:.8' }, 'Carta ' + (i + 1) + ' de ' + cartas.length + ' · Levantem o cartão: verde = preciso, vermelho = quero · na dúvida, não levantem nenhum'),
      h('div', { class: 'cartao carta-pq' },
        h('div', { class: 'emoji', 'aria-hidden': 'true' }, c.emoji),
        h('h2', null, c.texto),
        S.revelada ? h('div', null,
          h('div', { class: 'resposta ' + r.classe }, h('span', { 'aria-hidden': 'true' }, r.icone), r.texto),
          h('p', { style: 'font-size:.9em' }, c.explicacao)) : null),
      h('div', { class: 'linha-flex', style: 'justify-content:center;margin-top:24px' },
        h('button', { type: 'button', class: 'botao', style: 'color:#fff;border-color:#fff;background:transparent', onclick: anterior, disabled: i === 0 }, '← Carta anterior'),
        S.revelada
          ? h('button', { type: 'button', class: 'botao botao--grande', onclick: proxima, disabled: i === cartas.length - 1 }, 'Próxima carta →')
          : h('button', { type: 'button', class: 'botao botao--grande', onclick: revelar }, 'Revelar')));
  }

  function planear() {
    return h('div', { style: 'max-width:1100px;margin:0 auto' },
      h('h1', null, '📒 Planeiem a vossa banca'),
      h('ol', { style: 'line-height:1.8' },
        h('li', null, 'Escolham o produto.'),
        h('li', null, 'Peçam um empréstimo ao Banco da Turma (com ' + Math.round(C.juro * 100) + '% de juro).'),
        h('li', null, 'Decidam: seguro? Fundo de emergência?'),
        h('li', null, 'Quantos produtos fazem e a que preço?'),
        h('li', null, 'Escrevam a vossa previsão antes de verem o lucro!')),
      h('p', { style: 'opacity:.85' }, 'Despesa fixa obrigatória: decoração da banca (' + eur(C.decoracao) + ').'));
  }

  function ronda(f) {
    var r = C.rondas.filter(function (x) { return x.id === f.ronda; })[0];
    return h('div', { class: 'mesa-evento' },
      h('p', { style: 'opacity:.8;margin:0' }, 'Ronda ' + r.id + ' de ' + C.rondas.length),
      h('div', { class: 'emoji', 'aria-hidden': 'true' }, r.emoji),
      h('h1', null, r.evento),
      r.explicacaoSeguro ? h('p', { style: 'opacity:.85' }, r.explicacaoSeguro) : null,
      h('p', { style: 'margin-top:24px' }, 'Código da ronda:'),
      h('div', { class: 'codigo-gigante' }, r.codigo));
  }

  function fecho() {
    return h('div', { style: 'max-width:1100px;margin:0 auto' },
      h('h1', null, '🧮 Fecho de contas'),
      h('ol', { style: 'line-height:1.8' },
        h('li', null, 'Quanto dinheiro têm na caixa?'),
        h('li', null, 'Devolvam o empréstimo ao banco, com juro.'),
        h('li', null, 'O que sobra é o lucro. Decidam: doar, poupar ou reinvestir?'),
        h('li', null, 'No cartão final estão 3 números para mostrar ao professor.')));
  }

  function resultados(S, ctx) {
    return h('div', null,
      h('h1', null, '📊 Resultados da turma'),
      LF.tabelaEquipas(ctx, [
        { id: 'nome', rotulo: 'Equipa', tipo: 'texto' },
        { id: 'lucro', rotulo: 'Lucro (€)', tipo: 'eur' },
        { id: 'reputacao', rotulo: 'Reputação (★)', tipo: 'num' },
        { id: 'doado', rotulo: 'Doado (€)', tipo: 'eur' },
      ], function (equipas) {
        var soma = function (k) { return LF.arred(equipas.reduce(function (t, e) { return t + (Number(e[k]) || 0); }, 0)); };
        var n = equipas.length || 1;
        var mediaRep = Math.round(equipas.reduce(function (t, e) { return t + (Number(e.reputacao) || 0); }, 0) / n * 10) / 10;
        return h('div', { class: 'grelha' },
          h('div', { class: 'cartao centro' }, h('div', null, 'Lucro de toda a turma'), h('div', { class: 'total-destaque' }, eur(soma('lucro')))),
          h('div', { class: 'cartao centro' }, h('div', null, 'Reputação média'), h('div', { class: 'total-destaque' }, String(mediaRep).replace('.', ',') + ' ★')),
          h('div', { class: 'cartao centro' }, h('div', null, 'A turma doaria'), h('div', { class: 'total-destaque' }, eur(soma('doado')))));
      }));
  }

  function reflexao(S, ctx) {
    var i = Math.min(S.pergunta, C.reflexao.length - 1);
    function proxima() { ctx.mudar(function (s) { if (s.pergunta < C.reflexao.length - 1) s.pergunta++; }); }
    ctx.espaco = proxima;
    return h('div', { class: 'mesa-evento' },
      h('p', { style: 'opacity:.8' }, 'Pergunta ' + (i + 1) + ' de ' + C.reflexao.length),
      h('h1', { style: 'font-size:1.8em' }, C.reflexao[i]),
      h('div', { class: 'linha-flex', style: 'justify-content:center;margin-top:32px' },
        h('button', { type: 'button', class: 'botao', style: 'color:#fff;border-color:#fff;background:transparent', disabled: i === 0,
          onclick: function () { ctx.mudar(function (s) { s.pergunta = Math.max(0, s.pergunta - 1); }); } }, '← Anterior'),
        h('button', { type: 'button', class: 'botao botao--grande', disabled: i === C.reflexao.length - 1, onclick: proxima }, 'Próxima pergunta →')),
      i === C.reflexao.length - 1 ? h('p', { style: 'margin-top:32px' }, '✍️ Agora, cada um escreve num post-it uma "regra de ouro do dinheiro" para o cartaz da turma.') : null);
  }

  function fim(S, ctx) {
    return h('div', { class: 'centro', style: 'padding-top:40px' },
      h('div', { style: 'font-size:3em' }, '⭐'),
      h('h1', null, 'Obrigado, empresários!'),
      h('p', null, 'E se a nossa banca fosse a sério na feira da escola? O orçamento já está feito.'),
      h('button', { type: 'button', class: 'botao botao--pequeno', style: 'margin-top:48px;color:#fff;border-color:rgba(255,255,255,.5);background:transparent', onclick: ctx.reiniciar }, 'Apagar resultados (nova turma)'));
  }

  LF.criarMesa({
    chave: 'lf-banca-mesa',
    fases: C.fases,
    estadoExtra: { cartaAtual: 0, revelada: false, pergunta: 0, equipas: [{ nome: 'Equipa 1', lucro: 0, reputacao: 3, doado: 0 }] },
    render: function (f, S, ctx) {
      switch (f.id) {
        case 'titulo': return titulo();
        case 'pq': return precisoOuQuero(S, ctx);
        case 'planear': return planear();
        case 'r1': case 'r2': case 'r3': return ronda(f);
        case 'fecho': return fecho();
        case 'resultados': return resultados(S, ctx);
        case 'reflexao': return reflexao(S, ctx);
        default: return fim(S, ctx);
      }
    },
  });
})();
