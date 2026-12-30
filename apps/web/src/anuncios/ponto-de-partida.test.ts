// CA-73: a leitura do cookie do ponto de partida. Cookie que não se entende é o mesmo que nenhum.
// Para ativar, importe a função que o ticket criar, troque o TODO pelo `expect` e apague o `skip`.
import { test } from 'vitest';

test.for([
  'vazio',
  'texto solto',
  'codificação inválida (`%E0%A4%A`)',
  'sem a latitude',
  'sem a longitude',
  'coordenada em texto',
  'coordenada não finita',
  'latitude fora da faixa',
  'longitude fora da faixa',
])('CA-73 cookie %s não vira ponto de partida', (_caso, { skip }) => {
  skip('pendente: CA-73');
  // TODO: expect(lerPontoDePartida(<o valor do cookie para _caso>)).toBeUndefined()
});

test('CA-70 CA-73 o ponto gravado volta igual, na grade, com a cidade e a UF quando veio de CEP', ({ skip }) => {
  skip('pendente: CA-73');
  // TODO: gravar { latitude: -12.9714217, longitude: -38.5108391, cidade: 'Salvador', uf: 'BA' } e ler
  //       { latitude: -12.97, longitude: -38.51, cidade: 'Salvador', uf: 'BA' }, sem CEP no valor do cookie.
});
