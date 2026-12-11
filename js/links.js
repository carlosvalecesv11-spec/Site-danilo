/**
 * ESSENZA — Página de links da bio do Instagram (links.html)
 * Usa os mesmos dados do site e do painel: WhatsApp, Instagram, cupom ativo,
 * categorias e lançamentos.
 */
(function () {
  "use strict";
  if (window.ESSENZA_SUSPENDED) return;

  const CFG = window.CONFIG || {};
  const PRODUCTS = window.PRODUCTS || [];
  const CATS = window.CATEGORIES || [];
  const money = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const art = (type, color) => (window.pieceArt ? window.pieceArt(type, color) : "");
  const wa = (text) => `https://wa.me/${CFG.whatsapp}?text=${encodeURIComponent(text)}`;

  /* ---------- Contatos ---------- */
  document.querySelectorAll("[data-wa]").forEach((a) => { a.href = wa(CFG.whatsappGreeting || "Olá!"); });
  const order = $("[data-wa-order]");
  if (order) order.href = wa("Olá! Vim pelo Instagram da Essenza e quero ajuda para escolher uma peça.");
  const ig = $("[data-ig]");
  if (ig) ig.href = `https://instagram.com/${CFG.instagram || ""}`;
  if (CFG.hours) { $("[data-hours]").textContent = CFG.hours; $("[data-foot-hours]").textContent = CFG.hours; }
  if (CFG.installments) $("[data-inst]").textContent = CFG.installments;
  $("[data-year]").textContent = new Date().getFullYear();

  /* ---------- Destaque ---------- */
  const hero = PRODUCTS.find((p) => (p.tags || []).includes("destaque")) || PRODUCTS[0];
  if (hero) {
    const box = $("[data-feature-art]");
    box.innerHTML = hero.image ? `<img src="${esc(hero.image)}" alt="">` : art(hero.type, hero.colors[0].hex);
  }

  /* ---------- Cupom ativo (vem do painel) ---------- */
  const store = window.EssenzaStore;
  if (store) {
    const today = new Date().toISOString().slice(0, 10);
    const coupon = store.load().coupons.find((c) => c.active && (!c.start || c.start <= today) &&
      (!c.end || c.end >= today) && !(c.limit && c.used >= c.limit) && !c.min);
    if (coupon) {
      $("[data-coupon]").hidden = false;
      $("[data-coupon-code]").textContent = coupon.code;
      $("[data-coupon-title]").textContent = coupon.type === "percent" ? `${coupon.value}% OFF na sua compra`
        : coupon.type === "fixed" ? `${money.format(coupon.value)} OFF na sua compra` : "Frete grátis na sua compra";
      $("[data-coupon-copy]").addEventListener("click", async () => {
        const label = $("[data-coupon-label]");
        try { await navigator.clipboard.writeText(coupon.code); label.textContent = "Copiado ✓"; }
        catch (e) { label.textContent = "Anote o código acima"; }
        setTimeout(() => { label.textContent = "Toque para copiar"; }, 2200);
      });
    }
  }

  /* ---------- Categorias ---------- */
  $("[data-cats]").innerHTML = CATS.map((c) => `
    <a class="cat" href="index.html?categoria=${encodeURIComponent(c.id)}#colecao">
      <span class="cat__art">${art(c.art, c.color)}</span>
      <span class="cat__name">${esc(c.short || c.name)}</span>
    </a>`).join("");

  /* ---------- Lançamentos ---------- */
  const news = PRODUCTS.filter((p) => (p.tags || []).includes("novo")).slice(0, 8);
  $("[data-news]").innerHTML = (news.length ? news : PRODUCTS.slice(0, 8)).map((p) => `
    <a class="prod" href="produto.html?id=${encodeURIComponent(p.id)}">
      <span class="prod__media">${p.image ? `<img src="${esc(p.image)}" alt="" loading="lazy">` : art(p.type, p.colors[0].hex)}${p.badge ? `<span class="prod__badge">${esc(p.badge)}</span>` : ""}</span>
      <span class="prod__name">${esc(p.name)}</span>
      <span class="prod__price">${p.oldPrice ? `<s>${money.format(p.oldPrice)}</s> ` : ""}${money.format(p.price)}</span>
    </a>`).join("");

  /* ---------- Entrada suave ---------- */
  const items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    items.forEach((el) => el.classList.add("is-in"));
    return;
  }
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
  }), { threshold: 0.1 });
  items.forEach((el, i) => { el.style.transitionDelay = `${Math.min(i, 6) * 70}ms`; io.observe(el); });
})();
