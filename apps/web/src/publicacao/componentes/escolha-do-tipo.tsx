import type { Tipo } from '@lost-pets/contracts';
import { FUNDO_DO_TIPO, LETRA_DO_TIPO } from '@/anuncios/componentes/estilo-do-tipo';
import { Seta } from '@/anuncios/componentes/seta';
import { ROTULO_DO_TIPO } from '@/anuncios/rotulos';

const FRASE: Record<Tipo, string> = {
  perdido: 'O meu pet sumiu',
  encontrado: 'Encontrei um pet',
  doacao: 'Quero doar um pet ou uma ninhada',
};

interface Props {
  tipo?: Tipo;
  onEscolher: (tipo: Tipo) => void;
}

/** Três cartazes. O toque já escolhe e avança: é a única pergunta do passo. */
export function EscolhaDoTipo({ tipo, onEscolher }: Props) {
  return (
    <ul className="grid gap-3">
      {(Object.keys(FRASE) as Tipo[]).map((opcao) => (
        <li key={opcao}>
          <button
            type="button"
            onClick={() => onEscolher(opcao)}
            aria-current={tipo === opcao || undefined}
            className={`group block w-full px-4 pt-3 pb-3 text-left ${FUNDO_DO_TIPO[opcao]}`}
          >
            <span className="@container block">
              <span
                className={`block w-max text-[min(19.8cqi,6rem)] leading-none font-extrabold whitespace-nowrap uppercase ${LETRA_DO_TIPO[opcao]}`}
              >
                {ROTULO_DO_TIPO[opcao]}
              </span>
            </span>
            <span className="mt-1.5 flex min-h-6 items-center justify-between gap-4 font-bold">
              <span className="group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4">{FRASE[opcao]}</span>
              <span className="flex shrink-0 items-center gap-2">
                {tipo === opcao && 'Escolhido'}
                <Seta />
              </span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
