/**
 * ESSENZA — Catálogo (dados provisórios).
 *
 * Para trocar pela lista real, edite os arrays abaixo. Campos de cada produto:
 *   id          identificador único (sem espaços/acentos)
 *   name        nome exibido
 *   category    id de uma das CATEGORIES
 *   type        desenho do placeholder: camisa-social | camisa | polo | calca | relogio | pulseira | cinto
 *   price       preço em reais (número)
 *   oldPrice    preço "de" (opcional, para promoção)
 *   colors      [{ name, hex }]
 *   sizes       lista de tamanhos
 *   description texto curto
 *   details     lista de características
 *   tags        "novo" (lançamentos), "mais-vendido", "destaque"
 *   badge       selo opcional no card
 *   image       caminho da foto real (ex.: "assets/produtos/polo-essenza.jpg").
 *               Enquanto estiver vazio, o site mostra a ilustração elegante.
 *
 * O futuro painel administrativo pode gerar este mesmo formato (ou um JSON equivalente).
 */
window.CATEGORIES = [
  { id: "camisas-sociais", name: "Camisas Sociais", art: "camisa-social", color: "#EDE8DE" },
  { id: "camisas",         name: "Camisas",         art: "camisa",        color: "#CDB892" },
  { id: "polos",           name: "Polos",           art: "polo",          color: "#141414" },
  { id: "calcas",          name: "Calças de Alfaiataria", short: "Calças", art: "calca", color: "#3A3836" },
  { id: "acessorios",      name: "Acessórios",      art: "relogio",       color: "#5A3A22" }
];

window.ACCESSORY_TYPES = [
  { id: "relogio",  name: "Relógios" },
  { id: "pulseira", name: "Pulseiras" },
  { id: "cinto",    name: "Cintos" }
];

const C = {
  preto:     { name: "Preto",         hex: "#141414" },
  branco:    { name: "Branco",        hex: "#F2EFE8" },
  offwhite:  { name: "Off-white",     hex: "#E6DDCB" },
  azulClaro: { name: "Azul claro",    hex: "#AFC3D6" },
  areia:     { name: "Areia",         hex: "#D2BF9C" },
  bege:      { name: "Bege",          hex: "#C2A57A" },
  caramelo:  { name: "Caramelo",      hex: "#A07443" },
  cinza:     { name: "Cinza",         hex: "#8C8B88" },
  grafite:   { name: "Grafite",       hex: "#3A3836" },
  marinho:   { name: "Azul marinho",  hex: "#1E2838" },
  oliva:     { name: "Verde oliva",   hex: "#5E5F43" },
  marrom:    { name: "Marrom",        hex: "#5A3A22" },
  prata:     { name: "Prata",         hex: "#BFC0C2" }
};

window.PRODUCTS = [
  // ——— Camisas sociais ———
  {
    id: "camisa-social-slim",
    name: "Camisa Social Slim Fit",
    category: "camisas-sociais", type: "camisa-social",
    price: 289.9,
    colors: [C.branco, C.azulClaro, C.preto],
    sizes: ["P", "M", "G", "GG"],
    description: "Corte slim que valoriza a silhueta, colarinho estruturado e toque macio. A base de todo guarda-roupa elegante.",
    details: ["Algodão egípcio fio 80", "Colarinho italiano", "Fácil de passar"],
    tags: ["novo", "mais-vendido"],
    image: ""
  },
  {
    id: "camisa-social-maquinetada",
    name: "Camisa Social Maquinetada",
    category: "camisas-sociais", type: "camisa-social",
    price: 319.9,
    colors: [C.offwhite, C.areia, C.cinza],
    sizes: ["P", "M", "G", "GG"],
    description: "Tecido maquinetado com microtextura discreta, que traz profundidade ao visual sem perder a sobriedade.",
    details: ["Algodão maquinetado", "Punho com dois botões", "Modelagem regular"],
    tags: ["novo"],
    image: ""
  },
  {
    id: "camisa-social-oxford",
    name: "Camisa Social Oxford",
    category: "camisas-sociais", type: "camisa-social",
    price: 279.9,
    colors: [C.azulClaro, C.branco],
    sizes: ["P", "M", "G", "GG", "XGG"],
    description: "O clássico oxford com trama encorpada: vai do escritório ao jantar com a mesma naturalidade.",
    details: ["Algodão oxford", "Botões de madrepérola", "Bolso frontal"],
    tags: ["mais-vendido"],
    image: ""
  },

  // ——— Camisas ———
  {
    id: "camisa-linho",
    name: "Camisa de Linho",
    category: "camisas", type: "camisa",
    price: 269.9,
    colors: [C.offwhite, C.areia, C.oliva],
    sizes: ["P", "M", "G", "GG"],
    description: "Linho puro, leve e respirável. Caimento solto na medida certa para os dias quentes.",
    details: ["100% linho", "Gola camp", "Barra reta"],
    tags: ["novo", "destaque"],
    image: ""
  },
  {
    id: "camisa-overshirt",
    name: "Overshirt de Sarja",
    category: "camisas", type: "camisa",
    price: 349.9,
    colors: [C.preto, C.caramelo, C.grafite],
    sizes: ["P", "M", "G", "GG"],
    description: "Entre a camisa e a jaqueta: sarja encorpada para usar aberta, por cima de uma polo ou camiseta.",
    details: ["Sarja de algodão", "Bolsos frontais", "Botões de pressão foscos"],
    tags: ["novo"],
    image: ""
  },
  {
    id: "camisa-viscose",
    name: "Camisa Manga Curta Viscose",
    category: "camisas", type: "camisa",
    price: 229.9,
    colors: [C.preto, C.offwhite, C.marinho],
    sizes: ["P", "M", "G", "GG"],
    description: "Fluida e fresca, com toque sedoso. Elegância descontraída para o fim de semana.",
    details: ["Viscose premium", "Gola camp", "Modelagem regular"],
    tags: ["mais-vendido"],
    image: ""
  },

  // ——— Polos ———
  {
    id: "polo-essenza",
    name: "Polo Essenza Piquet",
    category: "polos", type: "polo",
    price: 199.9,
    colors: [C.preto, C.branco, C.marinho, C.bege],
    sizes: ["P", "M", "G", "GG", "XGG"],
    description: "A polo assinatura da casa, de fabricação própria. Piquet encorpado, gola firme e emblema bordado em dourado.",
    details: ["Fabricação própria Essenza", "Piquet 100% algodão", "Emblema bordado"],
    tags: ["novo", "mais-vendido", "destaque"],
    badge: "Fabricação própria",
    image: ""
  },
  {
    id: "polo-trico",
    name: "Polo Tricô Canelado",
    category: "polos", type: "polo",
    price: 259.9,
    colors: [C.offwhite, C.caramelo, C.preto],
    sizes: ["P", "M", "G", "GG"],
    description: "Tricô canelado de fio nobre: textura sofisticada e conforto que vai do dia à noite.",
    details: ["Tricô de algodão", "Canelado vertical", "Gola com três botões"],
    tags: ["novo"],
    image: ""
  },
  {
    id: "polo-malha-premium",
    name: "Polo Slim Malha Premium",
    category: "polos", type: "polo",
    price: 219.9,
    colors: [C.grafite, C.oliva, C.branco],
    sizes: ["P", "M", "G", "GG"],
    description: "Malha fria de toque gelado e caimento slim. Não amassa e mantém a forma lavagem após lavagem.",
    details: ["Malha fria premium", "Modelagem slim", "Antipilling"],
    tags: ["mais-vendido"],
    image: ""
  },

  // ——— Calças de alfaiataria ———
  {
    id: "calca-alfaiataria-slim",
    name: "Calça de Alfaiataria Slim",
    category: "calcas", type: "calca",
    price: 389.9,
    colors: [C.preto, C.grafite, C.areia],
    sizes: ["38", "40", "42", "44", "46", "48"],
    description: "Alfaiataria contemporânea com elastano discreto: o caimento impecável de sempre, com mais conforto.",
    details: ["Lã fria com elastano", "Cós com regulagem", "Barra a fazer"],
    tags: ["novo", "mais-vendido"],
    image: ""
  },
  {
    id: "calca-alfaiataria-pregas",
    name: "Calça Alfaiataria com Pregas",
    category: "calcas", type: "calca",
    price: 419.9,
    colors: [C.areia, C.marinho, C.preto],
    sizes: ["38", "40", "42", "44", "46", "48"],
    description: "Pregas frontais e perna levemente mais ampla: a alfaiataria clássica revisitada.",
    details: ["Pregas duplas", "Passantes reforçados", "Forro no cós"],
    tags: ["novo"],
    image: ""
  },
  {
    id: "calca-chino-alfaiataria",
    name: "Calça Chino Alfaiataria",
    category: "calcas", type: "calca",
    price: 329.9,
    colors: [C.caramelo, C.offwhite, C.oliva],
    sizes: ["38", "40", "42", "44", "46"],
    description: "O meio-termo perfeito entre o casual e o social, com acabamento de alfaiataria.",
    details: ["Sarja peletizada", "Bolso faca", "Modelagem reta"],
    tags: ["destaque"],
    image: ""
  },

  // ——— Acessórios ———
  {
    id: "relogio-classico",
    name: "Relógio Clássico Dourado",
    category: "acessorios", subcategory: "relogio", type: "relogio",
    price: 689.9,
    colors: [{ name: "Couro preto", hex: "#141414" }, { name: "Couro marrom", hex: "#5A3A22" }],
    sizes: ["Único"],
    description: "Caixa dourada de linhas limpas e pulseira em couro legítimo. Um clássico para a vida toda.",
    details: ["Caixa 40 mm em aço dourado", "Resistente à água 5 ATM", "Pulseira de couro legítimo"],
    tags: ["destaque", "novo"],
    image: ""
  },
  {
    id: "relogio-minimal",
    name: "Relógio Minimal Aço",
    category: "acessorios", subcategory: "relogio", type: "relogio",
    price: 599.9,
    colors: [C.prata, C.preto],
    sizes: ["Único"],
    description: "Mostrador minimalista e pulseira em aço escovado. Discreto, preciso e versátil.",
    details: ["Caixa 41 mm em aço", "Vidro de safira", "Pulseira em malha de aço"],
    tags: ["mais-vendido"],
    image: ""
  },
  {
    id: "pulseira-couro",
    name: "Pulseira Couro Trançado",
    category: "acessorios", subcategory: "pulseira", type: "pulseira",
    price: 129.9,
    colors: [C.preto, C.marrom],
    sizes: ["P", "M", "G"],
    description: "Couro legítimo trançado à mão com fecho magnético em aço dourado.",
    details: ["Couro legítimo", "Fecho magnético", "Detalhe dourado"],
    tags: ["destaque", "mais-vendido"],
    image: ""
  },
  {
    id: "pulseira-onix",
    name: "Pulseira de Pedras Ônix",
    category: "acessorios", subcategory: "pulseira", type: "pulseira",
    price: 149.9,
    colors: [{ name: "Ônix", hex: "#111111" }, { name: "Olho de tigre", hex: "#9C6A2E" }],
    sizes: ["P", "M", "G"],
    description: "Pedras naturais de 8 mm com conta dourada. Presença sutil no pulso.",
    details: ["Pedras naturais 8 mm", "Elástico reforçado", "Conta em aço dourado"],
    tags: ["novo"],
    image: ""
  },
  {
    id: "cinto-couro",
    name: "Cinto Couro Fivela Dourada",
    category: "acessorios", subcategory: "cinto", type: "cinto",
    price: 189.9,
    colors: [C.preto, C.marrom],
    sizes: ["90", "95", "100", "105", "110"],
    description: "Couro legítimo de 3,5 cm com fivela dourada escovada. Combina com alfaiataria e com o casual.",
    details: ["Couro legítimo", "Largura 3,5 cm", "Fivela em metal dourado"],
    tags: ["destaque", "mais-vendido"],
    image: ""
  },
  {
    id: "cinto-reversivel",
    name: "Cinto Reversível",
    category: "acessorios", subcategory: "cinto", type: "cinto",
    price: 219.9,
    colors: [{ name: "Preto / Marrom", hex: "#141414" }, { name: "Marrom / Caramelo", hex: "#5A3A22" }],
    sizes: ["90", "95", "100", "105", "110"],
    description: "Dois cintos em um: fivela giratória que alterna entre duas cores de couro.",
    details: ["Dupla face em couro", "Fivela giratória", "Largura 3,5 cm"],
    tags: ["novo"],
    image: ""
  }
];
