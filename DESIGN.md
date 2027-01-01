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
  google-fundo: "#131314"
  google-contorno: "#8e918f"
  google-texto: "#e3e3e3"
  google-claro-fundo: "#ffffff"
  google-claro-contorno: "#747775"
  google-claro-texto: "#1f1f1f"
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
  campo:
    backgroundColor: "{colors.fundo}"
    textColor: "{colors.tinta}"
    typography: "{typography.corpo}"
    rounded: "{rounded.controle}"
    padding: "0 12px"
    height: "48px"
  comunicado-erro:
    backgroundColor: "{colors.fundo}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.controle}"
    padding: "16px"
  comunicado-confirmacao:
    backgroundColor: "{colors.superficie}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.controle}"
    padding: "16px"
  acao-de-publicar:
    backgroundColor: "{colors.tinta}"
    textColor: "{colors.fundo}"
    typography: "{typography.legenda}"
    rounded: "{rounded.controle}"
    padding: "0 12px"
    height: "44px"
  opcao:
    backgroundColor: "{colors.fundo}"
    textColor: "{colors.tinta}"
    typography: "{typography.legenda}"
    height: "48px"
  opcao-atual:
    backgroundColor: "{colors.tinta}"
    textColor: "{colors.fundo}"
  bloco-privado:
    backgroundColor: "{colors.superficie}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.cartaz}"
    padding: "20px"
  botao-google:
    backgroundColor: "{colors.google-fundo}"
    textColor: "{colors.google-texto}"
    rounded: "{rounded.controle}"
    padding: "0 14.4px"
    height: "48px"
  botao-google-claro:
    backgroundColor: "{colors.google-claro-fundo}"
    textColor: "{colors.google-claro-texto}"
    rounded: "{rounded.controle}"
    padding: "0 14.4px"
    height: "48px"
---

# Design System: Lost Pets

> Cores, fonte e componentes da lista e do anúncio foram aprovados na `listagem-publica`; os da conta (campo, comunicado, botão do Google, acesso no cabeçalho, seções do Perfil), na `autenticacao`. Os da publicação (ação no cabeçalho, passos do formulário, fotos, localização, conferência, envio e o que só o anunciante vê), na `publicar-pet`; os do CEP, da cidade sem CEP e da cidade sugerida, na `endereco-por-cep`. O código está em `apps/web/src/publicacao/componentes/`.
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

**Grade.** Página de até 84rem. Lista com 1 coluna até 768 px, 2 até 1024 px e 3 a partir daí. Detalhe em coluna única até 1024 px; depois, galeria à esquerda (1,55) e texto à direita (1), com a galeria fixa durante a rolagem. Texto corrido de até 40rem e formulário de até 28rem. Entrar e Termos põem título e contexto à esquerda (1) e a tarefa à direita (1,2) a partir de 1024 px; antes disso, uma coluna na mesma ordem. Os passos da publicação seguem a mesma divisão. Conferir inverte o peso: o cartaz à esquerda (1,2) e, à direita (1), o que não é público e a ação, fixos durante a rolagem.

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
- **Contorno** (`contorno`, #717171, 4,9:1): borda de campo de formulário em repouso.
- **Tinta suave** (`tinta-suave`, #484848): texto secundário. 9,2:1 sobre papel e 8,0:1 sobre superfície.

### Named Rules

**A regra do tipo.** Vermelho, azul e amarelo significam Perdido, Encontrado e Doação, e nada mais. Erro não é vermelho, link não é azul, aviso não é amarelo. Única exceção: o "G" do Google, nas cores da marca, dentro do botão dele.

**A regra do erro sem cor.** Um erro se reconhece por três sinais somados: losango com "!", texto em negrito e borda mais grossa. Funciona sob sol forte e sem enxergar cor.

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

O código está em `apps/web/src/anuncios/componentes/`.

### Cartaz da lista (`cartao-anuncio`)

Faixa com o tipo à esquerda e o tempo à direita, foto 4:3 colada na faixa, título e "bairro, cidade". Sem borda, sem raio e sem sombra. O link é só o título, mas a área de toque cobre o cartaz inteiro. Ao passar o cursor, o título é sublinhado. Ao abrir, a faixa vira "Abrindo o anúncio…", com a barra de andamento.

### Palavra do tipo (`palavra-do-tipo`)

Componente de assinatura. A palavra ocupa a faixa de margem a margem, com lugar e tempo abaixo. Acima da foto no celular e do título no desktop.

### Filtro (`navegacao-da-lista`)

Quatro links em uma só barra com borda de 2 px em tinta. A opção atual fica em tinta com texto branco e `aria-current`. Cada tipo leva um quadrado da sua cor, que serve de legenda. Abaixo de 360 px, vira grade 2 por 2. Durante a troca, os anúncios visíveis ficam na tela a 45% de opacidade, com a barra de andamento acima.

### Botões (`botao`)

48 px de altura, raio de 4 px, peso 700. **Principal:** tinta cheia, um por tela, sem contar "Publicar anúncio" no cabeçalho. **Secundário:** borda de 2 px em tinta. **Andamento:** fundo de superfície, "Carregando…" e barra; usa `aria-disabled` para não perder o foco. Largura total no celular.

O andamento diz o que está sendo feito ("Gravando o aceite…", "Apagando a conta…"). Enquanto uma ação corre, as outras da tela ficam paradas. Depois de uma falha do sistema, o mesmo botão passa a dizer "Tentar de novo": nunca há dois botões para a mesma ação.

### Galeria (`galeria`)

Trilho deslizante com encaixe. Abaixo da foto, nunca sobre ela: Anterior, "2 de 4", Próxima. Sem troca automática. Com uma só foto, os controles não existem.

### Foto (`foto-anuncio`)

Sempre 4:3, com corte central. Se falhar, vira superfície cinza com a espécie em letra de cartaz e "A foto não carregou". Nos dados de demonstração, ilustrações próprias substituem as fotos reais.

### Recado (`recado`)

Vazio, erro, endereço inválido e anúncio indisponível. Título que diz o que houve, uma frase com o que fazer e um botão. Alinhado à esquerda, sem ilustração.

### Dados do anúncio

Lista de definição com linha de 2 px no topo e divisórias finas. Campo não informado não aparece. A data vem com o tempo decorrido, como em "há 2 dias (21 de dezembro)", sob o rótulo Sumiu, Encontrado ou Anunciado. A lista e a faixa mostram só "há 2 dias".

### Bloco do contato

Superfície cinza com o título "Contato do anunciante", logo depois do título e da descrição e antes dos dados do anúncio, em todas as larguras: o contato é a ação da página e não espera o fim da tabela. Para o visitante, "Entre na sua conta para pedir o contato" e o botão principal "Entrar". Para quem entrou, o pedido, descrito em "Componentes do contato".

### Faixa de demonstração

Primeira linha da página, superfície cinza e texto em tinta. Não usa amarelo, que significa Doação.

### Componentes da conta

O código está em `apps/web/src/identidade/componentes/`; a seção do Perfil, em `apps/web/src/perfil/componentes/`.

**Acesso no cabeçalho (`acesso-a-conta`).** À direita, na mesma linha da marca. Visitante: "Entrar" com borda de 2 px e 44 px de altura. Quem entrou: silhueta e primeiro nome sublinhado, que leva ao Perfil; nome comprido termina em reticências: abaixo de 640 px, no espaço que sobrar na linha; a partir daí, com no máximo 15rem. Sem o aceite, a linha "Falta aceitar os termos" aparece sob o nome, porque nesse caso ele leva aos termos.

**Campo (`campo`).** Nesta ordem: rótulo em negrito sempre visível, regra em legenda, erro e campo. O erro fica acima do campo para o teclado do celular não o cobrir. Borda de 2 px em contorno; ao passar o cursor, em tinta; com erro, 4 px em tinta, sem mudar a altura. O erro diz o que houve e o que fazer: "A senha tem 11 caracteres. Use pelo menos 12." Sem texto de exemplo dentro do campo e sem `maxlength`, que cortaria em silêncio uma senha colada. O campo de senha traz "Mostrar" ao lado. Ao enviar com erro, o foco vai ao primeiro campo com problema.

**Comunicado (`comunicado`).** Resultado de uma ação, no lugar em que ela aconteceu, com ícone, título e o que fazer. **Erro:** papel com borda de 2 px em tinta e losango. **Confirmação:** superfície cinza e sinal de visto. **Informação:** superfície cinza e "i". Não tem botão: a saída é a ação logo abaixo. Quando toma o lugar do formulário, recebe o foco. Não some sozinho.

**Botão do Google (`botao-do-google`).** Segue as [regras de marca](https://developers.google.com/identity/branding-guidelines): "G" nas cores padrão, texto "Entrar com o Google" e cores oficiais, na escala 1,2 (48 px de altura, "G" de 24 px). Tema escuro quando é a ação principal da tela, por ser igual em peso ao botão em tinta; tema claro quando já existe outra. Parado ou em andamento, o "G" sai em vez de desbotar. Desvio conhecido: a regra pede a fonte Google Sans, e o botão usa Archivo 500; aceito por ora, a rever na `deploy-producao`.

**Seção do Perfil (`secao`).** Título à esquerda (16rem) e conteúdo à direita, com linha de 2 px no topo e divisórias finas, como os dados do anúncio. A edição abre no lugar, uma por vez, sem janela sobreposta. "Cancelar" é texto sublinhado e devolve o foco ao botão que abriu a edição.

**Consequência antes do toque.** Ação que apaga, desconecta ou encerra tem a consequência escrita acima do botão e ligada a ele por `aria-describedby`. Não há janela de confirmação.

### Componentes da publicação

O código está em `apps/web/src/publicacao/componentes/`.

**Publicar no cabeçalho (`acao-de-publicar`).** Botão em tinta, 44 px, entre a marca e o acesso à conta. Abaixo de 640 px, letra de legenda com 88% de largura, como no filtro, e o nome da pessoa cede espaço com reticências; abaixo de 360 px, só "Publicar". Nessa largura, "Falta aceitar os termos" vira "Falta o aceite". Não aparece dentro do próprio formulário.

**Faixa do passo (`faixa-do-passo`).** A faixa do cartaz que está sendo montado: o tipo à esquerda e, no lugar do tempo, "Passo 2 de 6". Logo abaixo, seis traços em tinta mostram o andamento. Antes de o tipo ser escolhido, e em Conferir, onde o cartaz inteiro já aparece, ela é cinza, com "Novo anúncio" ou "Editar anúncio".

**Escolha do tipo (`escolha-do-tipo`).** Três cartazes com a palavra do tipo e uma frase em primeira pessoa. O toque escolhe e avança, sem "Continuar". Na volta, o atual diz "Escolhido".

**Opções (`opcoes`).** A barra do filtro feita de botões de rádio, para até quatro respostas curtas; empilhadas e com marca redonda quando a resposta é uma frase. O opcional traz "Não informar" já marcado.

**Área de texto e lista (`area-de-texto`, `lista-suspensa`).** Mesma ordem, borda e erro do `campo`. A lista é a nativa do aparelho.

**Cidade (`escolha-da-cidade`).** Campo com busca sobre a lista do estado, sem diferença de acento ou maiúscula, porque um estado chega a mais de 800 cidades. Só aparece depois do estado, e só vale o que está na lista. Opções de 44 px, com setas, Enter e Esc no teclado.

**Fotos (`escolha-das-fotos`).** A principal ocupa a largura toda, como na lista; as outras são linhas com miniatura. Ordem por setas de 44 px e "Usar como principal", sem arrastar; o foco acompanha a foto e a mudança é anunciada. Uma recusa cita o nome do arquivo, o motivo e a saída. "Tirar uma foto" só existe em aparelho de toque.

**Localização (`localizacao-do-aparelho`).** Uma coisa por vez: a pergunta "Você está perto do lugar?", o caminho escolhido e, só com o lugar definido (ponto do aparelho, CEP ou cidade), os outros campos e "Continuar". "Sim" explica o que será mostrado e pede a permissão; "Não estou perto" leva ao CEP. Cada falha tem título, causa e saída, e o botão passa a "Tentar de novo"; com permissão negada, sem sinal ou imprecisa demais, "Informar o CEP do lugar" é a ação principal.

**CEP do lugar (`cep-do-lugar`).** Campo com máscara `00000-000` e teclado numérico; a consulta parte sozinha no oitavo dígito e é anunciada. O resultado é um comunicado de confirmação com rua, bairro e Cidade–UF para conferir, e "Trocar o CEP": a cidade fica fixa, e o bairro vem preenchido e editável. Sem rua e bairro, o texto pede o bairro sem afirmar que algo falhou. CEP mais novo que a tabela avisa que o ponto ficará no centro da cidade. Formato inválido aparece no campo; CEP não encontrado e limite de consultas oferecem "Escolher a cidade"; falha de rede, "Tentar de novo"; sessão vencida ou termos por aceitar, o link para Entrar ou para os termos. "Não sei o CEP" está sempre à mão.

**Cidade sem CEP.** Estado, cidade da lista e bairro, com o aviso de que o ponto do anúncio ficará no centro da cidade e "Informar o CEP" para voltar.

**Cidade sugerida.** Com o ponto do aparelho, Estado e Cidade vêm preenchidos, com a nota de que são uma sugestão. Trocar gera um aviso de que a cidade não parece combinar, sem impedir. A escolha da pessoa continua ao obter o ponto de novo. Sem sugestão, a tela pede que se escolha na lista.

**Cidade na edição.** Sem trocar a localização, "Cidade–UF" é só texto, com a explicação de que muda junto com ela.

**Conferência (`conferencia`).** O público fica em um cartaz com moldura de 2 px em tinta, com as peças do detalhe e "Alterar…" sob cada parte. O que não é público fica fora dele, em superfície cinza com cadeado. O que falta aparece no lugar em que o dado estaria, com o losango de erro. A localização diz de onde veio o ponto (perto de você, pelo CEP ou no centro da cidade), e o CEP não aparece. "Alterar" leva ao passo e volta direto para Conferir.

**Progresso do envio (`progresso-do-envio`).** Toma o lugar do botão, com a porcentagem e a barra; durante o envio, "Alterar" e "Voltar" ficam parados. Sem resposta não é falha: a tela diz que pode ter dado certo e que tentar de novo não duplica.

**Anúncio publicado (`anuncio-publicado`, `compartilhar`).** Logo depois de publicar, a confirmação e "Compartilhar", como ação principal, ficam acima do cartaz. Sem o menu de compartilhar do aparelho, o link é copiado; se a cópia falha, ele aparece na tela. Depois de salvar uma edição, o mesmo lugar diz "Alterações salvas" (`alteracoes-salvas`). O bloco do anunciante está em "Componentes de gerir anúncio".

### Componentes da busca por raio

Os componentes ficam em `apps/web/src/anuncios/componentes/`. Não há token novo.

**Local da busca (`local-da-busca`).** Uma linha entre o filtro por tipo e os anúncios. Sem ponto de partida: "Perto de mim", secundário com a mira (que some abaixo de 360 px), "Informar um CEP" em texto e, em legenda, "Usamos só o local aproximado, sem guardá-lo no site." Um link com raio e sem ponto ganha, acima, um comunicado de informação ("Este link busca a até 10 km de você"), e a lista mostra o Brasil todo. Ligado, o resumo diz o raio e de onde ("A até 10 km de Recife–PE" ou, sem raio, "Brasil todo, com a distância até Recife–PE"), com "Trocar" e "Limpar", e a barra dos raios vem abaixo; a partir de 1024 px, na mesma linha, à direita. O CEP nunca aparece no resumo.

**Barra do raio (`barra-de-links`).** A mesma barra do filtro por tipo, com 2, 5, 10, 25 e 50 km. Sem nenhum marcado, a lista mostra o Brasil todo com as distâncias. Trocar de raio segue a troca de tipo.

**Escolha do local (`local-da-busca`).** "Trocar", "Informar um CEP" e toda falha da localização abrem o mesmo painel: o botão da localização, "Cancelar" e o campo de CEP, que consulta sozinho no oitavo dígito. Com ponto de partida, o painel toma o lugar de "Trocar", "Limpar" e da barra dos raios, e o resumo fica. O botão da localização passa a "Obtendo o local…" e, na falha, a "Tentar de novo", com o comunicado e o campo logo abaixo; o ponto anterior continua valendo. CEP incompleto ou não encontrado é erro no campo; se a consulta falha, um comunicado oferece "Tentar de novo". "Informar um CEP" leva o foco ao campo, e "Trocar", ao botão da localização; "Cancelar" o devolve a quem abriu o painel; "Limpar", a "Perto de mim"; com o ponto obtido, ele vai para o resumo, sem tirar quem já foi para a lista.

**Linha da distância (`cartao-anuncio` e `tela-detalhe`; texto em `anuncios/distancia.ts`).** Sob "bairro, cidade", no cartaz da lista e na palavra do tipo do detalhe. "A cerca de N km" e "A menos de 2 km" vão em negrito; "Local aproximado: centro de Cidade", que não é uma distância, em peso normal. Sem ponto de partida, a linha não existe.

**Raio vazio (`raio-vazio`).** O recado diz o tipo, o raio e de onde, com o próximo raio como ação principal ("Procurar a até 25 km") e "Ver o Brasil todo" como secundária; em 50 km, só a segunda, como principal. O raio nunca aumenta sozinho.

### Componentes de gerir anúncio

O código está em `apps/web/src/publicacao/componentes/`. Não há token novo.

**Meus anúncios (`tela-meus-anuncios`, `lista-dos-proprios`).** Chega-se pela seção "Meus anúncios" do Perfil e pelo bloco do anunciante no detalhe. A lista continua com "Ver mais", e o foco vai para o primeiro título novo. Sem anúncio, o próprio recado é o título da página, com "Publicar anúncio"; se a lista não carrega, "Tentar de novo"; um endereço com cursor inválido leva de volta ao começo.

**Cartaz pequeno (`cartaz-pequeno`).** O cartaz da lista em miniatura: a palavra do tipo colada na foto 4:3, com 7rem de largura e, a partir de 768 px, 10rem. Identifica o anúncio em "Meus anúncios" e em Encerrar. A foto é decorativa, porque o título está ao lado; se falhar, o espaço cinza diz "A foto não carregou".

**Item do anunciante (`item-do-anunciante`).** Uma linha com cartaz pequeno, título, Cidade–UF e "Publicado em…", o estado em negrito com o motivo embaixo e as ações. Divisória fina entre os itens; a partir de 1024 px, estado e ações viram colunas. Só o anúncio Ativo tem o título sublinhado, que abre a página pública: a linha inteira o abre e, enquanto abre, diz "Abrindo o anúncio…". Nos outros estados, o título é texto comum. "Editar" e "Encerrar" são texto sublinhado de 44 px e não existem quando o estado não os permite. O estado nunca ganha cor, selo ou ícone.

**Desfechos (`desfechos`).** As opções empilhadas da publicação com uma frase sob cada nome, que diz o que ele significa naquele tipo. Nada vem marcado. "Outro" avisa que não é preciso explicar. Sem escolha, o erro aparece no grupo e o foco vai para a primeira opção.

**Encerrar anúncio (`tela-encerrar`, `encerrar`).** Página em duas partes: qual anúncio, à esquerda; a pergunta, a consequência em três itens, o botão e "Cancelar", à direita. Segue "Consequência antes do toque". Durante o envio, o botão diz "Encerrando o anúncio…", e a escolha e "Cancelar" ficam parados. A falha aparece entre a consequência e o botão, que passa a "Tentar de novo", com a escolha mantida; sem resposta, o texto avisa que o anúncio pode ter sido encerrado e que tentar de novo não o encerra duas vezes. Anúncio já encerrado, expirado, suspenso ou de outra conta mostra um recado com "Ver meus anúncios", sem a pergunta.

**Bloco "Este anúncio é seu" (`do-anunciante`, `seu-anuncio`).** Ocupa o lugar do bloco do contato, antes dos dados do anúncio, e diz que só quem tem conta pode pedi-lo. Abaixo da frase, a quantidade de pedidos (em "Componentes do contato"). Além dela, quatro saídas em três pesos: "Editar anúncio" cheio, "Encerrar anúncio" com borda e, em texto, "Compartilhar" e "Ver meus anúncios". Logo depois de publicar, "Compartilhar" é a ação principal no alto e sai do bloco, e "Editar anúncio" passa a ter borda. Quando o estado não permite editar nem encerrar, os dois botões não existem.

**Confirmação do encerramento (`anuncio-encerrado`).** O `comunicado` de confirmação, acima da lista, com o título do anúncio e o desfecho gravado, só na chegada logo depois de encerrar. O tom é o mesmo para os três desfechos, sem parabéns, porque Outro pode ser uma notícia ruim.

### Componentes do contato

O código está em `apps/web/src/contato/componentes/`; os textos que mudam com o tipo, em `apps/web/src/contato/`. Não há token novo.

**Pedido do contato (`bloco-do-contato`).** Tudo acontece dentro do bloco do contato, sem janela nem outra tela. Antes: "O nome e o WhatsApp aparecem aqui, na hora", o aviso de que quem anunciou verá o primeiro nome e a data, e "Ver contato". Durante: "Buscando o contato…". Depois, no lugar do botão: nome em negrito, número na letra de cartaz (`titulo`), alerta de golpe, "Abrir no WhatsApp" como principal e "Copiar número" como secundário; lado a lado só onde os dois cabem. O resultado recebe o foco e é anunciado inteiro. Quem já pediu vê "Rever contato", com a nota de que rever não gasta outro pedido.

**O que pode dar errado no pedido.** Falha: o `comunicado` de erro, e o mesmo botão passa a "Tentar de novo". Limite: sem botão, com o momento da próxima vaga em negrito ("hoje, às 18h40", "em 14 de janeiro, às 10h"), a regra e o que continua disponível; não é erro, então não leva losango. Anúncio que saiu do ar: "Ver todos os anúncios", sem dizer o estado dele. A cópia é confirmada em texto sob os botões; se falhar, o texto manda tocar no número, que se seleciona inteiro.

**Alerta de golpe (`alerta-de-golpe`).** Ícone de informação, título com o que fazer e uma frase, entre dois traços finos em contorno. Vem antes da ação que ele protege: acima de "Abrir no WhatsApp" e acima da lista de quem pediu. O texto muda com o tipo e com o lado; a cor, não.

**Quem pediu o contato (`tela-quem-pediu`, `lista-de-pedidos`).** Página por anúncio, em duas partes: o cartaz pequeno com título, cidade e estado; o alerta e a lista. Cada linha traz o primeiro nome em negrito e a data com o tempo decorrido; "Conta excluída" vai em peso normal, porque não é um nome. "Ver mais" segue "Meus anúncios". Sem pedidos, um título diz isso e, se o anúncio está Ativo, "Abrir o anúncio" leva a compartilhá-lo. Volta por "Meus anúncios", no alto. Acima da lista, a frase diz que estar nela não garante que a pessoa diz a verdade e que só o anunciante vê a página. Anúncio de outra conta, endereço inválido e falha ao carregar têm cada um o seu recado, com uma saída.

**Quantidade de pedidos.** Um link de texto com a própria quantidade: "Nenhum pedido de contato", "1 pedido de contato", "24 pedidos de contato". Sem a contagem, o link diz "Quem pediu o contato", sem mensagem de erro. Em "Este anúncio é seu", fica logo abaixo da frase do contato; em "Meus anúncios", sob o estado, em todos os estados. Nunca é selo, número em destaque nem cor.

### Componentes da moderação de fotos

A fila do administrador está em `apps/web/src/moderacao/componentes/`; a cobertura (`foto-coberta`, `galeria`, `cartao-anuncio`), em `apps/web/src/anuncios/componentes/`; a espera, em `apps/web/src/publicacao/componentes/`. Não há token novo.

**Foto coberta (`Cobertura` e `FotoCobrivel`, em `foto-coberta`).** Um papel colado no lugar da foto: 4:3, superfície cinza com borda de 2 px em tinta e texto alinhado embaixo, à esquerda. Diz "Foto coberta" em letra de cartaz, o motivo ("Pode mostrar um ferimento ou outra cena forte.") e como ver. A borda a distingue da foto que não carregou. Sem imagem borrada nem ícone, e a foto só é pedida ao servidor depois de revelada. No detalhe, "Ver a foto", e tocar em qualquer ponto revela; na lista, "Abra o anúncio para ver", sem botão, porque o cartaz inteiro é o link. Revelada, a foto recebe o foco, e "Cobrir a foto de novo" fica abaixo dela. A escolha não é guardada.

**Foto coberta para quem anunciou (`galeria`).** Aberta, com o aviso "Os outros veem esta foto coberta" e o motivo abaixo, na página do próprio anúncio.

**Espera (`espera`).** Página em duas partes: o que está acontecendo e, com a barra de andamento, o cartaz pequeno do anúncio e "Você pode sair desta tela". "Ver meus anúncios" é secundário enquanto confere e principal quando demora (1 minuto) ou a consulta falha. No ar, o anúncio abre sozinho. Nenhum texto cita retenção, foto específica ou motivo.

**Em análise para o anunciante.** Em "Meus anúncios" (`item-do-anunciante`): "Estamos conferindo as fotos. Ainda não aparece para ninguém." Na edição (`editar`), um comunicado de informação acima do formulário: Em análise, diz que ainda não aparece e o que dá para corrigir; no ar, avisa que foto nova o tira do ar por um tempo.

**Menu do administrador (`menu-do-administrador`).** Uma linha própria sob o cabeçalho, em todas as larguras, porque em 390 px ele já está cheio. Um link de texto com a quantidade, como nos pedidos de contato: "Nenhum anúncio para decidir", "1 anúncio para decidir", "22 anúncios para decidir"; sem a contagem, "Anúncios para decidir". Nunca selo nem cor.

**Item da fila (`item-da-fila`, dentro de `fila`).** Um só aberto por vez, a começar pelo que espera há mais tempo; os outros são uma linha com tipo, título, motivo, espera e "Analisar", sem foto. Aberto: a faixa do cartaz com "Espera há 3 horas" no lugar do tempo; o motivo em negrito; as fotos, cada uma com o resultado em texto e a marcação "Cobrir para o público"; os textos e a decisão. A frase acima de "Liberar anúncio" diz quantas fotos vão cobertas e quais ainda não foram vistas. A foto retida e a que ainda não tem resultado usam a mesma cobertura, com "Foto retida" e "Foto não conferida": nenhuma das duas aparece sem um toque. Liberar sem ter visto uma delas é permitido, com o aviso.

**Decisão e o que pode dar errado.** Enquanto uma corre, o botão diz o que faz e o resto fica parado. Falha: comunicado de erro, as marcações ficam e o botão passa a "Tentar de novo". Sem resposta: "Não recebemos a confirmação da sua decisão" e "Conferir a fila", que recarrega a página. Fotos trocadas pelo anunciante: o item mostra as novas e pede nova decisão. Anúncio que já saiu da fila: comunicado no alto, dizendo que a decisão não foi gravada. Fila vazia (`fila-vazia`) e falha ao carregar (`fila-nao-carregou`) têm cada uma o seu recado, com uma saída.

**Confirmação da suspensão.** Toma o lugar dos botões, sem janela: a pergunta, a consequência com "Ainda não há volta" em negrito, "Suspender anúncio" e "Cancelar", que devolve o foco. Depois de decidir, um comunicado no alto cita o título e recebe o foco, o item sai, e o seguinte abre.

## 6. Do's and Don'ts

### Do:

- **Do** mostrar tipo, foto e lugar antes de qualquer outra informação.
- **Do** usar os tokens. As cores, os textos, os raios e as sombras padrão do Tailwind estão desligados de propósito.
- **Do** manter ação principal com pelo menos 44 px.
- **Do** oferecer o próximo passo em toda tela sem anúncio.
- **Do** dizer o que será público, e a quem, antes de pedir uma permissão, uma foto ou um contato.
- **Do** manter visível o que já foi carregado enquanto algo novo chega ou falha.

### Don't:

- **Don't** parecer "pet shop infantil, com patinhas e tons pastel".
- **Don't** parecer "rede social, com curtidas e feed infinito".
- **Don't** parecer "classificado poluído de anúncios".
- **Don't** usar "gradiente roxo, vidro fosco e emoji como ícone".
- **Don't** usar vermelho, azul ou amarelo dos tipos em erro, link, botão ou enfeite.
- **Don't** pôr texto, selo ou botão sobre a foto.
- **Don't** dizer, em Entrar, se o e-mail tem conta, se ela tem senha ou se está bloqueada: a senha não aceita tem uma só mensagem (CA-27).
- **Don't** usar fundo creme, sombra ou borda lateral colorida.
- **Don't** prometer o que ainda não existe.
- **Don't** criar `loading.tsx` acima do detalhe: com streaming, o anúncio indisponível responderia 200 em vez de 404 (CA-08).
