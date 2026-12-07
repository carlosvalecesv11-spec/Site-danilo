/**
 * ESSENZA — Interações do site.
 */
(function () {
  "use strict";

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
          <h3 class="product-card__name"><button type="button" data-open="${p.id}">${escapeHTML(p.name)}</button></h3>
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
   * Modal de produto + pedido no WhatsApp
   * ------------------------------------------------------------ */
  const modal = { el: null, content: null, product: null, color: null, size: null, lastFocus: null };

  function orderMessage() {
    const p = modal.product;
    return [
      "Olá! Tenho interesse nesta peça da Essenza:",
      "",
      `*${p.name}*`,
      `Cor: ${modal.color.name}`,
      `Tamanho: ${modal.size}`,
      `Preço: ${fmt(p.price)}`,
      "",
      "Ainda está disponível?"
    ].join("\n");
  }

  function renderModal() {
    const p = modal.product;
    modal.content.innerHTML = `
      <div class="modal__media" style="--tint:${modal.color.hex}" data-modal-media>${mediaHTML(p, modal.color.hex)}</div>
      <div class="modal__body">
        <p class="eyebrow">${escapeHTML(categoryName(p.category))}${p.badge ? ` · ${escapeHTML(p.badge)}` : ""}</p>
        <h2 class="modal__title" id="modal-title">${escapeHTML(p.name)}</h2>
        <p class="modal__price">${p.oldPrice ? `<s>${fmt(p.oldPrice)}</s>` : ""}${fmt(p.price)}</p>
        <p class="modal__installments">ou ${CONFIG.installments}x de ${fmt(p.price / CONFIG.installments)} sem juros</p>
        <p class="modal__desc">${escapeHTML(p.description)}</p>

        <fieldset class="option">
          <legend>Cor: <strong data-color-label>${escapeHTML(modal.color.name)}</strong></legend>
          <div class="option__list">
            ${p.colors.map((c, i) => `
              <label class="color-opt" title="${escapeHTML(c.name)}">
                <input type="radio" name="cor" value="${i}" ${c === modal.color ? "checked" : ""}>
                <span style="--c:${c.hex}"></span><span class="sr-only">${escapeHTML(c.name)}</span>
              </label>`).join("")}
          </div>
        </fieldset>

        <fieldset class="option">
          <legend>Tamanho${modal.size ? `: <strong>${escapeHTML(modal.size)}</strong>` : ""}</legend>
          <div class="option__list">
            ${p.sizes.map((s) => `
              <label class="size-opt">
                <input type="radio" name="tamanho" value="${escapeHTML(s)}" ${s === modal.size ? "checked" : ""}>
                <span>${escapeHTML(s)}</span>
              </label>`).join("")}
          </div>
          <p class="option__hint" data-size-hint role="alert"></p>
        </fieldset>

        <a class="btn btn--gold btn--block btn--wa" href="#" target="_blank" rel="noopener" data-order>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21c5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2Zm0 18.15a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24 4.54 0 8.24 3.7 8.24 8.24 0 4.55-3.7 8.24-8.25 8.24Zm4.52-6.17c-.25-.12-1.47-.72-1.7-.81-.23-.08-.39-.12-.56.13-.16.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.13-.15.17-.25.25-.42.08-.16.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.23.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.15-1.18-.06-.1-.22-.16-.47-.28Z"/></svg>
          Pedir no WhatsApp
        </a>

        <ul class="modal__details">
          ${p.details.map((d) => `<li>${escapeHTML(d)}</li>`).join("")}
        </ul>
        <p class="modal__note">Envio para todo o Brasil · Trocas facilitadas · Atendimento humano</p>
      </div>`;
    updateOrderLink();
  }

  function updateOrderLink() {
    const btn = $("[data-order]", modal.content);
    btn.href = modal.size ? waLink(orderMessage()) : "#";
    btn.classList.toggle("is-disabled", !modal.size);
  }

  function openModal(id, opener) {
    const p = PRODUCTS.find((x) => x.id === id);
    if (!p) return;
    modal.product = p;
    modal.color = p.colors[0];
    modal.size = p.sizes.length === 1 ? p.sizes[0] : null;
    modal.lastFocus = opener || document.activeElement;
    renderModal();

    modal.el.hidden = false;
    document.body.classList.add("modal-open");
    requestAnimationFrame(() => modal.el.classList.add("is-open"));
    $(".modal__dialog", modal.el).focus();
    history.replaceState(null, "", `#peca-${p.id}`);
  }

  function closeModal() {
    if (modal.el.hidden) return;
    modal.el.classList.remove("is-open");
    document.body.classList.remove("modal-open");
    const done = () => { modal.el.hidden = true; };
    if (reduceMotion.matches) done(); else setTimeout(done, 350);
    history.replaceState(null, "", location.pathname + location.search);
    if (modal.lastFocus && modal.lastFocus.focus) modal.lastFocus.focus({ preventScroll: true });
  }

  function initModal() {
    modal.el = $("[data-modal]");
    modal.content = $("[data-modal-content]");

    // Abrir: clique em qualquer lugar do card
    document.addEventListener("click", (e) => {
      const card = e.target.closest(".product-card");
      if (!card) return;
      openModal(card.dataset.product, $("[data-open]", card));
    });

    modal.el.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) closeModal(); });

    modal.content.addEventListener("change", (e) => {
      const input = e.target;
      if (input.name === "cor") {
        modal.color = modal.product.colors[Number(input.value)];
        $("[data-color-label]", modal.content).textContent = modal.color.name;
        const media = $("[data-modal-media]", modal.content);
        media.style.setProperty("--tint", modal.color.hex);
        if (!modal.product.image) media.innerHTML = mediaHTML(modal.product, modal.color.hex);
      }
      if (input.name === "tamanho") {
        modal.size = input.value;
        input.closest("fieldset").querySelector("legend").innerHTML = `Tamanho: <strong>${escapeHTML(modal.size)}</strong>`;
        $("[data-size-hint]", modal.content).textContent = "";
      }
      updateOrderLink();
    });

    modal.content.addEventListener("click", (e) => {
      const order = e.target.closest("[data-order]");
      if (order && !modal.size) {
        e.preventDefault();
        const hint = $("[data-size-hint]", modal.content);
        hint.textContent = "Escolha um tamanho para continuar.";
        const list = hint.previousElementSibling;
        list.classList.remove("shake"); void list.offsetWidth; list.classList.add("shake");
        $("input[name=tamanho]", modal.content).focus();
      }
    });

    document.addEventListener("keydown", (e) => {
      if (modal.el.hidden) return;
      if (e.key === "Escape") closeModal();
      if (e.key === "Tab") trapFocus(e);
    });

    // Link direto para uma peça: site.com/#peca-polo-essenza
    const match = location.hash.match(/^#peca-(.+)$/);
    if (match) openModal(decodeURIComponent(match[1]));
  }

  function trapFocus(e) {
    const focusables = $$('a[href], button, input, [tabindex]:not([tabindex="-1"])', modal.el)
      .filter((el) => !el.disabled && el.offsetParent !== null);
    if (!focusables.length) return;
    // Radios do mesmo grupo: só o marcado (ou o primeiro) entra no Tab
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && (document.activeElement === first || document.activeElement === $(".modal__dialog", modal.el))) {
      e.preventDefault(); last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault(); first.focus();
    }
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
  initModal();
  initVip();
  initReveal();
})();
