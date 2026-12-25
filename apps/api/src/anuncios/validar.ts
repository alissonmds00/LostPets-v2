import {
  dadosDaEdicaoSchema,
  dadosDaPublicacaoSchema,
  localizacaoSchema,
  MAXIMO_DE_FOTOS,
  type DadosDaEdicao,
  type DadosDaPublicacao,
} from '@lost-pets/contracts';
import type { z } from 'zod';
import { CamposRecusados } from '../erros/recusa.js';
import { cidadeExiste, ficaNoBrasil } from '../localizacao/index.js';
import type { AnuncioEditavel } from './editavel.js';

export function validarPublicacao(dados: unknown, quantasFotos: number): DadosDaPublicacao {
  return validar(dadosDaPublicacaoSchema, dados, quantasFotos >= 1 && quantasFotos <= MAXIMO_DE_FOTOS);
}

/** Por enquanto, só valem as fotos atuais, na mesma ordem, e nenhuma localização nova. */
export function validarEdicao(dados: unknown, quantosArquivos: number, atual: AnuncioEditavel): DadosDaEdicao {
  const { fotos, localizacao } = (dados ?? {}) as { fotos?: unknown; localizacao?: unknown };
  const mesmasFotos =
    quantosArquivos === 0 &&
    Array.isArray(fotos) &&
    fotos.length === atual.fotos.length &&
    fotos.every((id, i) => id === atual.fotos[i]);
  return validar(dadosDaEdicaoSchema(atual), dados, mesmasFotos, localizacao === undefined);
}

/** Junta o que o contrato recusa com o que só a API confere, para a resposta citar todos os campos de uma vez. */
function validar<T>(esquema: z.ZodType<T>, dados: unknown, fotosCertas: boolean, localizacaoCabe = true): T {
  const lidos = esquema.safeParse(dados);
  const campos = new Set(lidos.error?.issues.map(({ path }) => nomeDoCampo(path)));
  const { cidade, uf, localizacao } = (dados ?? {}) as { cidade?: unknown; uf?: unknown; localizacao?: unknown };
  // Sem uma UF válida não há lista onde procurar: o erro é o da UF.
  if (!campos.has('uf') && typeof cidade === 'string' && typeof uf === 'string' && !cidadeExiste(cidade, uf)) {
    campos.add('cidade');
  }
  const ponto = localizacaoSchema.safeParse(localizacao);
  if (!localizacaoCabe || (ponto.success && !ficaNoBrasil(ponto.data))) campos.add('localizacao');
  if (!fotosCertas) campos.add('fotos');
  // O caminho vazio é o do corpo que nem é um objeto: não há campo a citar.
  campos.delete('');
  if (lidos.success && campos.size === 0) return lidos.data;
  throw new CamposRecusados([...campos]);
}

/** A localização é citada inteira: para a pessoa ela é uma só, e a coordenada nem é mostrada. As fotos, também. */
const nomeDoCampo = (caminho: readonly PropertyKey[]): string =>
  caminho[0] === 'localizacao' || caminho[0] === 'fotos' ? caminho[0] : caminho.join('.');
