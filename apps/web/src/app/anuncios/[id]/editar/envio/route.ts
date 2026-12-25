import type { NextRequest } from 'next/server';
import { repassarEnvio } from '@/publicacao/repassar-envio';

export async function PUT(pedido: NextRequest, { params }: RouteContext<'/anuncios/[id]/editar/envio'>) {
  // O id é o que o navegador escreveu: codificado, não vira outro caminho da API, que responde 404 ao malformado.
  return repassarEnvio(pedido, 'PUT', `/conta/anuncios/${encodeURIComponent((await params).id)}`);
}
