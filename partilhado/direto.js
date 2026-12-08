/* Direto: a mesa (iPad do professor) e os iPads dos alunos falam por um canal em tempo real.
 *
 * - O iPad do professor é o centro: guarda tudo localmente. O servidor só passa mensagens (nada fica guardado).
 * - Aluno → mesa: uma só mensagem, "estado", com o retrato completo do aluno (idempotente: nunca duplica).
 * - Mesa → alunos: "fase", "pedido", "aprovado", "fim", assinadas com ECDSA P-256.
 *   O QR leva a impressão digital da chave pública da mesa; o aluno ignora o que não verificar.
 * - O transporte é injetável: transporteFalso() nos testes, transporteSupabase() no browser.
 *
 * Script clássico (window.LF.direto) e módulo Node (testes). */
(function (root) {
  'use strict';

  var ALFABETO = 'BCDFGHJKLMNPQRSTVWXZ';

  function copia(o) { return o === undefined ? undefined : JSON.parse(JSON.stringify(o)); }

  function normalizar(s) {
    return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, '').toUpperCase();
  }

  function aleatorio(n) {
    var c = root.crypto;
    if (c && c.getRandomValues) { var a = new Uint32Array(1); c.getRandomValues(a); return a[0] % n; }
    return Math.floor(Math.random() * n);
  }

  function codigoSessao() {
    var s = '';
    for (var i = 0; i < 4; i++) s += ALFABETO.charAt(aleatorio(ALFABETO.length));
    return s;
  }

  function idAleatorio() {
    var s = '';
    for (var i = 0; i < 12; i++) s += 'abcdefghijklmnopqrstuvwxyz0123456789'.charAt(aleatorio(36));
    return s;
  }

  /* JSON com as chaves por ordem: a mesma mensagem dá sempre o mesmo texto a assinar. */
  function canonico(v) {
    if (v === null || typeof v !== 'object') return JSON.stringify(v === undefined ? null : v);
    if (Array.isArray(v)) return '[' + v.map(canonico).join(',') + ']';
    return '{' + Object.keys(v).sort().filter(function (k) { return v[k] !== undefined; })
      .map(function (k) { return JSON.stringify(k) + ':' + canonico(v[k]); }).join(',') + '}';
  }

  /* ---------- Assinatura (WebCrypto) ---------- */

  function subtle() {
    var c = root.crypto;
    if (!c || !c.subtle) throw new Error('Este browser não tem WebCrypto (é preciso https).');
    return c.subtle;
  }
  function b64url(buf) {
    var b = new Uint8Array(buf), s = '';
    for (var i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function deB64url(str) {
    str = String(str).replace(/-/g, '+').replace(/_/g, '/');
    while (str.length % 4) str += '=';
    var s = atob(str), b = new Uint8Array(s.length);
    for (var i = 0; i < s.length; i++) b[i] = s.charCodeAt(i);
    return b;
  }
  function bytes(texto) { return new TextEncoder().encode(texto); }
  var ECDSA = { name: 'ECDSA', namedCurve: 'P-256' };
  var ASSIN = { name: 'ECDSA', hash: 'SHA-256' };

  var assinatura = {
    gerar: function () {
      return subtle().generateKey(ECDSA, true, ['sign', 'verify']).then(function (p) {
        return { privada: p.privateKey, publica: p.publicKey };
      });
    },
    exportarPublica: function (publica) { return subtle().exportKey('raw', publica).then(b64url); },
    importarPublica: function (raw) { return subtle().importKey('raw', deB64url(raw), ECDSA, true, ['verify']); },
    /* Impressão digital curta da chave pública (vai no QR). */
    impressao: function (raw) { return subtle().digest('SHA-256', deB64url(raw)).then(function (h) { return b64url(h).slice(0, 22); }); },
    assinar: function (privada, obj) { return subtle().sign(ASSIN, privada, bytes(canonico(obj))).then(b64url); },
    verificar: function (publica, obj, assin) {
      try {
        return subtle().verify(ASSIN, publica, deB64url(assin), bytes(canonico(obj))).catch(function () { return false; });
      } catch (e) { return Promise.resolve(false); }
    },
    exportarPar: function (par) {
      return Promise.all([subtle().exportKey('jwk', par.privada), subtle().exportKey('raw', par.publica)])
        .then(function (r) { return { privada: r[0], publica: b64url(r[1]) }; });
    },
    importarPar: function (g) {
      return Promise.all([
        subtle().importKey('jwk', g.privada, ECDSA, true, ['sign']),
        subtle().importKey('raw', deB64url(g.publica), ECDSA, true, ['verify']),
      ]).then(function (r) { return { privada: r[0], publica: r[1] }; });
    },
  };

  /* ---------- Transportes ---------- */

  function nomeCanal(atividade, codigo) { return 'lf-' + atividade + '-' + codigo; }

  /* Barramento em memória com a mesma interface do Supabase (entrega assíncrona, cópias JSON). */
  function transporteFalso() {
    var canais = {};
    function sincronizar(c) {
      var ids = Object.keys(c.membros).filter(function (k) { return c.membros[k].ativo; });
      ids.forEach(function (k) {
        c.membros[k].presenca.forEach(function (f) { setTimeout(function () { f(ids.slice()); }, 0); });
      });
    }
    function canal(nome, id) {
      var c = canais[nome] || (canais[nome] = { membros: {} });
      var m = { receber: [], presenca: [], estado: [], ativo: true };
      c.membros[id] = m;
      setTimeout(function () { m.estado.forEach(function (f) { f('ligado'); }); sincronizar(c); }, 0);
      return {
        enviar: function (msg) {
          var texto = JSON.stringify(msg);
          setTimeout(function () {
            Object.keys(c.membros).forEach(function (k) {
              var o = c.membros[k];
              if (o !== m && o.ativo && m.ativo) o.receber.forEach(function (f) { f(JSON.parse(texto)); });
            });
          }, 0);
        },
        aoReceber: function (f) { m.receber.push(f); },
        aoPresenca: function (f) { m.presenca.push(f); },
        aoEstado: function (f) { m.estado.push(f); },
        sair: function () { m.ativo = false; sincronizar(c); },
      };
    }
    return {
      canal: canal,
      desligar: function (id) {
        Object.keys(canais).forEach(function (n) {
          var c = canais[n], m = c.membros[id];
          if (!m) return;
          m.ativo = false;
          m.estado.forEach(function (f) { f('desligado'); });
          sincronizar(c);
        });
      },
    };
  }

  function transporteSupabase(config) {
    var cliente = null;
    function obter() {
      if (!cliente) {
        cliente = root.supabase.createClient(config.url, config.chave, {
          auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
          realtime: { params: { eventsPerSecond: 20 } },
        });
      }
      return cliente;
    }
    return {
      configurado: !!(config && config.url && config.chave && root.supabase),
      canal: function (nome, id) {
        var receber = [], presenca = [], estado = [], pendentes = [], ligado = false, ultimo = 'a-ligar';
        var ch = obter().channel(nome, { config: { broadcast: { self: false }, presence: { key: id } } });
        function emitir(e) { ultimo = e; estado.forEach(function (f) { f(e); }); }
        function mandar(msg) { ch.send({ type: 'broadcast', event: 'm', payload: msg }); }
        ch.on('broadcast', { event: 'm' }, function (p) { receber.forEach(function (f) { f(p.payload); }); });
        ch.on('presence', { event: 'sync' }, function () {
          var ids = Object.keys(ch.presenceState());
          presenca.forEach(function (f) { f(ids); });
        });
        ch.subscribe(function (status) {
          if (status === 'SUBSCRIBED') {
            ligado = true;
            ch.track({ desde: Date.now() });
            var p = pendentes; pendentes = [];
            p.forEach(mandar);
            emitir('ligado');
          } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
            ligado = false;
            emitir('desligado');
          }
        });
        return {
          enviar: function (msg) { if (ligado) mandar(msg); else pendentes.push(msg); },
          aoReceber: function (f) { receber.push(f); },
          aoPresenca: function (f) { presenca.push(f); },
          aoEstado: function (f) { estado.push(f); f(ultimo); },
          sair: function () { ch.unsubscribe(); },
        };
      },
    };
  }

  /* Ensaio local: separadores do mesmo browser falam por BroadcastChannel (sem servidor).
   * Ativa-se com ?direto=local no endereço da mesa (passa para o QR). */
  function transporteLocal() {
    return {
      configurado: typeof root.BroadcastChannel === 'function',
      local: true,
      canal: function (nome, id) {
        var bc = new root.BroadcastChannel(nome);
        var receber = [], presenca = [], estado = [], vistos = {};
        function sync() {
          var agora = Date.now();
          var ids = [id].concat(Object.keys(vistos).filter(function (k) { return k !== id && agora - vistos[k] < 6000; }));
          presenca.forEach(function (f) { f(ids); });
        }
        bc.onmessage = function (ev) {
          var m = ev.data || {};
          if (m.tipo === 'vivo') { var novo = !vistos[m.id]; vistos[m.id] = Date.now(); if (novo) sync(); }
          else if (m.tipo === 'sai') { delete vistos[m.id]; sync(); }
          else if (m.tipo === 'm') receber.forEach(function (f) { f(JSON.parse(JSON.stringify(m.payload))); });
        };
        function vivo() { bc.postMessage({ tipo: 'vivo', id: id }); }
        var t = setInterval(function () { vivo(); sync(); }, 2000);
        vivo();
        setTimeout(function () { estado.forEach(function (f) { f('ligado'); }); sync(); }, 0);
        root.addEventListener && root.addEventListener('pagehide', function () { bc.postMessage({ tipo: 'sai', id: id }); });
        return {
          enviar: function (msg) { bc.postMessage({ tipo: 'm', payload: msg }); },
          aoReceber: function (f) { receber.push(f); },
          aoPresenca: function (f) { presenca.push(f); },
          aoEstado: function (f) { estado.push(f); },
          sair: function () { clearInterval(t); bc.postMessage({ tipo: 'sai', id: id }); bc.close(); },
        };
      },
    };
  }

  /* Escolhe o transporte: ensaio local (?direto=local) ou Supabase (direto-config.js). */
  function transporte(config) {
    var q = root.location && root.location.search || '';
    if (/[?&]direto=local\b/.test(q)) return transporteLocal();
    return transporteSupabase(config || {});
  }

  /* ---------- Mesa ---------- */

  /* Alcunhas possíveis (o aluno escolhe uma ao acaso). A mesa só aceita estas: nada de texto livre no projetor. */
  var ANIMAIS = ['Lince', 'Falcão', 'Lobo', 'Golfinho', 'Raposa', 'Panda', 'Coruja', 'Tigre', 'Esquilo', 'Lontra',
    'Águia', 'Coala', 'Pinguim', 'Camaleão', 'Gazela', 'Tartaruga', 'Polvo', 'Abelha', 'Baleia', 'Flamingo'];
  var CORES = ['Azul', 'Verde', 'Laranja', 'Rosa', 'Lilás', 'Turquesa', 'Coral', 'Polar', 'Neon', 'Cereja'];
  var MAX_ALUNOS = 60, MAX_EQUIPA = 8, MAX_NUMERO = 1e6;

  function alcunhaValida(a) {
    var p = String(a || '').split(' ');
    return p.length === 2 && ANIMAIS.indexOf(p[0]) !== -1 && CORES.indexOf(p[1]) !== -1;
  }
  /* Só números, limitados; o resto é descartado. */
  function resumoLimpo(r) {
    var out = {};
    if (!r || typeof r !== 'object') return out;
    Object.keys(r).slice(0, 30).forEach(function (k) {
      var v = r[k];
      if (typeof v === 'number' && isFinite(v)) out[k] = Math.max(-MAX_NUMERO, Math.min(MAX_NUMERO, v));
      else if (typeof v === 'string' && k.length <= 20 && v.length <= 20) out[k] = v;
    });
    return out;
  }
  function respostasLimpas(r) {
    var out = {};
    if (!r || typeof r !== 'object') return out;
    Object.keys(r).slice(0, 60).forEach(function (k) {
      var v = r[k];
      if (typeof v === 'number' && isFinite(v)) out[k] = v;
      else if (typeof v === 'string' && v.length <= 40) out[k] = v;
    });
    return out;
  }
  function especial(c) { return String(c).charAt(0) === '#'; }

  function criarMesa(o) {
    var st = o.guardado ? copia(o.guardado) : {};
    st.alunos = st.alunos || {};
    st.libertadas = st.libertadas || [];
    st.fase = st.fase || null;
    st.pergunta = st.pergunta || null;
    st.aprovados = st.aprovados || {};
    st.seq = st.seq || 0;
    var ouvintes = [];
    var canal = o.transporte.canal(nomeCanal(o.atividade, o.codigo), 'mesa');

    function mudou() {
      if (o.guardar) o.guardar(copia(st));
      ouvintes.forEach(function (f) { f(); });
    }

    return assinatura.exportarPublica(o.par.publica).then(function (pubRaw) {
      function enviarAssinado(t, d) {
        /* Número crescente mesmo depois de recarregar a mesa: o aluno ignora fases antigas que cheguem atrasadas. */
        st.seq = Math.max(st.seq + 1, Date.now());
        var corpo = { t: t, s: o.codigo, d: d, n: st.seq };
        return assinatura.assinar(o.par.privada, corpo).then(function (assin) {
          canal.enviar({ t: t, s: o.codigo, d: d, n: corpo.n, pub: pubRaw, assin: assin });
        });
      }
      function enviarFase() { return enviarAssinado('fase', { id: st.fase, libertadas: st.libertadas.slice(), pergunta: st.pergunta }); }

      canal.aoReceber(function (m) {
        if (!m || m.s !== o.codigo || m.t !== 'estado' || !m.d || typeof m.d.id !== 'string' || m.d.id.length > 40) return;
        var d = m.d;
        var equipa = Number(d.equipa);
        if (!alcunhaValida(d.alcunha) || !(equipa >= 1 && equipa <= MAX_EQUIPA && equipa % 1 === 0)) return;
        if (!st.alunos[d.id] && Object.keys(st.alunos).length >= MAX_ALUNOS) return;
        var testes = {};
        if (d.testes && typeof d.testes === 'object') ['pre', 'pos'].forEach(function (k) {
          if (Array.isArray(d.testes[k])) testes[k] = d.testes[k].slice(0, 20).map(Boolean);
        });
        st.alunos[d.id] = {
          id: d.id,
          alcunha: d.alcunha,
          equipa: equipa,
          respostas: respostasLimpas(d.respostas),
          resumo: resumoLimpo(d.resumo),
          testes: testes,
          texto: String(d.texto || '').slice(0, 600),
          ligado: true,
        };
        if ((d.fase || null) !== st.fase || (d.nLibertadas || 0) !== st.libertadas.length) enviarFase();
        mudou();
      });
      canal.aoPresenca(function (ids) {
        Object.keys(st.alunos).forEach(function (id) { st.alunos[id].ligado = ids.indexOf(id) !== -1; });
        mudou();
      });
      canal.aoEstado(function (e) { if (e === 'ligado') enviarAssinado('pedido', {}); });

      var lista = function () {
        return Object.keys(st.alunos).map(function (k) { return st.alunos[k]; })
          .filter(function (a) { return a.alcunha; });
      };

      return {
        codigo: o.codigo,
        alunos: lista,
        /* pergunta (opcional): pergunta rápida a mostrar nos iPads, ex. { id, texto, opcoes: [{ id, texto }] }. */
        /* repor: os momentos especiais (#POS, #TEXTO…) passam a ser exatamente os desta lista,
         * para que um toque por engano numa fase adiantada se desfaça ao recuar. Os códigos normais ficam. */
        libertar: function (faseId, codigos, pergunta, repor) {
          st.fase = faseId;
          st.pergunta = pergunta || null;
          if (repor) {
            var pedidos = (codigos || []).map(normalizar);
            st.libertadas = st.libertadas.filter(function (c) { return !especial(c) || pedidos.indexOf(c) !== -1; });
          }
          (codigos || []).forEach(function (c) {
            var n = normalizar(c);
            if (st.libertadas.indexOf(n) === -1) st.libertadas.push(n);
          });
          mudou();
          return enviarFase();
        },
        contagem: function (decisao) {
          var porValor = {}, responderam = 0, al = lista();
          al.forEach(function (a) {
            var v = a.respostas[decisao];
            if (v === undefined || v === null) return;
            responderam += 1;
            porValor[v] = (porValor[v] || 0) + 1;
          });
          return { porValor: porValor, responderam: responderam, total: al.length };
        },
        medias: function (campo) {
          var somas = {}, ns = {}, total = 0, n = 0;
          lista().forEach(function (a) {
            var v = Number(a.resumo[campo]);
            if (a.resumo[campo] === undefined || isNaN(v)) return;
            somas[a.equipa] = (somas[a.equipa] || 0) + v;
            ns[a.equipa] = (ns[a.equipa] || 0) + 1;
            total += v; n += 1;
          });
          var porEquipa = {};
          Object.keys(somas).forEach(function (e) { porEquipa[e] = somas[e] / ns[e]; });
          return { porEquipa: porEquipa, turma: n ? total / n : null, n: n };
        },
        teste: function (momento) {
          var acertos = [], n = 0;
          lista().forEach(function (a) {
            var r = a.testes[momento];
            if (!Array.isArray(r)) return;
            n += 1;
            r.forEach(function (certa, i) { acertos[i] = (acertos[i] || 0) + (certa ? 1 : 0); });
          });
          return { n: n, acertos: acertos };
        },
        textos: function () {
          return lista().filter(function (a) { return a.texto; }).map(function (a) {
            return { id: a.id, alcunha: a.alcunha, equipa: a.equipa, texto: a.texto, aprovado: st.aprovados[a.id] === a.texto };
          });
        },
        aprovar: function (id) {
          var a = st.alunos[id];
          if (!a) return Promise.resolve();
          st.aprovados[id] = a.texto;
          mudou();
          return enviarAssinado('aprovado', { id: id });
        },
        retirar: function (id) { delete st.aprovados[id]; mudou(); },
        terminar: function () { return enviarAssinado('fim', {}); },
        aoMudar: function (f) { ouvintes.push(f); },
      };
    });
  }

  /* ---------- Aluno ---------- */

  function criarAluno(o) {
    var st = o.guardado ? copia(o.guardado) : {};
    st.id = st.id || o.id;
    st.respostas = st.respostas || {};
    st.resumo = st.resumo || {};
    st.testes = st.testes || {};
    st.texto = st.texto || '';
    st.libertadas = st.libertadas || [];
    st.fase = st.fase || null;
    st.seq = st.seq || 0;
    if (!o.impressao && st.impressao) o.impressao = st.impressao;
    var ouvintes = [];
    var ligacao = 'a-ligar';
    var chave = null, chaveRaw = null;
    var fila = Promise.resolve();
    var canal = o.transporte.canal(nomeCanal(o.atividade, o.codigo), st.id);

    function mudou() {
      if (o.guardar) o.guardar(copia(st));
      ouvintes.forEach(function (f) { f(); });
    }
    function enviar() {
      if (!st.alcunha) return;
      canal.enviar({ t: 'estado', s: o.codigo, d: {
        id: st.id, alcunha: st.alcunha, equipa: st.equipa, respostas: st.respostas, resumo: st.resumo,
        testes: st.testes, texto: st.texto, fase: st.fase, nLibertadas: st.libertadas.length,
      } });
    }
    function alterar(fn) { fn(); mudou(); enviar(); }

    function processar(m) {
      if (!m || m.s !== o.codigo || !m.pub || !m.assin || st.terminada) return Promise.resolve();
      var pronta = chaveRaw === m.pub ? Promise.resolve(true)
        : assinatura.impressao(m.pub).then(function (imp) {
          /* Sem impressão no endereço (código escrito à mão): confia na primeira mesa que ouvir e fixa-a. */
          if (!o.impressao) { o.impressao = imp; st.impressao = imp; }
          if (imp !== o.impressao) return false;
          return assinatura.importarPublica(m.pub).then(function (k) { chave = k; chaveRaw = m.pub; return true; });
        });
      return pronta.then(function (ok) {
        if (!ok) return false;
        return assinatura.verificar(chave, { t: m.t, s: m.s, d: m.d, n: m.n }, m.assin);
      }).then(function (valida) {
        if (!valida) return;
        if (m.t === 'pedido') { enviar(); return; }
        if (m.t === 'fase') {
          if (m.n < st.seq) return;
          st.seq = m.n;
          st.fase = m.d.id;
          st.pergunta = m.d.pergunta || null;
          var vindas = Array.isArray(m.d.libertadas) ? m.d.libertadas : [];
          /* Os momentos especiais seguem a mesa (podem ser retirados); os códigos acumulam. */
          st.libertadas = st.libertadas.filter(function (c) { return !especial(c) || vindas.indexOf(c) !== -1; });
          vindas.forEach(function (c) { if (st.libertadas.indexOf(c) === -1) st.libertadas.push(c); });
        } else if (m.t === 'aprovado') {
          if (m.d.id !== st.id) return;
          st.aprovado = st.texto;
        } else if (m.t === 'fim') {
          st.terminada = true;
        } else return;
        mudou();
      }).catch(function () { /* mensagem estragada: ignorar */ });
    }

    canal.aoReceber(function (m) { fila = fila.then(function () { return processar(m); }); });
    canal.aoEstado(function (e) {
      ligacao = e;
      if (e === 'ligado') enviar();
      ouvintes.forEach(function (f) { f(); });
    });

    return {
      id: st.id,
      entrar: function (alcunha, equipa) { alterar(function () { st.alcunha = alcunha; st.equipa = equipa; }); },
      responder: function (decisao, valor) { alterar(function () { st.respostas[decisao] = valor; }); },
      resumo: function (obj) { alterar(function () { st.resumo = copia(obj); }); },
      teste: function (momento, certas) { alterar(function () { st.testes[momento] = certas.map(Boolean); }); },
      texto: function (t) { alterar(function () { st.texto = String(t || '').slice(0, 600); }); },
      libertado: function (codigo) { return st.libertadas.indexOf(normalizar(codigo)) !== -1; },
      fase: function () { return st.fase; },
      pergunta: function () { return st.pergunta || null; },
      ligacao: function () { return ligacao; },
      aprovado: function () { return !!st.texto && st.aprovado === st.texto; },
      terminada: function () { return !!st.terminada; },
      estado: function () { return copia(st); },
      aoMudar: function (f) { ouvintes.push(f); },
    };
  }

  var api = {
    ALFABETO: ALFABETO,
    ANIMAIS: ANIMAIS,
    CORES: CORES,
    MAX_ALUNOS: MAX_ALUNOS,
    codigoSessao: codigoSessao,
    idAleatorio: idAleatorio,
    canonico: canonico,
    normalizar: normalizar,
    nomeCanal: nomeCanal,
    assinatura: assinatura,
    transporteFalso: transporteFalso,
    transporteSupabase: transporteSupabase,
    transporteLocal: transporteLocal,
    transporte: transporte,
    criarMesa: criarMesa,
    criarAluno: criarAluno,
  };
  root.LF = root.LF || {};
  root.LF.direto = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
