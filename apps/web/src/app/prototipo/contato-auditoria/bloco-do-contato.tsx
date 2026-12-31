'use client';

import type { Tipo } from '@lost-pets/contracts';
import Link from 'next/link';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { botao } from '@/anuncios/componentes/botao';
import { BotaoDeAcao } from '@/identidade/componentes/botao-de-acao';
import { Comunicado } from '@/identidade/componentes/comunicado';
import { AlertaDeGolpe } from './alerta-de-golpe';
import type { Contato } from './dados';
import { ALERTA_A_QUEM_PEDE, numeroNaTela } from './textos';

export type RespostaDoPedido =
  | { em: 'liberado'; contato: Contato }
  /** `quando` já escrito: "hoje, às 18h40". */
  | { em: 'limite'; quando: string }
  | { em: 'falha' }
  | { em: 'fora-do-ar' };

export type SituacaoDoContato = RespostaDoPedido | { em: 'antes' } | { em: 'pedindo' };
export type Copia = 'copiado' | 'falhou';

interface Props {
  tipo: Tipo;
  /** Sem essa informação, o botão diz "Ver contato", que serve aos dois casos (CA-88). */
  jaPediu?: boolean;
  /** Pede ou revê: é a mesma operação. */
  pedir: () => Promise<RespostaDoPedido>;
  copiar: (numero: string) => Promise<Copia>;
  /** Endereço da conversa, com a mensagem pronta. */
  conversaCom: (contato: Contato) => string;
  hrefDaLista: string;
  /** Para as capturas. */
  inicio?: SituacaoDoContato;
  copiaInicial?: Copia;
}

const LARGURA = 'w-full whitespace-nowrap sm:w-auto lg:w-full xl:w-auto xl:flex-1';

/** Para quem entrou e não é o anunciante. O contato aparece no lugar do botão (CA-85). */
export function BlocoDoContato(props: Props) {
  const { jaPediu, pedir, hrefDaLista, inicio = { em: 'antes' } } = props;
  const [situacao, setSituacao] = useState<SituacaoDoContato>(inicio);
  const pedindo = situacao.em === 'pedindo';

  async function aoPedir() {
    setSituacao({ em: 'pedindo' });
    // A chamada rejeita quando a conexão cai: vale como falha, e repetir não gasta outro pedido (CA-89).
    setSituacao(await pedir().catch(() => ({ em: 'falha' as const })));
  }

  // O botão usado saiu da tela: o foco vai para o que entrou no lugar. Só depois de um pedido, nunca ao abrir a página.
  const focar = situacao !== inicio;

  switch (situacao.em) {
    case 'liberado':
      return (
        <Bloco>
          <ContatoLiberado {...props} contato={situacao.contato} focar={focar} />
        </Bloco>
      );
    case 'limite':
      return (
        <Bloco>
          <Focavel focar={focar}>
            <p className="mt-2 font-bold text-pretty">Você poderá pedir outro contato {situacao.quando}.</p>
            <p className="mt-2 text-pretty">
              Cada conta pede o contato de até 5 anúncios em 24 horas e de até 20 em 30 dias.
            </p>
            <p className="mt-2 text-pretty">Os que você já pediu continuam disponíveis enquanto os anúncios estiverem no ar.</p>
          </Focavel>
        </Bloco>
      );
    case 'fora-do-ar':
      return (
        <Bloco>
          <Focavel focar={focar}>
            <p className="mt-2 font-bold text-pretty">Este anúncio saiu do ar.</p>
            <p className="mt-2 text-pretty">O contato dele não está mais disponível.</p>
          </Focavel>
          <Link href={hrefDaLista} className={`${botao.principal} mt-5 w-full sm:w-auto`}>
            Ver todos os anúncios
          </Link>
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
          {jaPediu ? (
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
          {falhou ? 'Tentar de novo' : jaPediu ? 'Rever contato' : 'Ver contato'}
        </BotaoDeAcao>
      </div>
    </Bloco>
  );
}

function ContatoLiberado({
  tipo,
  contato,
  copiar,
  conversaCom,
  focar,
  copiaInicial,
}: Props & { contato: Contato; focar: boolean }) {
  const [copia, setCopia] = useState(copiaInicial);
  const numero = numeroNaTela(contato.whatsapp);
  return (
    <>
      <Focavel focar={focar}>
        <p className="mt-3 font-bold wrap-anywhere">{contato.nome}</p>
        {/* Um toque seleciona o número inteiro: é a saída de quem não consegue copiar pelo botão. */}
        <p className="letra-cartaz mt-0.5 text-titulo whitespace-nowrap tabular-nums select-all">{numero}</p>
        <div className="mt-4">
          <AlertaDeGolpe {...ALERTA_A_QUEM_PEDE[tipo]} />
        </div>
      </Focavel>
      <div className="mt-5 flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
        {/* Em outra aba, para o anúncio continuar aberto no computador. No celular, abre o aplicativo. */}
        <a href={conversaCom(contato)} target="_blank" rel="noopener noreferrer" className={`${botao.principal} ${LARGURA}`}>
          Abrir no WhatsApp<span className="sr-only"> (abre em outra aba)</span>
        </a>
        <button type="button" onClick={async () => setCopia(await copiar(numero))} className={`${botao.secundario} ${LARGURA}`}>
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

/** Para quem não entrou. Não muda com a feature: está aqui para o protótipo ficar completo (CA-86). */
export function ContatoParaVisitante({ hrefDeEntrar }: { hrefDeEntrar: string }) {
  return (
    <Bloco>
      <p className="mt-2">Entre na sua conta para pedir o contato.</p>
      <p className="mt-2">Assim, o contato de quem anunciou não fica exposto a qualquer pessoa.</p>
      <Link href={hrefDeEntrar} className={`${botao.principal} mt-5 w-full sm:w-auto sm:min-w-52`}>
        Entrar
      </Link>
    </Bloco>
  );
}

function Bloco({ children }: { children: ReactNode }) {
  return (
    <section aria-labelledby="contato" className="mt-8 bg-superficie p-5">
      <h2 id="contato" className="text-titulo-cartao font-bold">
        Contato do anunciante
      </h2>
      {children}
    </section>
  );
}

/** O resultado do pedido, anunciado inteiro. Recebe o foco, como o `comunicado` que toma o lugar de um botão. */
function Focavel({ focar, children }: { focar: boolean; children: ReactNode }) {
  const caixa = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (focar) caixa.current?.focus();
  }, [focar]);
  return (
    <div ref={caixa} role="status" tabIndex={-1} className="focus:shadow-none focus:outline-none">
      {children}
    </div>
  );
}
