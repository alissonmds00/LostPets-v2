// CA-73: a leitura do cookie do ponto de partida. Cookie que não se entende é o mesmo que nenhum.
import { expect, test } from 'vitest';
import { escreverPontoDePartida, lerPontoDePartida } from './ponto-de-partida';

test.for([
  ['vazio', ''],
  ['texto solto', 'salvador'],
  ['codificação inválida (`%E0%A4%A`)', '%E0%A4%A'],
  ['sem a latitude', '{"longitude":-38.51}'],
  ['sem a longitude', '{"latitude":-12.97}'],
  ['coordenada em texto', '{"latitude":"-12.97","longitude":-38.51}'],
  ['coordenada não finita', '{"latitude":-12.97,"longitude":1e999}'],
  ['latitude fora da faixa', '{"latitude":-90.01,"longitude":-38.51}'],
  ['longitude fora da faixa', '{"latitude":-12.97,"longitude":180.01}'],
] as const)('CA-73 cookie %s não vira ponto de partida', ([, valor]) => {
  expect(lerPontoDePartida(valor)).toBeUndefined();
});

test('CA-70 CA-73 o ponto gravado volta igual, na grade, com a cidade e a UF quando veio de CEP', () => {
  const consultado = { latitude: -12.9714217, longitude: -38.5108391, cidade: 'Salvador', uf: 'BA', cep: '40020000' };
  const valor = decodeURIComponent(escreverPontoDePartida(consultado));
  expect(lerPontoDePartida(valor)).toEqual({ latitude: -12.97, longitude: -38.51, cidade: 'Salvador', uf: 'BA' });
  expect(valor).not.toContain('40020000');
});
