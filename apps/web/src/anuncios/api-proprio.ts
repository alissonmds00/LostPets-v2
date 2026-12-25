import 'server-only';
import { proprioAnuncioSchema } from '@lost-pets/contracts';
import { cookieDeSessao } from '@/identidade/api';
import { pedirAApi, registrarFalha, respostaInesperada } from './api';

/**
 * O esquema é a lista do que sai daqui: a resposta traz o contato, que não pode ir ao navegador nem para o anunciante
 * (CA-53), e é descartada no servidor.
 */
const paraATela = proprioAnuncioSchema.pick({ podeEditar: true });

export type SeuProprioAnuncio = ReturnType<typeof paraATela.parse>;

/**
 * `null` quando o anúncio não é de quem visita ou não dá para saber: sem sessão, sem o aceite dos termos ou com a
 * consulta em falha, a página é a de quem não é dono. `id` é o de um anúncio que o detalhe já trouxe.
 */
export async function buscarSeuAnuncio(id: string): Promise<SeuProprioAnuncio | null> {
  const cookie = await cookieDeSessao();
  if (!cookie) return null;
  try {
    const resposta = await pedirAApi(`/conta/anuncios/${id}`, { cabecalhos: { cookie } });
    if ([401, 403, 404].includes(resposta.status)) return null;
    if (!resposta.ok) throw respostaInesperada(resposta.status, '/conta/anuncios/{id}');
    return paraATela.parse(await resposta.json());
  } catch (erro) {
    await registrarFalha(erro);
    return null;
  }
}
