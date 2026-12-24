'use server';

import { gravarAceite, type RespostaDoAceite } from '@/identidade/api';

/** Pedido pelo navegador. Quem valida a versão é a API. */
export async function aceitarTermos(versao: string): Promise<RespostaDoAceite> {
  return gravarAceite(versao);
}
