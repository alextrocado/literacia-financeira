/* A Banca de Natal — regras e contas (funções puras, sem DOM). */
(function (root) {
  'use strict';

  function arred(n) { return Math.round((Number(n) + Number.EPSILON) * 100) / 100; }
  function arredDecimo(n) { return Math.round((Number(n) + Number.EPSILON) * 10) / 10; }
  function limitar(v, min, max) { return Math.min(max, Math.max(min, v)); }
  function copia(o) { return JSON.parse(JSON.stringify(o)); }
  /* floor tolerante a erros de vírgula flutuante (2 / 0.4 = 5, não 4.9999) */
  function inteiroAbaixo(n) { return Math.floor(arred(n) + 1e-9); }

  function produtoDe(c, id) {
    var p = c.produtos.filter(function (x) { return x.id === id; })[0];
    if (!p) throw new Error('Produto desconhecido: ' + id);
    return p;
  }

  function devolver(emprestimo, juro) { return arred(emprestimo * (1 + (juro === undefined ? 0.10 : juro))); }

  function maxQuantidade(produto, emprestimo, seguro, fundo, c) {
    var decoracao = c ? c.decoracao : 3;
    var precoSeguro = c ? c.seguro : 2;
    var disponivel = emprestimo - decoracao - (seguro ? precoSeguro : 0) - fundo;
    return Math.max(0, inteiroAbaixo(disponivel / produto.custo));
  }

  function validarPlano(plano, c) {
    var p = copia(plano);
    var produto = produtoDe(c, p.produtoId);
    if (c.emprestimos.indexOf(p.emprestimo) === -1) p.emprestimo = c.emprestimos[0];
    p.seguro = !!p.seguro;
    var maxFundo = Math.max(0, p.emprestimo - c.decoracao - (p.seguro ? c.seguro : 0));
    p.fundo = limitar(arred(Number(p.fundo) || 0), 0, maxFundo);
    var maxQ = maxQuantidade(produto, p.emprestimo, p.seguro, p.fundo, c);
    p.quantidade = limitar(Math.round(Number(p.quantidade) || 0), 0, maxQ);
    var lim = limitesPreco(produto);
    p.preco = limitar(arredDecimo(Number(p.preco) || 0), lim.min, lim.max);
    return p;
  }

  function orcamentoPrevisto(plano, c) {
    var produto = produtoDe(c, plano.produtoId);
    var rendimento = arred(plano.quantidade * plano.preco);
    var fixas = c.decoracao;
    var variaveis = arred(plano.quantidade * produto.custo);
    var seguro = plano.seguro ? c.seguro : 0;
    var juro = arred(plano.emprestimo * c.juro);
    return {
      rendimento: rendimento, fixas: fixas, variaveis: variaveis, seguro: seguro, juro: juro,
      saldoPrevisto: arred(rendimento - fixas - variaveis - seguro - juro),
    };
  }

  function fatorPreco(preco, sugerido) {
    if (preco <= sugerido) return 1 + 0.5 * (sugerido - preco) / sugerido;
    return Math.max(0.2, 1 - 1.2 * (preco - sugerido) / sugerido);
  }

  function vendasRonda(o) {
    var clientes = (o.clientesBase || 12) * o.fatorEvento;
    var v = Math.round(clientes * o.atratividade * fatorPreco(o.preco, o.sugerido) * (0.7 + 0.1 * o.reputacao));
    return limitar(v, 0, o.stock);
  }

  function estadoInicial(plano, c) {
    var produto = produtoDe(c, plano.produtoId);
    return {
      plano: copia(plano),
      caixa: arred(plano.emprestimo - c.decoracao - (plano.seguro ? c.seguro : 0) - plano.quantidade * produto.custo),
      stock: plano.quantidade,
      preco: plano.preco,
      reputacao: 3,
      penalizacaoFinal: 0,
      rondasAplicadas: [],
      historico: [],
    };
  }

  /* Produtos com defeito que a equipa terá na ronda 2, depois do material estragado e do que repuser. */
  /* Preço entre metade e o dobro do sugerido, arredondado ao décimo como no plano. */
  function limitesPreco(produto) {
    return { min: arredDecimo(produto.sugerido * 0.5), max: arredDecimo(produto.sugerido * 2) };
  }

  function defeituososPrevistos(jogo, repor, c) {
    var restam = jogo.stock - Math.floor(jogo.stock / 4) + Math.max(0, Math.round(Number(repor) || 0));
    return Math.max(0, Math.min(c.defeitos, restam));
  }

  function mudarReputacao(e, d) { e.reputacao = limitar(e.reputacao + d, 1, 5); }

  function aplicarRonda(estado, ronda, escolhas, c) {
    if (estado.rondasAplicadas.indexOf(ronda.id) !== -1) return estado;
    var e = copia(estado);
    var produto = produtoDe(c, e.plano.produtoId);
    var esc = escolhas || {};
    var h = { ronda: ronda.id, vendidas: 0, receita: 0, notas: [] };
    var fatorEvento = ronda.fatorEvento;
    var atratividade = produto.atratividade;
    var caixaAntes = e.caixa;

    if (ronda.id === 1) {
      if (esc.dilema === 'ficar') { e.caixa = arred(e.caixa + 3); /* o troco: 5 € − 2 € */ mudarReputacao(e, -1); }
      else if (esc.dilema === 'chamar') { mudarReputacao(e, 1); }
    }

    if (ronda.id === 2) {
      var danificados = Math.floor(e.stock / 4);
      e.stock -= danificados;
      h.danificados = danificados;
      if (e.plano.seguro && danificados > 0) {
        h.indemnizacao = arred(danificados * produto.custo);
        e.caixa = arred(e.caixa + h.indemnizacao);
      }
      var maxRepor = Math.min(inteiroAbaixo(e.plano.fundo / produto.custo), inteiroAbaixo(e.caixa / produto.custo));
      var repostos = limitar(Math.round(Number(esc.repor) || 0), 0, Math.max(0, maxRepor));
      h.repostos = repostos;
      e.stock += repostos;
      e.caixa = arred(e.caixa - repostos * produto.custo);

      var d = Math.min(c.defeitos, e.stock);
      e.stock -= d;
      h.defeituosos = d;
      h.defeituososVendidos = 0;
      if (d > 0 && esc.dilema === 'esconder') {
        h.defeituososVendidos = d;
        h.receita = arred(h.receita + d * e.preco);
        mudarReputacao(e, -1);
      } else if (d > 0 && esc.dilema === 'avisar') {
        h.defeituososVendidos = d;
        h.receita = arred(h.receita + d * e.preco * 0.5);
        mudarReputacao(e, 1);
      }
    }

    if (ronda.id === 3) {
      if (esc.estrategia === 'baixar') e.preco = arredDecimo(e.preco * 0.8);
      else if (esc.estrategia === 'cartaz') { e.caixa = arred(e.caixa - c.custoCartaz); atratividade += 0.2; }
      if (esc.dilema === 'mentir') { fatorEvento *= 1.2; e.penalizacaoFinal = 2; }
      else if (esc.dilema === 'recusar') mudarReputacao(e, 1);
    }

    var vendidas = vendasRonda({
      stock: e.stock, preco: e.preco, sugerido: produto.sugerido,
      atratividade: atratividade, reputacao: e.reputacao, fatorEvento: fatorEvento,
      clientesBase: c.clientesBase,
    });
    e.stock -= vendidas;
    h.vendidas = vendidas;
    h.receita = arred(h.receita + vendidas * e.preco);
    e.caixa = arred(e.caixa + h.receita);
    h.variacaoCaixa = arred(e.caixa - caixaAntes);
    h.dilema = esc.dilema || null;
    h.estrategia = esc.estrategia || null;
    e.rondasAplicadas.push(ronda.id);
    e.historico.push(h);
    return e;
  }

  function fecho(estado, c) {
    var dev = devolver(estado.plano.emprestimo, c ? c.juro : undefined);
    return {
      caixa: estado.caixa,
      devolver: dev,
      lucro: arred(estado.caixa - dev),
      reputacaoFinal: Math.max(1, estado.reputacao - estado.penalizacaoFinal),
    };
  }

  function repartir(lucro, pctDoar, pctPoupar) {
    if (!(lucro > 0)) return { doar: 0, poupar: 0, reinvestir: 0 };
    var doar = arred(lucro * limitar(pctDoar, 0, 1));
    var poupar = arred(Math.min(lucro - doar, lucro * limitar(pctPoupar, 0, 1)));
    return { doar: doar, poupar: poupar, reinvestir: arred(lucro - doar - poupar) };
  }

  function tabelaVendasPapel(produto, c) {
    var mult = [0.5, 0.75, 1, 1.25, 1.5, 2];
    return mult.map(function (m, i) {
      var precoMin = arredDecimo(produto.sugerido * m);
      var precoMax = i < mult.length - 1 ? arred(arredDecimo(produto.sugerido * mult[i + 1]) - 0.1) : precoMin;
      return {
        precoMin: precoMin,
        precoMax: Math.max(precoMin, precoMax),
        vendasPorRonda: c.rondas.map(function (r) {
          return vendasRonda({ stock: Infinity, preco: precoMin, sugerido: produto.sugerido,
            atratividade: produto.atratividade, reputacao: 3, fatorEvento: r.fatorEvento, clientesBase: c.clientesBase });
        }),
      };
    });
  }

  var api = {
    arredCaixa: arred,
    devolver: devolver,
    maxQuantidade: maxQuantidade,
    validarPlano: validarPlano,
    orcamentoPrevisto: orcamentoPrevisto,
    fatorPreco: fatorPreco,
    vendasRonda: vendasRonda,
    estadoInicial: estadoInicial,
    aplicarRonda: aplicarRonda,
    defeituososPrevistos: defeituososPrevistos,
    limitesPreco: limitesPreco,
    fecho: fecho,
    repartir: repartir,
    tabelaVendasPapel: tabelaVendasPapel,
    produtoDe: produtoDe,
  };
  root.BancaLogica = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
