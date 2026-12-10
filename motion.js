// Movimento da vitrine (sem bibliotecas): rolagem suave, texto em máscara, foto viva,
// scrollytelling e transições de visualização. Tudo é opcional: se falhar, a loja funciona igual.
// Respeita "reduzir movimento" do aparelho e a chave Empresa → Animações (data-fx = full | soft | off).
const root = document.documentElement;
const reduceMq = matchMedia("(prefers-reduced-motion: reduce)");
const fineMq = matchMedia("(hover: hover) and (pointer: fine)");
const raf = requestAnimationFrame;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const motionLevel = () => (reduceMq.matches ? "off" : root.dataset.fx || "full");

// ---------- 1. rolagem suave (só mouse com roda; celular e teclado seguem nativos) ----------
function initSmoothScroll() {
  let target = scrollY, current = scrollY, last = scrollY, id = 0;
  const max = () => Math.max(0, root.scrollHeight - innerHeight);
  const locked = () => getComputedStyle(document.body).overflow === "hidden" || getComputedStyle(root).overflow === "hidden";
  const scrollable = (el) => {
    for (; el && el !== document.body && el !== root; el = el.parentElement) {
      const s = getComputedStyle(el);
      if (/(auto|scroll)/.test(s.overflowY) && el.scrollHeight > el.clientHeight + 1) return true;
    }
    return false;
  };
  const tick = () => {
    const d = target - current;
    current = Math.abs(d) < 0.4 ? target : current + d * 0.11;
    last = current;
    scrollTo({ top: current, behavior: "instant" });
    id = current === target ? 0 : raf(tick);
  };
  addEventListener("wheel", (e) => {
    if (motionLevel() !== "full" || !fineMq.matches || e.ctrlKey || e.metaKey || e.defaultPrevented) return;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || locked() || scrollable(e.target)) return;
    e.preventDefault();
    if (!id) current = target = scrollY;
    target = clamp(target + e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? innerHeight : 1), 0, max());
    if (!id) id = raf(tick);
  }, { passive: false });
  // rolagem vinda de outro lugar (teclado, âncora, barra): sincroniza e solta o controle
  addEventListener("scroll", () => {
    if (Math.abs(scrollY - last) > 2) { target = current = last = scrollY; if (id) { cancelAnimationFrame(id); id = 0; } }
  }, { passive: true });
}

// ---------- 2. texto em máscara ----------
const MASK = ".collection-section .section-heading h2, .wholesale-content h2, .retail-head h2, .about-inner h2, .instagram-heading h2, .story-title, .faq h2";
function maskify(el) {
  if (!el || el.dataset.mk) return;
  el.dataset.mk = "1";
  el.setAttribute("aria-label", el.textContent.replace(/\s+/g, " ").trim());
  let i = 0;
  const walk = (node) => {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
          const w = document.createElement("span"), s = document.createElement("span");
          w.className = "mk-word"; w.setAttribute("aria-hidden", "true");
          s.textContent = part; s.style.setProperty("--i", String(i++));
          w.appendChild(s); frag.appendChild(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && n.tagName !== "BR") walk(n);
    });
  };
  walk(el);
}
function initMask() {
  const els = [...document.querySelectorAll(MASK)];
  if (!els.length) return;
  els.forEach(maskify);
  if (!("IntersectionObserver" in window)) { els.forEach((e) => e.classList.add("mk-in")); return; }
  const io = new IntersectionObserver((list) => list.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("mk-in"); io.unobserve(en.target); } }), { threshold: 0.4 });
  els.forEach((e) => io.observe(e));
  setTimeout(() => els.forEach((e) => { if (!e.classList.contains("mk-in") && e.getBoundingClientRect().top < innerHeight * 1.2) e.classList.add("mk-in"); }), 4500);
}

// ---------- 3. foto viva ----------
function initLivePhoto() {
  const hero = document.querySelector(".hero");
  if (hero && !hero.querySelector(".mo-sparks")) {
    const box = document.createElement("div");
    box.className = "mo-sparks"; box.setAttribute("aria-hidden", "true");
    [[63, 20, 0, 20], [80, 33, 1.4, 14], [71, 63, 2.3, 22], [90, 17, .7, 12], [85, 72, 3.4, 16], [57, 47, 2.9, 13], [94, 50, 1.9, 15], [76, 82, 4.1, 12]].forEach(([x, y, d, s]) => {
      const i = document.createElement("i");
      i.className = "mo-spark"; i.textContent = "✦";
      i.style.cssText = `--x:${x}%;--y:${y}%;--d:${d}s;--s:${s}px`;
      box.appendChild(i);
    });
    hero.appendChild(box);
    let hx = 0, hy = 0, pending = false;
    hero.addEventListener("pointermove", (e) => {
      if (motionLevel() !== "full" || e.pointerType !== "mouse") return;
      const r = hero.getBoundingClientRect();
      hx = clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1); hy = clamp(((e.clientY - r.top) / r.height) * 2 - 1, -1, 1);
      if (!pending) { pending = true; raf(() => { pending = false; hero.style.setProperty("--hx", hx.toFixed(3)); hero.style.setProperty("--hy", hy.toFixed(3)); }); }
    });
    hero.addEventListener("pointerleave", () => { hero.style.setProperty("--hx", "0"); hero.style.setProperty("--hy", "0"); });
  }
  const grid = document.getElementById("products-grid");
  if (!grid) return;
  // fotos só "respiram" enquanto aparecem na tela (poupa bateria)
  const io = "IntersectionObserver" in window ? new IntersectionObserver((list) => list.forEach((en) => en.target.classList.toggle("mo-live", en.isIntersecting)), { rootMargin: "80px" }) : null;
  const scan = () => grid.querySelectorAll(".product-photo:not([data-mo])").forEach((p, n) => { p.dataset.mo = "1"; p.style.setProperty("--bi", String(n % 7)); io?.observe(p); });
  scan(); new MutationObserver(scan).observe(grid, { childList: true });
  grid.addEventListener("pointermove", (e) => {
    if (motionLevel() !== "full" || e.pointerType !== "mouse") return;
    const ph = e.target.closest?.(".product-photo"); if (!ph) return;
    const r = ph.getBoundingClientRect();
    ph.style.setProperty("--px", (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3)); ph.style.setProperty("--py", (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
  });
  grid.addEventListener("pointerout", (e) => { const ph = e.target.closest?.(".product-photo"); if (ph && !ph.contains(e.relatedTarget)) { ph.style.setProperty("--px", "0"); ph.style.setProperty("--py", "0"); } });
}

// ---------- 4. scrollytelling ----------
function initStory() {
  const sec = document.querySelector("[data-story]");
  if (!sec) return;
  const track = sec.querySelector(".story-track");
  const steps = [...sec.querySelectorAll(".story-step")];
  const dots = [...sec.querySelectorAll("[data-go]")];
  const N = steps.length;
  let live = false, idx = -1, ticking = false;
  const update = () => {
    if (!live) return;
    const r = track.getBoundingClientRect();
    const p = clamp(-r.top / Math.max(1, r.height - innerHeight), 0, 1);
    sec.style.setProperty("--sp", p.toFixed(4));
    const i = Math.min(N - 1, Math.floor(p * N * 0.9999));
    if (i === idx) return;
    idx = i; sec.dataset.step = String(i);
    steps.forEach((s, k) => { s.classList.toggle("is-on", k === i); s.classList.toggle("is-past", k < i); });
    dots.forEach((d, k) => { if (k === i) d.setAttribute("aria-current", "step"); else d.removeAttribute("aria-current"); });
  };
  const setLive = (on) => {
    if (on === live) return;
    live = on; sec.classList.toggle("story-live", on); idx = -1;
    if (on) update();
    else { steps.forEach((s) => s.classList.remove("is-on", "is-past")); dots.forEach((d) => d.removeAttribute("aria-current")); sec.style.removeProperty("--sp"); delete sec.dataset.step; }
  };
  const sync = () => setLive(motionLevel() !== "off");
  addEventListener("scroll", () => { if (!ticking) { ticking = true; raf(() => { ticking = false; update(); }); } }, { passive: true });
  addEventListener("resize", () => raf(update));
  new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ["data-fx"] });
  reduceMq.addEventListener?.("change", sync);
  dots.forEach((d) => d.addEventListener("click", () => {
    const k = Number(d.dataset.go) || 0, top = scrollY + track.getBoundingClientRect().top;
    scrollTo({ top: top + ((track.offsetHeight - innerHeight) * (k + 0.5)) / N, behavior: "smooth" });
  }));
  sync();
}

// ---------- 5. transições de visualização (View Transitions) ----------
const vtOk = () => typeof document.startViewTransition === "function" && motionLevel() !== "off";
const quiet = (t) => { t.ready?.catch?.(() => {}); t.finished?.catch?.(() => {}); return t; };
const inView = (el) => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; };

// As peças que continuam na lista deslizam até o novo lugar; as outras entram/saem com fade.
export function gridTransition(update) {
  if (!vtOk()) return update();
  const cards = () => [...document.querySelectorAll("#products-grid .product-card")];
  const name = (c) => "pc-" + String(c.dataset.openProduct || "").replace(/[^a-zA-Z0-9_-]/g, "_");
  const mark = () => cards().forEach((c) => { if (inView(c)) c.style.viewTransitionName = name(c); });
  const unmark = () => cards().forEach((c) => { c.style.viewTransitionName = ""; });
  mark();
  const t = quiet(document.startViewTransition(() => { update(); mark(); }));
  t.finished.finally(unmark);
}

// A foto do cartão "voa" até a foto do detalhe (e volta ao fechar).
export function morph(fromEl, run, toSel) {
  if (!vtOk() || !fromEl || !inView(fromEl)) return run();
  fromEl.style.viewTransitionName = "pv";
  const t = quiet(document.startViewTransition(() => {
    fromEl.style.viewTransitionName = "";
    run();
    const to = typeof toSel === "function" ? toSel() : document.querySelector(toSel);
    if (to && inView(to)) to.style.viewTransitionName = "pv";
  }));
  t.finished.finally(() => document.querySelectorAll("img").forEach((e) => { if (e.style.viewTransitionName === "pv") e.style.viewTransitionName = ""; }));
}

export function initMotion() {
  if (initMotion.done) return; initMotion.done = true;
  if (!root.dataset.fx) root.dataset.fx = motionLevel();
  for (const fn of [initSmoothScroll, initMask, initLivePhoto, initStory]) { try { fn(); } catch (e) { console.warn("Efeito indisponível:", fn.name, e); } }
}
