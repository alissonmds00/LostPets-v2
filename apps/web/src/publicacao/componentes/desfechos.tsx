import type { Desfecho, Tipo } from '@lost-pets/contracts';
import type { Ref } from 'react';
import { ROTULO_DO_DESFECHO } from '@/anuncios/rotulos';
import { AjudaEErro, descritoPor } from '@/identidade/componentes/partes-do-campo';

const OUTRO = 'Qualquer outro motivo. Você não precisa explicar.';

/** O que cada desfecho quer dizer naquele tipo. */
const SENTIDO: Record<Tipo, Partial<Record<Desfecho, string>>> = {
  perdido: { reencontrado: 'O pet voltou para casa.', outro: OUTRO },
  encontrado: { reencontrado: 'O pet voltou para o dono.', adotado: 'O pet ficou com uma nova família.', outro: OUTRO },
  doacao: { adotado: 'O pet foi adotado. Se é uma ninhada, todos os filhotes foram.', outro: OUTRO },
};

interface Props {
  tipo: Tipo;
  opcoes: readonly Desfecho[];
  valor: Desfecho | undefined;
  onEscolher: (valor: Desfecho) => void;
  erro?: string;
  parado: boolean;
  /** Recebe o foco quando falta a escolha. */
  primeira: Ref<HTMLInputElement>;
}

/** As `Opcoes` empilhadas da publicação, com o sentido de cada resposta sob o nome dela. */
export function Desfechos({ tipo, opcoes, valor, onEscolher, erro, parado, primeira }: Props) {
  return (
    <div
      role="radiogroup"
      aria-labelledby="desfecho-rotulo"
      aria-describedby={descritoPor('desfecho', { erro })}
      aria-invalid={Boolean(erro) || undefined}
      aria-disabled={parado || undefined}
    >
      <h2 id="desfecho-rotulo" className="text-titulo-cartao font-bold">
        O que aconteceu?
      </h2>
      <AjudaEErro id="desfecho" erro={erro} />
      <div className={`mt-3 flex flex-col gap-0.5 rounded-controle border-tinta bg-tinta ${erro ? 'border-4' : 'border-2'}`}>
        {opcoes.map((opcao, i) => (
          <label
            key={opcao}
            className={`flex min-h-12 items-start gap-3 bg-fundo px-4 py-2.5 transition-colors duration-150 ease-saida has-checked:bg-tinta has-checked:text-fundo has-focus-visible:outline-3 has-focus-visible:-outline-offset-6 has-focus-visible:outline-tinta has-checked:has-focus-visible:outline-fundo ${
              parado ? 'not-has-checked:text-tinta-suave' : 'cursor-pointer hover:bg-superficie'
            }`}
          >
            <input
              ref={i === 0 ? primeira : undefined}
              type="radio"
              name="desfecho"
              value={opcao}
              checked={valor === opcao}
              onChange={() => {
                if (!parado) onEscolher(opcao);
              }}
              aria-describedby={`desfecho-${opcao}`}
              aria-label={ROTULO_DO_DESFECHO[opcao]}
              className="sr-only"
            />
            <Marca marcada={valor === opcao} />
            <span className="min-w-0">
              <span className="block font-bold">{ROTULO_DO_DESFECHO[opcao]}</span>
              <span id={`desfecho-${opcao}`} className="block text-legenda font-normal text-pretty">
                {SENTIDO[tipo][opcao]}
              </span>
            </span>
          </label>
        ))}
      </div>
    </div>
  );
}

/** A escolha não depende só da inversão de cor. */
function Marca({ marcada }: { marcada: boolean }) {
  return (
    <svg aria-hidden viewBox="0 0 20 20" className="mt-1 size-5 shrink-0 fill-none stroke-current stroke-2">
      <circle cx="10" cy="10" r="8.5" />
      {marcada && <circle cx="10" cy="10" r="4" className="fill-current" />}
    </svg>
  );
}
