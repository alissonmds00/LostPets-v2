'use client';

import { useState, type ReactNode } from 'react';
import { BotaoDeAcao } from '@/identidade/componentes/botao-de-acao';
import { LINK_DE_TEXTO } from './estilos';

export type ResultadoDoCompartilhamento = 'compartilhado' | 'copiado' | 'falhou';

export interface PropsDoCompartilhar {
  /** Endereço completo do anúncio. */
  link: string;
  /** Abre o menu do aparelho ou, sem ele, copia o link. */
  compartilhar: () => Promise<ResultadoDoCompartilhamento>;
  /** Há outra ação principal na tela: vira link de texto, com estes outros links ao lado. */
  aoLado?: ReactNode;
}

/** Para o anunciante, em toda visita ao próprio anúncio (CA-53). */
export function Compartilhar({ link, compartilhar, aoLado }: PropsDoCompartilhar) {
  const [resultado, setResultado] = useState<ResultadoDoCompartilhamento>();
  const aoTocar = async () => setResultado(await compartilhar());
  return (
    <div className={aoLado ? undefined : 'space-y-4'}>
      {aoLado ? (
        <div className="flex flex-wrap gap-x-6">
          <button type="button" onClick={aoTocar} className={LINK_DE_TEXTO}>
            Compartilhar
          </button>
          {aoLado}
        </div>
      ) : (
        <BotaoDeAcao onClick={aoTocar}>Compartilhar</BotaoDeAcao>
      )}
      <div role="status" className={aoLado && resultado !== 'compartilhado' && resultado ? 'mt-2' : undefined}>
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
