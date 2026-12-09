# Portfólio — Michael Douglas, Designer Instrucional

Portfólio independente de Michael Douglas, designer instrucional (Porto Alegre/RS).
Site estático, sem framework e sem build: HTML + CSS + JavaScript puros, com fontes
auto-hospedadas e uma linha do tempo interativa (2016–2026) como espinha dorsal.

**No ar:** https://portifolio.michael-dgs.workers.dev/

> Este é o portfólio narrativo (linha do tempo + lado pessoal). O site principal,
> https://michaeldouglas.michael-dgs.workers.dev/, tem outra função (apresentação
> institucional + serviços) e **não está neste repositório** — o código dele existe
> só localmente, no computador do Michael. Não tente recriá-lo a partir daqui.

## Estrutura

```
portifolio/
├── index.html          # página única: linha do tempo + páginas Sobre, Cases, Serviços e Como funciona
├── style.css           # tema escuro, Space Grotesk + Inter, paleta roxo/rosa/azul/ciano, pixels
├── script.js           # mapa da linha do tempo, painéis, lightbox, transições de pixels
├── og.png              # imagem Open Graph
├── fonts/              # Inter.woff2, SpaceGrotesk.woff2 (auto-hospedadas)
├── img/
│   ├── michael.webp    # retrato
│   ├── g/              # imagens grandes (lightbox)
│   └── t/              # thumbnails dos quadradinhos
├── README.md
├── robots.txt
└── sitemap.xml
```

## Identidade (não mudar sem decisão consciente)

- Tema escuro `#121212`; tipografia Space Grotesk (display) + Inter (corpo).
- Paleta: roxo `#36067c`, rosa `#c91090`, azul `#085187`, ciano `#73deb8`.
- Logo em grade de pixels 3×3; transições pixeladas; cantos cortados em pixel.
- Tom dos textos: 1ª pessoa, direto, sem jargão acadêmico.

## Conteúdo e limites

- **Case simulado Instituto Ponte Nova** (cliente fictício): publicado por inteiro,
  marcado como simulado, com as 3 faixas de investimento ilustrativas
  (R$ 9.800 / R$ 14.500 / R$ 17.900). Os valores são ilustrativos.
- **Cases reais** (capacitação de equipes de campo, aprendizagem de jovens,
  cultura maker): só teasers genéricos. Os dois primeiros aparecem como
  “Projeto bloqueado. O conteúdo não está disponível publicamente.” — os detalhes,
  números e amostras dependem de liberação do CIEE-RS. **Não publicar aqui:**
  números de ADFs, percentuais de conclusão, médias de satisfação, a divergência
  11/15 vs. 50%+1, nem qualquer dado de famílias ou de profissionais do programa.
- **Contato:** WhatsApp, LinkedIn, Instagram e Substack (links já existiam no código
  e foram tornados visíveis). **Não há e-mail no site** — o e-mail comercial ainda
  não foi confirmado.
- Nada de material da Alicerce Educação neste repositório.

## Como publicar (deploy)

**Não há automação neste repositório:** sem GitHub Actions, sem GitHub Pages,
sem `wrangler.toml`, sem Cloudflare Pages conectado. O deploy hoje é **manual**.

1. Faça o deploy a partir de uma cópia local desta pasta na conta Cloudflare
   `michael-dgs` (Worker `portifolio`, endereço
   `portifolio.michael-dgs.workers.dev`), pelo dashboard ou por
   `wrangler deploy` — ver `deploy-instructions.md` em
   `~/workspace/overnight-2026-12-08/` (não versionado aqui) para o passo a passo.
2. O acesso ao Cloudflare ainda não foi fornecido — sem ele, nenhum deploy pode
   ser feito a partir daqui.
3. Depois do deploy, confira no navegador: linha do tempo, páginas
   Cases/Serviços/Como funciona/Sobre, botões de WhatsApp e o endereço
   `https://portifolio.michael-dgs.workers.dev/`.

Alternativa sem Cloudflare (não recomendada como substituta): ativar o GitHub
Pages no repositório geraria `https://michaeldouglas-jpg.github.io/portifolio/`,
um terceiro endereço que **não** atualiza o `*.workers.dev` atual.

## Histórico

- Criado em 30/11/2026 (upload da pasta `portfolio-michael-douglas/`).
- Em 02/12/2026 a cópia da raiz passou a ser a canônica (responsividade e
  `og:url` para o domínio ao vivo). A pasta duplicada foi removida em 09/12/2026:
  era a versão desatualizada, com `og:url` para `portfolio.michael-dgs.workers.dev`
  (domínio que retorna 404) e dois arquivos órfãos `restart.webp` sem nenhuma
  referência no código.
