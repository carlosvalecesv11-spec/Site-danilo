/**
 * ESSENZA — Assistente virtual (sem IA).
 *
 * Tira dúvidas a partir da base em js/assistant-data.js, busca peças no
 * catálogo (js/products.js), sugere tamanho e passa a conversa para o
 * WhatsApp quando precisa de um atendente.
 * A conversa fica guardada enquanto a aba estiver aberta (sessionStorage),
 * então continua igual ao trocar de página.
 */
(function () {
  "use strict";

  const DATA = window.ASSISTANT;
  if (!DATA || window.ESSENZA_SUSPENDED) return;
  if (window.EssenzaStore) window.EssenzaStore.applyToAssistant(DATA); // textos editados no painel
  const CONFIG = window.CONFIG || {};
  const PRODUCTS = window.PRODUCTS || [];
  const CATEGORIES = window.CATEGORIES || [];
  const STORE_KEY = "essenza-assistente-v1";
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const money = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
  const esc = (s) => String(s).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  const norm = (s) => " " + String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9,.$ ]+/g, " ").replace(/[.,](?!\d)/g, " ").replace(/\s+/g, " ").trim() + " ";
  const has = (text, kw) => text.includes(" " + norm(kw).trim() + " ");
  const waLink = (text) => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`;
  const igHandle = "@" + String(CONFIG.instagram || "essenza").replace(/^@/, "");
  const fill = (s) => String(s)
    .replace(/\{parcelas\}/g, CONFIG.installments || 6)
    .replace(/\{horario\}/g, CONFIG.hours || "em horário comercial")
    .replace(/\{instagram\}/g, igHandle)
    .replace(/\{marca\}/g, CONFIG.brand || "Essenza");
  // **negrito** → <strong>
  const rich = (s) => esc(fill(s)).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  const faqById = (id) => DATA.faqs.find((f) => f.id === id);
  const categoryName = (id) => (CATEGORIES.find((c) => c.id === id) || {}).name || "";

  // Página de produto: o assistente sabe qual peça a pessoa está vendo
  const pageProduct = /produto\.html$/.test(location.pathname)
    ? PRODUCTS.find((p) => p.id === new URLSearchParams(location.search).get("id"))
    : null;

  /* ---------- Estado ---------- */
  let state = load() || { messages: [], chips: [], flow: null, open: false, greeted: [], lastQuestion: "" };
  function load() { try { return JSON.parse(sessionStorage.getItem(STORE_KEY)); } catch (e) { return null; } }
  function save() { try { sessionStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* modo privado */ } }

  /* ---------- Ícones ---------- */
  const ICON_CHAT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4v-4h0A2.5 2.5 0 0 1 4 13.5Z"/><path d="M8.5 8.5h7M8.5 11.5h4.5"/></svg>';
  const ICON_CLOSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  const ICON_SEND = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12 20 4l-6 16-2.5-6.5Z"/><path d="M11.5 13.5 20 4"/></svg>';
  const ICON_RESET = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4"/></svg>';
  const ICON_WA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21c5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2Zm0 18.15a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24 4.54 0 8.24 3.7 8.24 8.24 0 4.55-3.7 8.24-8.25 8.24Zm4.52-6.17c-.25-.12-1.47-.72-1.7-.81-.23-.08-.39-.12-.56.13-.16.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.13-.15.17-.25.25-.42.08-.16.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.23.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.15-1.18-.06-.1-.22-.16-.47-.28Z"/></svg>';

  /* ---------- Montagem ---------- */
  const root = document.createElement("div");
  root.className = "ast";
  root.innerHTML = `
    <div class="ast-teaser" data-ast-teaser hidden>
      <button type="button" class="ast-teaser__text" data-ast-open>${esc(DATA.teaser)}</button>
      <button type="button" class="ast-teaser__close" data-ast-teaser-close aria-label="Dispensar">${ICON_CLOSE}</button>
    </div>
    <button type="button" class="ast-launcher" data-ast-toggle aria-expanded="false" aria-controls="ast-panel" aria-label="Abrir assistente virtual">
      <span class="ast-launcher__icon ast-launcher__icon--chat">${ICON_CHAT}</span>
      <span class="ast-launcher__icon ast-launcher__icon--close">${ICON_CLOSE}</span>
    </button>
    <section class="ast-panel" id="ast-panel" role="dialog" aria-label="${esc(DATA.name)}" hidden>
      <header class="ast-head">
        <img class="ast-head__logo" src="assets/emblem.png" alt="" width="34" height="34">
        <div class="ast-head__title">
          <strong>${esc(DATA.name)}</strong>
          <span><i class="ast-dot" aria-hidden="true"></i>${esc(DATA.status)}</span>
        </div>
        <button type="button" class="ast-head__btn" data-ast-reset aria-label="Recomeçar conversa" title="Recomeçar conversa">${ICON_RESET}</button>
        <button type="button" class="ast-head__btn" data-ast-close aria-label="Fechar assistente">${ICON_CLOSE}</button>
      </header>
      <div class="ast-log" data-ast-log role="log" aria-live="polite" aria-relevant="additions"></div>
      <div class="ast-chips" data-ast-chips></div>
      <form class="ast-form" data-ast-form autocomplete="off">
        <label class="sr-only" for="ast-input">Escreva sua dúvida</label>
        <input id="ast-input" type="text" data-ast-input placeholder="Escreva sua dúvida…" maxlength="300" enterkeyhint="send">
        <button type="submit" aria-label="Enviar">${ICON_SEND}</button>
      </form>
    </section>`;
  document.body.appendChild(root);
  document.body.classList.add("has-assistant");

  const $ = (sel) => root.querySelector(sel);
  const panel = $(".ast-panel");
  const log = $("[data-ast-log]");
  const chipsEl = $("[data-ast-chips]");
  const input = $("[data-ast-input]");
  const toggleBtn = $("[data-ast-toggle]");
  const teaser = $("[data-ast-teaser]");

  /* ---------- Abrir / fechar ---------- */
  const mobile = () => window.matchMedia("(max-width: 640px)").matches;
  function setOpen(open, { focus = true } = {}) {
    state.open = open; save();
    panel.hidden = !open;
    root.classList.toggle("is-open", open);
    toggleBtn.setAttribute("aria-expanded", open);
    toggleBtn.setAttribute("aria-label", open ? "Fechar assistente virtual" : "Abrir assistente virtual");
    document.documentElement.classList.toggle("ast-lock", open && mobile());
    hideTeaser();
    if (open) {
      if (!state.messages.length) startConversation();
      else if (pageProduct && !state.greeted.includes(pageProduct.id)) greetProduct();
      scrollDown(false);
      if (focus && !mobile()) setTimeout(() => input.focus(), 60);
    } else if (focus) {
      toggleBtn.focus();
    }
  }
  toggleBtn.addEventListener("click", () => setOpen(!state.open));
  $("[data-ast-close]").addEventListener("click", () => setOpen(false));
  root.addEventListener("click", (e) => { if (e.target.closest("[data-ast-open]")) setOpen(true); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && state.open && (root.contains(document.activeElement) || mobile())) setOpen(false);
  });
  $("[data-ast-reset]").addEventListener("click", () => {
    state = { messages: [], chips: [], flow: null, open: true, greeted: [], lastQuestion: "" };
    log.innerHTML = ""; renderChips([]); startConversation(); input.focus();
  });
  // Link dentro do chat (peça, categoria): fecha o painel antes de navegar
  log.addEventListener("click", (e) => {
    const a = e.target.closest("a[href]");
    if (!a) return;
    const pick = a.closest("[data-pick-size]");
    if (pick) { e.preventDefault(); pickSize(pick.dataset.pickSize); return; }
    if (!a.target) setOpen(false, { focus: false });
  });

  /* ---------- Chamada (teaser) ---------- */
  function hideTeaser() { teaser.hidden = true; }
  $("[data-ast-teaser-close]").addEventListener("click", () => { hideTeaser(); state.teaserDone = true; save(); });
  if (!state.teaserDone && !state.open) {
    setTimeout(() => {
      if (state.open || state.teaserDone) return;
      teaser.hidden = false; state.teaserDone = true; save();
      setTimeout(hideTeaser, 12000);
    }, 6000);
  }

  /* ---------- Mensagens ---------- */
  function scrollDown(smooth = true) {
    log.scrollTo({ top: log.scrollHeight, behavior: smooth && !reduceMotion ? "smooth" : "auto" });
  }
  function addMessage(from, html, persist = true) {
    const el = document.createElement("div");
    el.className = `ast-msg ast-msg--${from}`;
    el.innerHTML = html;
    log.appendChild(el);
    if (persist) { state.messages.push({ from, html }); if (state.messages.length > 60) state.messages.shift(); save(); }
    scrollDown();
    return el;
  }
  function typing() {
    const el = document.createElement("div");
    el.className = "ast-msg ast-msg--bot ast-typing";
    el.setAttribute("aria-label", "Digitando");
    el.innerHTML = "<i></i><i></i><i></i>";
    log.appendChild(el); scrollDown();
    return el;
  }
  // Resposta do assistente com o "digitando…" antes
  let queue = Promise.resolve();
  function bot(parts, chips) {
    queue = queue.then(() => new Promise((resolve) => {
      renderChips([]);
      const t = typing();
      const text = parts.map((p) => p.replace(/<[^>]+>/g, "")).join(" ");
      const wait = reduceMotion ? 150 : Math.min(1300, 450 + text.length * 6);
      setTimeout(() => {
        t.remove();
        addMessage("bot", parts.join(""));
        state.chips = chips || []; save();
        renderChips(state.chips);
        scrollDown();
        resolve();
      }, wait);
    }));
  }
  const p = (s) => `<p>${rich(s)}</p>`;

  /* ---------- Opções (chips) ---------- */
  // chip: { label, faq } ou { label, q } (texto de busca) ou { label, flow }
  const chipFaq = (id) => { const f = faqById(id); return f ? { label: f.label, faq: id } : null; };
  const chipList = (ids) => ids.map((c) => (typeof c === "string" ? chipFaq(c) : c)).filter(Boolean);
  function renderChips(chips) {
    chipsEl.innerHTML = chips.map((c, i) => `<button type="button" class="ast-chip" data-chip="${i}">${esc(c.label)}</button>`).join("");
    chipsEl.hidden = !chips.length;
  }
  chipsEl.addEventListener("click", (e) => {
    const b = e.target.closest("[data-chip]");
    if (!b) return;
    const chip = state.chips[+b.dataset.chip];
    if (!chip) return;
    addMessage("user", esc(chip.label));
    if (chip.faq) answerFaq(faqById(chip.faq));
    else if (chip.flow) handleFlow(chip.value, chip.label);
    else handleText(chip.q || chip.label);
  });

  /* ---------- Conversa ---------- */
  function startConversation() {
    if (pageProduct) {
      state.greeted.push(pageProduct.id);
      bot([p(DATA.greeting.split(".")[0] + "."), p(DATA.productGreeting.replace("{produto}", pageProduct.name))], chipList(DATA.productMenu));
    } else {
      bot([p(DATA.greeting)], chipList(DATA.menu));
    }
  }
  function greetProduct() {
    state.greeted.push(pageProduct.id); save();
    bot([p(DATA.productGreeting.replace("{produto}", pageProduct.name))], chipList(DATA.productMenu));
  }

  $("[data-ast-form]").addEventListener("submit", (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    input.value = "";
    addMessage("user", esc(text));
    state.lastQuestion = text;
    if (state.flow) handleFlow(null, text);
    else handleText(text);
  });

  /* ---------- Entendimento da pergunta ---------- */
  function scoreFaqs(text) {
    return DATA.faqs.map((f) => {
      let score = 0;
      f.keywords.forEach((kw) => { if (has(text, kw)) score += norm(kw).trim().split(" ").length; });
      return { faq: f, score };
    }).filter((r) => r.score > 0).sort((a, b) => b.score - a.score);
  }

  function parseQuery(text) {
    let t = text;
    const q = {};
    const take = (map) => {
      const pairs = [];
      Object.entries(map).forEach(([key, words]) => words.forEach((w) => pairs.push([key, norm(w).trim()])));
      pairs.sort((a, b) => b[1].length - a[1].length);
      for (const [key, w] of pairs) {
        if (t.includes(" " + w + " ")) { t = t.replace(" " + w + " ", " "); return key; }
      }
      return null;
    };
    q.type = take(DATA.typeWords);
    q.category = q.type ? "acessorios" : take(DATA.categoryWords);
    q.color = take(DATA.colorWords);
    if (/ (mais vendid|favorit|campeao|campeoes)/.test(text)) q.tag = "mais-vendido";
    else if (/ (lancamento|novidade|novos? |nova colecao|chegou)/.test(text)) q.tag = "novo";
    const max = text.match(/ (?:ate|menos de|abaixo de|no maximo|max) (?:r\$ ?)?(\d{2,4})/);
    if (max) q.max = +max[1];
    if (/ (barat|em conta|economic|mais acessivel)/.test(text)) q.sort = "asc";
    // Nome de peça específico (oxford, linho, piquet…)
    const named = PRODUCTS.filter((pr) => norm(pr.name).trim().split(" ").some((w) => w.length > 4 && !["camisa", "social", "calca", "alfaiataria", "relogio", "pulseira", "premium"].includes(w) && has(text, w)));
    if (named.length && named.length <= 3) q.ids = named.map((pr) => pr.id);
    q.any = !!(q.type || q.category || q.color || q.tag || q.max || q.sort || q.ids);
    q.rest = t; // texto sem as palavras de peça/cor, usado para achar o assunto
    return q;
  }

  const colorMatch = (pr, color) => {
    const words = DATA.colorWords[color] || [];
    return pr.colors.some((c) => words.some((w) => has(norm(c.name), w)));
  };
  function findProducts(q) {
    const filters = [
      ["ids", (pr) => q.ids.includes(pr.id)],
      ["type", (pr) => pr.type === q.type],
      ["category", (pr) => pr.category === q.category],
      ["color", (pr) => colorMatch(pr, q.color)],
      ["tag", (pr) => pr.tags.includes(q.tag)],
      ["max", (pr) => pr.price <= q.max]
    ].filter(([k]) => q[k]);
    const run = (fs) => PRODUCTS.filter((pr) => fs.every(([, fn]) => fn(pr)));
    let list = run(filters);
    // Sem resultado: solta a cor, depois o preço…, para não deixar a pessoa sem nada
    const dropped = [];
    for (const k of ["color", "max", "tag", "ids"]) {
      if (list.length) break;
      if (!q[k]) continue;
      dropped.push(k);
      list = run(filters.filter(([key]) => !dropped.includes(key)));
    }
    const relaxed = dropped[0] || null;
    if (q.sort === "asc") list = list.slice().sort((a, b) => a.price - b.price);
    return { list, relaxed };
  }

  function productCard(pr) {
    const photo = (pr.images && pr.images[0]) || pr.image;
    const media = photo ? `<img src="${esc(photo)}" alt="" loading="lazy">` : (window.pieceArt ? window.pieceArt(pr.type, pr.colors[0] && pr.colors[0].hex) : "");
    return `<a class="ast-card" href="produto.html?id=${encodeURIComponent(pr.id)}">
      <span class="ast-card__media" style="--tint:${esc((pr.colors[0] || {}).hex || "#ccc")}">${media}</span>
      <span class="ast-card__info"><span class="ast-card__name">${esc(pr.name)}</span>
      <span class="ast-card__price">${money.format(pr.price)}</span></span>
      <span class="ast-card__go" aria-hidden="true">›</span></a>`;
  }
  const cardsHTML = (list, max = 4) => `<div class="ast-cards">${list.slice(0, max).map(productCard).join("")}</div>`;

  function describe(q, { color = true } = {}) {
    const bits = [];
    if (q.type) bits.push((window.ACCESSORY_TYPES || []).find((a) => a.id === q.type)?.name.toLowerCase() || q.type);
    else if (q.category) bits.push(categoryName(q.category).toLowerCase());
    if (q.color && color) bits.push(`em ${q.color}`);
    if (q.max) bits.push(`até ${money.format(q.max)}`);
    return bits.join(" ");
  }

  function showProducts(q, intro) {
    const { list, relaxed } = findProducts(q);
    const parts = [];
    if (intro) parts.push(p(intro));
    if (!list.length) {
      bot([p("Não encontrei peças com essa descrição no momento. Dá uma olhada nas categorias, ou fale com um atendente que ele verifica para você.")], chipList(["pecas", "atendente"]));
      return;
    }
    const what = describe(q);
    if (relaxed === "color") parts.push(p(`No momento não temos ${describe(q, { color: false }) || "peças"} em ${q.color}, mas olha as opções que temos:`));
    else if (relaxed === "max") parts.push(p(`Nessa faixa de preço não encontrei, mas essas são as opções mais próximas:`));
    else if (!intro) parts.push(p(list.length === 1 ? "Encontrei esta peça para você:" : `Encontrei ${list.length} ${q.tag && !what ? (q.tag === "novo" ? "lançamentos" : "mais vendidos") : "opções"}${what ? ` de ${what}` : ""}${q.sort === "asc" ? ", da mais em conta para a mais cara" : ""}:`));
    parts.push(cardsHTML(list));
    if (list.length > 4 && !q.category) parts.push(`<p><a class="ast-link" href="index.html#${q.tag === "mais-vendido" ? "mais-vendidos" : "colecao"}">Ver a coleção completa →</a></p>`);
    if (list.length > 4 && q.category) parts.push(`<p><a class="ast-link" href="index.html?categoria=${encodeURIComponent(q.category)}#colecao">Ver todas as ${esc(categoryName(q.category).toLowerCase())} →</a></p>`);
    bot(parts, chipList(["tamanho", "comprar", "atendente"]));
  }

  function productsMenu(faq) {
    bot([p(faq.answer)], [
      ...CATEGORIES.map((c) => ({ label: c.short || c.name, q: c.id === "camisas-sociais" ? "camisa social" : c.short || c.name })),
      { label: "Mais vendidos", q: "mais vendidos" }
    ]);
  }

  function handoff(intro) {
    const lines = [`Olá! Vim pelo assistente do site da ${CONFIG.brand || "Essenza"}.`];
    if (pageProduct) lines.push(`Estou vendo a peça ${pageProduct.name}: ${location.href}`);
    if (state.lastQuestion) lines.push(`Minha dúvida: ${state.lastQuestion}`);
    bot([p(intro), `<p><a class="ast-wa" href="${esc(waLink(lines.join("\n")))}" target="_blank" rel="noopener">${ICON_WA}<span>Conversar no WhatsApp</span></a></p>`], chipList(["pecas", "envio", "pagamento"]));
  }

  function answerFaq(faq, extra = []) {
    if (!faq) return fallback();
    if (faq.action === "size") return startSize();
    if (faq.action === "handoff") return handoff(faq.answer);
    if (faq.action === "products-menu") return productsMenu(faq);
    const parts = [];
    // Tecido na página de uma peça: responde com os detalhes dela
    if (faq.id === "tecido" && pageProduct) {
      parts.push(p(`Detalhes da ${pageProduct.name}: ${pageProduct.details.join(" · ")}.`));
      parts.push(p(pageProduct.category === "acessorios"
        ? "Para conservar: evite contato com água e perfume, e guarde separado na embalagem Essenza."
        : "Para conservar: lave do avesso, em água fria e ciclo delicado, sem alvejante. Seque à sombra e guarde no cabide."));
    } else {
      parts.push(p(faq.answer));
    }
    if (faq.show) parts.push(cardsHTML(findProducts(faq.show).list));
    if (faq.link) parts.push(`<p><a class="ast-link" href="${esc(faq.link.href)}">${esc(faq.link.label)} →</a></p>`);
    if (faq.action === "instagram") parts.push(`<p><a class="ast-link" href="https://instagram.com/${esc(igHandle.slice(1))}" target="_blank" rel="noopener">Abrir ${esc(igHandle)} →</a></p>`);
    bot(parts.concat(extra), chipList(faq.chips || DATA.menu));
  }

  function fallback() {
    handoffChips(DATA.fallback);
  }
  function handoffChips(text) {
    bot([p(text)], chipList(["atendente", "pecas", "tamanho", "envio", "trocas", "pagamento"]));
  }

  const NO_PRODUCTS_WITH = ["atendente", "envio", "trocas", "horario", "loja", "instagram", "marca", "saudacao", "obrigado", "comprar", "desconto"];

  function handleText(raw) {
    const text = norm(raw);
    const q = parseQuery(text);
    let scores = scoreFaqs(q.rest);
    // "Oi, tem polo preta?" → a saudação não deve ganhar da pergunta
    if (scores.length && ["saudacao", "obrigado"].includes(scores[0].faq.id) && (scores.length > 1 || q.any)) {
      scores = scores.slice(1);
    }
    const best = scores[0];
    if (best && best.faq.id === "tamanho") return startSize(q);
    if (best && best.faq.id === "pecas" && q.any) return showProducts(q);
    if (best && (!q.any || best.score >= 2 || !["saudacao", "obrigado", "pecas"].includes(best.faq.id))) {
      const extra = [];
      if (q.any && !best.faq.show && !NO_PRODUCTS_WITH.includes(best.faq.id)) {
        const { list } = findProducts(q);
        if (list.length) extra.push(p("Separei também estas peças:"), cardsHTML(list, 3));
      }
      return answerFaq(best.faq, extra);
    }
    if (q.any) return showProducts(q);
    fallback();
  }

  /* ---------- Descobrir tamanho ---------- */
  const HEIGHTS = [["Até 1,70 m", 1.66], ["1,71 a 1,80 m", 1.76], ["1,81 a 1,90 m", 1.85], ["Acima de 1,90 m", 1.93]];
  const WEIGHTS = [["Até 65 kg", 62], ["66 a 78 kg", 72], ["79 a 90 kg", 85], ["91 a 102 kg", 96], ["Acima de 102 kg", 108]];

  function startSize(q = {}) {
    let piece = null;
    if (pageProduct) piece = pageProduct.category;
    else if (q.category) piece = q.category;
    if (piece === "acessorios") {
      const pr = pageProduct;
      const sizes = pr ? pr.sizes : null;
      bot([p(sizes && sizes.length > 1
        ? `A ${pr.name} vem nos tamanhos ${sizes.join(", ")}. Para cintos, escolha cerca de 10 cm a mais que a medida da sua cintura (ex.: cintura 90 cm → cinto 100). Pulseiras: P até 17 cm de punho, M até 19 cm, G acima disso.`
        : "Relógios têm pulseira ajustável. Para cintos, escolha cerca de 10 cm a mais que a medida da sua cintura (ex.: cintura 90 cm → cinto 100). Pulseiras: P até 17 cm de punho, M até 19 cm, G acima disso.")], chipList(["atendente", "pecas"]));
      return;
    }
    state.flow = { kind: "size", piece: piece === "calcas" ? "calca" : piece ? "top" : null, step: null };
    if (!state.flow.piece) {
      state.flow.step = "piece"; save();
      bot([p("Vamos descobrir! É para qual tipo de peça?")], [
        { label: "Camisa ou polo", flow: true, value: "top" },
        { label: "Calça", flow: true, value: "calca" }
      ]);
    } else {
      askHeight("Vamos descobrir! Primeiro: qual a sua altura?");
    }
  }
  function askHeight(text) {
    state.flow.step = "height"; save();
    bot([p(text)], HEIGHTS.map(([label, value]) => ({ label, flow: true, value })));
  }
  function askWeight() {
    state.flow.step = "weight"; save();
    bot([p("E o seu peso, mais ou menos?")], WEIGHTS.map(([label, value]) => ({ label, flow: true, value })));
  }
  function parseHeight(t) {
    let m = t.match(/(?:^|\D)(1)[,.](\d{1,2})(?!\d)/);
    if (m) return +(`1.${m[2].padEnd(2, "0")}`);
    m = t.match(/(?:^|\D)(1[4-9]\d|2[01]\d)(?!\d)/);
    return m ? +m[1] / 100 : null;
  }
  function parseWeight(t) {
    const m = t.match(/(?:^|\D)(\d{2,3})(?:[,.]\d)?(?!\d)/);
    const v = m ? +m[1] : null;
    return v && v >= 35 && v <= 200 ? v : null;
  }

  function handleFlow(value, raw) {
    const f = state.flow;
    if (!f) return handleText(raw);
    const text = norm(raw || "");
    if (f.step === "piece") {
      const v = value || (/calca/.test(text) ? "calca" : /camis|polo/.test(text) ? "top" : null);
      if (!v) return leaveFlowOr(raw, () => bot([p("É para camisa/polo ou para calça?")], state.chips));
      f.piece = v; return askHeight("Certo! Qual a sua altura?");
    }
    if (f.step === "height") {
      const v = value || parseHeight(text);
      if (!v) return leaveFlowOr(raw, () => bot([p("Não entendi a altura. Pode escrever assim: 1,78 — ou tocar numa das opções.")], state.chips));
      f.height = v; return askWeight();
    }
    if (f.step === "weight") {
      const v = value || parseWeight(text);
      if (!v) return leaveFlowOr(raw, () => bot([p("Não entendi o peso. Pode escrever só o número, por exemplo: 80 — ou tocar numa das opções.")], state.chips));
      f.weight = v;
      return finishSize();
    }
  }
  // Se no meio do teste a pessoa fizer outra pergunta, responde a pergunta
  function leaveFlowOr(raw, retry) {
    const scores = scoreFaqs(norm(raw || ""));
    if (scores.length && scores[0].faq.id !== "tamanho") { state.flow = null; save(); return handleText(raw); }
    retry();
  }

  function finishSize() {
    const { piece, height, weight } = state.flow;
    state.flow = null; save();
    let size, alt, scale;
    if (piece === "calca") {
      scale = ["38", "40", "42", "44", "46", "48"];
      const i = weight <= 62 ? 0 : weight <= 70 ? 1 : weight <= 79 ? 2 : weight <= 88 ? 3 : weight <= 97 ? 4 : 5;
      size = scale[i]; alt = scale[Math.min(i + 1, scale.length - 1)];
    } else {
      scale = ["P", "M", "G", "GG", "XGG"];
      let i = weight <= 65 ? 0 : weight <= 78 ? 1 : weight <= 90 ? 2 : weight <= 102 ? 3 : 4;
      if (height >= 1.86 && i < 2) i += 1; // mais alto: um tamanho acima pelo comprimento
      size = scale[i]; alt = scale[Math.min(i + 1, scale.length - 1)];
    }
    const parts = [p(`Pelo que você me contou, a sugestão é o tamanho **${size}**.${alt !== size ? ` Se gosta de um caimento mais solto, vá de ${alt}.` : ""}`)];
    const chips = chipList(["atendente", "trocas", "comprar"]);
    if (pageProduct) {
      const fits = pageProduct.sizes.includes(size) && (piece === "calca") === (pageProduct.category === "calcas");
      if (fits) parts.push(`<p data-pick-size="${esc(size)}"><a class="ast-link" href="#">Selecionar o tamanho ${esc(size)} nesta peça →</a></p>`);
      else if ((piece === "calca") === (pageProduct.category === "calcas")) parts.push(p(`Essa peça vem nos tamanhos ${pageProduct.sizes.join(", ")}. Vale falar com um atendente para ver a melhor opção.`));
    }
    parts.push(p("É uma sugestão aproximada: confira a tabela de medidas na página da peça. E se não servir, a primeira troca é facilitada."));
    bot(parts, chips);
  }

  // Marca o tamanho direto na página de produto
  function pickSize(size) {
    const radio = document.querySelector(`input[name="tamanho"][value="${CSS.escape(size)}"]`);
    if (!radio) return;
    radio.checked = true;
    radio.dispatchEvent(new Event("change", { bubbles: true }));
    if (mobile()) setOpen(false, { focus: false });
    radio.closest("fieldset, .pdp-option, label")?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
    bot([p(`Pronto, deixei o tamanho **${size}** selecionado. Agora é só tocar em "Pedir no WhatsApp".`)], chipList(["envio", "pagamento"]));
  }

  /* ---------- Restaura a conversa ao trocar de página ---------- */
  state.messages.forEach((m) => addMessage(m.from, m.html, false));
  renderChips(state.chips || []);
  // No celular o painel ocupa a tela toda: não reabre sozinho ao trocar de página
  if (state.open && !mobile()) setOpen(true, { focus: false });
  else if (state.open) { state.open = false; save(); }
})();
