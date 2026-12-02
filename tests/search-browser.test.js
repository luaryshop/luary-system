const BASE = process.env.BASE || 'http://localhost:8765';
const { chromium } = require('playwright');
const stubs = require('./stubs.js');
(async () => {
  const b = await chromium.launch(); let ok = true; const t = (n, c) => { console.log((c ? 'PASS' : 'FAIL') + ' ' + n); if (!c) ok = false; };
  const p = await b.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.route('**/*', (r) => { const u = r.request().url(); if (u.includes('gstatic.com/firebasejs')) return r.fulfill({ contentType: 'text/javascript', body: stubs[u.split('/').pop()] }); if (u.includes('localhost')) return r.continue(); return r.abort(); });
  await p.addInitScript(`window.__DB={siteSettings:{public:{}},categories:{},banners:{},products:{
    p1:{name:'Chaveiro Cruz Ouro',sku:'CH-001',category:'Chaveiro',priceWholesale:9,material:'Aço'},
    p2:{name:'Chaveiro Coração',sku:'CH-002',category:'Chaveiro',priceWholesale:5},
    p3:{name:'Piercing Argola Ródio',sku:'PI-010',category:'Piercing',priceWholesale:12},
    p4:{name:'Anel <img src=x onerror=window.__xss=1>',sku:'AN-100',category:'Anel',priceWholesale:20}}};`);
  await p.goto(BASE + '/index.html'); await p.waitForTimeout(600);
  const names = async () => (await p.locator('.product-card .product-name').allTextContents()).map((x) => x.trim());
  const count = async () => (await p.locator('#catalog-count').textContent()).trim();
  t('campo de busca e ordenação existem', await p.locator('#catalog-search').isVisible() && await p.locator('#catalog-sort').isVisible());
  t('começa com 4 peças', (await p.locator('.product-card').count()) === 4 && (await count()) === '4 PEÇAS');
  await p.fill('#catalog-search', 'coracao'); await p.waitForTimeout(300);
  t('busca sem acento acha "Coração"', (await names()).join('|') === 'Chaveiro Coração' && (await count()) === '1 PEÇA');
  t('botão limpar aparece', await p.locator('#catalog-search-clear').isVisible());
  await p.fill('#catalog-search', 'ch-001'); await p.waitForTimeout(300);
  t('busca por referência', (await names()).join('|') === 'Chaveiro Cruz Ouro');
  await p.fill('#catalog-search', 'xyz'); await p.waitForTimeout(300);
  t('sem resultado mostra mensagem e ação de limpar', (await p.locator('.empty-catalog h3').textContent()).includes('Nenhuma peça') && await p.locator('[data-clear-search]').isVisible());
  await p.locator('[data-clear-search]').click(); await p.waitForTimeout(200);
  t('limpar volta ao catálogo completo', (await p.locator('.product-card').count()) === 4 && (await p.inputValue('#catalog-search')) === '');
  await p.selectOption('#catalog-sort', 'price-asc'); await p.waitForTimeout(150);
  t('ordena por menor preço', (await names())[0] === 'Chaveiro Coração');
  await p.selectOption('#catalog-sort', 'price-desc'); await p.waitForTimeout(150);
  t('ordena por maior preço', (await names())[0].startsWith('Anel'));
  await p.selectOption('#catalog-sort', 'recent');
  await p.locator('#category-filters [data-category="PIERCING"]').click(); await p.fill('#catalog-search', 'chaveiro'); await p.waitForTimeout(300);
  t('busca respeita a categoria e oferece todas as categorias', (await p.locator('.product-card').count()) === 0 && await p.locator('[data-all-categories]').isVisible());
  await p.locator('[data-all-categories]').click(); await p.waitForTimeout(200);
  t('buscar em todas as categorias', (await p.locator('.product-card').count()) === 2);
  await p.fill('#catalog-search', '<img src=x onerror=window.__xss=1>'); await p.waitForTimeout(300);
  t('termo digitado é escapado (sem XSS)', !(await p.evaluate(() => window.__xss)) && (await p.locator('.empty-catalog p img').count()) === 0);
  await p.press('#catalog-search', 'Escape'); await p.waitForTimeout(200);
  t('Esc limpa a busca', (await p.inputValue('#catalog-search')) === '');
  await p.locator('#header-search-btn').click(); await p.waitForTimeout(700);
  t('ícone do cabeçalho leva ao campo de busca', await p.evaluate(() => document.activeElement && document.activeElement.id === 'catalog-search'));
  t('sem erros JS', errs.length === 0); if (errs.length) console.log(errs);
  await b.close(); process.exit(ok ? 0 : 1);
})();
