# Essenza — site de apresentação

Site estático (HTML, CSS e JavaScript puro, sem build). Abra o `index.html` no navegador ou publique a pasta no GitHub Pages / Vercel.

## Onde editar

| O quê | Arquivo |
|---|---|
| WhatsApp, Instagram, horário, parcelas, tempo do slideshow | `js/config.js` |
| Produtos, categorias, preços, cores e tamanhos | `js/products.js` |
| Textos das seções e dos slides do topo | `index.html` |
| Cores, fontes e layout | `css/style.css` |

## Fotos

- **Produtos:** preencha o campo `image` do produto em `js/products.js` (ex.: `"assets/produtos/polo-essenza.jpg"`). Enquanto estiver vazio, aparece a ilustração dourada da peça, já colorida com a cor escolhida.
- **Topo (hero):** dentro de cada `.hero__media` no `index.html`, troque o `<svg>` por `<img src="assets/hero-1.jpg" alt="" class="hero__photo">`.

## Pedido pelo WhatsApp

O botão "Pedir no WhatsApp" do detalhe da peça abre `https://wa.me/NUMERO` com nome, cor, tamanho e preço. Cada peça também tem link direto: `site.com/#peca-<id>`.

## Painel da loja (`painel/`)

Abra `painel/index.html` (no site publicado: `/painel/`). Funciona como aplicativo: no celular, "Adicionar à tela de início".

- **Acesso da loja:** usuário `loja`, senha `essenza123` (trocar em Configurações).
- **Acesso do desenvolvedor:** usuário `admin`, senha `admin2026`. Vê a área Administração (site no ar/suspenso e parcelas do contrato).
- Telas: Início, Pedidos, Produtos (fotos, preço, cores, tamanhos, oculto/esgotado), Categorias, Cupons, Clientes (lista VIP), Barra de anúncios, Assistente virtual, Configurações e cópia de segurança.

**Modo demonstração:** os dados ficam no navegador (`localStorage`, em `js/store.js`). O que se muda no painel só aparece no site **no mesmo navegador**, e a senha não é proteção de verdade. Para a loja real, ligar `read()`/`write()` de `js/store.js` a um banco (ex.: Supabase) com login no servidor.
