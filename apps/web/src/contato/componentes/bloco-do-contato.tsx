'use client';

import type { ContatoLiberado, Tipo } from '@lost-pets/contracts';
import Link from 'next/link';
import { unstable_rethrow } from 'next/navigation';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { botao } from '@/anuncios/componentes/botao';
import { RAIZ, urlDoAnuncio } from '@/anuncios/rotas';
import { BotaoDeAcao } from '@/identidade/componentes/botao-de-acao';
import { Comunicado } from '@/identidade/componentes/comunicado';
import { MEUS_ANUNCIOS } from '@/publicacao/rotas';
import { pedirContato, type ResultadoDoPedido } from '../acoes';
import { ALERTA_A_QUEM_PEDE, enderecoDaConversa, mensagemDoWhatsapp, numeroNaTela, quandoPoderaPedir } from '../textos';
import { AlertaDeGolpe } from './alerta-de-golpe';
import { Bloco } from './bloco';

type Situacao = ResultadoDoPedido | { em: 'antes' } | { em: 'pedindo' };

interface Props {
  id: string;
  titulo: string;
  tipo: Tipo;
  jaPediu?: boolean;
}

const LARGURA = 'w-full whitespace-nowrap sm:w-auto lg:w-full xl:w-auto xl:flex-1';

/** Para quem entrou e não é o anunciante. O contato aparece no lugar do botão (CA-85). */
export function BlocoDoContato(props: Props) {
  const [situacao, setSituacao] = useState<Situacao>({ em: 'antes' });
  const pedindo = situacao.em === 'pedindo';

  async function aoPedir() {
    setSituacao({ em: 'pedindo' });
    try {
      setSituacao(await pedirContato(props.id));
    } catch (erro) {
      // O `redirect` da ação chega como erro, e é do Next. O resto é a conexão que caiu: repetir é seguro (CA-89).
      unstable_rethrow(erro);
      setSituacao({ em: 'falha' });
    }
  }

  if (situacao.em === 'liberado') {
    return (
      <Bloco>
        <Liberado {...props} contato={situacao.contato} />
      </Bloco>
    );
  }

  if (situacao.em === 'fora-do-ar') {
    return (
      <Bloco>
        <Focavel>
          <p className="mt-2 font-bold text-pretty">Este anúncio saiu do ar.</p>
          <p className="mt-2 text-pretty">O contato dele não está mais disponível.</p>
        </Focavel>
        <Link href={RAIZ} className={`${botao.principal} mt-5 w-full sm:w-auto`}>
          Ver todos os anúncios
        </Link>
      </Bloco>
    );
  }

  // Só se o detalhe não soube que o anúncio é desta conta: tentar de novo não adiantaria.
  if (situacao.em === 'proprio') {
    return (
      <Bloco>
        <Focavel>
          <p className="mt-2 font-bold text-pretty">Este anúncio é seu.</p>
          <p className="mt-2 text-pretty">O seu contato não aparece nele: só quem tem conta pode pedi-lo.</p>
        </Focavel>
        <Link href={MEUS_ANUNCIOS} className={`${botao.principal} mt-5 w-full sm:w-auto`}>
          Ver meus anúncios
        </Link>
      </Bloco>
    );
  }

  if (situacao.em === 'limite') {
    const { em24Horas, em30Dias } = situacao.limite;
    return (
      <Bloco>
        <Focavel>
          <p className="mt-2 font-bold text-pretty">
            Você poderá pedir outro contato {quandoPoderaPedir(situacao.proximaVaga, new Date())}.
          </p>
          <p className="mt-2 text-pretty">
            Cada conta pede o contato de até {em24Horas} anúncios em 24 horas e de até {em30Dias} em 30 dias.
          </p>
          <p className="mt-2 text-pretty">Os que você já pediu continuam disponíveis enquanto os anúncios estiverem no ar.</p>
        </Focavel>
      </Bloco>
    );
  }

  const falhou = situacao.em === 'falha';
  return (
    <Bloco>
      {falhou ? (
        <div className="mt-4">
          <Comunicado tipo="erro" titulo="Não foi possível mostrar o contato agora">
            <p>A falha é nossa ou da conexão. Espere alguns segundos e tente de novo: isso não gasta outro pedido.</p>
          </Comunicado>
        </div>
      ) : (
        <div id="antes-de-pedir" className="mt-2 space-y-2 text-pretty">
          {props.jaPediu ? (
            <p>Você já pediu este contato. Rever não gasta outro pedido.</p>
          ) : (
            <>
              <p>O nome e o WhatsApp aparecem aqui, na hora.</p>
              <p>Quem anunciou verá o seu primeiro nome e a data do pedido.</p>
            </>
          )}
        </div>
      )}
      <div className="mt-5">
        <BotaoDeAcao
          onClick={aoPedir}
          andamento={pedindo && 'Buscando o contato…'}
          aria-describedby={falhou ? undefined : 'antes-de-pedir'}
        >
          {falhou ? 'Tentar de novo' : props.jaPediu ? 'Rever contato' : 'Ver contato'}
        </BotaoDeAcao>
      </div>
    </Bloco>
  );
}

function Liberado({ id, titulo, tipo, contato }: Props & { contato: ContatoLiberado }) {
  const [copia, setCopia] = useState<'copiado' | 'falhou'>();
  const numero = numeroNaTela(contato.whatsapp);
  // Só existe depois de um toque, então já há endereço.
  const link = new URL(urlDoAnuncio(id), window.location.origin).href;

  async function copiar() {
    try {
      // Fora de HTTPS e de localhost não há área de transferência, e o acesso lança.
      await navigator.clipboard.writeText(numero);
      setCopia('copiado');
    } catch {
      setCopia('falhou');
    }
  }

  return (
    <>
      <Focavel>
        <p className="mt-3 font-bold wrap-anywhere">{contato.nome}</p>
        {/* Um toque seleciona o número inteiro: é a saída de quem não consegue copiar pelo botão. */}
        <p className="letra-cartaz mt-0.5 text-titulo whitespace-nowrap tabular-nums select-all">{numero}</p>
        <div className="mt-4">
          <AlertaDeGolpe {...ALERTA_A_QUEM_PEDE[tipo]} />
        </div>
      </Focavel>
      <div className="mt-5 flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
        {/* Em outra aba, para o anúncio continuar aberto no computador. No celular, abre o aplicativo. */}
        <a
          href={enderecoDaConversa(contato.whatsapp, mensagemDoWhatsapp(titulo, link))}
          target="_blank"
          rel="noopener noreferrer"
          className={`${botao.principal} ${LARGURA}`}
        >
          Abrir no WhatsApp<span className="sr-only"> (abre em outra aba)</span>
        </a>
        <button type="button" onClick={copiar} className={`${botao.secundario} ${LARGURA}`}>
          Copiar número
        </button>
      </div>
      <div role="status" className={copia && 'mt-3'}>
        {copia === 'copiado' && <p className="font-bold">Número copiado.</p>}
        {copia === 'falhou' && (
          <>
            <p className="font-bold">O número não foi copiado.</p>
            <p>Toque nele, aqui em cima, para selecionar e copiar.</p>
          </>
        )}
      </div>
    </>
  );
}

/** O resultado do pedido, anunciado inteiro. Recebe o foco, porque o botão usado saiu da tela. */
function Focavel({ children }: { children: ReactNode }) {
  const caixa = useRef<HTMLDivElement>(null);
  useEffect(() => caixa.current?.focus(), []);
  return (
    <div ref={caixa} role="status" tabIndex={-1} className="focus:shadow-none focus:outline-none">
      {children}
    </div>
  );
}
