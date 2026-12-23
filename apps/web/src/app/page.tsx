import { tipoSchema } from '@lost-pets/contracts';
import { connection } from 'next/server';
import { buscarLista } from '@/anuncios/api';
import { TelaLista } from '@/anuncios/componentes/tela-lista';

export default async function Pagina({ searchParams }: PageProps<'/'>) {
  // Montada a cada visita, e nunca no build.
  await connection();
  const consulta = await searchParams;
  // Repetido na URL, vale o primeiro.
  const primeiro = (valor?: string | string[]) => (Array.isArray(valor) ? valor[0] : valor);
  const cursor = primeiro(consulta.cursor);
  // Tipo que não existe não filtra.
  const tipo = tipoSchema.safeParse(primeiro(consulta.tipo)).data;
  return <TelaLista pagina={await buscarLista({ tipo, cursor })} tipo={tipo} cursor={cursor} />;
}
