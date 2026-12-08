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

  function direto(ctx) { return !!(ctx.aula && ctx.aula.ativa); }

  var OPCOES_PQ = [
    { id: 'preciso', texto: '✔ Preciso' },
    { id: 'quero', texto: '✘ Quero' },
    { id: 'depende', texto: '≈ Depende' },
  ];
  function opcoesPQ(c) { return OPCOES_PQ.map(function (o) { return { id: o.id, texto: o.texto, certa: o.id === c.resposta }; }); }

  /* Quantos alunos já jogaram esta ronda (pelo resumo que cada iPad envia). */
  function progressoRonda(ctx, n) {
    var el = h('p', { class: 'discreto-mesa' });
    return ctx.aula.vivo(el, function () {
      var al = ctx.aula.alunos();
      var ja = al.filter(function (a) { return (a.resumo.rondas || 0) >= n; }).length;
      el.textContent = ja + ' de ' + al.length + ' alunos já venderam nesta ronda';
    });
  }

  function enderecoEquipa() {
    var url = location.href.replace(/mesa\.html.*$/, 'aluno.html');
    return url.indexOf('file:') === 0 ? 'Abram o ficheiro banca/aluno.html' : url.replace(/^https?:\/\//, '');
  }

  function titulo(ctx) {
    if (direto(ctx)) {
      return h('div', null, h('h1', null, '🎄 A Banca de Natal · entrem na aula'),
        h('p', null, 'Hoje cada um gere uma pequena banca na feira de Natal. Sentem-se em equipa: a equipa decide em conjunto.'),
        ctx.aula.entrada());
    }
    return h('div', { class: 'centro', style: 'padding-top:40px' },
      h('div', { style: 'font-size:3em' }, '🎄'),
      h('h1', { style: 'font-size:2.6em' }, 'A Banca de Natal'),
      h('p', { style: 'font-size:1.1em;opacity:.85' }, 'Hoje cada equipa é uma pequena empresa com uma banca na feira de Natal.'),
      h('p', null, 'Sentem-se em equipas de 3 a 5. Cada um lê o QR com o iPad:'),
      (ctx.aula ? ctx.aula.qr(240) : null),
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
    var aoVivo = direto(ctx);
    if (aoVivo) ctx.aula.perguntar({ id: 'pq-' + c.id, texto: c.emoji + ' ' + c.texto + ': precisas ou queres?', opcoes: OPCOES_PQ });
    return h('div', null,
      h('p', { class: 'centro', style: 'opacity:.8' }, 'Carta ' + (i + 1) + ' de ' + cartas.length + ' · ' +
        (aoVivo ? 'Respondam no iPad: preciso, quero ou depende' : 'Levantem o cartão: verde = preciso, vermelho = quero · na dúvida, não levantem nenhum')),
      h('div', { class: aoVivo ? 'pq-direto' : null },
        h('div', { class: 'cartao carta-pq' },
          h('div', { class: 'emoji', 'aria-hidden': 'true' }, c.emoji),
          h('h2', null, c.texto),
          S.revelada ? h('div', null,
            h('div', { class: 'resposta ' + r.classe }, h('span', { 'aria-hidden': 'true' }, r.icone), r.texto),
            h('p', { style: 'font-size:.9em' }, c.explicacao)) : null),
        aoVivo ? ctx.aula.painel('pq-' + c.id, opcoesPQ(c), { titulo: 'O que a turma respondeu' }) : null),
      h('div', { class: 'linha-flex', style: 'justify-content:center;margin-top:24px' },
        h('button', { type: 'button', class: 'botao', style: 'color:#fff;border-color:#fff;background:transparent', onclick: anterior, disabled: i === 0 }, '← Carta anterior'),
        S.revelada
          ? h('button', { type: 'button', class: 'botao botao--grande', onclick: proxima, disabled: i === cartas.length - 1 }, 'Próxima carta →')
          : h('button', { type: 'button', class: 'botao botao--grande', onclick: revelar }, 'Revelar')));
  }

  function planear(ctx) {
    var paineis = direto(ctx) ? h('div', { class: 'paineis-compactos' },
      ctx.aula.painel('produto', C.produtos.map(function (p) { return { id: p.id, texto: p.emoji + ' ' + p.nome }; }), { titulo: 'Produto escolhido' }),
      ctx.aula.painel('emprestimo', C.emprestimos.map(function (v) { return { id: String(v), texto: eur(v) }; }), { titulo: 'Empréstimo pedido' }),
      ctx.aula.painel('seguro', [{ id: 'sim', texto: '🛡️ Com seguro' }, { id: 'nao', texto: 'Sem seguro' }], { titulo: 'Seguro' }),
      ctx.aula.painel('fundo', [{ id: 'sim', texto: '🐷 Com fundo' }, { id: 'nao', texto: 'Sem fundo' }], { titulo: 'Fundo de emergência' })) : null;
    return h('div', { class: paineis ? 'planear-direto' : null, style: paineis ? null : 'max-width:1100px;margin:0 auto' },
      h('div', null,
      h('h1', null, '📒 Planeiem a vossa banca'),
      h('ol', { style: 'line-height:1.8' },
        h('li', null, 'Escolham o produto.'),
        h('li', null, 'Peçam um empréstimo ao Banco da Turma (com ' + Math.round(C.juro * 100) + '% de juro).'),
        h('li', null, 'Decidam: seguro? Fundo de emergência?'),
        h('li', null, 'Quantos produtos fazem e a que preço?'),
        h('li', null, 'Escrevam a vossa previsão antes de verem o lucro!')),
      h('p', { style: 'opacity:.85' }, 'Despesa fixa obrigatória: decoração da banca (' + eur(C.decoracao) + ').')),
      paineis);
  }

  function ronda(f, ctx) {
    var r = C.rondas.filter(function (x) { return x.id === f.ronda; })[0];
    if (direto(ctx)) {
      var opcoes = r.dilema.opcoes.map(function (o) { return { id: o.id, texto: o.texto, certa: o.id !== 'retirar' && o.honesta }; });
      return h('div', { class: 'ronda-direto' },
        h('div', null,
          h('p', { style: 'opacity:.8;margin:0' }, 'Ronda ' + r.id + ' de ' + C.rondas.length + ' · já abriu nos vossos iPads'),
          h('div', { class: 'emoji', 'aria-hidden': 'true' }, r.emoji),
          h('h1', null, r.evento),
          r.explicacaoSeguro ? h('p', { style: 'opacity:.85' }, r.explicacaoSeguro) : null,
          progressoRonda(ctx, r.id),
          h('p', { class: 'discreto-mesa' }, 'Sem rede? Código da ronda: ', h('strong', null, r.codigo))),
        h('div', null,
          h('p', { class: 'ronda-dilema' }, '🤔 ' + r.dilema.pergunta),
          ctx.aula.painel('r' + r.id + '-dilema', opcoes, { titulo: 'O que a turma decidiu' })));
    }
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
    if (direto(ctx)) {
      return h('div', null,
        h('h1', null, '📊 Resultados da turma'),
        h('div', { class: 'grelha-paineis' },
          ctx.aula.medias('lucro', '💶 Lucro (média)', eur),
          ctx.aula.medias('reputacao', '⭐ Reputação (média, de 5)'),
          ctx.aula.medias('doado', '💝 Doado à causa (média)', eur)),
        h('p', { class: 'discreto-mesa' }, 'Médias de quem já chegou ao cartão final. A reputação conta tanto como o lucro.'));
    }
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
      i === C.reflexao.length - 1 ? h('p', { style: 'margin-top:32px' }, direto(ctx)
        ? '✍️ No iPad, cada um escreve a sua "regra de ouro do dinheiro".'
        : '✍️ Agora, cada equipa combina uma "regra de ouro do dinheiro" para partilhar com a turma.') : null);
  }

  function mural(S, ctx) {
    if (direto(ctx)) {
      return h('div', null,
        h('h1', null, '⭐ Regras de ouro e bilhete de saída'),
        h('p', null, 'Quem já escreveu a regra responde no iPad às mesmas 5 perguntas do início. Não conta para nota.'),
        h('div', { class: 'resultados-grelha' }, ctx.aula.mural('Regras de ouro do dinheiro'), ctx.aula.teste(C.teste)));
    }
    return h('div', { class: 'mesa-evento' },
      h('h1', null, '⭐ Regras de ouro e bilhete de saída'),
      h('p', null, 'Cada equipa diz a sua regra em voz alta. Depois, a turma responde às 5 perguntas do início: em voz alta ou de braço no ar.'),
      LF.perguntasNoQuadro(ctx, C.teste));
  }

  function fim(S, ctx) {
    return h('div', { class: 'centro', style: 'padding-top:40px' },
      h('div', { style: 'font-size:3em' }, '⭐'),
      h('h1', null, 'Obrigado, empresários!'),
      h('p', null, 'E se a nossa banca fosse a sério na feira da escola? O orçamento já está feito.'),
      direto(ctx)
        ? h('div', { class: 'linha-flex', style: 'justify-content:center;margin-top:48px' },
            h('button', { type: 'button', class: 'botao botao--pequeno botao-claro', onclick: ctx.aula.terminar }, 'Terminar a sessão'),
            h('button', { type: 'button', class: 'botao botao--pequeno botao-claro', onclick: ctx.novaAula }, 'Nova aula (QR novo)'))
        : h('button', { type: 'button', class: 'botao botao--pequeno', style: 'margin-top:48px;color:#fff;border-color:rgba(255,255,255,.5);background:transparent', onclick: ctx.reiniciar }, 'Apagar resultados (nova turma)'));
  }

  LF.criarMesa({
    chave: 'lf-banca-mesa',
    fases: C.fases,
    aula: {
      atividade: 'banca',
      codigos: function (f) {
        if (f.ronda) return [C.rondas.filter(function (r) { return r.id === f.ronda; })[0].codigo];
        if (f.id === 'reflexao') return ['#texto'];
        if (f.id === 'mural') return ['#pos'];
        return [];
      },
    },
    estadoExtra: { cartaAtual: 0, revelada: false, pergunta: 0, equipas: [{ nome: 'Equipa 1', lucro: 0, reputacao: 3, doado: 0 }] },
    render: function (f, S, ctx) {
      switch (f.id) {
        case 'titulo': return titulo(ctx);
        case 'pq': return precisoOuQuero(S, ctx);
        case 'planear': return planear(ctx);
        case 'r1': case 'r2': case 'r3': return ronda(f, ctx);
        case 'fecho': return fecho();
        case 'resultados': return resultados(S, ctx);
        case 'reflexao': return reflexao(S, ctx);
        case 'mural': return mural(S, ctx);
        default: return fim(S, ctx);
      }
    },
  });
})();
