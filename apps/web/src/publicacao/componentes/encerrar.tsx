'use client';

import type { Desfecho } from '@lost-pets/contracts';
import { unstable_rethrow, useRouter } from 'next/navigation';
import { useEffect, useRef, useState, useTransition, type FormEvent } from 'react';
import type { AnuncioAEncerrar } from '@/anuncios/api-proprio';
import { urlDoAnuncio } from '@/anuncios/rotas';
import { BotaoDeAcao } from '@/identidade/componentes/botao-de-acao';
import { Comunicado } from '@/identidade/componentes/comunicado';
import { Cancelar } from '@/perfil/componentes/cancelar';
import { encerrarAnuncio } from '../acoes-do-encerramento';
import { marcarRecemEncerrado } from '../recem-gravado';
import { MEUS_ANUNCIOS } from '../rotas';
import { Desfechos } from './desfechos';

interface Props {
  anuncio: Pick<AnuncioAEncerrar, 'id' | 'tipo' | 'titulo' | 'estado'>;
  /** Vêm do servidor para o esquema Zod não ir para o navegador. */
  opcoes: readonly Desfecho[];
}

/** A pergunta, a consequência e o botão (CA-84). */
export function Encerrar({ anuncio: { id, tipo, titulo, estado }, opcoes }: Props) {
  const router = useRouter();
  const [desfecho, setDesfecho] = useState<Desfecho>();
  const [erro, setErro] = useState<string>();
  const [gravando, setGravando] = useState(false);
  const [falhou, setFalhou] = useState(false);
  // Fica até dar certo: uma falha comum depois não desfaz a dúvida de antes.
  const [semConfirmacao, setSemConfirmacao] = useState(false);
  const [, iniciar] = useTransition();
  const primeira = useRef<HTMLInputElement>(null);
  const recusado = useRef(false);

  // A tela que diz por que não encerrou toma o lugar desta: sem o foco, o leitor de tela não a anuncia.
  useEffect(
    () => () => {
      if (recusado.current) document.getElementById('conteudo')?.focus();
    },
    [],
  );

  function encerrar(evento: FormEvent) {
    evento.preventDefault();
    if (gravando) return;
    if (!desfecho) {
      setErro('Escolha o que aconteceu para encerrar.');
      return primeira.current?.focus();
    }
    setFalhou(false);
    setGravando(true);
    // Na transição, o redirecionamento da ação chega a quem navega.
    iniciar(async () => {
      let resposta: Awaited<ReturnType<typeof encerrarAnuncio>> = 'sem-resposta';
      try {
        resposta = await encerrarAnuncio(id, desfecho);
      } catch (excecao) {
        // O que não for do Next é a conexão que caiu.
        unstable_rethrow(excecao);
      }
      if (resposta === 'encerrado') {
        marcarRecemEncerrado({ titulo, desfecho });
        router.push(MEUS_ANUNCIOS);
        // Sem isto, "voltar" reabriria esta tela e o anúncio como eram antes.
        return router.refresh();
      }
      iniciar(() => {
        setGravando(false);
        // Lido de novo, o anúncio mostra a mesma tela de quem abre agora.
        if (resposta === 'recusado') {
          recusado.current = true;
          return router.refresh();
        }
        if (resposta === 'sem-resposta') setSemConfirmacao(true);
        setFalhou(true);
      });
    });
  }

  return (
    <form noValidate onSubmit={encerrar} className="max-w-texto space-y-6">
      <Desfechos
        tipo={tipo}
        opcoes={opcoes}
        valor={desfecho}
        onEscolher={(escolhido) => {
          setDesfecho(escolhido);
          setErro(undefined);
        }}
        erro={erro}
        parado={gravando}
        primeira={primeira}
      />
      <div id="consequencia">
        <p className="font-bold">Antes de encerrar</p>
        <ul className="mt-1 list-disc space-y-1 pl-5 text-pretty">
          <li>
            {estado === 'ativo' ? 'O anúncio sai do ar na hora.' : 'O anúncio sai da análise e não vai mais ao ar.'}
          </li>
          <li>Não dá para desfazer nem mudar a resposta.</li>
          <li>A vaga usada no seu limite de anúncios não volta.</li>
        </ul>
      </div>
      {falhou && (
        <Comunicado
          tipo="erro"
          titulo={semConfirmacao ? 'Não recebemos a confirmação do encerramento' : 'Não foi possível encerrar agora'}
        >
          <p>
            {semConfirmacao
              ? 'A falha é nossa ou da conexão, e pode ser que o anúncio tenha sido encerrado assim mesmo. Tentar de novo é seguro: ele não é encerrado duas vezes.'
              : 'O anúncio não mudou e a sua escolha continua marcada. A falha é nossa ou da conexão. Espere alguns segundos e tente de novo.'}
          </p>
        </Comunicado>
      )}
      <div className="flex flex-col gap-3 sm:flex-row sm:gap-5">
        <BotaoDeAcao type="submit" andamento={gravando && 'Encerrando o anúncio…'} aria-describedby="consequencia">
          {falhou ? 'Tentar de novo' : 'Encerrar anúncio'}
        </BotaoDeAcao>
        <Cancelar
          bloqueado={gravando}
          // Em análise, a página pública não existe.
          onClick={() => router.push(estado === 'ativo' ? urlDoAnuncio(id) : MEUS_ANUNCIOS)}
        />
      </div>
    </form>
  );
}
