/* Estrutura comum das mesas do professor (projetor).
 * Uso: LF.criarMesa({ chave, fases, estadoExtra, render: function (fase, S, ctx) { return elemento; } }) */
(function (root) {
  'use strict';
  var h = root.LF.h;

  function criarMesa(opts) {
    var inicial = Object.assign({ fase: 0, qQuadro: 0, qVer: false }, opts.estadoExtra || {});
    var store = root.LF.criarEstado(opts.chave, inicial);
    var S = store.get();
    /* Se as fases foram editadas e a fase guardada já não existe, volta ao início. */
    if (!(S.fase >= 0 && S.fase < opts.fases.length)) S.fase = 0;
    var palco = document.getElementById('palco');
    var nav = document.getElementById('fases');
    var relogio = root.LF.temporizador(document.getElementById('relogio'), 0);
    var botaoRelogio = document.getElementById('relogio-botao');
    var faseRenderizada = -1;
    var ctx = {};

    function guardar() { store.set(S); }
    ctx.mudar = function (fn) { fn(S); guardar(); render(); };
    ctx.guardarSemRender = function (fn) { fn(S); guardar(); };
    ctx.estado = function () { return S; };

    /* Aula em direto (QR + iPads dos alunos), se a página carregou aula-mesa.js. */
    if (opts.aula && root.LF.aulaMesa) {
      ctx.aula = root.LF.aulaMesa({ atividade: opts.aula.atividade, fases: opts.fases, codigos: opts.aula.codigos, pergunta: opts.aula.pergunta });
      var rodape = document.querySelector('.mesa-rodape');
      var notasBotao = document.getElementById('notas');
      if (rodape && notasBotao) notasBotao.parentNode.insertBefore(ctx.aula.rodape(), notasBotao);
      ctx.novaAula = function () {
        var p = ctx.aula.novaAula();
        if (p) p.then(function () { store.reset(); root.location.reload(); });
      };
      ctx.aula.aoNovaAula = ctx.novaAula;
      /* Sessão nova (QR novo): a mesa volta à primeira fase, para não libertar fases de uma aula antiga. */
      if (ctx.aula.ativa && ctx.aula.sessaoNova) { store.reset(); S = store.get(); }
    }

    function irPara(i) {
      if (i < 0 || i >= opts.fases.length) return;
      ctx.mudar(function (s) { s.fase = i; s.qQuadro = 0; s.qVer = false; });
    }

    function atualizarBotaoRelogio() {
      botaoRelogio.textContent = relogio.aCorrer() ? '⏸ Pausar' : '▶ Iniciar';
    }

    function render() {
      var f = opts.fases[S.fase];
      nav.replaceChildren.apply(nav, opts.fases.map(function (x, i) {
        return h('button', { type: 'button', 'aria-current': i === S.fase ? 'step' : null, onclick: function () { irPara(i); } }, x.titulo);
      }));
      if (faseRenderizada !== S.fase) {
        relogio.repor((f.minutos || 0) * 60);
        atualizarBotaoRelogio();
        faseRenderizada = S.fase;
        fecharNotas();
        if (ctx.aula) ctx.aula.irParaFase(S.fase);
      }
      ctx.espaco = null;
      var conteudo = opts.render(f, S, ctx);
      palco.replaceChildren(conteudo, h('div', { class: 'notas-professor' }, f.notas || ''));
      document.getElementById('anterior').disabled = S.fase === 0;
      document.getElementById('seguinte').disabled = S.fase === opts.fases.length - 1;
    }

    document.getElementById('anterior').addEventListener('click', function () { irPara(S.fase - 1); });
    document.getElementById('seguinte').addEventListener('click', function () { irPara(S.fase + 1); });
    botaoRelogio.addEventListener('click', function () {
      if (relogio.aCorrer()) relogio.pausar(); else relogio.iniciar();
      atualizarBotaoRelogio();
    });
    var botaoNotas = document.getElementById('notas');
    botaoNotas.addEventListener('click', alternarNotas);
    function alternarNotas() {
      var on = document.body.classList.toggle('ver-notas');
      botaoNotas.setAttribute('aria-pressed', on ? 'true' : 'false');
      if (on) { var n = palco.querySelector('.notas-professor'); if (n) n.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    }
    function fecharNotas() {
      document.body.classList.remove('ver-notas');
      if (botaoNotas) botaoNotas.setAttribute('aria-pressed', 'false');
    }

    /* Deslizar o dedo no palco muda de fase (iPad sem teclado). */
    var toque = null;
    palco.addEventListener('touchstart', function (ev) {
      if (ev.touches.length !== 1) { toque = null; return; }
      var t = ev.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.closest('.sem-deslizar'))) { toque = null; return; }
      toque = { x: ev.touches[0].clientX, y: ev.touches[0].clientY, em: Date.now() };
    }, { passive: true });
    palco.addEventListener('touchend', function (ev) {
      if (!toque) return;
      var dx = ev.changedTouches[0].clientX - toque.x, dy = ev.changedTouches[0].clientY - toque.y;
      var rapido = Date.now() - toque.em < 600;
      toque = null;
      if (rapido && Math.abs(dx) > 120 && Math.abs(dx) > 2.5 * Math.abs(dy)) irPara(S.fase + (dx < 0 ? 1 : -1));
    }, { passive: true });

    /* O iPad do professor não adormece durante a aula. */
    var bloqueio = null;
    function manterAcordado() {
      if (!root.navigator.wakeLock || document.visibilityState !== 'visible' || bloqueio) return;
      root.navigator.wakeLock.request('screen').then(function (b) {
        bloqueio = b;
        b.addEventListener('release', function () { bloqueio = null; });
      }).catch(function () { /* sem permissão: ignora */ });
    }
    document.addEventListener('visibilitychange', manterAcordado);
    document.addEventListener('pointerdown', manterAcordado);
    manterAcordado();

    document.addEventListener('keydown', function (ev) {
      var t = ev.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      if (ev.key === 'ArrowRight' || ev.key === 'PageDown') { ev.preventDefault(); irPara(S.fase + 1); }
      else if (ev.key === 'ArrowLeft' || ev.key === 'PageUp') { ev.preventDefault(); irPara(S.fase - 1); }
      else if (ev.key === 'n' || ev.key === 'N') { alternarNotas(); }
      else if (ev.key === ' ') {
        /* Deixa o espaço carregar num botão do palco com foco. Os botões do rodapé e das fases
         * ficam com o foco depois de um clique: aí o espaço é sempre o atalho, nunca "Seguinte" outra vez. */
        if (t && t.tagName === 'BUTTON' && palco.contains(t)) return;
        ev.preventDefault();
        if (ctx.espaco) ctx.espaco();
        else { if (relogio.aCorrer()) relogio.pausar(); else relogio.iniciar(); atualizarBotaoRelogio(); }
      }
    });

    ctx.reiniciar = function () {
      if (!window.confirm('Apagar os resultados e voltar ao início?')) return;
      store.reset(); S = store.get(); faseRenderizada = -1; render();
    };

    render();
    return ctx;
  }

  /* Tabela editável de resultados por equipa.
   * campos: [{ id, rotulo, tipo: 'texto' | 'eur' | 'num' }]; totais: function (equipas) -> elemento */
  function tabelaEquipas(ctx, campos, totais) {
    var S = ctx.estado();
    var corpo = h('tbody');
    var zonaTotais = h('div', { class: 'zona-totais' });

    function numero(v) { var n = parseFloat(String(v).replace(',', '.')); return isNaN(n) ? 0 : n; }
    function pintarTotais() { zonaTotais.replaceChildren(totais(ctx.estado().equipas)); }

    S.equipas.forEach(function (eq, i) {
      corpo.append(h('tr', null,
        campos.map(function (c) {
          var input = h('input', {
            type: c.tipo === 'texto' ? 'text' : 'number', step: c.tipo === 'eur' ? '0.01' : '1',
            'aria-label': c.rotulo + ' da equipa ' + (i + 1), value: eq[c.id] === undefined ? '' : String(eq[c.id]),
          });
          input.addEventListener('input', function () {
            ctx.guardarSemRender(function (s) { s.equipas[i][c.id] = c.tipo === 'texto' ? input.value : numero(input.value); });
            pintarTotais();
          });
          return h('td', null, input);
        }),
        h('td', null, h('button', { type: 'button', class: 'botao botao--pequeno', 'aria-label': 'Remover equipa ' + (i + 1),
          onclick: function () { ctx.mudar(function (s) { s.equipas.splice(i, 1); }); } }, '✕'))));
    });

    pintarTotais();
    return h('div', { class: 'resultados-grelha' },
      h('div', { class: 'cartao' },
        h('table', { class: 'tabela-mesa' },
          h('thead', null, h('tr', null, campos.map(function (c) { return h('th', null, c.rotulo); }), h('th'))),
          corpo),
        h('button', { type: 'button', class: 'botao botao--pequeno', style: 'margin-top:12px', disabled: S.equipas.length >= 8,
          onclick: function () { ctx.mudar(function (s) { var nova = {}; campos.forEach(function (c) { nova[c.id] = c.tipo === 'texto' ? 'Equipa ' + (s.equipas.length + 1) : 0; }); s.equipas.push(nova); }); } },
          '+ Equipa')),
      zonaTotais);
  }

  /* Sem direto: as perguntas do bilhete de saída aparecem no projetor, uma de cada vez.
   * A turma responde em voz alta ou de braço no ar; o professor mostra a resposta certa. Nada se imprime. */
  function perguntasNoQuadro(ctx, perguntas) {
    var S = ctx.estado();
    var i = Math.min(S.qQuadro || 0, perguntas.length - 1);
    var p = perguntas[i]; var ver = !!S.qVer; var ultima = i === perguntas.length - 1;
    function seguinte() {
      ctx.mudar(function (s) {
        if (!s.qVer) s.qVer = true;
        else if (s.qQuadro < perguntas.length - 1) { s.qQuadro++; s.qVer = false; }
      });
    }
    ctx.espaco = seguinte;
    return h('div', { class: 'quadro-perguntas' },
      h('p', { class: 'quadro-contador' }, 'Pergunta ' + (i + 1) + ' de ' + perguntas.length),
      h('h2', null, p.q),
      h('ol', { class: 'quadro-opcoes', type: 'A' }, p.o.map(function (o, k) {
        return h('li', { class: ver ? (k === p.certa ? 'certa' : 'apagada') : null }, o);
      })),
      h('div', { class: 'linha-flex', style: 'justify-content:center;margin-top:20px' },
        h('button', { type: 'button', class: 'botao botao-claro', disabled: i === 0 && !ver,
          onclick: function () { ctx.mudar(function (s) { if (s.qVer) s.qVer = false; else if (s.qQuadro > 0) s.qQuadro--; }); } }, '← Anterior'),
        h('button', { type: 'button', class: 'botao botao--grande', disabled: ver && ultima, onclick: seguinte },
          ver ? 'Próxima pergunta →' : 'Mostrar a resposta')));
  }

  root.LF.criarMesa = criarMesa;
  root.LF.perguntasNoQuadro = perguntasNoQuadro;
  root.LF.tabelaEquipas = tabelaEquipas;
})(typeof window !== 'undefined' ? window : globalThis);
