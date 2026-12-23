// `pnpm seed` ou `pnpm seed --hoje=AAAA-MM-DD`.
import { parseArgs } from 'node:util';
import { z } from 'zod';
import { configDoSeedSchema, lerConfigOuEncerrar } from '../config.js';
import { semear } from './semear.js';

const config = lerConfigOuEncerrar(configDoSeedSchema);

const { values } = parseArgs({ options: { hoje: { type: 'string' } } });
const dia = z.iso.date().optional().safeParse(values.hoje);
if (!dia.success) {
  console.error('Dia inválido em --hoje. Use AAAA-MM-DD.');
  process.exit(1);
}

await semear({
  urlDoBanco: config.DATABASE_URL,
  armazenamento: {
    endpoint: config.S3_ENDPOINT,
    bucket: config.S3_BUCKET,
    accessKeyId: config.S3_ACCESS_KEY_ID,
    secretAccessKey: config.S3_SECRET_ACCESS_KEY,
  },
  // Meio-dia em São Paulo: o dia não muda com o fuso de quem roda.
  hoje: dia.data ? new Date(`${dia.data}T12:00:00-03:00`) : new Date(),
});
console.log('Exemplos gravados.');
