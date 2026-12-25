'use client';

import { unstable_rethrow } from 'next/navigation';
import { useState, useTransition } from 'react';
import { BotaoDeAcao } from '@/identidade/componentes/botao-de-acao';
import { Comunicado } from '@/identidade/componentes/comunicado';
import { sairDesteAparelho, sairDeTodosOsAparelhos } from '../acoes-de-saida';
import { useAcaoDaTela } from './edicao';
import { Secao } from './secao';

type Saida = 'daqui' | 'de-todos';

/** A consequência fica escrita acima de cada botão: não há janela de confirmação. */
export function SecaoSair() {
  const [andamento, setAndamento] = useState<Saida | null>(null);
  const [falha, setFalha] = useState<Saida | null>(null);
  const [, iniciar] = useTransition();
  const { ocupado, setEmCurso } = useAcaoDaTela();

  function sair(saida: Saida) {
    setFalha(null);
    setAndamento(saida);
    setEmCurso('sair');
    // Na transição, o redirecionamento da ação chega a quem navega.
    iniciar(async () => {
      try {
        await (saida === 'daqui' ? sairDesteAparelho() : sairDeTodosOsAparelhos());
      } catch (erro) {
        // O que não for do Next é a conexão que caiu.
        unstable_rethrow(erro);
      }
      setAndamento(null);
      setEmCurso(null);
      setFalha(saida);
    });
  }

  return (
    <Secao titulo="Sair da conta">
      <p id="saida-daqui">Ao sair daqui, a conta continua aberta nos outros aparelhos.</p>
      <div className="mt-4 space-y-4">
        {falha === 'daqui' && <NaoSaiu>A sua conta continua aberta neste aparelho.</NaoSaiu>}
        <BotaoDeAcao
          variante="secundario"
          onClick={() => sair('daqui')}
          andamento={andamento === 'daqui' && 'Saindo…'}
          bloqueado={ocupado}
          aria-describedby="saida-daqui"
        >
          {falha === 'daqui' ? 'Tentar de novo' : 'Sair'}
        </BotaoDeAcao>
      </div>
      <p id="saida-de-todos" className="mt-7 text-pretty">
        Perdeu um aparelho ou deixou a conta aberta em outro? Saia de todos de uma vez, inclusive deste.
      </p>
      <div className="mt-4 space-y-4">
        {falha === 'de-todos' && <NaoSaiu>A sua conta continua aberta em todos os aparelhos.</NaoSaiu>}
        <BotaoDeAcao
          variante="secundario"
          onClick={() => sair('de-todos')}
          andamento={andamento === 'de-todos' && 'Saindo de todos…'}
          bloqueado={ocupado}
          aria-describedby="saida-de-todos"
        >
          {falha === 'de-todos' ? 'Tentar de novo' : 'Sair de todos os aparelhos'}
        </BotaoDeAcao>
      </div>
    </Secao>
  );
}

function NaoSaiu({ children }: { children: string }) {
  return (
    <div className="max-w-formulario">
      <Comunicado tipo="erro" titulo="Não foi possível sair agora">
        <p>{children} Espere alguns segundos e tente de novo.</p>
      </Comunicado>
    </div>
  );
}
