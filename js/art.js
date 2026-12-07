/**
 * ESSENZA — Ilustrações das peças (placeholders enquanto não há fotos).
 * Cada desenho recebe a cor escolhida e é traçado em dourado.
 */
(function () {
  const GOLD = "#C8A96A";

  // Formas principais (preenchidas com a cor da peça) e detalhes (só traço).
  const PIECES = {
    "camisa-social": (c) => `
      <path class="piece" fill="${c}" d="M38 16 L27 20 Q21 23 19.5 30 L12 76 L19.5 78 L27.5 40 L28 90 L72 90 L72.5 40 L80.5 78 L88 76 L80.5 30 Q79 23 73 20 L62 16 Q50 21 38 16 Z"/>
      <path class="piece" fill="url(#shade)" stroke="none" d="M38 16 L27 20 Q21 23 19.5 30 L12 76 L19.5 78 L27.5 40 L28 90 L72 90 L72.5 40 L80.5 78 L88 76 L80.5 30 Q79 23 73 20 L62 16 Q50 21 38 16 Z"/>
      <path fill="${c}" d="M38 16 L43 29 L50 23 L57 29 L62 16 Q50 21 38 16 Z"/>
      <path d="M50 23 V90 M12.7 72 L20.2 74 M87.3 72 L79.8 74 M27.5 40 L28 32 M72.5 40 L72 32 M57 38 H66 V47 Q61.5 49 57 47 Z"/>
      ${[35, 46, 57, 68, 79].map((y) => `<circle class="btn-dot" cx="50" cy="${y}" r=".9"/>`).join("")}`,

    camisa: (c) => `
      <path class="piece" fill="${c}" d="M38 16 L26 20 L13 34 L21 44 L28 38 L28 90 L72 90 L72 38 L79 44 L87 34 L74 20 L62 16 Q50 21 38 16 Z"/>
      <path class="piece" fill="url(#shade)" stroke="none" d="M38 16 L26 20 L13 34 L21 44 L28 38 L28 90 L72 90 L72 38 L79 44 L87 34 L74 20 L62 16 Q50 21 38 16 Z"/>
      <path fill="${c}" d="M38 16 L35 27 L50 36 L65 27 L62 16 Q50 21 38 16 Z"/>
      <path d="M50 36 V90 M15.6 36.5 L23.2 41.6 M84.4 36.5 L76.8 41.6 M33 44 H42 V53 Q37.5 55 33 53 Z M33 47 H42"/>
      ${[44, 56, 68, 80].map((y) => `<circle class="btn-dot" cx="50" cy="${y}" r=".9"/>`).join("")}`,

    polo: (c) => `
      <path class="piece" fill="${c}" d="M38 16 L26 20 L14 33 L21.5 42 L28 37 L28 90 L72 90 L72 37 L78.5 42 L86 33 L74 20 L62 16 Q50 21 38 16 Z"/>
      <path class="piece" fill="url(#shade)" stroke="none" d="M38 16 L26 20 L14 33 L21.5 42 L28 37 L28 90 L72 90 L72 37 L78.5 42 L86 33 L74 20 L62 16 Q50 21 38 16 Z"/>
      <path fill="${c}" d="M38 16 L44 27 L50 22 L56 27 L62 16 Q50 21 38 16 Z"/>
      <path d="M47.5 22 V40 H52.5 V22 M16.4 30.4 L23.8 39.6 M83.6 30.4 L76.2 39.6 M28 86.5 H72"/>
      <path d="M63 30 l1.6 -2.6 l1.6 2.6" class="emblem"/>
      <circle class="btn-dot" cx="50" cy="29" r=".9"/><circle class="btn-dot" cx="50" cy="35" r=".9"/>`,

    calca: (c) => `
      <path class="piece" fill="${c}" d="M31 10 H69 L74 92 H57 L50 34 L43 92 H26 Z"/>
      <path class="piece" fill="url(#shade)" stroke="none" d="M31 10 H69 L74 92 H57 L50 34 L43 92 H26 Z"/>
      <path d="M30.6 16 H69.4 M37 10 V16 M50 10 V16 M63 10 V16 M50 16 V34 M33 17 Q39 23 37.5 30 M67 17 Q61 23 62.5 30 M38.5 20 L35 91 M61.5 20 L65 91" />`,

    relogio: (c) => `
      <path class="piece" fill="${c}" d="M40.5 33 L43 7 H57 L59.5 33 Z M40.5 67 L43 93 H57 L59.5 67 Z"/>
      <path class="piece" fill="url(#shade)" stroke="none" d="M40.5 33 L43 7 H57 L59.5 33 Z M40.5 67 L43 93 H57 L59.5 67 Z"/>
      <path d="M44 12 H56 M44 88 H56" opacity=".5"/>
      <circle cx="50" cy="50" r="20" fill="#C8A96A" fill-opacity=".18"/>
      <circle cx="50" cy="50" r="17" fill="#0d0d0c"/>
      <rect x="69.5" y="47.5" width="3.5" height="5" rx="1" fill="#0d0d0c"/>
      <path d="M50 35.5 V38.5 M50 61.5 V64.5 M35.5 50 H38.5 M61.5 50 H64.5 M50 50 L50 41 M50 50 L56.5 53.5"/>
      <circle class="btn-dot" cx="50" cy="50" r="1.1"/>`,

    pulseira: (c) => {
      const beads = [];
      const n = 18;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 - Math.PI / 2;
        const x = 50 + 32 * Math.cos(a);
        const y = 52 + 20 * Math.sin(a);
        const r = 4.2 + 1.4 * Math.sin(a); // maiores na frente
        beads.push({ x, y, r, front: Math.sin(a) });
      }
      beads.sort((a, b) => a.front - b.front);
      const accent = beads[beads.length - 1];
      return `
        <ellipse cx="50" cy="84" rx="30" ry="4" fill="url(#floor)" stroke="none"/>
        <ellipse cx="50" cy="52" rx="32" ry="20" opacity=".35"/>
        ${beads.map((b) => b === accent
          ? `<circle cx="${b.x.toFixed(2)}" cy="${b.y.toFixed(2)}" r="${(b.r * 0.9).toFixed(2)}" fill="${GOLD}"/>`
          : `<circle class="piece" cx="${b.x.toFixed(2)}" cy="${b.y.toFixed(2)}" r="${b.r.toFixed(2)}" fill="${c}"/>
             <circle cx="${(b.x - b.r * 0.3).toFixed(2)}" cy="${(b.y - b.r * 0.35).toFixed(2)}" r="${(b.r * 0.28).toFixed(2)}" fill="#fff" fill-opacity=".18" stroke="none"/>`
        ).join("")}`;
    },

    cinto: (c) => `
      <g transform="rotate(-18 50 50)">
        <path class="piece" fill="${c}" d="M10 44 H84 L92 50 L84 56 H10 Z"/>
        <path class="piece" fill="url(#shade)" stroke="none" d="M10 44 H84 L92 50 L84 56 H10 Z"/>
        <path d="M38 46.6 H82 M38 53.4 H82" stroke-dasharray="1.4 1.4" opacity=".7"/>
        <circle cx="62" cy="50" r=".9"/><circle cx="68" cy="50" r=".9"/><circle cx="74" cy="50" r=".9"/>
        <rect x="32" y="42.5" width="4" height="15" rx=".8" fill="${c}"/>
        <rect x="13" y="38" width="16" height="24" rx="3" fill="none" stroke-width="2.4" class="buckle"/>
        <path d="M21 50 H34" stroke-width="1.6" class="buckle"/>
      </g>`
  };

  /**
   * Retorna o SVG da peça.
   * @param {string} type  tipo (camisa-social, polo...)
   * @param {string} color cor de preenchimento (hex)
   */
  window.pieceArt = function (type, color) {
    const draw = PIECES[type] || PIECES.camisa;
    const floor = type === "pulseira" ? "" : `<ellipse cx="50" cy="95" rx="30" ry="3.2" fill="url(#floor)" stroke="none"/>`;
    return `<svg class="art" viewBox="0 0 100 100" aria-hidden="true" focusable="false">${floor}${draw(color || "#141414")}</svg>`;
  };
})();
