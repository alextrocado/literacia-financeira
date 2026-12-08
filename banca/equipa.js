/* A Banca de Natal — ecrã de equipa */
(function () {
  'use strict';
  var C = window.BANCA_CONTEUDO;
  var L = window.BancaLogica;
  var h = LF.h;
  var eur = LF.euros;

  var PASSOS = [
    { id: 'nome', rotulo: 'Equipa' },
    { id: 'planear', rotulo: 'Planear' },
    { id: 'previsao', rotulo: 'Previsão' },
    { id: 'feira', rotulo: 'Feira' },
    { id: 'fecho', rotulo: 'Contas' },
    { id: 'final', rotulo: 'Cartão final' },
  ];

  var inicial = {
    passo: 'nome',
    nomeEquipa: '',
    plano: { produtoId: null, emprestimo: null, seguro: null, fundo: 0, quantidade: 0, preco: 0 },
    previsao: null,
    previsaoRevelada: false,
    jogo: null,
    rondaAberta: null,     // id da ronda em curso (código já aceite)
    escolhas: {},          // escolhas da ronda em curso
    ultimoResultado: null, // índice no histórico a mostrar
    reparticao: { pctDoar: 0.5, pctPoupar: 0.25 },
    melhoria: '',
  };

  var A = LF.aulaAluno && LF.aulaAluno.ativa ? LF.aulaAluno : null;
  var store = LF.criarEstado(A ? A.chave('lf-banca-equipa') : 'lf-banca-equipa', inicial);
  var S = store.get();
  var app = document.getElementById('app');

  /* Na aula em direto: o resumo vai para a mesa (só números, nada de nomes). */
  var ultimoResumo = null;
  function enviarResumo() {
    if (!A || !S.jogo) return;
    var j = S.jogo;
    var r = { caixa: j.caixa, rondas: j.rondasAplicadas.length };
    if (S.passo === 'final') {
      var f = L.fecho(j, C);
      r.lucro = f.lucro;
      r.reputacao = f.reputacaoFinal;
      r.doado = L.repartir(f.lucro, S.reparticao.pctDoar, S.reparticao.pctPoupar).doar;
    }
    var t = JSON.stringify(r);
    if (t !== ultimoResumo) { ultimoResumo = t; A.resumo(r); }
  }
  function enviarPlano(pl) {
    if (!A) return;
    A.responder('produto', pl.produtoId);
    A.responder('emprestimo', String(pl.emprestimo));
    A.responder('seguro', pl.seguro ? 'sim' : 'nao');
    A.responder('fundo', pl.fundo > 0 ? 'sim' : 'nao');
  }

  function guardar() { store.set(S); enviarResumo(); }
  function mudar(fn) { fn(S); guardar(); render(); }
  function produto() { return S.plano.produtoId ? L.produtoDe(C, S.plano.produtoId) : null; }
  function rondaPorId(id) { return C.rondas.filter(function (r) { return r.id === id; })[0]; }

  function estrelas(n) {
    var s = h('span', { class: 'estrelas', 'aria-label': n + (n === 1 ? ' estrela' : ' estrelas') + ' em 5' });
    for (var i = 1; i <= 5; i++) s.append(h('span', { class: i <= n ? '' : 'apagada' }, '★'));
    return s;
  }

  function indicador(rotulo, valor, classe) {
    return h('div', { class: 'indicador' },
      h('span', { class: 'indicador__rotulo' }, rotulo),
      h('span', { class: 'indicador__valor ' + (classe || '') }, valor));
  }

  function escolha(texto, ativo, onclick, extra) {
    return h('button', Object.assign({ type: 'button', class: 'cartao cartao--escolha', 'aria-pressed': ativo ? 'true' : 'false', onclick: onclick }, extra || {}), texto);
  }

  function stepper(rotulo, valorTexto, menos, mais, podeMenos, podeMais) {
    return h('div', null,
      h('label', null, rotulo),
      h('div', { class: 'stepper' },
        h('button', { type: 'button', class: 'botao', 'aria-label': 'Menos', 'data-foco': rotulo + '|menos', onclick: menos, disabled: !podeMenos }, '−'),
        h('output', null, valorTexto),
        h('button', { type: 'button', class: 'botao', 'aria-label': 'Mais', 'data-foco': rotulo + '|mais', onclick: mais, disabled: !podeMais }, '+')));
  }

  /* ---------- Passo: nome ---------- */
  function passoNome() {
    var input = h('input', { type: 'text', id: 'nome', maxlength: '30', placeholder: 'Ex.: Os Duendes Poupados', value: S.nomeEquipa });
    function seguir(ev) {
      ev.preventDefault();
      var nome = input.value.trim();
      if (!nome) { input.focus(); return; }
      mudar(function (s) { s.nomeEquipa = nome; s.passo = 'planear'; });
    }
    return h('form', { class: 'cartao pilha', style: 'max-width:620px;margin:40px auto', onsubmit: seguir },
      h('h2', null, 'Olá, empresários!'),
      h('p', null, 'Hoje a vossa equipa vai montar uma banca na feira de Natal. O lucro vai para uma causa escolhida pela turma.'),
      h('label', { for: 'nome' }, 'Nome da equipa'),
      input,
      h('button', { class: 'botao botao--banca botao--grande', type: 'submit' }, 'Começar'));
  }

  /* ---------- Passo: planear ---------- */
  function corrigirPlano(s) {
    if (s.plano.produtoId && s.plano.emprestimo && s.plano.seguro !== null) {
      var v = L.validarPlano(s.plano, C);
      s.plano.fundo = v.fundo;
      s.plano.quantidade = v.quantidade;
      s.plano.preco = v.preco;
    }
  }

  function passoPlanear() {
    var p = produto();
    var pl = S.plano;
    var pronto = !!(p && pl.emprestimo && pl.seguro !== null);
    var col = h('div', null);

    col.append(h('section', { class: 'bloco' },
      h('h2', null, h('span', { class: 'n' }, '1'), 'O que vão vender?'),
      h('div', { class: 'produtos' }, C.produtos.map(function (pr) {
        return escolha([
          h('span', { class: 'emoji', 'aria-hidden': 'true' }, pr.emoji),
          h('strong', null, pr.nome),
          h('span', { class: 'discreto' }, 'Fazer 1 custa ' + eur(pr.custo)),
          h('br'),
          h('span', { class: 'discreto' }, 'Preço normal: ' + eur(pr.sugerido)),
        ], pl.produtoId === pr.id, function () {
          mudar(function (s) {
            s.plano.produtoId = pr.id;
            s.plano.preco = pr.sugerido;
            s.plano.quantidade = 0;
            corrigirPlano(s);
          });
        }, { class: 'cartao cartao--escolha produto' });
      }))));

    col.append(h('section', { class: 'bloco' },
      h('h2', null, h('span', { class: 'n' }, '2'), 'Quanto pedem ao Banco da Turma?'),
      h('p', { class: 'discreto' }, 'O banco empresta o dinheiro para começar. No fim, têm de devolver tudo mais ' + Math.round(C.juro * 100) + '% de juro.'),
      h('div', { class: 'opcoes-linha' }, C.emprestimos.map(function (v) {
        return escolha([
          h('strong', { style: 'font-size:1.4em' }, eur(v)),
          h('br'),
          h('span', null, 'Devolvem ' + eur(L.devolver(v, C.juro))),
          h('br'),
          h('span', { class: 'discreto' }, 'O juro é de ' + eur(LF.arred(v * C.juro))),
        ], pl.emprestimo === v, function () {
          mudar(function (s) { s.plano.emprestimo = v; corrigirPlano(s); });
        });
      }))));

    col.append(h('section', { class: 'bloco' },
      h('h2', null, h('span', { class: 'n' }, '3'), 'E se correr mal?'),
      h('p', { class: 'discreto' }, 'Na feira podem acontecer imprevistos. Um seguro custa ' + eur(C.seguro) + ' e paga o material que se estragar.'),
      h('div', { class: 'opcoes-linha' },
        escolha([h('strong', null, '🛡️ Com seguro'), h('br'), h('span', { class: 'discreto' }, 'Pagam ' + eur(C.seguro) + ' agora')], pl.seguro === true,
          function () { mudar(function (s) { s.plano.seguro = true; corrigirPlano(s); }); }),
        escolha([h('strong', null, 'Sem seguro'), h('br'), h('span', { class: 'discreto' }, 'Arriscam')], pl.seguro === false,
          function () { mudar(function (s) { s.plano.seguro = false; corrigirPlano(s); }); })),
      pronto ? h('div', { style: 'margin-top:16px' },
        stepper('Fundo de emergência (dinheiro guardado para imprevistos)', eur(pl.fundo),
          function () { mudar(function (s) { s.plano.fundo = Math.max(0, s.plano.fundo - 1); corrigirPlano(s); }); },
          function () { mudar(function (s) { s.plano.fundo += 1; corrigirPlano(s); }); },
          pl.fundo > 0, pl.fundo + 1 <= pl.emprestimo - C.decoracao - (pl.seguro ? C.seguro : 0))) : null));

    if (pronto) {
      var max = L.maxQuantidade(p, pl.emprestimo, pl.seguro, pl.fundo, C);
      col.append(h('section', { class: 'bloco' },
        h('h2', null, h('span', { class: 'n' }, '4'), 'Quantos fazem e a que preço?'),
        h('div', { class: 'grelha' },
          stepper('Quantidade (máximo ' + max + ')', String(pl.quantidade),
            function () { mudar(function (s) { s.plano.quantidade = Math.max(0, s.plano.quantidade - 1); }); },
            function () { mudar(function (s) { s.plano.quantidade = Math.min(max, s.plano.quantidade + 1); }); },
            pl.quantidade > 0, pl.quantidade < max),
          stepper('Preço de venda de cada um', eur(pl.preco),
            function () { mudar(function (s) { s.plano.preco = LF.arred(s.plano.preco - 0.1); corrigirPlano(s); }); },
            function () { mudar(function (s) { s.plano.preco = LF.arred(s.plano.preco + 0.1); corrigirPlano(s); }); },
            pl.preco > L.limitesPreco(p).min + 0.001, pl.preco < L.limitesPreco(p).max - 0.001)),
        h('div', { class: 'linha-flex', style: 'margin-top:12px' },
          h('button', { type: 'button', class: 'botao botao--pequeno', onclick: function () { mudar(function (s) { s.plano.quantidade = max; }); } }, 'Usar o máximo (' + max + ')')),
        h('p', { class: 'discreto', style: 'margin-top:12px' }, 'Dica: um preço muito alto afasta clientes. Um preço baixo vende mais, mas cada venda dá menos.')));
    }

    var podeSeguir = pronto && pl.quantidade > 0;
    col.append(h('button', { type: 'button', class: 'botao botao--banca botao--grande', disabled: !podeSeguir,
      onclick: function () { mudar(function (s) { s.passo = 'previsao'; }); } }, 'Já decidimos! →'));
    if (pronto && pl.quantidade === 0) col.append(h('p', { class: 'discreto' }, 'Escolham quantos produtos vão fazer.'));

    return h('div', { class: 'planear' }, col, painelOrcamento(false));
  }

  function painelOrcamento(revelar) {
    var p = produto();
    var pl = S.plano;
    var t = h('table');
    function linha(rotulo, valor, classe) { t.append(h('tr', { class: classe || '' }, h('td', null, rotulo), h('td', { class: 'num' }, valor))); }
    function grupo(rotulo) { t.append(h('tr', { class: 'grupo' }, h('td', { colspan: '2' }, rotulo))); }
    if (!p || !pl.emprestimo || pl.seguro === null) {
      return h('aside', { class: 'cartao orcamento' }, h('h2', null, '📒 O vosso orçamento'),
        h('p', { class: 'discreto' }, 'Escolham o produto, o empréstimo e o seguro para ver as contas.'));
    }
    var o = L.orcamentoPrevisto(pl, C);
    var caixa = LF.arred(pl.emprestimo - o.fixas - o.seguro - o.variaveis);
    grupo('Agora');
    linha('Empréstimo do banco', '+' + eur(pl.emprestimo), 'positivo');
    linha('Decoração da banca (fixa)', '−' + eur(o.fixas));
    if (o.seguro) linha('Seguro', '−' + eur(o.seguro));
    linha(pl.quantidade + ' × ' + p.nome + ' (variável)', '−' + eur(o.variaveis));
    linha('Fica na caixa', eur(caixa), 'total');
    if (pl.fundo) t.append(h('tr', null, h('td', { colspan: '2', class: 'discreto' }, 'Deste dinheiro, ' + eur(pl.fundo) + ' são o fundo de emergência.')));
    grupo('Se venderem tudo');
    linha('Vendas: ' + pl.quantidade + ' × ' + eur(pl.preco), '+' + eur(o.rendimento), 'positivo');
    linha('Devolver ao banco', '−' + eur(L.devolver(pl.emprestimo, C.juro)));
    linha('Lucro previsto', revelar ? eur(o.saldoPrevisto) : h('span', { class: 'mistério', title: 'Escrevam primeiro a vossa previsão' }, '?'), 'total');
    return h('aside', { class: 'cartao orcamento' }, h('h2', null, '📒 O vosso orçamento'), t);
  }

  /* ---------- Passo: previsão ---------- */
  function passoPrevisao() {
    var o = L.orcamentoPrevisto(S.plano, C);
    var input = h('input', { type: 'number', id: 'prev', step: 'any', inputmode: 'decimal', placeholder: 'em euros', value: S.previsao === null ? '' : String(S.previsao) });
    var conteudo = h('div', { class: 'cartao pilha' },
      h('h2', null, '🔮 Façam uma previsão'),
      h('p', null, 'Se venderem tudo, quanto dinheiro vos fica depois de devolverem o empréstimo ao banco?'));
    if (!S.previsaoRevelada) {
      conteudo.append(h('form', { class: 'pilha', onsubmit: function (ev) {
        ev.preventDefault();
        var v = parseFloat(String(input.value).replace(',', '.'));
        if (isNaN(v)) { input.focus(); return; }
        mudar(function (s) { s.previsao = v; s.previsaoRevelada = true; });
      } }, h('label', { for: 'prev' }, 'A nossa previsão (€)'), input,
        h('div', { class: 'linha-flex' },
          h('button', { type: 'submit', class: 'botao botao--banca' }, 'Ver as contas'),
          h('button', { type: 'button', class: 'botao', onclick: function () { mudar(function (s) { s.passo = 'planear'; }); } }, '← Mudar o plano'))));
    } else {
      var dif = LF.arred(o.saldoPrevisto - S.previsao);
      conteudo.append(
        h('p', { class: Math.abs(dif) <= 1 ? 'aviso-ok' : 'aviso-info' },
          Math.abs(dif) <= 1 ? 'Muito bem! A vossa previsão (' + eur(S.previsao) + ') está quase igual às contas.' :
            'Previram ' + eur(S.previsao) + '. As contas dizem ' + eur(o.saldoPrevisto) + '. Vejam no orçamento onde está a diferença.'),
        h('p', { class: 'discreto' }, 'Atenção: isto é só se venderem TUDO. Na feira, as coisas nem sempre correm como planeado…'),
        h('button', { type: 'button', class: 'botao botao--banca botao--grande', onclick: function () {
          mudar(function (s) { s.jogo = L.estadoInicial(L.validarPlano(s.plano, C), C); s.passo = 'feira'; });
          enviarPlano(S.jogo.plano);
        } }, 'Abrir a banca! 🎄'));
    }
    return h('div', { class: 'planear' }, conteudo, painelOrcamento(S.previsaoRevelada));
  }

  /* ---------- Passo: feira ---------- */
  function estadoBanca() {
    var j = S.jogo;
    return h('div', { class: 'estado-banca' },
      indicador('Dinheiro na caixa', eur(j.caixa)),
      indicador('Produtos por vender', String(j.stock)),
      indicador('Preço', eur(j.preco)),
      h('div', { class: 'indicador' }, h('span', { class: 'indicador__rotulo' }, 'Reputação'), estrelas(j.reputacao)),
      indicador('Rondas jogadas', j.rondasAplicadas.length + ' de 3'));
  }

  function proximaRonda() {
    for (var i = 0; i < C.rondas.length; i++) if (S.jogo.rondasAplicadas.indexOf(C.rondas[i].id) === -1) return C.rondas[i];
    return null;
  }

  function passoFeira() {
    var wrap = h('div', null, h('h2', null, 'A feira'), estadoBanca());
    if (S.ultimoResultado !== null) { wrap.append(resultadoRonda()); return wrap; }
    if (S.rondaAberta) { wrap.append(ecraRonda(rondaPorId(S.rondaAberta))); return wrap; }

    var prox = proximaRonda();
    /* Na aula em direto a ronda abre quando o professor avança; o código só aparece sem rede. */
    if (A && (!A.semRede() || A.libertado(prox.codigo))) {
      wrap.append(A.libertado(prox.codigo)
        ? h('div', { class: 'cartao pilha centro', style: 'max-width:560px;margin:24px auto' },
            h('h3', null, 'Ronda ' + prox.id + ' de ' + C.rondas.length),
            h('p', null, 'A ronda já abriu!'),
            h('button', { type: 'button', class: 'botao botao--banca botao--grande', onclick: function () {
              mudar(function (s) { s.rondaAberta = prox.id; s.escolhas = {}; });
            } }, 'Entrar na ronda ' + prox.id))
        : h('div', { class: 'cartao pilha centro', style: 'max-width:560px;margin:24px auto' },
            h('h3', null, 'Ronda ' + prox.id + ' de ' + C.rondas.length),
            h('p', null, '⏳ A ronda ' + prox.id + ' começa quando o professor avançar.'),
            h('p', { class: 'discreto' }, prox.id === 1 ? 'Enquanto esperam: combinem na equipa o que fazem se correr mal.' : 'Enquanto esperam: o que fariam diferente na ronda anterior?')));
      return wrap;
    }
    var erro = h('p', { class: 'aviso-erro escondido', role: 'alert' });
    var input = h('input', { type: 'text', class: 'campo-codigo', id: 'codigo', autocomplete: 'off', maxlength: '12', 'aria-label': 'Código da ronda' });
    wrap.append(h('form', { class: 'cartao pilha centro', style: 'max-width:560px;margin:24px auto', onsubmit: function (ev) {
      ev.preventDefault();
      var cod = LF.normalizarCodigo(input.value);
      var r = C.rondas.filter(function (x) { return LF.normalizarCodigo(x.codigo) === cod; })[0];
      var msg = null;
      if (!r) msg = 'Esse código não existe. Confirmem no quadro.';
      else if (S.jogo.rondasAplicadas.indexOf(r.id) !== -1) msg = 'Já jogaram esta ronda!';
      else if (r.id !== prox.id) msg = 'Ainda não é a vez dessa ronda. Esperem pelo professor.';
      if (msg) { erro.textContent = msg; erro.classList.remove('escondido'); input.select(); return; }
      mudar(function (s) { s.rondaAberta = r.id; s.escolhas = {}; });
    } },
      h('h3', null, 'Ronda ' + prox.id + ' de ' + C.rondas.length),
      h('label', { for: 'codigo' }, 'Escrevam o código que está no quadro'),
      input, erro,
      h('button', { type: 'submit', class: 'botao botao--banca botao--grande' }, 'Entrar na ronda')));
    setTimeout(function () { input.focus(); }, 0);
    return wrap;
  }

  function ecraRonda(r) {
    var j = S.jogo;
    var p = produto();
    var e = S.escolhas;
    var box = h('div', { class: 'pilha' });
    box.append(h('div', { class: 'cartao evento linha-flex' },
      h('span', { class: 'emoji', 'aria-hidden': 'true' }, r.emoji),
      h('div', null, h('h3', null, 'Ronda ' + r.id), h('p', { style: 'font-size:1.15em;margin:0' }, r.evento))));

    if (r.id === 2) {
      var dan = Math.floor(j.stock / 4);
      var info = dan > 0
        ? h('div', { class: 'cartao pilha' },
          h('p', null, 'Estragaram-se ', h('strong', null, dan + (dan === 1 ? ' produto' : ' produtos')), '.'),
          j.plano.seguro ? h('p', { class: 'aviso-ok' }, '🛡️ Têm seguro! Vão receber ' + eur(dan * p.custo) + ' pelo material estragado.')
            : h('p', { class: 'aviso-info' }, 'Não têm seguro: o material estragado é dinheiro perdido.'))
        : h('div', { class: 'cartao pilha' },
          h('p', null, j.stock === 0 ? 'Já não tinham produtos na banca, por isso o vento não estragou nada.' : 'Tinham tão poucos produtos que o vento não estragou nenhum.'));
      var maxRepor = Math.min(Math.floor(LF.arred(j.plano.fundo / p.custo) + 1e-9), Math.floor(LF.arred(j.caixa / p.custo) + 1e-9));
      if (j.plano.fundo > 0 && maxRepor > 0) {
        var repor = e.repor || 0;
        info.append(stepper('Usar o fundo de emergência para fazer mais produtos? (cada um custa ' + eur(p.custo) + ')', String(repor),
          function () { mudar(function (s) { s.escolhas.repor = Math.max(0, (s.escolhas.repor || 0) - 1); }); },
          function () { mudar(function (s) { s.escolhas.repor = Math.min(maxRepor, (s.escolhas.repor || 0) + 1); }); },
          repor > 0, repor < maxRepor));
      } else if (j.plano.fundo === 0) {
        info.append(h('p', { class: 'discreto' }, 'Não guardaram fundo de emergência, por isso não podem repor material.'));
      }
      box.append(info);
    }

    if (r.estrategias) {
      box.append(h('div', { class: 'cartao pilha' }, h('h3', null, 'O que fazem?'),
        h('div', { class: 'opcoes-linha' }, r.estrategias.map(function (op) {
          return escolha(op.texto, e.estrategia === op.id, function () { mudar(function (s) { s.escolhas.estrategia = op.id; }); });
        }))));
    }

    /* Na ronda 2 o dilema é sobre os produtos com defeito: sem produtos, não há dilema. */
    var comDefeito = r.id === 2 ? L.defeituososPrevistos(j, e.repor || 0, C) : null;
    var semDilema = comDefeito === 0;
    if (semDilema) {
      box.append(h('div', { class: 'cartao pilha' },
        h('h3', null, '🤔 Dilema'),
        h('p', null, 'Não têm produtos com defeito, por isso nesta ronda não há dilema.')));
    } else {
      box.append(h('div', { class: 'cartao pilha' },
        h('h3', null, '🤔 Dilema'),
        h('p', { style: 'font-size:1.1em' }, r.dilema.pergunta),
        comDefeito !== null && comDefeito < C.defeitos
          ? h('p', { class: 'discreto' }, 'Como têm poucos produtos, na vossa banca ' + (comDefeito === 1 ? 'é só 1 produto.' : 'são só ' + comDefeito + ' produtos.'))
          : null,
        h('div', { class: 'opcoes-linha' }, r.dilema.opcoes.map(function (op) {
          return escolha(op.texto, e.dilema === op.id, function () { mudar(function (s) { s.escolhas.dilema = op.id; }); });
        }))));
    }

    var pronto = (semDilema || !!e.dilema) && (!r.estrategias || !!e.estrategia);
    box.append(h('button', { type: 'button', class: 'botao botao--banca botao--grande', disabled: !pronto, onclick: function () {
      if (A) {
        if (S.escolhas.dilema) A.responder('r' + r.id + '-dilema', S.escolhas.dilema);
        if (S.escolhas.estrategia) A.responder('r' + r.id + '-estrategia', S.escolhas.estrategia);
      }
      mudar(function (s) {
        s.jogo = L.aplicarRonda(s.jogo, r, s.escolhas, C);
        s.ultimoResultado = s.jogo.historico.length - 1;
        s.rondaAberta = null;
      });
    } }, 'Vender! 🛍️'));
    if (!pronto) box.append(h('p', { class: 'discreto' }, 'Respondam a tudo para poderem vender.'));
    return box;
  }

  function resultadoRonda() {
    var j = S.jogo;
    var hst = j.historico[S.ultimoResultado];
    var r = rondaPorId(hst.ronda);
    var op = r.dilema.opcoes.filter(function (o) { return o.id === hst.dilema; })[0];
    var nums = h('div', { class: 'resultado-numeros' },
      indicador('Vendidos', String(hst.vendidas + (hst.defeituososVendidos || 0))),
      indicador('Dinheiro ganho', '+' + eur(hst.receita), 'positivo'));
    if (hst.danificados) nums.append(indicador('Estragados', String(hst.danificados), 'negativo'));
    if (hst.indemnizacao) nums.append(indicador('Pago pelo seguro', '+' + eur(hst.indemnizacao), 'positivo'));
    if (hst.repostos) nums.append(indicador('Produtos repostos', String(hst.repostos)));
    var ultima = j.rondasAplicadas.length === C.rondas.length;
    return h('div', { class: 'cartao pilha' },
      h('h3', null, 'Resultado da ronda ' + r.id),
      nums,
      op ? h('p', { class: op.honesta ? 'aviso-ok' : 'aviso-info' }, op.feedback) : null,
      j.stock === 0 && hst.vendidas + (hst.defeituososVendidos || 0) > 0 ? h('p', { class: 'aviso-ok' }, 'Venderam tudo! 🎉') : null,
      h('button', { type: 'button', class: 'botao botao--banca botao--grande', onclick: function () {
        mudar(function (s) { s.ultimoResultado = null; if (ultima) s.passo = 'fecho'; });
      } }, ultima ? 'Fechar as contas →' : 'Continuar'));
  }

  /* ---------- Passo: fecho ---------- */
  function passoFecho() {
    var f = L.fecho(S.jogo, C);
    var box = h('div', { class: 'cartao pilha', style: 'max-width:760px;margin:0 auto' },
      h('h2', null, '🧮 Fecho de contas'),
      h('div', { class: 'resultado-numeros' },
        indicador('Dinheiro na caixa', eur(f.caixa)),
        indicador('Devolver ao banco', '−' + eur(f.devolver), 'negativo'),
        indicador('Fica', eur(f.lucro), f.lucro >= 0 ? 'positivo' : 'negativo')),
      S.jogo.stock > 0 ? h('p', { class: 'discreto' }, (S.jogo.stock === 1 ? 'Sobrou 1 produto por vender. Já não vale dinheiro: o material foi pago, mas ninguém o comprou.' : 'Sobraram ' + S.jogo.stock + ' produtos por vender. Já não valem dinheiro: o material foi pago, mas ninguém os comprou.')) : null);

    if (f.lucro <= 0) {
      var ta = h('textarea', { id: 'melhoria', rows: '3' }, S.melhoria);
      box.append(
        h('p', { class: 'aviso-info' }, f.lucro < 0
          ? 'Ficaram a dever ' + eur(-f.lucro) + ' ao banco. Isto acontece a empresas a sério: gastaram mais do que ganharam. Não faz mal, estão aqui para aprender!'
          : 'Ficaram a zero: pagaram tudo, mas não sobrou nada.'),
        h('label', { for: 'melhoria' }, 'O que fariam diferente?'), ta,
        h('button', { type: 'button', class: 'botao botao--banca botao--grande', onclick: function () {
          var txt = ta.value;
          mudar(function (s) { s.melhoria = txt; s.passo = 'final'; });
        } }, 'Ver o cartão final →'));
      return box;
    }

    var rep = S.reparticao;
    var dist = L.repartir(f.lucro, rep.pctDoar, rep.pctPoupar);
    function slider(id, rotulo, valor, max, aoMudar) {
      var input = h('input', { type: 'range', id: id, min: '0', max: String(Math.round(max * 100)), step: '5', value: String(Math.round(valor * 100)) });
      input.addEventListener('change', function () { aoMudar(Number(input.value) / 100); });
      input.addEventListener('input', function () { aoMudar(Number(input.value) / 100, true); });
      return h('div', null, h('label', { for: id }, rotulo), input);
    }
    var resumo = h('div', { class: 'resultado-numeros', id: 'resumo-rep' });
    function pintarResumo(d) {
      resumo.replaceChildren(
        indicador('💝 Doar à causa', eur(d.doar), 'positivo'),
        indicador('🐷 Poupar', eur(d.poupar)),
        indicador('🔁 Reinvestir na banca', eur(d.reinvestir)));
    }
    pintarResumo(dist);
    function atualizar(campo, v, soPintar) {
      var novo = { pctDoar: rep.pctDoar, pctPoupar: rep.pctPoupar };
      novo[campo] = v;
      if (novo.pctDoar + novo.pctPoupar > 1) novo[campo === 'pctDoar' ? 'pctPoupar' : 'pctDoar'] = LF.arred(1 - v);
      if (soPintar) { pintarResumo(L.repartir(f.lucro, novo.pctDoar, novo.pctPoupar)); return; }
      mudar(function (s) { s.reparticao = novo; });
    }
    box.append(
      h('p', { class: 'aviso-ok' }, 'Têm um lucro de ' + eur(f.lucro) + '! O que fazem com ele?'),
      slider('doar', 'Quanto doam à causa da turma? (' + Math.round(rep.pctDoar * 100) + '%)', rep.pctDoar, 1, function (v, so) { atualizar('pctDoar', v, so); }),
      slider('poupar', 'Quanto poupam? (' + Math.round(rep.pctPoupar * 100) + '%)', rep.pctPoupar, 1, function (v, so) { atualizar('pctPoupar', v, so); }),
      h('p', { class: 'discreto' }, 'O resto fica para reinvestir na banca no próximo ano.'),
      resumo,
      h('button', { type: 'button', class: 'botao botao--banca botao--grande', onclick: function () { mudar(function (s) { s.passo = 'final'; }); } }, 'Ver o cartão final →'));
    return box;
  }

  /* ---------- Passo: final ---------- */
  function passoFinal() {
    var f = L.fecho(S.jogo, C);
    var dist = L.repartir(f.lucro, S.reparticao.pctDoar, S.reparticao.pctPoupar);
    var o = L.orcamentoPrevisto(S.jogo.plano, C);
    return h('div', { class: 'cartao cartao-final pilha' },
      h('p', { class: 'discreto', style: 'margin:0' }, 'Cartão final'),
      h('h2', null, S.nomeEquipa),
      h('p', null, A ? 'Os teus 3 números já chegaram ao projetor:' : 'Mostrem estes 3 números ao professor:'),
      h('div', { class: 'numeros-professor' },
        h('div', null, h('span', null, 'Lucro'), h('strong', { class: f.lucro >= 0 ? 'positivo' : 'negativo' }, eur(f.lucro))),
        h('div', null, h('span', null, 'Reputação'), h('strong', null, f.reputacaoFinal + ' ★')),
        h('div', null, h('span', null, 'Doado'), h('strong', null, eur(dist.doar)))),
      S.jogo.penalizacaoFinal ? h('p', { class: 'aviso-info' }, 'Um cliente descobriu que o cartaz mentia: a reputação baixou ' + S.jogo.penalizacaoFinal + (S.jogo.penalizacaoFinal === 1 ? ' estrela.' : ' estrelas.')) : null,
      h('table', null,
        h('tr', null, h('td', null, 'A vossa previsão (se vendessem tudo)'), h('td', { class: 'num' }, eur(S.previsao))),
        h('tr', null, h('td', null, 'As contas (se vendessem tudo)'), h('td', { class: 'num' }, eur(o.saldoPrevisto))),
        h('tr', { class: 'total' }, h('td', null, 'O que aconteceu mesmo'), h('td', { class: 'num' }, eur(f.lucro)))),
      dist.poupar || dist.reinvestir ? h('p', { class: 'discreto' }, 'Pouparam ' + eur(dist.poupar) + ' e vão reinvestir ' + eur(dist.reinvestir) + '.') : null,
      S.melhoria ? h('p', null, h('strong', null, 'Para a próxima: '), S.melhoria) : null);
  }

  /* ---------- Render ---------- */
  var ultimoPasso = null;
  function devolverFoco(foco) {
    var el = null;
    if (foco.charAt(0) === '#') el = document.getElementById(foco.slice(1));
    else {
      app.querySelectorAll('[data-foco]').forEach(function (x) { if (x.getAttribute('data-foco') === foco) el = x; });
      /* No limite o botão fica desativado: passa o foco para o botão do lado. */
      if (el && el.disabled) el = el.parentNode.querySelector('button:not([disabled])');
    }
    if (el) el.focus({ preventScroll: true });
  }

  function render() {
    if (A && S.passo === 'nome' && A.nomeEquipa()) { S.nomeEquipa = A.nomeEquipa(); S.passo = 'planear'; guardar(); }
    var passos = document.getElementById('passos');
    passos.replaceChildren.apply(passos, PASSOS.map(function (p) {
      return h('span', { 'aria-current': p.id === S.passo ? 'step' : null }, p.rotulo);
    }));
    var vistas = { nome: passoNome, planear: passoPlanear, previsao: passoPrevisao, feira: passoFeira, fecho: passoFecho, final: passoFinal };
    var scrollY = window.scrollY;
    /* Guardar o controlo com foco (botões + e −, barras) para o devolver depois de redesenhar. */
    var ativo = document.activeElement;
    var foco = ativo && app.contains(ativo) ? (ativo.getAttribute('data-foco') || (ativo.id ? '#' + ativo.id : null)) : null;
    app.replaceChildren((vistas[S.passo] || passoNome)());
    if (foco && S.passo === ultimoPasso) devolverFoco(foco);
    window.scrollTo(0, S.passo === ultimoPasso ? scrollY : 0);
    ultimoPasso = S.passo;
  }

  document.getElementById('recomecar').addEventListener('click', function () {
    if (!window.confirm('Começar de novo? Perdem todas as decisões desta equipa.')) return;
    store.reset();
    S = store.get();
    render();
    window.scrollTo(0, 0);
  });
  if (!store.persistente) {
    document.getElementById('aviso-memoria').textContent = 'Não fechem esta página: neste navegador o progresso não fica guardado.';
  }
  if (A) {
    /* Só redesenha quando importa: não apaga o que o aluno está a escrever. */
    A.aoMudar(function () { if (S.passo === 'nome' || (S.passo === 'feira' && !S.rondaAberta && S.ultimoResultado === null)) render(); });
    document.getElementById('recomecar').classList.add('escondido');
  }
  render();
  enviarResumo();
})();
