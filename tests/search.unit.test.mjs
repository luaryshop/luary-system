import { filterProducts, matchScore, fold, tokens } from '../search.js';
let ok = true; const t = (n, c) => { console.log((c ? 'PASS ' : 'FAIL ') + n); if (!c) ok = false; };
const P = [
  { sku: 'CH-001', name: 'Chaveiro Cruz Ouro', category: 'Chaveiro', material: 'Aço', plating: 'Ouro 18K', priceWholesale: 9, description: 'Proteção e fé' },
  { sku: 'CH-002', name: 'Chaveiro Coração', category: 'Chaveiro', priceWholesale: 5, variations: { Cor: ['Dourado', 'Prateado'] } },
  { sku: 'PI-010', name: 'Piercing Argola Ródio', category: 'Piercing', plating: 'Ródio', priceWholesale: 0 },
  { sku: 'AN-100', name: 'Anel Solitário', category: 'Anel', priceWholesale: 20, highlights: ['Zircônia'] },
];
const nc = (x) => String(x || '').trim().toUpperCase();
const ids = (o) => filterProducts(P, { normalizeCategory: nc, ...o }).map((p) => p.sku).join(',');
t('fold remove acento e caixa', fold('  CORAÇÃO  Ródio ') === 'coracao rodio');
t('tokens ignoram espaços', tokens('  a   b ').length === 2);
t('sem busca devolve todos na ordem original', ids({}) === 'CH-001,CH-002,PI-010,AN-100');
t('busca sem acento acha com acento', ids({ query: 'coracao' }) === 'CH-002' && ids({ query: 'rodio' }) === 'PI-010');
t('busca por SKU (minúsculo)', ids({ query: 'ch-001' }) === 'CH-001');
t('todas as palavras precisam casar (E)', ids({ query: 'chaveiro ouro' }) === 'CH-001' && ids({ query: 'chaveiro anel' }) === '');
t('acha por material, banho, variação, destaque e descrição', ids({ query: 'aço' }) === 'CH-001' && ids({ query: 'prateado' }) === 'CH-002' && ids({ query: 'zirconia' }) === 'AN-100' && ids({ query: 'fé' }) === 'CH-001');
t('nome pesa mais que descrição', filterProducts([{ sku: 'A', name: 'x', description: 'cruz' }, { sku: 'B', name: 'Cruz' }], { query: 'cruz' })[0].sku === 'B');
t('combina com categoria', ids({ query: 'chaveiro', category: 'CHAVEIRO' }) === 'CH-001,CH-002' && ids({ query: 'anel', category: 'CHAVEIRO' }) === '');
t('ordena por nome', ids({ sort: 'name' }) === 'AN-100,CH-002,CH-001,PI-010');
t('menor preço: sem preço vai para o fim', ids({ sort: 'price-asc' }) === 'CH-002,CH-001,AN-100,PI-010');
t('maior preço: sem preço vai para o fim', ids({ sort: 'price-desc' }) === 'AN-100,CH-001,CH-002,PI-010');
t('usa priceFn (promoção)', filterProducts(P, { sort: 'price-asc', priceFn: (p) => (p.sku === 'AN-100' ? 1 : p.priceWholesale) })[0].sku === 'AN-100');
t('entrada estranha não quebra', filterProducts(null, { query: '<b>' }).length === 0 && matchScore({}, 'x') === 0 && ids({ query: '   ' }) === 'CH-001,CH-002,PI-010,AN-100');
process.exit(ok ? 0 : 1);
