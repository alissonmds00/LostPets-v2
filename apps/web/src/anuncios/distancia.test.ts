// CA-71: o texto da linha de distância, a partir das três formas que a API devolve.
// Para ativar, importe a função que o ticket criar, troque o TODO pelo `expect` e apague o `skip`.
import { test } from 'vitest';

test.for([
  { nome: 'abaixo de 2 km', distancia: 'abaixo de 2 km', texto: 'A menos de 2 km' },
  { nome: '2 km', distancia: 2, texto: 'A cerca de 2 km' },
  { nome: '999 km, sem separador', distancia: 999, texto: 'A cerca de 999 km' },
  { nome: '1.000 km, com separador de milhar', distancia: 1000, texto: 'A cerca de 1.000 km' },
  { nome: '4.321 km', distancia: 4321, texto: 'A cerca de 4.321 km' },
  { nome: 'centro da cidade', distancia: 'centro de Salvador', texto: 'Local aproximado: centro de Salvador' },
])('CA-71 texto da distância: $nome', (_caso, { skip }) => {
  skip('pendente: CA-71');
  // TODO: expect(textoDaDistancia(<a forma da API para _caso.distancia>, cidade)).toBe(_caso.texto)
});
