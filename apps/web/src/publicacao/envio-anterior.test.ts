// O que conta como mudança depois de um envio que pode ter sido gravado (CA-41). O fluxo de navegador só muda o título.
import { describe, expect, test } from 'vitest';
import { mudouDesde, resumoDoEnvio, somarEnvio } from './envio-anterior';
import { rascunhoInicial } from './regras';
import type { Rascunho } from './tipos';

const RASCUNHO: Rascunho = {
  ...rascunhoInicial('Joana Prado', new Date('2026-12-25T12:00:00-03:00')),
  tipo: 'perdido',
  especie: 'cachorro',
  uf: 'BA',
  cidade: 'Salvador',
  bairro: 'Rio Vermelho',
  descricao: 'Porte médio, dócil.',
  whatsapp: '71900000001',
  localizacao: { origem: 'aparelho', latitude: -12.97, longitude: -38.51, margemEmMetros: 30 },
  fotos: [{ id: 'foto-1', url: 'blob:1' }],
};
const enviado = resumoDoEnvio(RASCUNHO);
const mudou = (parte: Partial<Rascunho>, antes = enviado) => mudouDesde(antes, resumoDoEnvio({ ...RASCUNHO, ...parte }));

/** Como volta de uma recarga: só os textos. */
const recarregado = { textos: enviado.textos };
const informadoDeNovo: Partial<Rascunho> = {
  fotos: [{ id: 'foto-2', url: 'blob:2' }],
  localizacao: { origem: 'aparelho', latitude: -12.98, longitude: -38.5, margemEmMetros: 50 },
  whatsapp: '(71) 90000-0002',
};

describe('CA-41 mudança depois de um envio sem resposta', () => {
  test.for<[string, Partial<Rascunho>]>([
    ['espaços nas pontas', { bairro: ' Rio Vermelho ' }],
    ['a máscara do WhatsApp', { whatsapp: '(71) 90000-0001' }],
    ['a margem de uma nova medida', { localizacao: { origem: 'aparelho', latitude: -12.97, longitude: -38.51, margemEmMetros: 80 } }],
    ['a sugestão de título escrita por extenso', { titulo: 'Cachorro perdido no bairro Rio Vermelho' }],
  ])('CA-41 %s não é mudança', ([, parte]) => {
    expect(mudou(parte)).toBe(false);
  });

  test.for<[string, Partial<Rascunho>]>([
    ['o título', { titulo: 'Outro pet' }],
    ['a data', { dataDoOcorrido: '2026-12-24' }],
    ['o sexo', { sexo: 'macho' }],
    ['as fotos', { fotos: informadoDeNovo.fotos! }],
    ['o ponto', { localizacao: informadoDeNovo.localizacao }],
    ['o CEP no lugar do ponto', { localizacao: { origem: 'cep', cep: '40020460', uf: 'BA', cidade: 'Salvador' } }],
    ['o WhatsApp', { whatsapp: informadoDeNovo.whatsapp! }],
  ])('CA-41 %s é mudança', ([, parte]) => {
    expect(mudou(parte)).toBe(true);
  });

  test('CA-41 CA-52 depois da recarga, informar de novo fotos, ponto e WhatsApp não é mudança', () => {
    expect(mudou(informadoDeNovo, recarregado)).toBe(false);
    expect(mudou({ titulo: 'Outro pet' }, recarregado)).toBe(true);
  });

  test('CA-41 com envios diferentes sem resposta, tudo conta como mudança', () => {
    const outro = resumoDoEnvio({ ...RASCUNHO, titulo: 'Outro pet' });

    expect(mudou({}, somarEnvio(enviado, outro))).toBe(true);
    expect(mudouDesde(somarEnvio(enviado, outro), outro)).toBe(true);
    expect(mudou({}, somarEnvio(enviado, enviado))).toBe(false);
  });
});
