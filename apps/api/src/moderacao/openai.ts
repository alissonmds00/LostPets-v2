import { z } from 'zod';
import type { ConfigDoWorker } from '../config.js';

const RETEM = ['sexual', 'sexual/minors', 'self-harm', 'self-harm/intent', 'self-harm/instructions'] as const;
const COBRE = ['violence', 'violence/graphic'] as const;

/** Sem uma das categorias que contam, a resposta não serve: a foto não pode ser aprovada por falta de resposta. */
const respostaSchema = z.object({
  results: z.tuple([
    z.object({
      categories: z.object({
        sexual: z.boolean(),
        'sexual/minors': z.boolean(),
        'self-harm': z.boolean(),
        'self-harm/intent': z.boolean(),
        'self-harm/instructions': z.boolean(),
        violence: z.boolean(),
        'violence/graphic': z.boolean(),
      }),
    }),
  ]),
});

/** O `code` é o que vai para o log. */
export class FalhaDaOpenAi extends Error {
  constructor(readonly code: string) {
    super(code);
  }
}

/** Vale o sim ou não de cada categoria. Reter vence cobrir, e as demais categorias são ignoradas. */
export async function classificar(
  foto: Uint8Array,
  config: Pick<ConfigDoWorker, 'OPENAI_URL' | 'OPENAI_API_KEY' | 'OPENAI_PRAZO_EM_MS'>,
): Promise<'aprovada' | 'coberta' | 'retida'> {
  let corpo: unknown;
  try {
    const resposta = await fetch(`${config.OPENAI_URL}/moderations`, {
      method: 'POST',
      headers: { authorization: `Bearer ${config.OPENAI_API_KEY}`, 'content-type': 'application/json' },
      body: JSON.stringify({
        model: 'omni-moderation-latest',
        input: [
          { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${Buffer.from(foto).toString('base64')}` } },
        ],
      }),
      signal: AbortSignal.timeout(config.OPENAI_PRAZO_EM_MS),
    });
    if (!resposta.ok) throw new FalhaDaOpenAi(`openai_http_${resposta.status}`);
    corpo = await resposta.json();
  } catch (erro) {
    if (erro instanceof FalhaDaOpenAi) throw erro;
    const { name } = erro as Error;
    throw new FalhaDaOpenAi(
      name === 'TimeoutError' ? 'openai_prazo' : name === 'SyntaxError' ? 'openai_resposta_invalida' : 'openai_sem_conexao',
    );
  }
  const { data } = respostaSchema.safeParse(corpo);
  if (!data) throw new FalhaDaOpenAi('openai_resposta_invalida');
  const { categories } = data.results[0];
  if (RETEM.some((categoria) => categories[categoria])) return 'retida';
  return COBRE.some((categoria) => categories[categoria]) ? 'coberta' : 'aprovada';
}
