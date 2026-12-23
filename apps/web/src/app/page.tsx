import { connection } from 'next/server';
import { buscarLista } from '@/anuncios/api';
import { TelaLista } from '@/anuncios/componentes/tela-lista';

export default async function Pagina() {
  // Montada a cada visita, e nunca no build.
  await connection();
  return <TelaLista pagina={await buscarLista()} />;
}
