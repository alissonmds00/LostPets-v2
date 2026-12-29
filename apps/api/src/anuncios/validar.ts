import {
  dadosDaEdicaoSchema,
  dadosDaPublicacaoSchema,
  FOTO_NOVA,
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

export function validarEdicao(dados: unknown, quantosArquivos: number, atual: AnuncioEditavel): DadosDaEdicao {
  const { fotos } = (dados ?? {}) as { fotos?: unknown };
  return validar(dadosDaEdicaoSchema(atual), dados, Array.isArray(fotos) && fotosBatem(fotos, quantosArquivos, atual.fotos));
}

/** Um arquivo para cada foto nova, e as outras, sem repetir, são deste anúncio. Quantas cabem, quem diz é o contrato. */
function fotosBatem(lista: unknown[], quantosArquivos: number, atuais: string[]): boolean {
  const mantidas = lista.filter((foto) => foto !== FOTO_NOVA);
  return (
    lista.length - mantidas.length === quantosArquivos &&
    new Set(mantidas).size === mantidas.length &&
    mantidas.every((id) => atuais.some((atual) => atual === id))
  );
}

/** Junta o que o contrato recusa com o que só a API confere, para a resposta citar todos os campos de uma vez. */
function validar<T>(esquema: z.ZodType<T>, dados: unknown, fotosCertas: boolean): T {
  const recebidos = (dados ?? {}) as { cidade?: unknown; uf?: unknown; localizacao?: { origem?: unknown } | null };
  const { localizacao } = recebidos;
  const peloCep = localizacao?.origem === 'cep';
  // Com o CEP, a cidade e a UF enviadas são ignoradas, até erradas (CA-54).
  const { cidade, uf } = peloCep ? {} : recebidos;
  const lidos = esquema.safeParse(peloCep ? { ...recebidos, cidade, uf } : dados);
  const campos = new Set(lidos.error?.issues.map(({ path }) => nomeDoCampo(path)));
  if (!peloCep && uf === undefined) campos.add('uf');
  if (!peloCep && cidade === undefined) campos.add('cidade');
  // Sem uma UF válida não há lista onde procurar: o erro é o da UF.
  if (!campos.has('uf') && typeof cidade === 'string' && typeof uf === 'string' && !cidadeExiste(cidade, uf)) {
    campos.add('cidade');
  }
  const ponto = localizacaoSchema.safeParse(localizacao);
  if (ponto.data?.origem === 'aparelho' && !ficaNoBrasil(ponto.data)) campos.add('localizacao');
  if (!fotosCertas) campos.add('fotos');
  // O caminho vazio é o do corpo que nem é um objeto: não há campo a citar.
  campos.delete('');
  if (lidos.success && campos.size === 0) return lidos.data;
  throw new CamposRecusados([...campos]);
}

/** A localização é citada inteira: para a pessoa ela é uma só, e a coordenada nem é mostrada. As fotos, também. */
const nomeDoCampo = (caminho: readonly PropertyKey[]): string =>
  caminho[0] === 'localizacao' || caminho[0] === 'fotos' ? caminho[0] : caminho.join('.');
