import { AjudaEErro, descritoPor } from '@/identidade/componentes/partes-do-campo';

interface Props<T extends string> {
  id: string;
  rotulo: string;
  ajuda?: string;
  erro?: string;
  opcoes: [valor: T, nome: string][];
  valor: T | undefined;
  onEscolher: (valor: T) => void;
  /** Uma por linha, para respostas em frase. */
  empilhadas?: boolean;
}

/** Escolha única com as opções à vista. É a barra do filtro da lista, feita de botões de rádio. */
export function Opcoes<T extends string>({ id, rotulo, ajuda, erro, opcoes, valor, onEscolher, empilhadas }: Props<T>) {
  return (
    <div
      role="radiogroup"
      aria-labelledby={`${id}-rotulo`}
      aria-describedby={descritoPor(id, { ajuda, erro })}
      aria-invalid={Boolean(erro) || undefined}
    >
      <p id={`${id}-rotulo`} className="font-bold text-pretty">
        {rotulo}
      </p>
      <AjudaEErro id={id} ajuda={ajuda} erro={erro} />
      <div
        className={`mt-2 flex gap-0.5 rounded-controle bg-tinta ${empilhadas ? 'flex-col' : ''} ${
          erro ? 'border-4 border-tinta' : 'border-2 border-tinta'
        }`}
      >
        {opcoes.map(([opcao, nome]) => (
          <label
            key={opcao}
            className={`flex min-h-12 flex-auto cursor-pointer items-center gap-2 bg-fundo px-2 text-center font-bold transition-colors duration-150 ease-saida hover:bg-superficie has-checked:bg-tinta has-checked:text-fundo has-focus-visible:outline-3 has-focus-visible:-outline-offset-6 has-focus-visible:outline-tinta has-checked:has-focus-visible:outline-fundo ${
              empilhadas ? 'px-4' : 'justify-center text-legenda font-stretch-88% sm:text-corpo sm:font-stretch-100%'
            }`}
          >
            <input
              type="radio"
              name={id}
              value={opcao}
              checked={valor === opcao}
              onChange={() => onEscolher(opcao)}
              className="sr-only"
            />
            {empilhadas && <Marca marcada={valor === opcao} />}
            {nome}
          </label>
        ))}
      </div>
    </div>
  );
}

/** A escolha não depende só da inversão de cor. */
function Marca({ marcada }: { marcada: boolean }) {
  return (
    <svg aria-hidden viewBox="0 0 20 20" className="size-5 shrink-0 fill-none stroke-current stroke-2">
      <circle cx="10" cy="10" r="8.5" />
      {marcada && <circle cx="10" cy="10" r="4" className="fill-current" />}
    </svg>
  );
}
