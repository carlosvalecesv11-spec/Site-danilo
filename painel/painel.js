/**
 * ESSENZA — Painel da loja
 *
 * Telas: Início, Pedidos, Produtos, Categorias, Cupons, Clientes (lista VIP),
 * Barra de anúncios, Assistente virtual, Configurações e Administração
 * (só para o desenvolvedor: site no ar/suspenso e controle das parcelas).
 *
 * Os dados vêm de js/store.js. Em modo demonstração ficam no navegador.
 */
(function () {
  "use strict";

  const S = window.EssenzaStore;
  let data = S.load();
  const app = document.getElementById("app");
  const ASSISTANT_ORIGINAL = JSON.parse(JSON.stringify((window.ASSISTANT && window.ASSISTANT.faqs) || []));

  /* ==========================================================================
     Utilidades
     ========================================================================== */
  const money = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
  const fmt = (v) => money.format(Number(v) || 0);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const todayISO = () => new Date().toISOString().slice(0, 10);
  const num = (v) => { const n = parseFloat(String(v).replace(/\./g, "").replace(",", ".")); return isNaN(n) ? 0 : n; };
  const numStr = (v) => (v || v === 0 ? String(v).replace(".", ",") : "");
  const digits = (s) => String(s || "").replace(/\D/g, "");
  const waNumber = (phone) => { const d = digits(phone); return d.length <= 11 ? "55" + d : d; };
  const initials = (name) => String(name || "?").split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  const catName = (id) => (data.categories.find((c) => c.id === id) || {}).name || "Sem categoria";

  function dateLabel(iso, withTime = true) {
    if (!iso) return "—";
    const d = new Date(iso);
    const t = d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const day = new Date(d); day.setHours(0, 0, 0, 0);
    const diff = Math.round((today - day) / 864e5);
    if (diff === 0) return withTime ? `Hoje, ${t}` : "Hoje";
    if (diff === 1) return withTime ? `Ontem, ${t}` : "Ontem";
    return d.toLocaleDateString("pt-BR") + (withTime ? `, ${t}` : "");
  }
  const dateBR = (iso) => (iso ? iso.split("-").reverse().join("/") : "—");
  const daysBetween = (aISO, bISO) => Math.round((new Date(bISO + "T12:00") - new Date(aISO + "T12:00")) / 864e5);

  function save(message) {
    const ok = S.save(data);
    if (!ok) toast("Sem espaço para salvar. Use fotos menores ou apague algumas.", true);
    else if (message) toast(message);
    updateCounts();
    return ok;
  }

  /* ---------- Ícones ---------- */
  const ICONS = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>',
    bag: '<path d="M5 8h14l-1 13H6Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
    tag: '<path d="M3 12V4h8l10 10-8 8Z"/><circle cx="7.5" cy="8.5" r="1.5"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    ticket: '<path d="M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4Z"/><path d="M10 7v2M10 11v2M10 15v2"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7"/><path d="M18 14a6 6 0 0 1 3.5 6"/>',
    megaphone: '<path d="M3 10v4h4l8 5V5L7 10Z"/><path d="M18.5 8.5a5 5 0 0 1 0 7"/>',
    chat: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4V16A2.5 2.5 0 0 1 4 13.5Z"/><path d="M8.5 8.5h7M8.5 11.5h4.5"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/>',
    shield: '<path d="M12 3 4 6v6c0 4.4 3.4 8 8 9 4.6-1 8-4.6 8-9V6Z"/><path d="m9 12 2 2 4-4"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    external: '<path d="M14 4h6v6"/><path d="M20 4 10 14"/><path d="M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    back: '<path d="m15 18-6-6 6-6"/>',
    trash: '<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 13h10l1-13"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
    up: '<path d="m6 15 6-6 6 6"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>',
    upload: '<path d="M12 16V4"/><path d="m7 9 5-5 5 5"/><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/>',
    check: '<path d="m5 12 5 5 9-10"/>',
    alert: '<path d="M12 3 2 20h20Z"/><path d="M12 10v4M12 17v.01"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8v.01"/>',
    download: '<path d="M12 4v12"/><path d="m7 11 5 5 5-5"/><path d="M4 20h16"/>',
    logout: '<path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4"/><path d="M10 17l5-5-5-5"/><path d="M15 12H3"/>',
    money: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 10v4M18 10v4"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    phone: '<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/>',
    lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    wa: '<path fill="currentColor" stroke="none" d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21c5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2Zm0 18.15a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24 4.54 0 8.24 3.7 8.24 8.24 0 4.55-3.7 8.24-8.25 8.24Zm4.52-6.17c-.25-.12-1.47-.72-1.7-.81-.23-.08-.39-.12-.56.13-.16.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.13-.15.17-.25.25-.42.08-.16.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.23.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.15-1.18-.06-.1-.22-.16-.47-.28Z"/>'
  };
  const I = (name) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ""}</svg>`;

  /* ---------- Aviso rápido ---------- */
  function toast(text, error = false) {
    const zone = $("[data-toasts]");
    const el = document.createElement("div");
    el.className = "toast" + (error ? " toast--error" : "");
    el.innerHTML = `${I(error ? "alert" : "check")}<span>${esc(text)}</span>`;
    zone.appendChild(el);
    setTimeout(() => el.remove(), error ? 5000 : 2600);
  }

  /* ---------- Confirmação ---------- */
  function confirmBox({ title, text, ok = "Confirmar", danger = false }) {
    return new Promise((resolve) => {
      const dlg = document.createElement("dialog");
      dlg.className = "modal";
      dlg.innerHTML = `
        <div class="modal__body"><h2>${esc(title)}</h2><p>${esc(text)}</p></div>
        <div class="modal__foot">
          <button type="button" class="btn btn--secondary" value="no">Cancelar</button>
          <button type="button" class="btn ${danger ? "btn--danger" : "btn--primary"}" value="yes">${esc(ok)}</button>
        </div>`;
      document.body.appendChild(dlg);
      dlg.addEventListener("click", (e) => {
        const b = e.target.closest("button[value]");
        if (b) dlg.close(b.value);
        else if (e.target === dlg) dlg.close("no");
      });
      dlg.addEventListener("close", () => { resolve(dlg.returnValue === "yes"); dlg.remove(); });
      dlg.showModal();
      $(".btn--secondary", dlg).focus();
    });
  }

  /* ---------- Miniatura da peça ---------- */
  function thumb(p, size = "") {
    const photo = p.images && p.images[0];
    const tint = (p.colors && p.colors[0] && p.colors[0].hex) || "#ccc";
    const inner = photo ? `<img src="${esc(photo)}" alt="">` : (window.pieceArt ? window.pieceArt(p.type, tint) : "");
    return `<span class="thumb ${size}" style="--tint:${esc(tint)}">${inner}</span>`;
  }

  /* ==========================================================================
     Acesso
     ========================================================================== */
  const SESSION = "essenza-painel-sessao";
  let role = localStorage.getItem(SESSION);
  if (role && !data.users[role]) role = null;

  function renderLogin() {
    document.title = "Entrar · Painel Essenza";
    app.innerHTML = `
      <main class="login">
        <form class="card login__card" data-login novalidate>
          <div class="login__brand">
            <img src="icones/icone-192.png" alt="">
            <h1>ESSENZA</h1>
            <p>Painel da loja</p>
          </div>
          <div class="form">
            <div class="field">
              <label for="lg-user">Usuário</label>
              <input class="input" id="lg-user" name="user" autocomplete="username" autocapitalize="none" value="loja" required>
            </div>
            <div class="field">
              <label for="lg-pass">Senha</label>
              <input class="input" id="lg-pass" name="pass" type="password" autocomplete="current-password" required>
              <p class="field__error" data-login-error role="alert"></p>
            </div>
            <button class="btn btn--primary" type="submit">Entrar</button>
          </div>
          <p class="login__demo">Demonstração: usuário <code>loja</code> e senha <code>${esc(data.users.loja.password === "essenza123" ? "essenza123" : "a que você definiu")}</code>.</p>
        </form>
      </main>`;
    $("[data-login]").addEventListener("submit", (e) => {
      e.preventDefault();
      const f = e.target;
      const user = f.user.value.trim().toLowerCase();
      const u = data.users[user];
      if (!u || u.password !== f.pass.value) {
        $("[data-login-error]").textContent = "Usuário ou senha incorretos.";
        f.pass.select();
        return;
      }
      role = user;
      localStorage.setItem(SESSION, role);
      shellRendered = false;
      if (!location.hash || location.hash === "#/") location.hash = "#/inicio";
      route();
    });
    setTimeout(() => $("#lg-pass").focus(), 50);
  }

  function logout() {
    localStorage.removeItem(SESSION);
    role = null; shellRendered = false;
    route();
  }

  /* ==========================================================================
     Estrutura (topo, menu lateral, barra inferior no celular)
     ========================================================================== */
  const NAV = [
    { id: "inicio", label: "Início", icon: "home" },
    { id: "pedidos", label: "Pedidos", icon: "bag", count: () => data.orders.filter((o) => o.status === "novo").length },
    { id: "produtos", label: "Produtos", icon: "tag" },
    { id: "categorias", label: "Categorias", icon: "grid" },
    { group: "Marketing" },
    { id: "cupons", label: "Cupons", icon: "ticket" },
    { id: "clientes", label: "Clientes (Lista VIP)", icon: "users" },
    { group: "Loja online" },
    { id: "loja", label: "Barra de anúncios", icon: "megaphone" },
    { id: "assistente", label: "Assistente virtual", icon: "chat" },
    { id: "configuracoes", label: "Configurações", icon: "gear" },
    { group: "Desenvolvedor", admin: true },
    { id: "admin", label: "Administração", icon: "shield", admin: true }
  ];
  const TABS = ["inicio", "pedidos", "produtos", "cupons"];

  let shellRendered = false;
  function renderShell() {
    const user = data.users[role];
    app.innerHTML = `
      <header class="topbar">
        <button class="btn btn--ghost btn--icon only-mobile" type="button" data-menu aria-label="Abrir menu">${I("menu")}</button>
        <a class="brand" href="#/inicio">
          <span class="brand__mark"><img src="icones/icone-192.png" alt=""></span>
          <span class="brand__name">ESSENZA</span>
          <span class="brand__tag">${role === "admin" ? "Administrador" : "Painel"}</span>
        </a>
        <span class="topbar__spacer"></span>
        <a class="topbar__btn" href="../index.html" target="_blank" rel="noopener">${I("external")}<span>Ver minha loja</span></a>
        <button class="topbar__btn" type="button" data-logout title="Sair">${I("logout")}<span>Sair</span></button>
        <span class="avatar" title="${esc(user.name)}">${esc(initials(user.name))}</span>
      </header>
      <nav class="sidebar" data-sidebar aria-label="Menu do painel">
        ${NAV.filter((n) => !n.admin || role === "admin").map((n) => n.group
          ? `<p class="nav__label">${esc(n.group)}</p>`
          : `<a class="nav__link ${n.admin ? "nav__link--admin" : ""}" href="#/${n.id}" data-nav="${n.id}">${I(n.icon)}<span>${esc(n.label)}</span>${n.count ? `<span class="nav__count" data-count="${n.id}" hidden></span>` : ""}</a>`).join("")}
        <div class="sidebar__foot">
          <strong>Modo demonstração</strong><br>Os dados ficam salvos neste navegador.
        </div>
      </nav>
      <div class="scrim" data-scrim></div>
      <main class="main" id="conteudo"><div class="page" data-page></div></main>
      <nav class="tabbar" aria-label="Atalhos">
        ${TABS.map((id) => { const n = NAV.find((x) => x.id === id); return `<a href="#/${id}" data-nav="${id}">${I(n.icon)}<span>${esc(n.label.split(" ")[0])}</span>${n.count ? `<span class="nav__count" data-count="${id}" hidden></span>` : ""}</a>`; }).join("")}
        <button type="button" data-menu>${I("menu")}<span>Menu</span></button>
      </nav>`;
    const side = $("[data-sidebar]"), scrim = $("[data-scrim]");
    const setMenu = (open) => { side.classList.toggle("is-open", open); scrim.classList.toggle("is-open", open); };
    $$("[data-menu]").forEach((b) => b.addEventListener("click", () => setMenu(true)));
    scrim.addEventListener("click", () => setMenu(false));
    side.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
    $("[data-logout]").addEventListener("click", async () => {
      if (await confirmBox({ title: "Sair do painel?", text: "Você vai precisar da senha para entrar de novo.", ok: "Sair" })) logout();
    });
    shellRendered = true;
    updateCounts();
  }

  function updateCounts() {
    NAV.filter((n) => n.count).forEach((n) => {
      const c = n.count();
      $$(`[data-count="${n.id}"]`).forEach((el) => { el.textContent = c; el.hidden = !c; });
    });
  }

  /* ==========================================================================
     Rotas
     ========================================================================== */
  const PAGES = {
    inicio: pageHome, pedidos: pageOrders, produtos: pageProducts, categorias: pageCategories,
    cupons: pageCoupons, clientes: pageClients, loja: pageAnnouncements, assistente: pageAssistant,
    configuracoes: pageSettings, admin: pageAdmin
  };

  function route() {
    data = S.load();
    if (!role) return renderLogin();
    if (!shellRendered) renderShell();
    const parts = location.hash.replace(/^#\/?/, "").split("/").map(decodeURIComponent);
    let [name, param] = parts;
    if (!PAGES[name] || (name === "admin" && role !== "admin")) { name = "inicio"; param = null; }
    $$("[data-nav]").forEach((a) => {
      const on = a.dataset.nav === name;
      a.classList.toggle("is-active", on);
      if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    let page;
    if (name === "produtos" && param) page = pageProductEdit(param);
    else if (name === "cupons" && param) page = pageCouponEdit(param);
    else page = PAGES[name]();
    // Container novo a cada tela: os eventos da tela anterior não se acumulam
    const old = $("[data-page]");
    const root = document.createElement("div");
    root.setAttribute("data-page", "");
    root.className = "page" + (page.narrow ? " page--narrow" : "");
    root.innerHTML = page.html;
    old.replaceWith(root);
    document.title = `${page.title} · Painel Essenza`;
    if (page.mount) page.mount(root);
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", route);

  // Linha de tabela clicável
  document.addEventListener("click", (e) => {
    const row = e.target.closest("tr[data-href]");
    if (row && !e.target.closest("a, button, input, select, label")) location.hash = row.dataset.href;
  });

  const pageHead = (title, sub = "", actions = "", back = "") => `
    ${back ? `<a class="back" href="${back}">${I("back")} Voltar</a>` : ""}
    <div class="page-head">
      <div class="page-head__text"><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ""}</div>
      ${actions ? `<div class="page-head__actions">${actions}</div>` : ""}
    </div>`;
  const switchHTML = (name, checked, title, sub = "", extra = "") => `
    <label class="switch ${extra}">
      <input type="checkbox" name="${name}" ${checked ? "checked" : ""}>
      <span class="switch__track"></span>
      ${title ? `<span class="switch__text"><strong>${title}</strong>${sub ? `<span>${sub}</span>` : ""}</span>` : `<span class="sr-only">${esc(name)}</span>`}
    </label>`;

  /* ==========================================================================
     Início
     ========================================================================== */
  const STATUS = {
    novo: { label: "Novo", cls: "pill--blue" },
    conversa: { label: "Em conversa", cls: "pill--amber" },
    pago: { label: "Pago", cls: "pill--green" },
    enviado: { label: "Enviado", cls: "pill--gray" },
    cancelado: { label: "Cancelado", cls: "pill--red" }
  };

  function pageHome() {
    const since = Date.now() - 30 * 864e5;
    const recent = data.orders.filter((o) => new Date(o.date) >= since && o.status !== "cancelado");
    const value = recent.reduce((s, o) => s + (o.total || 0), 0);
    const visible = data.products.filter((p) => p.visible !== false);
    const hidden = data.products.length - visible.length;
    const leads30 = data.leads.filter((l) => new Date(l.date) >= since).length;
    const user = data.users.loja;

    // Pedidos por dia (últimos 7 dias)
    const days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (6 - i));
      const next = new Date(d); next.setDate(d.getDate() + 1);
      const list = data.orders.filter((o) => { const t = new Date(o.date); return t >= d && t < next && o.status !== "cancelado"; });
      return { label: d.toLocaleDateString("pt-BR", { weekday: "short" }).replace(".", ""), count: list.length, value: list.reduce((s, o) => s + o.total, 0) };
    });
    const max = Math.max(1, ...days.map((d) => d.count));
    const chart = `
      <svg viewBox="0 0 700 190" role="img" aria-label="Pedidos por dia nos últimos 7 dias" style="width:100%;height:auto;display:block">
        ${days.map((d, i) => {
          const h = Math.round((d.count / max) * 120);
          const x = 30 + i * 96;
          return `<g>
            <rect x="${x}" y="${150 - h}" width="56" height="${Math.max(h, 2)}" rx="6" fill="${i === 6 ? "#2b241c" : "#d9c29a"}"/>
            <text x="${x + 28}" y="${142 - h}" text-anchor="middle" font-size="17" font-weight="600" fill="#1d1b19">${d.count || ""}</text>
            <text x="${x + 28}" y="176" text-anchor="middle" font-size="16" fill="#6e6a64">${i === 6 ? "hoje" : esc(d.label)}</text>
          </g>`;
        }).join("")}
        ${days.every((d) => !d.count) ? `<text x="350" y="80" text-anchor="middle" font-size="17" fill="#6e6a64">Nenhum pedido nos últimos 7 dias</text>` : ""}
      </svg>`;

    // Pendências
    const todos = [];
    const newOrders = data.orders.filter((o) => o.status === "novo").length;
    if (newOrders) todos.push({ href: "#/pedidos", icon: "bag", cls: "warn", title: `${newOrders} ${newOrders > 1 ? "pedidos novos" : "pedido novo"}`, text: "Responda no WhatsApp e atualize o status." });
    const noPhoto = data.products.filter((p) => !(p.images && p.images.length)).length;
    if (noPhoto) todos.push({ href: "#/produtos", icon: "image", cls: "warn", title: `${noPhoto} produtos sem foto`, text: "O site mostra uma ilustração no lugar. Coloque as fotos reais." });
    const soldOut = data.products.filter((p) => p.soldOut).length;
    if (soldOut) todos.push({ href: "#/produtos", icon: "tag", cls: "", title: `${soldOut} ${soldOut > 1 ? "produtos esgotados" : "produto esgotado"}`, text: "Aparecem com o selo \"Esgotado\" no site." });
    const soon = data.coupons.filter((c) => c.active && c.end && daysBetween(todayISO(), c.end) >= 0 && daysBetween(todayISO(), c.end) <= 7);
    soon.forEach((c) => todos.push({ href: `#/cupons/${encodeURIComponent(c.code)}`, icon: "ticket", cls: "warn", title: `Cupom ${c.code} vence em ${daysBetween(todayISO(), c.end)} dia(s)`, text: "Renove a data ou deixe vencer." }));
    if (data.config.whatsapp === "5500000000000") todos.push({ href: "#/configuracoes", icon: "wa", cls: "bad", title: "Número do WhatsApp não configurado", text: "Os pedidos do site precisam do número real da loja." });
    if (!todos.length) todos.push({ href: "#/produtos", icon: "check", cls: "ok", title: "Tudo em dia", text: "Nenhuma pendência na loja." });

    const suspended = data.site.active === false;
    return {
      title: "Início",
      html: `
        ${suspended ? `<div class="notice notice--bad">${I("alert")}<div><strong>O site está fora do ar.</strong> ${role === "admin" ? `Reative em <a href="#/admin"><u>Administração</u></a>.` : "Fale com o responsável pelo site."}</div></div>` : ""}
        <section class="card hello">
          <div class="hello__text">
            <h1>Olá, ${esc(user.name)}!</h1>
            <p>${new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })} · veja como está a loja.</p>
          </div>
          <a class="btn btn--secondary" href="../index.html" target="_blank" rel="noopener">${I("external")} Ver minha loja</a>
        </section>

        <section class="stats" aria-label="Resumo dos últimos 30 dias">
          <div class="card stat"><span class="stat__label">${I("bag")} Pedidos (30 dias)</span><span class="stat__value">${recent.length}</span><span class="stat__note">${newOrders} aguardando resposta</span></div>
          <div class="card stat"><span class="stat__label">${I("money")} Valor em pedidos</span><span class="stat__value">${fmt(value)}</span><span class="stat__note">sem os cancelados</span></div>
          <div class="card stat"><span class="stat__label">${I("users")} Lista VIP</span><span class="stat__value">${data.leads.length}</span><span class="stat__note">${leads30} nos últimos 30 dias</span></div>
          <div class="card stat"><span class="stat__label">${I("tag")} Produtos à venda</span><span class="stat__value">${visible.length}</span><span class="stat__note">${hidden ? `${hidden} ocultos` : "todos visíveis"}</span></div>
        </section>

        <div class="cols cols--main">
          <div class="stack">
            <section class="card">
              <div class="card__head"><h2>Pedidos da semana</h2><a class="btn btn--ghost btn--sm" href="#/pedidos">Ver pedidos</a></div>
              <div class="card__body">${chart}</div>
            </section>
            <section class="card">
              <div class="card__head"><h2>Últimos pedidos</h2></div>
              ${data.orders.length ? `<table class="table table--cards">
                <thead><tr><th>Peça</th><th>Data</th><th class="num">Total</th><th>Status</th></tr></thead>
                <tbody>${data.orders.slice(0, 5).map((o) => orderRow(o, false)).join("")}</tbody>
              </table>` : emptyHTML("bag", "Nenhum pedido ainda", "Quando alguém tocar em \"Pedir no WhatsApp\", o pedido aparece aqui.")}
            </section>
          </div>
          <div class="stack">
            <section class="card">
              <div class="card__head"><h2>Pendências</h2></div>
              <div class="todo">${todos.map((t) => `
                <a class="todo__item" href="${t.href}">
                  <span class="todo__icon ${t.cls ? `todo__icon--${t.cls}` : ""}">${I(t.icon)}</span>
                  <span class="todo__text"><strong>${esc(t.title)}</strong><span>${esc(t.text)}</span></span>
                </a>`).join("")}</div>
            </section>
            <section class="card">
              <div class="card__head"><h2>Atalhos</h2></div>
              <div class="card__body stack" style="gap:.5rem">
                <a class="btn btn--primary" href="#/produtos/novo">${I("plus")} Adicionar produto</a>
                <a class="btn btn--secondary" href="#/cupons/novo">${I("ticket")} Criar cupom</a>
                <a class="btn btn--secondary" href="#/clientes">${I("users")} Ver lista VIP</a>
              </div>
            </section>
          </div>
        </div>`,
      mount: bindOrderStatus
    };
  }

  function emptyHTML(icon, title, text, action = "") {
    return `<div class="empty">${I(icon)}<strong>${esc(title)}</strong><p>${esc(text)}</p>${action}</div>`;
  }

  /* ==========================================================================
     Pedidos
     ========================================================================== */
  function orderRow(o, full = true) {
    const p = data.products.find((x) => x.id === o.productId) || { colors: [{ hex: "#ccc" }], type: "camisa" };
    return `<tr>
      <td class="cell-main cell-main--full"><div class="cell-prod">${thumb(p)}<div><strong>${esc(o.name)}</strong><span>${esc(o.color)} · ${esc(o.size)} · ${o.qty} un.</span></div></div></td>
      <td data-label="Data" class="muted nowrap">${esc(dateLabel(o.date))}</td>
      ${full ? `<td data-label="Cupom">${o.coupon ? `<span class="code">${esc(o.coupon)}</span>` : `<span class="muted">—</span>`}</td>` : ""}
      <td data-label="Total" class="num"><strong>${fmt(o.total)}</strong>${o.discount ? `<br><span class="muted">−${fmt(o.discount)}</span>` : ""}</td>
      <td class="cell-end cell-end--row">
        <label class="sr-only" for="st-${o.id}">Status</label>
        <select class="select" id="st-${o.id}" data-order-status="${o.id}" style="height:34px;width:auto;font-size:.82rem">
          ${Object.entries(STATUS).map(([k, s]) => `<option value="${k}" ${o.status === k ? "selected" : ""}>${s.label}</option>`).join("")}
        </select>
      </td>
    </tr>`;
  }
  function bindOrderStatus(root) {
    root.addEventListener("change", (e) => {
      const sel = e.target.closest("[data-order-status]");
      if (!sel) return;
      const o = data.orders.find((x) => x.id === sel.dataset.orderStatus);
      if (!o) return;
      o.status = sel.value;
      save(`Pedido marcado como "${STATUS[o.status].label}".`);
    });
  }

  function pageOrders() {
    let filter = "todos", query = "";
    const render = (root) => {
      const list = data.orders.filter((o) => (filter === "todos" || o.status === filter) &&
        (!query || (o.name + " " + o.coupon + " " + o.color).toLowerCase().includes(query)));
      const total = list.filter((o) => o.status !== "cancelado").reduce((s, o) => s + o.total, 0);
      $("[data-orders]", root).innerHTML = list.length
        ? `<table class="table table--cards">
            <thead><tr><th>Peça</th><th>Data</th><th>Cupom</th><th class="num">Total</th><th>Status</th></tr></thead>
            <tbody>${list.map((o) => orderRow(o)).join("")}</tbody>
          </table>`
        : emptyHTML("bag", "Nenhum pedido aqui", query ? "Tente outra busca." : "Os pedidos feitos pelo botão \"Pedir no WhatsApp\" aparecem nesta lista.");
      $("[data-orders-foot]", root).textContent = `${list.length} ${list.length === 1 ? "pedido" : "pedidos"} · ${fmt(total)} (sem cancelados)`;
      $$("[data-filter]", root).forEach((b) => b.classList.toggle("is-active", b.dataset.filter === filter));
    };
    return {
      title: "Pedidos",
      html: `
        ${pageHead("Pedidos", "Pedidos iniciados pelo botão \"Pedir no WhatsApp\". A venda é confirmada na conversa, e você atualiza o status aqui.")}
        <section class="card">
          <div class="toolbar">
            <div class="search">${I("search")}<input class="input" type="search" placeholder="Buscar por peça, cor ou cupom" data-search aria-label="Buscar pedidos"></div>
            <div class="filters" role="group" aria-label="Filtrar por status">
              <button class="filter" type="button" data-filter="todos">Todos</button>
              ${Object.entries(STATUS).map(([k, s]) => `<button class="filter" type="button" data-filter="${k}">${s.label}</button>`).join("")}
            </div>
          </div>
          <div data-orders></div>
          <div class="card__foot" data-orders-foot></div>
        </section>`,
      mount(root) {
        render(root);
        bindOrderStatus(root);
        root.addEventListener("click", (e) => { const b = e.target.closest("[data-filter]"); if (b) { filter = b.dataset.filter; render(root); } });
        $("[data-search]", root).addEventListener("input", (e) => { query = e.target.value.trim().toLowerCase(); render(root); });
        root.addEventListener("change", (e) => { if (e.target.closest("[data-order-status]")) setTimeout(() => render(root), 0); });
      }
    };
  }

  /* ==========================================================================
     Produtos
     ========================================================================== */
  function pageProducts() {
    let filter = "todos", query = "", cat = "";
    const FILTERS = { todos: "Todos", venda: "À venda", ocultos: "Ocultos", esgotados: "Esgotados", "sem-foto": "Sem foto" };
    const test = {
      todos: () => true,
      venda: (p) => p.visible !== false && !p.soldOut,
      ocultos: (p) => p.visible === false,
      esgotados: (p) => p.soldOut,
      "sem-foto": (p) => !(p.images && p.images.length)
    };
    const render = (root) => {
      const list = data.products.filter((p) => test[filter](p) && (!cat || p.category === cat) &&
        (!query || p.name.toLowerCase().includes(query)));
      $("[data-products]", root).innerHTML = list.length ? `
        <table class="table table--cards">
          <thead><tr><th>Produto</th><th>Preço</th><th>Situação</th><th>Visível</th></tr></thead>
          <tbody>${list.map((p) => `
            <tr data-href="#/produtos/${encodeURIComponent(p.id)}">
              <td class="cell-main"><div class="cell-prod">${thumb(p)}<div><strong>${esc(p.name)}</strong><span>${esc(catName(p.category))} · ${p.colors.length} ${p.colors.length > 1 ? "cores" : "cor"} · ${p.sizes.length} ${p.sizes.length > 1 ? "tamanhos" : "tamanho"}</span></div></div></td>
              <td data-label="Preço" class="nowrap">${p.oldPrice ? `<s class="muted">${fmt(p.oldPrice)}</s> ` : ""}<strong>${fmt(p.price)}</strong></td>
              <td data-label="Situação">${p.soldOut ? `<span class="pill pill--red">Esgotado</span>` : p.visible === false ? `<span class="pill pill--gray">Oculto</span>` : `<span class="pill pill--green">À venda</span>`}</td>
              <td class="cell-end">${switchHTML("visible-" + p.id, p.visible !== false, "", "", "")}</td>
            </tr>`).join("")}</tbody>
        </table>` : emptyHTML("tag", "Nenhum produto encontrado", "Mude o filtro ou adicione um produto.", `<a class="btn btn--primary mt" href="#/produtos/novo">${I("plus")} Adicionar produto</a>`);
      $("[data-products-foot]", root).textContent = `${list.length} de ${data.products.length} produtos`;
      $$("[data-filter]", root).forEach((b) => b.classList.toggle("is-active", b.dataset.filter === filter));
    };
    return {
      title: "Produtos",
      html: `
        ${pageHead("Produtos", `${data.products.length} produtos cadastrados`, `<a class="btn btn--primary" href="#/produtos/novo">${I("plus")} Adicionar produto</a>`)}
        <section class="card">
          <div class="toolbar">
            <div class="search">${I("search")}<input class="input" type="search" placeholder="Buscar produto" data-search aria-label="Buscar produto"></div>
            <select class="select" data-cat aria-label="Categoria" style="width:auto;min-width:170px">
              <option value="">Todas as categorias</option>
              ${data.categories.map((c) => `<option value="${esc(c.id)}">${esc(c.name)}</option>`).join("")}
            </select>
            <div class="filters" role="group" aria-label="Filtrar">${Object.entries(FILTERS).map(([k, v]) => `<button class="filter" type="button" data-filter="${k}">${v}</button>`).join("")}</div>
          </div>
          <div data-products></div>
          <div class="card__foot" data-products-foot></div>
        </section>`,
      mount(root) {
        render(root);
        root.addEventListener("click", (e) => { const b = e.target.closest("[data-filter]"); if (b) { filter = b.dataset.filter; render(root); } });
        $("[data-search]", root).addEventListener("input", (e) => { query = e.target.value.trim().toLowerCase(); render(root); });
        $("[data-cat]", root).addEventListener("change", (e) => { cat = e.target.value; render(root); });
        root.addEventListener("change", (e) => {
          const input = e.target;
          if (!input.name || !input.name.startsWith("visible-")) return;
          const p = data.products.find((x) => "visible-" + x.id === input.name);
          p.visible = input.checked;
          save(p.visible ? `"${p.name}" está visível no site.` : `"${p.name}" foi ocultado do site.`);
          render(root);
        });
      }
    };
  }

  const ART_TYPES = [
    ["camisa-social", "Camisa social"], ["camisa", "Camisa"], ["polo", "Polo"], ["calca", "Calça"],
    ["relogio", "Relógio"], ["pulseira", "Pulseira"], ["cinto", "Cinto"]
  ];
  const SIZE_PRESETS = [["P · M · G · GG", ["P", "M", "G", "GG"]], ["38 ao 48", ["38", "40", "42", "44", "46", "48"]], ["Tamanho único", ["Único"]], ["Cinto 90 a 110", ["90", "95", "100", "105", "110"]]];

  function pageProductEdit(id) {
    const isNew = id === "novo";
    const original = data.products.find((p) => p.id === id);
    if (!isNew && !original) return { title: "Produto", html: pageHead("Produto não encontrado", "", "", "#/produtos") + emptyHTML("tag", "Esse produto não existe mais", "Volte para a lista de produtos.") };
    const p = isNew
      ? { id: "", name: "", category: (data.categories[0] || {}).id || "", type: "camisa", price: 0, oldPrice: 0, colors: [{ name: "Preto", hex: "#141414" }], sizes: ["P", "M", "G", "GG"], description: "", details: [], tags: ["novo"], badge: "", images: [], visible: true, soldOut: false }
      : JSON.parse(JSON.stringify(original));
    p.images = p.images || [];

    const colorRows = () => p.colors.map((c, i) => `
      <div class="color-row">
        <input type="color" value="${esc(c.hex)}" data-color-hex="${i}" aria-label="Cor ${i + 1}">
        <input class="input" value="${esc(c.name)}" data-color-name="${i}" placeholder="Nome da cor (ex.: Azul marinho)" aria-label="Nome da cor ${i + 1}">
        <button class="btn btn--ghost btn--icon" type="button" data-color-del="${i}" aria-label="Remover cor" ${p.colors.length < 2 ? "disabled" : ""}>${I("trash")}</button>
      </div>`).join("");
    const sizeTags = () => p.sizes.map((s, i) => `<span class="tag">${esc(s)}<button type="button" data-size-del="${i}" aria-label="Remover ${esc(s)}">${I("x")}</button></span>`).join("");
    const photosHTML = () => `
      ${p.images.map((src, i) => `
        <div class="photo">
          <img src="${esc(src)}" alt="Foto ${i + 1}">
          ${i === 0 ? `<span class="photo__tag">Capa</span>` : ""}
          <div class="photo__actions">
            ${i > 0 ? `<button type="button" data-photo-first="${i}" title="Usar como capa" aria-label="Usar como capa">${I("up")}</button>` : ""}
            <button type="button" data-photo-del="${i}" title="Remover" aria-label="Remover foto">${I("trash")}</button>
          </div>
        </div>`).join("")}
      ${!p.images.length ? `<div class="art-preview" style="--tint:${esc(p.colors[0] ? p.colors[0].hex : "#ccc")}" title="Ilustração provisória">${window.pieceArt(p.type, p.colors[0] ? p.colors[0].hex : "#ccc")}</div>` : ""}
      <label class="dropzone" data-drop>
        ${I("upload")}<span>Adicionar fotos</span>
        <input type="file" accept="image/*" multiple hidden data-photo-input>
      </label>`;

    return {
      title: isNew ? "Novo produto" : p.name,
      html: `
        ${pageHead(isNew ? "Novo produto" : esc(p.name), isNew ? "Preencha os dados e salve. O produto aparece no site na hora." : `Código: ${esc(p.id)}`,
          isNew ? "" : `
            <a class="btn btn--secondary" href="../produto.html?id=${encodeURIComponent(p.id)}" target="_blank" rel="noopener">${I("eye")} Ver no site</a>
            <button class="btn btn--secondary" type="button" data-duplicate>${I("copy")} Duplicar</button>
            <button class="btn btn--danger" type="button" data-delete>${I("trash")} Excluir</button>`, "#/produtos")}
        <form data-form novalidate>
          <div class="cols cols--main">
            <div class="stack">
              <section class="card">
                <div class="card__head"><h2>Fotos</h2><p>A primeira é a capa</p></div>
                <div class="card__body">
                  <div class="photos" data-photos>${photosHTML()}</div>
                  <p class="field__hint mt">Sem foto, o site mostra a ilustração elegante da peça. As fotos são reduzidas automaticamente.</p>
                </div>
              </section>
              <section class="card">
                <div class="card__head"><h2>Informações</h2></div>
                <div class="card__body form">
                  <div class="field" data-f="name">
                    <label for="pf-name">Nome do produto *</label>
                    <input class="input" id="pf-name" name="name" value="${esc(p.name)}" placeholder="Ex.: Polo Essenza Piquet" required>
                    <p class="field__error" hidden>Coloque o nome do produto.</p>
                  </div>
                  <div class="field">
                    <label for="pf-desc">Descrição</label>
                    <textarea class="textarea" id="pf-desc" name="description" placeholder="Uma ou duas frases sobre a peça">${esc(p.description)}</textarea>
                  </div>
                  <div class="field">
                    <label for="pf-details">Detalhes</label>
                    <textarea class="textarea" id="pf-details" name="details" placeholder="Um por linha. Ex.: 100% algodão">${esc((p.details || []).join("\n"))}</textarea>
                    <p class="field__hint">Aparecem em lista na página da peça e o assistente usa para responder sobre tecido.</p>
                  </div>
                </div>
              </section>
              <section class="card">
                <div class="card__head"><h2>Preço</h2></div>
                <div class="card__body form">
                  <div class="row row--2">
                    <div class="field" data-f="price">
                      <label for="pf-price">Preço de venda *</label>
                      <div class="affix"><span>R$</span><input class="input" id="pf-price" name="price" inputmode="decimal" value="${esc(numStr(p.price || ""))}" placeholder="0,00"></div>
                      <p class="field__error" hidden>Coloque um preço maior que zero.</p>
                    </div>
                    <div class="field">
                      <label for="pf-old">Preço antes da promoção</label>
                      <div class="affix"><span>R$</span><input class="input" id="pf-old" name="oldPrice" inputmode="decimal" value="${esc(numStr(p.oldPrice || ""))}" placeholder="Opcional"></div>
                      <p class="field__hint" data-price-hint></p>
                    </div>
                  </div>
                </div>
              </section>
              <section class="card">
                <div class="card__head"><h2>Cores e tamanhos</h2></div>
                <div class="card__body form">
                  <div class="field">
                    <span class="field__label">Cores</span>
                    <div class="colors" data-colors>${colorRows()}</div>
                    <button class="btn btn--secondary btn--sm" type="button" data-color-add style="justify-self:start">${I("plus")} Adicionar cor</button>
                  </div>
                  <div class="divider"></div>
                  <div class="field" data-f="sizes">
                    <label for="pf-size">Tamanhos</label>
                    <div class="tags-input"><span data-sizes>${sizeTags()}</span><input id="pf-size" placeholder="Digite e aperte Enter" data-size-input></div>
                    <div class="presets">${SIZE_PRESETS.map(([label], i) => `<button class="btn btn--ghost btn--sm" type="button" data-size-preset="${i}">${esc(label)}</button>`).join("")}</div>
                    <p class="field__error" hidden>Coloque pelo menos um tamanho.</p>
                  </div>
                </div>
              </section>
            </div>
            <div class="stack">
              <section class="card">
                <div class="card__head"><h2>Situação</h2></div>
                <div class="card__body form">
                  ${switchHTML("visible", p.visible !== false, "Visível no site", "Desligado, a peça some do site")}
                  ${switchHTML("soldOut", p.soldOut, "Esgotado", "Mostra o selo \"Esgotado\"")}
                </div>
              </section>
              <section class="card">
                <div class="card__head"><h2>Organização</h2></div>
                <div class="card__body form">
                  <div class="field">
                    <label for="pf-cat">Categoria</label>
                    <select class="select" id="pf-cat" name="category">${data.categories.map((c) => `<option value="${esc(c.id)}" ${c.id === p.category ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select>
                  </div>
                  <div class="field">
                    <label for="pf-type">Tipo de peça</label>
                    <select class="select" id="pf-type" name="type">${ART_TYPES.map(([v, l]) => `<option value="${v}" ${v === p.type ? "selected" : ""}>${l}</option>`).join("")}</select>
                    <p class="field__hint">Define a ilustração quando não há foto e o guia de tamanhos.</p>
                  </div>
                  <div class="field">
                    <span class="field__label">Destaques no site</span>
                    <label class="check"><input type="checkbox" name="tag-novo" ${p.tags.includes("novo") ? "checked" : ""}> Lançamento</label>
                    <label class="check"><input type="checkbox" name="tag-mais-vendido" ${p.tags.includes("mais-vendido") ? "checked" : ""}> Mais vendido</label>
                    <label class="check"><input type="checkbox" name="tag-destaque" ${p.tags.includes("destaque") ? "checked" : ""}> Destaque</label>
                  </div>
                  <div class="field">
                    <label for="pf-badge">Selo no card</label>
                    <input class="input" id="pf-badge" name="badge" value="${esc(p.badge || "")}" placeholder="Ex.: Fabricação própria" maxlength="24">
                  </div>
                </div>
              </section>
            </div>
          </div>
          <div class="savebar">
            <span class="savebar__text" data-dirty></span>
            <a class="btn btn--secondary" href="#/produtos">Cancelar</a>
            <button class="btn btn--primary" type="submit">${I("check")} Salvar produto</button>
          </div>
        </form>`,
      mount(root) {
        const form = $("[data-form]", root);
        const markDirty = () => { $("[data-dirty]", root).textContent = "Alterações não salvas"; };
        form.addEventListener("input", (e) => {
          markDirty();
          const f = e.target.closest(".has-error");
          if (f) { f.classList.remove("has-error"); const er = $(".field__error", f); if (er) er.hidden = true; }
        });
        form.addEventListener("change", markDirty);

        const priceHint = () => {
          const price = num(form.price.value), old = num(form.oldPrice.value);
          const inst = data.config.installments || 6;
          $("[data-price-hint]", root).textContent = old > price && price > 0
            ? `${Math.round((1 - price / old) * 100)}% OFF no site`
            : price ? `No site: ou ${inst}x de ${fmt(price / inst)} sem juros` : "";
        };
        priceHint();
        form.price.addEventListener("input", priceHint);
        form.oldPrice.addEventListener("input", priceHint);

        const syncColors = () => {
          $$("[data-color-name]", root).forEach((el) => { p.colors[+el.dataset.colorName].name = el.value; });
          $$("[data-color-hex]", root).forEach((el) => { p.colors[+el.dataset.colorHex].hex = el.value; });
        };
        const redrawColors = () => { $("[data-colors]", root).innerHTML = colorRows(); };
        const redrawSizes = () => { $("[data-sizes]", root).innerHTML = sizeTags(); };
        const redrawPhotos = () => { $("[data-photos]", root).innerHTML = photosHTML(); bindDrop(); };

        root.addEventListener("click", async (e) => {
          const t = e.target;
          if (t.closest("[data-color-add]")) { syncColors(); p.colors.push({ name: "", hex: "#8a6836" }); redrawColors(); markDirty(); $$("[data-color-name]", root).pop().focus(); }
          const cd = t.closest("[data-color-del]"); if (cd) { syncColors(); p.colors.splice(+cd.dataset.colorDel, 1); redrawColors(); markDirty(); }
          const sd = t.closest("[data-size-del]"); if (sd) { p.sizes.splice(+sd.dataset.sizeDel, 1); redrawSizes(); markDirty(); }
          const sp = t.closest("[data-size-preset]"); if (sp) { p.sizes = SIZE_PRESETS[+sp.dataset.sizePreset][1].slice(); redrawSizes(); markDirty(); }
          const pf = t.closest("[data-photo-first]"); if (pf) { const [img] = p.images.splice(+pf.dataset.photoFirst, 1); p.images.unshift(img); redrawPhotos(); markDirty(); }
          const pd = t.closest("[data-photo-del]"); if (pd) { p.images.splice(+pd.dataset.photoDel, 1); redrawPhotos(); markDirty(); }
          if (t.closest("[data-delete]")) {
            if (await confirmBox({ title: "Excluir produto?", text: `"${original.name}" sai do site e do painel. Não dá para desfazer.`, ok: "Excluir", danger: true })) {
              data.products = data.products.filter((x) => x.id !== original.id);
              save("Produto excluído."); location.hash = "#/produtos";
            }
          }
          if (t.closest("[data-duplicate]")) {
            const copy = JSON.parse(JSON.stringify(original));
            copy.name = original.name + " (cópia)";
            copy.id = uniqueId(S.slug(copy.name));
            copy.visible = false;
            data.products.unshift(copy);
            save("Produto duplicado. A cópia está oculta até você revisar.");
            location.hash = `#/produtos/${encodeURIComponent(copy.id)}`;
          }
        });
        root.addEventListener("input", (e) => {
          if (e.target.matches("[data-color-hex]") && !p.images.length) {
            syncColors();
            const prev = $(".art-preview", root);
            if (prev && +e.target.dataset.colorHex === 0) { prev.style.setProperty("--tint", p.colors[0].hex); prev.innerHTML = window.pieceArt(form.type.value, p.colors[0].hex); }
          }
        });
        form.type.addEventListener("change", () => { p.type = form.type.value; if (!p.images.length) { syncColors(); redrawPhotos(); } });

        const sizeInput = $("[data-size-input]", root);
        sizeInput.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === ",") {
            e.preventDefault();
            const v = sizeInput.value.trim().toUpperCase();
            if (v && !p.sizes.includes(v)) { p.sizes.push(v); redrawSizes(); markDirty(); }
            sizeInput.value = "";
          } else if (e.key === "Backspace" && !sizeInput.value && p.sizes.length) {
            p.sizes.pop(); redrawSizes(); markDirty();
          }
        });

        // Fotos: escolher ou arrastar
        function bindDrop() {
          const drop = $("[data-drop]", root), input = $("[data-photo-input]", root);
          input.addEventListener("change", () => addFiles(input.files));
          ["dragenter", "dragover"].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add("is-over"); }));
          ["dragleave", "drop"].forEach((ev) => drop.addEventListener(ev, () => drop.classList.remove("is-over")));
          drop.addEventListener("drop", (e) => { e.preventDefault(); addFiles(e.dataTransfer.files); });
        }
        async function addFiles(files) {
          const list = Array.from(files || []).filter((f) => f.type.startsWith("image/"));
          if (!list.length) return;
          toast(list.length > 1 ? `Preparando ${list.length} fotos…` : "Preparando a foto…");
          for (const f of list) { try { p.images.push(await shrink(f)); } catch (err) { toast(`Não deu para abrir "${f.name}".`, true); } }
          redrawPhotos(); markDirty();
        }
        bindDrop();

        form.addEventListener("submit", (e) => {
          e.preventDefault();
          syncColors();
          const name = form.name.value.trim();
          const price = num(form.price.value);
          let ok = true;
          const flag = (f, bad) => { const el = $(`[data-f="${f}"]`, root); el.classList.toggle("has-error", bad); $(".field__error", el).hidden = !bad; if (bad) ok = false; };
          flag("name", !name); flag("price", !(price > 0)); flag("sizes", !p.sizes.length);
          p.colors = p.colors.filter((c) => c.name.trim() || c.hex);
          p.colors.forEach((c, i) => { if (!c.name.trim()) c.name = `Cor ${i + 1}`; });
          if (!ok) { toast("Confira os campos marcados.", true); $(".has-error input", root)?.focus(); return; }

          Object.assign(p, {
            name, price,
            oldPrice: num(form.oldPrice.value) > price ? num(form.oldPrice.value) : 0,
            description: form.description.value.trim(),
            details: form.details.value.split("\n").map((s) => s.trim()).filter(Boolean),
            category: form.category.value, type: form.type.value,
            badge: form.badge.value.trim(),
            visible: form.visible.checked, soldOut: form.soldOut.checked,
            tags: ["novo", "mais-vendido", "destaque"].filter((t) => form["tag-" + t].checked)
          });
          if (!p.oldPrice) delete p.oldPrice;
          if (!p.badge) delete p.badge;
          p.image = p.images[0] || "";
          if (isNew) {
            p.id = uniqueId(S.slug(name));
            data.products.unshift(p);
          } else {
            data.products[data.products.findIndex((x) => x.id === original.id)] = p;
          }
          if (save(isNew ? "Produto criado. Já está no site." : "Produto salvo.")) location.hash = "#/produtos";
        });
      }
    };
  }

  function uniqueId(base) {
    let id = base, n = 2;
    while (data.products.some((p) => p.id === id)) id = `${base}-${n++}`;
    return id;
  }

  // Reduz a foto para caber no navegador (máx. 900 px, JPEG)
  function shrink(file, max = 900, quality = 0.82) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = reject;
      reader.onload = () => {
        const img = new Image();
        img.onerror = reject;
        img.onload = () => {
          const r = Math.min(1, max / Math.max(img.width, img.height));
          const c = document.createElement("canvas");
          c.width = Math.round(img.width * r); c.height = Math.round(img.height * r);
          const ctx = c.getContext("2d");
          ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height);
          ctx.drawImage(img, 0, 0, c.width, c.height);
          resolve(c.toDataURL("image/jpeg", quality));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  /* ==========================================================================
     Categorias
     ========================================================================== */
  function pageCategories() {
    const cats = JSON.parse(JSON.stringify(data.categories));
    const count = (id) => data.products.filter((p) => p.category === id).length;
    const rows = () => cats.map((c, i) => `
      <div class="list__item">
        <span class="thumb" style="--tint:${esc(c.color || "#ccc")}">${window.pieceArt(c.art || "camisa", c.color || "#141414")}</span>
        <div class="list__main" style="display:grid;gap:.4rem">
          <div class="row row--2" style="gap:.5rem">
            <input class="input" value="${esc(c.name)}" data-cat-name="${i}" aria-label="Nome da categoria">
            <select class="select" data-cat-art="${i}" aria-label="Ilustração">${ART_TYPES.map(([v, l]) => `<option value="${v}" ${v === c.art ? "selected" : ""}>Ilustração: ${l}</option>`).join("")}</select>
          </div>
          <span>${count(c.id)} produto(s) · endereço: index.html?categoria=${esc(c.id)}</span>
        </div>
        <button class="btn btn--ghost btn--icon" type="button" data-cat-up="${i}" aria-label="Subir" ${i === 0 ? "disabled" : ""}>${I("up")}</button>
        <button class="btn btn--ghost btn--icon" type="button" data-cat-down="${i}" aria-label="Descer" ${i === cats.length - 1 ? "disabled" : ""}>${I("down")}</button>
        <button class="btn btn--ghost btn--icon" type="button" data-cat-del="${i}" aria-label="Excluir" title="${count(c.id) ? "Mova os produtos antes de excluir" : "Excluir"}" ${count(c.id) ? "disabled" : ""}>${I("trash")}</button>
      </div>`).join("");
    return {
      title: "Categorias", narrow: true,
      html: `
        ${pageHead("Categorias", "A ordem aqui é a ordem em que aparecem no site.", `<button class="btn btn--primary" type="button" data-cat-add>${I("plus")} Nova categoria</button>`)}
        <section class="card"><div class="list" data-cats>${rows()}</div></section>
        <div class="savebar"><span class="savebar__text" data-dirty></span><button class="btn btn--primary" type="button" data-cat-save>${I("check")} Salvar categorias</button></div>`,
      mount(root) {
        const redraw = () => { $("[data-cats]", root).innerHTML = rows(); $("[data-dirty]", root).textContent = "Alterações não salvas"; };
        const sync = () => {
          $$("[data-cat-name]", root).forEach((el) => { cats[+el.dataset.catName].name = el.value; });
          $$("[data-cat-art]", root).forEach((el) => { cats[+el.dataset.catArt].art = el.value; });
        };
        root.addEventListener("input", () => { $("[data-dirty]", root).textContent = "Alterações não salvas"; });
        root.addEventListener("click", async (e) => {
          const t = e.target;
          if (t.closest("[data-cat-add]")) { sync(); cats.push({ id: "", name: "Nova categoria", art: "camisa", color: "#CDB892" }); redraw(); $$("[data-cat-name]", root).pop().select(); }
          const up = t.closest("[data-cat-up]"); if (up) { sync(); const i = +up.dataset.catUp; [cats[i - 1], cats[i]] = [cats[i], cats[i - 1]]; redraw(); }
          const dn = t.closest("[data-cat-down]"); if (dn) { sync(); const i = +dn.dataset.catDown; [cats[i + 1], cats[i]] = [cats[i], cats[i + 1]]; redraw(); }
          const del = t.closest("[data-cat-del]"); if (del) {
            sync(); const c = cats[+del.dataset.catDel];
            if (await confirmBox({ title: "Excluir categoria?", text: `"${c.name}" sai do site.`, ok: "Excluir", danger: true })) { cats.splice(+del.dataset.catDel, 1); redraw(); }
          }
          if (t.closest("[data-cat-save]")) {
            sync();
            if (cats.some((c) => !c.name.trim())) return toast("Toda categoria precisa de nome.", true);
            cats.forEach((c) => {
              c.name = c.name.trim();
              if (!c.id) { let id = S.slug(c.name), n = 2; while (cats.some((x) => x !== c && x.id === id)) id = S.slug(c.name) + "-" + n++; c.id = id; }
            });
            data.categories = cats;
            save("Categorias salvas."); route();
          }
        });
      }
    };
  }

  /* ==========================================================================
     Cupons
     ========================================================================== */
  function couponStatus(c) {
    const t = todayISO();
    if (!c.active) return `<span class="pill pill--gray">Desativado</span>`;
    if (c.end && t > c.end) return `<span class="pill pill--red">Vencido</span>`;
    if (c.start && t < c.start) return `<span class="pill pill--amber">Agendado</span>`;
    if (c.limit && c.used >= c.limit) return `<span class="pill pill--red">Esgotado</span>`;
    return `<span class="pill pill--green">Ativo</span>`;
  }
  function pageCoupons() {
    return {
      title: "Cupons",
      html: `
        ${pageHead("Cupons de desconto", "O cliente digita o cupom na página da peça. O desconto já vai calculado na mensagem do WhatsApp.", `<a class="btn btn--primary" href="#/cupons/novo">${I("plus")} Criar cupom</a>`)}
        <section class="card">
          ${data.coupons.length ? `<table class="table table--cards">
            <thead><tr><th>Cupom</th><th>Condições</th><th>Validade</th><th class="num">Usos</th><th>Situação</th><th>Ativo</th></tr></thead>
            <tbody>${data.coupons.map((c) => `
              <tr data-href="#/cupons/${encodeURIComponent(c.code)}">
                <td class="cell-main"><span class="code">${esc(c.code)}</span><br><span class="muted">${esc(S.couponLabel(c))}</span></td>
                <td data-label="Condições" class="muted">${c.min ? `A partir de ${fmt(c.min)}` : "Qualquer valor"}${c.categories && c.categories.length ? ` · ${c.categories.map(catName).join(", ")}` : ""}</td>
                <td data-label="Validade" class="muted nowrap">${c.end ? `Até ${dateBR(c.end)}` : "Sem data"}</td>
                <td data-label="Usos" class="num">${c.used || 0}${c.limit ? ` / ${c.limit}` : ""}</td>
                <td data-label="Situação">${couponStatus(c)}</td>
                <td class="cell-end">${switchHTML("coupon-" + c.code, c.active)}</td>
              </tr>`).join("")}</tbody>
          </table>` : emptyHTML("ticket", "Nenhum cupom criado", "Crie cupons de porcentagem, valor fixo ou frete grátis.", `<a class="btn btn--primary mt" href="#/cupons/novo">${I("plus")} Criar cupom</a>`)}
        </section>`,
      mount(root) {
        root.addEventListener("change", (e) => {
          const input = e.target;
          if (!input.name || !input.name.startsWith("coupon-")) return;
          const c = data.coupons.find((x) => "coupon-" + x.code === input.name);
          c.active = input.checked;
          save(c.active ? `Cupom ${c.code} ativado.` : `Cupom ${c.code} desativado.`);
          route();
        });
      }
    };
  }

  function pageCouponEdit(code) {
    const isNew = code === "novo";
    const original = data.coupons.find((c) => c.code === code);
    if (!isNew && !original) return { title: "Cupom", html: pageHead("Cupom não encontrado", "", "", "#/cupons") };
    const c = isNew ? { code: "", type: "percent", value: 10, min: 0, start: "", end: "", limit: 0, used: 0, active: true, categories: [], note: "" } : JSON.parse(JSON.stringify(original));
    return {
      title: isNew ? "Novo cupom" : c.code, narrow: true,
      html: `
        ${pageHead(isNew ? "Criar cupom" : `Cupom <span class="code">${esc(c.code)}</span>`, isNew ? "" : `Usado ${c.used || 0} ${c.used === 1 ? "vez" : "vezes"} pelo site`,
          isNew ? "" : `<button class="btn btn--danger" type="button" data-delete>${I("trash")} Excluir</button>`, "#/cupons")}
        <form data-form novalidate>
          <div class="stack">
            <section class="card">
              <div class="card__head"><h2>Desconto</h2></div>
              <div class="card__body form">
                <div class="field" data-f="code">
                  <label for="cf-code">Código do cupom *</label>
                  <input class="input" id="cf-code" name="code" value="${esc(c.code)}" placeholder="Ex.: BEMVINDO10" maxlength="20" style="text-transform:uppercase;letter-spacing:.06em;font-weight:600" autocapitalize="characters">
                  <p class="field__hint">Só letras e números, sem espaço. É o que o cliente digita.</p>
                  <p class="field__error" hidden></p>
                </div>
                <div class="field">
                  <span class="field__label">Tipo de desconto</span>
                  <div class="segmented" role="radiogroup" aria-label="Tipo de desconto">
                    <label><input type="radio" name="type" value="percent" ${c.type === "percent" ? "checked" : ""}><span>Porcentagem</span></label>
                    <label><input type="radio" name="type" value="fixed" ${c.type === "fixed" ? "checked" : ""}><span>Valor fixo</span></label>
                    <label><input type="radio" name="type" value="frete" ${c.type === "frete" ? "checked" : ""}><span>Frete grátis</span></label>
                  </div>
                </div>
                <div class="field" data-f="value" data-value-field>
                  <label for="cf-value" data-value-label>Valor do desconto *</label>
                  <div class="affix" data-affix><span data-affix-sign>%</span><input class="input" id="cf-value" name="value" inputmode="decimal" value="${esc(numStr(c.value))}"></div>
                  <p class="field__error" hidden>Coloque o valor do desconto.</p>
                </div>
              </div>
            </section>
            <section class="card">
              <div class="card__head"><h2>Condições</h2></div>
              <div class="card__body form">
                <div class="row row--2">
                  <div class="field">
                    <label for="cf-min">Compra mínima</label>
                    <div class="affix"><span>R$</span><input class="input" id="cf-min" name="min" inputmode="decimal" value="${esc(c.min ? numStr(c.min) : "")}" placeholder="Sem mínimo"></div>
                  </div>
                  <div class="field">
                    <label for="cf-limit">Limite de usos</label>
                    <input class="input" id="cf-limit" name="limit" inputmode="numeric" value="${c.limit || ""}" placeholder="Sem limite">
                  </div>
                </div>
                <div class="row row--2">
                  <div class="field">
                    <label for="cf-start">Começa em</label>
                    <input class="input" id="cf-start" name="start" type="date" value="${esc(c.start)}">
                  </div>
                  <div class="field">
                    <label for="cf-end">Termina em</label>
                    <input class="input" id="cf-end" name="end" type="date" value="${esc(c.end)}">
                  </div>
                </div>
                <div class="field">
                  <span class="field__label">Vale para</span>
                  <label class="check"><input type="checkbox" name="allcats" ${!c.categories.length ? "checked" : ""}> Todas as categorias</label>
                  <div data-cats style="display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));padding-left:1.6rem" ${!c.categories.length ? "hidden" : ""}>
                    ${data.categories.map((cat) => `<label class="check"><input type="checkbox" name="cat" value="${esc(cat.id)}" ${c.categories.includes(cat.id) ? "checked" : ""}> ${esc(cat.name)}</label>`).join("")}
                  </div>
                </div>
                <div class="field">
                  <label for="cf-note">Anotação (só você vê)</label>
                  <input class="input" id="cf-note" name="note" value="${esc(c.note || "")}" placeholder="Ex.: Campanha Dia dos Pais">
                </div>
                ${switchHTML("active", c.active, "Cupom ativo", "Desligado, o site recusa o cupom")}
              </div>
            </section>
            <section class="card">
              <div class="card__head"><h2>Como o cliente vê</h2></div>
              <div class="card__body"><p data-preview></p></div>
            </section>
          </div>
          <div class="savebar">
            <a class="btn btn--secondary" href="#/cupons">Cancelar</a>
            <button class="btn btn--primary" type="submit">${I("check")} ${isNew ? "Criar cupom" : "Salvar cupom"}</button>
          </div>
        </form>`,
      mount(root) {
        const form = $("[data-form]", root);
        const update = () => {
          const type = form.type.value;
          $("[data-value-field]", root).hidden = type === "frete";
          const sign = $("[data-affix-sign]", root), affix = $("[data-affix]", root);
          sign.textContent = type === "percent" ? "%" : "R$";
          affix.classList.toggle("affix--end", type === "percent");
          const v = num(form.value.value), min = num(form.min.value);
          const example = Math.max(300, min);
          const disc = type === "percent" ? example * v / 100 : type === "fixed" ? Math.min(v, example) : 0;
          const code = form.code.value.trim().toUpperCase() || "SEUCUPOM";
          $("[data-preview]", root).innerHTML = type === "frete"
            ? `Cupom <span class="code">${esc(code)}</span> aplicado: frete grátis. A mensagem do WhatsApp avisa o atendente.`
            : `Numa compra de ${fmt(example)}: cupom <span class="code">${esc(code)}</span> aplicado, <strong>−${fmt(disc)}</strong>. Total: <strong>${fmt(example - disc)}</strong>.`;
        };
        form.addEventListener("input", update);
        form.addEventListener("change", (e) => {
          if (e.target.name === "allcats") $("[data-cats]", root).hidden = e.target.checked;
          update();
        });
        form.code.addEventListener("input", () => { form.code.value = form.code.value.toUpperCase().replace(/[^A-Z0-9]/g, ""); });
        update();

        root.addEventListener("click", async (e) => {
          if (!e.target.closest("[data-delete]")) return;
          if (await confirmBox({ title: "Excluir cupom?", text: `O cupom ${original.code} deixa de funcionar no site.`, ok: "Excluir", danger: true })) {
            data.coupons = data.coupons.filter((x) => x.code !== original.code);
            save("Cupom excluído."); location.hash = "#/cupons";
          }
        });

        form.addEventListener("submit", (e) => {
          e.preventDefault();
          const code = form.code.value.trim().toUpperCase();
          const type = form.type.value;
          const value = num(form.value.value);
          const codeField = $('[data-f="code"]', root), valueField = $('[data-f="value"]', root);
          let err = "";
          if (!code) err = "Coloque o código do cupom.";
          else if (data.coupons.some((x) => x.code === code && (isNew || x.code !== original.code))) err = "Já existe um cupom com esse código.";
          codeField.classList.toggle("has-error", !!err);
          $(".field__error", codeField).hidden = !err; $(".field__error", codeField).textContent = err;
          const badValue = type !== "frete" && (!(value > 0) || (type === "percent" && value > 90));
          valueField.classList.toggle("has-error", badValue);
          $(".field__error", valueField).hidden = !badValue;
          $(".field__error", valueField).textContent = type === "percent" && value > 90 ? "Use no máximo 90%." : "Coloque o valor do desconto.";
          if (err || badValue) return toast("Confira os campos marcados.", true);
          if (form.start.value && form.end.value && form.end.value < form.start.value) return toast("A data final é antes da inicial.", true);

          Object.assign(c, {
            code, type, value: type === "frete" ? 0 : value,
            min: num(form.min.value), limit: parseInt(form.limit.value, 10) || 0,
            start: form.start.value, end: form.end.value,
            categories: form.allcats.checked ? [] : $$('input[name="cat"]:checked', root).map((x) => x.value),
            note: form.note.value.trim(), active: form.active.checked
          });
          if (isNew) data.coupons.unshift(c);
          else data.coupons[data.coupons.findIndex((x) => x.code === original.code)] = c;
          if (save(isNew ? `Cupom ${code} criado.` : "Cupom salvo.")) location.hash = "#/cupons";
        });
      }
    };
  }

  /* ==========================================================================
     Clientes (lista VIP)
     ========================================================================== */
  function pageClients() {
    let query = "";
    const render = (root) => {
      const list = data.leads.filter((l) => !query || (l.name + " " + l.phone).toLowerCase().includes(query));
      $("[data-leads]", root).innerHTML = list.length ? `
        <table class="table table--cards">
          <thead><tr><th>Cliente</th><th>WhatsApp</th><th>Cadastro</th><th></th></tr></thead>
          <tbody>${list.map((l) => `
            <tr>
              <td class="cell-main cell-main--full"><div class="cell-prod"><span class="avatar">${esc(initials(l.name))}</span><div><strong>${esc(l.name)}</strong><span>${esc(l.source || "Lista VIP")}</span></div></div></td>
              <td data-label="WhatsApp" class="nowrap">${esc(l.phone)}</td>
              <td data-label="Cadastro" class="muted nowrap">${esc(dateLabel(l.date))}</td>
              <td class="cell-end cell-end--row" style="text-align:right;white-space:nowrap">
                <a class="btn btn--secondary btn--sm" href="https://wa.me/${waNumber(l.phone)}?text=${encodeURIComponent(`Olá, ${l.name.split(" ")[0]}! Aqui é da ${data.config.brand || "Essenza"}.`)}" target="_blank" rel="noopener">${I("wa")} Mensagem</a>
                <button class="btn btn--ghost btn--icon btn--sm" type="button" data-lead-del="${esc(l.id)}" aria-label="Remover ${esc(l.name)}">${I("trash")}</button>
              </td>
            </tr>`).join("")}</tbody>
        </table>` : emptyHTML("users", query ? "Ninguém encontrado" : "Lista VIP vazia", query ? "Tente outra busca." : "Quem se cadastrar na faixa \"Entre para a lista VIP\" do site aparece aqui.");
      $("[data-leads-foot]", root).textContent = `${data.leads.length} ${data.leads.length === 1 ? "cadastro" : "cadastros"} na lista VIP`;
    };
    return {
      title: "Clientes",
      html: `
        ${pageHead("Clientes", "Cadastros da lista VIP do site. Use para avisar de lançamentos e mandar cupons.", `<button class="btn btn--secondary" type="button" data-export>${I("download")} Baixar planilha</button>`)}
        <section class="card">
          <div class="toolbar"><div class="search">${I("search")}<input class="input" type="search" placeholder="Buscar por nome ou telefone" data-search aria-label="Buscar clientes"></div></div>
          <div data-leads></div>
          <div class="card__foot" data-leads-foot></div>
        </section>`,
      mount(root) {
        render(root);
        $("[data-search]", root).addEventListener("input", (e) => { query = e.target.value.trim().toLowerCase(); render(root); });
        root.addEventListener("click", async (e) => {
          const del = e.target.closest("[data-lead-del]");
          if (del) {
            const l = data.leads.find((x) => x.id === del.dataset.leadDel);
            if (await confirmBox({ title: "Remover da lista?", text: `${l.name} sai da lista VIP.`, ok: "Remover", danger: true })) {
              data.leads = data.leads.filter((x) => x !== l); save("Removido da lista."); render(root);
            }
          }
          if (e.target.closest("[data-export]")) {
            const rows = [["Nome", "WhatsApp", "Data do cadastro", "Origem"], ...data.leads.map((l) => [l.name, l.phone, new Date(l.date).toLocaleString("pt-BR"), l.source || "Lista VIP"])];
            const csv = "﻿" + rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(";")).join("\n");
            download(`lista-vip-essenza-${todayISO()}.csv`, csv, "text/csv;charset=utf-8");
          }
        });
      }
    };
  }

  function download(name, content, type) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([content], { type }));
    a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  /* ==========================================================================
     Barra de anúncios
     ========================================================================== */
  function pageAnnouncements() {
    const items = data.announcements.slice();
    const rows = () => items.map((t, i) => `
      <div class="list__item">
        <input class="input" value="${esc(t)}" data-ann="${i}" maxlength="60" aria-label="Frase ${i + 1}">
        <button class="btn btn--ghost btn--icon" type="button" data-ann-up="${i}" aria-label="Subir" ${i === 0 ? "disabled" : ""}>${I("up")}</button>
        <button class="btn btn--ghost btn--icon" type="button" data-ann-down="${i}" aria-label="Descer" ${i === items.length - 1 ? "disabled" : ""}>${I("down")}</button>
        <button class="btn btn--ghost btn--icon" type="button" data-ann-del="${i}" aria-label="Remover" ${items.length < 2 ? "disabled" : ""}>${I("trash")}</button>
      </div>`).join("");
    const preview = () => `<div class="preview-bar" aria-hidden="true"><div class="preview-bar__inner">${items.filter(Boolean).map((t) => `<span>${esc(t)}</span><span>•</span>`).join("")}</div></div>`;
    return {
      title: "Barra de anúncios", narrow: true,
      html: `
        ${pageHead("Barra de anúncios", "As frases que passam no topo do site. Use para promoções, frete e novidades.")}
        <section class="card">
          <div class="card__head"><h2>Prévia</h2></div>
          <div class="card__body" data-preview>${preview()}</div>
        </section>
        <section class="card">
          <div class="card__head"><h2>Frases</h2><button class="btn btn--secondary btn--sm" type="button" data-ann-add>${I("plus")} Adicionar frase</button></div>
          <div class="list" data-list>${rows()}</div>
        </section>
        <div class="savebar"><span class="savebar__text" data-dirty></span><button class="btn btn--primary" type="button" data-save>${I("check")} Salvar e publicar</button></div>`,
      mount(root) {
        const sync = () => $$("[data-ann]", root).forEach((el) => { items[+el.dataset.ann] = el.value; });
        const redraw = () => { $("[data-list]", root).innerHTML = rows(); $("[data-preview]", root).innerHTML = preview(); $("[data-dirty]", root).textContent = "Alterações não salvas"; };
        root.addEventListener("input", () => { sync(); $("[data-preview]", root).innerHTML = preview(); $("[data-dirty]", root).textContent = "Alterações não salvas"; });
        root.addEventListener("click", (e) => {
          const t = e.target;
          if (t.closest("[data-ann-add]")) { sync(); items.push(""); redraw(); $$("[data-ann]", root).pop().focus(); }
          const up = t.closest("[data-ann-up]"); if (up) { sync(); const i = +up.dataset.annUp; [items[i - 1], items[i]] = [items[i], items[i - 1]]; redraw(); }
          const dn = t.closest("[data-ann-down]"); if (dn) { sync(); const i = +dn.dataset.annDown; [items[i + 1], items[i]] = [items[i], items[i + 1]]; redraw(); }
          const del = t.closest("[data-ann-del]"); if (del) { sync(); items.splice(+del.dataset.annDel, 1); redraw(); }
          if (t.closest("[data-save]")) {
            sync();
            const clean = items.map((s) => s.trim()).filter(Boolean);
            if (!clean.length) return toast("Coloque pelo menos uma frase.", true);
            data.announcements = clean;
            save("Barra de anúncios atualizada no site.");
            $("[data-dirty]", root).textContent = "";
          }
        });
      }
    };
  }

  /* ==========================================================================
     Assistente virtual
     ========================================================================== */
  function pageAssistant() {
    const overrides = Object.assign({}, data.faqOverrides);
    const faqs = ASSISTANT_ORIGINAL.filter((f) => !["saudacao", "obrigado"].includes(f.id));
    return {
      title: "Assistente virtual", narrow: true,
      html: `
        ${pageHead("Assistente virtual", "Edite as respostas que o assistente do site dá para cada assunto. Ele reconhece as perguntas pelas palavras listadas.")}
        <div class="notice">${I("info")}<div>Escreva como você falaria com o cliente. Para mostrar o número de parcelas, o horário ou o Instagram configurados, use <strong>{parcelas}</strong>, <strong>{horario}</strong> e <strong>{instagram}</strong>.</div></div>
        <div class="stack">
          ${faqs.map((f) => `
            <section class="card">
              <div class="card__head"><h2>${esc(f.label)}</h2>${overrides[f.id] ? `<button class="btn btn--ghost btn--sm" type="button" data-restore="${f.id}">Restaurar original</button>` : ""}</div>
              <div class="card__body form">
                <div class="field">
                  <label class="sr-only" for="fq-${f.id}">Resposta sobre ${esc(f.label)}</label>
                  <textarea class="textarea" id="fq-${f.id}" data-faq="${f.id}" rows="3">${esc(overrides[f.id] || f.answer)}</textarea>
                  <p class="field__hint">Entende perguntas com: ${esc(f.keywords.slice(0, 8).join(", "))}${f.keywords.length > 8 ? "…" : ""}</p>
                </div>
              </div>
            </section>`).join("")}
        </div>
        <div class="savebar"><span class="savebar__text" data-dirty></span><button class="btn btn--primary" type="button" data-save>${I("check")} Salvar respostas</button></div>`,
      mount(root) {
        root.addEventListener("input", () => { $("[data-dirty]", root).textContent = "Alterações não salvas"; });
        root.addEventListener("click", (e) => {
          const r = e.target.closest("[data-restore]");
          if (r) { const f = faqs.find((x) => x.id === r.dataset.restore); $(`[data-faq="${f.id}"]`, root).value = f.answer; $("[data-dirty]", root).textContent = "Alterações não salvas"; }
          if (e.target.closest("[data-save]")) {
            const next = {};
            $$("[data-faq]", root).forEach((el) => {
              const f = faqs.find((x) => x.id === el.dataset.faq);
              const v = el.value.trim();
              if (v && v !== f.answer) next[f.id] = v;
            });
            data.faqOverrides = next;
            save("Respostas do assistente salvas."); route();
          }
        });
      }
    };
  }

  /* ==========================================================================
     Configurações
     ========================================================================== */
  let installPrompt = null;
  window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); installPrompt = e; });

  function phoneMask(v) {
    const d = digits(v).replace(/^55(?=\d{10,11}$)/, "").slice(0, 11);
    if (d.length <= 2) return d;
    if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
    return `(${d.slice(0, 2)}) ${d.slice(2, d.length - 4)}-${d.slice(-4)}`;
  }

  function pageSettings() {
    const cfg = data.config;
    return {
      title: "Configurações", narrow: true,
      html: `
        ${pageHead("Configurações", "Dados da loja que aparecem no site.")}
        <form data-form novalidate class="stack">
          <section class="card">
            <div class="card__head"><h2>Dados da loja</h2></div>
            <div class="card__body form">
              <div class="row row--2">
                <div class="field"><label for="sf-brand">Nome da loja</label><input class="input" id="sf-brand" name="brand" value="${esc(cfg.brand)}"></div>
                <div class="field"><label for="sf-name">Seu nome no painel</label><input class="input" id="sf-name" name="ownerName" value="${esc(data.users.loja.name)}"></div>
              </div>
              <div class="row row--2">
                <div class="field">
                  <label for="sf-wa">WhatsApp da loja</label>
                  <input class="input" id="sf-wa" name="whatsapp" inputmode="tel" value="${esc(cfg.whatsapp === "5500000000000" ? "" : phoneMask(cfg.whatsapp))}" placeholder="(00) 00000-0000">
                  <p class="field__hint">Recebe os pedidos e a lista VIP.</p>
                </div>
                <div class="field">
                  <label for="sf-ig">Instagram</label>
                  <div class="affix"><span>@</span><input class="input" id="sf-ig" name="instagram" value="${esc(cfg.instagram)}" style="padding-left:2rem"></div>
                </div>
              </div>
              <div class="row row--2">
                <div class="field"><label for="sf-hours">Horário de atendimento</label><input class="input" id="sf-hours" name="hours" value="${esc(cfg.hours)}" placeholder="Seg a Sáb · 9h às 19h"></div>
                <div class="field">
                  <label for="sf-inst">Parcelamento sem juros</label>
                  <select class="select" id="sf-inst" name="installments">${Array.from({ length: 12 }, (_, i) => i + 1).map((n) => `<option value="${n}" ${n === +cfg.installments ? "selected" : ""}>${n === 1 ? "À vista" : `Até ${n}x`}</option>`).join("")}</select>
                </div>
              </div>
              <div class="field"><label for="sf-greet">Mensagem padrão do WhatsApp</label><textarea class="textarea" id="sf-greet" name="whatsappGreeting" rows="2">${esc(cfg.whatsappGreeting)}</textarea></div>
            </div>
          </section>
          <section class="card">
            <div class="card__head"><h2>Senha do painel</h2></div>
            <div class="card__body form">
              <div class="row row--2">
                <div class="field"><label for="sf-pass">Nova senha</label><input class="input" id="sf-pass" name="pass" type="password" autocomplete="new-password" placeholder="Deixe em branco para manter"></div>
                <div class="field"><label for="sf-pass2">Repita a senha</label><input class="input" id="sf-pass2" name="pass2" type="password" autocomplete="new-password"></div>
              </div>
            </div>
          </section>
          <div class="savebar"><span class="savebar__text" data-dirty></span><button class="btn btn--primary" type="submit">${I("check")} Salvar configurações</button></div>
        </form>

        <section class="card mt">
          <div class="card__head"><h2>Usar como aplicativo</h2></div>
          <div class="card__body form">
            <p class="muted">No celular, abra este painel no navegador e toque em <strong>Compartilhar → Adicionar à Tela de Início</strong> (iPhone) ou <strong>⋮ → Instalar app</strong> (Android). Ele ganha ícone e abre em tela cheia, como um aplicativo.</p>
            <button class="btn btn--secondary" type="button" data-install ${installPrompt ? "" : "hidden"} style="justify-self:start">${I("phone")} Instalar agora</button>
          </div>
        </section>

        <section class="card">
          <div class="card__head"><h2>Cópia de segurança</h2></div>
          <div class="card__body form">
            <p class="muted">Baixe uma cópia com todos os produtos, cupons, pedidos e clientes. Guarde de vez em quando, principalmente antes de trocar de aparelho.</p>
            <div class="page-head__actions">
              <button class="btn btn--secondary" type="button" data-backup>${I("download")} Baixar cópia</button>
              <label class="btn btn--secondary">${I("upload")} Restaurar cópia<input type="file" accept="application/json,.json" hidden data-restore></label>
            </div>
          </div>
        </section>`,
      mount(root) {
        const form = $("[data-form]", root);
        form.addEventListener("input", (e) => {
          $("[data-dirty]", root).textContent = "Alterações não salvas";
          if (e.target.name === "whatsapp") e.target.value = phoneMask(e.target.value);
        });
        form.addEventListener("submit", (e) => {
          e.preventDefault();
          const wa = digits(form.whatsapp.value);
          if (wa && wa.length < 10) return toast("WhatsApp incompleto: coloque DDD + número.", true);
          if (form.pass.value && form.pass.value !== form.pass2.value) return toast("As senhas não são iguais.", true);
          if (form.pass.value && form.pass.value.length < 6) return toast("Use uma senha com pelo menos 6 caracteres.", true);
          Object.assign(data.config, {
            brand: form.brand.value.trim() || "Essenza",
            whatsapp: wa ? "55" + wa : "5500000000000",
            instagram: form.instagram.value.trim().replace(/^@/, ""),
            hours: form.hours.value.trim(),
            installments: +form.installments.value,
            whatsappGreeting: form.whatsappGreeting.value.trim()
          });
          data.users.loja.name = form.ownerName.value.trim() || "Loja";
          if (form.pass.value) data.users.loja.password = form.pass.value;
          save("Configurações salvas."); route();
        });
        root.addEventListener("click", async (e) => {
          if (e.target.closest("[data-backup]")) download(`essenza-copia-${todayISO()}.json`, S.exportJSON(), "application/json");
          if (e.target.closest("[data-install]") && installPrompt) { installPrompt.prompt(); installPrompt = null; }
        });
        $("[data-restore]", root).addEventListener("change", async (e) => {
          const file = e.target.files[0];
          if (!file) return;
          if (!(await confirmBox({ title: "Restaurar esta cópia?", text: "Tudo o que está no painel agora será trocado pelo conteúdo da cópia.", ok: "Restaurar", danger: true }))) return;
          try { data = S.importJSON(await file.text()); toast("Cópia restaurada."); route(); }
          catch (err) { toast("Arquivo inválido. Use uma cópia baixada deste painel.", true); }
        });
      }
    };
  }

  /* ==========================================================================
     Administração (só o desenvolvedor)
     ========================================================================== */
  function installmentState(inst) {
    const t = todayISO();
    if (inst.paidAt) return { cls: "pill--green", label: `Pago em ${dateBR(inst.paidAt)}`, late: 0 };
    const d = daysBetween(inst.due, t);
    if (d > 0) return { cls: "pill--red", label: `Atrasada ${d} ${d === 1 ? "dia" : "dias"}`, late: d };
    if (d === 0) return { cls: "pill--amber", label: "Vence hoje", late: 0 };
    return { cls: "pill--gray", label: `Em aberto`, late: 0 };
  }

  function pageAdmin() {
    const b = data.billing;
    const paid = b.installments.filter((i) => i.paidAt).reduce((s, i) => s + i.value, 0) + (b.entryPaid ? b.entry : 0);
    const owed = b.total - paid;
    const late = b.installments.map(installmentState).reduce((m, s) => Math.max(m, s.late), 0);
    const next = b.installments.find((i) => !i.paidAt);
    let advice = "";
    if (late >= 60) advice = `<div class="notice notice--bad">${I("alert")}<div><strong>${late} dias de atraso.</strong> Pelo contrato (Cláusula 9), já dá para encerrar e cobrar o saldo no juizado ou com protesto.</div></div>`;
    else if (late >= 10) advice = `<div class="notice notice--bad">${I("alert")}<div><strong>${late} dias de atraso.</strong> Pelo contrato (Cláusula 4), você pode suspender o site até o pagamento. ${data.site.active ? `<button class="btn btn--danger btn--sm" type="button" data-suspend-now style="margin-left:.4rem">Suspender agora</button>` : "O site já está suspenso."}</div></div>`;
    else if (late >= 5) advice = `<div class="notice notice--warn">${I("alert")}<div><strong>${late} dias de atraso.</strong> Envie o aviso por escrito com a data da suspensão (dia ${10 - late + new Date().getDate()}).</div></div>`;
    else if (late >= 1) advice = `<div class="notice notice--warn">${I("alert")}<div><strong>${late} ${late === 1 ? "dia" : "dias"} de atraso.</strong> Mande um lembrete amigável no WhatsApp.</div></div>`;

    return {
      title: "Administração",
      html: `
        ${pageHead("Administração", "Só você vê esta área. A loja não tem acesso.")}
        ${advice}
        <div class="cols cols--half">
          <section class="card">
            <div class="card__head"><h2>Site</h2>${data.site.active ? `<span class="pill pill--green">No ar</span>` : `<span class="pill pill--red">Suspenso</span>`}</div>
            <div class="card__body form">
              ${switchHTML("siteActive", data.site.active, "Site no ar", "Desligado, o site mostra só a página de manutenção e o painel da loja avisa", "switch--danger")}
              <div class="field"><label for="ad-title">Título da página de manutenção</label><input class="input" id="ad-title" data-site-title value="${esc(data.site.title)}"></div>
              <div class="field"><label for="ad-msg">Mensagem</label><textarea class="textarea" id="ad-msg" data-site-msg rows="2">${esc(data.site.message)}</textarea>
                <p class="field__hint">Neutra, sem citar pagamento: expor o cliente pode virar processo.</p></div>
              <div class="page-head__actions">
                <button class="btn btn--primary" type="button" data-site-save>${I("check")} Salvar</button>
                <a class="btn btn--secondary" href="../index.html" target="_blank" rel="noopener">${I("external")} Ver o site</a>
              </div>
            </div>
          </section>
          <section class="card">
            <div class="card__head"><h2>Resumo do contrato</h2></div>
            <div class="card__body">
              ${b.total ? `
                <div class="row row--2">
                  <div><span class="muted">Recebido</span><div class="big-money" style="color:var(--green)">${fmt(paid)}</div></div>
                  <div><span class="muted">Falta receber</span><div class="big-money">${fmt(owed)}</div></div>
                </div>
                <div class="divider mt"></div>
                <p class="mt">${next ? `Próxima parcela: <strong>${fmt(next.value)}</strong> em <strong>${dateBR(next.due)}</strong>` : `<strong>Contrato quitado.</strong> Transfira o site para o cliente (Cláusula 5.2).`}</p>`
              : `<p class="muted">Preencha o valor e as parcelas abaixo para acompanhar os pagamentos.</p>`}
            </div>
          </section>
        </div>

        <section class="card mt">
          <div class="card__head"><h2>Parcelas</h2></div>
          <div class="card__body form">
            <div class="row row--3">
              <div class="field"><label for="bl-total">Valor total</label><div class="affix"><span>R$</span><input class="input" id="bl-total" data-bl="total" inputmode="decimal" value="${esc(b.total ? numStr(b.total) : "")}"></div></div>
              <div class="field"><label for="bl-entry">Entrada</label><div class="affix"><span>R$</span><input class="input" id="bl-entry" data-bl="entry" inputmode="decimal" value="${esc(b.entry ? numStr(b.entry) : "")}"></div></div>
              <div class="field"><label for="bl-n">Nº de parcelas</label><input class="input" id="bl-n" data-bl="n" inputmode="numeric" value="${b.installments.length || ""}" placeholder="Ex.: 5"></div>
            </div>
            <div class="row row--3">
              <div class="field"><label for="bl-first">1º vencimento</label><input class="input" id="bl-first" data-bl="first" type="date" value="${esc((b.installments[0] && b.installments[0].due) || data.firstDue)}"></div>
              <div class="field" style="align-self:end">${switchHTML("entryPaid", !!b.entryPaid, "Entrada paga")}</div>
              <div class="field" style="align-self:end"><button class="btn btn--secondary" type="button" data-generate>${I("calendar")} Gerar parcelas</button></div>
            </div>
          </div>
          ${b.installments.length ? `<table class="table table--cards">
            <thead><tr><th>Parcela</th><th>Vencimento</th><th class="num">Valor</th><th>Situação</th><th></th></tr></thead>
            <tbody>${b.installments.map((inst, i) => { const st = installmentState(inst); return `
              <tr>
                <td class="cell-main cell-main--full"><strong>${i + 1}ª parcela</strong></td>
                <td data-label="Vencimento">${dateBR(inst.due)}</td>
                <td data-label="Valor" class="num">${fmt(inst.value)}</td>
                <td data-label="Situação"><span class="pill ${st.cls}">${esc(st.label)}</span></td>
                <td class="cell-end cell-end--row" style="text-align:right">${inst.paidAt
                  ? `<button class="btn btn--ghost btn--sm" type="button" data-unpay="${i}">Desfazer</button>`
                  : `<button class="btn btn--secondary btn--sm" type="button" data-pay="${i}">${I("check")} Marcar pago</button>`}</td>
              </tr>`; }).join("")}</tbody>
          </table>` : ""}
          <div class="card__foot">Atraso segue o contrato: lembrete no 1º dia, aviso por escrito no 5º, suspensão a partir do 10º, rescisão no 60º.</div>
        </section>

        <section class="card mt">
          <div class="card__head"><h2>Zerar testes</h2></div>
          <div class="card__body form">
            <p class="muted">Antes de entregar ao cliente: apaga os pedidos e os cadastros da lista VIP feitos em teste e volta os usos dos cupons para zero. Produtos, cupons e configurações continuam.</p>
            <p><strong>${data.orders.length}</strong> ${data.orders.length === 1 ? "pedido" : "pedidos"} · <strong>${data.leads.length}</strong> ${data.leads.length === 1 ? "cadastro" : "cadastros"} na lista VIP</p>
            <button class="btn btn--danger" type="button" data-zero style="justify-self:start" ${data.orders.length || data.leads.length || data.coupons.some((c) => c.used) ? "" : "disabled"}>${I("trash")} Zerar pedidos e clientes</button>
          </div>
        </section>

        <section class="card mt">
          <div class="card__head"><h2>Senha de administrador</h2></div>
          <div class="card__body form">
            <div class="row row--2">
              <div class="field"><label for="ad-pass">Nova senha</label><input class="input" id="ad-pass" type="password" autocomplete="new-password" data-admin-pass></div>
              <div class="field" style="align-self:end"><button class="btn btn--secondary" type="button" data-admin-pass-save>${I("lock")} Trocar senha</button></div>
            </div>
            <p class="field__hint">Usuário: <strong>admin</strong>. A senha da loja fica em Configurações.</p>
          </div>
        </section>`,
      mount(root) {
        const setActive = async (on) => {
          if (!on && !(await confirmBox({ title: "Suspender o site?", text: "Quem acessar verá só a página de manutenção. Nada é apagado e você pode reativar quando quiser.", ok: "Suspender", danger: true }))) {
            $('input[name="siteActive"]', root).checked = true; return;
          }
          data.site.active = on;
          save(on ? "Site reativado. Já está no ar." : "Site suspenso."); route();
        };
        root.addEventListener("change", (e) => {
          if (e.target.name === "siteActive") setActive(e.target.checked);
          if (e.target.name === "entryPaid") { data.billing.entryPaid = e.target.checked; save("Entrada atualizada."); route(); }
        });
        root.addEventListener("click", async (e) => {
          const t = e.target;
          if (t.closest("[data-suspend-now]")) setActive(false);
          if (t.closest("[data-site-save]")) {
            data.site.title = $("[data-site-title]", root).value.trim() || "Site em manutenção";
            data.site.message = $("[data-site-msg]", root).value.trim();
            save("Página de manutenção salva.");
          }
          if (t.closest("[data-generate]")) {
            const total = num($('[data-bl="total"]', root).value), entry = num($('[data-bl="entry"]', root).value);
            const n = parseInt($('[data-bl="n"]', root).value, 10), first = $('[data-bl="first"]', root).value;
            if (!(total > 0) || !(n > 0) || !first) return toast("Preencha valor total, nº de parcelas e 1º vencimento.", true);
            if (entry >= total) return toast("A entrada precisa ser menor que o total.", true);
            if (b.installments.some((x) => x.paidAt) && !(await confirmBox({ title: "Refazer as parcelas?", text: "Já tem parcela marcada como paga. As parcelas serão recriadas do zero.", ok: "Refazer", danger: true }))) return;
            const each = Math.round(((total - entry) / n) * 100) / 100;
            const [y, m, d] = first.split("-").map(Number);
            data.billing = {
              ...b, total, entry, dueDay: d,
              installments: Array.from({ length: n }, (_, i) => {
                const dt = new Date(y, m - 1 + i, 1);
                const last = new Date(dt.getFullYear(), dt.getMonth() + 1, 0).getDate();
                dt.setDate(Math.min(d, last));
                const value = i === n - 1 ? Math.round((total - entry - each * (n - 1)) * 100) / 100 : each;
                return { n: i + 1, due: `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`, value, paidAt: "" };
              })
            };
            save(`${n} parcelas de ${fmt(each)} criadas.`); route();
          }
          const pay = t.closest("[data-pay]"); if (pay) { b.installments[+pay.dataset.pay].paidAt = todayISO(); save("Parcela marcada como paga."); route(); }
          const unpay = t.closest("[data-unpay]"); if (unpay) { b.installments[+unpay.dataset.unpay].paidAt = ""; save("Pagamento desfeito."); route(); }
          if (t.closest("[data-zero]")) {
            if (await confirmBox({ title: "Zerar pedidos e clientes?", text: "Todos os pedidos e cadastros da lista VIP serão apagados. Não dá para desfazer.", ok: "Zerar", danger: true })) {
              data.orders = []; data.leads = [];
              data.coupons.forEach((c) => { c.used = 0; });
              save("Pronto: pedidos e clientes zerados."); route();
            }
          }
          if (t.closest("[data-admin-pass-save]")) {
            const v = $("[data-admin-pass]", root).value;
            if (v.length < 6) return toast("Use uma senha com pelo menos 6 caracteres.", true);
            data.users.admin.password = v; save("Senha de administrador trocada."); $("[data-admin-pass]", root).value = "";
          }
        });
      }
    };
  }

  /* ==========================================================================
     Início do painel
     ========================================================================== */
  if (location.protocol.startsWith("http") && "serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
  // Mantém o painel igual em várias abas abertas
  window.addEventListener("storage", (e) => { if (e.key === "essenza-dados-v1" && role) { data = S.reload(); route(); } });
  route();
})();
