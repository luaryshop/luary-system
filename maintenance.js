// Modo manutenção: aviso em tela cheia para os visitantes. Controlado em Conteúdo do Site (botão "Ativar manutenção").
// Campos em siteSettings/public: maintenance (true/false), maintenanceMessage (texto), maintenanceAt.
// É um AVISO: não trava o banco de dados. O dono vê a loja normalmente abrindo qualquer página com ?preview=1.

export const DEFAULT_MAINTENANCE_MESSAGE = "Estamos fazendo melhorias na loja. Voltamos em breve!";
const OVERLAY_ID = "maintenance-overlay";
const BADGE_ID = "maintenance-preview-badge";

export function maintenanceState(settings) {
  const on = !!settings && settings.maintenance === true;
  let message = String((settings && settings.maintenanceMessage) ?? "").replace(/\s+/g, " ").trim().slice(0, 300);
  if (!message) message = DEFAULT_MAINTENANCE_MESSAGE;
  return { on, message };
}

// ?preview=1 libera a loja nesta aba e lembra durante a sessão.
export function isPreview(win = window) {
  let q = false;
  try { q = new URLSearchParams(win.location.search).get("preview") === "1"; } catch { /* ignora */ }
  try {
    if (q) { win.sessionStorage.setItem("luaryPreview", "1"); return true; }
    return win.sessionStorage.getItem("luaryPreview") === "1";
  } catch { return q; }
}

function instagramUrl(settings) {
  let v = String((settings && settings.instagram) || "").trim();
  if (!v) return "https://www.instagram.com/luaryshop.oficial/";
  if (!/^https?:\/\//i.test(v)) v = "https://www.instagram.com/" + v.replace(/^@/, "").replace(/\/+$/, "") + "/";
  return /^https:\/\//i.test(v) ? v : "https://www.instagram.com/luaryshop.oficial/";
}

function setInert(doc, except, on) {
  for (const el of Array.from(doc.body.children)) {
    if (el === except || el.id === BADGE_ID) continue;
    if (on) { if (!el.hasAttribute("data-was-inert")) el.setAttribute("inert", ""); el.setAttribute("data-was-inert", "0"); }
    else if (el.getAttribute("data-was-inert") === "0") { el.removeAttribute("inert"); el.removeAttribute("data-was-inert"); }
  }
}

function el(doc, tag, css, text) {
  const e = doc.createElement(tag);
  if (css) e.style.cssText = css;
  if (text != null) e.textContent = text;
  return e;
}

// Aplica (ou remove) o aviso. Devolve true se o aviso está na tela.
export function applyMaintenance(settings, win = window) {
  const doc = win.document;
  const st = maintenanceState(settings);
  const old = doc.getElementById(OVERLAY_ID);
  const oldBadge = doc.getElementById(BADGE_ID);
  if (!st.on) {
    if (old) { setInert(doc, null, false); old.remove(); doc.documentElement.style.overflow = ""; }
    if (oldBadge) oldBadge.remove();
    return false;
  }
  if (isPreview(win)) {
    if (old) { setInert(doc, null, false); old.remove(); doc.documentElement.style.overflow = ""; }
    if (!oldBadge) {
      const b = el(doc, "div", "position:fixed;left:12px;bottom:12px;z-index:2147483000;padding:8px 12px;background:#23384a;color:#fff;font:600 11px/1.3 system-ui,sans-serif;letter-spacing:.06em;box-shadow:0 4px 14px rgba(0,0,0,.25)", "MANUTENÇÃO ATIVA · só você vê a loja");
      b.id = BADGE_ID; doc.body.appendChild(b);
    }
    return false;
  }
  if (old) { const m = old.querySelector("[data-maint-msg]"); if (m) m.textContent = st.message; return true; }

  const box = el(doc, "div", "position:fixed;inset:0;z-index:2147483600;display:flex;align-items:center;justify-content:center;padding:24px;overflow:auto;background:#fbf9f4;color:#2a3238;text-align:center");
  box.id = OVERLAY_ID; box.setAttribute("role", "alertdialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-labelledby", "maintenance-title");
  const inner = el(doc, "div", "max-width:560px;width:100%");
  const brand = el(doc, "div", "font:500 clamp(34px,8vw,52px)/1.1 Georgia,'Times New Roman',serif;color:#23384a");
  brand.append("Luary ", el(doc, "em", "color:#b28a4b", "Shop"));
  inner.append(
    brand,
    el(doc, "div", "margin:6px 0 34px;font:600 10px/1 system-ui,sans-serif;letter-spacing:.22em;color:#8a8f8f", "SEMIJOIAS & PRESENTES"),
    Object.assign(el(doc, "h1", "margin:0 0 14px;font:500 clamp(28px,6vw,40px)/1.15 Georgia,'Times New Roman',serif;color:#23384a"), { id: "maintenance-title", textContent: "Estamos em manutenção." }),
  );
  const msg = el(doc, "p", "margin:0 auto 28px;max-width:460px;font:400 16px/1.7 system-ui,sans-serif;color:#555d60", st.message);
  msg.setAttribute("data-maint-msg", "");
  inner.append(msg);
  const links = el(doc, "div", "display:flex;flex-wrap:wrap;justify-content:center;gap:12px");
  const btn = "display:inline-block;padding:13px 22px;font:700 11px/1 system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;text-decoration:none;border:1px solid #23384a;";
  const digits = String((settings && settings.whatsapp) || "").replace(/\D/g, "");
  if (digits.length >= 10 && digits.length <= 15) {
    const a = el(doc, "a", btn + "background:#23384a;color:#fff", "WhatsApp");
    a.href = "https://wa.me/" + digits; a.target = "_blank"; a.rel = "noopener noreferrer"; links.append(a);
  }
  const ig = el(doc, "a", btn + "background:transparent;color:#23384a", "Instagram");
  ig.href = instagramUrl(settings); ig.target = "_blank"; ig.rel = "noopener noreferrer"; links.append(ig);
  inner.append(links);
  box.append(inner);
  doc.body.appendChild(box);
  doc.documentElement.style.overflow = "hidden";
  setInert(doc, box, true);
  return true;
}
