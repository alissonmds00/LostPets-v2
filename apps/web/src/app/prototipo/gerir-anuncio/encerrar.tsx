'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { BotaoDeAcao } from '@/identidade/componentes/botao-de-acao';
import { Comunicado } from '@/identidade/componentes/comunicado';
import { PaginaEmDuasPartes } from '@/identidade/componentes/pagina-em-duas-partes';
import { Cancelar } from '@/perfil/componentes/cancelar';
import { CartazPequeno } from './cartaz-pequeno';
import { DESFECHOS_DO_TIPO, cidadeComUf, type Desfecho, type MeuAnuncio } from './dados';
import { Desfechos } from './desfechos';
import { irPara } from './rotas';

export type InicioDoEncerramento = 'sem-escolha' | 'gravando' | 'falha' | 'sem-confirmacao';

const SEM_ESCOLHA = 'Escolha o que aconteceu para encerrar.';

/** `inicio` abre a tela já em um dos estados, para as capturas. "Gravando" não termina. */
export function Encerrar({ anuncio, inicio }: { anuncio: MeuAnuncio; inicio?: InicioDoEncerramento }) {
  const router = useRouter();
  const opcoes = DESFECHOS_DO_TIPO[anuncio.tipo];
  const [desfecho, setDesfecho] = useState<Desfecho | undefined>(
    inicio && inicio !== 'sem-escolha' ? opcoes[0]![0] : undefined,
  );
  const [erro, setErro] = useState(inicio === 'sem-escolha' ? SEM_ESCOLHA : undefined);
  const [gravando, setGravando] = useState(inicio === 'gravando');
  const [falha, setFalha] = useState(inicio === 'falha' || inicio === 'sem-confirmacao' ? inicio : undefined);
  const primeira = useRef<HTMLInputElement>(null);

  // Como depois do toque em "Encerrar anúncio" sem escolha.
  useEffect(() => {
    if (inicio === 'sem-escolha') primeira.current?.focus();
  }, [inicio]);

  function encerrar(evento: FormEvent) {
    evento.preventDefault();
    if (gravando) return;
    if (!desfecho) {
      setErro(SEM_ESCOLHA);
      primeira.current?.focus();
      return;
    }
    setFalha(undefined);
    setGravando(true);
    setTimeout(() => router.push(irPara('confirmacao', { anuncio: anuncio.id, desfecho })), 900);
  }

  return (
    <PaginaEmDuasPartes
      titulo="Encerrar anúncio"
      introducao={
        <div className="grid grid-cols-[7rem_minmax(0,1fr)] gap-x-4 md:grid-cols-[10rem_minmax(0,1fr)] md:gap-x-6">
          <CartazPequeno tipo={anuncio.tipo} foto={anuncio.fotoPrincipal} />
          <div className="min-w-0">
            <p className="leading-snug font-bold wrap-anywhere">{anuncio.titulo}</p>
            <p className="mt-1 text-legenda wrap-break-word text-tinta-suave">
              {cidadeComUf(anuncio)}
            </p>
          </div>
        </div>
      }
    >
      <form noValidate onSubmit={encerrar} className="max-w-texto space-y-6">
        <Desfechos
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
              {anuncio.estado === 'ativo'
                ? 'O anúncio sai do ar na hora.'
                : 'O anúncio sai da análise e não vai mais ao ar.'}
            </li>
            <li>Não dá para desfazer nem mudar a resposta.</li>
            <li>A vaga usada no seu limite de anúncios não volta.</li>
          </ul>
        </div>
        {falha && <NaoEncerrou semConfirmacao={falha === 'sem-confirmacao'} />}
        <div className="flex flex-col gap-3 sm:flex-row sm:gap-5">
          <BotaoDeAcao type="submit" andamento={gravando && 'Encerrando o anúncio…'} aria-describedby="consequencia">
            {falha ? 'Tentar de novo' : 'Encerrar anúncio'}
          </BotaoDeAcao>
          <Cancelar
            bloqueado={gravando}
            onClick={() =>
              // Em análise, a página pública não existe.
              router.push(anuncio.estado === 'ativo' ? irPara('detalhe', { anuncio: anuncio.id }) : irPara('lista'))
            }
          />
        </div>
      </form>
    </PaginaEmDuasPartes>
  );
}

function NaoEncerrou({ semConfirmacao }: { semConfirmacao: boolean }) {
  return semConfirmacao ? (
    <Comunicado tipo="erro" titulo="Não recebemos a confirmação do encerramento">
      <p>
        A falha é nossa ou da conexão, e pode ser que o anúncio tenha sido encerrado assim mesmo. Tentar de novo é seguro:
        ele não é encerrado duas vezes.
      </p>
    </Comunicado>
  ) : (
    <Comunicado tipo="erro" titulo="Não foi possível encerrar agora">
      <p>
        O anúncio não mudou e a sua escolha continua marcada. A falha é nossa ou da conexão. Espere alguns segundos e tente
        de novo.
      </p>
    </Comunicado>
  );
}
