/* Aula em direto — lado da mesa (iPad do professor, projetado).
 * LF.aulaMesa({ atividade, fases, codigos: function (fase) -> [códigos], pergunta: function (fase) -> pergunta|null })
 * Cria (ou retoma) a sessão, gera o QR e devolve peças de interface que se atualizam sozinhas. */
(function (root) {
  'use strict';
  var h = root.LF.h;
  var D = root.LF.direto;
  /* Uma sessão vale 4 horas: um ensaio de manhã não se mistura com a aula da tarde. */
  var VALIDADE_MS = 4 * 60 * 60 * 1000;

  function ler(chave) { try { return JSON.parse(root.localStorage.getItem(chave)); } catch (e) { return null; } }
  function gravar(chave, v) { try { root.localStorage.setItem(chave, JSON.stringify(v)); } catch (e) { /* sem espaço */ } }

  function svgQR(texto) {
    var qr = root.qrcode(0, 'M');
    qr.addData(texto);
    qr.make();
    return qr.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
  }

  function escapar(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  function aulaMesa(opts) {
    var chave = 'lf-' + opts.atividade + '-aula';
    var sessao = ler(chave);
    if (!sessao || !sessao.codigo || !sessao.par || Date.now() - (sessao.criada || 0) > VALIDADE_MS) sessao = null;

    var config = root.LF_DIRETO_CONFIG || {};
    var transporte = D.transporte(config);
    var aula = {
      ativa: transporte.configurado,
      codigo: sessao ? sessao.codigo : D.codigoSessao(),
      sessaoNova: !sessao,   /* a mesa recomeça da primeira fase: nada de fases libertadas de uma sessão antiga */
      mesa: null,
      ligacao: 'a-ligar',
      url: '',
      urlCurta: '',
    };
    var vivos = [];          /* peças de interface que se redesenham quando chegam dados */
    var revelados = {};      /* decisões cujo gráfico já foi revelado */
    var faseAtual = null;
    var ultimaPergunta = null;

    function atualizarVivos() {
      vivos = vivos.filter(function (v) { return v.el.isConnected; });
      vivos.forEach(function (v) { v.pintar(); });
    }
    function vivo(el, pintar) { vivos.push({ el: el, pintar: pintar }); pintar(); return el; }
    /* Como replaceChildren, mas ignora filhos nulos (replaceChildren(null) escreveria "null"). */
    function trocar(el) { el.replaceChildren.apply(el, [].slice.call(arguments, 1).filter(function (x) { return x != null && x !== false; })); }

    var base = location.href.replace(/[?#].*$/, '').replace(/mesa\.html$/, 'aluno.html');
    aula.urlCurta = base.replace(/^https?:\/\//, '');

    aula.pronta = !aula.ativa ? Promise.resolve(aula) : (sessao
      ? D.assinatura.importarPar(sessao.par)
      : D.assinatura.gerar()
    ).then(function (par) {
      return Promise.all([D.assinatura.exportarPar(par), par]);
    }).then(function (r) {
      var parGuardado = r[0], par = r[1];
      if (!sessao) {
        sessao = { codigo: aula.codigo, par: parGuardado, criada: Date.now(), dados: null };
        gravar(chave, sessao);
      }
      return D.assinatura.impressao(parGuardado.publica).then(function (imp) {
        aula.url = base + '?s=' + aula.codigo + '&k=' + imp + (transporte.local ? '&direto=local' : '');
        return D.criarMesa({
          atividade: opts.atividade, codigo: aula.codigo, transporte: transporte, par: par,
          guardado: sessao.dados,
          guardar: function (d) { sessao.dados = d; gravar(chave, sessao); },
        });
      });
    }).then(function (mesa) {
      if (!mesa || !mesa.alunos) return aula;
      aula.mesa = mesa;
      mesa.aoMudar(atualizarVivos);
      atualizarVivos();
      return aula;
    }).catch(function (e) {
      aula.ativa = false;
      aula.erro = String(e && e.message || e);
      atualizarVivos();
      return aula;
    });

    /* Liberta, de uma vez, os códigos de todas as fases até à atual (o professor pode saltar fases). */
    aula.irParaFase = function (i) {
      ultimaPergunta = null;
      aula.pronta.then(function () {
        if (!aula.mesa) return;
        var codigos = [];
        for (var k = 0; k <= i && k < opts.fases.length; k++) codigos = codigos.concat(opts.codigos ? opts.codigos(opts.fases[k]) || [] : []);
        var f = opts.fases[i];
        faseAtual = f.id;
        aula.mesa.libertar(f.id, codigos, opts.pergunta ? opts.pergunta(f) : null, true);
      });
    };

    /* Pergunta rápida dentro da fase atual (ex.: uma carta de cada vez). Só envia se mudar. */
    aula.perguntar = function (p) {
      var id = p ? p.id : null;
      if (id === ultimaPergunta) return;
      ultimaPergunta = id;
      aula.pronta.then(function () {
        if (!aula.mesa) return;
        aula.mesa.libertar(faseAtual, [], p);
      });
    };

    aula.alunos = function () { return aula.mesa ? aula.mesa.alunos() : []; };

    /* Devolve uma promessa (resolvida depois de avisar os iPads da aula antiga) ou null se o professor desistir. */
    aula.novaAula = function () {
      if (!root.confirm('Começar uma aula nova? Aparece um QR novo e os resultados desta aula são apagados deste iPad.')) return null;
      var fim = aula.mesa ? Promise.resolve(aula.mesa.terminar()).catch(function () {}) : Promise.resolve();
      return fim.then(function () {
        try { root.localStorage.removeItem(chave); } catch (e) { /* ignorar */ }
        /* Dá tempo à mensagem "fim" para sair antes de a página recarregar. */
        return new Promise(function (r) { root.setTimeout(r, 400); });
      });
    };

    aula.terminar = function () {
      if (!root.confirm('Terminar a sessão? Os iPads dos alunos deixam de receber fases.')) return;
      if (aula.mesa) aula.mesa.terminar();
    };

    aula.vivo = vivo;

    /* ---------- Peças de interface ---------- */

    aula.qr = function (tamanho) {
      var caixa = h('div', { class: 'qr-caixa', style: 'width:' + (tamanho || 320) + 'px' });
      return vivo(caixa, function () {
        if (!aula.ativa) {
          /* Sem direto, o QR leva na mesma ao ecrã do aluno; as fases abrem-se com os códigos do quadro. */
          var nota = h('p', { class: 'qr-nota' }, aula.erro
            ? 'Direto indisponível (' + aula.erro + '): os alunos avançam com os códigos do quadro.'
            : 'Sem direto: os alunos avançam com os códigos do quadro.');
          if (/^https?:/.test(base)) trocar(caixa, h('div', { class: 'qr', html: svgQR(base), role: 'img', 'aria-label': 'QR code para abrir o ecrã do aluno' }), nota);
          else trocar(caixa, nota);
          return;
        }
        if (!aula.url) { caixa.replaceChildren(h('p', null, 'A preparar o QR…')); return; }
        caixa.replaceChildren(h('div', { class: 'qr', html: svgQR(aula.url), role: 'img', 'aria-label': 'QR code para entrar na aula' }));
      });
    };

    aula.entrada = function () {
      var lista = h('div', { class: 'entrada-equipas' });
      var contador = h('div', { class: 'entrada-contador' });
      vivo(lista, function () {
        var al = aula.alunos();
        contador.textContent = al.length === 1 ? '1 aluno entrou' : al.length + ' alunos entraram';
        var porEquipa = {};
        al.forEach(function (a) { (porEquipa[a.equipa] = porEquipa[a.equipa] || []).push(a); });
        lista.replaceChildren.apply(lista, Object.keys(porEquipa).sort(function (a, b) { return a - b; }).map(function (e) {
          return h('div', { class: 'entrada-equipa' }, h('strong', null, 'Equipa ' + e),
            porEquipa[e].map(function (a) { return h('span', { class: 'chip' + (a.ligado ? '' : ' chip--off') }, a.alcunha); }));
        }));
      });
      return h('div', { class: 'entrada' },
        h('div', { class: 'entrada-qr' }, aula.qr(360),
          h('div', { class: 'entrada-url' }, aula.urlCurta),
          aula.ativa ? h('div', { class: 'entrada-codigo' }, 'Código: ', h('strong', null, aula.codigo)) : null),
        h('div', { class: 'entrada-lado' }, contador, lista,
          /* Sessão retomada (ex.: depois de um ensaio): o professor pode começar do zero com um QR novo. */
          aula.ativa && !aula.sessaoNova && aula.aoNovaAula
            ? h('p', { style: 'margin-top:24px;font-size:18px' }, 'É outra turma? ',
              h('button', { type: 'button', class: 'botao botao--pequeno botao-claro', onclick: aula.aoNovaAula }, 'Nova aula (QR novo)')) : null));
    };

    /* Gráfico em direto de uma decisão. opcoes: [{ id, texto }]. Fica tapado até "Revelar". */
    aula.painel = function (decisao, opcoes, o) {
      o = o || {};
      var corpo = h('div', { class: 'painel-corpo' });
      var info = h('div', { class: 'painel-info' });
      var botao = h('button', { type: 'button', class: 'botao botao--pequeno painel-revelar', onclick: function () {
        revelados[decisao] = !revelados[decisao]; pintar();
      } });
      var el = h('div', { class: 'painel-direto cartao' },
        o.titulo ? h('div', { class: 'painel-titulo' }, o.titulo) : null, info, corpo, botao);
      function pintar() {
        if (!aula.mesa) { el.classList.add('escondido'); return; }
        el.classList.remove('escondido');
        var c = aula.mesa.contagem(decisao);
        info.textContent = c.responderam + ' de ' + c.total + ' já responderam';
        var aberto = !!revelados[decisao];
        botao.textContent = aberto ? 'Tapar' : 'Revelar respostas';
        var max = 1;
        opcoes.forEach(function (op) { max = Math.max(max, c.porValor[op.id] || 0); });
        corpo.replaceChildren.apply(corpo, opcoes.map(function (op) {
          var n = c.porValor[op.id] || 0;
          var pct = c.responderam ? Math.round(100 * n / c.responderam) : 0;
          return h('div', { class: 'barra-linha' + (op.certa ? ' barra-certa' : '') },
            h('div', { class: 'barra-rotulo' }, op.texto),
            h('div', { class: 'barra-fundo' }, h('div', { class: 'barra', style: 'width:' + (aberto ? (100 * n / max) : 0) + '%' })),
            h('div', { class: 'barra-n' }, aberto ? n + ' · ' + pct + '%' : '?'));
        }));
      }
      return vivo(el, pintar);
    };

    /* Palpites numéricos (pergunta tipo 'numero'): histograma por intervalos, tapado até "Revelar".
     * o: { titulo, min, max, intervalo, formato, certo, mostrarCerto } */
    aula.palpites = function (decisao, o) {
      var fmt = o.formato || function (n) { return String(Math.round(n)); };
      var n = Math.max(1, Math.ceil((o.max - o.min) / o.intervalo));
      var el = h('div', { class: 'painel-direto cartao' });
      var botao = h('button', { type: 'button', class: 'botao botao--pequeno painel-revelar', onclick: function () {
        revelados[decisao] = !revelados[decisao]; pintar();
      } });
      function indice(x) { return Math.min(n - 1, Math.max(0, Math.floor((x - o.min) / o.intervalo))); }
      function pintar() {
        if (!aula.mesa) { el.classList.add('escondido'); return; }
        el.classList.remove('escondido');
        var c = aula.mesa.contagem(decisao);
        var caixas = [], soma = 0, k = 0, i;
        for (i = 0; i < n; i++) caixas.push(0);
        Object.keys(c.porValor).forEach(function (v) {
          var x = Number(v);
          if (isNaN(x)) return;
          caixas[indice(x)] += c.porValor[v];
          soma += x * c.porValor[v]; k += c.porValor[v];
        });
        var aberto = !!revelados[decisao];
        var max = Math.max.apply(null, [1].concat(caixas));
        var certo = o.mostrarCerto && o.certo !== undefined ? indice(o.certo) : -1;
        botao.textContent = aberto ? 'Tapar' : 'Revelar palpites';
        trocar(el,
          o.titulo ? h('div', { class: 'painel-titulo' }, o.titulo) : null,
          h('div', { class: 'painel-info' }, c.responderam + ' de ' + c.total + ' já deram o palpite'),
          h('div', { class: 'histograma', style: 'grid-template-columns:repeat(' + n + ',minmax(0,1fr))' }, caixas.map(function (q, j) {
            return h('div', { class: 'hist-coluna' + (j === certo ? ' hist-certa' : '') },
              h('div', { class: 'hist-n' }, aberto && q ? String(q) : ''),
              h('div', { class: 'hist-barra', style: 'height:' + (aberto ? Math.round(100 * q / max) : 0) + '%' }),
              h('div', { class: 'hist-rotulo' }, fmt(o.min + j * o.intervalo)));
          })),
          aberto && k ? h('p', { class: 'painel-info', style: 'margin:8px 0 0' }, 'Média dos palpites: ' + fmt(soma / k)) : null,
          botao);
      }
      return vivo(el, pintar);
    };

    /* Média por equipa de um indicador do resumo dos alunos. formato: function (n) -> texto */
    aula.medias = function (campo, rotulo, formato) {
      var el = h('div', { class: 'painel-direto cartao painel-medias' });
      formato = formato || function (n) { return String(Math.round(n * 10) / 10).replace('.', ','); };
      return vivo(el, function () {
        if (!aula.mesa) { el.classList.add('escondido'); return; }
        el.classList.remove('escondido');
        var m = aula.mesa.medias(campo);
        var equipas = Object.keys(m.porEquipa).sort(function (a, b) { return a - b; });
        el.replaceChildren(h('div', { class: 'painel-titulo' }, rotulo),
          /* Grelha compacta: 8 equipas cabem num painel sem passar para trás do rodapé. */
          m.n ? h('div', null,
            h('div', { class: 'medias-grelha' }, equipas.map(function (e) {
              return h('div', { class: 'media-equipa' }, h('span', null, 'Equipa ' + e), h('strong', null, formato(m.porEquipa[e])));
            })),
            h('div', { class: 'media-turma' }, h('span', null, 'Turma'), h('strong', null, formato(m.turma))))
            : h('p', { class: 'discreto' }, 'Ainda sem resultados.'));
      });
    };

    /* Pré/pós-teste: % de acertos por pergunta. perguntas: [{ tema }] */
    aula.teste = function (perguntas) {
      var el = h('div', { class: 'painel-direto cartao' });
      return vivo(el, function () {
        if (!aula.mesa) { el.classList.add('escondido'); return; }
        el.classList.remove('escondido');
        var pre = aula.mesa.teste('pre'), pos = aula.mesa.teste('pos');
        function pct(t, i) { return t.n ? Math.round(100 * (t.acertos[i] || 0) / t.n) + '%' : '–'; }
        el.replaceChildren(h('div', { class: 'painel-titulo' }, 'Pré/pós-teste: alunos que acertaram'),
          h('table', { class: 'tabela-mesa' },
            h('thead', null, h('tr', null, h('th', null, 'Pergunta'), h('th', { class: 'num' }, 'Antes (' + pre.n + ')'), h('th', { class: 'num' }, 'Depois (' + pos.n + ')'))),
            h('tbody', null, perguntas.map(function (p, i) {
              return h('tr', null, h('td', null, (i + 1) + '. ' + p.tema), h('td', { class: 'num' }, pct(pre, i)), h('td', { class: 'num' }, pct(pos, i)));
            }))));
      });
    };

    /* Mural dos textos dos alunos. Os textos ficam tapados até o professor os mostrar. */
    aula.mural = function (titulo) {
      var el = h('div', { class: 'mural' });
      var abertos = {};
      return vivo(el, function () {
        if (!aula.mesa) { el.replaceChildren(h('p', { class: 'aviso-info' }, 'Sem direto: os alunos leem os textos em voz alta.')); return; }
        var t = aula.mesa.textos();
        var mostrados = t.filter(function (x) { return x.aprovado; });
        var porVer = t.filter(function (x) { return !x.aprovado; });
        trocar(el,
          h('h2', null, titulo || 'Mural'),
          h('div', { class: 'mural-grelha' }, mostrados.length ? mostrados.map(function (x) {
            return h('div', { class: 'mural-nota' }, h('div', { html: escapar(x.texto).replace(/\n/g, '<br>') }),
              h('div', { class: 'mural-autor' }, x.alcunha + ' · Equipa ' + x.equipa,
                h('button', { type: 'button', class: 'botao botao--pequeno', onclick: function () { aula.mesa.retirar(x.id); } }, 'Retirar')));
          }) : h('p', { class: 'discreto-mesa' }, 'Ainda não há textos no mural.')),
          porVer.length ? h('div', { class: 'mural-espera' },
            h('h3', null, porVer.length + (porVer.length === 1 ? ' texto à espera' : ' textos à espera')),
            h('p', { class: 'discreto-mesa' }, 'Estão tapados. "Ver" mostra o texto também no projetor: se quiser ler primeiro em privado, congele a imagem do projetor.'),
            h('div', { class: 'mural-grelha' }, porVer.map(function (x) {
              var aberto = !!abertos[x.id];
              return h('div', { class: 'mural-nota' + (aberto ? '' : ' mural-tapado') },
                h('div', { html: aberto ? escapar(x.texto).replace(/\n/g, '<br>') : '●●●● ●●● ●●●●●● ●●' }),
                h('div', { class: 'mural-autor' }, x.alcunha + ' · Equipa ' + x.equipa,
                  aberto ? null : h('button', { type: 'button', class: 'botao botao--pequeno', onclick: function () { abertos[x.id] = true; atualizarVivos(); } }, 'Ver'),
                  h('button', { type: 'button', class: 'botao botao--pequeno', onclick: function () { aula.mesa.aprovar(x.id); } }, 'Mostrar no mural')));
            }))) : null);
      });
    };

    /* Botões do rodapé: QR em ecrã inteiro e contador de alunos ligados. */
    aula.rodape = function () {
      var contador = h('span', { class: 'rodape-alunos', title: 'Alunos ligados' });
      vivo(contador, function () {
        var al = aula.alunos();
        var ligados = al.filter(function (a) { return a.ligado; }).length;
        contador.textContent = '👥 ' + ligados + (al.length !== ligados ? '/' + al.length : '');
      });
      var botaoQR = h('button', { type: 'button', class: 'botao botao--pequeno', onclick: aula.mostrarQR }, '▦ QR');
      return h('span', { class: 'rodape-aula' }, botaoQR, aula.ativa ? contador : null);
    };

    aula.mostrarQR = function () {
      var fundo = h('div', { class: 'qr-ecra', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Entrar na aula', onclick: function () { fundo.remove(); } },
        h('div', { class: 'qr-ecra-caixa' },
          aula.qr(Math.min(560, root.innerHeight - 220)),
          h('div', { class: 'entrada-url' }, aula.urlCurta),
          aula.ativa ? h('div', { class: 'entrada-codigo' }, 'Código: ', h('strong', null, aula.codigo)) : null,
          h('p', { class: 'discreto-mesa' }, 'Toque em qualquer lado para fechar')));
      document.body.append(fundo);
    };

    return aula;
  }

  root.LF.aulaMesa = aulaMesa;
})(typeof window !== 'undefined' ? window : globalThis);
