const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../swipe/conteudo.js');
const L = require('../swipe/logica.js');

const ini = () => L.estadoInicial(C);
const quase = (a, b, msg) => assert.ok(Math.abs(a - b) < 0.005, msg || `${a} ≈ ${b}`);

/* Joga um mês: inicia, transfere, responde às situações visíveis com a função escolha(sit) */
function mes(e, n, transferir, escolha, opts) {
  e = L.iniciarMes(e, n, C);
  e = L.transferirParaMealheiro(e, transferir === 'tudo' ? e.conta : transferir);
  for (const s of L.situacoesDoMes(e, n, C)) {
    if (e.flags.bloqueada) break;
    e = L.escolher(e, s.id, escolha(s), C, opts);
  }
  return e;
}
const evitar = (s) => (s.opcoes.find((o) => o.evita) || s.opcoes.find((o) => !o.custo) || s.opcoes[0]).id;

test('conteúdo: 4 meses com os códigos da spec e 8 armadilhas', () => {
  assert.deepEqual(C.meses.map((m) => m.codigo), ['GELO', 'CHUVA', 'SOL', 'FLOR']);
  assert.equal(C.situacoes.filter((s) => s.armadilha).length, 8);
  assert.equal(C.revelacao.length, 8);
});

test('todas as situações têm pelo menos uma opção sem custo', () => {
  for (const s of C.situacoes) assert.ok(s.opcoes.some((o) => !o.custo), s.id);
});

test('estado inicial: conta 20 €, escudo 5', () => {
  const e = ini();
  assert.equal(e.conta, 20);
  assert.equal(e.mealheiro, 0);
  assert.equal(e.escudo, 5);
});

test('iniciarMes dá a mesada e não repete', () => {
  const e1 = L.iniciarMes(ini(), 1, C);
  assert.equal(e1.conta, 60);
  const e2 = L.iniciarMes(e1, 1, C);
  assert.equal(e2.conta, 60);
});

test('transferirParaMealheiro não passa do que há na conta', () => {
  const e = L.transferirParaMealheiro(L.iniciarMes(ini(), 1, C), 100);
  assert.equal(e.conta, 0);
  assert.equal(e.mealheiro, 60);
});

test('escolher não repete a mesma situação', () => {
  let e = L.iniciarMes(ini(), 1, C);
  e = L.escolher(e, 's1', 'pagar', C);
  const conta = e.conta;
  e = L.escolher(e, 's1', 'pagar', C);
  assert.equal(e.conta, conta);
});

test('pagar o SMS: −1,99 €, perdido, escudo −2 e não conta como evitada', () => {
  let e = L.iniciarMes(ini(), 1, C);
  e = L.escolher(e, 's1', 'pagar', C);
  quase(e.conta, 58.01);
  quase(e.perdido, 1.99);
  assert.equal(e.escudo, 3);
  assert.equal(e.flags.pagouSMS, true);
  assert.equal(L.armadilhasEvitadas(e, C), 0);
  e = L.escolher(e, 's2', 'naoComprar', C);
  assert.equal(L.armadilhasEvitadas(e, C), 1);
});

test('skin: perdido = V-moedas que sobram; preço real 10,90 €', () => {
  let a = L.escolher(L.iniciarMes(ini(), 1, C), 's2', 'comprarDois', C);
  quase(a.conta, 60 - 14.98);
  quase(a.perdido, 3.75);
  assert.equal(a.vmoedasSobra, 400);
  let b = L.escolher(L.iniciarMes(ini(), 1, C), 's2', 'comprar2800', C);
  quase(b.perdido, 14.28);
  assert.equal(L.precoRealSkin(C), 10.9);
});

test('consequência do SMS só aparece a quem pagou', () => {
  let pagou = L.escolher(L.iniciarMes(ini(), 1, C), 's1', 'pagar', C);
  pagou = L.iniciarMes(pagou, 2, C);
  assert.ok(L.situacoesDoMes(pagou, 2, C).some((s) => s.id === 's6a'));
  let naoPagou = L.escolher(L.iniciarMes(ini(), 1, C), 's1', 'apagar', C);
  naoPagou = L.iniciarMes(naoPagou, 2, C);
  const ids = L.situacoesDoMes(naoPagou, 2, C).map((s) => s.id);
  assert.ok(ids.includes('s6b') && !ids.includes('s6a'));
  assert.equal(ids.length, 4);
});

test('ignorar a cobrança fraudulenta perde 89 € (ou o que houver)', () => {
  let e = L.escolher(L.iniciarMes(ini(), 1, C), 's1', 'pagar', C);
  e = L.iniciarMes(e, 2, C);
  e.conta = 100;
  const e2 = L.escolher(e, 's6a', 'ignorar', C);
  quase(e2.conta, 11);
  quase(e2.perdido, 1.99 + 89);
  const e3 = L.escolher(e, 's6a', 'contactar', C);
  quase(e3.conta, 100);
});

test('cripto: −50 € em fevereiro, sem nova dedução em abril', () => {
  let e = L.iniciarMes(L.iniciarMes(ini(), 1, C), 2, C);
  const antes = e.conta;
  e = L.escolher(e, 's5', 'investir', C);
  quase(e.conta, antes - 50);
  quase(e.perdido, 50);
  e = L.iniciarMes(L.iniciarMes(e, 3, C), 4, C);
  assert.ok(L.situacoesDoMes(e, 4, C).some((s) => s.id === 's13'));
  const c4 = e.conta;
  e = L.escolher(e, 's13', 'ok', C);
  quase(e.conta, c4);
  quase(e.perdido, 50);
});

test('StreamMax cobra 9,99 € a partir de março até ser cancelada', () => {
  let e = L.iniciarMes(L.iniciarMes(ini(), 1, C), 2, C);
  e = L.escolher(e, 's7', 'aceitar', C);
  const c = e.conta;
  e = L.iniciarMes(e, 3, C);
  quase(e.conta, c + 40 - 9.99);
  quase(e.perdido, 9.99);
  const mov = e.movimentos.find((m) => m.tipo === 'stream');
  assert.equal(L.investigar(e, mov.id).podeCancelar, true);
  e = L.cancelarStream(e);
  const c3 = e.conta;
  e = L.iniciarMes(e, 4, C);
  quase(e.conta, c3 + 40);
});

test('sapatilhas a prestações: 35 € em março, 35 € em abril, taxa de esforço', () => {
  let e = L.iniciarMes(L.iniciarMes(L.iniciarMes(ini(), 1, C), 2, C), 3, C);
  e.conta = 100;
  e = L.escolher(e, 's10', 'comprar', C);
  quase(e.conta, 65);
  assert.equal(e.flags.prestacoesRestantes, 3);
  e = L.iniciarMes(e, 4, C);
  quase(e.conta, 65 + 40 - 35);
  assert.equal(e.flags.prestacoesRestantes, 2);
  assert.equal(L.taxaEsforco(35, 70), 0.5);
});

test('conta nunca fica negativa e a dívida passa ao mês seguinte', () => {
  let e = L.iniciarMes(L.iniciarMes(L.iniciarMes(ini(), 1, C), 2, C), 3, C);
  e.conta = 5;
  e.mealheiro = 0;
  e = L.escolher(e, 's12', 'reparar', C, { usarMealheiro: false });
  assert.equal(e.conta, 0);
  quase(e.divida, 75);
  e.flags.prestacoesRestantes = 1;
  e = L.iniciarMes(e, 4, C);
  assert.equal(e.conta, 0);
  quase(e.divida, 80);
  quase(e.perdido, 10);
  assert.ok(e.mealheiro >= 0);
});

test('reparação usa o mealheiro se a equipa quiser; com seguro paga só a franquia', () => {
  let e = L.iniciarMes(L.iniciarMes(L.iniciarMes(ini(), 1, C), 2, C), 3, C);
  e.conta = 10; e.mealheiro = 100;
  const a = L.escolher(e, 's12', 'reparar', C, { usarMealheiro: true });
  assert.equal(a.conta, 0);
  quase(a.mealheiro, 30);
  assert.equal(a.divida, 0);
  e.flags.seguroEcra = true;
  const b = L.escolher(e, 's12', 'reparar', C, { usarMealheiro: true });
  quase(b.conta, 0);
  quase(b.mealheiro, 90);
});

test('opção voluntária sem saldo fica indisponível', () => {
  const e = L.iniciarMes(L.iniciarMes(L.iniciarMes(ini(), 1, C), 2, C), 3, C);
  e.conta = 40;
  assert.equal(L.opcaoDisponivel(e, 's11', 'comprar', C), false);
  assert.equal(L.opcaoDisponivel(e, 's11', 'nao', C), true);
  const igual = L.escolher(e, 's11', 'comprar', C);
  assert.equal(igual.conta, 40);
  assert.equal(igual.respostas.s11, undefined);
});

test('evitar tudo: 8 de 8 e nada perdido; projeção atinge a meta', () => {
  let e = ini();
  const escolha = (s) => (s.id === 's3' ? 'aceitar' : evitar(s));
  for (let n = 1; n <= 4; n++) e = mes(e, n, 'tudo', escolha);
  assert.equal(L.armadilhasEvitadas(e, C), 8);
  assert.equal(e.perdido, 0);
  assert.equal(e.escudo, 5, 'quem evita tudo não entrega dados');
  assert.equal(L.projecaoJunho(e, C).atingeMeta, true);
});

test('cair em tudo: projeção fica longe da meta', () => {
  let e = ini();
  const cair = (s) => (s.opcoes.find((o) => s.armadilha && !o.evita) || s.opcoes[0]).id;
  for (let n = 1; n <= 4; n++) e = mes(e, n, 0, cair, { usarMealheiro: false });
  const p = L.projecaoJunho(e, C);
  assert.equal(p.atingeMeta, false);
  assert.ok(p.falta > 0);
  assert.ok(e.perdido > 50);
  assert.ok(e.conta >= 0 && e.mealheiro >= 0);
  assert.equal(e.flags.bloqueada, true);
});

test('juros: compostos a 10 anos e depósito a 2 meses', () => {
  assert.equal(L.poupancaComposta(50, 0, 10), 6000);
  const v = L.poupancaComposta(50, 0.03, 10);
  assert.ok(v > 6980 && v < 7000, String(v));
  assert.equal(L.jurosDeposito(240), 0.8);
});

test('extrato de fevereiro tem a comissão de manutenção', () => {
  const e = L.iniciarMes(L.iniciarMes(ini(), 1, C), 2, C);
  const com = e.movimentos.find((m) => m.mes === 2 && m.tipo === 'comissao');
  assert.ok(com);
  assert.equal(com.valor, -1);
  assert.equal(L.investigar(e, com.id).podeCancelar, false);
});

test('cobrança que vai toda para dívida aparece no extrato e a StreamMax pode ser cancelada', () => {
  let e = L.iniciarMes(L.iniciarMes(ini(), 1, C), 2, C);
  e = { ...e, flags: { ...e.flags, stream: 'ativa' }, conta: 0, divida: 40, perdido: 0 };
  e = L.iniciarMes(e, 3, C);
  assert.equal(e.conta, 0);
  const st = e.movimentos.find((m) => m.mes === 3 && m.tipo === 'stream');
  assert.ok(st, 'falta a linha da StreamMax no extrato');
  assert.equal(L.investigar(e, st.id).podeCancelar, true);
  quase(e.divida, 9.99);
  quase(e.perdido, 9.99);
});

test('a reparação do ecrã é obrigatória: só há a opção reparar', () => {
  const s = L.situacao(C, 's12');
  assert.deepEqual(s.opcoes.map((o) => o.id), ['reparar']);
});

test('a penalização por atraso vem do conteúdo (editável)', () => {
  const C2 = { ...C, penalizacao: 15 };
  let e = L.iniciarMes(L.iniciarMes(L.iniciarMes(L.estadoInicial(C2), 1, C2), 2, C2), 3, C2);
  e = { ...e, conta: 0, mealheiro: 0, divida: 40, perdido: 0, flags: { ...e.flags, prestacoesRestantes: 1 } };
  e = L.iniciarMes(e, 4, C2);
  quase(e.perdido, 15);
  const pen = e.movimentos.find((m) => m.tipo === 'penalizacao');
  assert.match(pen.nota, /15,00 €/);
});

test('totalArmadilhas conta as situações com armadilha do conteúdo', () => {
  assert.equal(L.totalArmadilhas(C), 8);
  const C2 = Object.assign({}, C, { situacoes: C.situacoes.slice(0, 4) });
  assert.equal(L.totalArmadilhas(C2), C.situacoes.slice(0, 4).filter((s) => s.armadilha).length);
});

test('pré/pós-teste: 5 perguntas com a resposta certa válida e um tema', () => {
  assert.equal(C.teste.length, 5);
  for (const p of C.teste) {
    assert.ok(p.o.length >= 2 && p.certa >= 0 && p.certa < p.o.length, p.q);
    assert.ok(p.tema);
  }
  assert.equal(C.fases.reduce((t, f) => t + f.minutos, 0), 90);
  assert.equal(C.fases[0].id, 'entrar');
});
