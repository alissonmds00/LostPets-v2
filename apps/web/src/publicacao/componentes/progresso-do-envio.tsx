/**
 * Ocupa o lugar do botão enquanto o envio corre: não há o que tocar duas vezes. O leitor de tela ouve o começo e
 * acompanha o resto pela barra, sem um aviso a cada ponto.
 */
export function ProgressoDoEnvio({ porcentagem, editando }: { porcentagem: number; editando: boolean }) {
  const enviado = porcentagem >= 100;
  return (
    <div>
      <p role="status" className="sr-only">
        {enviado ? (editando ? 'Salvando as alterações' : 'Publicando o anúncio') : 'Enviando o anúncio'}
      </p>
      <div className="relative flex min-h-12 items-center justify-between gap-4 overflow-hidden rounded-controle bg-superficie px-4 font-bold">
        <span>{enviado ? (editando ? 'Salvando…' : 'Publicando…') : 'Enviando…'}</span>
        <span className="tabular-nums">{porcentagem}%</span>
        <span
          role="progressbar"
          aria-label="Andamento do envio"
          aria-valuenow={porcentagem}
          aria-valuemin={0}
          aria-valuemax={100}
          className="absolute inset-x-0 bottom-0 h-1.5 bg-linha"
        >
          <span
            className="block h-full origin-left bg-tinta transition-transform duration-150 ease-saida"
            style={{ transform: `scaleX(${porcentagem / 100})` }}
          />
        </span>
      </div>
      <p className="mt-3 text-pretty text-tinta-suave">Não feche esta página. Com sinal fraco, pode levar até 1 minuto.</p>
    </div>
  );
}
