'use client';

import { useEffect, useRef, useState } from 'react';
import { botao } from '@/anuncios/componentes/botao';
import { Seta } from '@/anuncios/componentes/seta';
import { Comunicado } from '@/identidade/componentes/comunicado';
import { Icone } from '@/identidade/componentes/icone';
import { MAXIMO_DE_FOTOS, tamanhoPorExtenso } from '../regras';
import type { FotoDoAnuncio, FotoRecusada, MotivoDaRecusa } from '../tipos';
import { LINK_DE_TEXTO } from './estilos';

const motivos = (tamanhoMaximo: number): Record<MotivoDaRecusa, string> => ({
  formato: 'não é um formato aceito. Escolha uma foto em JPEG, PNG ou WebP.',
  tamanho: `passa de ${tamanhoPorExtenso(tamanhoMaximo)} mesmo depois de reduzida. Escolha outra foto ou tire uma nova.`,
  ilegivel: 'não abriu. O arquivo pode estar incompleto: escolha outra foto.',
  excedente: `ficou de fora. O anúncio leva até ${MAXIMO_DE_FOTOS} fotos.`,
});

interface Props {
  fotos: FotoDoAnuncio[];
  emPreparo: number;
  recusadas: FotoRecusada[];
  /** De cada foto já reduzida, em bytes. */
  tamanhoMaximo: number;
  erro?: string;
  onAdicionar: (origem: 'camera' | 'galeria') => void;
  onMudar: (fotos: FotoDoAnuncio[]) => void;
}

export const fotosEmPreparo = (n: number) => (n === 1 ? 'Preparando 1 foto…' : `Preparando ${n} fotos…`);

export function FotosRecusadas({ recusadas, tamanhoMaximo }: { recusadas: FotoRecusada[]; tamanhoMaximo: number }) {
  const motivo = motivos(tamanhoMaximo);
  return (
    <Comunicado tipo="erro" titulo={recusadas.length === 1 ? '1 foto não entrou' : `${recusadas.length} fotos não entraram`}>
      <ul className="space-y-2">
        {recusadas.map(({ arquivo, motivo: qual }, i) => (
          // O nome se repete: a câmera dá o mesmo a todas.
          <li key={i} className="wrap-anywhere">
            <strong className="font-bold">{arquivo}</strong> {motivo[qual]}
          </li>
        ))}
      </ul>
    </Comunicado>
  );
}

/** De 1 a 5 fotos. A primeira é grande porque é a que aparece na lista; a ordem muda por botões, sem arrastar. */
export function EscolhaDasFotos(props: Props) {
  const { fotos, emPreparo, recusadas, erro, onAdicionar, onMudar } = props;
  const [aviso, setAviso] = useState('');
  const lista = useRef<HTMLUListElement>(null);
  const focarEm = useRef<string | null>(null);
  const total = fotos.length;
  const vagas = MAXIMO_DE_FOTOS - total - emPreparo;

  // O botão usado pode ter deixado de existir: o foco segue a foto.
  useEffect(() => {
    if (!focarEm.current) return;
    lista.current?.querySelector<HTMLElement>(`[data-foto="${focarEm.current}"]`)?.focus();
    focarEm.current = null;
  }, [fotos]);

  function mover(de: number, para: number) {
    if (para < 0 || para >= total) return;
    const novas = [...fotos];
    const [foto] = novas.splice(de, 1);
    novas.splice(para, 0, foto!);
    setAviso(para === 0 ? 'Agora esta é a foto principal.' : `Agora esta é a foto ${para + 1} de ${total}.`);
    onMudar(novas);
  }

  function tornarPrincipal(indice: number) {
    focarEm.current = fotos[indice]!.id;
    mover(indice, 0);
  }

  function remover(indice: number) {
    const novas = fotos.filter((_, i) => i !== indice);
    focarEm.current = novas[Math.min(indice, novas.length - 1)]?.id ?? null;
    setAviso(`Foto ${indice + 1} removida.`);
    onMudar(novas);
  }

  return (
    <div className="space-y-5">
      <p role="status" className="sr-only">
        {aviso}
      </p>

      {recusadas.length > 0 && <FotosRecusadas recusadas={recusadas} tamanhoMaximo={props.tamanhoMaximo} />}

      {total + emPreparo > 0 && (
        <ul ref={lista} data-foco="fotos" tabIndex={-1} aria-label="Fotos do anúncio, na ordem" className="space-y-4">
          {fotos.map((foto, i) => (
            <li
              key={foto.id}
              data-foto={foto.id}
              tabIndex={-1}
              aria-label={i === 0 ? 'Foto principal' : `Foto ${i + 1}`}
              className={i === 0 ? '' : 'grid grid-cols-[7.5rem_minmax(0,1fr)] gap-x-3 border-t border-linha pt-4 sm:grid-cols-[10rem_minmax(0,1fr)]'}
            >
              <img src={foto.url} alt={`Foto ${i + 1} escolhida`} width={800} height={600} className="aspect-4/3 w-full bg-superficie object-cover" />
              <div className={i === 0 ? 'mt-1 flex flex-wrap items-center justify-between gap-x-3' : 'flex flex-col justify-between'}>
                <div className={i === 0 ? '' : 'flex min-h-11 items-center justify-between gap-2'}>
                  <p className="font-bold">
                    {i === 0 ? 'Foto principal' : `Foto ${i + 1}`}
                    {i === 0 && <span className="block text-legenda font-normal text-tinta-suave">É a que aparece na lista</span>}
                  </p>
                  {i > 0 && <Remover numero={i + 1} onClick={() => remover(i)} />}
                </div>
                <div className="flex items-center gap-2">
                  {total > 1 && (
                    <>
                      <Mover para="antes" numero={i + 1} parado={i === 0} onClick={() => mover(i, i - 1)} />
                      <Mover para="depois" numero={i + 1} parado={i === total - 1} onClick={() => mover(i, i + 1)} />
                    </>
                  )}
                  {i === 0 && <Remover numero={1} onClick={() => remover(0)} />}
                </div>
                {i > 0 && (
                  <button type="button" onClick={() => tornarPrincipal(i)} className={`${LINK_DE_TEXTO} self-start text-left text-legenda leading-tight`}>
                    Usar como principal
                    <span className="sr-only">, foto {i + 1}</span>
                  </button>
                )}
              </div>
            </li>
          ))}
          {emPreparo > 0 && (
            <li
              role="status"
              className="relative flex min-h-16 items-center overflow-hidden bg-superficie px-4 font-bold text-tinta-suave"
            >
              {fotosEmPreparo(emPreparo)}
              <span aria-hidden className="trilho-andamento absolute inset-x-0 bottom-0 h-1" />
            </li>
          )}
        </ul>
      )}

      <div role="group" aria-label="Adicionar fotos" aria-invalid={Boolean(erro) || undefined} aria-describedby={erro ? 'fotos-erro' : undefined}>
        {erro && (
          <p id="fotos-erro" className="mb-3 flex gap-2 font-bold">
            <Icone tipo="erro" />
            <span>{erro}</span>
          </p>
        )}
        {vagas > 0 ? (
          <div className="grid gap-3">
            {/* A câmera só faz sentido onde se segura o aparelho; no computador, o botão abriria os mesmos arquivos. */}
            <button type="button" onClick={() => onAdicionar('camera')} className={`${botao.secundario} pointer-fine:hidden`}>
              <Camera /> {total > 0 ? 'Tirar outra foto' : 'Tirar uma foto agora'}
            </button>
            <button type="button" onClick={() => onAdicionar('galeria')} className={botao.secundario}>
              <span className="pointer-fine:hidden">Escolher da galeria</span>
              <span className="hidden pointer-fine:inline">Escolher fotos do computador</span>
            </button>
            {total > 0 && (
              <p className="text-legenda text-tinta-suave">
                {vagas === 1 ? 'Cabe mais 1 foto.' : `Cabem mais ${vagas} fotos.`}
              </p>
            )}
          </div>
        ) : (
          <p className="text-pretty text-tinta-suave">
            O anúncio já tem {MAXIMO_DE_FOTOS} fotos, o máximo. Para pôr outra, remova uma delas.
          </p>
        )}
      </div>
    </div>
  );
}

function Mover({ para, numero, parado, onClick }: { para: 'antes' | 'depois'; numero: number; parado: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      // Continua no lugar no começo e no fim da lista, para o foco não se perder.
      aria-disabled={parado || undefined}
      onClick={onClick}
      aria-label={`Mover a foto ${numero} para ${para}`}
      className="inline-flex size-11 items-center justify-center rounded-controle border-2 border-tinta transition-colors duration-150 ease-saida hover:bg-superficie active:bg-linha aria-disabled:cursor-default aria-disabled:border-linha aria-disabled:bg-fundo aria-disabled:text-contorno"
    >
      <span className={para === 'antes' ? '-rotate-90' : 'rotate-90'}>
        <Seta />
      </span>
    </button>
  );
}

function Remover({ numero, onClick }: { numero: number; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className={LINK_DE_TEXTO}>
      Remover
      <span className="sr-only"> a foto {numero}</span>
    </button>
  );
}

function Camera() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-6 shrink-0 fill-none stroke-current stroke-2">
      <path d="M2 7h5l2-3h6l2 3h5v13H2z" />
      <circle cx="12" cy="13" r="4" />
    </svg>
  );
}
