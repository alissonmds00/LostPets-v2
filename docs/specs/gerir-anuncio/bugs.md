# Bugs: gerir anúncio

Sobras do code review da etapa 05 e da verificação da etapa 06.

| ID | Gravidade | Status | Descrição |
|---|---|---|---|
| BUG-01 | baixa | aceito (registrado no CA-84) | Com mais de 20 anúncios, encerrar um antigo mostra a confirmação, mas o item como Encerrado não aparece na primeira parte de "Meus anúncios", ordenada pela publicação (CA-84). |
| BUG-02 | baixa | verificado (d5f823c) | Anterior à feature: em `apps/web/src/identidade/api.ts`, nome, senha e aceite tratam o 503 `sem_confirmacao` como falha certa, e a API pode ter gravado. |
| BUG-03 | baixa (só em `pnpm run dev`) | verificado (085ee81) | Depois de encerrar, se "Meus anúncios" não carrega, o "Tentar de novo" traz a lista sem a confirmação "Anúncio encerrado" (CA-84). No build de produção a confirmação aparece. Detalhe abaixo. |

## BUG-03

- **Ticket provável:** #100 (`anuncio-encerrado.tsx`, `EsquecerEncerramentoAoSair`). Causa confirmada na etapa 07: o modo estrito do React executa a limpeza do efeito na montagem e esquece o encerramento recente.
- **Viewport:** 390 px (produção conferida em 390 e 1440).
- **Passos:** com o web em `next dev`, abrir `/anuncios/<id>/encerrar`, escolher um desfecho e tocar em "Encerrar anúncio"; fazer a API cair depois de gravar e antes de a lista carregar; com a API de volta, tocar em "Tentar de novo".
- **Esperado:** "Meus anúncios" com a confirmação no alto.
- **Obtido:** a lista, com o anúncio Encerrado, e nenhuma confirmação. O encerramento foi gravado.
- **Evidência:** `qa/g8-dev.json`, `qa/g8-dev-confirmacao-apos-retry-falha.png`, `qa/g8-dev-confirmacao-apos-retry.png`; em produção, `qa/g8-confirmacao-apos-retry-390.png` e `-1440.png`.

Correção (085ee81): a limpeza só esquece o encerramento se o efeito não for refeito em seguida. Reproduzido e conferido em `next dev`, a 390 px, com um spec provisório; os fluxos de `encerramento-fluxos.spec.ts` passaram no build de produção em 390 e 1440. Sem teste de regressão: o E2E roda o build de produção, onde o bug não existe.

## BUG-02

- **Reproduzido** na etapa 07, com um ajuste na descrição: as rotas de conta nem chegavam a responder `sem_confirmacao`. Com a resposta do `commit` perdida, nome, senha e aceite respondiam 503 `indisponivel` com a gravação feita. No web, com uma API falsa respondendo 503 `sem_confirmacao`, as três telas diziam que nada tinha sido gravado.
- **Correção (d5f823c):** as três gravações passam pelo `emTransacao` do encerramento (agora em `apps/api/src/banco/`, com o mesmo prazo de 6 s), e o web trata `sem_confirmacao` como resposta desconhecida, nas telas que já existiam.
- **Regressão:** `perfil-e-sessao.test.ts`, bloco "BUG-02" (3 casos). Web conferido no navegador em `next dev`, antes e depois; sem E2E, porque não é fluxo crítico. Integração: 758 de 758.
- **Fora do bug, não corrigido:** a recusa dos termos e a saída de todos os aparelhos também gravam em transação direta; pelo código, têm a mesma falha (não reproduzido).

## BUG-01

- **Reproduzido** na etapa 07: com 21 anúncios, encerrar o mais antigo abre "Meus anúncios" com a confirmação, 20 itens, "Ver mais" e sem o item encerrado.
- **Causa:** a lista é ordenada pela publicação e vem 20 por vez (CA-75); o anúncio encerrado continua na posição dele.
- **Sem código:** toda saída muda o que a spec ou o protótipo decidem. Opções:
  - a) Aceitar e registrar no CA-84 que o item aparece na posição dele, alcançado por "Ver mais".
  - b) Na chegada depois de encerrar, carregar as partes até o item. Mantém a ordem, mas mostra mais de 20 sem toque (CA-75) e pode pedir várias partes.
  - c) Repetir o item encerrado junto da confirmação, fora da lista. Muda a tela aprovada no protótipo.
  - d) Mudar a ordem da lista (encerramento recente no alto). Muda o CA-75, a consulta e o cursor.

Decisão do usuário em 2026-12-31: opção (a). CA-84 atualizado na issue 95 e no descoberta.md; sem mudança de código.
