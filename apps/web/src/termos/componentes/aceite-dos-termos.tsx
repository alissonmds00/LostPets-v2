'use client';

import { useState } from 'react';
import { BotaoDeAcao } from '@/identidade/componentes/botao-de-acao';
import { Comunicado } from '@/identidade/componentes/comunicado';
import type { RespostaDoAceite } from '@/identidade/api';
import { aceitarTermos } from '../acoes';

interface Props {
  versao: string;
  /** Para onde ir conforme a resposta. Endereços do site, já conferidos. */
  destinos: Record<Exclude<RespostaDoAceite, 'falha'>, string>;
}

export function AceiteDosTermos({ versao, destinos }: Props) {
  const [estado, setEstado] = useState<'inicial' | 'gravando' | 'falhou'>('inicial');

  async function aceitar() {
    setEstado('gravando');
    // A chamada rejeita quando a conexão cai.
    const resposta = await aceitarTermos(versao).catch(() => 'falha' as const);
    if (resposta === 'falha') return setEstado('falhou');
    // Carga completa, com o andamento até ela chegar: nenhuma página guardada fica com o cabeçalho de antes do aceite,
    // e os termos novos podem estar em outro build. No lugar da atual, para "voltar" não cair aqui.
    window.location.replace(destinos[resposta]);
  }

  const falhou = estado === 'falhou';
  return (
    <div className="mt-6 space-y-4">
      {falhou && (
        <>
          <Comunicado tipo="erro" titulo="O seu aceite não foi gravado">
            <p>A falha é nossa ou da conexão, e nada mudou na sua conta. Espere alguns segundos e tente de novo.</p>
          </Comunicado>
          <p id="aceite">Ao tentar de novo, você aceita os termos e declara ter 18 anos ou mais.</p>
        </>
      )}
      <BotaoDeAcao
        onClick={aceitar}
        andamento={estado === 'gravando' && 'Gravando o aceite…'}
        aria-describedby={falhou ? 'aceite' : undefined}
      >
        {falhou ? 'Tentar de novo' : 'Aceito e tenho 18 anos ou mais'}
      </BotaoDeAcao>
    </div>
  );
}
