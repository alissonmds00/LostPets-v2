# Publicação de anúncio: plano de testes

Fonte: [issue 48](https://github.com/alissonmds00/LostPets-v2/issues/48) (prevalece sobre o `descoberta.md`), [descoberta.md](descoberta.md) e a Política de testes do `CLAUDE.md`. Todos os testes desta feature estão **pendentes**.

## Como rodar

```sh
pnpm run test:unit         # inclui apps/api/test/unit/whatsapp.test.ts
pnpm run test:integration  # precisa de Docker
pnpm run test:e2e          # precisa de Docker; para só listar: pnpm exec playwright test --list, em apps/web
```

Para ativar um teste de integração ou unitário, complete o que ele usa e apague a linha `skip('pendente: CA-xx')`. No E2E, troque `test.skip(titulo, pendente(...), corpo)` por `test(titulo, corpo)`.

## CA → testes

Arquivos em `apps/api/test/integration/`: `publicar` é `publicacao.test.ts`; `limite` é `publicacao-limite-e-chave.test.ts`; `local` é `publicacao-localizacao-e-contato.test.ts`; `fotos` é `publicacao-fotos.test.ts`; `edicao` é `edicao.test.ts`; `falhas` é `publicacao-falhas-e-auditoria.test.ts`; `conta` é `publicacao-conta-termos-e-configuracao.test.ts`. `unit` é `apps/api/test/unit/whatsapp.test.ts`; `fluxos` é `apps/web/e2e/publicacao-fluxos.spec.ts`. Nomes abreviados; `(n)` é o número de casos.

| CA | Nível | Arquivo: teste | Casos de borda | Status |
|---|---|---|---|---|
| CA-37 | integração | `publicar`: publicar de cada tipo (3); sem opcionais; campos forjados | estado, conta, data e identificador no envio; leitura pública sem o anunciante | pendente |
| CA-37 | E2E | `fluxos`: fluxo 1 | | pendente |
| CA-38 | integração | `publicar`: 401 (4); 403 sem aceite (4); outro site | publicar e editar de outra origem, sem efeito | pendente |
| CA-38 | E2E | `fluxos`: fluxo 1 | Entrar, termos e volta ao formulário | pendente |
| CA-39 | integração | `publicar`: sem campo (10); sem fotos e sem chave; fora das opções (4); aceitos (11); recusados (14); vários; Doação com data; datas (5); meia-noite (2); cidade (3); lista de cidades; UF inválida (3) | limites de tamanho, só espaços, data em Brasília, ano, UF | pendente |
| CA-39 | integração | `edicao`: data na edição (4); campo inválido | vale o dia da publicação | pendente |
| CA-40 | integração | `limite`: 5º e 6º; consulta; fora do ar; 29 e 31 dias (2); simultâneos; administrador; por conta | 6 envios com 1 vaga; nenhum arquivo sobra | pendente |
| CA-40 | E2E | `fluxos`: fluxo 5 | aviso e data antes do formulário | pendente |
| CA-41 | integração | `limite`: em sequência; ao mesmo tempo (2); no limite; dados diferentes; outra conta; envio recusado | última vaga; uma só foto guardada | pendente |
| CA-41 | E2E | `fluxos`: fluxo 4 | resposta perdida depois de gravar | pendente |
| CA-42 | integração | `local`: ponto a até 1,2 km; banco, respostas e logs; recusa | publicar e editar; coordenada sem arredondar | pendente |
| CA-43 | integração | `local`: aceitos (4); recusados (11); ao editar (4) | 2.000 e 2.001 m; margem ausente; Noronha; La Paz e Assunção; fora da faixa | pendente |
| CA-43 | E2E | `fluxos`: fluxo 2 | não está perto; permissão negada | pendente |
| CA-44 | integração | `fotos`: 1 e 5 (2); 0 e 6 (2); formatos (3); ordem; redimensão (3); GPS; orientação; 3 MB; 5 × 3 MB; acima; por conteúdo (5); nome e tipo declarado; na edição (3) | texto, vazio, truncada, GIF, acima de 50 megapixels; nada sobra | pendente |
| CA-45 | integração | `falhas`: publicar (6); editar (6); consulta | armazenamento fora, mudo, falha na 3ª foto; banco fora e mudo; auditoria | pendente |
| CA-45 | E2E | `fluxos`: fluxo 4 | formulário preenchido, "Tentar de novo" | pendente |
| CA-46 | integração | `local`: aceitos (4); recusados (6); público; logs | máscara, +55, DDD, dígitos; publicar e editar | pendente |
| CA-46 | unitário | `unit`: todos os DDDs; DDD fora; aceitos (9); recusados (14) | DDD 55, tronco 0, outro país, letras | pendente |
| CA-46 | E2E | `fluxos`: fluxo 1 | contato fora do HTML, também o do anunciante | pendente |
| CA-47 | integração | `edicao`: Ativo e Em análise (2); visita seguinte; limite (2); fotos; foto alheia; localização; datas (4); inválido; simultâneas. `fotos`: na edição (3) | tipo sem efeito; posição na lista; foto removida some do armazenamento | pendente |
| CA-47 | E2E | `fluxos`: fluxo 3 | abre em Conferir; reordena sem arrastar | pendente |
| CA-48 | integração | `edicao`: outra conta e administrador (2); inexistente (2); fora do ar (3); sem dono | 403, 404, 409, sem efeito | pendente |
| CA-49 | integração | `falhas`: um registro por ação; envio repetido; recusado | sem título, descrição, bairro, contato nem coordenada | pendente |
| CA-50 | integração | `conta`: fora do ar; recusa apagar (2); recusa voltar (2); exemplos | o banco é quem recusa (`23514`) | pendente |
| CA-51 | integração | `conta`: recusa e depois publica | aceite só de 2026-12-23 | pendente |
| CA-51 | E2E | `fluxos`: fluxo 1 | o texto cita telefone, fotos e localização aproximada | pendente |
| CA-52 | E2E | `fluxos`: fluxo 1 | recarga em Conferir; rascunho apagado ao publicar | pendente |
| CA-53 | E2E | `fluxos`: fluxo 1 | menu do aparelho (celular) e cópia do link (desktop); visitante não vê | pendente |
| RNF-13 | integração | `conta`: cada variável ausente (7); limite e período; tamanho da foto | | pendente |
| RNF-14 | E2E | `fluxos`: fluxo 4 | resposta depois de 8 s | pendente |

CA-52 é só de tela e não está em nenhum dos cinco fluxos da spec: entrou no fluxo 1, junto do aceite da versão nova (CA-51). RNF-15 e RNF-17 ficam com os gates, e RNF-16 com o script de carga.

## Fluxos críticos E2E (5 de no máximo 5)

1. Entrar, aceitar os termos novos, publicar um Perdido com foto, recarregar no meio e ver o detalhe (CA-37, CA-38, CA-46, CA-51, CA-52, CA-53).
2. Dizer que não está perto, ter a localização negada e receber orientação (CA-43).
3. Editar o próprio anúncio (CA-47).
4. Falhar no envio, perder a resposta, tentar de novo e não duplicar (CA-41, CA-45, RNF-14).
5. Chegar ao limite e ver o aviso antes do formulário (CA-40).

Rodam em 390 e 1440 px. A localização é simulada pelo Playwright; sem conceder a permissão, o navegador de teste a nega.

## Casos de borda do backend por operação

Marque quando o teste estiver ativo e verde.

### Consultar a permissão e listar cidades

- [ ] Com vaga, e no limite com a data (CA-40)
- [ ] Sem sessão 401, sem aceite 403, banco fora 503 (CA-38, CA-45)
- [ ] UF válida; UF ausente ou inexistente: 400; sem sessão: responde (CA-39)

### Publicar

- [ ] Cada tamanho no limite, um a mais e um a menos; só espaços (CA-39)
- [ ] Obrigatórios ausentes, opções inválidas, sem chave (CA-39)
- [ ] Doação com data; Perdido sem ela (CA-39)
- [ ] Amanhã, hoje, 1 ano, 1 ano e 1 dia, data que não existe, perto da meia-noite (CA-39)
- [ ] Cidade fora da UF (CA-39)
- [ ] Campos a mais sem efeito (CA-37)
- [ ] 5º e 6º; 29 e 31 dias; envios simultâneos; administrador; anúncios fora do ar (CA-40)
- [ ] Chave repetida em sequência e ao mesmo tempo, no limite, com dados diferentes, em outra conta, depois de recusa (CA-41)
- [ ] Muitas casas, fora do Brasil, fora da faixa, margem de 2 km e acima (CA-42, CA-43)
- [ ] WhatsApp com máscara, +55, DDD inexistente, dígitos a menos (CA-46)

### Fotos

- [ ] 0, 1, 5 e 6 (CA-44)
- [ ] 3 MB, acima, e cinco de 3 MB no mesmo envio (CA-44)
- [ ] Texto com extensão de imagem, vazio, truncada, GIF, acima de 50 megapixels (CA-44)
- [ ] GPS removido; orientação aplicada; ordem mantida (CA-44)

### Ver o próprio anúncio e editar

- [ ] Outra conta e administrador 403; inexistente ou mal formado 404 (CA-48)
- [ ] Encerrado, Expirado e Suspenso: visto com `podeEditar` falso, edição 409 (CA-48)
- [ ] Tipo, data de publicação e posição não mudam; não conta no limite (CA-47)
- [ ] Remover todas, seis, foto de outro anúncio, arquivo que não é imagem (CA-44, CA-47)
- [ ] Sem localização nova mantém; foto removida some do armazenamento (CA-47)
- [ ] Duas edições ao mesmo tempo: vale uma, inteira (CA-47)

### Qualquer gravação

- [ ] Sem sessão 401, sem aceite 403, outro site 403 (CA-38, CA-51)
- [ ] Armazenamento, banco ou auditoria fora ou lentos: 503, sem efeito parcial (CA-45)
- [ ] Um registro de auditoria por ação; nenhum no envio repetido ou recusado (CA-49)
- [ ] Logs sem coordenada, contato nem textos (CA-42, CA-46)

### Exclusão de conta

- [ ] Anúncios fora do ar: exclui e desfaz o vínculo; Ativo ou Em análise: o banco recusa (CA-50)

Listas vazias e paginação não mudam.

## Suposições que os testes fazem

A spec não define estes pontos; o ticket que decidir diferente ajusta no mesmo commit. Quase todos estão em `apps/api/test/suporte/publicacao.ts`.

- Entrada: `localizacao` com `latitude`, `longitude` e `margemEmMetros`; `contato` com `nome` e `whatsapp`; envio com `chave`; fotos mantidas citadas pelo identificador que "Ver o próprio anúncio" devolve.
- Saída: a recusa de validação traz `campos` (com ponto nos aninhados); a de limite, `proximaVaga`; a consulta devolve `podePublicar` e `proximaVaga`; o próprio anúncio traz `podeEditar` e `fotos`; a lista de cidades é um vetor de nomes.
- Códigos de erro novos: os testes só os comparam com os existentes, sem fixar o valor. Publicar e editar com sucesso: qualquer 2xx.
- Banco: coluna `conta_id` em `anuncio` e `anuncio_id` na auditoria; ações `anuncio_publicado` e `anuncio_editado`; WhatsApp gravado em E.164.
- Variáveis: `ANUNCIOS_LIMITE`, `ANUNCIOS_PERIODO_EM_DIAS` e `FOTO_TAMANHO_MAXIMO_EM_BYTES`.
- Foto menor que 1200 px não é ampliada; a API desiste do armazenamento e do banco em menos de 30 s (o tempo de cada teste).
- Tela: "Publicar anúncio", "Continuar", "Publicar", "Salvar", "Alterar …", "Compartilhar", "Este anúncio é seu", "Editar anúncio" e "Tentar de novo"; campos "UF", "Cidade", "Bairro", "Título", "Descrição", "Nome do contato" e "WhatsApp"; pergunta "Sim" ou "Não" sobre estar perto. O fluxo 1 espera a palavra "publicado" na confirmação. Conferir com o protótipo ao ativar.

## Harness: o que o walking skeleton precisa entregar

1. **Antes de ativar qualquer coisa, os testes que já existem quebram com o banco exigindo dono:** `inserirAnuncio` (integração e E2E) e o seed precisam gravar a conta fictícia; `limparBanco` a apaga e precisa recriá-la; o `TRUNCATE conta` de `e2e/suporte/autenticacao.ts` passa a ser recusado pela chave estrangeira se `anuncio` não estiver no mesmo comando.
2. **Variáveis novas** (limite, período, tamanho e armazenamento) em `ambiente.ts`, `compose.yaml`, `compose.e2e.yaml`, CI, `.env.example` e `.env` local.
3. **Operações (`anunciosDe`):** caminhos reais e envio `multipart/form-data`, com os cookies e a origem do `Aparelho`, que hoje só manda JSON.
4. **Armazenamento com falhas:** o `criarProxyDoBanco` é um proxy TCP genérico e serve para o endereço do S3; "falhar na 3ª foto" precisa de um proxy que conte os envios. `limparBanco` passa a esvaziar o bucket, senão as contagens do seed herdam sobras.
5. **Imagens:** `imagem` e `inspecionarImagem` com `sharp`, incluindo EXIF com GPS e orientação.
6. **Cenário com limite, período e tamanho** vindos das opções.
7. **E2E (`sistemaDePublicacao`):** anúncio com dono, aceite anterior, contagem por conta, e dois modos no proxy: perder a resposta depois de repassar e atrasar só os envios. A rota de envio passa pelo proxy de falhas, como as outras chamadas.
8. **Municípios:** se forem tabela, `limparBanco` não pode esvaziá-la.

## Riscos e limites conhecidos

- **Contato do anunciante no detalhe:** para saber se o anúncio é seu, o web consulta "Ver o próprio anúncio", que traz o contato. Ele não pode entrar no HTML nem no que o servidor manda ao navegador; o fluxo 1 confere o HTML.
- **CA-50 e o ADR-0004:** o anúncio sem dono mantém o contato gravado. A `conta-e-privacidade` precisa apagá-lo, pois o ADR manda apagar anúncios e fotos.
- **CA-41 e CA-40 simultâneos:** os testes pegam duplicação, mas uma corrida rara pode passar; conferir a trava na revisão.
- **Arredondamento e redução no navegador:** nenhum teste observa o corpo que sai do aparelho; verificar na revisão e nos gates.
- **Só de tela, sem teste automatizado** (gates): erro ao lado do campo (CA-39); mensagens de margem, fora do Brasil e localização indisponível (CA-43); motivo da foto recusada (CA-44); progresso e toque duplo (CA-41); sessão vencida no envio (CA-38); cidades que não carregam; dono desconhecido (CA-53); anúncio que deixou de ser editável (CA-48).

## Lacunas

Nenhuma aberta. As seis encontradas na etapa 03 foram decididas pelo usuário em 2026-12-25 e estão na spec: 720 horas para o limite (CA-40), contorno simplificado do Brasil (CA-43), 3 MiB com 400 por foto e 413 só para o envio inteiro (CA-44), até 50 megapixels (CA-44), formato do celular e do fixo (CA-46), e edição de Em análise só pela API até `moderacao-fotos` (CA-47).
