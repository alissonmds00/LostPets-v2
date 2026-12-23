# Relatório de gates: Listagem pública

Etapa 06. Data: 2026-12-23. SHA testado: `683054f` (branch `feat/listagem-publica`).

## Comandos usados

Comandos usados: os da tabela "Comandos" do `CLAUDE.md` (`pnpm run <nome>`).

Ambiente: Node 24.24.0 (`PATH` com o nvm v24.24.0), pnpm 12.30.1, Docker 29.9.3.

## Resultado

| gate | status | evidência (log) | resumo |
|---|---|---|---|
| G1 lint | verde | `.wf/logs/lint.log` | `eslint --max-warnings 0 .` sem erros |
| G2 typecheck | verde | `.wf/logs/typecheck.log` | contracts, web e api sem erros |
| G2 build | verde | `.wf/logs/build.log` | `next build`; rotas `/`, `/anuncios/[id]`, `/anuncio-indisponivel`, `/_not-found` |
| G3 unitários | verde | `.wf/logs/test-unit.log` | web: 14/14 passaram. API: "No test files found" (o `plano-de-testes.md` cita 12 pendentes em `apps/api/test/unit`, que não existem no repositório) |
| G3 integração | verde | `.wf/logs/test-integration.log`, `.wf/logs/test-integration-verbose.log` | 4 arquivos, 92/92 passaram, nenhum skip |
| G4 E2E | verde | `.wf/logs/test-e2e.log` | 48 passaram, nenhum skip. Só passou depois de derrubar o stack de dev (BUG-09, condição de ambiente) |
| G5 rastreabilidade | verde | nomes de teste nos logs acima | os 19 CAs (CA-01 a CA-19) aparecem em nomes de teste que passaram; `grep "pendente: CA-"` vazio; nenhum `.skip`/`.todo` |
| G6 casos de borda | verde | `.wf/logs/test-integration-verbose.log` | todos os itens do checklist de borda de `plano-de-testes.md` têm teste correspondente que passou. Ressalva: "quatro estados não visíveis" do CA-01 é coberto pelos testes de CA-08 (detalhe), não por um teste de lista |
| G7 up / health / down | verde | `.wf/logs/up.log`, `.wf/logs/health.log`, `.wf/logs/down.log` | `up` ok; `health` 200 em `:3001/health` e `:3000/`; `down` ok |
| G9 security | verde | `.wf/logs/security.log` | gitleaks: no leaks found no histórico |

## Ocorrências

- Antes do E2E, o stack `lost-pets` (criado às 17:04, antes desta execução) estava no ar na porta 3000. Com a autorização do coordenador, rodei `pnpm run down` sem `-v`, os volumes ficaram. Log: `.wf/logs/down-antes-e2e.log`. Depois disso o E2E passou. Ver BUG-09.
- Ao final, o stack foi derrubado pelo `down` do G7. Não foi subido de volta: o coordenador vai subir no fim.
- Nenhum `.env` foi criado: já existia (ignorado pelo git).
- Nenhum contêiner do E2E ficou para trás.

## Pendências

- Conferir o teste unitário da API: `apps/api/test/unit` não existe, mas o plano de testes conta 12 pendentes lá.

## G8: verificação no navegador

Data: 2026-12-23. SHA: `683054f`. Aplicação local em `:3000` (API `:3001`), imagens de produção, playwright-cli, 1440x900 e 390x844 (mais 320px na lista).

As fotos do sistema no ar estão ausentes (BUG-10). Para G8b e G8c, o navegador da verificação recebeu as fotos de `apps/api/src/seed/fotos/` por interceptação; nada foi alterado no sistema.

| gate | status | evidência (em `qa/`) | resumo |
|---|---|---|---|
| G8a fluxos | verde, com ressalva | `lista-*`, `detalhe-*`, `lista-erro-*`, `detalhe-erro-*` | E2E: 48/48 no G4 (não repetidos). Exploração: filtros, "Ver mais" (21 itens únicos, 1 pedido com toque duplo, foco no item novo), falha do "Ver mais" preserva a lista, galeria para nos extremos, voltar mantém o filtro, indisponível e rota inexistente dão 404, endereço inválido, foto que falha e API parada (mensagem em cerca de 4,5 s, com "Tentar de novo"). Ressalva: as fotos do ambiente no ar (BUG-10) |
| G8b visual | verde | `lista-sucesso-*`, `detalhe-perdido-inteira-*`, `detalhe-texto-longo-inteira-*` comparados com `prototipo/` | Sem desvio perceptível de hierarquia, espaçamento, tipografia ou cor; sem rolagem horizontal em 1440, 390 e 320px. Diferenças esperadas: rodapé do protótipo, dados e ordem do seed, 5 fotos no Rex em vez de 4. A falha do "Ver mais" usa o texto do CA-14 ("os anúncios"), e o protótipo diz "mais anúncios" |
| G8c saúde | verde, com ressalva | `foco-lista-*`, `BUG-11-titulo.txt` | Console e rede: só os erros provocados (404 esperado, fotos e "Ver mais" abortados), além do BUG-10. Foco visível, teclado no fluxo lista e detalhe, `lang="pt-BR"`, descrição das fotos ok. Não há campos de formulário. Ressalva: título da aba genérico (BUG-11) |

Não verificado ao vivo, porque exigiria alterar o banco ou o ambiente: os estados vazios "Ainda não há anúncios" e "Não há anúncios de <tipo> agora" (o que se viu foi o vazio por cursor, "mais antigos"; o texto dos outros dois foi conferido só no código), a faixa de demonstração desligada e a API sem resposta (contêiner pausado). O `lost-pets-api-1` foi parado para o estado de erro e religado; `/health` e `/` responderam 200 ao final.

## Revalidação (etapa 07)

Data: 2026-12-23. SHA testado: `f1e489e` (branch `feat/listagem-publica`). Comandos: `pnpm run <nome>` da tabela "Comandos" do `CLAUDE.md`. Ambiente: Node 24.24.0 pelo `PATH` do nvm, pnpm 12.30.1, Docker. Logs em `.wf/logs/`; os de mesmo nome da etapa 06 foram sobrescritos por esta rodada.

| gate | status | evidência (log) | resumo |
|---|---|---|---|
| G1 lint | verde | `.wf/logs/lint.log` | `eslint --max-warnings 0 .` sem erros |
| G2 typecheck | verde | `.wf/logs/typecheck.log` | contracts, web e api sem erros |
| G2 build | verde | `.wf/logs/build.log` | sem erros; rotas de `apps/web` geradas |
| G3 unitários | verde | `.wf/logs/test-unit.log` | web: 14/14. API: "No test files found" (mesma pendência da etapa 06) |
| G3 integração | verde | `.wf/logs/test-integration.log`, `.wf/logs/test-integration-verbose.log` | 4 arquivos, 92/92 passaram, nenhum skip |
| G4 E2E | verde | `.wf/logs/test-e2e.log` | 48 passaram. Antes, `pnpm run down` (sem `-v`) com log em `.wf/logs/down-antes-e2e.log`; a condição do BUG-09 se repetiu |
| G5 rastreabilidade | verde | nomes de teste nos logs de integração e E2E | os 19 CAs (CA-01 a CA-19) aparecem em nomes de teste que passaram; CA-10, CA-11 e CA-17 nos títulos do E2E; `pendente: CA-` sem ocorrências; nenhum `.skip`, `.todo` ou `xit` |
| G6 casos de borda | verde | `.wf/logs/test-integration-verbose.log` | itens do checklist de `plano-de-testes.md` cobertos por testes que passaram |
| G7 up / health / down | verde | `.wf/logs/up.log`, `.wf/logs/health.log`, `.wf/logs/down.log` | `up` ok; `health` 200 em `:3001/health` e `:3000/`; `down` ok |
| G9 security | verde | `.wf/logs/security.log` | gitleaks: no leaks found no histórico |

Pós-G7: `pnpm run up` executado (`.wf/logs/up-final.log`); `:3000/` e `:3001/health` respondem 200.

Nenhuma falha nesta rodada: `bugs.md` não foi alterado. Nenhum teste precisou de reexecução. A pendência da etapa 06 continua: `apps/api/test/unit` não existe, mas o plano conta 12 pendentes lá.

**Revalidação no navegador (etapa 07, `f1e489e`):** BUG-10 e BUG-11 verificados em 1440 e 390 (`qa/BUG-10-revalidacao.txt`, `qa/BUG-11-revalidacao.txt`). As ressalvas de G8a (fotos) e G8c (título da aba) deixam de valer. Nesta verificação no navegador, `test:e2e` não foi rodado (passou no G4, acima); o sistema ficou no ar (`health` 200). Fora do escopo: `/favicon.ico` responde 404 e é o único erro de console na lista e no detalhe.
