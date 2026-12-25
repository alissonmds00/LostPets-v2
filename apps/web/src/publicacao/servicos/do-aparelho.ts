import type { ServicosDaPublicacao } from '../tipos';
import { listarCidades } from './cidades';
import { escolherFotos, prepararFoto, type ArquivoDoAparelho } from './fotos';
import { localizar } from './localizacao';

const doAparelho: Omit<ServicosDaPublicacao<ArquivoDoAparelho>, 'enviar'> = {
  escolherFotos,
  prepararFoto,
  localizar,
  listarCidades,
};

/**
 * O que publicar e editar têm em comum; cada um põe o próprio `enviar`. O formulário só devolve a `prepararFoto` o que
 * recebeu de `escolherFotos`.
 */
export const SERVICOS_DO_APARELHO = doAparelho as unknown as Omit<ServicosDaPublicacao, 'enviar'>;
