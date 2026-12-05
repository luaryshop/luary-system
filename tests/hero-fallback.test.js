const BASE = process.env.BASE || 'http://localhost:8765';
const { chromium } = require('playwright');
const stubs = require('./stubs.js');
(async () => {
  const b = await chromium.launch(); let ok = true; const t = (n, c) => { console.log((c ? 'PASS' : 'FAIL') + ' ' + n); if (!c) ok = false; };
  const p = await b.newPage();
  await p.route('**/*', (r) => { const u = r.request().url(); if (u.includes('gstatic.com/firebasejs')) return r.fulfill({ contentType: 'text/javascript', body: stubs[u.split('/').pop()] }); if (u.includes('localhost')) return r.continue(); return r.abort(); });
  // banner "hero" cadastrado com endereço que não existe mais (ex.: site antigo no GitHub Pages)
  await p.addInitScript(`window.__DB={siteSettings:{public:{}},categories:{},products:{},banners:{h:{title:'Hero',imageUrl:'https://luaryshop.github.io/luary-system/public/images/luary-hero.webp',placement:'hero',active:true,position:0}}};`);
  await p.goto(BASE + '/index.html'); await p.waitForTimeout(600);
  const bg = await p.evaluate(() => getComputedStyle(document.querySelector('.hero'), '::before').backgroundImage);
  t('banner do painel foi aplicado', (await p.evaluate(() => document.querySelector('.hero').style.getPropertyValue('--hero-img'))).includes('luaryshop.github.io'));
  t('imagem padrão continua por baixo (hero nunca fica em branco)', bg.includes('public/images/luary-hero.webp'));
  await b.close(); process.exit(ok ? 0 : 1);
})();
