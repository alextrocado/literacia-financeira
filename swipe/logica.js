/* Swipe — regras e contas (funções puras, sem DOM). */
(function (root) {
  'use strict';

  function arred(n) { return Math.round((Number(n) + Number.EPSILON) * 100) / 100; }
  function limitar(v, min, max) { return Math.min(max, Math.max(min, v)); }
  function copia(o) { return JSON.parse(JSON.stringify(o)); }

  function situacao(c, id) {
    var s = c.situacoes.filter(function (x) { return x.id === id; })[0];
    if (!s) throw new Error('Situação desconhecida: ' + id);
    return s;
  }
  function opcao(s, id) { return s.opcoes.filter(function (o) { return o.id === id; })[0] || null; }

  function estadoInicial(c) {
    return {
      mes: 0,
      mesesIniciados: [],
      conta: c.inicio.conta,
      mealheiro: 0,
      escudo: 5,
      perdido: 0,
      divida: 0,
      respostas: {},
      flags: { pagouSMS: false, explicacoes: false, seguroEcra: false, cripto: false, stream: 'nao',
        prestacoesRestantes: 0, deposito: false, bloqueada: false },
      movimentos: [],
      vmoedasSobra: 0,
      proximoId: 1,
    };
  }

  function movimento(e, descricao, valor, extra) {
    var m = Object.assign({ id: e.proximoId++, mes: e.mes, descricao: descricao, valor: arred(valor) }, extra || {});
    e.movimentos.push(m);
    return m;
  }

  /* Pagamento que não se pode recusar. Muta e (cópia interna). */
  function euros(v) { return arred(v).toFixed(2).replace('.', ',') + ' €'; }

  function pagarObrigatorioMut(e, valor, descricao, opts, extra) {
    opts = opts || {};
    var daConta = Math.min(e.conta, valor);
    e.conta = arred(e.conta - daConta);
    var falta = arred(valor - daConta);
    var doMealheiro = 0;
    if (falta > 0 && opts.usarMealheiro) {
      doMealheiro = Math.min(e.mealheiro, falta);
      e.mealheiro = arred(e.mealheiro - doMealheiro);
      falta = arred(falta - doMealheiro);
    }
    /* A linha aparece sempre no extrato, mesmo que nada saia da conta. */
    if (daConta > 0 || falta > 0) {
      var linha = Object.assign({}, extra || {});
      if (falta > 0) linha.nota = euros(falta) + ' ficam em dívida';
      movimento(e, descricao, -daConta, linha);
    }
    if (doMealheiro > 0) movimento(e, descricao + ' (do mealheiro)', 0, { nota: 'Tirados ' + euros(doMealheiro) + ' do mealheiro', doMealheiro: arred(doMealheiro) });
    if (falta > 0) {
      e.divida = arred(e.divida + falta);
      if (opts.prestacao) {
        var pen = opts.penalizacao || 0;
        e.divida = arred(e.divida + pen);
        e.perdido = arred(e.perdido + pen);
        movimento(e, 'PENALIZAÇÃO ATRASO', 0, { tipo: 'penalizacao', nota: '+' + euros(pen) + ' de penalização somados à dívida' });
      }
    }
    return e;
  }

  function pagarObrigatorio(estado, valor, descricao, opts) {
    return pagarObrigatorioMut(copia(estado), valor, descricao, opts);
  }

  function iniciarMes(estado, n, c) {
    if (estado.mesesIniciados.indexOf(n) !== -1) return estado;
    var e = copia(estado);
    e.mes = n;
    e.mesesIniciados.push(n);
    if (e.flags.bloqueada) return e;
    var saldoInicial = e.conta;
    e.conta = arred(e.conta + c.inicio.mesada);
    movimento(e, 'MESADA', c.inicio.mesada, { tipo: 'credito', saldoInicial: saldoInicial });
    if (e.flags.explicacoes && n >= 2) {
      e.conta = arred(e.conta + c.inicio.explicacoes);
      movimento(e, 'EXPLICAÇÕES VIZINHO', c.inicio.explicacoes, { tipo: 'credito' });
    }
    if (e.divida > 0) {
      var paga = Math.min(e.conta, e.divida);
      e.conta = arred(e.conta - paga);
      e.divida = arred(e.divida - paga);
      if (paga > 0) movimento(e, 'PAGAMENTO DE DÍVIDA', -paga, { tipo: 'divida' });
    }
    if (n === 2) pagarObrigatorioMut(e, c.comissao, 'COMISSÃO MANUTENÇÃO CONTA', {}, { tipo: 'comissao' });
    if (e.flags.seguroEcra && n >= 2) pagarObrigatorioMut(e, c.seguroEcra.mensal, 'SEGURO ECRÃ+', {}, { tipo: 'seguro' });
    if (e.flags.stream === 'ativa' && n >= 3) {
      pagarObrigatorioMut(e, c.stream, 'STREAMMAX*SUBSCRICAO', {}, { tipo: 'stream' });
      e.perdido = arred(e.perdido + c.stream); /* paga agora ou fica a dever: é dinheiro perdido */
    }
    if (e.flags.prestacoesRestantes > 0 && n >= 4) {
      var k = c.prestacoes - e.flags.prestacoesRestantes + 1;
      e.flags.prestacoesRestantes -= 1;
      pagarObrigatorioMut(e, c.prestacao, 'SNEAKZONE ' + k + '/' + c.prestacoes, { prestacao: true, penalizacao: c.penalizacao }, { tipo: 'prestacao' });
    }
    return e;
  }

  function transferirParaMealheiro(estado, valor) {
    var v = arred(limitar(Number(valor) || 0, 0, estado.conta));
    if (v <= 0) return estado;
    var e = copia(estado);
    e.conta = arred(e.conta - v);
    e.mealheiro = arred(e.mealheiro + v);
    movimento(e, 'TRANSFERÊNCIA P/ MEALHEIRO', -v, { tipo: 'mealheiro' });
    return e;
  }

  function opcaoDisponivel(estado, sitId, opcaoId, c) {
    var o = opcao(situacao(c, sitId), opcaoId);
    if (!o) return false;
    if (estado.flags.bloqueada) return false;
    return !o.custo || estado.conta + 1e-9 >= o.custo;
  }

  function precoMedioMoeda(c, opcaoId) {
    if (opcaoId === 'comprarDois') return (c.vmoedas.pacotes[1].preco + c.vmoedas.pacotes[0].preco) / (c.vmoedas.pacotes[1].moedas + c.vmoedas.pacotes[0].moedas);
    return c.vmoedas.pacotes[2].preco / c.vmoedas.pacotes[2].moedas;
  }

  function escolher(estado, sitId, opcaoId, c, opts) {
    if (estado.respostas[sitId] !== undefined) return estado;
    if (!opcaoDisponivel(estado, sitId, opcaoId, c)) return estado;
    var s = situacao(c, sitId);
    var o = opcao(s, opcaoId);
    var e = copia(estado);
    var ef = o.efeitos || {};
    e.respostas[sitId] = opcaoId;

    if (ef.conta) {
      e.conta = arred(e.conta + ef.conta);
      movimento(e, o.movimento || s.remetente.toUpperCase(), ef.conta, { tipo: 'compra', situacao: sitId });
    }
    if (ef.perdido) e.perdido = arred(e.perdido + ef.perdido);
    if (ef.escudo) e.escudo = limitar(e.escudo + ef.escudo, 0, 5);
    if (ef.flags) Object.keys(ef.flags).forEach(function (k) { e.flags[k] = ef.flags[k]; });

    if (s.especial === 'skin' && o.moedas) {
      var sobra = o.moedas - c.vmoedas.skin;
      e.vmoedasSobra += sobra;
      e.perdido = arred(e.perdido + sobra * precoMedioMoeda(c, opcaoId));
    }
    if (s.especial === 'fraude' && o.valor) {
      var tirado = Math.min(e.conta, o.valor);
      e.conta = arred(e.conta - tirado);
      e.perdido = arred(e.perdido + tirado);
      if (tirado > 0) movimento(e, 'LOJAXYZ ONLINE', -tirado, { tipo: 'fraude' });
    }
    if (s.especial === 'bnpl' && opcaoId === 'comprar') {
      e.flags.prestacoesRestantes = c.prestacoes - 1;
      pagarObrigatorioMut(e, c.prestacao, o.movimento, { prestacao: true, penalizacao: c.penalizacao }, { tipo: 'prestacao' });
    }
    if (s.especial === 'reparacao' && opcaoId === 'reparar') {
      var custo = e.flags.seguroEcra ? c.seguroEcra.franquia : c.seguroEcra.reparacao;
      pagarObrigatorioMut(e, custo, e.flags.seguroEcra ? 'FRANQUIA SEGURO ECRÃ' : 'REPARAÇÃO ECRÃ', { usarMealheiro: !!(opts && opts.usarMealheiro) }, { tipo: 'reparacao' });
    }
    return e;
  }

  function situacoesDoMes(estado, n, c) {
    var m = c.meses.filter(function (x) { return x.n === n; })[0];
    if (!m) return [];
    return m.situacoes.map(function (id) { return situacao(c, id); }).filter(function (s) {
      if (!s.condicao) return true;
      if (s.condicao === 'pagouSMS') return estado.flags.pagouSMS;
      if (s.condicao === 'naoPagouSMS') return !estado.flags.pagouSMS;
      if (s.condicao === 'cripto') return estado.flags.cripto;
      return true;
    });
  }

  var EXPLICACOES = {
    credito: 'Dinheiro que entrou na conta (crédito).',
    comissao: 'Comissão de manutenção: muitos bancos cobram por ter uma conta à ordem. É legítimo, mas existem contas jovens sem custos: compara antes de escolher.',
    seguro: 'O seguro de ecrã que fizeste em janeiro. Pagas todos os meses, aconteça ou não alguma coisa.',
    stream: 'StreamMax: o "teste grátis" acabou e agora cobram 9,99 € todos os meses até cancelares. Queres cancelar?',
    prestacao: 'Prestação das sapatilhas. Ainda tens prestações por pagar nos próximos meses.',
    mealheiro: 'Dinheiro que passaste para o mealheiro do festival. Boa!',
    divida: 'Pagamento de dívida do mês anterior.',
    fraude: 'Cobrança feita com os dados do teu cartão por quem os roubou.',
    penalizacao: 'Não havia dinheiro para a prestação: a loja cobra uma penalização por atraso.',
    reparacao: 'Reparação do ecrã do telemóvel.',
    compra: 'Uma compra ou pagamento que escolheste fazer.',
  };

  function investigar(estado, movimentoId) {
    var m = estado.movimentos.filter(function (x) { return x.id === movimentoId; })[0];
    if (!m) return { explicacao: '', podeCancelar: false };
    return {
      explicacao: EXPLICACOES[m.tipo] || EXPLICACOES.compra,
      podeCancelar: m.tipo === 'stream' && estado.flags.stream === 'ativa',
    };
  }

  function cancelarStream(estado) {
    if (estado.flags.stream !== 'ativa') return estado;
    var e = copia(estado);
    e.flags.stream = 'cancelada';
    return e;
  }

  function totalArmadilhas(c) {
    return c.situacoes.filter(function (s) { return s.armadilha; }).length;
  }

  function armadilhasEvitadas(estado, c) {
    return c.situacoes.filter(function (s) {
      if (!s.armadilha) return false;
      var o = opcao(s, estado.respostas[s.id]);
      return !!(o && o.evita);
    }).length;
  }

  function precoRealSkin(c) {
    var p = c.vmoedas.pacotes[1];
    return arred(c.vmoedas.skin * p.preco / p.moedas);
  }

  function taxaEsforco(prestacao, rendimentoMensal) {
    return rendimentoMensal > 0 ? prestacao / rendimentoMensal : 1;
  }

  function jurosDeposito(valor, taxa, meses) {
    return arred(valor * (taxa === undefined ? 0.02 : taxa) * (meses === undefined ? 2 : meses) / 12);
  }

  function rendimentoMensal(estado, c) {
    return c.inicio.mesada + (estado.flags.explicacoes ? c.inicio.explicacoes : 0);
  }

  function compromissosMensais(estado, c) {
    return arred((estado.flags.prestacoesRestantes > 0 ? c.prestacao : 0) +
      (estado.flags.stream === 'ativa' ? c.stream : 0) +
      (estado.flags.seguroEcra ? c.seguroEcra.mensal : 0));
  }

  function projecaoJunho(estado, c) {
    var livre = Math.max(0, rendimentoMensal(estado, c) - compromissosMensais(estado, c));
    var valor = arred(estado.mealheiro + (estado.flags.deposito ? jurosDeposito(estado.mealheiro, c.depositoTANB) : 0) + 2 * livre - estado.divida);
    return { valor: valor, atingeMeta: valor >= c.inicio.meta, falta: arred(Math.max(0, c.inicio.meta - valor)) };
  }

  function poupancaComposta(mensal, taxaAnual, anos) {
    var n = anos * 12;
    if (!taxaAnual) return arred(mensal * n);
    var r = taxaAnual / 12;
    return arred(mensal * (Math.pow(1 + r, n) - 1) / r);
  }

  var api = {
    arred: arred,
    situacao: situacao,
    estadoInicial: estadoInicial,
    iniciarMes: iniciarMes,
    transferirParaMealheiro: transferirParaMealheiro,
    pagarObrigatorio: pagarObrigatorio,
    opcaoDisponivel: opcaoDisponivel,
    escolher: escolher,
    situacoesDoMes: situacoesDoMes,
    investigar: investigar,
    cancelarStream: cancelarStream,
    armadilhasEvitadas: armadilhasEvitadas,
    totalArmadilhas: totalArmadilhas,
    precoRealSkin: precoRealSkin,
    taxaEsforco: taxaEsforco,
    jurosDeposito: jurosDeposito,
    rendimentoMensal: rendimentoMensal,
    compromissosMensais: compromissosMensais,
    projecaoJunho: projecaoJunho,
    poupancaComposta: poupancaComposta,
  };
  root.SwipeLogica = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
