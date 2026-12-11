/**
 * ESSENZA — Dados da loja (compartilhados entre o site e o painel).
 *
 * MODO DEMONSTRAÇÃO: os dados ficam salvos no navegador (localStorage).
 * O que for alterado no painel aparece no site NO MESMO NAVEGADOR.
 * Para valer para todo mundo (vários aparelhos, pedidos e cadastros chegando
 * de verdade), troque as funções read()/write() por um banco de dados online
 * (ex.: Supabase). O resto do site e do painel não precisa mudar.
 *
 * Ordem dos scripts no site: config.js → products.js → store.js → (resto).
 */
(function () {
  "use strict";

  const KEY = "essenza-dados-v1";
  const clone = (v) => JSON.parse(JSON.stringify(v));
  const slug = (s) => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "item";
  const today = () => new Date().toISOString().slice(0, 10);
  const daysAgo = (n, h = 12) => { const d = new Date(); d.setDate(d.getDate() - n); d.setHours(h, 0, 0, 0); return d.toISOString(); };

  /* ---------- Dados iniciais (vêm dos arquivos do site) ---------- */
  function defaults() {
    const products = clone(window.PRODUCTS || []).map((p) => ({ visible: true, soldOut: false, images: p.image ? [p.image] : [], ...p }));
    const firstDue = new Date(); firstDue.setMonth(firstDue.getMonth() + 1); firstDue.setDate(10);
    return {
      version: 1,
      config: clone(window.CONFIG || {}),
      categories: clone(window.CATEGORIES || []),
      products,
      coupons: [
        { code: "BEMVINDO10", type: "percent", value: 10, min: 0, start: "", end: "", limit: 0, used: 0, active: true, categories: [], note: "Primeira compra" },
        { code: "VIP50", type: "fixed", value: 50, min: 400, start: "", end: "", limit: 100, used: 3, active: true, categories: [], note: "Lista VIP" }
      ],
      announcements: ["Nova coleção disponível", "Envio para todo o Brasil", "Parcele em até 6x sem juros", "Atendimento pelo WhatsApp"],
      faqOverrides: {},
      // Exemplos para a apresentação (podem ser apagados no painel)
      leads: [
        { id: "l1", name: "Rafael Souza", phone: "(11) 98765-4321", date: daysAgo(0, 10), source: "Lista VIP", demo: true },
        { id: "l2", name: "Bruno Almeida", phone: "(21) 99876-5432", date: daysAgo(1, 15), source: "Lista VIP", demo: true },
        { id: "l3", name: "Thiago Lima", phone: "(31) 98123-4567", date: daysAgo(3, 19), source: "Lista VIP", demo: true },
        { id: "l4", name: "Gustavo Rocha", phone: "(41) 99234-5678", date: daysAgo(6, 11), source: "Lista VIP", demo: true }
      ],
      orders: [
        { id: "o6", date: daysAgo(0, 9), productId: "polo-essenza", name: "Polo Essenza Piquet", color: "Preto", size: "M", qty: 2, unit: 199.9, coupon: "BEMVINDO10", discount: 39.98, total: 359.82, status: "novo", demo: true },
        { id: "o5", date: daysAgo(1, 14), productId: "calca-alfaiataria-slim", name: "Calça de Alfaiataria Slim", color: "Grafite", size: "42", qty: 1, unit: 389.9, coupon: "", discount: 0, total: 389.9, status: "conversa", demo: true },
        { id: "o4", date: daysAgo(2, 18), productId: "relogio-classico", name: "Relógio Clássico Dourado", color: "Couro preto", size: "Único", qty: 1, unit: 689.9, coupon: "VIP50", discount: 50, total: 639.9, status: "pago", demo: true },
        { id: "o3", date: daysAgo(4, 13), productId: "camisa-social-slim", name: "Camisa Social Slim Fit", color: "Branco", size: "G", qty: 1, unit: 289.9, coupon: "", discount: 0, total: 289.9, status: "enviado", demo: true },
        { id: "o2", date: daysAgo(5, 16), productId: "cinto-couro", name: "Cinto Couro Fivela Dourada", color: "Marrom", size: "100", qty: 1, unit: 189.9, coupon: "", discount: 0, total: 189.9, status: "enviado", demo: true },
        { id: "o1", date: daysAgo(8, 20), productId: "camisa-linho", name: "Camisa de Linho", color: "Areia", size: "M", qty: 1, unit: 269.9, coupon: "", discount: 0, total: 269.9, status: "cancelado", demo: true }
      ],
      // Controle do desenvolvedor (só aparece no acesso de administrador)
      site: { active: true, title: "Site em manutenção", message: "Estamos fazendo melhorias. Voltamos em breve." },
      billing: {
        total: 0, entry: 0, dueDay: 10,
        installments: [] // { n, due: "AAAA-MM-DD", value, paidAt: "" }
      },
      users: {
        loja: { name: "Loja Essenza", password: "essenza123" },
        admin: { name: "Desenvolvedor", password: "admin2026" }
      },
      firstDue: firstDue.toISOString().slice(0, 10)
    };
  }

  /* ---------- Leitura e gravação ---------- */
  function read() { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } }
  function write(data) {
    try { localStorage.setItem(KEY, JSON.stringify(data)); return true; }
    catch (e) { return false; } // espaço cheio (fotos grandes demais)
  }

  let cache = null;
  function load() {
    if (cache) return cache;
    const base = defaults();
    const saved = read();
    cache = saved ? { ...base, ...saved, config: { ...base.config, ...(saved.config || {}) }, users: { ...base.users, ...(saved.users || {}) } } : base;
    return cache;
  }
  function save(data) {
    cache = data || cache;
    return write(cache);
  }
  function reload() { cache = null; return load(); }
  function reset() { localStorage.removeItem(KEY); cache = null; return load(); }
  function exportJSON() { return JSON.stringify(load(), null, 2); }
  function importJSON(text) {
    const data = JSON.parse(text);
    if (!data || !Array.isArray(data.products)) throw new Error("Arquivo inválido");
    cache = null; write(data); return load();
  }
  function hasSavedData() { return !!read(); }

  /* ---------- Cupons ---------- */
  const money = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
  function couponLabel(c) {
    if (c.type === "percent") return `${c.value}% de desconto`;
    if (c.type === "fixed") return `${money.format(c.value)} de desconto`;
    return "Frete grátis";
  }
  function checkCoupon(code, subtotal, product) {
    const data = load();
    const c = data.coupons.find((x) => x.code.toUpperCase() === String(code || "").trim().toUpperCase());
    const now = today();
    if (!c || !c.active) return { ok: false, message: "Cupom inválido ou desativado." };
    if (c.start && now < c.start) return { ok: false, message: "Este cupom ainda não está valendo." };
    if (c.end && now > c.end) return { ok: false, message: "Este cupom já venceu." };
    if (c.limit && c.used >= c.limit) return { ok: false, message: "Este cupom atingiu o limite de usos." };
    if (c.categories && c.categories.length && product && !c.categories.includes(product.category)) {
      return { ok: false, message: "Este cupom não vale para esta peça." };
    }
    if (c.min && subtotal < c.min) return { ok: false, message: `Válido para compras a partir de ${money.format(c.min)}.` };
    let discount = 0;
    if (c.type === "percent") discount = Math.round(subtotal * c.value) / 100;
    if (c.type === "fixed") discount = Math.min(c.value, subtotal);
    return { ok: true, coupon: c, discount, total: subtotal - discount, label: couponLabel(c) };
  }

  /* ---------- Registros vindos do site ---------- */
  function logOrder(order) {
    const data = load();
    data.orders.unshift({ id: "o" + Date.now(), date: new Date().toISOString(), status: "novo", ...order });
    if (order.coupon) { const c = data.coupons.find((x) => x.code === order.coupon); if (c) c.used = (c.used || 0) + 1; }
    data.orders = data.orders.slice(0, 500);
    save(data);
  }
  function addLead(lead) {
    const data = load();
    data.leads.unshift({ id: "l" + Date.now(), date: new Date().toISOString(), source: "Lista VIP", ...lead });
    save(data);
  }

  /* ---------- Aplica os dados no site ---------- */
  function applyToSite() {
    const data = load();
    if (window.CONFIG) Object.assign(window.CONFIG, data.config);
    window.CATEGORIES = data.categories;
    window.PRODUCTS = data.products
      .filter((p) => p.visible !== false)
      .map((p) => {
        const out = { ...p };
        if (Array.isArray(p.images) && p.images.length) out.image = p.images[0];
        if (p.soldOut) out.badge = "Esgotado";
        return out;
      });

    // Site suspenso pelo desenvolvedor: mostra só a página de manutenção
    if (data.site && data.site.active === false && !/\/painel\//.test(location.pathname)) {
      window.ESSENZA_SUSPENDED = true;
      const render = () => {
        document.title = `${data.config.brand || "Essenza"} · ${data.site.title}`;
        document.body.className = "is-suspended";
        document.body.innerHTML = `
          <main style="min-height:100vh;display:grid;place-items:center;padding:2rem;text-align:center;background:#e9dabd;color:#231f1a;font-family:Jost,system-ui,sans-serif">
            <div style="max-width:28rem">
              <img src="assets/logo-escuro.png" alt="${data.config.brand || "Essenza"}" style="width:170px;margin:0 auto 2rem;display:block">
              <h1 style="font-family:'Cormorant Garamond',Georgia,serif;font-weight:500;font-size:2.2rem;margin:0 0 .8rem">${esc(data.site.title)}</h1>
              <p style="margin:0;color:#4d4740;line-height:1.6">${esc(data.site.message)}</p>
            </div>
          </main>`;
      };
      if (document.body) render(); else document.addEventListener("DOMContentLoaded", render);
      return;
    }

    // Barra de anúncios
    const marquee = document.querySelector("[data-marquee]");
    if (marquee && data.announcements && data.announcements.length) {
      const items = data.announcements.filter(Boolean);
      const reps = Math.max(2, Math.ceil(8 / items.length));
      const li = Array.from({ length: reps }, () => items).flat().map((t) => `<li>${esc(t)}</li>`).join("");
      marquee.innerHTML = `<ul class="marquee__group">${li}</ul><ul class="marquee__group" aria-hidden="true">${li}</ul>`;
    }
  }

  // Textos do assistente editados no painel
  function applyToAssistant(assistant) {
    const o = load().faqOverrides || {};
    (assistant.faqs || []).forEach((f) => { if (o[f.id]) f.answer = o[f.id]; });
  }

  function esc(s) { return String(s).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch])); }

  window.EssenzaStore = {
    load, reload, save, reset, exportJSON, importJSON, hasSavedData, defaults,
    checkCoupon, couponLabel, logOrder, addLead, applyToSite, applyToAssistant, slug
  };

  // No site, aplica na hora (antes de main.js / produto.js)
  if (!window.ESSENZA_PANEL) applyToSite();
})();
