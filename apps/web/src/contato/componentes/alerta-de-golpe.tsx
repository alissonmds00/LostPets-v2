import { Icone } from '@/identidade/componentes/icone';
import type { Alerta } from '../textos';

/** O alerta do tipo do anúncio, entre dois traços e sem cor: amarelo e vermelho significam outra coisa. */
export function AlertaDeGolpe({ titulo, texto }: Alerta) {
  return (
    <div className="flex gap-3 border-y border-contorno py-4">
      <Icone tipo="informacao" />
      <div className="min-w-0">
        <p className="font-bold">{titulo}</p>
        <p className="mt-1 text-pretty">{texto}</p>
      </div>
    </div>
  );
}
