import { criarApp } from './app.js';
import { configDaApiSchema, lerConfigOuEncerrar } from './config.js';

const config = lerConfigOuEncerrar(configDaApiSchema);
const app = await criarApp(config);
app.enableShutdownHooks();
await app.listen(config.API_PORT);
