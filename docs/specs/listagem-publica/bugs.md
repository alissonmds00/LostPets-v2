# Bugs e pendências: Listagem pública

Sobras do code review da etapa 05. Nada aqui é falha de um CA conhecida.

| ID | Severidade | Status | Descrição |
|---|---|---|---|
| BUG-01 | baixa | aberto | O banco aceita `localizacao_aproximada` com qualquer precisão; só o seed arredonda (ADR-0002). Precisa estar resolvido antes de haver publicação de anúncio. |
| BUG-02 | baixa | aberto | Texto obrigatório vazio (`''`) é aceito no banco. A spec não diz se o CA-18 cobre. |
| BUG-03 | baixa | aberto | Os logs gravam o caminho como digitado; dado pessoal posto no endereço iria para o log. |
| BUG-04 | baixa | aberto | `migrate` e `seed` imprimem o erro inteiro (SQL e parâmetros) quando falham. |
| BUG-05 | baixa | aberto | O healthcheck do contêiner gera uma linha de log de `/health` a cada 2 s. |
| BUG-06 | baixa | aberto | Se o "Ver mais" falhar, o Next ainda escreve o erro em texto solto, fora do JSON. |
| BUG-07 | baixa | aberto | `INSERT` de anúncio e `diaEmSaoPaulo` repetidos entre suportes de teste, seed e script de carga. |
| BUG-08 | baixa | aberto | O `CLAUDE.md` ("Resumo", "Stack", "Mapa") ainda diz que não há código. Rodar `sincronizar-docs`. |
