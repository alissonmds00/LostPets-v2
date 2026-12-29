// O ViaCEP falso da integração, apontado por `VIACEP_URL` em `criarAmbiente`.
import { once } from 'node:events';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { CEPS } from './tabela-de-ceps.js';

/** Fora da tabela, e o ViaCEP falso o conhece: Feira de Santana, BA. */
export const CEP_SO_DO_VIACEP = '44001999';
/** O que o ViaCEP falso responde para os CEPs que conhece. */
export const ENDERECO_DO_VIACEP = { rua: 'Praça Municipal', bairro: 'Comércio' } as const;

export type ModoDoViaCep =
  | 'responde'
  /** Corta a conexão. */
  | 'fora'
  /** Não responde antes dos 2 s (RNF-19). */
  | 'lento'
  | 'resposta-invalida'
  | 'cidade-fora-da-lista';

export interface ViaCepFalso {
  usar(modo: ModoDoViaCep): void;
  /** Quantos pedidos chegaram desde o começo do cenário. */
  chamadas(): number;
  /** Volta a `responde` e zera a conta. */
  reiniciar(): void;
}

const CONHECIDOS: { cep: string; uf: string; cidade: string }[] = [
  ...Object.values(CEPS),
  { cep: CEP_SO_DO_VIACEP, uf: 'BA', cidade: 'Feira de Santana' },
];

export async function criarViaCepFalso(): Promise<ViaCepFalso & { url: string; fechar(): Promise<void> }> {
  let modo: ModoDoViaCep = 'responde';
  let chamadas = 0;
  const servidor = createServer((pedido, resposta) => {
    chamadas++;
    if (modo === 'fora') return void pedido.socket.destroy();
    if (modo === 'lento') return;
    if (modo === 'resposta-invalida') return void resposta.end('<html></html>');
    const lugar = CONHECIDOS.find(({ cep }) => pedido.url === `/ws/${cep}/json/`);
    resposta.setHeader('content-type', 'application/json; charset=utf-8').end(
      JSON.stringify(
        lugar
          ? {
              logradouro: ENDERECO_DO_VIACEP.rua,
              bairro: ENDERECO_DO_VIACEP.bairro,
              localidade: modo === 'cidade-fora-da-lista' ? 'Cidade Inventada' : lugar.cidade,
              uf: lugar.uf,
            }
          : { erro: 'true' },
      ),
    );
  }).listen(0, '127.0.0.1');
  await once(servidor, 'listening');
  return {
    url: `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`,
    usar: (novo) => void (modo = novo),
    chamadas: () => chamadas,
    reiniciar() {
      modo = 'responde';
      chamadas = 0;
    },
    async fechar() {
      servidor.close();
      servidor.closeAllConnections();
    },
  };
}
