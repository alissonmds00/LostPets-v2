'use client';

import { useState } from 'react';
import { BotaoDeAcao } from '@/identidade/componentes/botao-de-acao';

export type ResultadoDoCompartilhamento = 'compartilhado' | 'copiado' | 'falhou';

export interface PropsDoCompartilhar {
  /** Endereço completo do anúncio. */
  link: string;
  /** Abre o menu do aparelho ou, sem ele, copia o link. */
  compartilhar: () => Promise<ResultadoDoCompartilhamento>;
  resultadoInicial?: ResultadoDoCompartilhamento;
  /** Há outra ação principal ao lado. */
  secundario?: boolean;
}

/** Para o anunciante, em toda visita ao próprio anúncio (CA-53). */
export function Compartilhar({ link, compartilhar, resultadoInicial, secundario }: PropsDoCompartilhar) {
  const [resultado, setResultado] = useState(resultadoInicial);
  return (
    <div className="space-y-4">
      <BotaoDeAcao variante={secundario ? 'secundario' : 'principal'} onClick={async () => setResultado(await compartilhar())}>
        Compartilhar
      </BotaoDeAcao>
      <div role="status">
        {resultado === 'copiado' && <p className="font-bold">Link copiado. Cole na conversa ou no grupo.</p>}
        {resultado === 'falhou' && (
          <div>
            <p className="font-bold">O link não foi copiado. Copie daqui:</p>
            <p className="mt-1 select-all wrap-anywhere">{link}</p>
          </div>
        )}
      </div>
    </div>
  );
}
