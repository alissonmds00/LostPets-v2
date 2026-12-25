'use client';

import { unstable_rethrow } from 'next/navigation';
import { useState, useTransition } from 'react';
import { BotaoDeAcao } from '@/identidade/componentes/botao-de-acao';
import { Comunicado } from '@/identidade/componentes/comunicado';
import type { RespostaDoAceite } from '@/identidade/api';
import { aceitarTermos, recusarTermos } from '../acoes';

interface Props {
  versao: string;
  /** Aceitou uma versão anterior. */
  jaAceitouAntes: boolean;
  /** Endereço do site, já conferido. */
  origem: string;
  /** Para onde ir conforme a resposta do aceite. Endereços do site, já conferidos. */
  destinos: Record<Exclude<RespostaDoAceite, 'falha'>, string>;
}

type Resposta = 'aceite' | 'recusa';

/** Aceitar ou não. A consequência da recusa fica escrita antes do botão: não há janela de confirmação. */
export function RespostaAosTermos({ versao, jaAceitouAntes, origem, destinos }: Props) {
  const [andamento, setAndamento] = useState<Resposta | null>(null);
  const [falha, setFalha] = useState<Resposta | null>(null);
  const [, iniciar] = useTransition();

  function comecar(resposta: Resposta) {
    setFalha(null);
    setAndamento(resposta);
  }

  function falhar(resposta: Resposta) {
    setAndamento(null);
    setFalha(resposta);
  }

  async function aceitar() {
    comecar('aceite');
    // A chamada rejeita quando a conexão cai.
    const resposta = await aceitarTermos(versao).catch(() => 'falha' as const);
    if (resposta === 'falha') return falhar('aceite');
    // Carga completa, com o andamento até ela chegar: nenhuma página guardada fica com o cabeçalho de antes do aceite,
    // e os termos novos podem estar em outro build. No lugar da atual, para "voltar" não cair aqui.
    window.location.replace(destinos[resposta]);
  }

  function recusar() {
    comecar('recusa');
    // Na transição, o redirecionamento da ação chega a quem navega.
    iniciar(async () => {
      try {
        await recusarTermos(origem);
      } catch (erro) {
        // O que não for do Next é a conexão que caiu.
        unstable_rethrow(erro);
      }
      falhar('recusa');
    });
  }

  return (
    <>
      <div className="mt-6 space-y-4">
        {falha === 'aceite' && (
          <>
            <NaoGravou titulo="O seu aceite não foi gravado" />
            <p id="aceite">Ao tentar de novo, você aceita os termos e declara ter 18 anos ou mais.</p>
          </>
        )}
        <BotaoDeAcao
          onClick={aceitar}
          andamento={andamento === 'aceite' && 'Gravando o aceite…'}
          bloqueado={andamento === 'recusa'}
          aria-describedby={falha === 'aceite' ? 'aceite' : undefined}
        >
          {falha === 'aceite' ? 'Tentar de novo' : 'Aceito e tenho 18 anos ou mais'}
        </BotaoDeAcao>
      </div>

      <section aria-labelledby="nao-aceito" className="mt-9 border-t border-linha pt-6">
        <h2 id="nao-aceito" className="font-bold">
          Se você não aceitar
        </h2>
        <p id="consequencia" className="mt-1 mb-4 text-pretty">
          {jaAceitouAntes
            ? 'Você sai da conta neste aparelho, e ela continua existindo. Dá para entrar e decidir depois.'
            : 'A sua conta é apagada na hora, com o seu nome e o seu e-mail. Não dá para desfazer, mas você pode criar outra depois.'}
        </p>
        {falha === 'recusa' && (
          <div className="mb-4">
            <NaoGravou titulo="A sua recusa não foi gravada" />
          </div>
        )}
        <BotaoDeAcao
          variante="secundario"
          onClick={recusar}
          andamento={andamento === 'recusa' && (jaAceitouAntes ? 'Saindo…' : 'Apagando a conta…')}
          bloqueado={andamento === 'aceite'}
          aria-describedby="consequencia"
        >
          {falha === 'recusa' ? 'Tentar de novo' : 'Não aceito'}
        </BotaoDeAcao>
      </section>
    </>
  );
}

function NaoGravou({ titulo }: { titulo: string }) {
  return (
    <Comunicado tipo="erro" titulo={titulo}>
      <p>A falha é nossa ou da conexão, e nada mudou na sua conta. Espere alguns segundos e tente de novo.</p>
    </Comunicado>
  );
}
