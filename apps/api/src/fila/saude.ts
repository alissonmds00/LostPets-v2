// Verificação de saúde do worker no Compose: sai com erro se nenhum worker está ligado à fila no Redis.
import { Queue } from 'bullmq';
import { configDoRedisSchema, lerConfigOuEncerrar } from '../config.js';
import { FILA_DA_VERIFICACAO } from './fila.js';

const { REDIS_URL } = lerConfigOuEncerrar(configDoRedisSchema);
const fila = new Queue(FILA_DA_VERIFICACAO, { connection: { url: REDIS_URL } });
process.exit((await fila.getWorkersCount()) > 0 ? 0 : 1);
