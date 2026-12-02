// Mínimo possível: abre index.html quando alguém acessa "/" e deixa a Cloudflare servir o resto como está.
// Necessário porque "html_handling: none" (que mantém os endereços .html) não abre a home sozinho.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/") url.pathname = "/index.html";
    return env.ASSETS.fetch(new Request(url, request));
  },
};
