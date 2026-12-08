/* Aos 18 — lógica (sem DOM, testada em testes/aos18.test.js) */
(function (root) {
  'use strict';

  function arred(v) { return Math.round((v + Number.EPSILON) * 100) / 100; }
  function copia(o) { return JSON.parse(JSON.stringify(o)); }
  /* TAEG anual → taxa mensal equivalente. */
  function taxaMensal(taeg) { return Math.pow(1 + taeg, 1 / 12) - 1; }

  /* ---------- Recibo de vencimento ---------- */
  function retencaoIRS(bruto, C) {
    var t = C.tabelaIRS;
    for (var i = 0; i < t.length; i++) {
      var e = t[i];
      if (bruto <= e.ate) {
        if (!e.taxa) return 0;
        var parcela = e.fator ? e.taxa * e.fator * (e.c - bruto) : e.parcela;
        return Math.max(0, arred(bruto * e.taxa - parcela));
      }
    }
    throw new Error('Valor acima da tabela de retenção: ' + bruto);
  }

  function recibo(bruto, opcoes, C) {
    var ss = arred(bruto * C.taxaSS);
    var irs = opcoes && opcoes.irsJovem ? 0 : retencaoIRS(bruto, C);
    return { bruto: bruto, ss: ss, irs: irs, liquido: arred(bruto - ss - irs) };
  }

  /* ---------- Estado e orçamento ---------- */
  /* caminho: 'trabalhar' (opcoes: emprego, irsJovem, casa) ou 'estudar' (opcoes: casa). */
  function estadoInicial(caminho, opcoes, C) {
    var rendimentos, fixas = { casa: C.casas[opcoes.casa].valor, transportes: C.transportes };
    if (caminho === 'estudar') {
      var E = C.estudar;
      rendimentos = {
        recibo: recibo(E.parcial, {}, C).liquido,
        bolsa: arred(E.bolsaAnual / 12),
        complemento: E.complementoAlojamento,
        familia: E.familia,
      };
      fixas.propina = arred(E.propinaAnual / E.propinaPrestacoes);
    } else {
      rendimentos = { recibo: recibo(C.empregos[opcoes.emprego].bruto, { irsJovem: !!opcoes.irsJovem }, C).liquido };
    }
    var total = 0;
    Object.keys(rendimentos).forEach(function (k) { total += rendimentos[k]; });
    return {
      caminho: caminho,
      opcoes: copia(opcoes),
      rendimentos: rendimentos,
      rendimento: arred(total),
      fixas: fixas,
      distribuicao: { alimentacao: 0, telemovel: 0, lazer: 0, poupanca: 0 },
      mes: 1,
      conta: C.contaInicial,
      fundo: 0,
      dividas: [],
      perdido: 0,
      jurosPagos: 0,
      burla: 0,
      decisoes: {},
      verificou: false,
    };
  }

  function somaPrestacoes(e) { return e.dividas.reduce(function (t, d) { return t + d.prestacao; }, 0); }
  function somaFixas(e) {
    var t = 0;
    Object.keys(e.fixas).forEach(function (k) { t += e.fixas[k]; });
    return arred(t + somaPrestacoes(e));
  }
  function somaGastos(d) { return arred((d.alimentacao || 0) + (d.telemovel || 0) + (d.lazer || 0)); }

  /* O orçamento fecha quando rendimento − fixas − gastos − poupança = 0. */
  function orcamento(e, distribuicao) {
    var d = distribuicao || e.distribuicao;
    var fixas = somaFixas(e);
    var distribuido = arred(somaGastos(d) + (d.poupanca || 0));
    var sobra = arred(e.rendimento - fixas - distribuido);
    return { rendimento: e.rendimento, fixas: fixas, distribuido: distribuido, sobra: sobra, fecha: Math.abs(sobra) < 0.005 };
  }

  /* O que fica decidido ao fechar o orçamento:
   * - fecha (cada euro tem destino): a distribuição pedida;
   * - impossível (o rendimento nem chega para as fixas e os mínimos): só os mínimos, sem lazer nem poupança,
   *   para não haver poupança paga a descoberto;
   * - senão: null (ainda não fecha). */
  function fecharOrcamento(e, d, C) {
    var minimos = { alimentacao: C.minimos.alimentacao, telemovel: C.minimos.telemovel, lazer: 0, poupanca: 0 };
    if (orcamento(e, minimos).sobra < -0.005) return minimos;
    return orcamento(e, d).fecha ? copia(d) : null;
  }

  /* Um mês passa: entra o rendimento, saem as despesas e as prestações (com juros), a poupança vai para o fundo. */
  function avancarMeses(estado, n) {
    var e = copia(estado);
    var d = e.distribuicao;
    var semPrestacoes = arred(somaFixas(e) - somaPrestacoes(e));
    for (var m = 0; m < n; m++) {
      var pago = 0;
      e.dividas.forEach(function (dv) {
        var juro = arred(dv.saldo * taxaMensal(dv.taxa));
        var pagamento = arred(Math.min(dv.prestacao, dv.saldo + juro));
        dv.saldo = arred(dv.saldo + juro - pagamento);
        e.perdido = arred(e.perdido + juro);
        e.jurosPagos = arred(e.jurosPagos + juro);
        pago += pagamento;
      });
      e.dividas = e.dividas.filter(function (dv) { return dv.saldo > 0.005; });
      e.conta = arred(e.conta + e.rendimento - semPrestacoes - somaGastos(d) - (d.poupanca || 0) - pago);
      e.fundo = arred(e.fundo + (d.poupanca || 0));
      e.mes += 1;
    }
    return e;
  }

  /* ---------- Crédito ---------- */
  function credito(o) {
    var i = taxaMensal(o.taeg);
    var prestacao = arred(i === 0 ? o.montante / o.meses : o.montante * i / (1 - Math.pow(1 + i, -o.meses)));
    var mtic = arred(prestacao * o.meses);
    return { prestacao: prestacao, mtic: mtic, juros: arred(mtic - o.montante) };
  }
  function taxaEsforco(prestacoes, rendimento) { return rendimento > 0 ? prestacoes / rendimento : 1; }
  function acimaDoMaximo(taeg, tipo, C) { return taeg > C.taegMax[tipo] + 1e-9; }

  /* Quanto custa pagar uma dívida com uma prestação fixa (simulação mês a mês, ao cêntimo). */
  function custoAteAcabar(montante, taeg, prestacao) {
    var saldo = montante, juros = 0, meses = 0, i = taxaMensal(taeg);
    while (saldo > 0.005 && meses < 600) {
      var juro = arred(saldo * i);
      juros = arred(juros + juro);
      saldo = arred(saldo + juro - Math.min(prestacao, saldo + juro));
      meses += 1;
    }
    return { meses: meses, juros: juros };
  }

  /* ---------- Mês 3: o imprevisto ---------- */
  function custosImprevisto(e, C) {
    var I = C.imprevisto, v = I.valor;
    var pessoal = credito({ montante: v, taeg: C.taegMax.pessoal, meses: I.pessoalMeses });
    var cartao = custoAteAcabar(v, C.taegMax.cartao, I.cartaoMinimo);
    return [
      { id: 'fundo', disponivel: arred(e.fundo + e.conta) >= v, juros: 0, meses: 0, total: v },
      { id: 'cartao', disponivel: true, juros: cartao.juros, meses: cartao.meses, total: arred(v + cartao.juros), prestacao: I.cartaoMinimo, taeg: C.taegMax.cartao },
      { id: 'pessoal', disponivel: true, juros: pessoal.juros, meses: I.pessoalMeses, total: pessoal.mtic, prestacao: pessoal.prestacao, taeg: C.taegMax.pessoal },
      { id: 'familia', disponivel: true, juros: 0, meses: Math.ceil(v / I.familiaPrestacao), total: v, prestacao: I.familiaPrestacao },
    ];
  }

  /* Tira um valor do fundo e depois da conta; devolve quanto conseguiu tirar. */
  function tirar(e, valor) {
    var doFundo = Math.min(e.fundo, valor);
    e.fundo = arred(e.fundo - doFundo);
    var daConta = Math.min(Math.max(0, e.conta), arred(valor - doFundo));
    e.conta = arred(e.conta - daConta);
    return arred(doFundo + daConta);
  }

  function imprevisto(estado, opcao, C) {
    var e = copia(estado), I = C.imprevisto;
    var c = custosImprevisto(estado, C).filter(function (x) { return x.id === opcao; })[0];
    if (!c || !c.disponivel) throw new Error('Opção indisponível: ' + opcao);
    if (opcao === 'fundo') tirar(e, I.valor);
    else if (opcao === 'cartao') e.dividas.push({ id: 'cartao', nome: 'Cartão de crédito', saldo: I.valor, taxa: C.taegMax.cartao, prestacao: I.cartaoMinimo });
    else if (opcao === 'pessoal') e.dividas.push({ id: 'pessoal', nome: 'Crédito pessoal', saldo: I.valor, taxa: C.taegMax.pessoal, prestacao: c.prestacao });
    else e.dividas.push({ id: 'familia', nome: 'Empréstimo da família', saldo: I.valor, taxa: 0, prestacao: I.familiaPrestacao });
    e.decisoes.imprevisto = opcao;
    return e;
  }

  /* ---------- Mês 6: a proposta de crédito ---------- */
  /* opcao: 'A' | 'B' (aceitar a proposta), 'juntar' (poupar e comprar depois) ou 'nao'. */
  function aceitarProposta(estado, bem, opcao, C) {
    var e = copia(estado), P = C.propostas[bem];
    var op = P.opcoes.filter(function (o) { return o.id === opcao; })[0];
    if (op) {
      var cr = credito({ montante: P.preco, taeg: op.taeg, meses: op.meses });
      e.dividas.push({ id: 'credito-' + bem, nome: P.nome + ' (proposta ' + op.id + ')', saldo: P.preco, taxa: op.taeg, prestacao: cr.prestacao });
    }
    e.decisoes.credito = { bem: bem, opcao: opcao, ilegal: !!(op && acimaDoMaximo(op.taeg, P.tipo, C)) };
    return e;
  }

  /* ---------- Mês 12: o finfluencer ---------- */
  /* opcao: 'investir' (burla: perde o investido), 'verificar', 'fundoAutorizado' ou 'nada'. */
  function finfluencer(estado, opcao, C) {
    var e = copia(estado);
    if (opcao === 'investir') {
      var perdeu = tirar(e, C.finfluencer.valor);
      e.burla = arred((e.burla || 0) + perdeu);
      e.perdido = arred(e.perdido + perdeu);
    }
    if (opcao === 'verificar') e.verificou = true;
    if (opcao === 'fundoAutorizado') e.investeMensal = C.finfluencer.mensalFundo;
    e.decisoes.finfluencer = opcao;
    return e;
  }

  /* ---------- Máquina do tempo ---------- */
  /* Poupança mensal no fim de cada mês, com juro composto mensal equivalente à taxa anual. */
  function maquinaDoTempo(poupancaMensal, idadeInicio, idades, taxa) {
    var r = taxaMensal(taxa), out = {};
    idades.forEach(function (idade) {
      var n = Math.max(0, (idade - idadeInicio) * 12);
      out[idade] = arred(r === 0 ? poupancaMensal * n : poupancaMensal * (Math.pow(1 + r, n) - 1) / r);
    });
    return out;
  }

  /* ---------- Indicadores (iguais em todos os ecrãs) ---------- */
  function indicadores(e) {
    var despesas = arred(somaFixas(e) + somaGastos(e.distribuicao));
    return {
      saldo: e.conta,
      fundo: e.fundo,
      fundoMeses: despesas > 0 ? e.fundo / despesas : 0,
      dividas: arred(e.dividas.reduce(function (t, d) { return t + d.saldo; }, 0)),
      taxaEsforco: taxaEsforco(somaPrestacoes(e), e.rendimento),
      perdido: e.perdido,
    };
  }

  var api = {
    arred: arred,
    taxaMensal: taxaMensal,
    retencaoIRS: retencaoIRS,
    recibo: recibo,
    estadoInicial: estadoInicial,
    orcamento: orcamento,
    fecharOrcamento: fecharOrcamento,
    avancarMeses: avancarMeses,
    credito: credito,
    taxaEsforco: taxaEsforco,
    acimaDoMaximo: acimaDoMaximo,
    custoAteAcabar: custoAteAcabar,
    custosImprevisto: custosImprevisto,
    imprevisto: imprevisto,
    aceitarProposta: aceitarProposta,
    finfluencer: finfluencer,
    maquinaDoTempo: maquinaDoTempo,
    indicadores: indicadores,
  };
  root.Aos18Logica = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
