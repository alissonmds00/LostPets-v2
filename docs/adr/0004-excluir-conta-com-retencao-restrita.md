# ADR-0004: Excluir conta com carência de 7 dias e retenção restrita de 6 meses

| Campo | Valor |
|---|---|
| Status | **Aceito** |
| Data | 2026-12-23 |
| Feature | Concepção do produto ([`docs/produto/descoberta.md`](../produto/descoberta.md)) |
| Etapa em que surgiu | 01 Descoberta |
| Decisores | Alisson |
| Reversibilidade | **Baixa**: mudar o prazo depende de novos termos de aceite, e dado apagado não volta |

## Contexto e problema

A LGPD dá à pessoa o direito de pedir a eliminação dos seus dados. Ao mesmo tempo, existe o golpe do falso resgate: alguém obtém o contato de quem perdeu um pet, cobra adiantado e some. Se a exclusão da conta apagasse tudo na hora, o golpista eliminaria as provas antes que a vítima denunciasse. A regra precisa respeitar o direito de quem sai de boa-fé sem criar uma saída para quem abusa.

## Forças em jogo

- **F1:** atender ao pedido de exclusão e guardar só o necessário.
- **F2:** preservar provas para apurar denúncias, inclusive as que chegam depois da exclusão.
- **F3:** uma denúncia falsa não pode prender os dados de alguém para sempre.
- **F4:** regra simples de explicar nos termos de aceite.

## Opções consideradas

### Opção A: apagar tudo na hora do pedido

- **Prós:** simples; máximo respeito ao pedido.
- **Contras:** o malfeitor apaga as provas com um clique.
- **Custo e complexidade:** baixo.
- **Venceria se:** o sistema não pusesse estranhos em contato.

### Opção B: carência de 7 dias e retenção restrita de 6 meses

No pedido, a conta é desativada e os anúncios somem; a pessoa pode desistir. No dia 7, perfil, anúncios, fotos e alertas são apagados, e nome, e-mail e auditoria passam para uma área só do administrador. Depois de 6 meses, tudo é apagado. Uma denúncia suspende a contagem até a decisão, que deve sair em até 30 dias, e preserva as provas.

- **Prós:** a vítima tem tempo de denunciar; a pessoa pode se arrepender; o prazo é conhecido.
- **Contras:** dados mínimos de gente de boa-fé ficam guardados por mais 6 meses.
- **Custo e complexidade:** médio, com rotinas agendadas e controle de acesso à área restrita.
- **Venceria se:** houver risco de abuso e também dever de minimizar dados.

### Opção C: desativar e nunca apagar

- **Prós:** provas sempre disponíveis.
- **Contras:** contraria o direito de eliminação e acumula risco.
- **Custo e complexidade:** baixo no código, alto em risco legal.
- **Venceria se:** uma lei obrigasse a guardar os dados sem prazo.

### Comparação

| Força | A: apagar na hora | B: carência e retenção | C: nunca apagar |
|---|---|---|---|
| F1 direito e minimização | ✅ | ⚠️ | ❌ |
| F2 provas | ❌ | ✅ | ✅ |
| F3 limite contra abuso da denúncia | ✅ | ✅ | ❌ |
| F4 simplicidade | ✅ | ⚠️ | ✅ |

## Decisão

Opção B. Ela é a única que atende F1 e F2 ao mesmo tempo, com o prazo de decisão protegendo F3. As bases legais pretendidas são o exercício regular de direitos e o legítimo interesse (LGPD, art. 7º, VI e IX). Essa é uma leitura do desenvolvedor, não um parecer jurídico.

## Tradeoffs aceitos

- Quem sai de boa-fé não tem os dados totalmente apagados na hora, e isso é informado antes do pedido.
- O administrador assume um prazo de resposta.

## Consequências

- **Positivas:** a exclusão deixa de ser rota de fuga.
- **Negativas e riscos:** a área restrita concentra dados sensíveis → **mitigação:** só o administrador acessa, e cada consulta gera registro de auditoria.
- **Negativas e riscos:** cópias de segurança guardam dados já apagados → **mitigação:** elas duram 14 dias, e uma restauração reaplica as exclusões do período.
- **O que muda no código ou no processo:** os termos de aceite e a tela de exclusão descrevem a regra; conta suspensa não pode ser recriada com o mesmo e-mail durante a retenção.
- **Fora desta regra (2026-12-23, `autenticacao`):** quem recusa os termos no primeiro acesso tem a conta apagada na hora, porque ainda não pôde publicar nem pedir contato. Recusar uma versão nova dos termos só encerra a sessão; para sair de vez, vale a exclusão com carência.

## Gatilhos de revisão

- O projeto virar serviço real ou empresa: revisar com um profissional de direito.
- Nenhuma denúncia chegar depois do pedido de exclusão em 12 meses de uso real.

## Como validar

Testes de integração com relógio controlado: desistência antes do dia 7, limpeza no dia 7, limpeza final em 6 meses e contagem suspensa por denúncia.

## Para aprender

- **Conceito-chave:** direito de eliminação × retenção com finalidade e prazo.
- **Padrão ou princípio relacionado:** exclusão lógica seguida de exclusão física; privacidade desde a concepção.
- **Pergunta de entrevista que esta decisão responde:** "Como você apaga os dados de um usuário sem perder a trilha de auditoria?"
- **Leitura:** [LGPD, arts. 7º, 15, 16 e 18](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm).

## Referências

- [Marco Civil da Internet, art. 15](https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2014/lei/l12965.htm), usado como referência para o prazo de 6 meses
