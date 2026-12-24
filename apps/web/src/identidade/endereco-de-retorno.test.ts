// Endereço de retorno depois de entrar e de aceitar os termos, na web (CA-30). A integração só alcança
// o retorno do Google; o do login com senha e o do aceite são decididos aqui.
// Para ativar: importe a função real no lugar da declaração abaixo e apague as linhas `skip(...)`.
import { describe, expect, test } from 'vitest';

/** TODO: importar do módulo real. O nome e a assinatura são suposições. */
const enderecoDeRetorno: (recebido: string | undefined) => string = () => {
  throw new Error('TODO: a função do endereço de retorno ainda não existe');
};

describe('CA-30 endereço de retorno', () => {
  test.for(['/', '/?tipo=doacao', '/anuncios/01900000-0000-7000-8000-000000000000'])(
    'CA-30 mantém um endereço do próprio site: %s',
    (recebido, { skip }) => {
      skip('pendente: CA-30');
      expect(enderecoDeRetorno(recebido)).toBe(recebido);
    },
  );

  test.for([
    { nome: 'ausente', recebido: undefined },
    { nome: 'vazio', recebido: '' },
    { nome: 'de outro site', recebido: 'https://malicioso.exemplo/anuncios' },
    { nome: 'sem protocolo', recebido: '//malicioso.exemplo' },
    { nome: 'com barra invertida', recebido: '/\\malicioso.exemplo' },
    { nome: 'com tabulação entre as barras', recebido: '/\t/malicioso.exemplo' },
    { nome: 'que executa script', recebido: 'javascript:alert(1)' },
    { nome: 'sem a barra inicial', recebido: 'malicioso.exemplo' },
  ])('CA-30 endereço $nome leva à lista', (caso, { skip }) => {
    skip('pendente: CA-30');
    expect(enderecoDeRetorno(caso.recebido)).toBe('/');
  });
});
