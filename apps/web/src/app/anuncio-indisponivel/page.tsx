import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { TITULO_INDISPONIVEL } from '@/anuncios/componentes/tela-indisponivel';

export const metadata: Metadata = { title: TITULO_INDISPONIVEL };

// Destino do `proxy.ts` para um id que não se decodifica: rota sem parâmetro, porque o Next.js responde 500
// ao montar o `[id]` a partir dele. Sem `connection()`, o build a geraria pronta.
export default async function Pagina() {
  await connection();
  notFound();
}
