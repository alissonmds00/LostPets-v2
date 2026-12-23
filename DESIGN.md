---
name: Lost Pets
description: Cartaz de rua com disciplina de sinalização pública. O tipo, a foto e o lugar se entendem em 2 segundos.
colors:
  fundo: "oklch(1 0 0)"
  superficie: "oklch(0.95 0 0)"
  linha: "oklch(0.82 0 0)"
  contorno: "oklch(0.55 0 0)"
  tinta: "oklch(0.18 0 0)"
  tinta-suave: "oklch(0.4 0 0)"
  perdido: "oklch(0.5 0.19 29)"
  sobre-perdido: "oklch(1 0 0)"
  encontrado: "oklch(0.4 0.125 255)"
  sobre-encontrado: "oklch(1 0 0)"
  doacao: "oklch(0.86 0.17 92)"
  sobre-doacao: "oklch(0.18 0 0)"
typography:
  palavra-do-tipo:
    fontFamily: "Archivo, 'Arial Narrow', Arial, sans-serif"
    fontSize: "min(19.8cqi, 6rem)"
    fontWeight: 800
    lineHeight: 1
  titulo-grande:
    fontFamily: "Archivo, 'Arial Narrow', Arial, sans-serif"
    fontSize: "2.75rem"
    fontWeight: 800
    lineHeight: 1.05
    letterSpacing: "-0.01em"
    fontVariation: "'wdth' 80"
  titulo:
    fontFamily: "Archivo, 'Arial Narrow', Arial, sans-serif"
    fontSize: "2rem"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "-0.01em"
    fontVariation: "'wdth' 80"
  faixa:
    fontFamily: "Archivo, 'Arial Narrow', Arial, sans-serif"
    fontSize: "1.875rem"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.01em"
    fontVariation: "'wdth' 80"
  titulo-cartao:
    fontFamily: "Archivo, 'Arial Narrow', Arial, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 700
    lineHeight: 1.2
  corpo:
    fontFamily: "Archivo, 'Arial Narrow', Arial, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.55
  legenda:
    fontFamily: "Archivo, 'Arial Narrow', Arial, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 600
    lineHeight: 1.4
rounded:
  cartaz: "0"
  controle: "4px"
spacing:
  margem-celular: "16px"
  margem-desktop: "40px"
  entre-colunas: "32px"
  entre-cartazes-celular: "40px"
  entre-cartazes-desktop: "56px"
components:
  botao-principal:
    backgroundColor: "{colors.tinta}"
    textColor: "{colors.fundo}"
    rounded: "{rounded.controle}"
    padding: "0 20px"
    height: "48px"
  botao-principal-hover:
    backgroundColor: "{colors.tinta-suave}"
  botao-principal-carregando:
    backgroundColor: "{colors.superficie}"
    textColor: "{colors.tinta-suave}"
  botao-secundario:
    backgroundColor: "{colors.fundo}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.controle}"
    padding: "0 20px"
    height: "48px"
  filtro-opcao:
    backgroundColor: "{colors.fundo}"
    textColor: "{colors.tinta}"
    typography: "{typography.legenda}"
    height: "44px"
  filtro-opcao-atual:
    backgroundColor: "{colors.tinta}"
    textColor: "{colors.fundo}"
  faixa-perdido:
    backgroundColor: "{colors.perdido}"
    textColor: "{colors.sobre-perdido}"
    typography: "{typography.faixa}"
    padding: "10px 16px"
  faixa-encontrado:
    backgroundColor: "{colors.encontrado}"
    textColor: "{colors.sobre-encontrado}"
    typography: "{typography.faixa}"
    padding: "10px 16px"
  faixa-doacao:
    backgroundColor: "{colors.doacao}"
    textColor: "{colors.sobre-doacao}"
    typography: "{typography.faixa}"
    padding: "10px 16px"
---

# Design System: Lost Pets

> Primeira proposta, feita no protótipo de `listagem-publica`. As cores e a fonte aguardam a aprovação do usuário.
> Fonte executável dos tokens: `apps/web/src/app/globals.css`. Mude os dois juntos.

## 1. Overview

**Creative North Star: "O cartaz no poste"**

Cada anúncio é um cartaz: uma faixa de cor chapada com uma palavra pesada, a foto colada embaixo e o texto sobre papel branco. A pessoa está na rua, com uma mão livre, sob sol forte e nervosa; por isso o tema é claro, o contraste é alto e nada compete com a foto. Fora do cartaz, vale a disciplina de uma placa pública: grade rígida, botões pretos, frases curtas.

O sistema rejeita, nas palavras do `PRODUCT.md`: pet shop infantil, rede social com feed infinito, classificado poluído e visual genérico de IA.

**Características:**

- Cor saturada só no tipo do anúncio. Todo o resto é preto, branco e cinza neutro.
- Uma família tipográfica, com contraste feito por peso e largura.
- Superfícies planas, cantos retos, sem sombra.
- Celular primeiro: a foto vai de borda a borda em 390 px.

**Grade.** Página de até 84rem. Lista com 1 coluna até 768 px, 2 até 1024 px e 3 a partir daí. Detalhe em coluna única até 1024 px; depois, galeria à esquerda (1,55) e texto à direita (1), com a galeria fixa durante a rolagem. Texto corrido de até 40rem.

## 2. Colors

Três tintas de placa sobre papel branco. As luminosidades são bem diferentes (média, escura, clara), e é isso que mantém os tipos distinguíveis para daltônicos e em tons de cinza.

### Primary

- **Tinta** (`tinta`, #121212): texto, botão principal, opção atual do filtro e foco. É a cor de ação.

### Secondary: os tipos

- **Vermelho zarcão** (`perdido`, #b71b14): faixa de Perdido, com texto branco. Contraste 6,6:1.
- **Azul de placa** (`encontrado`, #084689): faixa de Encontrado, com texto branco. Contraste 9,3:1.
- **Amarelo ipê** (`doacao`, #f9cc21): faixa de Doação, com texto em tinta. Contraste 12,3:1.

Distância entre pares em OKLab, na simulação de Machado com severidade total: no mínimo 18,7 (Perdido e Encontrado, protanopia). O par vermelho e verde foi evitado por ser o que mais se confunde.

### Neutral

- **Papel** (`fundo`, #ffffff): fundo de todas as telas. Branco puro, sem tom creme.
- **Superfície** (`superficie`, #eeeeee): faixa de demonstração, bloco do contato e espaço de foto que falhou.
- **Linha** (`linha`): divisória entre dados. Só decorativa.
- **Contorno** (`contorno`, #717171, 4,9:1): borda de campo de formulário, reservada para as próximas features.
- **Tinta suave** (`tinta-suave`, #484848): texto secundário. 9,2:1 sobre papel e 8,0:1 sobre superfície.

### Named Rules

**A regra do tipo.** Vermelho, azul e amarelo significam Perdido, Encontrado e Doação, e nada mais. Erro não é vermelho, link não é azul, aviso não é amarelo.

**A regra da palavra.** A cor do tipo nunca aparece sem a palavra ao lado.

## 3. Typography

**Fonte única:** Archivo variável (Google Fonts, licença OFL), eixos `wght` e `wdth`, servida pelo próprio site com `next/font`.

**Caráter:** grotesca de imprensa, pesada e estreita nos títulos, neutra no texto. O eixo de largura faz PERDIDO, ENCONTRADO e DOAÇÃO ocuparem a mesma linha com a mesma altura, como em um cartaz composto à mão.

### Hierarchy

- **Palavra do tipo** (800, `min(19.8cqi, 6rem)`, caixa alta): só no topo do detalhe. Largura do eixo: Perdido 103%, Encontrado 62%, Doação 107%.
- **Título grande** (800, 2.75rem, largura 80%): título da lista e recados, a partir de 1024 px ou 768 px.
- **Título** (800, 2rem, largura 80%): título do anúncio e telas no celular.
- **Faixa** (800, 1.875rem, caixa alta, largura 80%): palavra do tipo no cartaz da lista.
- **Título de cartão** (700, 1.375rem): título na lista e título de seção no detalhe.
- **Corpo** (400, 1.0625rem, entrelinha 1.55): texto, dados e botões (700).
- **Legenda** (600, 0.9375rem): filtro, faixa de demonstração e rodapé. É o menor tamanho permitido.

**A regra da caixa alta.** Só a palavra do tipo usa caixa alta, e ela vem do CSS: no HTML o texto é "Perdido".

## 4. Elevation

Não há sombra. A separação vem da faixa de cor, do espaço em branco e, quando preciso, da superfície cinza. O foco é a única camada que se sobrepõe: contorno de 3 px em tinta, afastado 3 px, com halo branco.

**Movimento.** Só comunica estado: 150 ms com `cubic-bezier(0.22, 1, 0.36, 1)` em cor e opacidade, e a barra de andamento em 1,1 s contínua. Com `prefers-reduced-motion`, tudo é instantâneo, e o texto ("Carregando…") mantém a informação.

## 5. Components

O código está em `apps/web/src/prototype/listagem-publica/componentes/`.

### Cartaz da lista (`cartao-anuncio`)

Faixa com o tipo à esquerda e o tempo à direita, foto 4:3 colada na faixa, título e "bairro, cidade". Sem borda, sem raio e sem sombra. O link é só o título, mas a área de toque cobre o cartaz inteiro. Ao passar o cursor, o título é sublinhado. Ao abrir, a faixa vira "Abrindo o anúncio…", com a barra de andamento.

### Palavra do tipo (`palavra-do-tipo`)

Componente de assinatura. A palavra ocupa a faixa de margem a margem, com lugar e tempo abaixo. Acima da foto no celular e do título no desktop.

### Filtro (`navegacao-da-lista`)

Quatro links em uma só barra com borda de 2 px em tinta. A opção atual fica em tinta com texto branco e `aria-current`. Cada tipo leva um quadrado da sua cor, que serve de legenda. Abaixo de 360 px, vira grade 2 por 2. Durante a troca, os anúncios visíveis ficam na tela a 45% de opacidade, com a barra de andamento acima.

### Botões (`botao`)

48 px de altura, raio de 4 px, peso 700. **Principal:** tinta cheia, um por tela. **Secundário:** borda de 2 px em tinta. **Andamento:** fundo de superfície, "Carregando…" e barra; usa `aria-disabled` para não perder o foco. Largura total no celular.

### Galeria (`galeria`)

Trilho deslizante com encaixe. Abaixo da foto, nunca sobre ela: Anterior, "2 de 4", Próxima. Sem troca automática. Com uma só foto, os controles não existem.

### Foto (`foto-anuncio`)

Sempre 4:3, com corte central. Se falhar, vira superfície cinza com a espécie em letra de cartaz e "A foto não carregou". No protótipo, ilustrações próprias em SVG substituem as fotos reais.

### Recado (`recado`)

Vazio, erro, endereço inválido e anúncio indisponível. Título que diz o que houve, uma frase com o que fazer e um botão. Alinhado à esquerda, sem ilustração.

### Dados do anúncio

Lista de definição com linha de 2 px no topo e divisórias finas. Campo não informado não aparece. A data vem com o tempo decorrido, como em "há 2 dias (21 de dezembro)", sob o rótulo Sumiu, Encontrado ou Anunciado. A lista e a faixa mostram só "há 2 dias".

### Bloco do contato

Superfície cinza com título e texto. Sem botão enquanto o acesso não abrir.

### Faixa de demonstração

Primeira linha da página, superfície cinza e texto em tinta. Não usa amarelo, que significa Doação.

## 6. Do's and Don'ts

### Do:

- **Do** mostrar tipo, foto e lugar antes de qualquer outra informação.
- **Do** usar os tokens. As cores, os textos, os raios e as sombras padrão do Tailwind estão desligados de propósito.
- **Do** manter ação principal com pelo menos 44 px.
- **Do** oferecer o próximo passo em toda tela sem anúncio.
- **Do** manter visível o que já foi carregado enquanto algo novo chega ou falha.

### Don't:

- **Don't** parecer "pet shop infantil, com patinhas e tons pastel".
- **Don't** parecer "rede social, com curtidas e feed infinito".
- **Don't** parecer "classificado poluído de anúncios".
- **Don't** usar "gradiente roxo, vidro fosco e emoji como ícone".
- **Don't** usar vermelho, azul ou amarelo dos tipos em erro, link, botão ou enfeite.
- **Don't** pôr texto, selo ou botão sobre a foto.
- **Don't** usar fundo creme, sombra ou borda lateral colorida.
- **Don't** criar `loading.tsx` acima do detalhe: com streaming, o anúncio indisponível responderia 200 em vez de 404 (CA-08).
