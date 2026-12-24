const DESENHO = {
  erro: 'M12 6.5v7M12 16.2v1.6',
  confirmacao: 'm7 12.4 3.4 3.4L17 8.8',
  informacao: 'M12 10.8V18M12 6.4V8',
} as const;

export type TipoDeIcone = keyof typeof DESENHO;

/** Sinal em tinta cheia. A forma muda com o sentido, e o texto ao lado sempre o repete. */
export function Icone({ tipo }: { tipo: TipoDeIcone }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-6 shrink-0">
      {tipo === 'erro' ? (
        <path d="M12 .8 23.2 12 12 23.2.8 12z" className="fill-tinta" />
      ) : (
        <circle cx="12" cy="12" r="11" className="fill-tinta" />
      )}
      <path d={DESENHO[tipo]} className="fill-none stroke-fundo stroke-[2.4]" />
    </svg>
  );
}
