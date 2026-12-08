/* Swipe — mesa do professor (projetor) */
(function () {
  'use strict';
  var C = window.SWIPE_CONTEUDO;
  var L = window.SwipeLogica;
  var h = LF.h;
  var eur = LF.euros;
  var APPS = { mensagens: '💬 Mensagens', feed: '📸 InstaFeed', loja: '🛍️ Loja', email: '✉️ E-mail', banco: '🏦 Banco' };

  /* Temporizador de 30 s da votação: o mesmo elemento sobrevive aos re-renders. */
  var relogioVoto = h('span', { class: 'temporizador', 'aria-label': 'Tempo de votação' });
  var voto = LF.temporizador(relogioVoto, 30);

  function direto(ctx) { return !!(ctx.aula && ctx.aula.ativa); }

  /* Quantos alunos já chegaram a este mês (pelo resumo que cada iPad envia). */
  function progressoMes(ctx, n) {
    var el = h('p', { class: 'discreto-mesa' });
    return ctx.aula.vivo(el, function () {
      var al = ctx.aula.alunos();
      var ca = al.filter(function (a) { return (a.resumo.mes || 0) >= n; }).length;
      var acabaram = al.filter(function (a) { return (a.resumo.mesFechado || 0) >= n; }).length;
      el.textContent = ca + ' de ' + al.length + ' alunos já abriram este mês · ' + acabaram + ' já fecharam o extrato';
    });
  }

  function enderecoEquipa() {
    var url = location.href.replace(/mesa\.html.*$/, 'equipa.html');
    return url.indexOf('file:') === 0 ? 'Abram o ficheiro swipe/equipa.html' : url.replace(/^https?:\/\//, '');
  }

  function escapar(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  var OPCOES_GANCHO = [{ id: 'sim', texto: '✋ Sim, carregava' }, { id: 'nao', texto: '✊ Não carregava', certa: true }];

  /* ---------- Entrar ---------- */
  function entrar(S, ctx) {
    return h('div', null, h('h1', null, '📱 Swipe · entrem na aula'),
      ctx.aula ? ctx.aula.entrada() : h('p', null, 'Abram ' + enderecoEquipa()));
  }

  /* ---------- Gancho ---------- */
  function gancho(S, ctx) {
    var s1 = L.situacao(C, 's1');
    var cartao = C.revelacao[0];
    var texto = escapar(s1.texto);
    if (S.ganchoRevelado) {
      ['1,99 €', '24h', 'correioja-entregas.info/pt'].forEach(function (p) { texto = texto.replace(p, '<mark>' + p + '</mark>'); });
    }
    function revelar() { voto.pausar(); ctx.mudar(function (s) { s.ganchoRevelado = true; }); }
    ctx.espaco = S.ganchoRevelado ? null : revelar;
    return h('div', { class: 'gancho' },
      h('div', { class: 'tel-grande', 'aria-label': 'Telemóvel com uma mensagem nova' },
        h('div', { class: 'hora' }, '9:41'),
        h('div', { class: 'sms' }, h('b', null, '💬 Mensagens · ' + s1.remetente), h('span', { html: texto }))),
      h('div', null,
        S.ganchoRevelado
          ? h('div', null,
              h('h1', null, '🔍 Como se reconhece'),
              h('ul', { class: 'pistas' },
                h('li', null, h('strong', null, 'O truque: '), cartao.truque),
                h('li', null, h('strong', null, 'As pistas: '), cartao.reconhecer),
                h('li', null, h('strong', null, 'O que fazer: '), cartao.fazer)),
              h('p', { style: 'margin-top:20px' }, 'Hoje vão viver 4 meses no telemóvel de um jovem de 15 anos. Há mais destas pelo caminho…'))
          : h('div', null,
              h('h1', null, 'Chegou esta mensagem. Carregavas no link?'),
              direto(ctx)
                ? ctx.aula.painel('gancho', OPCOES_GANCHO, { titulo: 'Votem no iPad' })
                : h('p', { class: 'discreto-mesa' }, 'Mãos no ar: ✋ sim, carregava · ✊ não carregava'),
              h('div', { class: 'voto' },
                h('button', { type: 'button', class: 'botao botao--grande', onclick: function () { voto.repor(30); voto.iniciar(); } }, '🗳️ Votação (30 s)'),
                relogioVoto),
              h('p', null, 'Dois alunos explicam o seu voto.'),
              h('button', { type: 'button', class: 'botao botao--swipe botao--grande', onclick: revelar }, 'Revelar as pistas'))));
  }

  /* ---------- Personagem ---------- */
  function personagem() {
    var i = C.inicio;
    return h('div', { class: 'mesa-centro' },
      h('div', { style: 'font-size:2.4em' }, '🧑'),
      h('h1', null, 'Tens 15 anos, um telemóvel e uma conta bancária'),
      h('div', { class: 'personagem' },
        h('div', { class: 'cartao' }, 'Na conta', h('span', { class: 'grande' }, eur(i.conta))),
        h('div', { class: 'cartao' }, 'Mesada', h('span', { class: 'grande' }, eur(i.mesada) + '/mês')),
        h('div', { class: 'cartao' }, '🎪 Meta até junho', h('span', { class: 'grande' }, i.meta + ' €'))),
      h('p', null, 'Objetivo: juntar ' + i.meta + ' € no mealheiro para ir ao festival de verão. Formem equipas e abram:'),
      h('p', { class: 'cartao', style: 'display:inline-block;font-weight:800' }, enderecoEquipa()));
  }

  /* ---------- Meses ---------- */
  function mes(f, ctx) {
    var m = C.meses.filter(function (x) { return x.n === f.mes; })[0];
    if (direto(ctx)) {
      return h('div', { class: 'mesa-centro' },
        h('p', { class: 'discreto-mesa' }, 'Mês ' + m.n + ' de ' + C.meses.length),
        h('h1', null, '📅 ' + m.nome),
        h('p', { style: 'margin-top:16px' }, m.nome + ' já abriu nos vossos iPads.'),
        h('p', null, 'Abram cada notificação, discutam em equipa e decidam. No fim, leiam o extrato! 🏦'),
        progressoMes(ctx, m.n),
        h('p', { class: 'discreto-mesa' }, 'Sem rede? Código do mês: ', h('strong', null, m.codigo)));
    }
    return h('div', { class: 'mesa-centro' },
      h('p', { class: 'discreto-mesa' }, 'Mês ' + m.n + ' de ' + C.meses.length),
      h('h1', null, '📅 ' + m.nome),
      h('p', { style: 'margin-top:16px' }, 'Código do mês:'),
      h('div', { class: 'codigo-gigante' }, m.codigo),
      h('p', null, 'Abram cada notificação, discutam e decidam. No fim, leiam o extrato! 🏦'));
  }

  /* ---------- Resultados ---------- */
  function resultados(S, ctx) {
    if (direto(ctx)) {
      return h('div', null,
        h('h1', null, '📊 Resultados da turma'),
        h('div', { class: 'resultados-grelha' },
          ctx.aula.medias('perdido', '💸 Perdido sem dar conta (média)', eur),
          ctx.aula.medias('evitadas', '🛡️ Armadilhas evitadas (média, de ' + L.totalArmadilhas(C) + ')')),
        h('p', { class: 'discreto-mesa' }, 'Médias de quem já fechou abril. Não há classificação por dinheiro.'));
    }
    return h('div', null,
      h('h1', null, '📊 Resultados da turma'),
      LF.tabelaEquipas(ctx, [
        { id: 'nome', rotulo: 'Equipa', tipo: 'texto' },
        { id: 'perdido', rotulo: 'Perdido sem dar conta (€)', tipo: 'eur' },
        { id: 'evitadas', rotulo: 'Armadilhas evitadas (de 8)', tipo: 'num' },
      ], function (equipas) {
        var perdido = LF.arred(equipas.reduce(function (t, e) { return t + (Number(e.perdido) || 0); }, 0));
        var n = equipas.length || 1;
        var media = Math.round(equipas.reduce(function (t, e) { return t + (Number(e.evitadas) || 0); }, 0) / n * 10) / 10;
        return h('div', { class: 'grelha' },
          h('div', { class: 'cartao centro' }, h('div', null, 'A turma perdeu sem dar conta'), h('div', { class: 'total-destaque' }, eur(perdido))),
          h('div', { class: 'cartao centro' }, h('div', null, 'Média de armadilhas evitadas'), h('div', { class: 'total-destaque' }, String(media).replace('.', ',') + ' / ' + L.totalArmadilhas(C))));
      }));
  }

  /* ---------- Revelação ---------- */
  function revelacao(S, ctx) {
    var total = C.revelacao.length;
    var i = Math.min(S.cartaoRevelacao, total - 1);
    var c = C.revelacao[i];
    var s = L.situacao(C, c.situacaoId);
    function mostrar() { ctx.mudar(function (st) { st.palpiteMostrado = true; }); }
    function proximo() { ctx.mudar(function (st) { if (st.cartaoRevelacao < total - 1) { st.cartaoRevelacao++; st.palpiteMostrado = false; } }); }
    function anterior() { ctx.mudar(function (st) { if (st.cartaoRevelacao > 0) { st.cartaoRevelacao--; st.palpiteMostrado = false; } }); }
    ctx.espaco = S.palpiteMostrado ? (i < total - 1 ? proximo : null) : mostrar;
    var cabeca = h('p', { class: 'discreto-mesa centro' }, 'Armadilha ' + (i + 1) + ' de ' + total);
    if (!S.palpiteMostrado) {
      return h('div', { class: 'palpite' }, cabeca,
        h('h1', null, c.titulo),
        h('div', { class: 'lembrete' }, h('strong', null, APPS[s.app] + ' · ' + s.remetente), h('br'), s.texto.split('\n')[0].replace(/~~/g, '')),
        direto(ctx)
          ? h('div', null,
              h('div', { class: 'perguntas-palpite' },
                h('div', null, '🤔 Quantos de vocês caíram?'),
                h('div', null, '🗣️ Quem a evitou explica a pista')),
              ctx.aula.painel(s.id, s.opcoes.map(function (o) { return { id: o.id, texto: o.texto, certa: !!o.evita }; }), { titulo: 'O que a turma escolheu' }))
          : h('div', { class: 'perguntas-palpite' },
              h('div', null, '✋ Quantas equipas caíram?'),
              h('div', null, '🗣️ Quem a evitou explica a pista')),
        h('div', { class: 'navegar' },
          h('button', { type: 'button', class: 'botao botao-claro', onclick: anterior, disabled: i === 0 }, '← Anterior'),
          h('button', { type: 'button', class: 'botao botao--swipe botao--grande', onclick: mostrar }, 'Mostrar o cartão')));
    }
    return h('div', { class: 'cartao-revelacao' }, cabeca,
      h('h1', null, c.titulo),
      h('div', { class: 'quatro' },
        h('div', { class: 'cartao' }, h('h3', null, '🎣 O truque'), c.truque),
        h('div', { class: 'cartao' }, h('h3', null, '🔍 Como reconhecer'), c.reconhecer),
        h('div', { class: 'cartao' }, h('h3', null, '✅ O que fazer'), c.fazer),
        h('div', { class: 'cartao' }, h('h3', null, '🆘 Onde pedir ajuda'), c.ajuda || 'Fala com um adulto de confiança.')),
      h('div', { class: 'navegar' },
        h('button', { type: 'button', class: 'botao botao-claro', onclick: anterior, disabled: i === 0 }, '← Anterior'),
        h('button', { type: 'button', class: 'botao botao--grande', onclick: proximo, disabled: i === total - 1 }, 'Próxima armadilha →')));
  }

  /* ---------- Contra-ataque, saída, fim ---------- */
  function contra(S, ctx) {
    if (direto(ctx)) {
      return h('div', null,
        h('h1', null, '🛡️ Contra-ataque'),
        h('p', null, 'A equipa escolhe uma armadilha e discute o alerta para os alunos do 5.º e 6.º anos. Cada um escreve-o no iPad: título, 2 ou 3 pistas, o que fazer e uma frase-chave.'),
        ctx.aula.mural('Mural de alertas'));
    }
    return h('div', { class: 'mesa-centro' },
      h('h1', null, '🛡️ Contra-ataque'),
      h('p', null, 'Cada equipa escolhe uma armadilha e cria um alerta para os alunos do 5.º e 6.º anos.'),
      h('ol', { style: 'text-align:left;display:inline-block;line-height:1.6;font-size:.85em' },
        h('li', null, 'A armadilha, num título que chame a atenção.'),
        h('li', null, 'Como se reconhece (2 ou 3 pistas).'),
        h('li', null, 'O que fazer e a quem pedir ajuda.'),
        h('li', null, 'Uma frase-chave fácil de lembrar.')),
      h('p', { class: 'discreto-mesa', style: 'font-size:.75em' }, 'Usem o modelo A4. Em alternativa: um guião de vídeo de 30 segundos.'),
      h('div', { class: 'armadilhas' }, C.revelacao.map(function (c) { return h('div', null, c.titulo); })));
  }

  function saida(S, ctx) {
    if (direto(ctx)) {
      return h('div', null,
        h('h1', null, '🎟️ Bilhete de saída'),
        h('p', null, 'Respondam no iPad às mesmas 5 perguntas do início. Não conta para nota.'),
        ctx.aula.teste(C.teste));
    }
    return h('div', { class: 'mesa-centro', style: 'padding-top:24px' },
      h('div', { style: 'font-size:2.4em' }, '🎟️'),
      h('h1', null, 'Bilhete de saída'),
      h('p', null, 'Respondam sozinhos às 5 perguntas da folha. Não é um teste: serve para vermos o que aprendemos.'),
      h('p', { class: 'discreto-mesa' }, 'Entreguem também o vosso alerta.'));
  }

  function fim(S, ctx) {
    return h('div', { class: 'mesa-centro', style: 'padding-top:40px' },
      h('div', { style: 'font-size:3em' }, '📱✨'),
      h('h1', null, 'Antes de deslizar, pensa.'),
      h('p', null, 'Urgência, "grátis", "garantido" e dinheiro fácil: agora já conheces os truques.'),
      ctx.aula && ctx.aula.ativa
        ? h('div', { class: 'linha-flex', style: 'justify-content:center;margin-top:48px' },
            h('button', { type: 'button', class: 'botao botao--pequeno botao-claro', onclick: ctx.aula.terminar }, 'Terminar a sessão'),
            h('button', { type: 'button', class: 'botao botao--pequeno botao-claro', onclick: ctx.novaAula }, 'Nova aula (QR novo)'))
        : h('button', { type: 'button', class: 'botao botao--pequeno botao-claro', style: 'margin-top:48px', onclick: ctx.reiniciar }, 'Apagar resultados (nova turma)'));
  }

  LF.criarMesa({
    chave: 'lf-swipe-mesa',
    fases: C.fases,
    aula: {
      atividade: 'swipe',
      codigos: function (f) {
        if (f.mes) return [C.meses.filter(function (m) { return m.n === f.mes; })[0].codigo];
        if (f.id === 'contra') return ['#texto'];
        if (f.id === 'saida') return ['#pos'];
        return [];
      },
      pergunta: function (f) {
        return f.id === 'gancho' ? { id: 'gancho', texto: 'Chegou um SMS a pedir 1,99 € de taxas, com um link. Carregavas no link?', opcoes: OPCOES_GANCHO } : null;
      },
    },
    estadoExtra: { ganchoRevelado: false, cartaoRevelacao: 0, palpiteMostrado: false, equipas: [{ nome: 'Equipa 1', perdido: 0, evitadas: 0 }] },
    render: function (f, S, ctx) {
      if (f.id !== 'gancho') voto.pausar();
      switch (f.id) {
        case 'entrar': return entrar(S, ctx);
        case 'gancho': return gancho(S, ctx);
        case 'personagem': return personagem();
        case 'm1': case 'm2': case 'm3': case 'm4': return mes(f, ctx);
        case 'resultados': return resultados(S, ctx);
        case 'revelacao': return revelacao(S, ctx);
        case 'contra': return contra(S, ctx);
        case 'saida': return saida(S, ctx);
        default: return fim(S, ctx);
      }
    },
  });
})();
