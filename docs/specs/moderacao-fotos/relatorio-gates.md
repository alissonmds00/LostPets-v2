# Relatório de gates: moderação de fotos

| | |
|---|---|
| Data | 2027-01-01 |
| SHA testado | `1680169` (branch `feat/moderacao-fotos`) |
| Ambiente | Node 24.24.0, pnpm 12.30.1, Docker 29.9.3 (Linux) |
| Logs | `.wf/logs/` (ignorados pelo git) |

## Gates

| gate | status | evidência (caminho do log) | resumo |
|---|---|---|---|
| G1 lint | verde | `.wf/logs/g1-lint.log` | `eslint --max-warnings 0 .` sem erros |
| G2 typecheck | verde | `.wf/logs/g2-typecheck.log` | `tsc` em contracts, api e web sem erros |
| G2 build | verde | `.wf/logs/g2-build.log` | build de todos os pacotes concluído |
| G3 unitários | verde | `.wf/logs/g3-unit.log` | api 54/54 e web 71/71 passando |
| G3 integração | verde | `.wf/logs/g3-integration.log` | 37 arquivos, 1003/1003 passando, 0 pulados (623 s) |
| G4 E2E (Playwright) | verde | `.wf/logs/g4-e2e.log` | 104 passando, 0 falhas, 0 marcados como instáveis |
| G5 rastreabilidade | verde, com ressalva | testes citados no quadro abaixo | ver "G5" |
| G6 casos de borda | verde | testes `apps/api/test/integration/moderacao-*.test.ts` | itens do checklist mapeados por título; todos passaram |
| G7 sobe e responde | verde | `.wf/logs/g7-up.log`, `g7-health.log`, `g7-down.log` | `up` rc 0; `health` 200 em `:3001/health` e `:3000/`; `down` rc 0 |
| G8 navegador (Playwright, verificação visual) | verde | `docs/specs/moderacao-fotos/qa/` | ver "G8" no fim; nenhum BUG-xx novo |
| G9 segurança (gitleaks) | verde | `.wf/logs/g9-security.log` | "no leaks found" em ~6,4 MB de histórico |

## G5: rastreabilidade

- CAs da spec (issue 123): CA-11, 37, 47, 53, 88, 94 a 109. Todos aparecem no nome de pelo menos um teste que passou.
- CA-11 está no título dinâmico de `apps/web/e2e/telas.spec.ts` (E2E verde). CA-98 e CA-106 estão no título dos fluxos de `moderacao-fluxos.spec.ts`. CA-88 está em `contato.test.ts` (integração verde).
- Nenhum teste da feature está pulado. Nenhum `skip('pendente: CA-xx')` existe nas pastas de teste.
- Ressalva: o grep literal `grep -rn "pendente: CA-"` acha 7 linhas, todas em comentários de cabeçalho de testes de outras features (`busca-por-raio`, `cep`, `contato`, `contato-falhas-e-auditoria`, `contato-limite`, `publicacao-por-cep`, `quem-pediu`). Não são testes pulados e nenhuma é desta feature. Não foi aberto BUG: se o gate precisar de grep vazio, basta reescrever esses comentários, fora do escopo desta feature.

## Testes instáveis (bugs.md)

- CA-45, CA-60 (`carga-de-ceps`) e E2E "CA-96 foto retida" (desktop): todos passaram uma vez nesta execução. Não foram reexecutados isolados, porque não houve falha. Nenhum foi marcado como "instável" neste relatório.

## Próximos passos

- Nenhum BUG-xx novo: `bugs.md` preservado sem alteração.
- G8 feito em seguida, verde (seção "G8" no fim).
- `.env` local: faltavam 11 nomes do `.env.example` (`ANUNCIOS_LIMITE`, `ANUNCIOS_PERIODO_EM_DIAS`, `CEP_LIMITE`, `CEP_PERIODO_EM_MINUTOS`, `FOTO_TAMANHO_MAXIMO_EM_BYTES`, `OPENAI_API_KEY`, `OPENAI_PRAZO_EM_MS`, `OPENAI_URL`, `REDIS_URL`, `VERIFICACAO_ATRASO_EM_MS`, `VIACEP_URL`). Foram acrescentados com os valores do `.env.example` (`OPENAI_API_KEY` ficou com o valor fictício do exemplo). Nenhum valor foi exibido.

## G8: navegador

Executado em 2027-01-01 no SHA `1680169`, contra o sistema do `compose.e2e.yaml` (banco descartável, OpenAI simulada), com contas e sessões gravadas no banco como no E2E. Nada saiu para Google ou OpenAI. A pilha foi derrubada ao fim.

| gate | status | evidência (em `qa/`) | resumo |
|---|---|---|---|
| G8a fluxos | verde | `g8a-e2e-moderacao.log`, capturas `*-1440.png` e `*-390.png`, `g8-textos.log`, `g8-textos-falhas.log` | E2E `moderacao-fluxos` 8/8; estados de espera, fila, foto coberta, edição, "Meus anúncios" e termos conforme a spec |
| G8b visual | verde | `comparacao/a.png` a `l.png` (protótipo x aplicação) | sem desvio perceptível em 1440 e 390 px; sem rolagem horizontal, inclusive com texto longo sem espaços |
| G8c saúde | verde | `g8c-console-rede.log` | só erros esperados ou injetados; nenhum alvo abaixo de 44 px, imagem sem alt ou campo sem rótulo nas telas medidas |

Exercitado além do E2E:

- Espera: conferindo, depois de editar, demorada, consulta em falha, saída para Suspenso, Encerrado e Ativo, anúncio de outra conta.
- Fila: vazia, cheia com "Ver mais" (23 itens), carregando, "Ver mais" em falha, fila em falha e "Tentar de novo", cursor inválido, decidindo, liberado, suspenso, decisão falha (503 e auditoria recusando, sem mudança no anúncio), sem confirmação, fotos mudaram, anúncio saiu, texto longo, menu sem a contagem, não administrador e sem sessão.
- Duplo clique em publicar (1 anúncio) e em "Suspender anúncio" (1 registro de auditoria).
- Teclado na fila: ordem coerente e foco visível em todos os controles.

Erros de console e de rede vistos, todos esperados: 404 de `/moderacao` para quem não é administrador e do detalhe de anúncio fora do ar; `ERR_FAILED` do envio abortado de propósito; 500 do "Ver mais" com a falha injetada.

Observações sem BUG:

- A foto retida e a sem resultado mostram a caixa "Cobrir", desmarcada, como no protótipo. A spec diz "sem a marcação cobrir", lido aqui como "não marcada".
- Editar um anúncio Em análise mantém "As mudanças aparecem no anúncio assim que você salvar", como no protótipo.
- Com a API toda fora do ar, o cabeçalho mostra "Entrar" a quem está com sessão (comportamento geral, não desta feature).

Não verificado: leitor de tela real (só papéis, regiões de estado e foco); aparelho físico e outros navegadores (só Chromium); contraste por medição automática (só visual, sem cor nova); RNF-37 (persistência, healthcheck e parada do worker); OpenAI e Google reais; `impeccable audit` (não pedido).

## Depois da etapa 06

Corrigidos o texto da edição de anúncio Em análise (CA-107), o E2E instável "CA-96 foto retida" e os comentários "pendente: CA-" da ressalva do G5. Lint, typecheck, build, unitários (54 e 71) e E2E (106) verdes. A integração não foi rodada de novo: nela só mudaram comentários.
