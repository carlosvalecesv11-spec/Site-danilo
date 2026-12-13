# ESSENZA — Briefing do site

Site de apresentação para a **Essenza**, marca de roupa masculina premium.
Objetivo agora: um site bonito para apresentar ao cliente. O painel administrativo é outro projeto, feito depois.

## Arquivos de referência
- `referencias/layout-referencia.jpg` — **referência de layout**. Seguir a estrutura e o clima (dourado/bege, tipografia serifada elegante); as cores agora são claras, ver "Identidade visual".
- `referencias/logo-original.jpg` — logo original enviado pelo cliente.
- `assets/logo.jpg` — logo recortado (emblema "E" + "ESSENZA", fundo preto).
- `assets/emblem.jpg` — só o emblema "E" (para header, favicon e marca d'água).
- Os logos têm fundo preto: em fundo escuro usar `mix-blend-mode: screen` para o preto sumir.
- Versões com fundo transparente: `assets/logo.png` / `assets/emblem.png` (dourado claro, para fundo escuro) e `assets/logo-escuro.png` / `assets/emblem-escuro.png` (bronze, para fundo claro).

## Identidade visual
- **Tema areia dourada (pedido do cliente: "mais claro, tipo um creme" → "troca pra branco" → "coloca na cor do botão só que um pouco mais claro" → imagem enviada com a cor exata).** Fundo creme claro (#F3E7D4: a cor da imagem do cliente, #EFDFC6, um pouco mais leve a pedido), seções alternando com #EFE0CB / #E9DAC1, cards #F9F0E3. Texto quase preto quente (#231F1A). Só a barra de anúncios fica escura (espresso #2B241C).
- Destaque: dourado/bege do logo (aprox. #C8A96A, #D9C29A, #B8935A); sobre a areia, textos e ícones em dourado escuro (#6E5126). Botões dourados com texto escuro, contorno fino e sombra suave para destacar do fundo.
- As cores ficam nas variáveis do topo de `css/style.css` (`--bg`, `--bg-2`, `--surface`, `--accent`…): para ajustar o tom, mexer só lá.
- Títulos: serifada elegante (ex.: Cormorant Garamond ou Playfair Display), caixa alta com letter-spacing nos rótulos.
- Texto: sans-serif limpa (ex.: Jost, Montserrat ou Inter).
- Clima: luxo, atemporal, minimalista. Muito respiro, linhas finas douradas, animações suaves.
- Idioma: **português do Brasil**. Preços em **R$**.

## Pedido especial do cliente: topo "vivo"
O cliente quer **algo no topo que fique se mexendo / passando**. Fazer:
1. **Barra de anúncios** fininha no topo com texto passando em loop (marquee): "Nova coleção disponível • Envio para todo o Brasil • Parcele em até 6x sem juros • Atendimento pelo WhatsApp".
2. **Hero em slideshow**: 3 slides trocando sozinhos (a cada ~5s) com efeito de zoom lento (Ken Burns), texto entrando com fade, indicadores/barra de progresso.
3. Opcional: uma faixa de palavras passando entre seções (ALFAIATARIA • ELEGÂNCIA • ESSÊNCIA • ATEMPORAL).

## Estrutura das seções (baseada na referência)
1. Barra de anúncios animada
2. Header fixo: logo no centro ou à esquerda, menu (Início, Coleção, Categorias, Sobre, Contato), ícone do WhatsApp; menu hambúrguer no celular
3. Hero slideshow ("Atemporal por natureza" / "Elegância em cada detalhe" / botão "Ver coleção")
4. Faixa de diferenciais: Tecidos premium • Design atemporal • Envio para todo o Brasil
5. Categorias: Camisas Sociais, Camisas, Polos, Calças de Alfaiataria, Acessórios
6. Lançamentos (grade de produtos com filtro por categoria)
7. Banner de coleção em destaque ("Leve. Refinado. Atemporal.")
8. Mais vendidos
9. Acessórios em destaque: relógios, pulseiras, cintos
10. Bloco "Estilo" / guia (3 cards, opcional)
11. Faixa dourada: "Entre para a lista VIP" (nome + WhatsApp)
12. Rodapé: logo, links, Instagram, WhatsApp, direitos
13. Botão flutuante do WhatsApp

## Produtos (provisórios — o cliente ainda vai mandar a lista real)
Categorias: camisa social, camisa, polo (inclusive uma polo que a marca fabrica), calça de alfaiataria, relógio, pulseira, cinto. Pode ter mais categorias depois.
- Criar uns 12 a 16 produtos de exemplo com nome, preço em R$, cores e tamanhos.
- Deixar os produtos num arquivo de dados separado (ex.: `js/products.js` ou JSON) para trocar fácil depois e para o futuro painel alimentar.
- Ainda **não há fotos**: usar placeholders elegantes (fundo escuro com gradiente + ilustração/ícone dourado da peça) e deixar o campo de imagem pronto para receber a foto real.

## Vendas: catálogo + WhatsApp
- Sem carrinho/checkout por enquanto.
- Clicar numa peça abre a **página de produto** `produto.html?id=ID-DA-PEÇA` (não é mais modal).

## Página de produto (`produto.html`, `css/produto.css`, `js/produto.js`)
Referência: `referencias/pagina-produto-referencia.jpg` (estrutura), adaptada ao visual preto e dourado.
- Galeria: miniaturas na lateral (desktop) / embaixo (celular), foto grande com setas, swipe e zoom em tela cheia.
  Usa `images: [...]` do produto quando houver fotos reais; senão `image`; senão 4 ilustrações provisórias.
- Selos (Lançamento, Mais vendido, badge), nome, preço, preço "de" com % OFF, parcelamento.
- Cor (troca a imagem), tamanho, guia de medidas (janela), quantidade, favoritar (salvo no navegador).
- Botão **"Pedir no WhatsApp"** com nome, cor, tamanho, quantidade, valor e link da peça. Sem tamanho escolhido, avisa.
- Selos de confiança, abas (Detalhes, Tecido e cuidados, Medidas, Envio e trocas) + banner de destaque.
- "Você também pode gostar" (mesma categoria, depois mais vendidos).
- No celular, barra fixa com preço e botão de pedido quando o botão principal sai da tela.
- Número do WhatsApp e @ do Instagram ainda não existem: deixar num `CONFIG` fácil de trocar (`whatsapp: "5500000000000"`).

## Assistente virtual (`js/assistant-data.js`, `js/assistant.js`, `css/assistant.css`)
Pedido do cliente: assistente dentro do site que **tire dúvidas**. Versão sem IA (opção 1), funciona no GitHub Pages sem custo.
- Botão escuro flutuante no canto (o do WhatsApp fica logo acima); chamada "Ficou com alguma dúvida?" depois de 6s.
- Entende pergunta escrita por palavras-chave (sem acento/maiúscula) e responde com os textos de `js/assistant-data.js`: envio, trocas, pagamento, como comprar, tecido e cuidados, dica de look, loja, horário, presente, descontos (lista VIP), Instagram etc.
- Busca peças no catálogo ("polo preta", "camisa social até 300", "relógio mais barato") e mostra cartões com link.
- "Descobrir meu tamanho": altura + peso → sugestão; na página de produto marca o tamanho na peça.
- Na página de produto já sabe qual peça a pessoa está vendo. "Falar com atendente" abre o WhatsApp com a dúvida e o link da peça.
- Conversa guardada na aba (sessionStorage). Textos de envio/trocas/pagamento são **provisórios**: confirmar com o cliente.
- Futuro: dá para trocar o "cérebro" por IA (precisa Vercel + chave de API), mantendo o visual.

## Painel da loja (`painel/`)
Pedido do cliente: painel **todo branco**, tipo Nuvemshop (mais organizado), que funcione **como aplicativo** e tenha **cupons**.
- `painel/index.html`, `painel/painel.css`, `painel/painel.js` (telas por hash: `#/inicio`, `#/pedidos`, `#/produtos`, `#/produtos/ID`, `#/categorias`, `#/cupons`, `#/cupons/CODIGO`, `#/clientes`, `#/loja`, `#/assistente`, `#/configuracoes`, `#/admin`).
- PWA: `painel/manifest.webmanifest`, `painel/sw.js`, ícones em `painel/icones/`.
- Dados: `js/store.js` (`window.EssenzaStore`). Parte de `products.js`/`config.js` e guarda as mudanças em `localStorage` (`essenza-dados-v1`); o site aplica ao carregar (produtos, configurações, anúncios, respostas do assistente, site suspenso).
- Cupons: porcentagem, valor fixo ou frete grátis; mínimo, validade, limite de usos e categorias. O cliente digita na página da peça; desconto vai na mensagem do WhatsApp. Pedidos e cadastros VIP do site entram no painel.
- **Começa zerado**: sem pedidos, clientes ou usos de cupom de exemplo (exemplos antigos salvos no navegador são apagados sozinhos). Em Administração há "Zerar pedidos e clientes" para limpar os testes antes de entregar.
- Logins de demonstração: `loja` / `essenza123` (loja) e `admin` / `admin2026` (desenvolvedor: suspender site, parcelas do contrato).
- **Modo demonstração**: funciona só no mesmo navegador e a senha não é segurança real. Próximo passo: backend (ex.: Supabase) trocando `read()`/`write()` de `js/store.js`.

## Link da bio do Instagram (`links.html`, `css/links.css`, `js/links.js`)
Página tipo "Linktree" que abre ao tocar no link do perfil do Instagram. Mesmo visual do site (areia dourada).
- Faixa que passa no topo, perfil (emblema + ESSENZA + bio), atalhos Instagram/WhatsApp/site.
- Destaque da coleção, botões (Loja online, Comprar pelo WhatsApp, Mais vendidos, Acessórios, Lista VIP).
- Cupom ativo do painel (sem compra mínima) com "toque para copiar", categorias e lançamentos em carrossel.
- Usa os dados do painel (`js/store.js`): WhatsApp, Instagram, horário, cupons, produtos.

## Técnico
- HTML, CSS e JavaScript puro, sem build (abre direto no navegador e funciona no GitHub Pages ou na Vercel).
- Totalmente responsivo, pensado primeiro pro celular.
- Animações leves de entrada ao rolar a página; respeitar `prefers-reduced-motion`.
- SEO básico: title, meta description, Open Graph, favicon com o emblema.
- Código organizado: `index.html`, `css/`, `js/`, `assets/`.
