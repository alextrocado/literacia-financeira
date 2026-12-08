/* Swipe — ecrã de equipa (telemóvel simulado) */
(function () {
  'use strict';
  var C = window.SWIPE_CONTEUDO;
  var L = window.SwipeLogica;
  var h = LF.h;
  var eur = LF.euros;

  var APPS = {
    mensagens: { nome: 'Mensagens', icone: '💬' },
    feed: { nome: 'InstaFeed', icone: '📸' },
    loja: { nome: 'Loja', icone: '🛍️' },
    email: { nome: 'E-mail', icone: '✉️' },
    banco: { nome: 'Banco', icone: '🏦' },
  };
  var IMAGENS = { s2: '🐉', s5: '🚀', s7: '🎬', s10: '👟', s11: '🎧', s12: '📱', s13: '❌', s14: '🏦' };

  var inicial = {
    passo: 'nome', nomeEquipa: '', jogo: L.estadoInicial(C),
    indice: 0, aberta: false, feedback: null, pergunta: null, transferencia: 0,
    investigadas: [],
  };
  /* Aula em direto (aluno.html com QR): cada aluno no seu iPad. Sem ela, funciona como ecrã de equipa. */
  var A = LF.aulaAluno && LF.aulaAluno.ativa ? LF.aulaAluno : null;
  var store = LF.criarEstado(A ? A.chave('lf-swipe-equipa') : 'lf-swipe-equipa', inicial);
  var S = store.get();
  var tel = document.getElementById('telemovel');

  var ultimoResumo = null;
  function enviarResumo() {
    if (!A) return;
    var j = S.jogo;
    var r = { conta: j.conta, mealheiro: j.mealheiro, perdido: j.perdido, divida: j.divida, escudo: j.escudo,
      evitadas: L.armadilhasEvitadas(j, C), mes: j.mes, mesFechado: S.mesFechado || 0 };
    var t = JSON.stringify(r);
    if (t !== ultimoResumo) { ultimoResumo = t; A.resumo(r); }
  }
  function guardar() { store.set(S); enviarResumo(); }
  function mudar(fn) { fn(S); guardar(); render(); }
  function mesInfo(n) { return C.meses.filter(function (m) { return m.n === n; })[0]; }
  function sitsMes() { return L.situacoesDoMes(S.jogo, S.jogo.mes, C); }

  /* ---------- Partes fixas ---------- */
  function barraEstado() {
    var m = mesInfo(S.jogo.mes);
    return h('div', { class: 'barra-estado' }, h('span', null, m ? m.nome.slice(0, 3) + '.' : '9:41'), h('span', { class: 'ilha' }), h('span', null, '📶 🔋'));
  }
  function widgets() {
    var j = S.jogo;
    var pct = Math.min(100, Math.round(j.mealheiro / C.inicio.meta * 100));
    var escudo = h('span', { class: 'escudo', 'aria-label': 'Segurança dos dados ' + j.escudo + ' de 5' });
    for (var i = 1; i <= 5; i++) escudo.append(h('span', { class: i <= j.escudo ? '' : 'off' }, '🛡️'));
    return h('div', { class: 'widgets' },
      h('div', { class: 'widget' }, h('small', null, 'Conta'), h('strong', null, eur(j.conta))),
      h('div', { class: 'widget' }, h('small', null, '🎪 Meta ' + C.inicio.meta + ' €'), h('strong', null, eur(j.mealheiro)),
        h('div', { class: 'barra-meta', role: 'progressbar', 'aria-valuenow': String(pct), 'aria-valuemin': '0', 'aria-valuemax': '100' }, h('span', { style: 'width:' + pct + '%' }))),
      h('div', { class: 'widget' }, h('small', null, 'Dados'), escudo));
  }
  function moldura(conteudo, extra) {
    tel.replaceChildren(barraEstado(), S.passo === 'nome' ? h('div') : widgets(),
      h('div', { class: 'ecra', id: 'ecra' }, conteudo), h('div', { class: 'barra-home' }, h('span')), extra || '');
  }

  /* ---------- Ecrãs ---------- */
  function ecraNome() {
    var input = h('input', { type: 'text', id: 'nome', maxlength: '30', placeholder: 'Nome da equipa', value: S.nomeEquipa, 'aria-label': 'Nome da equipa' });
    return h('form', { class: 'bloqueio', onsubmit: function (ev) {
      ev.preventDefault();
      var n = input.value.trim();
      if (!n) { input.focus(); return; }
      mudar(function (s) { s.nomeEquipa = n; s.passo = 'codigo'; });
    } },
      h('div', { class: 'hora' }, '9:41'),
      h('h2', { style: 'margin:0' }, 'Swipe'),
      h('p', null, 'Tens 15 anos, ' + eur(C.inicio.conta) + ' na conta e uma mesada de ' + eur(C.inicio.mesada) + '.'),
      h('p', null, h('strong', null, 'Objetivo: '), 'juntar ' + C.inicio.meta + ' € no mealheiro até junho para ir ao festival de verão. 🎪'),
      input,
      h('button', { type: 'submit', class: 'botao botao--grande' }, 'Desbloquear'));
  }

  function comecarMes(m) {
    mudar(function (s) {
      s.jogo = L.iniciarMes(s.jogo, m.n, C);
      s.passo = 'inicioMes'; s.indice = 0; s.aberta = false; s.feedback = null; s.investigadas = [];
      s.transferencia = 0;
    });
  }

  function ecraCodigo() {
    var feitos = S.jogo.mesesIniciados.length;
    var prox = mesInfo(feitos + 1);
    /* Na aula em direto o mês abre quando o professor avança; o código só aparece sem rede. */
    if (A && (!A.semRede() || A.libertado(prox.codigo))) {
      if (A.libertado(prox.codigo)) {
        return h('div', { class: 'bloqueio' },
          h('div', { class: 'hora' }, prox.nome),
          h('p', null, S.nomeEquipa),
          h('button', { type: 'button', class: 'botao botao--grande', onclick: function () { comecarMes(prox); } }, 'Começar ' + prox.nome));
      }
      return h('div', { class: 'bloqueio' },
        h('div', { class: 'hora' }, prox.nome),
        h('p', null, S.nomeEquipa),
        h('p', null, '⏳ ' + prox.nome + ' começa quando o professor avançar.'),
        h('p', { style: 'font-size:.9em;opacity:.8' }, feitos ? 'Enquanto esperam: o que fariam diferente no mês passado?' : 'Enquanto esperam: combinem na equipa como vão decidir.'));
    }
    var erro = h('p', { class: 'aviso-erro escondido', role: 'alert', style: 'color:var(--erro)' });
    var input = h('input', { type: 'text', class: 'campo-codigo', id: 'codigo', autocomplete: 'off', maxlength: '12', 'aria-label': 'Código do mês' });
    setTimeout(function () { input.focus(); }, 0);
    return h('form', { class: 'bloqueio', onsubmit: function (ev) {
      ev.preventDefault();
      var cod = LF.normalizarCodigo(input.value);
      var m = C.meses.filter(function (x) { return LF.normalizarCodigo(x.codigo) === cod; })[0];
      var msg = null;
      if (!m) msg = 'Esse código não existe. Confirmem no quadro.';
      else if (S.jogo.mesesIniciados.indexOf(m.n) !== -1) msg = 'Já jogaram ' + m.nome + '!';
      else if (m.n !== prox.n) msg = 'Ainda não é ' + m.nome + '. Esperem pelo professor.';
      if (msg) { erro.textContent = msg; erro.classList.remove('escondido'); input.select(); return; }
      comecarMes(m);
    } },
      h('div', { class: 'hora' }, prox.nome),
      h('p', null, S.nomeEquipa),
      h('label', { for: 'codigo', style: 'color:#fff' }, 'Código do mês (está no quadro)'),
      input, erro,
      h('button', { type: 'submit', class: 'botao botao--grande' }, 'Começar ' + prox.nome));
  }

  function movsDoMes() { return S.jogo.movimentos.filter(function (m) { return m.mes === S.jogo.mes; }); }

  function ecraInicioMes() {
    var j = S.jogo;
    var m = mesInfo(j.mes);
    var creditos = movsDoMes().filter(function (x) { return x.tipo === 'credito'; });
    var automaticos = movsDoMes().filter(function (x) { return x.tipo !== 'credito' && x.tipo !== 'mealheiro'; });
    var valor = Math.min(S.transferencia, j.conta);
    var out = h('output', { style: 'font-size:28px;font-weight:800' }, eur(valor));
    var resto = h('span', null, eur(j.conta - valor));
    var slider = h('input', { type: 'range', min: '0', max: String(Math.floor(j.conta)), step: '1', value: String(valor), 'aria-label': 'Poupança automática' });
    slider.addEventListener('input', function () {
      out.textContent = eur(Number(slider.value));
      resto.textContent = eur(LF.arred(j.conta - Number(slider.value)));
    });
    var rend = L.rendimentoMensal(j, C);
    return h('div', { class: 'pilha' },
      h('h2', { style: 'margin:0' }, m.nome),
      creditos.map(function (c) {
        return h('div', { class: 'notificacao app-banco' }, h('span', { class: 'icone-app' }, '🏦'),
          h('div', null, h('b', null, 'Banco'), h('span', null, 'Recebeste ' + eur(c.valor) + ' (' + c.descricao.toLowerCase() + ')')));
      }),
      automaticos.length ? h('div', { class: 'cartao', style: 'padding:12px' },
        h('strong', null, 'Pagamentos automáticos deste mês'),
        h('ul', { style: 'margin:6px 0 0;padding-left:18px' }, automaticos.map(function (a) {
          return h('li', null, a.descricao + (a.valor ? ': ' + eur(a.valor) : '') + (a.nota ? ' (' + a.nota + ')' : ''));
        })),
        j.flags.prestacoesRestantes > 0 || automaticos.some(function (a) { return a.tipo === 'prestacao'; })
          ? h('p', { class: 'discreto', style: 'margin:6px 0 0' }, 'Taxa de esforço: ' + Math.round(L.taxaEsforco(C.prestacao, rend) * 100) + '% do teu rendimento vai para a prestação.') : null) : null,
      j.divida > 0 ? h('p', { class: 'aviso-erro' }, 'Ainda deves ' + eur(j.divida) + '. Esse valor vai ser descontado no próximo mês.') : null,
      h('div', { class: 'cartao pilha', style: 'padding:14px' },
        h('strong', null, '🐷 Poupança automática ("paga-te primeiro")'),
        h('p', { class: 'discreto', style: 'margin:0' }, 'Quanto passas já da conta para o mealheiro do festival?'),
        slider, out,
        h('p', { class: 'discreto', style: 'margin:0' }, 'Fica na conta para o mês: ', resto)),
      h('button', { type: 'button', class: 'botao botao--swipe botao--grande', onclick: function () {
        var v = Number(slider.value);
        mudar(function (s) { s.jogo = L.transferirParaMealheiro(s.jogo, v); s.transferencia = v; s.passo = 'situacao'; });
      } }, 'Continuar'));
  }

  function conteudoApp(s) {
    var img = IMAGENS[s.id];
    if (s.app === 'mensagens') return h('div', { class: 'pilha' }, h('div', { class: 'bolha' }, s.texto));
    if (s.app === 'feed') {
      return h('div', { class: 'post' }, img ? h('div', { class: 'imagem' }, img) : null, h('p', null, h('strong', null, s.remetente + ' '), s.texto),
        h('div', { class: 'gostos' }, '♥ 12,4 mil · 💬 830'));
    }
    if (s.app === 'loja') {
      var corpo = h('div', { class: 'loja-item' }, img ? h('div', { class: 'imagem' }, img) : null);
      s.texto.split('\n').forEach(function (linha) {
        if (/letra pequena/.test(linha)) corpo.append(h('p', { class: 'letra-pequena' }, linha.replace(/[()]/g, '')));
        else corpo.append(h('p', { html: escapar(linha).replace(/~~(.+?)~~/g, '<span class="riscado">$1</span>') }));
      });
      if (s.especial === 'skin') {
        corpo.append(h('div', { class: 'pacotes' }, C.vmoedas.pacotes.map(function (p) {
          return h('div', null, h('strong', null, p.moedas + ' V'), h('br'), eur(p.preco));
        })));
      }
      return corpo;
    }
    if (s.app === 'email') {
      return h('div', { class: 'email' }, h('div', { class: 'de' }, 'De: ' + s.remetente), h('hr'), h('p', { style: 'margin:0' }, s.texto));
    }
    return h('div', { class: 'email' }, img ? h('div', { style: 'font-size:44px;text-align:center' }, img) : null, h('p', { style: 'margin:0' }, s.texto));
  }

  function escapar(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  function custoObrigatorio(s) {
    if (s.especial === 'reparacao') return S.jogo.flags.seguroEcra ? C.seguroEcra.franquia : C.seguroEcra.reparacao;
    return 0;
  }

  function escolherOpcao(s, o, usarMealheiro) {
    mudar(function (st) {
      var antes = { conta: st.jogo.conta, mealheiro: st.jogo.mealheiro, escudo: st.jogo.escudo, divida: st.jogo.divida };
      st.jogo = L.escolher(st.jogo, s.id, o.id, C, { usarMealheiro: !!usarMealheiro });
      if (A) A.responder(s.id, o.id);
      st.pergunta = null;
      st.feedback = { sitId: s.id, opcaoId: o.id, antes: antes };
    });
  }

  function ecraSituacao() {
    var lista = sitsMes();
    if (S.feedback) return ecraFeedback();
    var s = lista[S.indice];
    var app = APPS[s.app];
    if (!S.aberta) {
      return h('div', { class: 'pilha' },
        h('p', { class: 'discreto', style: 'text-align:center;margin:0' }, 'Notificação ' + (S.indice + 1) + ' de ' + lista.length),
        h('button', { type: 'button', class: 'notificacao app-' + s.app, onclick: function () { mudar(function (st) { st.aberta = true; }); } },
          h('span', { class: 'icone-app', 'aria-hidden': 'true' }, app.icone),
          h('div', null, h('b', null, app.nome + ' · ' + s.remetente), h('span', { class: 'previa' }, s.texto.split('\n')[0].replace(/~~/g, '')))),
        h('p', { class: 'discreto', style: 'text-align:center' }, 'Toquem na notificação para abrir.'));
    }
    var opcoes = h('div', { class: 'opcoes-tel' }, s.opcoes.map(function (o) {
      var disp = L.opcaoDisponivel(S.jogo, s.id, o.id, C);
      return h('button', { type: 'button', class: 'opcao-tel', disabled: !disp, onclick: function () {
        if (o.obrigatorio) {
          var custo = custoObrigatorio(s);
          if (S.jogo.conta < custo && S.jogo.mealheiro > 0) {
            mudar(function (st) { st.pergunta = { sitId: s.id, opcaoId: o.id, custo: custo }; });
            return;
          }
        }
        escolherOpcao(s, o, false);
      } }, o.texto, disp ? null : h('small', null, 'Saldo insuficiente'));
    }));
    return h('div', { class: 'pilha', style: 'display:flex;flex-direction:column;min-height:100%' },
      h('div', { class: 'cabeca-app' }, h('span', { class: 'icone-app', style: 'background:var(--swipe)' }, app.icone), h('span', null, s.remetente)),
      conteudoApp(s),
      opcoes);
  }

  function dialogoMealheiro() {
    if (!S.pergunta) return null;
    var s = L.situacao(C, S.pergunta.sitId);
    var o = s.opcoes.filter(function (x) { return x.id === S.pergunta.opcaoId; })[0];
    var falta = LF.arred(S.pergunta.custo - S.jogo.conta);
    return h('div', { class: 'dialogo', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'dialogo-titulo' }, h('div', null,
      h('strong', { id: 'dialogo-titulo' }, 'A conta não chega'),
      h('p', { style: 'margin:0' }, 'Custa ' + eur(S.pergunta.custo) + ' e tens ' + eur(S.jogo.conta) + ' na conta. Tirar ' + eur(falta) + ' do mealheiro do festival?'),
      h('button', { type: 'button', class: 'botao botao--swipe', onclick: function () { escolherOpcao(s, o, true); } }, 'Sim, tirar do mealheiro'),
      h('button', { type: 'button', class: 'botao', onclick: function () { escolherOpcao(s, o, false); } }, 'Não: fico a dever')));
  }

  function ecraFeedback() {
    var f = S.feedback;
    var s = L.situacao(C, f.sitId);
    var o = s.opcoes.filter(function (x) { return x.id === f.opcaoId; })[0];
    var j = S.jogo;
    var deltas = h('div', { class: 'deltas' });
    function d(rotulo, a, b, fmt) { var x = LF.arred(b - a); if (x) deltas.append(h('span', null, rotulo + ' ' + (x > 0 ? '+' : '') + fmt(x))); }
    d('Conta', f.antes.conta, j.conta, eur);
    d('Mealheiro', f.antes.mealheiro, j.mealheiro, eur);
    d('Dívida', f.antes.divida, j.divida, eur);
    d('Dados', f.antes.escudo, j.escudo, function (x) { return String(x); });
    return h('div', { class: 'pilha' },
      h('div', { class: 'cabeca-app' }, h('span', { class: 'icone-app', style: 'background:var(--swipe)' }, APPS[s.app].icone), h('span', null, s.remetente)),
      h('div', { class: 'feedback' }, h('p', { style: 'margin:0 0 8px' }, o.feedback), deltas),
      h('button', { type: 'button', class: 'botao botao--swipe botao--grande', onclick: function () {
        mudar(function (st) { st.feedback = null; st.aberta = false; st.indice += 1; });
      } }, 'Continuar'));
  }

  function ecraExtrato() {
    var j = S.jogo;
    var m = mesInfo(j.mes);
    var movs = movsDoMes();
    var saldoInicial = movs.length && movs[0].saldoInicial !== undefined ? movs[0].saldoInicial : null;
    var lista = h('div', null);
    movs.forEach(function (mv) {
      var aberta = S.investigadas.indexOf(mv.id) !== -1;
      var info = aberta ? L.investigar(j, mv.id) : null;
      var btn = h('button', { type: 'button', class: 'mov' + (aberta ? ' investigada' : ''), 'aria-expanded': aberta ? 'true' : 'false', onclick: function () {
        mudar(function (st) { if (st.investigadas.indexOf(mv.id) === -1) st.investigadas.push(mv.id); else st.investigadas.splice(st.investigadas.indexOf(mv.id), 1); });
      } },
        h('div', { class: 'linha' }, h('span', null, mv.descricao), h('span', { class: mv.valor > 0 ? 'positivo' : '' }, mv.valor ? (mv.valor > 0 ? '+' : '') + eur(mv.valor) : (mv.nota || ''))),
        mv.valor && mv.nota ? h('div', { class: 'discreto', style: 'font-size:12px' }, mv.nota) : null,
        info ? h('div', { class: 'explica' }, info.explicacao) : null);
      lista.append(btn);
      if (info && info.podeCancelar) {
        lista.append(h('div', { style: 'padding:0 14px 10px' }, h('button', { type: 'button', class: 'botao botao--pequeno', onclick: function () {
          mudar(function (st) { st.jogo = L.cancelarStream(st.jogo); });
        } }, 'Cancelar subscrição')));
      }
      if (aberta && mv.tipo === 'stream' && j.flags.stream === 'cancelada') {
        lista.append(h('p', { class: 'aviso-ok', style: 'margin:0 14px 10px' }, 'Subscrição cancelada ✔'));
      }
    });
    var ultimo = j.mes === C.meses[C.meses.length - 1].n || j.flags.bloqueada;
    return h('div', { class: 'pilha' },
      h('div', { class: 'extrato' },
        h('div', { class: 'extrato-cabeca' }, h('strong', null, '🏦 Extrato de ' + m.nome), h('br'), h('small', null, 'Toquem numa linha para investigar')),
        saldoInicial !== null ? h('div', { class: 'saldo-linha' }, h('span', null, 'Saldo inicial'), h('span', null, eur(saldoInicial))) : null,
        lista,
        h('div', { class: 'saldo-linha' }, h('span', null, 'Saldo final'), h('span', null, eur(j.conta)))),
      j.flags.bloqueada ? h('p', { class: 'aviso-erro' }, 'A tua conta está bloqueada pelas autoridades.') : null,
      h('button', { type: 'button', class: 'botao botao--swipe botao--grande', onclick: function () {
        mudar(function (st) { st.passo = ultimo ? 'final' : 'codigo'; st.investigadas = []; st.mesFechado = st.jogo.mes; });
      } }, ultimo ? 'Ver o resultado final' : 'Fechar o mês'));
  }

  function ecraFinal() {
    var j = S.jogo;
    var p = L.projecaoJunho(j, C);
    var evitadas = L.armadilhasEvitadas(j, C);
    return h('div', { class: 'pilha' },
      h('h2', { style: 'margin:0' }, S.nomeEquipa),
      j.flags.bloqueada ? h('p', { class: 'aviso-erro' }, 'A tua conta está bloqueada pelas autoridades: aceitaste ser "mula de dinheiro".') : null,
      h('div', { class: 'final-numeros' },
        h('div', null, h('small', null, 'Conta'), h('strong', null, eur(j.conta))),
        h('div', null, h('small', null, 'Mealheiro'), h('strong', null, eur(j.mealheiro))),
        h('div', null, h('small', null, 'Dados'), h('strong', null, j.escudo + '/5')),
        h('div', null, h('small', null, 'Dívida'), h('strong', null, eur(j.divida)))),
      h('div', { class: 'cartao', style: 'padding:14px' },
        h('strong', null, '🎪 Projeção para junho: ' + eur(p.valor)),
        h('p', { style: 'margin:6px 0 0' }, p.atingeMeta ? 'A este ritmo chegas à meta! 🎉' : 'A este ritmo faltam ' + eur(p.falta) + ' para os ' + C.inicio.meta + ' €.'),
        h('p', { class: 'discreto', style: 'margin:6px 0 0' }, 'Inclui o mealheiro' + (j.flags.deposito ? ', os juros do depósito' : '') + ' e tudo o que sobrar em maio e junho depois dos pagamentos fixos.')),
      h('div', { class: 'cartao', style: 'padding:14px' },
        h('strong', null, '⏳ E se poupares 50 € por mês durante 10 anos?'),
        h('p', { style: 'margin:6px 0 0' }, 'Debaixo do colchão: ' + eur(L.poupancaComposta(50, 0, 10))),
        h('p', { style: 'margin:0' }, 'A render 3% ao ano: ' + eur(L.poupancaComposta(50, 0.03, 10)) + ' (juros compostos)')),
      h('div', { class: 'para-professor' },
        h('p', { style: 'margin:0' }, 'Mostrem ao professor:'),
        h('div', { class: 'final-numeros', style: 'margin-top:8px' },
          h('div', { style: 'background:rgba(255,255,255,.12)' }, h('small', null, 'Perdido sem dar conta'), h('div', { class: 'grande' }, eur(j.perdido))),
          h('div', { style: 'background:rgba(255,255,255,.12)' }, h('small', null, 'Armadilhas evitadas'), h('div', { class: 'grande' }, evitadas + '/' + L.totalArmadilhas(C))))));
  }

  function lados() {
    var esq = document.getElementById('lado-esq');
    var dir = document.getElementById('lado-dir');
    esq.replaceChildren(
      h('h2', null, '📱 Swipe'),
      h('div', { class: 'cartao' },
        h('p', { style: 'margin:0' }, h('strong', null, S.nomeEquipa || 'A vossa equipa')),
        h('p', { style: 'margin:8px 0 0' }, 'Meta: ' + C.inicio.meta + ' € no mealheiro até junho.'),
        h('p', { style: 'margin:8px 0 0' }, 'Mesada: ' + eur(C.inicio.mesada) + '/mês' + (S.jogo.flags.explicacoes ? ' + explicações ' + eur(C.inicio.explicacoes) : '') + '.')));
    dir.replaceChildren(
      h('h2', null, 'Como jogar'),
      h('div', { class: 'cartao' }, h('ol', { style: 'margin:0;padding-left:18px;line-height:1.6' },
        h('li', null, 'Escrevam o código do mês que está no quadro.'),
        h('li', null, 'Decidam quanto poupar logo no início do mês.'),
        h('li', null, 'Abram cada notificação e discutam antes de decidir.'),
        h('li', null, 'No fim do mês, leiam o extrato com atenção.'))));
  }

  var ultimoPasso = null;
  function normalizar() {
    if (S.passo === 'situacao' && !S.feedback && (S.indice >= sitsMes().length || S.jogo.flags.bloqueada)) {
      S.passo = 'extrato'; guardar();
    }
  }

  function render() {
    if (A && S.passo === 'nome' && A.nomeEquipa()) { S.nomeEquipa = A.nomeEquipa(); S.passo = 'codigo'; guardar(); }
    normalizar();
    var vistas = { nome: ecraNome, codigo: ecraCodigo, inicioMes: ecraInicioMes, situacao: ecraSituacao, extrato: ecraExtrato, final: ecraFinal };
    var conteudo = (vistas[S.passo] || ecraNome)();
    var dialogo = dialogoMealheiro();
    moldura(conteudo, dialogo);
    /* O diálogo é modal: o foco entra no primeiro botão. */
    if (dialogo) dialogo.querySelector('button').focus();
    var ecra = document.getElementById('ecra');
    if (ecra && ultimoPasso !== S.passo + S.indice + !!S.feedback) ecra.scrollTop = 0;
    ultimoPasso = S.passo + S.indice + !!S.feedback;
    lados();
  }

  document.getElementById('recomecar').addEventListener('click', function () {
    if (!window.confirm('Começar de novo? Perdem todas as decisões desta equipa.')) return;
    store.reset(); S = store.get(); render();
  });
  if (!store.persistente) document.getElementById('aviso-memoria').textContent = 'Não fechem esta página: o progresso não fica guardado.';
  if (A) {
    A.aoMudar(render);
    document.getElementById('recomecar').classList.add('escondido');
  }
  render();
  enviarResumo();
})();
