// Harness da busca por raio: o ponto de partida, o raio, a distância pública e o CEP do visitante.
import type pg from 'pg';
import { expect } from 'vitest';
import { CONTA_DOS_EXEMPLOS } from '../../src/seed/conta-dos-exemplos.js';
import { novoAnuncio, publicadoHa, type Ambiente, type NovoAnuncio, type Resposta } from './ambiente.js';
import type { DetalheDoAnuncio, ItemDaLista, PaginaDeAnuncios, Tipo } from './contrato.js';
import type { Aparelho } from './identidade.js';

// SUPOSTOS: a spec deixa estes nomes para os tickets. O ticket que os definir ajusta aqui.

const PARAMETRO = { latitude: 'latitude', longitude: 'longitude', raio: 'raio' } as const;

export const CAMINHO_DO_CEP_DO_VISITANTE = '/localizacao/cep-de-busca';

/** O campo do item e do detalhe, e as três formas dele. O nome da cidade vem de `cidade`. */
export const CAMPO_DA_DISTANCIA = 'distancia';
export const DISTANCIA = {
  abaixoDe2Km: { forma: 'abaixo_de_2_km' },
  km: (quilometros: number) => ({ forma: 'quilometros', quilometros }),
  centroDaCidade: { forma: 'centro_da_cidade' },
} as const;

export const CODIGO = {
  invalido: 'requisicao_invalida',
  foraDoBrasil: 'ponto_fora_do_brasil',
  cepNaoEncontrado: 'cep_nao_encontrado',
} as const;

export interface CepDoVisitante {
  uf: string;
  cidade: string;
  latitude: number;
  longitude: number;
}

// Fim dos supostos.

export const RAIOS = [2, 5, 10, 25, 50] as const;

export interface Ponto {
  latitude: number;
  longitude: number;
}

export type ItemComDistancia = ItemDaLista & { distancia?: unknown };
export type DetalheComDistancia = DetalheDoAnuncio & { distancia?: unknown };
export type PaginaComDistancia = Omit<PaginaDeAnuncios, 'itens'> & { itens: ItemComDistancia[] };

/** Interior da Bahia. Aqui, 0,01 grau mede 1,106 km para o norte e 1,085 km para o leste (WGS84). */
export const BASE: Ponto = { latitude: -13, longitude: -40 };

/** `norte` e `leste` em passos da grade de 0,01 grau. */
export function deslocar({ latitude, longitude }: Ponto, norte: number, leste: number): Ponto {
  const naGrade = (graus: number, passos: number) => Math.round(graus * 100 + passos) / 100;
  return { latitude: naGrade(latitude, norte), longitude: naGrade(longitude, leste) };
}

/**
 * Pontos com distância conhecida de forma independente do código: os comprimentos publicados de um grau de meridiano
 * e de paralelo no WGS84, por Pitágoras (exato a poucos metros nesta escala). Nenhum fica a menos de 0,8% de um raio,
 * para o resultado não depender de a conta ser no esferoide ou na esfera.
 */
export const LIMITES_DO_RAIO = [
  { raio: 2, dentro: [1, 1], fora: [0, 2] }, // 1,55 e 2,17 km
  { raio: 5, dentro: [4, 2], fora: [0, 5] }, // 4,93 e 5,42 km
  { raio: 10, dentro: [8, 4], fora: [6, 7] }, // 9,86 e 10,09 km
  { raio: 25, dentro: [22, 0], fora: [23, 0] }, // 24,34 e 25,45 km
  { raio: 50, dentro: [0, 45], fora: [46, 0] }, // 48,82 e 50,89 km
] as const;

export const anuncioEm = (ponto: Ponto, parcial: Partial<NovoAnuncio> = {}) => novoAnuncio({ ...ponto, ...parcial });

export interface Busca {
  ponto?: Partial<Record<keyof Ponto, number | string>>;
  raio?: number | string;
  tipo?: Tipo;
  cursor?: string;
  limite?: number;
}

function comBusca(caminho: string, { ponto, raio, tipo, cursor, limite }: Busca): string {
  const parametros = new URLSearchParams();
  const juntar = (nome: string, valor: unknown) => valor !== undefined && parametros.set(nome, String(valor));
  juntar(PARAMETRO.latitude, ponto?.latitude);
  juntar(PARAMETRO.longitude, ponto?.longitude);
  juntar(PARAMETRO.raio, raio);
  juntar('tipo', tipo);
  juntar('cursor', cursor);
  juntar('limite', limite);
  const texto = parametros.toString();
  return texto ? `${caminho}?${texto}` : caminho;
}

export const pedirLista = (amb: Ambiente, busca: Busca = {}) => amb.get(comBusca('/anuncios', busca));
export const pedirDetalhe = (amb: Ambiente, id: string, ponto?: Busca['ponto']) =>
  amb.get(comBusca(`/anuncios/${id}`, { ponto }));

export async function listar(amb: Ambiente, busca: Busca = {}): Promise<PaginaComDistancia> {
  const resposta = await pedirLista(amb, busca);
  expect(resposta.status).toBe(200);
  return resposta.json<PaginaComDistancia>();
}

export async function detalhar(amb: Ambiente, id: string, ponto?: Busca['ponto']): Promise<DetalheComDistancia> {
  const resposta = await pedirDetalhe(amb, id, ponto);
  expect(resposta.status).toBe(200);
  return resposta.json<DetalheComDistancia>();
}

export const ids = (pagina: PaginaComDistancia) => pagina.itens.map((item) => item.id);

/** Segue o cursor até o fim, com um teto para não entrar em laço. */
export async function percorrer(amb: Ambiente, busca: Busca): Promise<PaginaComDistancia[]> {
  const partes = [await listar(amb, busca)];
  for (let cursor = partes[0]!.proximoCursor; cursor && partes.length < 100; cursor = partes.at(-1)!.proximoCursor) {
    partes.push(await listar(amb, { ...busca, cursor }));
  }
  return partes;
}

/** Os anúncios gravados em `minutos` distintos, do mais novo (menor número) ao mais antigo. */
export async function gravarEm(amb: Ambiente, anuncios: [Ponto, number, Partial<NovoAnuncio>?][]): Promise<string[]> {
  const gravados: string[] = [];
  for (const [ponto, minutos, parcial] of anuncios) {
    gravados.push(await amb.inserirAnuncio(anuncioEm(ponto, { ...parcial, publicadoEm: publicadoHa(minutos) })));
  }
  return gravados;
}

/** `cep` vai como está; `undefined` omite o campo. */
export const consultarCepDoVisitante = (aparelho: Aparelho, cep: unknown): Promise<Resposta> =>
  aparelho.enviarJson('POST', CAMINHO_DO_CEP_DO_VISITANTE, { cep });

/**
 * Volume do CA-74: anúncios Ativos espalhados pelo Brasil, com posições fixas, e as estatísticas em dia para o
 * planejador escolher sozinho.
 */
export async function popularVolume(banco: pg.Pool, quantos = 10_000): Promise<void> {
  await banco.query(
    `WITH novos AS (
       INSERT INTO anuncio (tipo, estado, titulo, descricao, especie, bairro, cidade, uf, localizacao_aproximada,
                            publicado_em, data_do_ocorrido, conta_id, origem_do_ponto)
       SELECT 'perdido', 'ativo', 'Volume', 'Volume', 'cachorro', 'Centro', 'Salvador', 'BA',
              ST_SetSRID(ST_MakePoint(-60 + (i * 53 % 2500) / 100.0, -30 + (i * 37 % 2700) / 100.0), 4326),
              timestamptz '2026-01-10' - i * interval '1 minute', date '2026-01-01', $2, 'aparelho'
         FROM generate_series(1, $1::int) i
       RETURNING id
     )
     INSERT INTO anuncio_foto (anuncio_id, ordem, chave) SELECT id, 1, 'testes/volume.jpg' FROM novos`,
    [quantos, CONTA_DOS_EXEMPLOS.id],
  );
  await banco.query('ANALYZE anuncio, anuncio_foto');
}
