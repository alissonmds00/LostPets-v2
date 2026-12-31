# Bugs e sobras: contato-auditoria

Code-review de 2026-12-31 (padrões e spec).

## Corrigido

- "Saber se já pediu" não recusava o anunciante (CA-86).
- O web mostrava `anuncio_proprio` como falha passageira, com "Tentar de novo".
- `donoDoAnuncio` usava um termo que o glossário evita; agora é `anuncianteDoAnuncio`.
- `DESIGN.md` citava um componente que não existe.
- Faltava unitário do cálculo da próxima vaga (fuso de Brasília).

## Em aberto

| Item | Observação |
|---|---|
| `AlertaDeGolpe` usa "Alerta", que no `GLOSSARY.md` é o pedido de aviso de anúncios novos | decidir: renomear para "aviso" ou registrar o sentido no glossário antes de `alertas` |
| `contato/cursor.ts` repete `anuncios/cursor.ts` | aceitável agora; juntar na próxima lista paginada |
| Commit `ab0ddfe` sem o rodapé `Refs:` | deixado para não reescrever o histórico |
| "Resumo" do `CLAUDE.md` ainda diz que não há contato | sincronizar ao encerrar a feature |
| Leitor de tela, contraste e revisão do RNF-33 e RNF-34 | não conferidos |
