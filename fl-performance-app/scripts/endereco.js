// Endereço do sistema que o app abre. Fica fora do código porque este repositório é público
// e porque ele muda quando o domínio definitivo for registrado.
function lerEndereco(valor) {
  if (!valor) throw new Error('Defina FL_APP_URL com o endereço do sistema (ex.: https://app.seudominio.com.br).');
  let url;
  try { url = new URL(valor); } catch { throw new Error(`FL_APP_URL não é um endereço válido: ${valor}`); }
  if (url.protocol !== 'https:') throw new Error('FL_APP_URL precisa começar com https://');
  if (url.pathname !== '/' || url.search || url.hash) throw new Error('FL_APP_URL deve ter só o domínio, sem /caminho.');
  return { origem: url.origin, host: url.hostname };
}
module.exports = { lerEndereco };
