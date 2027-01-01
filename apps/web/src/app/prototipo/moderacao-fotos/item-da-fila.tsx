'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { botao } from '@/anuncios/componentes/botao';
import { DadosDoAnuncio } from '@/anuncios/componentes/dados-do-anuncio';
import { FUNDO_DO_TIPO } from '@/anuncios/componentes/estilo-do-tipo';
import { ROTULO_DO_TIPO } from '@/anuncios/rotulos';
import { BotaoDeAcao } from '@/identidade/componentes/botao-de-acao';
import { Comunicado } from '@/identidade/componentes/comunicado';
import { Cancelar } from '@/perfil/componentes/cancelar';
import { AGORA, type ItemDaFila, type Resultado } from './dados';
import { FotoCobrivel } from './foto-coberta';

export type Decisao = 'liberar' | 'suspender';

export type Situacao =
  | { em: 'parado' }
  | { em: 'confirmando' }
  | { em: 'decidindo'; decisao: Decisao }
  | { em: 'falha'; decisao: Decisao }
  /** As fotos não são mais as que estavam na tela, e a decisão foi recusada (CA-105). */
  | { em: 'mudou' };

const MOTIVO = { retida: 'Foto retida', atrasada: 'Verificação atrasada' } as const;

const RESULTADO: Record<Resultado, string> = {
  aprovada: 'A verificação aprovou.',
  coberta: 'A verificação marcou para cobrir.',
  retida: 'A verificação reteve.',
  pendente: 'Ainda sem resultado.',
};

/** O que pode ter conteúdo sexual só aparece se o administrador quiser: a retida e a que ninguém conferiu. */
const COBERTA_NA_FILA: Partial<Record<Resultado, { titulo: string; texto: string }>> = {
  retida: { titulo: 'Foto retida', texto: 'Pode ter conteúdo sexual ou de autolesão.' },
  pendente: { titulo: 'Foto não conferida', texto: 'A verificação não terminou, e a foto pode ter conteúdo impróprio.' },
};

const emLista = new Intl.ListFormat('pt-BR');

function tempoDeEspera(desde: string): string {
  const minutos = Math.floor((AGORA.getTime() - Date.parse(desde)) / 60_000);
  const [n, um, varios] =
    minutos < 60 ? [minutos, 'minuto', 'minutos'] : minutos < 1440 ? [Math.floor(minutos / 60), 'hora', 'horas'] : [Math.floor(minutos / 1440), 'dia', 'dias'];
  return `${n} ${n === 1 ? um : varios}`;
}

const fotosCobertas = (n: number) => (n === 0 ? 'sem foto coberta' : n === 1 ? 'com 1 foto coberta' : `com ${n} fotos cobertas`);

interface Props {
  item: ItemDaFila;
  aberto: boolean;
  onAbrir: () => void;
  onDecidir: (decisao: Decisao, cobertura: string) => void;
  inicio?: Situacao;
}

/** Um anúncio da fila. Um só fica aberto por vez; os outros são uma linha, sem foto, para nada forte aparecer de surpresa. */
export function ItemDaFilaDoAdministrador({ item, aberto, onAbrir, onDecidir, inicio = { em: 'parado' } }: Props) {
  const { tipo, titulo, motivo, fotos } = item;
  const [situacao, setSituacao] = useState<Situacao>(inicio);
  const [cobrir, setCobrir] = useState(fotos.map(({ resultado }) => resultado === 'coberta'));
  const [vistas, setVistas] = useState(fotos.map(({ resultado }) => !(resultado in COBERTA_NA_FILA)));
  const cabeca = useRef<HTMLHeadingElement>(null);
  const suspender = useRef<HTMLDivElement>(null);
  const pergunta = useRef<HTMLHeadingElement>(null);
  const id = useId();

  const espera = tempoDeEspera(item.emAnaliseDesde);
  const decidindo = situacao.em === 'decidindo' ? situacao.decisao : undefined;
  const falhou = situacao.em === 'falha' ? situacao.decisao : undefined;
  const suspendendo = situacao.em === 'confirmando' || decidindo === 'suspender' || falhou === 'suspender';
  const cobertura = fotosCobertas(cobrir.filter(Boolean).length);
  const naoVistas = vistas.flatMap((vista, i) => (vista ? [] : [i + 1]));

  const trocar = (lista: boolean[], i: number, valor: boolean) => lista.map((antes, j) => (i === j ? valor : antes));

  function decidir(decisao: Decisao) {
    setSituacao({ em: 'decidindo', decisao });
    setTimeout(() => onDecidir(decisao, cobertura), 1200);
  }

  // A pergunta toma o lugar dos botões e recebe o foco; "Cancelar" o devolve.
  const perguntou = useRef(false);
  useEffect(() => {
    if (situacao.em === 'confirmando' && perguntou.current) pergunta.current?.focus();
    if (situacao.em === 'parado' && perguntou.current) {
      perguntou.current = false;
      suspender.current?.querySelector('button')?.focus();
    }
  }, [situacao.em]);

  const abriu = useRef(false);
  useEffect(() => {
    if (aberto && abriu.current) cabeca.current?.focus();
    abriu.current = false;
  }, [aberto]);

  if (!aberto) {
    return (
      <article className="grid gap-x-6 gap-y-3 border-b border-linha py-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
        <div className="min-w-0">
          <p className={`letra-cartaz mb-2 w-fit px-2 py-1 text-legenda uppercase ${FUNDO_DO_TIPO[tipo]}`}>{ROTULO_DO_TIPO[tipo]}</p>
          <h2 ref={cabeca} className="leading-snug font-bold wrap-anywhere lg:text-titulo-cartao">
            {titulo}
          </h2>
          <p className="mt-1 text-pretty">
            {MOTIVO[motivo]}, espera há {espera}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            abriu.current = true;
            onAbrir();
          }}
          className={`${botao.secundario} w-full sm:w-auto sm:min-w-40`}
        >
          Analisar<span className="sr-only"> {titulo}</span>
        </button>
      </article>
    );
  }

  return (
    <article className="border-b border-linha pb-10">
      <div className={`-mx-4 flex flex-wrap items-center justify-between gap-x-3 px-4 py-2.5 md:mx-0 ${FUNDO_DO_TIPO[tipo]}`}>
        <p className="letra-cartaz text-faixa uppercase">{ROTULO_DO_TIPO[tipo]}</p>
        <p className="font-bold">Espera há {espera}</p>
      </div>
      <div className="lg:grid lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:gap-x-12 lg:pt-6">
        <div className="pt-5 lg:col-start-2 lg:row-start-1 lg:pt-0">
          <h2 ref={cabeca} tabIndex={-1} className="letra-cartaz scroll-mt-20 text-titulo wrap-anywhere">
            {titulo}
          </h2>
          <p className="mt-3 text-pretty">
            <strong className="font-bold">{MOTIVO[motivo]}.</strong>{' '}
            {motivo === 'retida'
              ? 'O anúncio fica fora do ar até você decidir ou o anunciante tirar a foto.'
              : 'O sistema continua tentando conferir as fotos. Você pode decidir antes.'}
          </p>
          {situacao.em === 'mudou' && (
            <div className="mt-5">
              <Comunicado tipo="informacao" titulo="As fotos mudaram enquanto você analisava" focar>
                <p>A sua decisão não foi gravada. Estas são as fotos de agora: confira e decida de novo.</p>
              </Comunicado>
            </div>
          )}
        </div>

        <ul
          aria-label="Fotos do anúncio"
          className={`mt-5 grid gap-x-6 gap-y-7 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:mt-0 lg:self-start ${fotos.length > 1 ? 'sm:grid-cols-2' : ''}`}
        >
          {fotos.map(({ url, resultado }, i) => (
            <li key={url}>
              <div className="-mx-4 sm:mx-0">
                <FotoCobrivel
                  url={url}
                  descricao={`Foto ${i + 1} de ${fotos.length}: ${titulo}`}
                  especie="outro"
                  {...COBERTA_NA_FILA[resultado]}
                  revelada={vistas[i]!}
                  onRevelar={() => setVistas(trocar(vistas, i, true))}
                  numero={i + 1}
                />
              </div>
              <p className="mt-2">
                <strong className="font-bold">{i === 0 ? 'Foto 1, a principal.' : `Foto ${i + 1}.`}</strong> {RESULTADO[resultado]}
              </p>
              <label className="flex min-h-11 w-fit cursor-pointer items-center gap-3 font-bold has-aria-disabled:cursor-default has-aria-disabled:text-tinta-suave">
                <input
                  type="checkbox"
                  checked={cobrir[i]}
                  aria-disabled={Boolean(decidindo) || undefined}
                  onChange={(evento) => !decidindo && setCobrir(trocar(cobrir, i, evento.target.checked))}
                  className="size-6 shrink-0 accent-tinta"
                />
                <span>
                  Cobrir<span className="sr-only"> a foto {i + 1}</span> para o público
                </span>
              </label>
            </li>
          ))}
        </ul>

        <div className="mt-7 min-w-0 lg:col-start-2 lg:row-start-2 lg:mt-5">
          <p className="max-w-texto text-pretty wrap-anywhere whitespace-pre-line">{item.descricao}</p>
          <div className="mt-6">
            <DadosDoAnuncio
              linhas={[
                ['Nome', item.nome],
                ['Cor', item.cor],
                ['Local', item.local],
                ['Ponto de referência', item.pontoDeReferencia],
              ]}
            />
          </div>

          <div className="mt-7 max-w-texto">
            {falhou && (
              <div className="mb-5">
                <Comunicado tipo="erro" titulo={falhou === 'liberar' ? 'Não foi possível liberar agora' : 'Não foi possível suspender agora'}>
                  <p>
                    As suas marcações continuam aqui. Espere alguns segundos e tente de novo: se a decisão já tiver sido gravada,
                    ela não se repete.
                  </p>
                </Comunicado>
              </div>
            )}
            {suspendendo ? (
              <section aria-labelledby={`${id}-pergunta`} className="bg-superficie p-5">
                <h3 id={`${id}-pergunta`} ref={pergunta} tabIndex={-1} className="text-titulo-cartao font-bold">
                  Suspender este anúncio?
                </h3>
                <ul id={`${id}-consequencia`} className="mt-2 list-disc space-y-1 pl-5 text-pretty">
                  <li>Ele não vai ao ar, e o anunciante vê que foi retirado pela administração.</li>
                  <li>
                    <strong className="font-bold">Ainda não há volta:</strong> depois, nem você nem o anunciante conseguem
                    liberar, editar ou encerrar.
                  </li>
                </ul>
                <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:gap-5">
                  <BotaoDeAcao
                    onClick={() => decidir('suspender')}
                    andamento={decidindo === 'suspender' && 'Suspendendo o anúncio…'}
                    aria-describedby={`${id}-consequencia`}
                  >
                    {falhou ? 'Tentar de novo' : 'Suspender anúncio'}
                  </BotaoDeAcao>
                  <Cancelar
                    bloqueado={Boolean(decidindo)}
                    onClick={() => {
                      perguntou.current = true;
                      setSituacao({ em: 'parado' });
                    }}
                  />
                </div>
              </section>
            ) : (
              <>
                <p id={`${id}-efeito`} className="text-pretty">
                  Ao liberar, o anúncio vai ao ar na hora, {cobertura}.
                  {naoVistas.length > 0 && (
                    <strong className="font-bold"> Você ainda não viu {naoVistas.length === 1 ? `a foto ${naoVistas[0]}` : `as fotos ${emLista.format(naoVistas.map(String))}`}.</strong>
                  )}
                </p>
                <div ref={suspender} className="mt-4 flex flex-col-reverse gap-3 sm:flex-row-reverse sm:justify-end lg:flex-col-reverse xl:flex-row-reverse">
                  <BotaoDeAcao
                    variante="secundario"
                    bloqueado={Boolean(decidindo)}
                    onClick={() => {
                      perguntou.current = true;
                      setSituacao({ em: 'confirmando' });
                    }}
                  >
                    Suspender
                  </BotaoDeAcao>
                  <BotaoDeAcao
                    onClick={() => decidir('liberar')}
                    andamento={decidindo === 'liberar' && 'Liberando o anúncio…'}
                    aria-describedby={`${id}-efeito`}
                  >
                    {falhou ? 'Tentar de novo' : 'Liberar anúncio'}
                  </BotaoDeAcao>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
