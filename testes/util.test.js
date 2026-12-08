const test = require('node:test');
const assert = require('node:assert/strict');
const LF = require('../partilhado/util.js');

test('arred arredonda ao cêntimo sem erros de vírgula flutuante', () => {
  assert.equal(LF.arred(0.1 + 0.2), 0.3);
  assert.equal(LF.arred(1.005), 1.01);
});

test('euros formata em português europeu', () => {
  assert.equal(LF.euros(1.99), '1,99 €');
  assert.equal(LF.euros(-3), '−3,00 €');
  assert.equal(LF.euros(0), '0,00 €');
  assert.equal(LF.euros(1234.5), '1234,50 €');
  assert.equal(LF.euros(18572.65), '18\u00a0572,65 €');
  assert.equal(LF.euros(-1250000), '−1\u00a0250\u00a0000,00 €');
});

test('normalizarCodigo ignora maiúsculas, acentos e espaços', () => {
  assert.equal(LF.normalizarCodigo(' névé '), 'NEVE');
  assert.equal(LF.normalizarCodigo('Estrela'), 'ESTRELA');
  assert.equal(LF.normalizarCodigo(''), '');
});

test('criarEstado funciona sem localStorage, em memória', () => {
  const e = LF.criarEstado('lf-teste', { a: 0, lista: [] });
  assert.equal(e.persistente, false);
  e.set({ a: 1, lista: [1] });
  assert.equal(e.get().a, 1);
  const copia = e.get();
  copia.lista.push(2);
  assert.deepEqual(e.get().lista, [1]);
  e.reset();
  assert.equal(e.get().a, 0);
});

test('criarEstado usa localStorage quando existe', () => {
  const guardado = {};
  globalThis.localStorage = {
    getItem: (k) => (k in guardado ? guardado[k] : null),
    setItem: (k, v) => { guardado[k] = String(v); },
    removeItem: (k) => { delete guardado[k]; },
  };
  try {
    const e = LF.criarEstado('lf-teste2', { a: 0 });
    assert.equal(e.persistente, true);
    e.set({ a: 5 });
    const outra = LF.criarEstado('lf-teste2', { a: 0 });
    assert.equal(outra.get().a, 5);
  } finally {
    delete globalThis.localStorage;
  }
});

test('criarEstado completa um estado guardado antigo com os campos novos', () => {
  const guardado = { 'lf-teste3': JSON.stringify({ fase: 1 }) };
  globalThis.localStorage = {
    getItem: (k) => (k in guardado ? guardado[k] : null),
    setItem: (k, v) => { guardado[k] = String(v); },
    removeItem: (k) => { delete guardado[k]; },
  };
  try {
    const e = LF.criarEstado('lf-teste3', { fase: 0, cartaAtual: 0, revelada: false });
    assert.deepEqual(e.get(), { fase: 1, cartaAtual: 0, revelada: false });
  } finally {
    delete globalThis.localStorage;
  }
});
