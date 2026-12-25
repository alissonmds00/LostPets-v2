import 'server-only';
import { permissaoDePublicarSchema, type PermissaoDePublicar } from '@lost-pets/contracts';
import { pedirAApi, registrarFalha, respostaInesperada } from '@/anuncios/api';
import { cookieDeSessao } from '@/identidade/api';

/** Para quem já tem sessão e aceite. Na falha, a causa fica no registro. */
export async function buscarPermissao(): Promise<PermissaoDePublicar | 'falha'> {
  try {
    const cookie = await cookieDeSessao();
    const resposta = await pedirAApi('/publicacao/permissao', { cabecalhos: cookie ? { cookie } : {} });
    if (!resposta.ok) throw respostaInesperada(resposta.status, '/publicacao/permissao');
    return permissaoDePublicarSchema.parse(await resposta.json());
  } catch (erro) {
    return registrarFalha(erro);
  }
}
