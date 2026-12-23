export function Seta({ paraTras = false }: { paraTras?: boolean }) {
  return (
    <svg aria-hidden viewBox="0 0 16 16" className={`size-4 fill-none stroke-current stroke-[2.5] ${paraTras ? 'rotate-180' : ''}`}>
      <path d="M2 8h11M8.5 3.5 13 8l-4.5 4.5" />
    </svg>
  );
}
