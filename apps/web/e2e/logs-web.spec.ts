// CA-19 no servidor web. Os logs da API são cobertos pelos testes de integração.
// Para ativar: troque `test.skip(titulo, pendente(...), corpo)` por `test(titulo, corpo)`.
import { expect, test } from '@playwright/test';
import {
  CAMPO_DO_CODIGO_NO_LOG,
  CONTATO_SENTINELA,
  sistemaLimpo,
  TRECHOS_PROIBIDOS,
  type ModoDaApi,
} from './suporte/sistema.js';

/** Só as linhas de log estruturado; o servidor também escreve texto solto. */
function registros(linhas: string[]): Record<string, unknown>[] {
  return linhas
    .filter((linha) => linha.trimStart().startsWith('{'))
    .map((linha) => JSON.parse(linha) as Record<string, unknown>);
}

const CASOS: { nome: string; caminho: (id: string) => string; status?: number; modo?: ModoDaApi }[] = [
  { nome: 'lista', caminho: () => '/', status: 200 },
  { nome: 'lista filtrada', caminho: () => '/?tipo=doacao', status: 200 },
  { nome: 'detalhe', caminho: (id) => `/anuncios/${id}`, status: 200 },
  { nome: 'anúncio indisponível', caminho: () => '/anuncios/abc', status: 404 },
  // O Next.js não decodifica este caminho: é o mesmo 404 (CA-08).
  { nome: 'endereço que não se decodifica', caminho: () => '/anuncios/%E0%A4%A', status: 404 },
  // A spec não define o status das páginas de erro abaixo.
  { nome: 'endereço inválido', caminho: () => '/?tipo=passaro' },
  { nome: 'lista com a API fora', caminho: () => '/', modo: 'fora' },
  { nome: 'detalhe com a API fora', caminho: (id) => `/anuncios/${id}`, modo: 'fora' },
];

for (const caso of CASOS) {
  test(
    `CA-19 log do web para ${caso.nome} tem o código da requisição e nenhum contato ou coordenada`,
    async ({ request }) => {
      // Arrange
      const sistema = await sistemaLimpo();
      const id = await sistema.inserirAnuncio({ contato: CONTATO_SENTINELA });
      await sistema.simularApi(caso.modo ?? 'normal');
      await sistema.limparLogsDoWeb();
      const caminho = caso.caminho(id);

      // Act
      const resposta = await request.get(caminho);
      if (caso.status) {
        expect(resposta.status()).toBe(caso.status);
      }

      // Assert: espera o log sair, porque é escrito por outro processo.
      await expect
        .poll(async () =>
          registros(await sistema.lerLogsDoWeb()).some(
            (registro) =>
              Boolean(registro[CAMPO_DO_CODIGO_NO_LOG]) && JSON.stringify(registro).includes(caminho.split('?')[0]!),
          ),
        )
        .toBe(true);
      const bruto = (await sistema.lerLogsDoWeb()).join('\n');
      for (const trecho of TRECHOS_PROIBIDOS) {
        expect(bruto).not.toContain(trecho);
      }
    },
  );
}
