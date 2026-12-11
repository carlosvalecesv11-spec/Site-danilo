/**
 * ESSENZA — Base de respostas do assistente virtual.
 *
 * O assistente não usa IA: ele procura as palavras-chave de cada assunto na
 * pergunta da pessoa e responde com o texto daqui. Para mudar uma resposta,
 * edite o "answer". Para ele entender outras formas de perguntar, acrescente
 * palavras em "keywords" (sem se preocupar com acento ou maiúscula).
 *
 * Marcadores trocados automaticamente pelo que está em js/config.js:
 *   {parcelas}  → número de parcelas sem juros
 *   {horario}   → horário de atendimento
 *   {instagram} → @ do Instagram
 *   {marca}     → nome da marca
 *
 * ATENÇÃO: os textos de envio, trocas, pagamento e loja são provisórios.
 * Confirmar com o cliente antes de colocar o site no ar.
 */
window.ASSISTANT = {
  name: "Assistente Essenza",
  status: "Online · responde na hora",
  teaser: "Ficou com alguma dúvida? Posso ajudar.",

  greeting:
    "Olá! Sou o assistente da {marca}. Posso te ajudar a encontrar peças, descobrir seu tamanho e tirar dúvidas sobre envio, trocas e pagamento. É só escrever ou tocar numa opção.",

  // Saudação na página de uma peça ({produto} vira o nome da peça)
  productGreeting:
    "Ficou com dúvida sobre a {produto}? Posso te ajudar com tamanho, tecido, envio ou pagamento.",

  // Quando ele não entende a pergunta
  fallback:
    "Hmm, essa eu não sei responder com certeza. Posso te passar para um atendente no WhatsApp, ou você pode escolher um dos assuntos abaixo.",

  // Opções que aparecem no começo da conversa (ids dos assuntos abaixo)
  menu: ["pecas", "tamanho", "envio", "trocas", "pagamento", "atendente"],
  productMenu: ["tamanho", "tecido", "envio", "pagamento", "atendente"],

  // Assuntos. "label" é o texto do botão; "chips" são as próximas opções.
  // "action" especial: "size" (descobrir tamanho), "handoff" (WhatsApp), "products" (mostrar peças)
  // "show" mostra peças junto da resposta: { category, type, tag, ids }
  faqs: [
    {
      id: "saudacao",
      label: "Oi",
      keywords: ["oi", "ola", "bom dia", "boa tarde", "boa noite", "eae", "e ai", "opa", "tudo bem", "hello"],
      answer: "Olá! Que bom te ver por aqui. Em que posso te ajudar?",
      chips: ["pecas", "tamanho", "envio", "pagamento"]
    },
    {
      id: "obrigado",
      label: "Obrigado",
      keywords: ["obrigado", "obrigada", "valeu", "agradeco", "muito obrigado", "show", "perfeito", "otimo"],
      answer: "Imagina! Se surgir qualquer outra dúvida, é só chamar. Boas compras!",
      chips: ["pecas", "atendente"]
    },
    {
      id: "pecas",
      label: "Ver peças",
      keywords: ["ver pecas", "catalogo", "colecao", "produtos", "o que voces vendem", "o que tem", "roupas", "modelos"],
      answer: "Temos camisas sociais, camisas, polos, calças de alfaiataria e acessórios (relógios, pulseiras e cintos). Do que você está atrás? Pode escrever, por exemplo, \"polo preta\" ou \"camisa até 300\".",
      action: "products-menu"
    },
    {
      id: "tamanho",
      label: "Descobrir meu tamanho",
      keywords: ["tamanho", "tamanhos", "medida", "medidas", "numeracao", "veste", "vestir", "serve", "ficar grande", "ficar pequeno", "apertado", "folgado", "qual numero", "tabela", "p m g", "manequim"],
      answer: "Vamos descobrir! Me responde rapidinho:",
      action: "size"
    },
    {
      id: "envio",
      label: "Envio e prazo",
      keywords: ["envio", "enviam", "entrega", "entregam", "frete", "prazo", "chega", "chegar", "demora", "correios", "rastreio", "rastrear", "sedex", "transportadora", "mandam para", "manda pra", "outro estado", "meu estado", "minha cidade", "cep"],
      answer: "Enviamos para todo o Brasil. O frete e o prazo dependem do seu CEP e são informados no atendimento, na hora de fechar o pedido. Assim que a peça é postada, você recebe o código de rastreio.",
      chips: ["comprar", "trocas", "pagamento", "atendente"]
    },
    {
      id: "trocas",
      label: "Trocas",
      keywords: ["trocar o tamanho", "trocar de tamanho", "troca de tamanho", "troca", "trocas", "trocar", "devolucao", "devolver", "devolve", "nao serviu", "nao gostei", "arrependimento", "reembolso", "defeito", "estorno", "garantia"],
      answer: "A primeira troca é facilitada: é só chamar a gente no WhatsApp. A peça precisa estar sem uso e com a etiqueta. Se você não gostar, tem 7 dias depois de receber para desistir da compra, como garante o Código de Defesa do Consumidor.",
      chips: ["tamanho", "envio", "atendente"]
    },
    {
      id: "pagamento",
      label: "Pagamento",
      keywords: ["pagamento", "pagar", "parcela", "parcelas", "parcelar", "parcelamento", "juros", "pix", "cartao", "credito", "debito", "boleto", "vezes", "a vista", "formas de pagamento"],
      answer: "Você pode parcelar em até {parcelas}x sem juros no cartão de crédito, ou pagar no Pix. O pagamento é combinado no atendimento, quando o pedido é confirmado.",
      chips: ["comprar", "envio", "desconto"]
    },
    {
      id: "comprar",
      label: "Como comprar",
      keywords: ["como comprar", "como compro", "comprar", "pedido", "fazer pedido", "encomendar", "carrinho", "finalizar", "fechar pedido", "como funciona", "onde compro"],
      answer: "É bem simples: abra a peça, escolha a cor e o tamanho e toque em \"Pedir no WhatsApp\". A mensagem já vai pronta com tudo, e um atendente confirma estoque, frete e pagamento com você.",
      chips: ["pecas", "pagamento", "envio"]
    },
    {
      id: "tecido",
      label: "Tecido e cuidados",
      keywords: ["tecido", "tecidos", "material", "feita", "feito de", "do que e", "pano", "algodao", "linho", "malha", "piquet", "viscose", "la fria", "composicao", "qualidade", "lavar", "lavagem", "passar", "ferro", "encolhe", "encolher", "desbota", "amassa", "cuidado", "cuidados", "maquina"],
      answer: "Trabalhamos com tecidos premium e acabamento de alfaiataria. Cada peça tem a composição na página dela, na aba \"Tecido e cuidados\". No geral: lave do avesso, em água fria e ciclo delicado, sem alvejante, seque à sombra e guarde no cabide para manter o caimento.",
      chips: ["tamanho", "pecas", "atendente"]
    },
    {
      id: "estilo",
      label: "Dica de look",
      keywords: ["look", "combinar", "combina", "combinacao", "ocasiao", "casamento", "festa", "evento", "formatura", "trabalho", "escritorio", "reuniao", "entrevista", "jantar", "encontro", "fim de semana", "casual", "social", "o que usar", "dica", "dicas", "estilo"],
      answer: "Uma combinação que nunca erra: camisa social clara + calça de alfaiataria escura + cinto de couro e relógio. Para algo mais leve, troque a camisa por uma polo. Separei algumas peças que funcionam juntas:",
      show: { ids: ["camisa-social-slim", "calca-alfaiataria-slim", "relogio-classico", "cinto-couro"] },
      chips: ["tamanho", "pecas", "atendente"]
    },
    {
      id: "fabricacao",
      label: "Polo da marca",
      keywords: ["fabricacao propria", "fabricacao", "voces fabricam", "fabricam", "marca propria", "polo essenza", "producao", "feito por voces"],
      answer: "Sim! A Polo Essenza Piquet é de fabricação própria: piquet 100% algodão, gola firme e o emblema bordado em dourado. É uma das mais vendidas da casa.",
      show: { ids: ["polo-essenza"] },
      chips: ["tamanho", "pecas"]
    },
    {
      id: "desconto",
      label: "Descontos",
      keywords: ["desconto", "descontos", "cupom", "promocao", "promocoes", "oferta", "liquidacao", "black friday", "vip", "lista vip"],
      answer: "Quem entra na lista VIP recebe os lançamentos antes e condições exclusivas direto no WhatsApp. O cadastro fica no fim da página inicial.",
      link: { label: "Entrar na lista VIP", href: "index.html#vip" },
      chips: ["pagamento", "pecas"]
    },
    {
      id: "estoque",
      label: "Disponibilidade",
      keywords: ["estoque", "disponivel", "disponibilidade", "acabou", "esgotado", "tem no meu tamanho", "ainda tem", "repor", "reposicao"],
      answer: "As peças do site estão disponíveis para pedido. A confirmação de cor e tamanho em estoque é feita na hora pelo atendente, quando você pede pelo WhatsApp.",
      chips: ["comprar", "atendente"]
    },
    {
      id: "loja",
      label: "Loja física",
      keywords: ["loja fisica", "loja", "endereco", "onde fica", "onde voces ficam", "retirar", "retirada", "pessoalmente", "visitar", "showroom", "provador"],
      answer: "No momento o atendimento é online, pelo site e pelo WhatsApp, com envio para todo o Brasil. Se quiser combinar outra forma, fala com a gente.",
      chips: ["envio", "atendente"]
    },
    {
      id: "horario",
      label: "Horário",
      keywords: ["horario", "hora", "abre", "fecha", "funcionamento", "atende", "atendem", "sabado", "domingo", "feriado"],
      answer: "Atendimento pelo WhatsApp: {horario}. Mensagens fora desse horário são respondidas assim que voltarmos.",
      chips: ["atendente", "comprar"]
    },
    {
      id: "presente",
      label: "Presente",
      keywords: ["presente", "presentear", "embalagem", "dia dos pais", "aniversario", "namorado", "marido", "natal", "vale presente"],
      answer: "As peças seguem na embalagem Essenza, ótimas para presentear. Se for presente, avise no atendimento que a gente te ajuda a escolher o tamanho e capricha no envio. Relógios e cintos são escolhas certeiras:",
      show: { category: "acessorios" },
      chips: ["tamanho", "atendente"]
    },
    {
      id: "marca",
      label: "Sobre a Essenza",
      keywords: ["sobre", "quem sao", "essenza", "a marca", "historia", "confiavel", "seguro", "e confiavel", "golpe"],
      answer: "A {marca} é moda masculina premium: peças essenciais, com tecidos nobres e design atemporal, para o homem que valoriza o essencial. Todo o atendimento é feito por pessoas de verdade, pelo WhatsApp.",
      chips: ["pecas", "instagram", "atendente"]
    },
    {
      id: "instagram",
      label: "Instagram",
      keywords: ["instagram", "insta", "rede social", "redes sociais", "perfil"],
      answer: "Siga a gente no Instagram: {instagram}. Lá saem os lançamentos e as combinações da semana.",
      action: "instagram",
      chips: ["pecas", "desconto"]
    },
    {
      id: "atendente",
      label: "Falar com atendente",
      keywords: ["atendente", "humano", "pessoa", "falar com alguem", "vendedor", "vendedora", "whatsapp", "zap", "wpp", "contato", "telefone", "ligar", "numero"],
      answer: "Claro! Toque no botão abaixo e a conversa abre no WhatsApp com um atendente de verdade.",
      action: "handoff"
    }
  ],

  // Palavras que o assistente reconhece para buscar peças
  categoryWords: {
    "camisas-sociais": ["camisa social", "camisas sociais", "social", "oxford", "maquinetada", "slim fit"],
    "camisas": ["camisa", "camisas", "camiseta", "overshirt", "manga curta", "linho", "viscose"],
    "polos": ["polo", "polos", "gola polo", "piquet", "canelado", "trico"],
    "calcas": ["calca", "calcas", "alfaiataria", "pregas", "pantalona"],
    "acessorios": ["acessorio", "acessorios"]
  },
  typeWords: {
    relogio: ["relogio", "relogios"],
    pulseira: ["pulseira", "pulseiras", "bracelete"],
    cinto: ["cinto", "cintos"]
  },
  colorWords: {
    preto: ["preto", "preta", "pretos", "pretas", "black"],
    branco: ["branco", "branca", "brancos", "brancas", "off white", "offwhite"],
    azul: ["azul", "marinho", "navy"],
    bege: ["bege", "areia", "caqui", "camel", "creme", "nude"],
    cinza: ["cinza", "grafite", "chumbo"],
    verde: ["verde", "oliva", "militar"],
    marrom: ["marrom", "caramelo", "chocolate", "cafe", "tabaco"],
    dourado: ["dourado", "dourada", "ouro", "gold"],
    prata: ["prata", "prateado", "aco"],
    // Cores que ainda não existem no catálogo: o assistente avisa e mostra as que tem
    vermelho: ["vermelho", "vermelha", "vinho", "bordo"],
    rosa: ["rosa", "pink"],
    amarelo: ["amarelo", "amarela", "mostarda"],
    laranja: ["laranja", "terracota"],
    roxo: ["roxo", "roxa", "lilas"]
  }
};
