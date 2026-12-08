const test = require('node:test');
const assert = require('node:assert/strict');
require('../partilhado/util.js');
const D = require('../partilhado/direto.js');

const espera = (ms = 30) => new Promise((r) => setTimeout(r, ms));

async function montar(opts = {}) {
  const tf = D.transporteFalso();
  const par = await D.assinatura.gerar();
  const pub = await D.assinatura.exportarPublica(par.publica);
  const k = await D.assinatura.impressao(pub);
  let guardadoMesa = null;
  const mesa = await D.criarMesa({
    atividade: 'swipe', codigo: 'KTRM', transporte: tf, par,
    guardado: opts.guardadoMesa || null, guardar: (d) => { guardadoMesa = d; },
  });
  function aluno(id, extra = {}) {
    return D.criarAluno(Object.assign({ atividade: 'swipe', codigo: 'KTRM', impressao: k, transporte: tf, id }, extra));
  }
  return { tf, par, pub, k, mesa, aluno, guardadoMesa: () => guardadoMesa };
}

test('código de sessão: 4 letras sem vogais', () => {
  for (let i = 0; i < 50; i++) assert.match(D.codigoSessao(), /^[BCDFGHJKLMNPQRSTVWXZ]{4}$/);
});

test('canónico não depende da ordem das chaves', () => {
  assert.equal(D.canonico({ b: 1, a: { d: [1, 2], c: 'x' } }), D.canonico({ a: { c: 'x', d: [1, 2] }, b: 1 }));
});

test('assinatura válida verifica; alterada ou de outra chave falha', async () => {
  const A = D.assinatura;
  const par = await A.gerar();
  const outro = await A.gerar();
  const obj = { t: 'fase', s: 'KTRM', d: { id: 'm1', libertadas: ['GELO'] } };
  const assin = await A.assinar(par.privada, obj);
  assert.equal(await A.verificar(par.publica, obj, assin), true);
  assert.equal(await A.verificar(par.publica, Object.assign({}, obj, { s: 'XXXX' }), assin), false);
  assert.equal(await A.verificar(outro.publica, obj, assin), false);
  const raw = await A.exportarPublica(par.publica);
  assert.equal(await A.verificar(await A.importarPublica(raw), obj, assin), true);
  assert.equal((await A.impressao(raw)).length, 22);
});

test('a chave privada da mesa sobrevive a guardar e carregar', async () => {
  const A = D.assinatura;
  const par = await A.gerar();
  const guardado = await A.exportarPar(par);
  const par2 = await A.importarPar(JSON.parse(JSON.stringify(guardado)));
  const obj = { a: 1 };
  assert.equal(await A.verificar(par.publica, obj, await A.assinar(par2.privada, obj)), true);
});

test('aluno entra e aparece na mesa com alcunha e equipa', async () => {
  const { mesa, aluno } = await montar();
  const a = aluno('a1');
  a.entrar('Lince Azul', 3);
  await espera();
  const lista = mesa.alunos();
  assert.equal(lista.length, 1);
  assert.equal(lista[0].alcunha, 'Lince Azul');
  assert.equal(lista[0].equipa, 3);
  assert.equal(lista[0].ligado, true);
});

test('respostas: a última conta e cada aluno conta uma vez', async () => {
  const { mesa, aluno } = await montar();
  const a = aluno('a1'); const b = aluno('b1');
  a.entrar('Lobo Azul', 1); b.entrar('Panda Verde', 1);
  a.responder('s1', 'link'); a.responder('s1', 'site');
  b.responder('s1', 'site');
  await espera();
  const c = mesa.contagem('s1');
  assert.deepEqual(c.porValor, { site: 2 });
  assert.equal(c.responderam, 2);
  assert.equal(c.total, 2);
});

test('médias por equipa e da turma a partir dos resumos', async () => {
  const { mesa, aluno } = await montar();
  const dados = [['a', 1, 10], ['b', 1, 20], ['c', 2, 40]];
  for (const [id, eq, perdido] of dados) { const x = aluno(id); x.entrar('Coala Rosa', eq); x.resumo({ perdido }); }
  await espera();
  const m = mesa.medias('perdido');
  assert.deepEqual(m.porEquipa, { 1: 15, 2: 40 });
  assert.equal(m.turma, 70 / 3);
});

test('a mesa liberta códigos e o aluno recebe-os', async () => {
  const { mesa, aluno } = await montar();
  const a = aluno('a1');
  a.entrar('Lobo Azul', 1);
  await mesa.libertar('m1', ['GELO']);
  await espera();
  assert.equal(a.libertado('GELO'), true);
  assert.equal(a.libertado('CHUVA'), false);
  assert.equal(a.fase(), 'm1');
  await mesa.libertar('m2', ['CHUVA']);
  await espera();
  assert.equal(a.libertado('GELO'), true);
  assert.equal(a.libertado('chuva'), true);
});

test('mensagem forjada por outra chave é ignorada', async () => {
  const { tf, aluno } = await montar();
  const a = aluno('a1');
  a.entrar('Lobo Azul', 1);
  const falsa = await D.assinatura.gerar();
  const pubFalsa = await D.assinatura.exportarPublica(falsa.publica);
  const corpo = { t: 'fim', s: 'KTRM', d: {} };
  const intruso = tf.canal('lf-swipe-KTRM', 'intruso');
  intruso.enviar(Object.assign({}, corpo, { pub: pubFalsa, assin: await D.assinatura.assinar(falsa.privada, corpo) }));
  await espera();
  assert.equal(a.terminada(), false);
});

test('mensagem de outra sessão é ignorada', async () => {
  const { mesa, aluno } = await montar();
  const a = aluno('a1', { codigo: 'ZZZZ' });
  a.entrar('Lobo Azul', 1);
  await mesa.libertar('m1', ['GELO']);
  await espera();
  assert.equal(a.libertado('GELO'), false);
  assert.equal(mesa.alunos().length, 0);
});

test('a mesa recarrega: pede o estado e não duplica alunos nem respostas', async () => {
  const s = await montar();
  const a = s.aluno('a1');
  a.entrar('Lobo Azul', 2); a.responder('s1', 'site');
  await espera();
  const guardado = s.guardadoMesa();
  const mesa2 = await D.criarMesa({ atividade: 'swipe', codigo: 'KTRM', transporte: s.tf, par: s.par, guardado, guardar: () => {} });
  await espera();
  assert.equal(mesa2.alunos().length, 1);
  assert.deepEqual(mesa2.contagem('s1').porValor, { site: 1 });
});

test('mesa nova sem nada guardado recebe os alunos já ligados', async () => {
  const s = await montar();
  const a = s.aluno('a1');
  a.entrar('Lobo Azul', 2); a.responder('s1', 'site');
  await espera();
  const mesa2 = await D.criarMesa({ atividade: 'swipe', codigo: 'KTRM', transporte: s.tf, par: s.par, guardado: null, guardar: () => {} });
  await espera();
  assert.equal(mesa2.alunos().length, 1);
});

test('aluno que chega depois recebe a fase atual', async () => {
  const { mesa, aluno } = await montar();
  await mesa.libertar('m1', ['GELO']);
  const a = aluno('a1');
  a.entrar('Lobo Azul', 1);
  await espera();
  assert.equal(a.libertado('GELO'), true);
});

test('teste pré/pós: acertos por pergunta', async () => {
  const { mesa, aluno } = await montar();
  const a = aluno('a'); const b = aluno('b');
  a.entrar('Lobo Azul', 1); b.entrar('Panda Verde', 1);
  a.teste('pre', [true, false, true]); b.teste('pre', [true, true, false]);
  a.teste('pos', [true, true, true]);
  await espera();
  assert.deepEqual(mesa.teste('pre'), { n: 2, acertos: [2, 1, 1] });
  assert.deepEqual(mesa.teste('pos'), { n: 1, acertos: [1, 1, 1] });
});

test('textos: chegam à mesa e o aluno sabe quando é aprovado', async () => {
  const { mesa, aluno } = await montar();
  const a = aluno('a1');
  a.entrar('Lobo Azul', 1); a.texto('Desconfia de pressas.');
  await espera();
  assert.deepEqual(mesa.textos().map((t) => [t.texto, t.aprovado]), [['Desconfia de pressas.', false]]);
  await mesa.aprovar('a1');
  await espera();
  assert.equal(mesa.textos()[0].aprovado, true);
  assert.equal(a.aprovado(), true);
});

test('fim: o aluno fica com a sessão terminada sem perder o jogo', async () => {
  const { mesa, aluno } = await montar();
  const a = aluno('a1');
  a.entrar('Lobo Azul', 1); a.responder('s1', 'site');
  await mesa.terminar();
  await espera();
  assert.equal(a.terminada(), true);
  assert.equal(a.estado().respostas.s1, 'site');
});

test('presença: aluno que sai fica desligado na mesa', async () => {
  const { tf, mesa, aluno } = await montar();
  const a = aluno('a1');
  a.entrar('Lobo Azul', 1);
  await espera();
  tf.desligar('a1');
  await espera();
  assert.equal(mesa.alunos()[0].ligado, false);
});

test('o aluno guarda e recupera o seu estado', async () => {
  const s = await montar();
  let guardado = null;
  const a = s.aluno('a1', { guardar: (d) => { guardado = d; } });
  a.entrar('Lobo Azul', 4); a.responder('s1', 'site');
  await s.mesa.libertar('m1', ['GELO']);
  await espera();
  const a2 = s.aluno('a1', { guardado });
  assert.equal(a2.estado().equipa, 4);
  assert.equal(a2.libertado('GELO'), true);
});

test('a mesa pode abrir uma pergunta rápida que chega aos alunos', async () => {
  const { mesa, aluno } = await montar();
  const a = aluno('a1');
  a.entrar('Lobo Azul', 1);
  await mesa.libertar('gancho', [], { id: 'gancho', texto: 'Carregavas?', opcoes: [{ id: 'sim', texto: 'Sim' }] });
  await espera();
  assert.equal(a.pergunta().id, 'gancho');
  await mesa.libertar('m1', ['GELO']);
  await espera();
  assert.equal(a.pergunta(), null);
});

test('sem impressão no endereço, o aluno fixa a primeira mesa e ignora outra', async () => {
  const s = await montar();
  const a = s.aluno('a1', { impressao: null });
  a.entrar('Lobo Azul', 1);
  await s.mesa.libertar('m1', ['GELO']);
  await espera();
  assert.equal(a.libertado('GELO'), true);
  const falsa = await D.assinatura.gerar();
  const pubFalsa = await D.assinatura.exportarPublica(falsa.publica);
  const corpo = { t: 'fim', s: 'KTRM', d: {}, n: Date.now() * 2 };
  s.tf.canal('lf-swipe-KTRM', 'intruso').enviar(Object.assign({}, corpo, { pub: pubFalsa, assin: await D.assinatura.assinar(falsa.privada, corpo) }));
  await espera();
  assert.equal(a.terminada(), false);
});

test('a mesa ignora alcunhas fora da lista e equipas fora de 1 a 8', async () => {
  const { tf, mesa } = await montar();
  const falso = tf.canal(D.nomeCanal('swipe', 'KTRM'), 'x');
  falso.enviar({ t: 'estado', s: 'KTRM', d: { id: 'x1', alcunha: 'Professor é mau', equipa: 2 } });
  falso.enviar({ t: 'estado', s: 'KTRM', d: { id: 'x2', alcunha: 'Lince Azul', equipa: 999 } });
  falso.enviar({ t: 'estado', s: 'KTRM', d: { id: 'x3', alcunha: 'Lince Azul', equipa: 5 } });
  await espera();
  assert.deepEqual(mesa.alunos().map((a) => a.id), ['x3']);
});

test('a mesa limita os números do resumo e o número de alunos', async () => {
  const { tf, mesa } = await montar();
  const falso = tf.canal(D.nomeCanal('swipe', 'KTRM'), 'x');
  falso.enviar({ t: 'estado', s: 'KTRM', d: { id: 'y', alcunha: 'Lince Azul', equipa: 1, resumo: { poupanca: 1e9, texto: 'um texto comprido para o projetor' } } });
  for (let i = 0; i < 100; i++) falso.enviar({ t: 'estado', s: 'KTRM', d: { id: 'z' + i, alcunha: 'Lobo Verde', equipa: 2 } });
  await espera();
  const y = mesa.alunos().find((a) => a.id === 'y');
  assert.equal(y.resumo.poupanca, 1e6);
  assert.equal(y.resumo.texto, undefined);
  assert.equal(mesa.alunos().length, D.MAX_ALUNOS);
});

test('ao recuar, os momentos especiais (#POS, #TEXTO) deixam de estar libertados; os códigos ficam', async () => {
  const { mesa, aluno } = await montar();
  const a = aluno('a1');
  a.entrar('Lobo Azul', 1);
  await mesa.libertar('fecho', ['GELO', '#POS'], null, true);
  await espera();
  assert.equal(a.libertado('#POS'), true);
  await mesa.libertar('fecho', [], { id: 'p1', texto: '?', opcoes: [] });
  await espera();
  assert.equal(a.libertado('#POS'), true, 'uma pergunta rápida não retira o momento');
  await mesa.libertar('m1', ['GELO'], null, true);
  await espera();
  assert.equal(a.libertado('#POS'), false);
  assert.equal(a.libertado('GELO'), true);
});
