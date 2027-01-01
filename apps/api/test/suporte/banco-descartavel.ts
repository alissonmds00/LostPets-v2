import { CreateBucketCommand } from '@aws-sdk/client-s3';
import { PostgreSqlContainer } from '@testcontainers/postgresql';
import { GenericContainer, Wait } from 'testcontainers';
import type { TestProject } from 'vitest/node';
import { aplicarMigrations } from '../../src/banco/migrar.js';
import { criarClienteS3, type Armazenamento } from '../../src/armazenamento/armazenamento.js';
import { carregarTabelaPequena } from './tabela-de-ceps.js';

declare module 'vitest' {
  export interface ProvidedContext {
    urlDoBanco: string;
    armazenamento: Armazenamento;
    urlDoRedis: string;
  }
}

/**
 * Um PostGIS, com as migrations aplicadas e a tabela pequena de CEPs, um LocalStack com o bucket de fotos vazio e um Redis por
 * execução. Os testes os recebem por `inject('urlDoBanco')`, `inject('armazenamento')` e `inject('urlDoRedis')`.
 */
export default async function setup(projeto: TestProject) {
  // A mesma imagem do compose.yaml.
  // O relógio de parede da VM do Docker dá saltos de alguns segundos. No padrão de 1 s, o alarme do
  // `deadlock_timeout` dispara no meio da espera por um bloqueio e, com o salto, o PostgreSQL dá o
  // `statement_timeout` por vencido cedo demais (CA-14). Acima dele, o limite só dispara no próprio prazo.
  const banco = await new PostgreSqlContainer('postgis/postgis:18-3.6-alpine')
    .withCommand(['postgres', '-c', 'deadlock_timeout=10s'])
    .start();
  await aplicarMigrations(banco.getConnectionUri());
  await carregarTabelaPequena(banco.getConnectionUri());
  projeto.provide('urlDoBanco', banco.getConnectionUri());

  // A mesma imagem do compose.yaml.
  const localstack = await new GenericContainer('localstack/localstack:4.12.0')
    .withEnvironment({ SERVICES: 's3' })
    .withExposedPorts(4566)
    .withWaitStrategy(Wait.forHttp('/_localstack/health', 4566))
    .start();
  const armazenamento: Armazenamento = {
    endpoint: `http://${localstack.getHost()}:${localstack.getMappedPort(4566)}`,
    bucket: 'lost-pets-fotos',
    accessKeyId: 'test',
    secretAccessKey: 'test',
  };
  await criarClienteS3(armazenamento).send(new CreateBucketCommand({ Bucket: armazenamento.bucket }));
  projeto.provide('armazenamento', armazenamento);

  // A mesma imagem do compose.yaml.
  const redis = await new GenericContainer('redis:8-alpine')
    .withCommand(['redis-server', '--maxmemory-policy', 'noeviction'])
    .withExposedPorts(6379)
    .withWaitStrategy(Wait.forLogMessage('Ready to accept connections'))
    .start();
  projeto.provide('urlDoRedis', `redis://${redis.getHost()}:${redis.getMappedPort(6379)}`);

  return async () => {
    await redis.stop();
    await localstack.stop();
    await banco.stop();
  };
}
