import 'server-only';
import { erroDaApiSchema, idDoAnuncioSchema, proprioAnuncioSchema, type ProprioAnuncio } from '@lost-pets/contracts';
import { cookieDeSessao } from '@/identidade/api';
import { pedirAApi, registrarFalha, respostaInesperada } from './api';

/**
 * O que o detalhe usa. O esquema é a lista do que sai daqui: a resposta traz o contato, que no detalhe não pode ir ao
 * navegador nem para o anunciante (CA-53), e é descartada no servidor.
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

/** Para a página de edição, de quem já tem sessão e aceite: só ela recebe o contato. Na falha, a causa fica no registro. */
export async function buscarParaEditar(id: string): Promise<ProprioAnuncio | 'nao-existe' | 'de-outra-conta' | 'falha'> {
  // Um id malformado nem vira endereço: poderia apontar para outro caminho da API.
  if (!idDoAnuncioSchema.safeParse(id).success) return 'nao-existe';
  try {
    const cookie = await cookieDeSessao();
    const resposta = await pedirAApi(`/conta/anuncios/${id}`, { cabecalhos: cookie ? { cookie } : {} });
    if (resposta.status === 404) return 'nao-existe';
    if (resposta.status === 403 && erroDaApiSchema.parse(await resposta.json()).codigo === 'anuncio_de_outra_conta') {
      return 'de-outra-conta';
    }
    if (!resposta.ok) throw respostaInesperada(resposta.status, '/conta/anuncios/{id}');
    return proprioAnuncioSchema.parse(await resposta.json());
  } catch (erro) {
    return registrarFalha(erro);
  }
}
