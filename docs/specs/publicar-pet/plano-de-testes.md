# Publicação de anúncio: plano de testes

Fonte: [issue 48](https://github.com/alissonmds00/LostPets-v2/issues/48) (prevalece sobre o `descoberta.md`), [descoberta.md](descoberta.md) e a Política de testes do `CLAUDE.md`. Todos os testes desta feature estão ativos e verdes.

## Como rodar

```sh
npx -y pnpm@12.30.1 run test:unit         # API: 38 verdes; web: 49 verdes
npx -y pnpm@12.30.1 run test:integration  # API: 493 verdes, nenhum pulado
npx -y pnpm@12.30.1 run test:e2e          # 72 verdes, com os 5 fluxos desta feature nos dois tamanhos
npx -y pnpm@12.30.1 run carga             # RNF-16
```

A integração, o E2E e a carga precisam de Docker.

## CA → testes

Arquivos em `apps/api/test/integration/`: `publicar` é `publicacao.test.ts`; `limite` é `publicacao-limite-e-chave.test.ts`; `local` é `publicacao-localizacao-e-contato.test.ts`; `fotos` é `publicacao-fotos.test.ts`; `edicao` é `edicao.test.ts`; `falhas` é `publicacao-falhas-e-auditoria.test.ts`; `conta` é `publicacao-conta-termos-e-configuracao.test.ts`. `unit` é `apps/api/test/unit/whatsapp.test.ts`; `fluxos` é `apps/web/e2e/publicacao-fluxos.spec.ts`; `rascunho` é `apps/web/src/publicacao/rascunho.test.ts`. Nomes abreviados; `(n)` é o número de casos.

| CA | Nível | Arquivo: teste | Casos de borda | Status |
|---|---|---|---|---|
| CA-37 | integração | `publicar`: publicar de cada tipo (3); sem opcionais; campos forjados | estado, conta, data e identificador no envio; leitura pública sem o anunciante | verde |
| CA-37 | E2E | `fluxos`: fluxo 1 | | verde |
| CA-38 | integração | `publicar`: 401 (4); 403 sem aceite (4); outro site | publicar e editar de outra origem, sem efeito | verde |
| CA-38 | E2E | `fluxos`: fluxo 1 | Entrar, termos e volta ao formulário | verde |
| CA-39 | integração | `publicar`: sem campo (10); sem fotos e sem chave; fora das opções (4); aceitos (11); recusados (14); vários; Doação com data; datas (5); meia-noite (2); cidade (3); lista de cidades; UF inválida (3) | limites de tamanho, só espaços, data em Brasília, ano, UF | verde |
| CA-39 | integração | `edicao`: data na edição (4); campo inválido | vale o dia da publicação | verde |
| CA-40 | integração | `limite`: 5º e 6º; consulta; fora do ar; 29 e 31 dias (2); simultâneos; administrador; por conta | 6 envios com 1 vaga; nenhum arquivo sobra | verde |
| CA-40 | E2E | `fluxos`: fluxo 5 | aviso e data antes do formulário | verde |
| CA-41 | integração | `limite`: em sequência; ao mesmo tempo (2); no limite; dados diferentes; outra conta; envio recusado | última vaga; uma só foto guardada | verde |
| CA-41 | E2E | `fluxos`: fluxo 4 | resposta perdida depois de gravar | verde |
| CA-42 | integração | `local`: ponto a até 1,2 km; banco, respostas e logs; recusa | publicar e editar; coordenada sem arredondar | verde |
| CA-43 | integração | `local`: aceitos (4); recusados (11); ao editar (4) | 2.000 e 2.001 m; margem ausente; Noronha; La Paz e Assunção; fora da faixa | verde |
| CA-43 | E2E | `fluxos`: fluxo 2 | não está perto; permissão negada | verde |
| CA-44 | integração | `fotos`: 1 e 5 (2); 0 e 6 (2); formatos (3); ordem; redimensão (3); GPS; orientação; 3 MB; 5 × 3 MB; acima; por conteúdo (5); nome e tipo declarado; na edição (3) | texto, vazio, truncada, GIF, acima de 50 megapixels; nada sobra | verde |
| CA-45 | integração | `falhas`: publicar (6); editar (6); consulta | armazenamento fora, mudo, falha na 3ª foto; banco fora e mudo; auditoria | verde |
| CA-45 | E2E | `fluxos`: fluxo 4 | formulário preenchido, "Tentar de novo" | verde |
| CA-46 | integração | `local`: aceitos (4); recusados (6); público; logs | máscara, +55, DDD, dígitos; publicar e editar | verde |
| CA-46 | unitário | `unit`: todos os DDDs; DDD fora; aceitos (9); recusados (14) | DDD 55, tronco 0, outro país, letras | verde |
| CA-46 | E2E | `fluxos`: fluxo 1 | contato fora do HTML, também o do anunciante | verde |
| CA-47 | integração | `edicao`: Ativo e Em análise (2); visita seguinte; limite (2); fotos; foto alheia; localização; datas (4); inválido; simultâneas. `fotos`: na edição (3) | tipo sem efeito; posição na lista; foto removida some do armazenamento | verde |
| CA-47 | E2E | `fluxos`: fluxo 3 | abre em Conferir; reordena sem arrastar | verde |
| CA-48 | integração | `edicao`: outra conta e administrador (2); inexistente (2); fora do ar (3); sem dono | 403, 404, 409, sem efeito | verde |
| CA-49 | integração | `falhas`: um registro por ação; envio repetido; recusado | sem título, descrição, bairro, contato nem coordenada | verde |
| CA-50 | integração | `conta`: fora do ar; recusa apagar (2); recusa voltar (2); exemplos | o banco é quem recusa (`23514`) | verde |
| CA-51 | integração | `conta`: recusa e depois publica | aceite só de 2026-12-23 | verde |
| CA-51 | E2E | `fluxos`: fluxo 1 | o texto cita telefone, fotos e localização aproximada | verde |
| CA-52 | unitário | `rascunho`: o que volta; outra conta; conteúdo estragado; o que não vale mais; sem armazenamento | sem WhatsApp, localização nem fotos | verde |
| CA-52 | E2E | `fluxos`: fluxo 1 | recarga em Conferir; rascunho apagado ao publicar | verde |
| CA-53 | E2E | `fluxos`: fluxo 1 | menu do aparelho (celular) e cópia do link (desktop); visitante não vê | verde |
| RNF-13 | integração | `conta`: cada variável ausente (7); limite e período; tamanho da foto | | verde |
| RNF-14 | E2E | `fluxos`: fluxo 4 | resposta depois de 8 s | verde |

CA-52 é só de tela e não está em nenhum dos cinco fluxos da spec: entrou no fluxo 1, junto do aceite da versão nova (CA-51). RNF-15 e RNF-17 ficam com os gates, e RNF-16 com o script de carga (`pnpm run carga`).

## Fluxos críticos E2E (5 de no máximo 5)

1. Entrar, aceitar os termos novos, publicar um Perdido com foto, recarregar no meio e ver o detalhe (CA-37, CA-38, CA-46, CA-51, CA-52, CA-53).
2. Dizer que não está perto, ter a localização negada e receber orientação (CA-43).
3. Editar o próprio anúncio (CA-47).
4. Falhar no envio, perder a resposta, tentar de novo e não duplicar (CA-41, CA-45, RNF-14).
5. Chegar ao limite e ver o aviso antes do formulário (CA-40).

Rodam em 390 e 1440 px. A localização é simulada pelo Playwright; sem conceder a permissão, o navegador de teste a nega.

## Casos de borda do backend por operação

Marcados os que têm teste ativo e verde.

### Consultar a permissão e listar cidades

- [x] Com vaga, e no limite com a data (CA-40)
- [x] Sem sessão 401, sem aceite 403, banco fora 503 (CA-38, CA-45)
- [x] UF válida; UF ausente ou inexistente: 400; sem sessão: responde (CA-39)

### Publicar

- [x] Cada tamanho no limite, um a mais e um a menos; só espaços (CA-39)
- [x] Obrigatórios ausentes, opções inválidas, sem chave (CA-39)
- [x] Doação com data; Perdido sem ela (CA-39)
- [x] Amanhã, hoje, 1 ano, 1 ano e 1 dia, data que não existe, perto da meia-noite (CA-39)
- [x] Cidade fora da UF (CA-39)
- [x] Campos a mais sem efeito (CA-37)
- [x] 5º e 6º; 29 e 31 dias; envios simultâneos; administrador; anúncios fora do ar (CA-40)
- [x] Chave repetida em sequência e ao mesmo tempo, no limite, com dados diferentes, em outra conta, depois de recusa (CA-41)
- [x] Muitas casas, fora do Brasil, fora da faixa, margem de 2 km e acima (CA-42, CA-43)
- [x] WhatsApp com máscara, +55, DDD inexistente, dígitos a menos (CA-46)

### Fotos

- [x] 0, 1, 5 e 6 (CA-44)
- [x] 3 MB, acima, e cinco de 3 MB no mesmo envio (CA-44)
- [x] Texto com extensão de imagem, vazio, truncada, GIF, acima de 50 megapixels (CA-44)
- [x] GPS removido; orientação aplicada; ordem mantida (CA-44)

### Ver o próprio anúncio e editar

- [x] Outra conta e administrador 403; inexistente ou mal formado 404 (CA-48)
- [x] Encerrado, Expirado e Suspenso: visto com `podeEditar` falso, edição 409 (CA-48)
- [x] Tipo, data de publicação e posição não mudam; não conta no limite (CA-47)
- [x] Remover todas, seis, foto de outro anúncio, arquivo que não é imagem (CA-44, CA-47)
- [x] Sem localização nova mantém; foto removida some do armazenamento (CA-47)
- [x] Duas edições ao mesmo tempo: vale uma, inteira (CA-47)

### Qualquer gravação

- [x] Sem sessão 401, sem aceite 403, outro site 403 (CA-38, CA-51)
- [x] Armazenamento, banco ou auditoria fora ou lentos: 503, sem efeito parcial (CA-45)
- [x] Um registro de auditoria por ação; nenhum no envio repetido ou recusado (CA-49)
- [x] Logs sem coordenada, contato nem textos (CA-42, CA-46)

### Exclusão de conta

- [x] Anúncios fora do ar: exclui e desfaz o vínculo; Ativo ou Em análise: o banco recusa (CA-50)

Listas vazias e paginação não mudam.

## Suposições que os testes fazem

A spec não define estes pontos; os tickets os adotaram como estão abaixo. Quem mudar um deles ajusta o teste no mesmo commit. Quase todos estão em `apps/api/test/suporte/publicacao.ts`.

- Entrada: `localizacao` com `latitude`, `longitude` e `margemEmMetros`; `contato` com `nome` e `whatsapp`; envio com `chave`; fotos mantidas citadas pelo identificador que "Ver o próprio anúncio" devolve.
- Saída: a recusa de validação traz `campos` (com ponto nos aninhados); a de limite, `proximaVaga`; a consulta devolve `podePublicar` e `proximaVaga`; o próprio anúncio traz `podeEditar` e `fotos`; a lista de cidades é um vetor de nomes.
- Códigos de erro: a recusa de foto é `foto_recusada`, com o número e o motivo. Publicar e editar com sucesso: qualquer 2xx.
- Banco: coluna `conta_id` em `anuncio` e `anuncio_id` na auditoria; ações `anuncio_publicado` e `anuncio_editado`; WhatsApp gravado em E.164.
- Variáveis: `ANUNCIOS_LIMITE`, `ANUNCIOS_PERIODO_EM_DIAS` e `FOTO_TAMANHO_MAXIMO_EM_BYTES`.
- Foto menor que 1200 px não é ampliada; a API desiste do armazenamento e do banco em menos de 30 s (o tempo de cada teste).
- Tela: "Publicar anúncio", "Continuar", "Publicar", "Salvar", "Alterar …", "Compartilhar", "Este anúncio é seu", "Editar anúncio" e "Tentar de novo"; campos "UF", "Cidade", "Bairro", "Título", "Descrição", "Nome do contato" e "WhatsApp"; pergunta "Sim" ou "Não" sobre estar perto; a confirmação diz "Anúncio publicado".

## Harness

1. **Dono obrigatório:** `inserirAnuncio` (integração e E2E) e o seed gravam a conta fictícia dos exemplos quando não recebem uma.
2. **Variáveis:** limite, período, tamanho da foto e armazenamento S3, em `ambiente.ts`, `compose.yaml`, `compose.e2e.yaml` e `.env.example`.
3. **Operações (`anunciosDe`):** envio `multipart/form-data`, com os cookies e a origem do `Aparelho`.
4. **Falhas:** `ambiente-falhas.ts` põe um proxy TCP na frente do banco e outro na do armazenamento; o segundo também corta depois de tantos envios de foto.
5. **Imagens:** `imagem` e `inspecionarImagem`, com `sharp`, inclusive EXIF com GPS e orientação.
6. **Cenário:** `cenarioDePublicacao` começa com banco e bucket vazios e aceita limite, período e tamanho.
7. **E2E:** `sistemaDePublicacao`, em `publicacao-fluxos.spec.ts`; o proxy de `e2e/suporte/proxy.ts` perde a resposta do próximo envio ou atrasa só os envios.
8. **Municípios:** ficam no código (`apps/api/src/localizacao/municipios.ts`), fora do banco.

## Riscos e limites conhecidos

- **Contato do anunciante no detalhe:** para saber se o anúncio é seu, o web consulta "Ver o próprio anúncio", que traz o contato. Ele não pode entrar no HTML nem no que o servidor manda ao navegador; o fluxo 1 confere o HTML.
- **CA-50 e o ADR-0004:** o anúncio sem dono mantém o contato gravado. A `conta-e-privacidade` precisa apagá-lo, pois o ADR manda apagar anúncios e fotos.
- **CA-41 e CA-40 simultâneos:** os testes pegam duplicação, mas uma corrida rara pode passar; conferir a trava na revisão.
- **Arredondamento e redução no navegador:** nenhum teste observa o corpo que sai do aparelho; verificar na revisão e nos gates.
- **Só de tela, sem teste automatizado** (gates): erro ao lado do campo (CA-39); mensagens de margem, fora do Brasil e localização indisponível (CA-43); motivo da foto recusada (CA-44); progresso e toque duplo (CA-41); sessão vencida no envio (CA-38); cidades que não carregam; dono desconhecido (CA-53); anúncio que deixou de ser editável (CA-48).

## Lacunas

Nenhuma aberta. As seis encontradas na etapa 03 foram decididas pelo usuário em 2026-12-25 e estão na spec: 720 horas para o limite (CA-40), contorno simplificado do Brasil (CA-43), 3 MiB com 400 por foto e 413 só para o envio inteiro (CA-44), até 50 megapixels (CA-44), formato do celular e do fixo (CA-46), e edição de Em análise só pela API até `moderacao-fotos` (CA-47).
