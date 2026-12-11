/**
 * ESSENZA — Interações do site.
 */
(function () {
  "use strict";
  if (window.ESSENZA_SUSPENDED) return; // site suspenso pelo painel

  const CONFIG = window.CONFIG || {};
  const PRODUCTS = window.PRODUCTS || [];
  const CATEGORIES = window.CATEGORIES || [];
  const ACC_TYPES = window.ACCESSORY_TYPES || [];

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const money = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
  const fmt = (v) => money.format(v);
  const escapeHTML = (s) => String(s).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));

  const categoryName = (id) => (CATEGORIES.find((c) => c.id === id) || {}).name || "";
  const waLink = (text) => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`;

  /* ------------------------------------------------------------
   * Configurações: links de WhatsApp / Instagram / textos
   * ------------------------------------------------------------ */
  function applyConfig() {
    $$("[data-wa]").forEach((a) => {
      a.href = waLink(CONFIG.whatsappGreeting || "Olá!");
      a.target = "_blank";
      a.rel = "noopener";
    });
    $$("[data-ig]").forEach((a) => (a.href = `https://instagram.com/${CONFIG.instagram}`));
    $$("[data-ig-label]").forEach((el) => (el.textContent = `@${CONFIG.instagram}`));
    $$("[data-hours]").forEach((el) => (el.textContent = CONFIG.hours || ""));
    $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));
    $$("[data-wa-label]").forEach((el) => (el.textContent = formatPhone(CONFIG.whatsapp)));
  }

  function formatPhone(num) {
    const d = String(num || "").replace(/\D/g, "").replace(/^55/, "");
    if (d.length < 10) return "";
    return `(${d.slice(0, 2)}) ${d.slice(2, d.length - 4)}-${d.slice(-4)}`;
  }

  /* ------------------------------------------------------------
   * Header: estado ao rolar + menu mobile
   * ------------------------------------------------------------ */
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
      toggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    };
    toggle.addEventListener("click", () => setOpen(!document.body.classList.contains("menu-open")));
    menu.addEventListener("click", (e) => { if (e.target.closest("a")) setOpen(false); });
    // clique no fundo escurecido (pseudo-elemento do header) fecha o menu
    header.addEventListener("click", (e) => { if (e.target === header) setOpen(false); });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && document.body.classList.contains("menu-open")) { setOpen(false); toggle.focus(); }
    });
    window.matchMedia("(min-width: 960px)").addEventListener("change", () => setOpen(false));

    // Link ativo conforme a seção visível
    const links = $$(".nav__list a");
    const sections = links.map((a) => $(a.getAttribute("href"))).filter(Boolean);
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          links.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === `#${entry.target.id}`));
        });
      }, { rootMargin: "-45% 0px -50% 0px" });
      sections.forEach((s) => io.observe(s));
    }
  }

  /* ------------------------------------------------------------
   * Hero slideshow (troca automática + Ken Burns + progresso)
   * A troca é disparada pelo fim da animação da barra de progresso,
   * então pausar a barra (hover / aba oculta) pausa o slideshow.
   * ------------------------------------------------------------ */
  function initHero() {
    const hero = $("[data-hero]");
    if (!hero) return;
    const slides = $$(".hero__slide", hero);
    const dots = $$(".hero__dot", hero);
    const current = $("[data-hero-current]", hero);
    let index = 0;

    hero.style.setProperty("--hero-duration", `${CONFIG.heroInterval || 5500}ms`);

    function go(next) {
      if (next === index) return;
      const prev = slides[index];
      prev.classList.remove("is-active");
      prev.classList.add("is-leaving");
      setTimeout(() => prev.classList.remove("is-leaving"), 1400);
      dots[index].classList.remove("is-active");
      dots[index].setAttribute("aria-selected", "false");

      index = (next + slides.length) % slides.length;
      slides[index].classList.add("is-active");
      // reinicia a barra de progresso
      const dot = dots[index];
      dot.classList.remove("is-active");
      void dot.offsetWidth;
      dot.classList.add("is-active");
      dot.setAttribute("aria-selected", "true");
      current.textContent = String(index + 1).padStart(2, "0");
    }

    dots.forEach((dot, i) => {
      dot.addEventListener("click", () => go(i));
      $(".hero__dot-fill", dot).addEventListener("animationend", () => {
        if (dot.classList.contains("is-active")) go(index + 1);
      });
    });
    $("[data-hero-prev]", hero).addEventListener("click", () => go(index - 1));
    $("[data-hero-next]", hero).addEventListener("click", () => go(index + 1));

    // Pausa ao passar o mouse e quando a aba está oculta
    hero.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") hero.classList.add("is-paused"); });
    hero.addEventListener("pointerleave", () => hero.classList.remove("is-paused"));
    document.addEventListener("visibilitychange", () => hero.classList.toggle("is-hidden-tab", document.hidden));

    // Pausa quando o hero sai da tela
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([e]) => hero.classList.toggle("is-offscreen", !e.isIntersecting)).observe(hero);
    }

    // Swipe no celular
    let startX = 0, startY = 0;
    hero.addEventListener("touchstart", (e) => { startX = e.touches[0].clientX; startY = e.touches[0].clientY; }, { passive: true });
    hero.addEventListener("touchend", (e) => {
      const dx = e.changedTouches[0].clientX - startX;
      const dy = e.changedTouches[0].clientY - startY;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) go(index + (dx < 0 ? 1 : -1));
    });

    // Teclado
    hero.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") go(index + 1);
      if (e.key === "ArrowLeft") go(index - 1);
    });
  }

  /* ------------------------------------------------------------
   * Componentes de produto
   * ------------------------------------------------------------ */
  function mediaHTML(p, color) {
    if (p.image) {
      return `<img src="${escapeHTML(p.image)}" alt="${escapeHTML(p.name)}" loading="lazy">`;
    }
    return window.pieceArt(p.type, color || p.colors[0].hex);
  }

  function cardHTML(p) {
    const isNew = p.tags.includes("novo");
    const badge = p.badge || (isNew ? "Novo" : "");
    const tint = p.colors[0].hex;
    return `
      <article class="product-card" data-product="${p.id}">
        <div class="product-card__media" style="--tint:${tint}">
          ${badge ? `<span class="badge">${escapeHTML(badge)}</span>` : ""}
          ${mediaHTML(p)}
          <span class="product-card__quick" aria-hidden="true">Ver detalhes</span>
        </div>
        <div class="product-card__info">
          <p class="product-card__cat">${escapeHTML(categoryName(p.category))}</p>
          <h3 class="product-card__name"><a href="produto.html?id=${encodeURIComponent(p.id)}">${escapeHTML(p.name)}</a></h3>
          <p class="product-card__price">
            ${p.oldPrice ? `<s>${fmt(p.oldPrice)}</s>` : ""}${fmt(p.price)}
            <span>ou ${CONFIG.installments}x de ${fmt(p.price / CONFIG.installments)}</span>
          </p>
          <ul class="swatches" aria-label="Cores disponíveis">
            ${p.colors.map((c) => `<li style="--c:${c.hex}" title="${escapeHTML(c.name)}"><span class="sr-only">${escapeHTML(c.name)}</span></li>`).join("")}
          </ul>
        </div>
      </article>`;
  }

  // Ao trocar o conteúdo de uma grade, anima os cards em cascata.
  function animateCards(container) {
    $$(".product-card", container).forEach((card, i) => {
      card.style.setProperty("--i", i % 8);
      card.classList.add("is-entering");
    });
  }

  /* ---------- Categorias ---------- */
  function renderCategories() {
    const wrap = $("[data-categories]");
    wrap.innerHTML = CATEGORIES.map((c, i) => {
      const count = PRODUCTS.filter((p) => p.category === c.id).length;
      return `
        <a class="category" href="#colecao" data-filter-link="${c.id}" data-reveal style="--delay:${i * 0.08}s">
          <span class="category__art">${window.pieceArt(c.art, c.color)}</span>
          <span class="category__body">
            <span class="category__name">${escapeHTML(c.name)}</span>
            <span class="category__meta">${count} ${count === 1 ? "peça" : "peças"}</span>
            <span class="link-more">Ver peças</span>
          </span>
        </a>`;
    }).join("");

    $("[data-footer-cats]").innerHTML = CATEGORIES
      .map((c) => `<li><a href="#colecao" data-filter-link="${c.id}">${escapeHTML(c.name)}</a></li>`)
      .join("");
  }

  /* ---------- Catálogo / lançamentos ---------- */
  const catalog = { filter: "todos", expanded: false };

  function sortedCatalog() {
    // Lançamentos primeiro, mantendo a ordem do arquivo de dados
    return PRODUCTS.slice().sort((a, b) => (b.tags.includes("novo") ? 1 : 0) - (a.tags.includes("novo") ? 1 : 0));
  }

  function renderFilters() {
    const filters = [{ id: "todos", name: "Todos" }, ...CATEGORIES.map((c) => ({ id: c.id, name: c.short || c.name }))];
    $("[data-filters]").innerHTML = filters
      .map((f) => `<button type="button" class="chip" data-filter="${f.id}" aria-pressed="${f.id === catalog.filter}">${escapeHTML(f.name)}</button>`)
      .join("");
  }

  function renderCatalog() {
    const grid = $("[data-catalog]");
    const more = $("[data-catalog-more]");
    const list = sortedCatalog().filter((p) => catalog.filter === "todos" || p.category === catalog.filter);
    const limit = CONFIG.catalogInitial || 8;
    const visible = catalog.expanded || catalog.filter !== "todos" ? list : list.slice(0, limit);

    grid.innerHTML = visible.map(cardHTML).join("");
    animateCards(grid);

    const hiddenCount = list.length - visible.length;
    more.hidden = hiddenCount <= 0;
    more.textContent = `Ver todas as peças (${list.length})`;

    $$("[data-filter]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.filter === catalog.filter)));
  }

  function setFilter(id) {
    catalog.filter = CATEGORIES.some((c) => c.id === id) ? id : "todos";
    renderCatalog();
  }

  function initCatalog() {
    // Vindo de outra página (ex.: produto.html): index.html?categoria=polos#colecao
    const fromUrl = new URLSearchParams(location.search).get("categoria");
    if (fromUrl) catalog.filter = CATEGORIES.some((c) => c.id === fromUrl) ? fromUrl : "todos";
    renderFilters();
    renderCatalog();
    $("[data-filters]").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-filter]");
      if (btn) setFilter(btn.dataset.filter);
    });
    $("[data-catalog-more]").addEventListener("click", () => {
      catalog.expanded = true;
      renderCatalog();
    });
    // Links de categoria (cards, rodapé, banner) aplicam o filtro
    document.addEventListener("click", (e) => {
      const link = e.target.closest("[data-filter-link]");
      if (link) setFilter(link.dataset.filterLink);
    });
  }

  /* ---------- Mais vendidos (carrossel) ---------- */
  function initBestsellers() {
    const track = $("[data-bestsellers]");
    track.innerHTML = PRODUCTS.filter((p) => p.tags.includes("mais-vendido")).map(cardHTML).join("");
    const step = () => {
      const card = $(".product-card", track);
      return card ? card.getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap || 0) : 300;
    };
    const behavior = () => (reduceMotion.matches ? "auto" : "smooth");
    $("[data-carousel-prev]").addEventListener("click", () => track.scrollBy({ left: -step(), behavior: behavior() }));
    $("[data-carousel-next]").addEventListener("click", () => track.scrollBy({ left: step(), behavior: behavior() }));
  }

  /* ---------- Acessórios ---------- */
  function initAccessories() {
    const tabs = $("[data-acc-tabs]");
    const grid = $("[data-acc-grid]");
    const accessories = PRODUCTS.filter((p) => p.category === "acessorios");
    const tints = { relogio: "#141414", pulseira: "#5A3A22", cinto: "#141414" };
    let active = "todos";

    tabs.innerHTML = ACC_TYPES.map((t, i) => {
      const items = accessories.filter((p) => p.subcategory === t.id);
      const from = Math.min(...items.map((p) => p.price));
      return `
        <button type="button" class="acc-card" data-acc="${t.id}" aria-pressed="false" data-reveal style="--delay:${i * 0.1}s">
          <span class="acc-card__art">${window.pieceArt(t.id, tints[t.id])}</span>
          <span class="acc-card__body">
            <span class="acc-card__name">${escapeHTML(t.name)}</span>
            <span class="acc-card__meta">a partir de ${fmt(from)}</span>
          </span>
        </button>`;
    }).join("");

    const render = () => {
      const list = accessories.filter((p) => active === "todos" || p.subcategory === active);
      grid.innerHTML = list.map(cardHTML).join("");
      animateCards(grid);
      $$("[data-acc]", tabs).forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.acc === active)));
    };
    tabs.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-acc]");
      if (!btn) return;
      active = active === btn.dataset.acc ? "todos" : btn.dataset.acc;
      render();
    });
    render();
  }

  /* ------------------------------------------------------------
   * Produto: cada card leva para produto.html?id=...
   * (o link do nome cobre o card inteiro). Links antigos #peca-ID
   * são redirecionados para a página da peça.
   * ------------------------------------------------------------ */
  function initProductLinks() {
    const match = location.hash.match(/^#peca-(.+)$/);
    if (match) location.replace(`produto.html?id=${match[1]}`);
  }

  /* ------------------------------------------------------------
   * Guia: ilustrações
   * ------------------------------------------------------------ */
  function renderGuideArt() {
    $$("[data-art]").forEach((el) => (el.innerHTML = window.pieceArt(el.dataset.art, el.dataset.artColor)));
  }

  /* ------------------------------------------------------------
   * Lista VIP → WhatsApp
   * ------------------------------------------------------------ */
  function initVip() {
    const form = $("[data-vip-form]");
    const phone = $("#vip-phone", form);
    const msg = $("[data-vip-msg]", form);

    phone.addEventListener("input", () => {
      const d = phone.value.replace(/\D/g, "").slice(0, 11);
      let out = d;
      if (d.length > 2) out = `(${d.slice(0, 2)}) ${d.slice(2)}`;
      if (d.length > 7) out = `(${d.slice(0, 2)}) ${d.slice(2, d.length - 4)}-${d.slice(-4)}`;
      phone.value = out;
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = form.nome.value.trim();
      const digits = phone.value.replace(/\D/g, "");
      form.classList.remove("has-error");
      if (name.length < 2) return fail("Informe seu nome.", form.nome);
      if (digits.length < 10) return fail("Informe um WhatsApp válido com DDD.", phone);

      if (window.EssenzaStore) window.EssenzaStore.addLead({ name, phone: phone.value });
      const text = `Olá! Quero entrar para a lista VIP da Essenza.\nNome: ${name}\nWhatsApp: ${phone.value}`;
      window.open(waLink(text), "_blank", "noopener");
      msg.textContent = `Obrigado, ${name.split(" ")[0]}! Finalize o envio da mensagem no WhatsApp.`;
      form.reset();
    });

    function fail(text, field) {
      msg.textContent = text;
      form.classList.add("has-error");
      field.focus();
    }
  }

  /* ------------------------------------------------------------
   * Animações de entrada ao rolar
   * ------------------------------------------------------------ */
  function initReveal() {
    const items = $$("[data-reveal]");
    if (reduceMotion.matches || !("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    items.forEach((el) => io.observe(el));
  }

  /* ------------------------------------------------------------ */
  applyConfig();
  initHeader();
  initHero();
  renderCategories();
  initCatalog();
  initBestsellers();
  initAccessories();
  renderGuideArt();
  initProductLinks();
  initVip();
  initReveal();
})();
