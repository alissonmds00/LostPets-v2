# Molde 06 — Gates e testes (com verificação de frontend via Playwright)

| | |
|---|---|
| **Como invocar** | Em uma **sessão nova** (`/clear`), rode `/model sonnet` e `/effort low` e cole o prompt abaixo como mensagem normal. |
| **Sessão** | "Sessão C", que vai até o Molde 07. A sessão principal só despacha e consolida; toda a saída verbosa (logs, testes, navegador) fica nos subagents. |
| **Modelo · esforço** | Principal: `sonnet` · `low`. `wf-gates`: haiku · medium. `wf-qa-frontend`: sonnet · medium. |
| **Por quê** | Rodar comandos e filtrar falhas é mecânico, então o haiku dá conta. Navegar pela interface e julgar a aderência ao protótipo exige percepção, então fica com o sonnet. A sessão principal não precisa raciocinar muito para consolidar dois relatórios curtos. |
| **Quando compactar** | Não deve ser necessário. Os relatórios ficam em arquivo e os subagents devolvem no máximo 12 linhas. Se não houver bugs, rode `/clear` e vá para o Molde 08. Se houver, continue na mesma sessão para o 07. |
| **Entradas** | `ESTADO.md`, a spec, `plano-de-testes.md`, a seção "Comandos" do `CLAUDE.md`, o protótipo e o `DESIGN.md`. |
| **Saídas** | `{{dir_feature}}/relatorio-gates.md`, `{{dir_feature}}/bugs.md`, evidências em `{{dir_feature}}/qa/` e `ESTADO.md`. |

## Variáveis

| Variável | O que preencher | Exemplo |
|---|---|---|
| `{{nome_da_feature}}` | Igual aos moldes anteriores | — |
| `{{slug_da_feature}}` | Igual aos moldes anteriores (usado no `/rename`) | — |
| `{{dir_feature}}` | Igual aos moldes anteriores | — |
| `{{branch_integracao}}` | Igual ao Molde 05 | — |
| `{{tem_frontend}}` | `sim` ou `não` | — |
| `{{url_app_local}}` | URL da aplicação rodando localmente | `http://localhost:5173` |

> ⚑ **DECISÃO PADRÃO (D19): gate de segurança opcional.** O G9 (auditoria de dependências e varredura de segredos) só roda se o projeto tiver as ferramentas configuradas no `CLAUDE.md` (comando `security`). **Motivo:** você não especificou requisitos de segurança, e instalar ferramentas fica fora do escopo de um gate. **Alternativa não escolhida:** tornar o G9 obrigatório (por exemplo `npm audit`, `pip-audit` ou `govulncheck`, mais `gitleaks`). Recomendo ativá-lo assim que o projeto tiver CI.

## Prompt

```text
Etapa 06 de {{nome_da_feature}}: verificar a branch {{branch_integracao}} com gates e testes. Estado: {{dir_feature}}/ESTADO.md.

1. Despache o wf-gates com a branch, o ESTADO.md, a spec e o plano de testes. Ele roda os gates em blocos, do mais barato ao mais caro, e para no primeiro bloco que falhar. Motivo: não faz sentido gastar E2E em código que nem compila.
   Bloco A, estático: G1 formatação e lint · G2 typecheck e build
   Bloco B, testes: G3 unitários e integração do backend · G4 testes indispensáveis do frontend
   Bloco C, conformidade: G5 rastreabilidade (todo CA da spec tem pelo menos um teste passando que cita o seu ID, e não sobrou nenhum "pendente: CA-") · G6 os casos de borda do backend previstos no plano existem e passam
   Bloco D, execução: G7 a aplicação sobe e responde (comandos "up" e "health" do CLAUDE.md), depois é derrubada
   Opcional: G9 segurança, se existir o comando "security" no CLAUDE.md
   Os comandos vêm da seção "Comandos" do CLAUDE.md. Se um comando faltar, o gate fica como "não configurado"; nada de inventar comando.

2. Se {{tem_frontend}} = sim e o bloco D passou, despache o wf-qa-frontend com {{url_app_local}}, o plano de testes (fluxos críticos), as capturas do protótipo e o DESIGN.md. Com Playwright, ele:
   G8a percorre os fluxos críticos e os estados de cada tela (vazio, carregando, erro, sucesso);
   G8b confere a aderência visual ao protótipo e ao DESIGN.md em desktop (1440px) e mobile (390px);
   G8c verifica erros de console, requisições com falha e acessibilidade básica.

3. Os dois escrevem a sua seção em {{dir_feature}}/relatorio-gates.md e registram cada falha em {{dir_feature}}/bugs.md como BUG-xx, com passos, esperado × obtido, evidência, severidade (alta, média ou baixa) e ticket provável.

4. Atualize o ESTADO.md e responda em até 10 linhas: gates verdes e vermelhos, número de bugs por severidade e o próximo molde (07 se houver bug, 08 se estiver tudo verde).
```

## Leitura do resultado

| Situação | Próximo passo |
|---|---|
| Tudo verde | `/rename {{slug_da_feature}}-verificacao`, `/clear` e Molde 08 |
| Bugs ou gates vermelhos | Molde 07 na mesma sessão |
| Um gate "não configurado" | Adicione o comando ao `CLAUDE.md` (seção Comandos) ou aceite conscientemente e registre no `ESTADO.md` |
