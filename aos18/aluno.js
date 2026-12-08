/* Aos 18 — ecrã do aluno (iPad). Cada aluno vive o primeiro ano depois do 12.º ano. */
(function () {
  'use strict';
  var C = window.AOS18_CONTEUDO;
  var L = window.Aos18Logica;
  var h = LF.h;
  var eur = LF.euros;
  var A = LF.aulaAluno && LF.aulaAluno.ativa ? LF.aulaAluno : null;

  function pct(x) { return String(Math.round(x * 1000) / 10).replace('.', ',') + '%'; }
  function num(texto) { return parseFloat(String(texto).replace(/\s/g, '').replace('€', '').replace(',', '.')); }
  function cenario() { return h('span', { class: 'etiqueta-cenario', title: 'Valor inventado para a simulação' }, 'cenário'); }

  var PASSOS = [
    { id: 'caminho', rotulo: 'Caminho', passos: ['caminho'] },
    { id: 'm1', rotulo: 'Mês 1', passos: ['recibo', 'casa'] },
    { id: 'm3', rotulo: 'Mês 3', passos: ['mes3'] },
    { id: 'm6', rotulo: 'Mês 6', passos: ['mes6'] },
    { id: 'm12', rotulo: 'Mês 12', passos: ['mes12'] },
    { id: 'futuro', rotulo: 'Futuro', passos: ['maquina', 'fim'] },
  ];
  /* O orçamento pertence ao momento que o abriu. */
  var ORCAMENTO_DE = { 1: 'm1', 3: 'm3', 6: 'm6' };

  var inicial = {
    passo: 'caminho',
    caminho: null, emprego: null,
    irsJovem: null, ssOk: false, liqOk: false, mostrarSS: false, mostrarLiq: false,
    casa: null,
    e: null,
    orcamentoDe: null,
    codigos: {},
    feedback: null,
    bem: null, alerta: null,
    finPasso: 0, finPrimeira: null,
  };

  var store = LF.criarEstado(A ? A.chave('lf-aos18-equipa') : 'lf-aos18-equipa', inicial);
  var S = store.get();
  var app = document.getElementById('app');

  var ultimoResumo = null;
  function enviarResumo() {
    if (!A || !S.e) return;
    var i = L.indicadores(S.e);
    var r = { mes: S.e.mes, caminho: S.caminho === 'estudar' ? 'estudar' : S.emprego, saldo: i.saldo, fundoMeses: L.arred(i.fundoMeses),
      dividas: i.dividas, taxaEsforco: L.arred(i.taxaEsforco), perdido: i.perdido, juros: S.e.jurosPagos, burla: S.e.burla || 0,
      poupanca: S.e.distribuicao.poupanca };
    if (S.passo === 'maquina' || S.passo === 'fim') r.aos40 = L.maquinaDoTempo(S.e.distribuicao.poupanca, 18, [40], C.taxaMaquina)[40];
    var t = JSON.stringify(r);
    if (t !== ultimoResumo) { ultimoResumo = t; A.resumo(r); }
  }
  function guardar() { store.set(S); enviarResumo(); }
  function mudar(fn) { fn(S); guardar(); render(); }

  /* ---------- Portas: cada momento abre quando o professor avança (ou com o código, sem rede) ---------- */
  var aEsperar = false;
  function aberto(codigo) {
    /* O que a mesa já libertou continua aberto quando a rede falha; sem rede, vale também o código escrito. */
    if (A && A.libertado(codigo)) return true;
    if (A && !A.semRede()) return false;
    if (!A && codigo === 'CAMINHO') return true;
    return !!S.codigos[codigo];
  }
  function porta(codigo, titulo, construir) {
    if (aberto(codigo)) return construir();
    aEsperar = true;
    if (A && !A.semRede()) {
      return h('div', { class: 'cartao pilha centro espera-momento' },
        h('div', { class: 'emoji-grande' }, '⏳'),
        h('h2', null, titulo),
        h('p', null, 'Começa quando o professor avançar.'),
        S.feedback ? h('p', { class: 'discreto' }, S.feedback) : null);
    }
    var erro = h('p', { class: 'aviso-erro escondido', role: 'alert' });
    var input = h('input', { type: 'text', class: 'campo-codigo', id: 'codigo', autocomplete: 'off', autocapitalize: 'characters', maxlength: '12', 'aria-label': 'Código' });
    return h('form', { class: 'cartao pilha centro espera-momento', onsubmit: function (ev) {
      ev.preventDefault();
      if (LF.normalizarCodigo(input.value) !== LF.normalizarCodigo(codigo)) {
        erro.textContent = 'Esse não é o código deste momento. Confirmem no projetor.';
        erro.classList.remove('escondido'); input.select(); return;
      }
      mudar(function (s) { s.codigos[codigo] = true; });
    } },
      h('h2', null, titulo),
      S.feedback ? h('p', { class: 'discreto' }, S.feedback) : null,
      h('label', { for: 'codigo' }, 'Escreve o código que está no projetor'),
      input, erro,
      h('button', { type: 'submit', class: 'botao botao--aos18 botao--grande' }, 'Continuar'));
  }

  function escolha(conteudo, ativo, onclick, extra) {
    return h('button', Object.assign({ type: 'button', class: 'cartao cartao--escolha', 'aria-pressed': ativo ? 'true' : 'false', onclick: onclick }, extra || {}), conteudo);
  }

  /* ---------- Caminho ---------- */
  function ecraCaminho() {
    var podeSeguir = S.caminho === 'estudar' || (S.caminho === 'trabalhar' && S.emprego);
    var box = h('div', { class: 'pilha' },
      h('h2', null, 'Acabaste o 12.º ano. E agora?'),
      h('p', null, 'Vais viver o teu primeiro ano sozinho: com o teu dinheiro, as tuas contas e as tuas decisões.'),
      h('div', { class: 'opcoes-caminho' },
        escolha([h('span', { class: 'emoji' }, '💼'), h('strong', null, 'Trabalhar'), h('span', { class: 'discreto' }, 'Primeiro emprego ou estágio')],
          S.caminho === 'trabalhar', function () { mudar(function (s) { s.caminho = 'trabalhar'; }); }),
        escolha([h('span', { class: 'emoji' }, '🎓'), h('strong', null, 'Estudar'), h('span', { class: 'discreto' }, 'Licenciatura longe de casa, com bolsa e um trabalho ao fim de semana')],
          S.caminho === 'estudar', function () { mudar(function (s) { s.caminho = 'estudar'; s.emprego = null; }); })));
    if (S.caminho === 'trabalhar') {
      box.append(h('h3', null, 'Que trabalho?'), h('div', { class: 'opcoes-caminho' }, Object.keys(C.empregos).map(function (k) {
        var em = C.empregos[k];
        return escolha([h('span', { class: 'emoji' }, em.emoji), h('strong', null, em.nome), h('span', null, eur(em.bruto) + ' brutos por mês'), em.cenario ? cenario() : null,
          h('span', { class: 'discreto' }, em.texto)], S.emprego === k, function () { mudar(function (s) { s.emprego = k; }); });
      })));
    }
    if (S.caminho === 'estudar') {
      var E = C.estudar;
      box.append(h('div', { class: 'cartao pilha' },
        h('p', null, '🎓 Propina: ' + eur(E.propinaAnual) + ' por ano, em ' + E.propinaPrestacoes + ' prestações'),
        h('p', null, '💶 Bolsa de estudo: ' + eur(E.bolsaAnual) + ' por ano + complemento de alojamento de ' + eur(E.complementoAlojamento) + ' por mês'),
        h('p', null, '🛒 Trabalho ao fim de semana: ' + eur(E.parcial) + ' brutos por mês ', cenario()),
        h('p', null, '👪 Ajuda da família: ' + eur(E.familia) + ' por mês ', cenario())));
    }
    box.append(h('button', { type: 'button', class: 'botao botao--aos18 botao--grande', disabled: !podeSeguir, onclick: function () {
      if (A) A.responder('caminho', S.caminho === 'estudar' ? 'estudar' : S.emprego);
      mudar(function (s) { s.passo = 'recibo'; s.feedback = null; });
    } }, 'É este o meu caminho →'));
    return box;
  }

  /* ---------- Mês 1: o recibo ---------- */
  function brutoDoRecibo() { return S.caminho === 'estudar' ? C.estudar.parcial : C.empregos[S.emprego].bruto; }

  function ecraRecibo() {
    var bruto = brutoDoRecibo();
    var trabalhar = S.caminho === 'trabalhar';
    var semIRS = L.recibo(bruto, {}, C);
    var r = L.recibo(bruto, { irsJovem: !!S.irsJovem }, C);
    var quem = trabalhar ? (S.emprego === 'contrato' ? 'Lumen Casa, Lda. (fictícia)' : 'Entidade de acolhimento do estágio') : 'Café "A Esquina" (fictício), fim de semana';

    function campo(id, rotulo, certo, ok, mostrar, aoAcertar, aoMostrar) {
      var input = h('input', { type: 'text', inputmode: 'decimal', id: id, autocomplete: 'off', placeholder: '0,00 €', value: ok || mostrar ? String(certo).replace('.', ',') : '', disabled: ok || mostrar });
      var erro = h('p', { class: 'aviso-erro escondido', role: 'alert' });
      var linha = h('div', { class: 'campo-recibo' },
        h('label', { for: id }, rotulo), input,
        ok ? h('span', { class: 'certo' }, '✓') : null,
        mostrar ? h('span', { class: 'discreto' }, 'Resposta') : null);
      if (!ok && !mostrar) {
        linha.append(h('button', { type: 'button', class: 'botao botao--pequeno', onclick: function () {
          var v = num(input.value);
          if (Math.abs(v - certo) < 0.015) { aoAcertar(); return; }
          erro.textContent = isNaN(v) ? 'Escreve um valor em euros.' : 'Ainda não. Dica: ' + (id === 'ss' ? '11% de ' + eur(bruto) + ' = ' + eur(bruto) + ' × 0,11.' : 'bruto − Segurança Social − IRS.');
          erro.classList.remove('escondido');
        } }, 'Verificar'),
        h('button', { type: 'button', class: 'botao botao--pequeno botao--texto', onclick: aoMostrar }, 'Mostrar'));
      }
      return h('div', null, linha, erro);
    }

    var box = h('div', { class: 'pilha' }, h('h2', null, '📄 Mês 1 · O teu primeiro recibo'));
    var recibo = h('div', { class: 'cartao recibo pilha' },
      h('div', { class: 'recibo-topo' }, h('strong', null, quem), h('span', { class: 'discreto' }, 'Recibo de vencimento · mês 1')),
      h('div', { class: 'recibo-linha' }, h('span', null, trabalhar && S.emprego === 'estagio' ? 'Bolsa de estágio (bruto)' : 'Vencimento base (bruto)'), h('strong', null, eur(bruto))));
    recibo.append(campo('ss', 'Segurança Social (11%) −', r.ss, S.ssOk, S.mostrarSS,
      function () { mudar(function (s) { s.ssOk = true; }); }, function () { mudar(function (s) { s.mostrarSS = true; }); }));

    if (S.ssOk || S.mostrarSS) {
      if (trabalhar) {
        recibo.append(h('div', { class: 'pilha' },
          h('p', { style: 'margin:0' }, h('strong', null, 'Retenção de IRS. '), 'As Finanças retêm parte do salário todos os meses (tabela de 2026). Mas tens menos de 35 anos e é o teu 1.º ano a trabalhar: podes pedir o IRS Jovem.'),
          h('div', { class: 'opcoes-linha' },
            escolha([h('strong', null, '✋ Pedir o IRS Jovem'), h('br'), h('span', null, 'Retenção: ' + eur(0))], S.irsJovem === true,
              function () { if (A) A.responder('irsJovem', 'sim'); mudar(function (s) { s.irsJovem = true; s.liqOk = false; s.mostrarLiq = false; }); }),
            escolha([h('strong', null, 'Não pedir'), h('br'), h('span', null, 'Retenção: ' + eur(semIRS.irs))], S.irsJovem === false,
              function () { if (A) A.responder('irsJovem', 'nao'); mudar(function (s) { s.irsJovem = false; s.liqOk = false; s.mostrarLiq = false; }); })),
          semIRS.irs === 0 ? h('p', { class: 'discreto', style: 'margin:0' }, 'Com ' + eur(bruto) + ' brutos já não há retenção (até 920 € é 0). O IRS Jovem conta mais tarde, quando ganhares mais.') : null));
      } else {
        recibo.append(h('div', { class: 'recibo-linha' }, h('span', null, 'Retenção de IRS −'), h('strong', null, eur(0))),
          h('p', { class: 'discreto', style: 'margin:0' }, 'Até 920 € por mês não há retenção de IRS.'));
      }
    }
    var irsDecidido = !trabalhar || S.irsJovem !== null;
    if ((S.ssOk || S.mostrarSS) && irsDecidido) {
      if (trabalhar) recibo.append(h('div', { class: 'recibo-linha' }, h('span', null, 'Retenção de IRS −'), h('strong', null, eur(r.irs))));
      recibo.append(campo('liq', 'Líquido (o que entra na conta) =', r.liquido, S.liqOk, S.mostrarLiq,
        function () { mudar(function (s) { s.liqOk = true; }); }, function () { mudar(function (s) { s.mostrarLiq = true; }); }));
    }
    box.append(recibo);
    if (S.liqOk || S.mostrarLiq) {
      box.append(h('p', { class: 'aviso-ok' }, 'Dos ' + eur(bruto) + ' brutos, entram na conta ' + eur(r.liquido) + '. É com este valor que fazes o orçamento.'),
        h('button', { type: 'button', class: 'botao botao--aos18 botao--grande', onclick: function () { mudar(function (s) { s.passo = 'casa'; }); } }, 'Agora, onde vais viver? →'));
    }
    return box;
  }

  /* ---------- Mês 1: a casa ---------- */
  function ecraCasa() {
    return h('div', { class: 'pilha' },
      h('h2', null, '🏠 Onde vais viver?'),
      h('p', null, 'Preços de um quarto (mediana, 2026). Escolhe onde vais viver este ano.'),
      h('div', { class: 'opcoes-caminho' }, Object.keys(C.casas).filter(function (k) { return !C.casas[k].so || C.casas[k].so === S.caminho; }).map(function (k) {
        var c = C.casas[k];
        return escolha([h('span', { class: 'emoji' }, c.emoji), h('strong', null, c.nome), h('span', { class: 'preco' }, eur(c.valor) + ' / mês'), c.cenario ? cenario() : null],
          S.casa === k, function () {
            if (A) A.responder('casa', k);
            mudar(function (s) {
              s.casa = k;
              var antes = s.e ? s.e.distribuicao : null;
              s.e = L.estadoInicial(s.caminho, { emprego: s.emprego, irsJovem: !!s.irsJovem, casa: k }, C);
              s.e.distribuicao = antes || { alimentacao: C.minimos.alimentacao, telemovel: C.minimos.telemovel, lazer: 0, poupanca: 0 };
              s.orcamentoDe = 1;
              s.passo = 'orcamento';
            });
          });
      })),
      h('button', { type: 'button', class: 'botao', onclick: function () { mudar(function (s) { s.passo = 'recibo'; }); } }, '← Voltar ao recibo'));
  }

  /* ---------- Orçamento (mês 1, e revisto depois do mês 3 e do mês 6) ---------- */
  var CATEGORIAS = [
    { id: 'alimentacao', rotulo: '🛒 Alimentação', cor: '#e9a723' },
    { id: 'telemovel', rotulo: '📱 Telemóvel', cor: '#8a6fe0' },
    { id: 'lazer', rotulo: '🎉 Lazer', cor: '#e05b8a' },
    { id: 'poupanca', rotulo: '🐷 Poupança', cor: '#0e7a5a' },
  ];
  var NOMES_FIXAS = { casa: '🏠 Casa', transportes: '🚇 Passe', propina: '🎓 Propina' };
  var NOMES_RENDIMENTOS = { recibo: 'Salário líquido', bolsa: 'Bolsa (por mês)', complemento: 'Complemento de alojamento', familia: 'Ajuda da família' };

  function ecraOrcamento() {
    var e = S.e;
    var d = Object.assign({}, e.distribuicao);
    var momento = S.orcamentoDe;
    var minimos = { alimentacao: C.minimos.alimentacao, telemovel: C.minimos.telemovel, lazer: 0, poupanca: 0 };
    var fixas = L.orcamento(e, d).fixas;
    var impossivel = L.orcamento(e, minimos).sobra < -0.005;

    var resumo = h('div', { class: 'orcamento-resumo', 'aria-live': 'polite' });
    var barra = h('div', { class: 'barra-orcamento', 'aria-hidden': 'true' });
    var confirmar = h('button', { type: 'button', class: 'botao botao--aos18 botao--grande', onclick: fechar }, momento === 1 ? 'Fechar o mês 1 →' : 'Confirmar o orçamento →');
    var resto = h('button', { type: 'button', class: 'botao botao--pequeno', onclick: function () {
      var o = L.orcamento(e, d);
      if (o.sobra > 0) { d.poupanca = L.arred(d.poupanca + o.sobra); e.distribuicao = d; guardar(); render(); }
    } }, 'Pôr o resto na poupança');
    var valores = {};

    function atualizar() {
      var o = L.orcamento(e, d);
      var partes = [{ v: o.fixas, cor: '#4a5672', t: 'Fixas' }].concat(CATEGORIAS.map(function (c) { return { v: d[c.id], cor: c.cor, t: c.rotulo }; }));
      var total = Math.max(e.rendimento, o.fixas + o.distribuido);
      barra.replaceChildren.apply(barra, partes.map(function (p) { return h('span', { style: 'width:' + (100 * p.v / total) + '%;background:' + p.cor, title: p.t }); }));
      CATEGORIAS.forEach(function (c) { valores[c.id].textContent = eur(d[c.id]); });
      if (o.fecha) resumo.replaceChildren(h('p', { class: 'aviso-ok' }, '✓ O orçamento fecha: cada euro tem um destino.'));
      else if (o.sobra > 0) resumo.replaceChildren(h('p', { class: 'aviso-info' }, 'Falta distribuir ' + eur(o.sobra) + '.'));
      else resumo.replaceChildren(h('p', { class: 'aviso-erro' }, 'Passaste ' + eur(-o.sobra) + ' do que recebes.'));
      confirmar.disabled = !o.fecha && !impossivel;
      resto.disabled = !(o.sobra > 0);
    }

    var linhas = CATEGORIAS.map(function (c) {
      var valor = h('output', { class: 'valor-orcamento' });
      valores[c.id] = valor;
      var max = Math.max(minimos[c.id], Math.floor(e.rendimento / 5) * 5);
      var input = h('input', { type: 'range', min: String(minimos[c.id]), max: String(max), step: '5', value: String(d[c.id]), id: 'orc-' + c.id, 'aria-label': c.rotulo });
      input.addEventListener('input', function () { d[c.id] = Number(input.value); atualizar(); });
      input.addEventListener('change', function () { e.distribuicao = Object.assign({}, d); guardar(); });
      function passo(delta) {
        return h('button', { type: 'button', class: 'botao botao--pequeno botao-passo', 'aria-label': (delta > 0 ? 'Mais ' : 'Menos ') + '5 € em ' + c.rotulo, onclick: function () {
          d[c.id] = Math.min(max, Math.max(minimos[c.id], d[c.id] + delta));
          input.value = String(d[c.id]);
          e.distribuicao = Object.assign({}, d); guardar(); atualizar();
        } }, delta > 0 ? '+' : '−');
      }
      return h('div', { class: 'linha-orcamento sem-deslizar' },
        h('label', { for: 'orc-' + c.id }, c.rotulo, minimos[c.id] ? h('span', { class: 'discreto' }, ' (mín. ' + eur(minimos[c.id]) + ') ') : null),
        h('div', { class: 'controlo-orcamento' }, passo(-5), input, passo(5), valor));
    });

    function fechar() {
      var final = L.fecharOrcamento(e, d, C);
      if (!final) return;
      mudar(function (s) {
        s.e.distribuicao = final;
        var n = momento === 1 ? 2 : momento === 3 ? 3 : 6;
        s.e = L.avancarMeses(s.e, n);
        s.passo = momento === 1 ? 'mes3' : momento === 3 ? 'mes6' : 'mes12';
        s.feedback = 'Passaram ' + n + ' meses com este orçamento.' + (s.e.conta < 0 ? ' Atenção: a tua conta está a descoberto.' : '');
        s.orcamentoDe = null;
      });
    }

    var rend = h('table', { class: 'tabela-simples' },
      Object.keys(e.rendimentos).map(function (k) {
        var cen = (k === 'familia') || (k === 'recibo' && S.caminho === 'estudar') || (k === 'recibo' && S.emprego === 'contrato');
        return h('tr', null, h('td', null, NOMES_RENDIMENTOS[k], cen ? cenario() : null), h('td', { class: 'num positivo' }, '+' + eur(e.rendimentos[k])));
      }),
      Object.keys(e.fixas).map(function (k) {
        return h('tr', null, h('td', null, NOMES_FIXAS[k] || k, k === 'casa' && C.casas[S.casa].cenario ? cenario() : null), h('td', { class: 'num' }, '−' + eur(e.fixas[k])));
      }),
      e.dividas.map(function (dv) { return h('tr', null, h('td', null, '💳 Prestação: ' + dv.nome), h('td', { class: 'num negativo' }, '−' + eur(dv.prestacao))); }),
      h('tr', { class: 'total' }, h('td', null, 'Fica para distribuir'), h('td', { class: 'num' }, eur(L.arred(e.rendimento - fixas)))));

    var titulo = momento === 1 ? '📊 O teu orçamento mensal' : '📊 Rever o orçamento';
    var box = h('div', { class: 'pilha' },
      h('h2', null, titulo),
      momento !== 1 && S.feedback ? h('p', { class: 'aviso-info' }, S.feedback) : null,
      h('div', { class: 'orcamento-grelha' },
        h('div', { class: 'cartao' }, rend),
        h('div', { class: 'cartao pilha' }, barra, linhas, resumo,
          h('div', { class: 'linha-flex' }, resto),
          impossivel ? h('p', { class: 'aviso-erro' }, 'O dinheiro não chega para as despesas fixas e os mínimos. Todos os meses a conta fica a descoberto. Ao fechar, ficam só os mínimos: sem lazer nem poupança.') : null,
          impossivel && momento === 1 ? h('button', { type: 'button', class: 'botao', onclick: function () { mudar(function (s) { s.passo = 'casa'; }); } }, '← Escolher outra casa') : null,
          confirmar)));
    atualizar();
    return box;
  }

  /* ---------- Mês 3: o imprevisto ---------- */
  var NOMES_IMPREVISTO = {
    fundo: '🐷 Pagar com o que poupei', cartao: '💳 Cartão de crédito (pagar o mínimo)',
    pessoal: '🏦 Crédito pessoal', familia: '👪 Pedir à família',
  };
  function ecraMes3() {
    var custos = L.custosImprevisto(S.e, C);
    var I = C.imprevisto;
    return h('div', { class: 'pilha' },
      h('h2', null, '💻 Mês 3 · O imprevisto'),
      S.feedback ? h('p', { class: 'discreto' }, S.feedback) : null,
      h('div', { class: 'cartao evento-aos18' }, h('p', { style: 'font-size:1.15em;margin:0' }, I.texto), cenario()),
      h('p', null, 'Como pagas? Vê quanto custa cada opção no total.'),
      h('div', { class: 'opcoes-imprevisto' }, custos.map(function (c) {
        var det = c.id === 'fundo'
          ? (c.disponivel ? 'Tens ' + eur(S.e.fundo) + ' no fundo e ' + eur(S.e.conta) + ' na conta.' : 'Só tens ' + eur(L.arred(S.e.fundo + Math.max(0, S.e.conta))) + ' entre o fundo e a conta.')
          : c.id === 'cartao' ? 'TAEG ' + pct(c.taeg) + ' · pagas ' + eur(c.prestacao) + ' por mês durante ' + c.meses + ' meses'
          : c.id === 'pessoal' ? 'TAEG ' + pct(c.taeg) + ' · ' + eur(c.prestacao) + ' por mês durante ' + c.meses + ' meses'
          : 'Sem juros · devolves ' + eur(c.prestacao) + ' por mês durante ' + c.meses + ' meses';
        return escolha([
          h('strong', null, NOMES_IMPREVISTO[c.id]),
          h('span', null, det),
          h('span', { class: 'custo-total' }, 'Pagas no total: ' + eur(c.total)),
          c.juros ? h('span', { class: 'negativo' }, 'Juros: ' + eur(c.juros)) : h('span', { class: 'positivo' }, 'Sem juros'),
        ], false, function () {
          if (A) A.responder('imprevisto', c.id);
          mudar(function (s) {
            s.e = L.imprevisto(s.e, c.id, C);
            s.feedback = c.id === 'fundo' ? 'Pagaste sem juros: é para isto que serve o fundo de emergência.'
              : c.id === 'familia' ? 'A família ajudou. Agora tens de devolver ' + eur(c.prestacao) + ' por mês.'
              : 'Tens uma prestação nova de ' + eur(c.prestacao) + ' por mês. Ao todo vais pagar ' + eur(c.juros) + ' de juros.';
            s.orcamentoDe = 3;
            s.passo = 'orcamento';
          });
        }, { disabled: !c.disponivel });
      })));
  }

  /* ---------- Mês 6: a proposta de crédito ---------- */
  function ecraMes6() {
    var box = h('div', { class: 'pilha' }, h('h2', null, '🛍️ Mês 6 · "Sem entrada!"'),
      S.feedback ? h('p', { class: 'discreto' }, S.feedback) : null);
    if (!S.bem) {
      box.append(h('p', null, 'Já tens o teu dinheiro a entrar todos os meses. E começam as tentações… O que te apetece comprar?'),
        h('div', { class: 'opcoes-caminho' }, Object.keys(C.propostas).map(function (k) {
          var p = C.propostas[k];
          return escolha([h('span', { class: 'emoji' }, p.emoji), h('strong', null, p.nome), h('span', null, eur(p.preco)), cenario()], false,
            function () { mudar(function (s) { s.bem = k; }); });
        })));
      return box;
    }
    var P = C.propostas[S.bem];
    var prestacoesAtuais = S.e.dividas.reduce(function (t, d) { return t + d.prestacao; }, 0);
    box.append(h('p', null, 'Duas propostas para o teu ', h('strong', null, P.nome.toLowerCase()), ' de ' + eur(P.preco) + '. Compara antes de assinar.'),
      h('div', { class: 'propostas' }, P.opcoes.map(function (op) {
        var cr = L.credito({ montante: P.preco, taeg: op.taeg, meses: op.meses });
        var esforco = L.taxaEsforco(prestacoesAtuais + cr.prestacao, S.e.rendimento);
        return h('div', { class: 'cartao proposta' },
          h('div', { class: 'proposta-letra' }, op.id),
          h('strong', null, op.quem),
          h('p', { class: 'slogan' }, op.slogan),
          h('table', { class: 'tabela-simples' },
            h('tr', null, h('td', null, 'Montante'), h('td', { class: 'num' }, eur(P.preco))),
            h('tr', null, h('td', null, 'Prazo'), h('td', { class: 'num' }, op.meses + ' meses')),
            h('tr', null, h('td', null, 'Prestação'), h('td', { class: 'num' }, eur(cr.prestacao))),
            h('tr', null, h('td', null, 'TAEG'), h('td', { class: 'num' }, pct(op.taeg))),
            h('tr', { class: 'total' }, h('td', null, 'MTIC (pagas no total)'), h('td', { class: 'num' }, eur(cr.mtic))),
            h('tr', null, h('td', null, 'Taxa de esforço com esta prestação'), h('td', { class: 'num' + (esforco > 0.35 ? ' negativo' : '') }, pct(esforco)))));
      })),
      h('div', { class: 'cartao taeg-max' },
        h('strong', null, '📋 TAEG máximas permitidas por lei (Banco de Portugal, 4.º trim. 2026)'),
        h('ul', null,
          h('li', null, 'Crédito pessoal: ' + pct(C.taegMax.pessoal)),
          h('li', null, 'Crédito automóvel, carro usado: ' + pct(C.taegMax.usado)),
          h('li', null, 'Cartões de crédito: ' + pct(C.taegMax.cartao)))));

    if (S.alerta === null) {
      box.append(h('div', { class: 'cartao pilha' },
        h('h3', null, '🚩 Alguma proposta tem uma TAEG acima do máximo legal?'),
        h('div', { class: 'opcoes-linha' }, ['A', 'B', 'nenhuma'].map(function (x) {
          return escolha(x === 'nenhuma' ? 'Nenhuma' : 'A proposta ' + x, false, function () {
            if (A) A.responder('taegIlegal', x);
            mudar(function (s) { s.alerta = x; });
          });
        }))));
      return box;
    }
    var ilegal = P.opcoes.filter(function (o) { return L.acimaDoMaximo(o.taeg, P.tipo, C); })[0];
    box.append(h('p', { class: S.alerta === ilegal.id ? 'aviso-ok' : 'aviso-info' },
      (S.alerta === ilegal.id ? 'Bem visto! A proposta ' : 'Olha outra vez: a proposta ') + ilegal.id + ' tem TAEG de ' + pct(ilegal.taeg) +
      ', acima do máximo de ' + pct(C.taegMax[P.tipo]) + '. É ilegal: podes recusar e reclamar no Portal do Cliente Bancário.'),
      h('h3', null, 'O que decides?'),
      h('div', { class: 'opcoes-linha' }, [
        { id: 'A', t: 'Aceito a proposta A' }, { id: 'B', t: 'Aceito a proposta B' },
        { id: 'juntar', t: '🐷 Junto dinheiro e compro depois' }, { id: 'nao', t: 'Não compro' },
      ].map(function (o) {
        return escolha(o.t, false, function () {
          if (A) A.responder('credito', o.id);
          mudar(function (s) {
            s.e = L.aceitarProposta(s.e, s.bem, o.id, C);
            var dv = s.e.dividas.filter(function (d) { return d.id === 'credito-' + s.bem; })[0];
            s.feedback = dv ? 'Assinaste um crédito: ' + eur(dv.prestacao) + ' por mês. Revê o orçamento.'
              : o.id === 'juntar' ? 'Decidiste juntar primeiro. Aumenta a poupança se puderes.' : 'Decidiste não comprar. O teu orçamento fica igual.';
            s.orcamentoDe = 6;
            s.passo = 'orcamento';
          });
        });
      })));
    return box;
  }

  /* ---------- Mês 12: o finfluencer ---------- */
  function ecraMes12() {
    var F = C.finfluencer;
    var box = h('div', { class: 'pilha' }, h('h2', null, '📲 Mês 12 · O finfluencer'),
      S.feedback ? h('p', { class: 'discreto' }, S.feedback) : null,
      h('div', { class: 'cartao post' },
        h('div', { class: 'post-topo' }, h('span', { class: 'avatar', 'aria-hidden': 'true' }, '😎'), h('strong', null, F.nome), h('span', { class: 'discreto' }, '· 1,2 M seguidores (fictício)')),
        h('p', { class: 'post-texto' }, F.texto),
        h('div', { class: 'post-contagem' }, '⏳ A oferta acaba em 00:09:59')));

    function concluir(opcao, primeira) {
      if (A) A.responder('finfluencer', primeira);
      mudar(function (s) {
        if (primeira === 'verificar') s.e = L.finfluencer(s.e, 'verificar', C);
        s.e = L.finfluencer(s.e, opcao, C);
        s.e = L.avancarMeses(s.e, 1);
        s.feedback = opcao === 'investir' ? 'O site do "' + F.produto + '" desapareceu e levou os teus ' + eur(s.e.burla) + '. Era uma burla.'
          : opcao === 'fundoAutorizado' ? 'A tua poupança mensal (' + eur(s.e.distribuicao.poupanca) + ') passa a ir para um fundo autorizado e de baixo custo. Pode subir e descer: ninguém garante ganhos.'
          : 'Não arriscaste o teu dinheiro.';
        s.passo = 'maquina';
      });
    }
    if (S.finPasso === 1) {
      box.append(h('div', { class: 'cartao pilha resultado-cmvm' },
        h('strong', null, '🔍 Pesquisa na lista de entidades autorizadas (simulação)'),
        h('p', { class: 'aviso-erro', style: 'margin:0' }, '"' + F.produto + '": não autorizado. Existe um alerta para investidores sobre esta entidade.'),
        h('p', { class: 'discreto', style: 'margin:0' }, 'Na vida real, pesquisa no site da CMVM e no do Banco de Portugal. Promessas de ganhos garantidos e pressa para decidir são sinais de burla.')),
        h('div', { class: 'opcoes-linha' },
          escolha('📈 Pôr a minha poupança num fundo autorizado de baixo custo', false, function () { concluir('fundoAutorizado', 'verificar'); }),
          escolha('Não faço nada', false, function () { concluir('nada', 'verificar'); })));
      return box;
    }
    box.append(h('h3', null, 'O que fazes?'), h('div', { class: 'opcoes-linha' },
      escolha('🚀 Invisto ' + eur(F.valor), false, function () { concluir('investir', 'investir'); }),
      escolha('🔍 Primeiro, verifico se é autorizado', false, function () { mudar(function (s) { s.finPasso = 1; }); }),
      escolha('📈 Ponho a minha poupança num fundo autorizado', false, function () { concluir('fundoAutorizado', 'fundoAutorizado'); }),
      escolha('Não faço nada', false, function () { concluir('nada', 'nada'); })));
    return box;
  }

  /* ---------- Máquina do tempo ---------- */
  function ecraMaquina() {
    var p = S.e.distribuicao.poupanca;
    var t = C.taxaMaquina;
    var meu = L.maquinaDoTempo(p, 18, [30, 40], t);
    var cedo = L.maquinaDoTempo(50, 18, [40], t)[40];
    var tarde = L.maquinaDoTempo(50, 30, [40], t)[40];
    var i = L.indicadores(S.e);
    return h('div', { class: 'pilha' },
      h('h2', null, '⏳ A máquina do tempo'),
      S.feedback ? h('p', { class: 'discreto' }, S.feedback) : null,
      h('div', { class: 'cartao pilha' },
        h('p', { style: 'margin:0' }, p > 0 ? 'Se continuares a poupar ' + eur(p) + ' por mês, a render ' + pct(t) + ' ao ano (uma hipótese, não uma promessa):' : 'Este ano não puseste nada na poupança. Se continuares assim:'),
        h('div', { class: 'maquina-numeros' },
          h('div', null, h('span', null, 'Aos 30 anos'), h('strong', null, eur(meu[30]))),
          h('div', null, h('span', null, 'Aos 40 anos'), h('strong', null, eur(meu[40]))))),
      h('div', { class: 'cartao pilha' },
        h('strong', null, 'E se pouparem 50 € por mês?'),
        h('div', { class: 'maquina-numeros' },
          h('div', null, h('span', null, 'Dos 18 aos 40'), h('strong', { class: 'positivo' }, eur(cedo)), h('span', { class: 'discreto' }, 'puseste ' + eur(50 * 12 * 22))),
          h('div', null, h('span', null, 'Dos 30 aos 40'), h('strong', null, eur(tarde)), h('span', { class: 'discreto' }, 'puseste ' + eur(50 * 12 * 10)))),
        h('p', { class: 'discreto', style: 'margin:0' }, 'A diferença são os juros dos juros: o juro composto precisa de tempo.')),
      h('div', { class: 'cartao pilha' },
        h('strong', null, 'O teu primeiro ano em números'),
        h('ul', { class: 'lista-ano' },
          h('li', null, 'Na conta: ' + eur(i.saldo)),
          h('li', null, 'No fundo de emergência: ' + eur(i.fundo)),
          h('li', null, 'Dívidas por pagar: ' + eur(i.dividas)),
          h('li', null, 'Dinheiro perdido (juros e burlas): ' + eur(i.perdido)))),
      S.passo === 'maquina' ? h('button', { type: 'button', class: 'botao botao--aos18 botao--grande', onclick: function () { mudar(function (s) { s.passo = 'fim'; }); } }, 'Terminar o ano ✓')
        : h('p', { class: 'aviso-ok' }, 'Terminaste o ano! Espera pelas últimas perguntas do professor.'));
  }

  /* ---------- Indicadores (iguais em todos os ecrãs) ---------- */
  function pintarIndicadores() {
    var el = document.getElementById('indicadores');
    if (!S.e) { el.replaceChildren(); return; }
    var i = L.indicadores(S.e);
    function ind(rot, val, classe) { return h('div', { class: 'indicador' }, h('span', { class: 'indicador__rotulo' }, rot), h('span', { class: 'indicador__valor ' + (classe || '') }, val)); }
    el.replaceChildren(
      ind('Conta', eur(i.saldo), i.saldo < 0 ? 'negativo' : ''),
      ind('Fundo · ' + String(Math.round(i.fundoMeses * 10) / 10).replace('.', ',') + ' meses', eur(i.fundo)),
      ind('Dívidas', eur(i.dividas), i.dividas > 0 ? 'negativo' : ''),
      ind('Esforço', pct(i.taxaEsforco), i.taxaEsforco > 0.35 ? 'negativo' : ''),
      ind('Perdido', eur(i.perdido), i.perdido > 0 ? 'negativo' : ''),
      ind('Mês', String(Math.min(12, S.e.mes))));
  }

  /* ---------- Render ---------- */
  function vista() {
    switch (S.passo) {
      case 'caminho': return porta('CAMINHO', 'Escolher o caminho', ecraCaminho);
      case 'recibo': return porta('RECIBO', 'Mês 1 · O recibo e a casa', ecraRecibo);
      case 'casa': return ecraCasa();
      case 'orcamento': return ecraOrcamento();
      case 'mes3': return porta('PORTATIL', 'Mês 3', ecraMes3);
      case 'mes6': return porta('CREDITO', 'Mês 6', ecraMes6);
      case 'mes12': return porta('CRIPTO', 'Mês 12', ecraMes12);
      case 'maquina': case 'fim': return porta('FUTURO', 'A máquina do tempo', ecraMaquina);
      default: return ecraCaminho();
    }
  }

  var ultimoPasso = null;
  function render() {
    aEsperar = false;
    var atual = S.passo === 'orcamento' ? ORCAMENTO_DE[S.orcamentoDe] : null;
    var passos = document.getElementById('passos');
    passos.replaceChildren.apply(passos, PASSOS.map(function (p) {
      var ativo = atual ? p.id === atual : p.passos.indexOf(S.passo) !== -1;
      return h('span', { 'aria-current': ativo ? 'step' : null }, p.rotulo);
    }));
    var scrollY = window.scrollY;
    app.replaceChildren(vista());
    pintarIndicadores();
    window.scrollTo(0, S.passo === ultimoPasso ? scrollY : 0);
    ultimoPasso = S.passo;
  }

  document.getElementById('recomecar').addEventListener('click', function () {
    if (!window.confirm('Começar de novo? Perdes todas as decisões.')) return;
    store.reset(); S = store.get(); render(); window.scrollTo(0, 0);
  });
  if (!store.persistente) document.getElementById('aviso-memoria').textContent = 'Não feches esta página: neste navegador o progresso não fica guardado.';
  if (A) {
    /* Só redesenha quando está à espera do professor: não apaga o que o aluno está a fazer. */
    A.aoMudar(function () { if (aEsperar) render(); });
    document.getElementById('recomecar').classList.add('escondido');
  }
  render();
  enviarResumo();
})();
