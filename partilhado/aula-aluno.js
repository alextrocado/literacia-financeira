/* Aula em direto — lado do aluno (iPad de cada aluno).
 * A página do aluno chama LF.aulaAluno.iniciar({ atividade, teste, texto, titulo }) ANTES do script do jogo.
 * Mostra, por cima do jogo, o que é da aula: entrar (alcunha + equipa), pré-teste, perguntas rápidas,
 * pós-teste e texto final. O jogo usa: ativa, chave(), libertado(), semRede(), responder(), resumo(), nomeEquipa(), aoMudar(). */
(function (root) {
  'use strict';
  var h = root.LF.h;
  var D = root.LF.direto;
  var VALIDADE_MS = 6 * 60 * 60 * 1000;
  var SEM_REDE_MS = 10000;

  var ANIMAIS = ['Lince', 'Falcão', 'Lobo', 'Golfinho', 'Raposa', 'Panda', 'Coruja', 'Tigre', 'Esquilo', 'Lontra',
    'Águia', 'Coala', 'Pinguim', 'Camaleão', 'Gazela', 'Tartaruga', 'Polvo', 'Abelha', 'Baleia', 'Flamingo'];
  var CORES = ['Azul', 'Verde', 'Laranja', 'Rosa', 'Lilás', 'Turquesa', 'Coral', 'Polar', 'Neon', 'Cereja'];

  function alcunhaAleatoria() {
    return ANIMAIS[Math.floor(Math.random() * ANIMAIS.length)] + ' ' + CORES[Math.floor(Math.random() * CORES.length)];
  }
  function ler(chave) { try { return JSON.parse(root.localStorage.getItem(chave)); } catch (e) { return null; } }
  function gravar(chave, v) { try { root.localStorage.setItem(chave, JSON.stringify(v)); } catch (e) { /* sem espaço */ } }

  var api = { ativa: false };
  var ouvintes = [];
  var opts = null, aluno = null, meta = null, chaveMeta = null;
  var ligacao = 'a-ligar', desligadoDesde = Date.now();
  var camada = null;

  /* Só avisa o jogo quando muda algo que o jogo usa (evita redesenhar a cada mensagem e perder o que se escreve). */
  var assinaturaJogo = null;
  function avisar() {
    var e = aluno ? aluno.estado() : {};
    var sig = JSON.stringify([e.libertadas, e.alcunha, e.equipa, api.semRede(), ligacao === 'ligado']);
    if (sig === assinaturaJogo) return;
    assinaturaJogo = sig;
    ouvintes.forEach(function (f) { try { f(); } catch (err) { /* o jogo trata */ } });
  }
  function guardarMeta() { gravar(chaveMeta, meta); }

  api.iniciar = function (o) {
    opts = o;
    var params = new URLSearchParams(root.location.search);
    var codigo = D.normalizar(params.get('s') || '');
    var config = root.LF_DIRETO_CONFIG || {};
    var transporte = D.transporte(config);
    if (!/^[A-Z]{4}$/.test(codigo) || !transporte.configurado) {
      api.ativa = false;
      api.codigoEmFalta = !codigo && transporte.configurado;
      if (api.codigoEmFalta) mostrarPedirCodigo();
      return api;
    }
    api.ativa = true;
    api.codigo = codigo;
    chaveMeta = 'lf-' + o.atividade + '-aluno-' + codigo;

    /* Limpa sessões antigas deste iPad (iPads partilhados entre turmas). */
    try {
      Object.keys(root.localStorage).forEach(function (k) {
        if (k.indexOf('lf-' + o.atividade + '-') === 0 && k.indexOf('-' + codigo) === -1 && /-[A-Z]{4}$/.test(k)) root.localStorage.removeItem(k);
      });
    } catch (e) { /* ignorar */ }

    meta = ler(chaveMeta);
    if (!meta || Date.now() - (meta.criada || 0) > VALIDADE_MS) {
      meta = { criada: Date.now(), id: D.idAleatorio(), sugestao: alcunhaAleatoria(), dadosAluno: null, preFeito: false, posFeito: false, textoFeito: false, perguntasFeitas: {} };
      try { root.localStorage.removeItem(api.chave('lf-' + o.atividade + '-equipa')); } catch (e) { /* ignorar */ }
      guardarMeta();
    }

    aluno = D.criarAluno({
      atividade: o.atividade, codigo: codigo, impressao: params.get('k') || null, transporte: transporte, id: meta.id,
      guardado: meta.dadosAluno, guardar: function (d) { meta.dadosAluno = d; guardarMeta(); },
    });
    aluno.aoMudar(function () {
      var l = aluno.ligacao();
      if (l !== 'ligado' && ligacao === 'ligado') desligadoDesde = Date.now();
      if (l === 'ligado') desligadoDesde = null;
      ligacao = l;
      pintar();
      avisar();
    });
    /* Ao fim de 10 s sem rede o jogo mostra o campo do código. */
    setInterval(function () { avisar(); pintarBarra(); }, 3000);

    document.addEventListener('DOMContentLoaded', pintar);
    if (document.readyState !== 'loading') setTimeout(pintar, 0);
    return api;
  };

  api.chave = function (base) { return api.ativa ? base + '-' + api.codigo : base; };
  api.libertado = function (codigo) { return !!aluno && aluno.libertado(codigo); };
  api.semRede = function () { return api.ativa && ligacao !== 'ligado' && desligadoDesde !== null && Date.now() - desligadoDesde > SEM_REDE_MS; };
  api.ligado = function () { return ligacao === 'ligado'; };
  api.responder = function (decisao, valor) { if (aluno) aluno.responder(decisao, valor); };
  api.resumo = function (obj) { if (aluno) aluno.resumo(obj); };
  api.nomeEquipa = function () { var e = aluno && aluno.estado(); return e && e.alcunha ? e.alcunha + ' · Equipa ' + e.equipa : ''; };
  api.entrou = function () { var e = aluno && aluno.estado(); return !!(e && e.alcunha && meta.preFeito); };
  api.aoMudar = function (f) { ouvintes.push(f); };

  /* ---------- Camada da aula (por cima do jogo) ---------- */

  function barra() {
    var nomes = { 'ligado': 'Ligado à aula', 'a-ligar': 'A ligar…', 'desligado': 'Sem ligação' };
    var b = document.querySelector('.aula-barra');
    if (!b) {
      b = h('div', { class: 'aula-barra' });
      document.body.prepend(b);
    }
    return { el: b, nomes: nomes };
  }
  function pintarBarra() {
    if (!api.ativa) return;
    var b = barra();
    b.el.replaceChildren(
      h('span', { class: 'ligacao ' + ligacao }, b.nomes[ligacao] || ligacao),
      h('span', null, api.nomeEquipa() || (opts.titulo || '')),
      h('span', null, 'Aula ' + api.codigo));
  }

  function fecharCamada() { if (camada) { camada.remove(); camada = null; camadaChave = null; } }
  function abrirCamada(conteudo) {
    if (!camada) { camada = h('div', { class: 'sobreposicao', role: 'dialog', 'aria-modal': 'true' }); document.body.append(camada); }
    camada.replaceChildren(h('div', { class: 'aula-ecra pilha' }, conteudo));
  }

  function ecraEntrar() {
    var equipa = null;
    var nome = meta.sugestao;
    var alc = h('div', { class: 'alcunha-grande' }, nome);
    var botoes = [];
    var entrar = h('button', { type: 'button', class: 'botao botao--primario botao--grande', disabled: true, onclick: function () {
      aluno.entrar(nome, equipa);
      pintar(); avisar();
    } }, 'Entrar');
    for (var i = 1; i <= 8; i++) {
      (function (n) {
        var b = h('button', { type: 'button', class: 'botao', 'aria-pressed': 'false', onclick: function () {
          equipa = n;
          botoes.forEach(function (x, k) { x.setAttribute('aria-pressed', k + 1 === n ? 'true' : 'false'); });
          entrar.disabled = false;
        } }, String(n));
        botoes.push(b);
      })(i);
    }
    return [
      h('h1', null, opts.titulo || 'Bem-vindo à aula'),
      h('div', { class: 'cartao pilha' },
        h('p', { style: 'margin:0' }, 'Nesta aula és:'),
        alc,
        h('button', { type: 'button', class: 'botao botao--pequeno', onclick: function () {
          nome = alcunhaAleatoria(); meta.sugestao = nome; guardarMeta(); alc.textContent = nome;
        } }, '🔀 Outra alcunha'),
        h('p', { class: 'discreto', style: 'margin:0' }, 'Não escrevas o teu nome: no projetor só aparece a alcunha.')),
      h('div', { class: 'cartao pilha' },
        h('p', { style: 'margin:0' }, h('strong', null, 'Qual é a tua equipa?'), ' (o número da tua mesa)'),
        h('div', { class: 'grelha-equipas' }, botoes)),
      entrar,
    ];
  }

  /* Pré/pós-teste: uma pergunta de cada vez. */
  function ecraTeste(momento) {
    var perguntas = opts.teste || [];
    var respostas = (meta['respostas_' + momento] = meta['respostas_' + momento] || []);
    var i = respostas.length;
    if (i >= perguntas.length) {
      var certas = perguntas.map(function (p, k) { return respostas[k] === p.certa; });
      aluno.teste(momento, certas);
      meta[momento === 'pre' ? 'preFeito' : 'posFeito'] = true;
      guardarMeta();
      setTimeout(function () { pintar(); avisar(); }, 0);
      return [h('p', null, 'Obrigado!')];
    }
    var p = perguntas[i];
    return [
      h('p', { class: 'discreto', style: 'margin:0' }, (momento === 'pre' ? 'Antes de começar' : 'Para terminar') + ' · pergunta ' + (i + 1) + ' de ' + perguntas.length + ' · não conta para nota'),
      h('h2', null, p.q),
      h('div', { class: 'opcoes-aluno' }, p.o.map(function (txt, k) {
        return h('button', { type: 'button', class: 'cartao cartao--escolha', onclick: function () {
          respostas.push(k); guardarMeta(); pintar();
        } }, txt);
      })),
    ];
  }

  /* Pergunta rápida aberta pela mesa (ex.: votação do gancho). */
  function ecraPergunta(p) {
    var corpo;
    if (p.tipo === 'numero') {
      var valor = p.inicial !== undefined ? p.inicial : p.min;
      var mostrar = h('div', { class: 'alcunha-grande centro' }, formatar(valor, p));
      var barraNum = h('input', { type: 'range', min: String(p.min), max: String(p.max), step: String(p.passo || 1), value: String(valor), 'aria-label': p.texto });
      barraNum.addEventListener('input', function () { valor = Number(barraNum.value); mostrar.textContent = formatar(valor, p); });
      corpo = h('div', { class: 'cartao pilha' }, mostrar, barraNum,
        h('button', { type: 'button', class: 'botao botao--primario botao--grande', onclick: function () { responderPergunta(p, valor); } }, 'Enviar'));
    } else {
      corpo = h('div', { class: 'opcoes-aluno' }, p.opcoes.map(function (op) {
        return h('button', { type: 'button', class: 'cartao cartao--escolha', onclick: function () { responderPergunta(p, op.id); } }, op.texto);
      }));
    }
    return [h('p', { class: 'discreto', style: 'margin:0' }, '🗳️ Pergunta à turma'), h('h2', null, p.texto), corpo];
  }
  function formatar(v, p) { return (p.unidade === '€' ? root.LF.euros(v) : String(v) + (p.unidade ? ' ' + p.unidade : '')); }
  function responderPergunta(p, valor) {
    aluno.responder(p.id, valor);
    meta.perguntasFeitas[p.id] = true;
    guardarMeta();
    pintar(); avisar();
  }

  /* Texto final (produto): campos definidos pela atividade. */
  function ecraTexto() {
    var t = opts.texto;
    var campos = t.campos.map(function (c) {
      var el = c.linhas > 1
        ? h('textarea', { rows: String(c.linhas), maxlength: String(c.max || 200), id: 'campo-' + c.id })
        : h('input', { type: 'text', maxlength: String(c.max || 120), id: 'campo-' + c.id });
      return { c: c, el: el };
    });
    var erro = h('p', { class: 'aviso-erro escondido', role: 'alert' });
    return [
      h('h2', null, t.titulo),
      t.ajuda ? h('p', null, t.ajuda) : null,
      h('form', { class: 'cartao pilha', onsubmit: function (ev) {
        ev.preventDefault();
        var vazio = campos.filter(function (x) { return !x.el.value.trim(); })[0];
        if (vazio) { erro.textContent = 'Falta preencher: ' + vazio.c.rotulo; erro.classList.remove('escondido'); vazio.el.focus(); return; }
        var texto = campos.map(function (x) { return (x.c.prefixo || '') + x.el.value.trim(); }).join('\n');
        aluno.texto(texto);
        meta.textoFeito = true; guardarMeta();
        pintar(); avisar();
      } },
        campos.map(function (x) { return h('div', null, h('label', { for: x.el.id }, x.c.rotulo), x.el); }),
        erro,
        h('button', { type: 'submit', class: 'botao botao--primario botao--grande' }, 'Enviar ao professor')),
      h('p', { class: 'discreto' }, 'O professor decide o que aparece no mural.'),
    ];
  }

  /* Decide o ecrã da aula. Só redesenha se o ecrã mudar (não apaga o que o aluno está a escrever). */
  var camadaChave = null;
  function mostrar(chave, construir) {
    if (camada && camadaChave === chave) return;
    camadaChave = chave;
    abrirCamada(construir());
  }
  function pintar() {
    if (!api.ativa || !aluno || !document.body) return;
    pintarBarra();
    var e = aluno.estado();
    var nTeste = (opts.teste || []).length;
    if (aluno.terminada()) {
      mostrar('fim', function () { return [h('div', { class: 'espera' }, h('div', { class: 'emoji-grande' }, '👋'), h('h2', null, 'A aula terminou'), h('p', null, 'Obrigado por participares!'))]; });
      return;
    }
    if (!e.alcunha) { mostrar('entrar', ecraEntrar); return; }
    if (!meta.preFeito && nTeste) { mostrar('pre-' + (meta.respostas_pre || []).length, function () { return ecraTeste('pre'); }); return; }
    var p = aluno.pergunta();
    if (p && !meta.perguntasFeitas[p.id]) { mostrar('pergunta-' + p.id, function () { return ecraPergunta(p); }); return; }
    if (aluno.libertado('#POS') && !meta.posFeito && nTeste) { mostrar('pos-' + (meta.respostas_pos || []).length, function () { return ecraTeste('pos'); }); return; }
    if (aluno.libertado('#TEXTO') && !meta.textoFeito && opts.texto) { mostrar('texto', ecraTexto); return; }
    if (meta.textoFeito && aluno.libertado('#TEXTO')) {
      var ok = aluno.aprovado();
      mostrar('enviado-' + ok, function () {
        return [h('div', { class: 'espera' }, h('div', { class: 'emoji-grande' }, ok ? '📌' : '📨'),
          h('h2', null, ok ? 'O teu texto está no mural!' : 'Texto enviado'),
          h('p', null, ok ? 'Olha para o projetor.' : 'O professor vai escolher os textos para o mural.'),
          h('button', { type: 'button', class: 'botao', onclick: function () { meta.textoFeito = false; guardarMeta(); pintar(); } }, 'Mudar o meu texto'),
          h('button', { type: 'button', class: 'botao', style: 'margin-left:8px', onclick: function () { meta.verJogo = true; guardarMeta(); fecharCamada(); } }, 'Voltar ao jogo'))];
      });
      if (meta.verJogo) fecharCamada();
      return;
    }
    fecharCamada();
  }

  /* Página aberta sem código (escrito à mão): pede o código da aula. */
  function mostrarPedirCodigo() {
    function montar() {
      var input = h('input', { type: 'text', class: 'campo-codigo', maxlength: '4', autocomplete: 'off', autocapitalize: 'characters', 'aria-label': 'Código da aula' });
      var erro = h('p', { class: 'aviso-erro escondido', role: 'alert' });
      abrirCamada([
        h('h1', null, opts.titulo || 'Entrar na aula'),
        h('form', { class: 'cartao pilha', onsubmit: function (ev) {
          ev.preventDefault();
          var c = D.normalizar(input.value);
          if (!/^[A-Z]{4}$/.test(c)) { erro.textContent = 'O código tem 4 letras. Está no projetor.'; erro.classList.remove('escondido'); return; }
          root.location.search = '?s=' + c + (/[?&]direto=local/.test(root.location.search) ? '&direto=local' : '');
        } },
          h('label', null, 'Código da aula (está no projetor)'), input, erro,
          h('button', { type: 'submit', class: 'botao botao--primario botao--grande' }, 'Entrar')),
        h('p', { class: 'discreto' }, 'Também podes ler o QR code do projetor com a câmara do iPad.'),
      ]);
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', montar); else montar();
  }

  root.LF.aulaAluno = api;
})(typeof window !== 'undefined' ? window : globalThis);
