// Fotos leves: com "Otimizar fotos pela Cloudflare" ligado no painel, a loja pede versões redimensionadas
// (e em WebP/AVIF) pelo endereço /cdn-cgi/image/. Se algo falhar, a Cloudflare entrega a foto original (onerror=redirect).
const KEY = "luary-img-resize";
let on = false;
try { on = localStorage.getItem(KEY) === "1"; } catch { /* ignora */ }

export function setImageResize(value) {
  on = value === true;
  try { localStorage.setItem(KEY, on ? "1" : "0"); } catch { /* ignora */ }
}

export function sized(url, width) {
  const u = String(url || "");
  if (!on || !/^https:\/\//i.test(u) || u.startsWith(location.origin + "/")) return u;
  const w = Math.max(40, Math.min(2000, Math.round(Number(width) || 600)));
  return `/cdn-cgi/image/onerror=redirect,width=${w},quality=78,format=auto/${u}`;
}

export const BLANK = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";
