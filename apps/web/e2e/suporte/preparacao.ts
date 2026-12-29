// `globalSetup` do Playwright: sobe o sistema inteiro (compose.e2e.yaml) e devolve quem o derruba.
import { execFileSync } from 'node:child_process';
import { connect } from 'node:net';
import { resolve } from 'node:path';
import { carregarTabelaPequena } from '../../../api/test/suporte/tabela-de-ceps.js';
import { BUCKET, VARIAVEIS } from './sistema.js';

const RAIZ = resolve(import.meta.dirname, '../../../..');
const COMPOSE = ['compose', '-f', 'compose.e2e.yaml'];

export default async function preparar() {
  await exigirPortasLivres([3000, 3001, 3002]);
  // Sobras de uma execução interrompida.
  derrubar();
  try {
    compose('up', '--detach', '--wait', 'banco', 'armazenamento');
    const armazenamento = `http://${enderecoPublicado('armazenamento', 4566)}`;
    process.env.E2E_FOTOS_URL_BASE = `${armazenamento}/${BUCKET}`;
    compose('up', '--detach', '--wait', '--build');

    const banco = `postgresql://lostpets:lostpets@${enderecoPublicado('banco', 5432)}/lostpets`;
    await carregarTabelaPequena(banco);
    process.env[VARIAVEIS.banco] = banco;
    process.env[VARIAVEIS.armazenamento] = armazenamento;
    process.env[VARIAVEIS.proxy] = `http://${enderecoPublicado('proxy', 3001)}`;
    process.env[VARIAVEIS.controleDoProxy] = `http://${enderecoPublicado('proxy', 3003)}`;
    process.env[VARIAVEIS.conteinerDoWeb] = lerDoCompose('ps', '--quiet', 'web');
  } catch (erro) {
    // O Playwright não chama o encerramento quando a preparação falha.
    try {
      compose('logs', '--tail', '50');
    } finally {
      derrubar();
    }
    throw erro;
  }
  return derrubar;
}

function derrubar() {
  compose('down', '--volumes', '--remove-orphans');
}

function compose(...argumentos: string[]) {
  execFileSync('docker', [...COMPOSE, ...argumentos], { cwd: RAIZ, stdio: 'inherit' });
}

function lerDoCompose(...argumentos: string[]): string {
  return execFileSync('docker', [...COMPOSE, ...argumentos], { cwd: RAIZ, encoding: 'utf8' }).trim();
}

function enderecoPublicado(servico: string, porta: number): string {
  return lerDoCompose('port', servico, String(porta));
}

async function exigirPortasLivres(portas: number[]) {
  for (const porta of portas) {
    if ((await responde('127.0.0.1', porta)) || (await responde('::1', porta))) {
      throw new Error(
        `A porta ${porta} está ocupada, e os testes E2E precisam dela. Encerre o que a usa e rode de novo. ` +
          'Se for sobra de uma execução anterior: docker compose -p lostpets-e2e down --volumes',
      );
    }
  }
}

function responde(endereco: string, porta: number): Promise<boolean> {
  return new Promise((resolver) => {
    const conexao = connect({ host: endereco, port: porta });
    const concluir = (ocupada: boolean) => {
      conexao.destroy();
      resolver(ocupada);
    };
    conexao.setTimeout(3_000, () => concluir(false));
    conexao.once('connect', () => concluir(true));
    conexao.once('error', () => concluir(false));
  });
}
