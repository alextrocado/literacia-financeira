const test = require('node:test');
const assert = require('node:assert');
const { lerConfig, acordar } = require('../api/acordar.js');

test('lerConfig tira o URL e a chave do direto-config.js', () => {
  const texto = "var LF_DIRETO_CONFIG = {\n  url: 'https://abc.supabase.co',\n  chave: 'sb_publishable_123',\n};";
  assert.deepStrictEqual(lerConfig(texto), { url: 'https://abc.supabase.co', chave: 'sb_publishable_123' });
});

test('lerConfig devolve vazio quando o direto não está configurado', () => {
  assert.deepStrictEqual(lerConfig("var LF_DIRETO_CONFIG = { url: '', chave: '' };"), { url: '', chave: '' });
});

test('acordar faz um pedido à API do projeto com a chave pública', async () => {
  let pedido;
  const r = await acordar({ url: 'https://abc.supabase.co/', chave: 'k' }, async (url, op) => { pedido = { url, op }; return { status: 200 }; });
  assert.strictEqual(pedido.url, 'https://abc.supabase.co/rest/v1/');
  assert.strictEqual(pedido.op.headers.apikey, 'k');
  assert.deepStrictEqual(r, { ok: true, estado: 200 });
});

test('acordar não faz pedidos sem configuração', async () => {
  let chamado = false;
  const r = await acordar({ url: '', chave: '' }, async () => { chamado = true; });
  assert.strictEqual(chamado, false);
  assert.strictEqual(r.ok, false);
});
