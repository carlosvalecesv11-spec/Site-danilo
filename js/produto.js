/**
 * ESSENZA — Página de produto (produto.html?id=ID-DA-PEÇA)
 *
 * Galeria: se o produto tiver "images: [...]" (fotos reais), elas são usadas.
 * Senão usa "image" e, por fim, as ilustrações provisórias em 4 ângulos.
 */
(function () {
  "use strict";
  if (window.ESSENZA_SUSPENDED) return; // site suspenso pelo painel

  const CONFIG = window.CONFIG || {};
  const PRODUCTS = window.PRODUCTS || [];
  const CATEGORIES = window.CATEGORIES || [];

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const money = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
  const fmt = (v) => money.format(v);
  const esc = (s) => String(s).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  const waLink = (text) => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`;
  const category = (id) => CATEGORIES.find((c) => c.id === id) || {};
  const categoryUrl = (id) => `index.html?categoria=${encodeURIComponent(id)}#colecao`;

  /* ---------- Config + header (mesmo comportamento da home) ---------- */
  function applyConfig() {
    $$("[data-wa]").forEach((a) => { a.href = waLink(CONFIG.whatsappGreeting || "Olá!"); a.target = "_blank"; a.rel = "noopener"; });
    $$("[data-ig]").forEach((a) => (a.href = `https://instagram.com/${CONFIG.instagram}`));
    $$("[data-ig-label]").forEach((el) => (el.textContent = `@${CONFIG.instagram}`));
    $$("[data-hours]").forEach((el) => (el.textContent = CONFIG.hours || ""));
    $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));
    $$("[data-wa-label]").forEach((el) => (el.textContent = formatPhone(CONFIG.whatsapp)));
    const cats = $("[data-footer-cats]");
    if (cats) cats.innerHTML = CATEGORIES.map((c) => `<li><a href="${categoryUrl(c.id)}">${esc(c.name)}</a></li>`).join("");
  }

  function formatPhone(num) {
    const d = String(num || "").replace(/\D/g, "").replace(/^55/, "");
    if (d.length < 10) return "";
    return `(${d.slice(0, 2)}) ${d.slice(2, d.length - 4)}-${d.slice(-4)}`;
  }

  function initHeader() {
    const header = $("[data-header]");
    const toggle = $("[data-menu-toggle]");
    const menu = $("[data-menu]");
    const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const setOpen = (open) => {
      document.body.classList.toggle("menu-open", open);
      toggle.setAttribute("aria-expanded", String(open));
    };
    toggle.addEventListener("click", () => setOpen(!document.body.classList.contains("menu-open")));
    menu.addEventListener("click", (e) => { if (e.target.closest("a")) setOpen(false); });
    header.addEventListener("click", (e) => { if (e.target === header) setOpen(false); });
  }

  /* ---------- Estado ---------- */
  const id = new URLSearchParams(location.search).get("id");
  const product = PRODUCTS.find((p) => p.id === id);
  const state = { color: null, size: null, qty: 1, view: 0, coupon: null };

  if (!product) {
    $("[data-pdp]").innerHTML = `
      <div class="pdp-empty">
        <p class="eyebrow">Peça não encontrada</p>
        <h1 class="section__title">Essa peça não está mais disponível</h1>
        <a class="btn btn--gold" href="index.html#colecao">Ver a coleção</a>
      </div>`;
    applyConfig(); initHeader();
    return;
  }

  state.color = product.colors[0];
  state.size = product.sizes.length === 1 ? product.sizes[0] : null;

  /* ---------- Galeria ---------- */
  // Ângulos das ilustrações provisórias: frente, detalhe de perto, ambiente e etiqueta.
  const VIEWS = ["Frente", "Detalhe", "Ambiente", "Etiqueta"];

  function photos() {
    if (Array.isArray(product.images) && product.images.length) return product.images;
    if (product.image) return [product.image];
    return null;
  }

  function viewHTML(i, color) {
    const imgs = photos();
    if (imgs) return `<img src="${esc(imgs[i] || imgs[0])}" alt="${esc(product.name)} — foto ${i + 1}">`;
    const art = window.pieceArt(product.type, color);
    switch (i) {
      case 1: return `<div class="pdp-view pdp-view--zoom">${art}</div>`;
      case 2: return `<div class="pdp-view pdp-view--scene"><span class="pdp-view__light"></span>${art}</div>`;
      case 3: return `
        <div class="pdp-view pdp-view--label">
          <div class="pdp-label">
            <img src="assets/emblem.png" alt="" width="130" height="102">
            <span>ESSENZA</span>
            <small>${esc(category(product.category).name || "")}</small>
          </div>
        </div>`;
      default: return `<div class="pdp-view">${art}</div>`;
    }
  }

  function galleryCount() {
    const imgs = photos();
    return imgs ? imgs.length : VIEWS.length;
  }

  function renderGallery() {
    const n = galleryCount();
    const tint = state.color.hex;
    $("[data-thumbs]").innerHTML = Array.from({ length: n }, (_, i) => `
      <button type="button" class="pdp-thumb${i === state.view ? " is-active" : ""}" data-view="${i}" style="--tint:${tint}"
        aria-label="Ver imagem ${i + 1}${photos() ? "" : ` (${VIEWS[i]})`}" aria-pressed="${i === state.view}">
        ${viewHTML(i, tint)}
      </button>`).join("");
    const main = $("[data-main]");
    main.style.setProperty("--tint", tint);
    main.innerHTML = viewHTML(state.view, tint);
    main.classList.remove("is-swap"); void main.offsetWidth; main.classList.add("is-swap");
    $("[data-dots]").innerHTML = Array.from({ length: n }, (_, i) => `<span class="${i === state.view ? "is-active" : ""}"></span>`).join("");
  }

  function setView(i) {
    const n = galleryCount();
    state.view = (i + n) % n;
    renderGallery();
  }

  /* ---------- Informações ---------- */
  function renderInfo() {
    const p = product;
    const off = p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
    const isNew = p.tags.includes("novo");
    const best = p.tags.includes("mais-vendido");

    document.title = `${p.name} | Essenza`;
    const desc = document.querySelector('meta[name="description"]');
    if (desc) desc.content = p.description;

    $("[data-crumbs]").innerHTML = `
      <a href="index.html">Início</a><span>/</span>
      <a href="${categoryUrl(p.category)}">${esc(category(p.category).name || "Coleção")}</a><span>/</span>
      <span aria-current="page">${esc(p.name)}</span>`;

    $("[data-info]").innerHTML = `
      <div class="pdp-tags">
        ${isNew ? `<span class="pdp-tag">Lançamento</span>` : ""}
        ${best ? `<span class="pdp-tag pdp-tag--line">Mais vendido</span>` : ""}
        ${p.badge ? `<span class="pdp-tag pdp-tag--line">${esc(p.badge)}</span>` : ""}
      </div>
      <h1 class="pdp-title">${esc(p.name)}</h1>
      <p class="pdp-cat">${esc(category(p.category).name || "")}</p>

      <div class="pdp-price">
        <strong>${fmt(p.price)}</strong>
        ${p.oldPrice ? `<s>${fmt(p.oldPrice)}</s><span class="pdp-off">${off}% OFF</span>` : ""}
      </div>
      <p class="pdp-install">ou ${CONFIG.installments}x de ${fmt(p.price / CONFIG.installments)} sem juros</p>

      <p class="pdp-desc">${esc(p.description)}</p>

      <fieldset class="option">
        <legend>Cor: <strong data-color-label>${esc(state.color.name)}</strong></legend>
        <div class="option__list">
          ${p.colors.map((c, i) => `
            <label class="color-opt" title="${esc(c.name)}">
              <input type="radio" name="cor" value="${i}" ${c === state.color ? "checked" : ""}>
              <span style="--c:${c.hex}"></span><span class="sr-only">${esc(c.name)}</span>
            </label>`).join("")}
        </div>
      </fieldset>

      <fieldset class="option">
        <div class="pdp-size-head">
          <legend>Tamanho<span data-size-label>${state.size ? `: <strong>${esc(state.size)}</strong>` : ""}</span></legend>
          ${p.sizes.length > 1 ? `<button type="button" class="pdp-guide-btn" data-open-guide>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 16 16 3l5 5L8 21Z M7 12l2 2 M10 9l2 2 M13 6l2 2"/></svg>Guia de medidas</button>` : ""}
        </div>
        <div class="option__list">
          ${p.sizes.map((s) => `
            <label class="size-opt">
              <input type="radio" name="tamanho" value="${esc(s)}" ${s === state.size ? "checked" : ""}>
              <span>${esc(s)}</span>
            </label>`).join("")}
        </div>
        <p class="option__hint" data-size-hint role="alert"></p>
      </fieldset>

      ${window.EssenzaStore ? `<div class="pdp-coupon">
        <button type="button" class="pdp-coupon__toggle" data-coupon-toggle aria-expanded="false" aria-controls="pdp-coupon-form">Tem cupom de desconto?</button>
        <form class="pdp-coupon__form" id="pdp-coupon-form" data-coupon-form hidden>
          <label class="sr-only" for="pdp-coupon-code">Código do cupom</label>
          <input id="pdp-coupon-code" name="cupom" autocomplete="off" autocapitalize="characters" placeholder="Digite o cupom" maxlength="30">
          <button type="submit">Aplicar</button>
        </form>
        <p class="pdp-coupon__msg" data-coupon-msg role="status"></p>
      </div>` : ""}

      <div class="pdp-buy">
        <div class="qty" aria-label="Quantidade">
          <button type="button" data-qty="-1" aria-label="Diminuir">−</button>
          <output data-qty-value>${state.qty}</output>
          <button type="button" data-qty="1" aria-label="Aumentar">+</button>
        </div>
        <a class="btn btn--gold btn--wa pdp-order" href="#" target="_blank" rel="noopener" data-order>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21c5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2Zm0 18.15a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24 4.54 0 8.24 3.7 8.24 8.24 0 4.55-3.7 8.24-8.25 8.24Zm4.52-6.17c-.25-.12-1.47-.72-1.7-.81-.23-.08-.39-.12-.56.13-.16.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.13-.15.17-.25.25-.42.08-.16.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.23.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.15-1.18-.06-.1-.22-.16-.47-.28Z"/></svg>
          Pedir no WhatsApp
        </a>
        <button type="button" class="pdp-fav" data-fav aria-pressed="false" aria-label="Salvar nos favoritos">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.2-9.3C1.6 7.8 4 4.5 7.3 4.5c2 0 3.6 1.1 4.7 2.7 1.1-1.6 2.7-2.7 4.7-2.7 3.3 0 5.7 3.3 4.5 6.7-1.7 4.7-9.2 9.3-9.2 9.3Z"/></svg>
        </button>
      </div>

      <ul class="pdp-trust">
        <li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 6h12v10H2zM14 9h4l3 3v4h-7"/><circle cx="6" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/></svg><span><b>Envio para todo o Brasil</b>Postagem rápida</span></li>
        <li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4"/></svg><span><b>Trocas facilitadas</b>Pelo WhatsApp</span></li>
        <li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 4 6v6c0 4.4 3.4 8 8 9 4.6-1 8-4.6 8-9V6Z"/><path d="m8.5 12 2.5 2.5 4.5-5"/></svg><span><b>Compra segura</b>Atendimento humano</span></li>
      </ul>`;

    renderSticky();
  }

  function renderSticky() {
    $("[data-sticky]").innerHTML = `
      <div class="pdp-sticky__info">
        <span>${esc(product.name)}</span>
        <strong>${fmt(product.price)}</strong>
      </div>
      <a class="btn btn--gold pdp-order" href="#" target="_blank" rel="noopener" data-order>Pedir no WhatsApp</a>`;
  }

  /* ---------- Abas ---------- */
  function renderTabs() {
    const p = product;
    const isAcc = p.category === "acessorios";
    const tabs = [
      { id: "detalhes", name: "Detalhes", html: `
          <p>${esc(p.description)}</p>
          <ul class="pdp-list">${p.details.map((d) => `<li>${esc(d)}</li>`).join("")}</ul>` },
      { id: "cuidados", name: isAcc ? "Material e cuidados" : "Tecido e cuidados", html: isAcc ? `
          <ul class="pdp-list">
            <li>Evite contato com perfume, cremes e água do mar.</li>
            <li>Limpe com flanela seca e macia.</li>
            <li>Guarde separado, na embalagem Essenza.</li>
            <li>Couro: hidrate a cada três meses.</li>
          </ul>` : `
          <ul class="pdp-list">
            <li>Lave do avesso, em água fria e ciclo delicado.</li>
            <li>Não use alvejante. Seque à sombra.</li>
            <li>Passe em temperatura média.</li>
            <li>Guarde no cabide para manter o caimento.</li>
          </ul>` },
      { id: "medidas", name: "Medidas", html: sizeTableHTML() },
      { id: "envio", name: "Envio e trocas", html: `
          <ul class="pdp-list">
            <li>Enviamos para todo o Brasil. O prazo e o frete são informados no atendimento.</li>
            <li>Primeira troca facilitada: é só chamar no WhatsApp.</li>
            <li>A peça deve estar sem uso e com a etiqueta.</li>
          </ul>` }
    ];
    $("[data-tabs]").innerHTML = `
      <div class="pdp-tabs__list" role="tablist">
        ${tabs.map((t, i) => `<button type="button" role="tab" id="tab-${t.id}" aria-controls="panel-${t.id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${t.name}</button>`).join("")}
      </div>
      ${tabs.map((t, i) => `<div class="pdp-tabs__panel" role="tabpanel" id="panel-${t.id}" aria-labelledby="tab-${t.id}" ${i === 0 ? "" : "hidden"}>${t.html}</div>`).join("")}`;

    const list = $(".pdp-tabs__list");
    const select = (btn) => {
      $$("[role=tab]", list).forEach((b) => {
        const on = b === btn;
        b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1;
        $(`#${b.getAttribute("aria-controls")}`).hidden = !on;
      });
    };
    list.addEventListener("click", (e) => { const b = e.target.closest("[role=tab]"); if (b) select(b); });
    list.addEventListener("keydown", (e) => {
      if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
      const btns = $$("[role=tab]", list);
      const i = btns.indexOf(document.activeElement);
      const next = btns[(i + (e.key === "ArrowRight" ? 1 : -1) + btns.length) % btns.length];
      select(next); next.focus();
    });

    // Banner lateral com o detalhe da peça
    $("[data-feature]").style.setProperty("--tint", state.color.hex);
    $("[data-feature]").innerHTML = `
      ${photos() && photos()[1] ? `<img src="${esc(photos()[1])}" alt="">` : `<div class="pdp-feature__art">${window.pieceArt(p.type, state.color.hex)}</div>`}
      <div class="pdp-feature__text">
        <span class="eyebrow">Assinatura Essenza</span>
        <p>Feito para durar.<br><em>Pensado para você.</em></p>
      </div>`;
  }

  function sizeTableHTML() {
    const p = product;
    if (p.category === "calcas") return `
      <table class="pdp-table"><thead><tr><th>Tam.</th><th>Cintura</th><th>Quadril</th><th>Entreperna</th></tr></thead><tbody>
        <tr><td>38</td><td>76 cm</td><td>96 cm</td><td>80 cm</td></tr>
        <tr><td>40</td><td>80 cm</td><td>100 cm</td><td>81 cm</td></tr>
        <tr><td>42</td><td>84 cm</td><td>104 cm</td><td>82 cm</td></tr>
        <tr><td>44</td><td>88 cm</td><td>108 cm</td><td>83 cm</td></tr>
        <tr><td>46</td><td>92 cm</td><td>112 cm</td><td>84 cm</td></tr>
      </tbody></table><p class="pdp-small">Medidas de exemplo. Tabela oficial a confirmar com a marca.</p>`;
    if (p.category === "acessorios") return `
      <ul class="pdp-list"><li>Tamanhos disponíveis: ${p.sizes.map(esc).join(", ")}.</li>
      <li>Na dúvida, chame no WhatsApp que a gente te ajuda a escolher.</li></ul>`;
    return `
      <table class="pdp-table"><thead><tr><th>Tam.</th><th>Tórax</th><th>Comprimento</th><th>Ombro</th></tr></thead><tbody>
        <tr><td>P</td><td>100 cm</td><td>72 cm</td><td>44 cm</td></tr>
        <tr><td>M</td><td>106 cm</td><td>74 cm</td><td>46 cm</td></tr>
        <tr><td>G</td><td>112 cm</td><td>76 cm</td><td>48 cm</td></tr>
        <tr><td>GG</td><td>118 cm</td><td>78 cm</td><td>50 cm</td></tr>
      </tbody></table><p class="pdp-small">Medidas de exemplo. Tabela oficial a confirmar com a marca.</p>`;
  }

  /* ---------- Você também pode gostar ---------- */
  function cardHTML(p) {
    const badge = p.badge || (p.tags.includes("novo") ? "Novo" : "");
    return `
      <article class="product-card" data-product="${p.id}">
        <div class="product-card__media" style="--tint:${p.colors[0].hex}">
          ${badge ? `<span class="badge">${esc(badge)}</span>` : ""}
          ${p.image ? `<img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy">` : window.pieceArt(p.type, p.colors[0].hex)}
          <span class="product-card__quick" aria-hidden="true">Ver detalhes</span>
        </div>
        <div class="product-card__info">
          <p class="product-card__cat">${esc(category(p.category).name || "")}</p>
          <h3 class="product-card__name"><a href="produto.html?id=${encodeURIComponent(p.id)}">${esc(p.name)}</a></h3>
          <p class="product-card__price">${p.oldPrice ? `<s>${fmt(p.oldPrice)}</s>` : ""}${fmt(p.price)}
            <span>ou ${CONFIG.installments}x de ${fmt(p.price / CONFIG.installments)}</span></p>
        </div>
      </article>`;
  }

  function renderRelated() {
    const same = PRODUCTS.filter((p) => p.id !== product.id && p.category === product.category);
    const others = PRODUCTS.filter((p) => p.id !== product.id && p.category !== product.category && p.tags.includes("mais-vendido"));
    const list = [...same, ...others].slice(0, 4);
    $("[data-related]").innerHTML = list.map(cardHTML).join("");
  }

  /* ---------- Pedido ---------- */
  function orderMessage() {
    const c = couponResult();
    return [
      product.soldOut
        ? `Olá! Vi no site da Essenza que esta peça está esgotada. Pode me avisar quando chegar?`
        : `Olá! Vim pelo site da Essenza e quero pedir esta peça:`,
      ``,
      `*${product.name}*`,
      `Cor: ${state.color.name}`,
      `Tamanho: ${state.size}`,
      `Quantidade: ${state.qty}`,
      `Valor: ${fmt(product.price * state.qty)}`,
      ...(c ? (c.discount
        ? [`Cupom: ${c.coupon.code} (${c.label})`, `Desconto: -${fmt(c.discount)}`, `*Total: ${fmt(c.total)}*`]
        : [`Cupom: ${c.coupon.code} (${c.label})`]) : []),
      ``,
      location.href.split("#")[0]
    ].join("\n");
  }

  /* ---------- Cupom de desconto ---------- */
  function couponResult() {
    if (!state.coupon || !window.EssenzaStore) return null;
    const r = window.EssenzaStore.checkCoupon(state.coupon, product.price * state.qty, product);
    return r.ok ? r : null;
  }
  function showCoupon(r) {
    const msg = $("[data-coupon-msg]");
    if (!msg) return;
    msg.classList.toggle("is-error", !r.ok);
    if (!r.ok) { msg.textContent = r.message; return; }
    msg.innerHTML = r.discount
      ? `Cupom <strong>${esc(r.coupon.code)}</strong> aplicado: −${fmt(r.discount)}. Total: <strong>${fmt(r.total)}</strong>`
      : `Cupom <strong>${esc(r.coupon.code)}</strong> aplicado: <strong>${esc(r.label)}</strong>`;
  }
  function applyCoupon(code) {
    if (!code) { state.coupon = null; $("[data-coupon-msg]").textContent = ""; updateOrder(); return; }
    const r = window.EssenzaStore.checkCoupon(code, product.price * state.qty, product);
    state.coupon = r.ok ? r.coupon.code : null;
    showCoupon(r);
    updateOrder();
  }
  function refreshCoupon() {
    if (!state.coupon || !window.EssenzaStore) return;
    showCoupon(window.EssenzaStore.checkCoupon(state.coupon, product.price * state.qty, product));
  }
  function logOrder() {
    if (!window.EssenzaStore) return;
    const c = couponResult();
    window.EssenzaStore.logOrder({
      productId: product.id, name: product.name, color: state.color.name, size: state.size, qty: state.qty, unit: product.price,
      coupon: c ? c.coupon.code : "", discount: c ? c.discount : 0, total: c ? c.total : product.price * state.qty
    });
  }

  function updateOrder() {
    refreshCoupon();
    $$("[data-order]").forEach((btn) => {
      btn.href = state.size ? waLink(orderMessage()) : "#";
      btn.classList.toggle("is-disabled", !state.size);
    });
  }

  function askSize() {
    const hint = $("[data-size-hint]");
    hint.textContent = "Escolha um tamanho para continuar.";
    const list = hint.previousElementSibling;
    list.scrollIntoView({ behavior: "smooth", block: "center" });
    list.classList.remove("shake"); void list.offsetWidth; list.classList.add("shake");
  }

  /* ---------- Favoritos (só neste navegador) ---------- */
  const FAV_KEY = "essenza:favoritos";
  function getFavs() { try { return JSON.parse(localStorage.getItem(FAV_KEY)) || []; } catch (e) { return []; } }
  function setFavs(list) { try { localStorage.setItem(FAV_KEY, JSON.stringify(list)); } catch (e) { /* sem storage */ } }
  function syncFav() {
    const on = getFavs().includes(product.id);
    const btn = $("[data-fav]");
    btn.setAttribute("aria-pressed", on);
    btn.setAttribute("aria-label", on ? "Remover dos favoritos" : "Salvar nos favoritos");
  }

  /* ---------- Lightbox (zoom) ---------- */
  function openZoom() {
    const box = $("[data-zoom]");
    box.style.setProperty("--tint", state.color.hex);
    $("[data-zoom-media]").innerHTML = viewHTML(state.view, state.color.hex);
    box.hidden = false;
    document.body.classList.add("modal-open");
    $("[data-zoom-close]").focus();
  }
  function closeZoom() {
    $("[data-zoom]").hidden = true;
    document.body.classList.remove("modal-open");
  }

  /* ---------- Guia de medidas ---------- */
  function openGuide() {
    $("[data-guide-body]").innerHTML = sizeTableHTML();
    $("[data-guide]").hidden = false;
    document.body.classList.add("modal-open");
    $("[data-guide-close]").focus();
  }
  function closeGuide() {
    $("[data-guide]").hidden = true;
    document.body.classList.remove("modal-open");
  }

  /* ---------- Eventos ---------- */
  function bind() {
    const info = $("[data-info]");

    info.addEventListener("submit", (e) => {
      if (!e.target.closest("[data-coupon-form]")) return;
      e.preventDefault();
      applyCoupon(e.target.cupom.value.trim().toUpperCase());
    });

    info.addEventListener("change", (e) => {
      const input = e.target;
      if (input.name === "cupom") return;
      if (input.name === "cor") {
        state.color = product.colors[Number(input.value)];
        $("[data-color-label]").textContent = state.color.name;
        renderGallery();
        $("[data-feature]").style.setProperty("--tint", state.color.hex);
        if (!photos()) { const a = $(".pdp-feature__art"); if (a) a.innerHTML = window.pieceArt(product.type, state.color.hex); }
      }
      if (input.name === "tamanho") {
        state.size = input.value;
        $("[data-size-label]").innerHTML = `: <strong>${esc(state.size)}</strong>`;
        $("[data-size-hint]").textContent = "";
      }
      updateOrder();
    });

    document.addEventListener("click", (e) => {
      const order = e.target.closest("[data-order]");
      if (order && !state.size) { e.preventDefault(); askSize(); return; }
      if (order) logOrder();

      const ct = e.target.closest("[data-coupon-toggle]");
      if (ct) {
        const form = $("[data-coupon-form]");
        form.hidden = !form.hidden;
        ct.setAttribute("aria-expanded", !form.hidden);
        if (!form.hidden) form.cupom.focus();
      }

      const q = e.target.closest("[data-qty]");
      if (q) {
        state.qty = Math.min(10, Math.max(1, state.qty + Number(q.dataset.qty)));
        $("[data-qty-value]").textContent = state.qty;
        updateOrder();
      }
      if (e.target.closest("[data-fav]")) {
        const favs = getFavs();
        setFavs(favs.includes(product.id) ? favs.filter((x) => x !== product.id) : [...favs, product.id]);
        syncFav();
      }
      const thumb = e.target.closest("[data-view]");
      if (thumb) setView(Number(thumb.dataset.view));
      if (e.target.closest("[data-prev]")) setView(state.view - 1);
      if (e.target.closest("[data-next]")) setView(state.view + 1);
      if (e.target.closest("[data-open-zoom]")) openZoom();
      if (e.target.closest("[data-zoom-close]")) closeZoom();
      if (e.target.closest("[data-open-guide]")) openGuide();
      if (e.target.closest("[data-guide-close]")) closeGuide();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      if (!$("[data-zoom]").hidden) closeZoom();
      if (!$("[data-guide]").hidden) closeGuide();
    });

    // Swipe na foto principal (celular)
    const main = $("[data-main]");
    let x0 = 0, y0 = 0;
    main.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    main.addEventListener("touchend", (e) => {
      const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) setView(state.view + (dx < 0 ? 1 : -1));
    });

    // Barra fixa no celular: aparece quando o botão principal sai da tela
    const sticky = $("[data-sticky]");
    const mainBtn = $(".pdp-buy");
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([en]) => {
        sticky.classList.toggle("is-visible", !en.isIntersecting && en.boundingClientRect.top < 0);
      }).observe(mainBtn);
    }
  }

  /* ---------- Animações de entrada ---------- */
  function initReveal() {
    const items = $$("[data-reveal]");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-visible")); return;
    }
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("is-visible"); io.unobserve(en.target); }
    }), { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    items.forEach((el) => io.observe(el));
  }

  applyConfig();
  initHeader();
  renderGallery();
  renderInfo();
  renderTabs();
  renderRelated();
  bind();
  syncFav();
  updateOrder();
  initReveal();
})();
