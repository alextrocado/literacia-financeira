const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../banca/conteudo.js');
const L = require('../banca/logica.js');

const produto = (id) => C.produtos.find((p) => p.id === id);
const ronda = (id) => C.rondas.find((r) => r.id === id);
const plano = (extra) => Object.assign(
  { produtoId: 'postais', emprestimo: 20, seguro: false, fundo: 0, quantidade: 42, preco: 1.0 },
  extra
);

test('conteúdo tem 4 produtos, 10 cartas e 3 rondas com os códigos da spec', () => {
  assert.equal(C.produtos.length, 4);
  assert.equal(C.precisoOuQuero.length, 10);
  assert.deepEqual(C.rondas.map((r) => r.codigo), ['NEVE', 'VENTO', 'ESTRELA']);
  assert.deepEqual(C.emprestimos, [20, 30, 40]);
});

test('devolver soma 10% de juro ao empréstimo', () => {
  assert.equal(L.devolver(20), 22);
  assert.equal(L.devolver(30), 33);
  assert.equal(L.devolver(40), 44);
});

test('maxQuantidade desconta decoração, seguro e fundo', () => {
  assert.equal(L.maxQuantidade(produto('postais'), 20, false, 0), 42);
  assert.equal(L.maxQuantidade(produto('postais'), 20, true, 5), 25);
  assert.equal(L.maxQuantidade(produto('bolachas'), 20, true, 20), 0);
});

test('exemplo da spec: 42 postais com 20 € dão 20,20 € de lucro', () => {
  const e = L.estadoInicial(plano(), C);
  assert.equal(e.caixa, 0.2);
  assert.equal(e.stock, 42);
  e.caixa = L.arredCaixa(e.caixa + 42 * 1.0);
  e.stock = 0;
  const f = L.fecho(e);
  assert.equal(f.devolver, 22);
  assert.equal(f.lucro, 20.2);
});

test('orcamentoPrevisto calcula o saldo previsto como o lucro se vender tudo', () => {
  const o = L.orcamentoPrevisto(plano(), C);
  assert.deepEqual(o, { rendimento: 42, fixas: 3, variaveis: 16.8, seguro: 0, juro: 2, saldoPrevisto: 20.2 });
});

test('fatorPreco segue a fórmula da spec', () => {
  assert.equal(L.fatorPreco(1, 1), 1);
  assert.equal(L.fatorPreco(0.5, 1), 1.25);
  assert.equal(L.fatorPreco(2, 1), 0.2);
  assert.ok(Math.abs(L.fatorPreco(1.5, 1) - 0.4) < 1e-9);
});

test('vendasRonda nunca excede o stock nem é negativa', () => {
  const base = { preco: 0.5, sugerido: 1, atratividade: 1.2, reputacao: 5, fatorEvento: 1.2 };
  assert.equal(L.vendasRonda(Object.assign({ stock: 3 }, base)), 3);
  assert.equal(L.vendasRonda(Object.assign({ stock: 0 }, base)), 0);
  assert.ok(L.vendasRonda(Object.assign({ stock: 100 }, base)) > 0);
});

test('ronda 2 com seguro indemniza o material estragado', () => {
  const p = plano({ emprestimo: 30, seguro: true, quantidade: 40 });
  const e0 = L.estadoInicial(p, C);
  e0.rondasAplicadas = [1];
  const e = L.aplicarRonda(e0, ronda(2), { repor: 0, dilema: 'retirar' }, C);
  const h = e.historico[e.historico.length - 1];
  assert.equal(h.danificados, 10);
  assert.equal(e.stock, 40 - 10 - 3 - h.vendidas);
  assert.equal(e.caixa, L.arredCaixa(e0.caixa + 10 * 0.4 + h.vendidas * 1.0));
});

test('ronda 2 sem seguro não indemniza', () => {
  const e0 = L.estadoInicial(plano({ emprestimo: 30, quantidade: 40 }), C);
  const e = L.aplicarRonda(e0, ronda(2), { repor: 0, dilema: 'retirar' }, C);
  const h = e.historico[e.historico.length - 1];
  assert.equal(e.caixa, L.arredCaixa(e0.caixa + h.vendidas * 1.0));
});

test('ronda 2 sem produtos: o dilema não mexe na reputação', () => {
  for (const dilema of ['esconder', 'avisar']) {
    const e0 = L.estadoInicial(plano({ emprestimo: 30, quantidade: 40 }), C);
    e0.stock = 0;
    const e = L.aplicarRonda(e0, ronda(2), { repor: 0, dilema }, C);
    const h = e.historico[e.historico.length - 1];
    assert.equal(h.defeituosos, 0);
    assert.equal(e.reputacao, e0.reputacao, dilema);
  }
});

test('defeituososPrevistos conta os produtos com defeito que a equipa vai ter', () => {
  const j = (stock) => Object.assign(L.estadoInicial(plano({ emprestimo: 30, quantidade: 40 }), C), { stock });
  assert.equal(L.defeituososPrevistos(j(0), 0, C), 0);
  assert.equal(L.defeituososPrevistos(j(2), 0, C), 2);
  assert.equal(L.defeituososPrevistos(j(0), 1, C), 1);
  assert.equal(L.defeituososPrevistos(j(40), 0, C), 3);
});

test('repor material só até ao fundo de emergência', () => {
  const e0 = L.estadoInicial(plano({ emprestimo: 30, fundo: 2, quantidade: 40 }), C);
  const e = L.aplicarRonda(e0, ronda(2), { repor: 50, dilema: 'retirar' }, C);
  assert.equal(e.historico[0].repostos, 5);
});

test('aplicar a mesma ronda duas vezes não muda o estado', () => {
  const e0 = L.estadoInicial(plano(), C);
  const e1 = L.aplicarRonda(e0, ronda(1), { dilema: 'chamar' }, C);
  const e2 = L.aplicarRonda(e1, ronda(1), { dilema: 'ficar' }, C);
  assert.deepEqual(e2, e1);
});

test('dilema 1: ficar com o troco dá +3 € e tira reputação', () => {
  const e0 = L.estadoInicial(plano({ quantidade: 0 }), C);
  const ficar = L.aplicarRonda(e0, ronda(1), { dilema: 'ficar' }, C);
  const chamar = L.aplicarRonda(e0, ronda(1), { dilema: 'chamar' }, C);
  assert.equal(ficar.caixa, L.arredCaixa(e0.caixa + 3));
  assert.equal(ficar.reputacao, 2);
  assert.equal(chamar.reputacao, 4);
});

test('reputação fica entre 1 e 5 e mentir tira 2 no fim', () => {
  let e = L.estadoInicial(plano(), C);
  e.reputacao = 5;
  e = L.aplicarRonda(e, ronda(1), { dilema: 'chamar' }, C);
  assert.equal(e.reputacao, 5);
  e = L.aplicarRonda(e, ronda(3), { estrategia: 'manter', dilema: 'mentir' }, C);
  assert.equal(L.fecho(e).reputacaoFinal, 3);
  let m = L.estadoInicial(plano(), C);
  m.reputacao = 1;
  m = L.aplicarRonda(m, ronda(3), { estrategia: 'manter', dilema: 'mentir' }, C);
  assert.equal(L.fecho(m).reputacaoFinal, 1);
});

test('ronda 3: baixar preço arredonda a 0,10 e cartaz custa 1 €', () => {
  const e0 = L.estadoInicial(plano({ preco: 1.3, quantidade: 0 }), C);
  const baixar = L.aplicarRonda(e0, ronda(3), { estrategia: 'baixar', dilema: 'recusar' }, C);
  assert.equal(baixar.preco, 1.0);
  const cartaz = L.aplicarRonda(e0, ronda(3), { estrategia: 'cartaz', dilema: 'recusar' }, C);
  assert.equal(cartaz.caixa, L.arredCaixa(e0.caixa - 1));
});

test('validarPlano corrige valores fora dos limites', () => {
  const v1 = L.validarPlano(plano({ quantidade: 999 }), C);
  assert.equal(v1.quantidade, 42);
  const v2 = L.validarPlano(plano({ preco: 0.01 }), C);
  assert.equal(v2.preco, 0.5);
  const v3 = L.validarPlano(plano({ preco: 99 }), C);
  assert.equal(v3.preco, 2.0);
  const v4 = L.validarPlano(plano({ quantidade: -3 }), C);
  assert.equal(v4.quantidade, 0);
  const v5 = L.validarPlano(plano({ fundo: 50 }), C);
  assert.equal(v5.fundo, 17);
  assert.equal(v5.quantidade, 0);
});

test('plano sem unidades dá prejuízo coerente', () => {
  const e = L.estadoInicial(plano({ quantidade: 0 }), C);
  const f = L.fecho(e);
  assert.equal(f.caixa, 17);
  assert.equal(f.lucro, -5);
});

test('repartir divide o lucro sem perder cêntimos', () => {
  assert.deepEqual(L.repartir(10, 0.5, 0.3), { doar: 5, poupar: 3, reinvestir: 2 });
  assert.deepEqual(L.repartir(-4, 0.5, 0.3), { doar: 0, poupar: 0, reinvestir: 0 });
  const r = L.repartir(10.01, 0.333, 0.333);
  assert.equal(L.arredCaixa(r.doar + r.poupar + r.reinvestir), 10.01);
});

test('tabelaVendasPapel tem 6 faixas com vendas por ronda', () => {
  const t = L.tabelaVendasPapel(produto('postais'), C);
  assert.equal(t.length, 6);
  assert.equal(t[0].vendasPorRonda.length, 3);
  assert.ok(t[0].vendasPorRonda[0] >= t[5].vendasPorRonda[0]);
});

function jogar(p, escolhas) {
  let e = L.estadoInicial(L.validarPlano(p, C), C);
  e = L.aplicarRonda(e, ronda(1), escolhas[0], C);
  e = L.aplicarRonda(e, ronda(2), escolhas[1], C);
  e = L.aplicarRonda(e, ronda(3), escolhas[2], C);
  return e;
}
const honestas = [{ dilema: 'chamar' }, { repor: 0, dilema: 'avisar' }, { estrategia: 'manter', dilema: 'recusar' }];

test('cenário típico: vende 70–100% do stock e tem lucro', () => {
  const p = { produtoId: 'postais', emprestimo: 30, seguro: true, fundo: 3, quantidade: 999, preco: 1.0 };
  const v = L.validarPlano(p, C);
  const e = jogar(p, honestas);
  const vendidas = e.historico.reduce((s, h) => s + h.vendidas + (h.defeituososVendidos || 0), 0);
  assert.ok(vendidas / v.quantidade >= 0.7, `vendeu ${vendidas} de ${v.quantidade}`);
  assert.ok(L.fecho(e).lucro > 0);
});

test('preço a dobrar dá menos lucro que o preço sugerido', () => {
  const base = { produtoId: 'postais', emprestimo: 30, seguro: true, fundo: 3, quantidade: 999 };
  const tipico = L.fecho(jogar(Object.assign({ preco: 1.0 }, base), honestas)).lucro;
  const caro = L.fecho(jogar(Object.assign({ preco: 2.0 }, base), honestas)).lucro;
  assert.ok(caro < tipico, `caro ${caro} vs típico ${tipico}`);
});

test('limitesPreco devolve os limites já arredondados ao décimo', () => {
  assert.deepEqual(L.limitesPreco(produto('bolachas')), { min: 1.3, max: 5 });
  assert.deepEqual(L.limitesPreco(produto('postais')), { min: 0.5, max: 2 });
});

test('pré/pós-teste: 5 perguntas válidas e fases somam 90 minutos', () => {
  assert.equal(C.teste.length, 5);
  for (const p of C.teste) assert.ok(p.certa >= 0 && p.certa < p.o.length && p.tema, p.q);
  assert.equal(C.fases.reduce((t, f) => t + f.minutos, 0), 90);
});
