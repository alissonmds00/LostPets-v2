import 'server-only';
import {
  erroDaApiSchema,
  idDoAnuncioSchema,
  permissaoDePublicarSchema,
  type Desfecho,
  type PermissaoDePublicar,
} from '@lost-pets/contracts';
import { pedirAApi, registrarFalha, respostaInesperada } from '@/anuncios/api';
import { cookieDeSessao, falhaDaGravacao, origemDoNavegador, type FalhaDaGravacao } from '@/identidade/api';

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

export type RespostaDoEncerramento = 'encerrado' | 'sem-sessao' | 'falta-aceite' | 'recusado' | FalhaDaGravacao;

export async function gravarEncerramento(id: string, desfecho: Desfecho): Promise<RespostaDoEncerramento> {
  // Um id malformado nem vira endereço: poderia apontar para outro caminho da API.
  if (!idDoAnuncioSchema.safeParse(id).success) return 'falha';
  const cookie = await cookieDeSessao();
  if (!cookie) return 'sem-sessao';
  try {
    const resposta = await pedirAApi(`/conta/anuncios/${id}/encerramento`, {
      metodo: 'POST',
      cabecalhos: { cookie, ...(await origemDoNavegador()) },
      corpo: { desfecho },
    });
    if (resposta.ok) return 'encerrado';
    if (resposta.status === 401) return 'sem-sessao';
    // O anúncio mudou com a tela aberta: saiu do estado, sumiu ou não é desta conta.
    if (resposta.status === 404 || resposta.status === 409) return 'recusado';
    if (resposta.status === 403) {
      const { codigo } = erroDaApiSchema.parse(await resposta.json());
      if (codigo === 'falta_aceite') return 'falta-aceite';
      if (codigo === 'anuncio_de_outra_conta') return 'recusado';
    }
    const inesperada = respostaInesperada(resposta.status, '/conta/anuncios/{id}/encerramento');
    // O banco não confirmou: pode ter encerrado.
    if (resposta.status === 503 && erroDaApiSchema.parse(await resposta.json()).codigo === 'sem_confirmacao') {
      await registrarFalha(inesperada);
      return 'sem-resposta';
    }
    throw inesperada;
  } catch (erro) {
    return falhaDaGravacao(erro);
  }
}
