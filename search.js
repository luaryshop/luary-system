// Busca e ordenação do catálogo — funções puras (sem Firebase), testáveis em Node.
// Ignora acentos e maiúsculas; todas as palavras digitadas precisam aparecer (E), em qualquer campo.

export const SORT_OPTIONS = [
  { value: "recent", label: "Padrão" },
  { value: "name", label: "Nome (A–Z)" },
  { value: "price-asc", label: "Menor preço" },
  { value: "price-desc", label: "Maior preço" },
];

export const fold = (v) => String(v ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
export const tokens = (q) => fold(q).split(" ").filter(Boolean);

const list = (v) => (Array.isArray(v) ? v : v && typeof v === "object" ? Object.values(v) : v ? [v] : []).flat();

// Campos pesquisáveis, do mais ao menos importante (peso usado só para ordenar resultados).
export function searchFields(p) {
  const variations = p?.variations && typeof p.variations === "object" ? Object.entries(p.variations).flatMap(([k, v]) => [k, ...list(v)]) : [];
  return [
    { w: 5, t: fold(p?.name) },
    { w: 5, t: fold(p?.sku || p?.reference) },
    { w: 3, t: fold(p?.category) },
    { w: 2, t: fold([p?.material, p?.plating, p?.color, p?.brand].filter(Boolean).join(" ")) },
    { w: 2, t: fold([...list(p?.highlights), ...variations].join(" ")) },
    { w: 2, t: fold(list(p?.kitItems).map((k) => `${k?.name ?? ""} ${k?.sku ?? ""}`).join(" ")) },
    { w: 1, t: fold(p?.description || p?.details) },
  ];
}

// Pontuação: 0 = não casa. Cada palavra precisa casar em algum campo.
export function matchScore(p, q) {
  const ts = tokens(q);
  if (!ts.length) return 1;
  const fields = searchFields(p);
  let score = 0;
  for (const t of ts) {
    let best = 0;
    for (const f of fields) if (f.t.includes(t)) best = Math.max(best, f.w);
    if (!best) return 0;
    score += best;
  }
  return score;
}

const priceOf = (p, priceFn) => { const n = Number(priceFn ? priceFn(p) : p?.priceWholesale); return n > 0 ? n : null; };

// products: lista; opts: { query, category (já normalizada ou "TODOS"), normalizeCategory, sort, priceFn }
export function filterProducts(products, { query = "", category = "TODOS", normalizeCategory = (x) => x, sort = "recent", priceFn } = {}) {
  let rows = (products || []).map((p, i) => ({ p, i, s: matchScore(p, query) })).filter((r) => r.s > 0);
  if (category && category !== "TODOS") rows = rows.filter((r) => normalizeCategory(r.p.category) === category);
  const hasQuery = tokens(query).length > 0;
  const byName = (a, b) => String(a.p.name || "").localeCompare(String(b.p.name || ""), "pt-BR", { sensitivity: "base" });
  rows.sort((a, b) => {
    if (sort === "name") return byName(a, b) || a.i - b.i;
    if (sort === "price-asc" || sort === "price-desc") {
      const pa = priceOf(a.p, priceFn), pb = priceOf(b.p, priceFn);
      if (pa === null && pb === null) return a.i - b.i;
      if (pa === null) return 1;      // sem preço sempre no fim
      if (pb === null) return -1;
      return (sort === "price-asc" ? pa - pb : pb - pa) || a.i - b.i;
    }
    if (hasQuery && b.s !== a.s) return b.s - a.s; // padrão: mais relevante primeiro
    return a.i - b.i;
  });
  return rows.map((r) => r.p);
}
