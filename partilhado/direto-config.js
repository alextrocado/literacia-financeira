/* Ligação ao serviço em direto (Supabase Realtime).
 * Só se usam canais em direto (Broadcast e Presence): não há tabelas e nada fica guardado no servidor.
 * A chave "publishable" é pública por natureza. NUNCA pôr aqui a chave secret / service_role.
 * Numa cópia do projeto: criar um projeto Supabase gratuito (região UE) e colar aqui o Project URL e a chave publishable. */
var LF_DIRETO_CONFIG = {
  url: '',
  chave: '',
};
