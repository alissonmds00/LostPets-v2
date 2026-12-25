import type { Tipo } from '@lost-pets/contracts';
import { FUNDO_DO_TIPO } from '@/anuncios/componentes/estilo-do-tipo';
import { ROTULO_DO_TIPO } from '@/anuncios/rotulos';
import { PASSOS, type Passo } from '../tipos';

interface Props {
  passo: Passo;
  /** Sem ele, a faixa é neutra: a cor nunca aparece sem a palavra. */
  tipo?: Tipo;
  editando?: boolean;
}

/** A faixa do cartaz que está sendo montado: o tipo à esquerda e, no lugar do tempo, o passo. */
export function FaixaDoPasso({ passo, tipo, editando }: Props) {
  const numero = PASSOS.indexOf(passo) + 1;
  return (
    <div className="mx-auto max-w-pagina md:px-10">
      <div className={`flex min-h-12.5 items-center justify-between gap-3 px-4 py-2.5 ${tipo ? FUNDO_DO_TIPO[tipo] : 'bg-superficie'}`}>
        {tipo ? (
          <p className="letra-cartaz text-faixa uppercase">{ROTULO_DO_TIPO[tipo]}</p>
        ) : (
          <p className="letra-cartaz text-titulo-cartao">{editando ? 'Editar anúncio' : 'Novo anúncio'}</p>
        )}
        <p className="shrink-0 font-bold">{editando ? (tipo ? 'Editando' : '') : `Passo ${numero} de ${PASSOS.length}`}</p>
      </div>
      {!editando && (
        <div aria-hidden className="mt-0.5 flex gap-0.5">
          {PASSOS.map((nome, i) => (
            <span key={nome} className={`h-1.5 flex-1 ${i < numero ? 'bg-tinta' : 'bg-linha'}`} />
          ))}
        </div>
      )}
    </div>
  );
}
