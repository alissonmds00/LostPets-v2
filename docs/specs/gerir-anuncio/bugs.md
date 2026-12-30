# Bugs: gerir anúncio

Sobras do code review da etapa 05. Abertos, sem correção.

| ID | Gravidade | Descrição |
|---|---|---|
| BUG-01 | baixa | Com mais de 20 anúncios, encerrar um antigo mostra a confirmação, mas o item como Encerrado não aparece na primeira parte de "Meus anúncios", ordenada pela publicação (CA-84). |
| BUG-02 | baixa | Anterior à feature: em `apps/web/src/identidade/api.ts`, nome, senha e aceite tratam o 503 `sem_confirmacao` como falha certa, e a API pode ter gravado. |
