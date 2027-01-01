'use client';

import type { ItemDaFila, PedidoDeLiberacao } from '@lost-pets/contracts';
import { useEffect, useId, useRef, useState } from 'react';
import { botao } from '@/anuncios/componentes/botao';
import { DadosDoAnuncio } from '@/anuncios/componentes/dados-do-anuncio';
import { FUNDO_DO_TIPO } from '@/anuncios/componentes/estilo-do-tipo';
import { FotoCobrivel } from '@/anuncios/componentes/foto-coberta';
import { ROTULO_DO_TIPO } from '@/anuncios/rotulos';
import { BotaoDeAcao } from '@/identidade/componentes/botao-de-acao';
import { Comunicado } from '@/identidade/componentes/comunicado';

type Verificacao = ItemDaFila['fotos'][number]['verificacao'];

const MOTIVO: Record<ItemDaFila['motivo'], string> = {
  foto_retida: 'Foto retida',
  verificacao_atrasada: 'Verificação atrasada',
};

const RESULTADO: Record<Verificacao, string> = {
  aprovada: 'A verificação aprovou.',
  coberta: 'A verificação marcou para cobrir.',
  retida: 'A verificação reteve.',
  pendente: 'Ainda sem resultado.',
};

/** O que pode ter conteúdo sexual só aparece se o administrador quiser: a retida e a que ninguém conferiu. */
const COBERTA_NA_FILA: Partial<Record<Verificacao, { titulo: string; texto: string }>> = {
  retida: { titulo: 'Foto retida', texto: 'Pode ter conteúdo sexual ou de autolesão.' },
  pendente: { titulo: 'Foto não conferida', texto: 'A verificação não terminou, e a foto pode ter conteúdo impróprio.' },
};

const emLista = new Intl.ListFormat('pt-BR');

export const fotosCobertas = (n: number) =>
  n === 0 ? 'sem foto coberta' : n === 1 ? 'com 1 foto coberta' : `com ${n} fotos cobertas`;

function tempoDeEspera(desde: string, agora: Date): string {
  // O que veio em "Ver mais" pode ser mais novo que o `agora` da página.
  const minutos = Math.max(0, Math.floor((agora.getTime() - Date.parse(desde)) / 60_000));
  const [n, um, varios] =
    minutos < 60
      ? [minutos, 'minuto', 'minutos']
      : minutos < 1440
        ? [Math.floor(minutos / 60), 'hora', 'horas']
        : [Math.floor(minutos / 1440), 'dia', 'dias'];
  return `${n} ${n === 1 ? um : varios}`;
}

interface Props {
  item: ItemDaFila;
  agora: Date;
  aberto: boolean;
  onAbrir: () => void;
  onLiberar: (fotos: PedidoDeLiberacao['fotos']) => void;
  /** Uma decisão, deste ou de outro item, está em curso. */
  parado: boolean;
  /** A última decisão deste item não deu certo. */
  falhou: boolean;
}

/** Um só fica aberto por vez; os outros são uma linha, sem foto, para nada forte aparecer de surpresa. */
export function ItemDaFilaDoAdministrador({ item, agora, aberto, onAbrir, onLiberar, parado, falhou }: Props) {
  const { tipo, titulo, motivo, fotos } = item;
  const [vistas, setVistas] = useState<string[]>([]);
  /** Só o que o administrador mudou: o resto segue o resultado automático. */
  const [marcas, setMarcas] = useState<Record<string, boolean>>({});
  const efeito = useId();
  const cabeca = useRef<HTMLHeadingElement>(null);
  const espera = tempoDeEspera(item.emAnaliseDesde, agora);
  const estaCoberta = ({ id, verificacao }: ItemDaFila['fotos'][number]) => marcas[id] ?? verificacao === 'coberta';
  const estaVista = ({ id, verificacao }: ItemDaFila['fotos'][number]) =>
    !(verificacao in COBERTA_NA_FILA) || vistas.includes(id);
  const naoVistas = fotos.flatMap((foto, i) => (estaVista(foto) ? [] : [String(i + 1)]));

  // O botão some ao abrir: o foco vai para o título. O que já vem aberto não o recebe.
  const abriu = useRef(false);
  useEffect(() => {
    if (aberto && abriu.current) cabeca.current?.focus();
    abriu.current = false;
  }, [aberto]);

  if (!aberto) {
    return (
      <article className="grid gap-x-6 gap-y-3 border-b border-linha py-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
        <div className="min-w-0">
          <p className={`letra-cartaz mb-2 w-fit px-2 py-1 text-legenda uppercase ${FUNDO_DO_TIPO[tipo]}`}>
            {ROTULO_DO_TIPO[tipo]}
          </p>
          <h2 className="leading-snug font-bold wrap-anywhere lg:text-titulo-cartao">{titulo}</h2>
          <p className="mt-1 text-pretty">
            {MOTIVO[motivo]}, espera há {espera}
          </p>
        </div>
        <button
          type="button"
          aria-disabled={parado || undefined}
          onClick={() => {
            if (parado) return;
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
            {motivo === 'foto_retida'
              ? 'O anúncio fica fora do ar até você decidir ou o anunciante tirar a foto.'
              : 'O sistema continua tentando conferir as fotos. Você pode decidir antes.'}
          </p>
        </div>

        <ul
          aria-label="Fotos do anúncio"
          className={`mt-5 grid gap-x-6 gap-y-7 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:mt-0 lg:self-start ${fotos.length > 1 ? 'sm:grid-cols-2' : ''}`}
        >
          {fotos.map((foto, i) => (
            <li key={foto.id}>
              <div className="-mx-4 sm:mx-0">
                <FotoCobrivel
                  url={foto.url}
                  descricao={`Foto ${i + 1} de ${fotos.length}: ${titulo}`}
                  especie="outro"
                  {...COBERTA_NA_FILA[foto.verificacao]}
                  revelada={estaVista(foto)}
                  onRevelar={() => setVistas([...vistas, foto.id])}
                  numero={i + 1}
                />
              </div>
              <p className="mt-2">
                <strong className="font-bold">{i === 0 ? 'Foto 1, a principal.' : `Foto ${i + 1}.`}</strong>{' '}
                {RESULTADO[foto.verificacao]}
              </p>
              <label className="flex min-h-11 w-fit cursor-pointer items-center gap-3 font-bold has-aria-disabled:cursor-default has-aria-disabled:text-tinta-suave">
                <input
                  type="checkbox"
                  checked={estaCoberta(foto)}
                  aria-disabled={parado || undefined}
                  onChange={(evento) => !parado && setMarcas({ ...marcas, [foto.id]: evento.target.checked })}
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
                ['Local', `${item.bairro}, ${item.cidade}, ${item.uf}`],
                ['Ponto de referência', item.pontoDeReferencia],
              ]}
            />
          </div>

          <div className="mt-7 max-w-texto">
            {falhou && (
              <div className="mb-5">
                <Comunicado tipo="erro" titulo="Não foi possível liberar agora">
                  <p>
                    As suas marcações continuam aqui. Espere alguns segundos e tente de novo: se a decisão já tiver sido
                    gravada, ela não se repete.
                  </p>
                </Comunicado>
              </div>
            )}
            <p id={efeito} className="mb-4 text-pretty">
              Ao liberar, o anúncio vai ao ar na hora, {fotosCobertas(fotos.filter(estaCoberta).length)}.
              {naoVistas.length > 0 && (
                <strong className="font-bold">
                  {' '}
                  Você ainda não viu {naoVistas.length === 1 ? 'a foto' : 'as fotos'} {emLista.format(naoVistas)}.
                </strong>
              )}
            </p>
            <BotaoDeAcao
              onClick={() => onLiberar(fotos.map((foto) => ({ id: foto.id, coberta: estaCoberta(foto) })))}
              andamento={parado && 'Liberando o anúncio…'}
              aria-describedby={efeito}
            >
              {falhou ? 'Tentar de novo' : 'Liberar anúncio'}
            </BotaoDeAcao>
          </div>
        </div>
      </div>
    </article>
  );
}
