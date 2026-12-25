import type { NextRequest } from 'next/server';
import { repassarEnvio } from '@/publicacao/repassar-envio';

export const POST = (pedido: NextRequest) => repassarEnvio(pedido, 'POST', '/anuncios');
