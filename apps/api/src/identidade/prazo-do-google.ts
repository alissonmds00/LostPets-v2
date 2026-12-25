import type { BetterAuthPlugin } from 'better-auth';

/** Quanto a API espera pelo Google no retorno, somadas todas as chamadas (CA-21). */
const PRAZO_DO_GOOGLE_MS = 10_000;

/**
 * A biblioteca não põe limite nas chamadas ao Google nem aceita um na configuração, por isso o provedor é
 * envolvido aqui. A troca do código é a única ida à rede no retorno: os dados da pessoa vêm na resposta dela.
 * Vencido o prazo, o login falha, e o que o Google responder depois é descartado.
 */
export const prazoDoGoogle = {
  id: 'prazo-do-google',
  init(contexto) {
    for (const provedor of contexto.socialProviders) {
      const trocarCodigo = provedor.validateAuthorizationCode.bind(provedor);
      provedor.validateAuthorizationCode = (dados) => comPrazo(Promise.resolve(trocarCodigo(dados)));
    }
  },
} satisfies BetterAuthPlugin;

async function comPrazo<T>(espera: Promise<T>): Promise<T> {
  let temporizador: NodeJS.Timeout | undefined;
  const prazo = new Promise<never>((_, desistir) => {
    temporizador = setTimeout(() => desistir(new Error('Google sem resposta')), PRAZO_DO_GOOGLE_MS);
  });
  try {
    return await Promise.race([espera, prazo]);
  } finally {
    clearTimeout(temporizador);
  }
}
