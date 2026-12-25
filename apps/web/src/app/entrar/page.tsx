import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { buscarPropriaConta, urlDoLoginComGoogle } from '@/identidade/api';
import { avisoDe } from '@/identidade/avisos';
import { TelaEntrar } from '@/identidade/componentes/tela-entrar';
import { enderecoDeRetorno } from '@/identidade/endereco-de-retorno';

export const metadata: Metadata = { title: 'Entrar' };

export default async function Pagina({ searchParams }: PageProps<'/entrar'>) {
  await connection();
  const { origem, aviso } = await searchParams;
  const conta = await buscarPropriaConta();
  if (conta && conta !== 'falha') redirect(enderecoDeRetorno(primeiro(origem)));
  // Quem confere se a origem do login é do site é o retorno dele.
  return (
    <TelaEntrar
      urlDoGoogle={urlDoLoginComGoogle(primeiro(origem))}
      origem={primeiro(origem)}
      aviso={avisoDe(primeiro(aviso))}
    />
  );
}

/** Repetido na URL, vale o primeiro. */
const primeiro = (valor: string | string[] | undefined) => (Array.isArray(valor) ? valor[0] : valor);
