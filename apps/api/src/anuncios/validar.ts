import {
  dadosDaPublicacaoSchema,
  localizacaoSchema,
  MAXIMO_DE_FOTOS,
  type DadosDaPublicacao,
} from '@lost-pets/contracts';
import { CamposRecusados } from '../erros/recusa.js';
import { cidadeExiste, ficaNoBrasil } from '../localizacao/index.js';

/** Junta o que o contrato recusa com o que só a API confere, para a resposta citar todos os campos de uma vez. */
export function validarPublicacao(dados: unknown, quantasFotos: number): DadosDaPublicacao {
  const lidos = dadosDaPublicacaoSchema.safeParse(dados);
  const campos = new Set(lidos.error?.issues.map(({ path }) => nomeDoCampo(path)));
  const { cidade, uf, localizacao } = (dados ?? {}) as { cidade?: unknown; uf?: unknown; localizacao?: unknown };
  // Sem uma UF válida não há lista onde procurar: o erro é o da UF.
  if (!campos.has('uf') && typeof cidade === 'string' && typeof uf === 'string' && !cidadeExiste(cidade, uf)) {
    campos.add('cidade');
  }
  const ponto = localizacaoSchema.safeParse(localizacao);
  if (ponto.success && !ficaNoBrasil(ponto.data)) campos.add('localizacao');
  if (quantasFotos === 0 || quantasFotos > MAXIMO_DE_FOTOS) campos.add('fotos');
  // O caminho vazio é o do corpo que nem é um objeto: não há campo a citar.
  campos.delete('');
  if (lidos.success && campos.size === 0) return lidos.data;
  throw new CamposRecusados([...campos]);
}

/** A localização é citada inteira: para a pessoa ela é uma só, e a coordenada nem é mostrada. */
const nomeDoCampo = (caminho: readonly PropertyKey[]): string =>
  caminho[0] === 'localizacao' ? 'localizacao' : caminho.join('.');
