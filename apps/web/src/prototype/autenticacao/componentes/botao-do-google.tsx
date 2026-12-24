'use client';

const TEMA = {
  escuro: 'border-google-contorno bg-google-fundo text-google-texto hover:bg-tinta-suave',
  claro: 'border-google-claro-contorno bg-google-claro-fundo text-google-claro-texto hover:bg-superficie',
} as const;

interface Props {
  onClick: () => void;
  /** Escuro quando é a ação principal da tela; claro quando já existe outra. */
  tema?: keyof typeof TEMA;
  andamento?: boolean;
  bloqueado?: boolean;
}

/**
 * Temas oficiais do Google (fundo, contorno, texto e "G" padrão), na escala 1,2: 48 px de altura,
 * "G" de 24 px e folgas de 14,4 e 12 px.
 * https://developers.google.com/identity/branding-guidelines
 */
export function BotaoDoGoogle({ onClick, tema = 'escuro', andamento, bloqueado }: Props) {
  const parado = andamento || bloqueado;
  return (
    <>
      <span role="status" className="sr-only">
        {andamento && 'Abrindo o Google…'}
      </span>
      <button
        type="button"
        aria-disabled={parado || undefined}
        onClick={() => {
          if (!parado) onClick();
        }}
        className={`relative inline-flex min-h-12 w-full items-center justify-center gap-3 overflow-hidden rounded-controle border px-[0.9rem] text-corpo font-medium transition-colors duration-150 ease-saida aria-disabled:cursor-default ${
          parado ? 'border-superficie bg-superficie text-tinta-suave' : TEMA[tema]
        }`}
      >
        {/* Parado, o fundo deixa de ser o da marca, e por isso o "G" sai em vez de desbotar. */}
        {!parado && <LogotipoDoGoogle />}
        {andamento ? 'Abrindo o Google…' : 'Entrar com o Google'}
        {andamento && <span aria-hidden className="trilho-andamento absolute inset-x-0 bottom-0 h-1" />}
      </button>
    </>
  );
}

/** Cores fixas da marca: são a única exceção à regra do tipo, e não viram tokens. */
function LogotipoDoGoogle() {
  return (
    <svg aria-hidden viewBox="0 0 48 48" className="size-6 shrink-0">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}
