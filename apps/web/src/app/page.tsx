import { tipoSchema } from '@lost-pets/contracts';
import { connection } from 'next/server';
import { buscarLista, registrarFalha } from '@/anuncios/api';
import { TelaEnderecoInvalido, TelaFalhaDaLista, TelaLista } from '@/anuncios/componentes/tela-lista';

export default async function Pagina({ searchParams }: PageProps<'/'>) {
  // Montada a cada visita, e nunca no build.
  await connection();
  const consulta = await searchParams;
  // Repetido na URL, vale o primeiro.
  const primeiro = (valor?: string | string[]) => (Array.isArray(valor) ? valor[0] : valor);
  const cursor = primeiro(consulta.cursor);
  // O cursor quem valida é a API; o tipo é conferido aqui porque a tela depende dele.
  const tipo = tipoSchema.optional().safeParse(primeiro(consulta.tipo));
  if (!tipo.success) return <TelaEnderecoInvalido />;
  const pagina = await buscarLista({ tipo: tipo.data, cursor }).catch(registrarFalha);
  if (pagina === 'falha') return <TelaFalhaDaLista tipo={tipo.data} cursor={cursor} />;
  if (!pagina) return <TelaEnderecoInvalido />;
  return <TelaLista pagina={pagina} tipo={tipo.data} cursor={cursor} />;
}
