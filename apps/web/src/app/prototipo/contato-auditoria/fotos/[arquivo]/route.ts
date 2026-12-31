import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

// Descartável: serve as ilustrações do seed direto do repositório, para o protótipo abrir sem Docker.
const PASTA = resolve(process.cwd(), '../api/src/seed/fotos');

export async function GET(_: Request, { params }: { params: Promise<{ arquivo: string }> }) {
  const { arquivo } = await params;
  if (!/^[a-z]+-\d\.jpg$/.test(arquivo)) return new Response(null, { status: 404 });
  try {
    return new Response(new Uint8Array(await readFile(resolve(PASTA, arquivo))), { headers: { 'content-type': 'image/jpeg' } });
  } catch {
    return new Response(null, { status: 404 });
  }
}
