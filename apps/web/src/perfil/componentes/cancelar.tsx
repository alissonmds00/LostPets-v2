'use client';

export function Cancelar({ onClick, bloqueado }: { onClick: () => void; bloqueado?: boolean }) {
  return (
    <button
      type="button"
      aria-disabled={bloqueado || undefined}
      onClick={() => {
        if (!bloqueado) onClick();
      }}
      className="min-h-12 w-full px-2 font-bold underline underline-offset-4 hover:decoration-2 aria-disabled:cursor-default aria-disabled:text-tinta-suave aria-disabled:no-underline sm:w-auto"
    >
      Cancelar
    </button>
  );
}
