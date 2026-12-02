# Publicar a Luary Shop em www.luaryshop.com.br

Versão: 2026.12.02-a. Faça na ordem. Cada etapa diz o que clicar e o que conferir.

> **Importante:** não use o GitHub Pages para a loja no ar. Os termos dele não permitem loja virtual / negócio online. O GitHub continua guardando o código (e as fotos, por enquanto), mas o site fica na Cloudflare Pages (grátis, banda ilimitada).

## 1. Subir os arquivos novos no GitHub
Envie ao repositório `luary-system` (substituindo os existentes) tudo o que veio neste pacote. Novos: `search.js`, `politicas.html`, `_headers`, `scripts/build-site.mjs`, `firebase.json`, `.firebaserc`, `CNAME`, `.gitignore`. Alterados: `index.html`, `seo.js`, `robots.txt`, `sitemap.xml`, `content-admin.html`, `package.json`, testes.

## 2. Criar a conta na Cloudflare e conectar o site
1. Crie conta em cloudflare.com (e-mail da Luary).
2. Workers e Pages → Criar → **Pages** → Conectar ao Git → escolha o repositório `luary-system`.
3. Configurações de build: **Comando de build:** `node scripts/build-site.mjs` · **Diretório de saída:** `dist` · Framework: nenhum.
4. Salvar e implantar. Ao terminar, abra o endereço `xxxx.pages.dev` e confira a loja.
Depois disso, **todo envio ao GitHub publica sozinho** em cerca de 1 minuto.

## 3. Domínio
1. Na Cloudflare: Adicionar site → `luaryshop.com.br` → plano Free. Ela mostra 2 servidores de DNS.
2. No Registro.br: domínio → Alterar servidores DNS → coloque os dois da Cloudflare. Se o DNSSEC estiver ativado, desative antes (ou siga a orientação da Cloudflare). Pode levar de minutos a horas.
3. Na Cloudflare, no projeto Pages → Domínios personalizados → adicionar `www.luaryshop.com.br`.
4. Para `luaryshop.com.br` (sem www) levar ao www: Regras → Redirecionamentos → de `luaryshop.com.br/*` para `https://www.luaryshop.com.br/$1` (301). Siga o assistente da Cloudflare, que cria o registro de DNS necessário.
5. Ative em SSL/TLS → Sempre usar HTTPS.

## 4. Firebase (sem isso o painel e os pedidos NÃO funcionam no domínio novo)
1. Console Firebase → Authentication → Configurações → **Domínios autorizados** → adicionar `www.luaryshop.com.br` e `luaryshop.com.br`.
2. Google Cloud Console → APIs e serviços → Credenciais → chave de API do navegador → Restrições de aplicativo: **Referenciadores HTTP** → `https://www.luaryshop.com.br/*` e `https://luaryshop.com.br/*` (e, durante os testes, `https://*.pages.dev/*`; remova depois).
3. Authentication → Configurações → Ações do usuário: desmarque "Permitir criação de contas".
4. Publique as regras do arquivo `firestore.rules` (Firestore → Regras → Publicar), se ainda não fez.

## 5. Painel da loja
Conteúdo do Site → SEO e redes sociais → **Endereço público da loja:** `https://www.luaryshop.com.br/` → Salvar. Depois clique em **Baixar pacote SEO (.zip)**, extraia e envie `sitemap.xml`, `robots.txt` e a pasta `p/` ao GitHub. Marque "Já publiquei as páginas de produto" só depois que estiverem no ar. Refaça isso sempre que cadastrar produtos novos.

## 6. Teste final (celular de verdade)
- [ ] `https://www.luaryshop.com.br` abre com cadeado e sem aviso.
- [ ] `https://luaryshop.com.br` redireciona para o www.
- [ ] Buscar "chaveiro" mostra resultados; trocar a ordem funciona.
- [ ] Abrir um produto, adicionar ao carrinho, finalizar e chegar ao WhatsApp.
- [ ] O pedido aparece em `pedidos.html` (login do painel).
- [ ] `https://www.luaryshop.com.br/politicas.html` abre.
- [ ] Colar o link de um produto (`/p/SKU.html`) no WhatsApp mostra foto e título.
- [ ] `https://www.luaryshop.com.br/robots.txt` e `/sitemap.xml` abrem.

## 7. Google
Search Console → Adicionar propriedade → Domínio `luaryshop.com.br` → confirmar por DNS (a Cloudflare adiciona o registro TXT) → Sitemaps → enviar `https://www.luaryshop.com.br/sitemap.xml`.

## Alternativa: Firebase Hosting
O arquivo `firebase.json` já está pronto. Exige instalar Node e rodar `npm run build` e `npx firebase-tools deploy --only hosting` a cada atualização. Só use se preferir.
