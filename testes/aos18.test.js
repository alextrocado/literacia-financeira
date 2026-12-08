const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../aos18/conteudo.js');
const L = require('../aos18/logica.js');

const perto = (a, b, msg) => assert.ok(Math.abs(a - b) < 0.006, (msg || '') + ' esperado ' + b + ', veio ' + a);

/* ---------- Recibo de vencimento (tabela I de 2026, SS 11%) ---------- */
test('recibo: salário mínimo 920 € não retém IRS', () => {
  assert.deepEqual(L.recibo(920, {}, C), { bruto: 920, ss: 101.2, irs: 0, liquido: 818.8 });
});

test('recibo: 1 000 € retém 36,00 € e o líquido é 854,00 €', () => {
  assert.deepEqual(L.recibo(1000, {}, C), { bruto: 1000, ss: 110, irs: 36, liquido: 854 });
});

test('recibo: retenção de IRS nos vários escalões da tabela', () => {
  assert.equal(L.recibo(1100, {}, C).irs, 76.3);
  assert.equal(L.recibo(1200, {}, C).irs, 96.22);
  assert.equal(L.recibo(1400, {}, C).irs, 144.07);
});

test('recibo: com IRS Jovem no 1.º ano a retenção é 0', () => {
  const r = L.recibo(1000, { irsJovem: true }, C);
  assert.equal(r.irs, 0);
  assert.equal(r.liquido, 890);
});

test('recibo: estágio INICIAR nível 4 (913,12 €) não retém IRS', () => {
  assert.deepEqual(L.recibo(913.12, {}, C), { bruto: 913.12, ss: 100.44, irs: 0, liquido: 812.68 });
});

/* ---------- Estado inicial e orçamento ---------- */
test('estado inicial: Trabalhar com contrato, IRS Jovem e quarto no Porto', () => {
  const e = L.estadoInicial('trabalhar', { emprego: 'contrato', irsJovem: true, casa: 'porto' }, C);
  assert.equal(e.rendimento, 890);
  assert.equal(e.fixas.casa, 479);
  assert.equal(e.fixas.transportes, C.transportes);
  assert.equal(e.fixas.propina, undefined);
  assert.equal(e.mes, 1);
  assert.equal(e.conta, C.contaInicial);
  assert.equal(e.fundo, 0);
});

test('estado inicial: Estudar soma recibo, bolsa, complemento e ajuda, e paga a propina', () => {
  const e = L.estadoInicial('estudar', { casa: 'coimbra' }, C);
  const recibo = L.recibo(C.estudar.parcial, {}, C).liquido;
  perto(e.rendimento, recibo + C.estudar.bolsaAnual / 12 + C.estudar.complementoAlojamento + C.estudar.familia);
  assert.equal(e.fixas.propina, 69.7);
  assert.equal(e.fixas.casa, 335);
});

test('orçamento: fecha a zero quando se distribui todo o rendimento', () => {
  const e = L.estadoInicial('trabalhar', { emprego: 'contrato', irsJovem: false, casa: 'pais' }, C);
  const livre = 854 - C.casas.pais.valor - C.transportes;
  const o = L.orcamento(e, { alimentacao: 150, telemovel: 15, lazer: 100, poupanca: livre - 265 });
  assert.equal(o.fecha, true);
  perto(o.sobra, 0);
  const o2 = L.orcamento(e, { alimentacao: 150, telemovel: 15, lazer: 100, poupanca: 0 });
  assert.equal(o2.fecha, false);
  perto(o2.sobra, livre - 265);
});

test('orçamento: as prestações das dívidas entram nas despesas fixas', () => {
  const e = L.estadoInicial('trabalhar', { emprego: 'contrato', irsJovem: false, casa: 'pais' }, C);
  e.dividas.push({ id: 'x', saldo: 400, taxa: 0, prestacao: 50 });
  const o = L.orcamento(e, { alimentacao: 0, telemovel: 0, lazer: 0, poupanca: 0 });
  perto(o.fixas, C.casas.pais.valor + C.transportes + 50);
});

test('avançar meses: a poupança vai para o fundo e a conta mantém-se se o orçamento fecha', () => {
  let e = L.estadoInicial('trabalhar', { emprego: 'contrato', irsJovem: false, casa: 'pais' }, C);
  const livre = 854 - C.casas.pais.valor - C.transportes;
  e.distribuicao = { alimentacao: 150, telemovel: 15, lazer: 100, poupanca: livre - 265 };
  e = L.avancarMeses(e, 2);
  assert.equal(e.mes, 3);
  perto(e.fundo, 2 * (livre - 265));
  perto(e.conta, C.contaInicial);
});

/* ---------- Crédito ---------- */
test('crédito: prestação e MTIC de uma proposta de referência', () => {
  assert.deepEqual(L.credito({ montante: 6000, taeg: 0.119, meses: 48 }), { prestacao: 155.94, mtic: 7485.12, juros: 1485.12 });
  assert.deepEqual(L.credito({ montante: 400, taeg: 0.15, meses: 12 }), { prestacao: 35.93, mtic: 431.16, juros: 31.16 });
});

test('crédito: taxa de esforço é prestações a dividir pelo rendimento líquido', () => {
  perto(L.taxaEsforco(155.94, 854), 155.94 / 854);
  assert.equal(L.taxaEsforco(100, 0), 1);
});

test('crédito: 14,3% num carro usado não está acima do máximo; 16% está', () => {
  assert.equal(L.acimaDoMaximo(0.143, 'usado', C), false);
  assert.equal(L.acimaDoMaximo(0.16, 'usado', C), true);
  assert.equal(L.acimaDoMaximo(0.185, 'cartao', C), false);
});

test('crédito: as propostas de cenário têm uma TAEG acima do máximo e outra dentro', () => {
  Object.keys(C.propostas).forEach((bem) => {
    const p = C.propostas[bem];
    const ilegais = p.opcoes.filter((o) => L.acimaDoMaximo(o.taeg, p.tipo, C));
    assert.equal(ilegais.length, 1, bem);
  });
});

/* ---------- Imprevisto do mês 3 ---------- */
function estadoComFundo(fundo, conta) {
  const e = L.estadoInicial('trabalhar', { emprego: 'contrato', irsJovem: false, casa: 'pais' }, C);
  e.fundo = fundo; e.conta = conta; e.mes = 3;
  e.distribuicao = { alimentacao: 0, telemovel: 0, lazer: 0, poupanca: 0 };
  return e;
}

test('imprevisto: pagar com o fundo não tem juros; sem dinheiro suficiente a opção não está disponível', () => {
  const custos = L.custosImprevisto(estadoComFundo(500, 0), C);
  const f = custos.find((c) => c.id === 'fundo');
  assert.equal(f.disponivel, true);
  assert.equal(f.juros, 0);
  assert.equal(L.custosImprevisto(estadoComFundo(100, 200), C).find((c) => c.id === 'fundo').disponivel, false);
  const e = L.imprevisto(estadoComFundo(500, 0), 'fundo', C);
  assert.equal(e.fundo, 100);
  assert.equal(e.dividas.length, 0);
});

test('imprevisto: crédito pessoal a 15% em 12 meses custa 31,16 € de juros', () => {
  const p = L.custosImprevisto(estadoComFundo(0, 0), C).find((c) => c.id === 'pessoal');
  assert.equal(p.juros, 31.16);
  assert.equal(p.meses, 12);
});

test('imprevisto: cartão a 18,5% pagando o mínimo demora 24 meses e custa 74,20 € de juros', () => {
  const c = L.custosImprevisto(estadoComFundo(0, 0), C).find((x) => x.id === 'cartao');
  assert.equal(c.meses, 24);
  perto(c.juros, 74.2);
  let e = L.imprevisto(estadoComFundo(0, 1000), 'cartao', C);
  e = L.avancarMeses(e, 12);
  perto(e.dividas[0].saldo, 214.28);
  assert.ok(e.perdido > 50 && e.perdido < 60);
});

test('imprevisto: pedir à família não tem juros, mas fica uma dívida a devolver', () => {
  const e = L.imprevisto(estadoComFundo(0, 0), 'familia', C);
  assert.equal(e.dividas.length, 1);
  assert.equal(e.dividas[0].taxa, 0);
});

/* ---------- Finfluencer (mês 12) ---------- */
test('burla: quem investe no "Cripto X" perde o valor investido', () => {
  const e = L.finfluencer(estadoComFundo(600, 50), 'investir', C);
  assert.equal(e.fundo, 100);
  assert.equal(e.perdido, 500);
  assert.equal(e.burla, 500);
});

test('burla: com menos de 500 € perde tudo o que tinha, e verificar não custa nada', () => {
  const e = L.finfluencer(estadoComFundo(200, 100), 'investir', C);
  assert.equal(e.fundo, 0);
  assert.equal(e.conta, 0);
  assert.equal(e.perdido, 300);
  const v = L.finfluencer(estadoComFundo(600, 0), 'verificar', C);
  assert.equal(v.perdido, 0);
  assert.equal(v.verificou, true);
});

/* ---------- Máquina do tempo e indicadores ---------- */
test('máquina do tempo: 50 €/mês a 3% dos 18 aos 40 vs dos 30 aos 40', () => {
  const cedo = L.maquinaDoTempo(50, 18, [30, 40], 0.03);
  const tarde = L.maquinaDoTempo(50, 30, [40], 0.03);
  assert.equal(cedo[30], 8631.68);
  assert.equal(cedo[40], 18572.65);
  assert.equal(tarde[40], 6972.4);
});

test('indicadores: saldo, fundo em meses de despesas, dívidas, taxa de esforço e perdido', () => {
  const e = estadoComFundo(600, 120);
  e.distribuicao = { alimentacao: 150, telemovel: 15, lazer: 85, poupanca: 0 };
  e.dividas.push({ id: 'cartao', saldo: 300, taxa: 0.185, prestacao: 20 });
  e.perdido = 12.5;
  const i = L.indicadores(e);
  const despesas = C.casas.pais.valor + C.transportes + 20 + 250;
  assert.equal(i.saldo, 120);
  perto(i.fundoMeses, 600 / despesas);
  assert.equal(i.dividas, 300);
  perto(i.taxaEsforco, 20 / 854);
  assert.equal(i.perdido, 12.5);
});

test('conteúdo: pré/pós-teste com 5 perguntas válidas e fases a somar 90 minutos', () => {
  assert.equal(C.teste.length, 5);
  C.teste.forEach((p) => { assert.ok(p.certa >= 0 && p.certa < p.o.length); assert.ok(p.tema); });
  assert.equal(C.fases.reduce((t, f) => t + f.minutos, 0), 90);
});

test('proposta de crédito: aceitar a A do carro cria a dívida e assinala a TAEG ilegal', () => {
  const e = L.aceitarProposta(estadoComFundo(0, 0), 'carro', 'A', C);
  assert.equal(e.dividas.length, 1);
  assert.equal(e.dividas[0].prestacao, 127.79);
  assert.equal(e.decisoes.credito.ilegal, true);
  const b = L.aceitarProposta(estadoComFundo(0, 0), 'carro', 'B', C);
  assert.equal(b.decisoes.credito.ilegal, false);
  const j = L.aceitarProposta(estadoComFundo(0, 0), 'telemovel', 'juntar', C);
  assert.equal(j.dividas.length, 0);
});

test('orçamento impossível: fecha só com os mínimos, sem poupança nem lazer pagos a descoberto', () => {
  const e = L.estadoInicial('estudar', { casa: 'lisboa' }, C);
  const pedido = { alimentacao: 120, telemovel: 10, lazer: 50, poupanca: 300 };
  assert.deepStrictEqual(L.fecharOrcamento(e, pedido, C), { alimentacao: 120, telemovel: 10, lazer: 0, poupanca: 0 });
});

test('orçamento possível: só fecha quando cada euro tem destino', () => {
  const e = L.estadoInicial('trabalhar', { emprego: 'contrato', irsJovem: false, casa: 'pais' }, C);
  const sobra = L.orcamento(e, { alimentacao: 120, telemovel: 10, lazer: 0, poupanca: 0 }).sobra;
  assert.strictEqual(L.fecharOrcamento(e, { alimentacao: 120, telemovel: 10, lazer: 0, poupanca: 0 }, C), null);
  const d = { alimentacao: 120, telemovel: 10, lazer: 0, poupanca: sobra };
  assert.deepStrictEqual(L.fecharOrcamento(e, d, C), d);
});
