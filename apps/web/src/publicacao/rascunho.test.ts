// O que o rascunho guarda e o que ele recusa ao ler (CA-52). O fluxo de navegador só alcança o caminho feliz.
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { resumoDoEnvio } from './envio-anterior';
import { apagarRascunho, errosDoQueVoltou, guardarRascunho, lerRascunho, type RascunhoGuardado } from './rascunho';
import { rascunhoInicial } from './regras';

const AGORA = new Date('2026-12-25T12:00:00-03:00');
const vazio = rascunhoInicial('Joana Prado', AGORA);

const PREENCHIDO: RascunhoGuardado = {
  passo: 'conferir',
  chave: '0197f3a0-0000-7000-8000-000000000001',
  semResposta: true,
  rascunho: {
    ...vazio,
    tipo: 'perdido',
    especie: 'cachorro',
    uf: 'BA',
    cidade: 'Salvador',
    bairro: 'Rio Vermelho',
    descricao: 'Porte médio, dócil.',
    whatsapp: '71900000001',
    localizacao: { origem: 'aparelho', latitude: -12.97, longitude: -38.51, margemEmMetros: 30 },
    fotos: [{ id: 'foto-1', url: 'blob:foto-sentinela' }],
  },
};
PREENCHIDO.enviado = resumoDoEnvio(PREENCHIDO.rascunho);

let guardados: Map<string, string>;

beforeEach(() => {
  guardados = new Map();
  vi.stubGlobal('sessionStorage', {
    getItem: (nome: string) => guardados.get(nome) ?? null,
    setItem: (nome: string, valor: string) => void guardados.set(nome, valor),
    removeItem: (nome: string) => void guardados.delete(nome),
  });
});
afterEach(() => vi.unstubAllGlobals());

const texto = () => [...guardados.values()].join();
/** Troca partes do que está guardado, como um formato antigo ou estragado faria. */
function adulterar(parte: Record<string, unknown>) {
  for (const [nome, valor] of guardados) guardados.set(nome, JSON.stringify({ ...JSON.parse(valor), ...parte }));
}

describe('CA-52 rascunho da aba', () => {
  test('CA-52 devolve os textos e a chave, sem WhatsApp, localização nem fotos', () => {
    guardarRascunho('conta-a', PREENCHIDO);

    expect(texto()).not.toMatch(/71900000001|12\.97|38\.51|margem|foto|whatsapp|localizacao/i);
    expect(lerRascunho('conta-a', vazio)).toEqual({
      ...PREENCHIDO,
      enviado: { textos: PREENCHIDO.enviado!.textos },
      rascunho: { ...PREENCHIDO.rascunho, whatsapp: '', localizacao: undefined, fotos: [] },
    });
  });

  test('CA-52 não é oferecido a outra conta, e é apagado', () => {
    guardarRascunho('conta-a', PREENCHIDO);

    expect(lerRascunho('conta-b', vazio)).toBeUndefined();
    expect(guardados.size).toBe(0);
  });

  test.for([
    { nome: 'de outra versão', parte: { versao: 0 } },
    { nome: 'sem um texto', parte: { bairro: undefined } },
    { nome: 'com um texto que não é texto', parte: { descricao: 3 } },
    { nome: 'com um passo que não existe', parte: { passo: 'pagamento' } },
    { nome: 'com um tipo que não existe', parte: { tipo: 'venda' } },
  ])('CA-52 descarta o rascunho $nome', ({ parte }) => {
    guardarRascunho('conta-a', PREENCHIDO);
    adulterar(parte);

    expect(lerRascunho('conta-a', vazio)).toBeUndefined();
    expect(guardados.size).toBe(0);
  });

  test.for(['não é JSON', 'null', '"texto"'])('CA-52 descarta o conteúdo estragado: %s', (conteudo) => {
    guardarRascunho('conta-a', PREENCHIDO);
    for (const nome of guardados.keys()) guardados.set(nome, conteudo);

    expect(lerRascunho('conta-a', vazio)).toBeUndefined();
    expect(guardados.size).toBe(0);
  });

  test('CA-52 o que hoje não vale volta em branco ou com o erro no campo', () => {
    guardarRascunho('conta-a', PREENCHIDO);
    adulterar({ uf: 'XX', especie: 'ave', dataDoOcorrido: '2024-01-01', titulo: 'Oi', descricao: '' });

    const { rascunho } = lerRascunho('conta-a', vazio)!;

    expect(rascunho).toMatchObject({ uf: '', cidade: '', especie: undefined });
    expect(Object.keys(errosDoQueVoltou(rascunho, '2026-12-25'))).toEqual(['dataDoOcorrido', 'titulo']);
  });

  test('CA-52 sem armazenamento, nada lança', () => {
    const recusar = () => {
      throw new Error('SecurityError');
    };
    vi.stubGlobal('sessionStorage', { getItem: recusar, setItem: recusar, removeItem: recusar });

    expect(() => guardarRascunho('conta-a', PREENCHIDO)).not.toThrow();
    expect(lerRascunho('conta-a', vazio)).toBeUndefined();
    expect(() => apagarRascunho()).not.toThrow();
  });
});
