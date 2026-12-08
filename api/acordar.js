/* Manter acordado: os projetos Supabase gratuitos pausam ao fim de 7 dias sem pedidos.
 * O Vercel chama esta função uma vez por dia (vercel.json → crons) e ela faz um pedido
 * à API do projeto com a chave pública. O URL e a chave vêm de partilhado/direto-config.js. */
'use strict';
const fs = require('fs');
const path = require('path');

function lerConfig(texto) {
  const campo = (nome) => {
    const m = new RegExp(nome + "\\s*:\\s*['\"]([^'\"]*)['\"]").exec(texto);
    return m ? m[1] : '';
  };
  return { url: campo('url'), chave: campo('chave') };
}

async function acordar(config, pedir) {
  if (!config.url || !config.chave) return { ok: false, motivo: 'O direto não está configurado.' };
  const r = await pedir(config.url.replace(/\/+$/, '') + '/rest/v1/', { headers: { apikey: config.chave } });
  return { ok: r.status < 500, estado: r.status };
}

module.exports = async function handler(req, res) {
  let resultado;
  try {
    const texto = fs.readFileSync(path.join(process.cwd(), 'partilhado', 'direto-config.js'), 'utf8');
    resultado = await acordar(lerConfig(texto), fetch);
  } catch (e) {
    resultado = { ok: false, motivo: String(e && e.message || e) };
  }
  res.status(resultado.ok ? 200 : 503).json(resultado);
};
module.exports.lerConfig = lerConfig;
module.exports.acordar = acordar;
