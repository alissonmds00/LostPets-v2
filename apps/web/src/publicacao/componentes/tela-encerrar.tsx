import { DESFECHOS_DO_TIPO } from '@lost-pets/contracts';
import type { AnuncioAEncerrar } from '@/anuncios/api-proprio';
import { Moldura } from '@/anuncios/componentes/moldura';
import { cidadeComUf } from '@/anuncios/rotulos';
import { PaginaEmDuasPartes } from '@/identidade/componentes/pagina-em-duas-partes';
import { CartazPequeno } from './cartaz-pequeno';
import { Encerrar } from './encerrar';

export function TelaEncerrar({ anuncio }: { anuncio: AnuncioAEncerrar }) {
  const { id, tipo, titulo, estado, fotos } = anuncio;
  return (
    <Moldura>
      <PaginaEmDuasPartes
        titulo="Encerrar anúncio"
        introducao={
          <div className="grid grid-cols-[7rem_minmax(0,1fr)] gap-x-4 md:grid-cols-[10rem_minmax(0,1fr)] md:gap-x-6">
            <CartazPequeno tipo={tipo} foto={fotos[0]?.url} />
            <div className="min-w-0">
              <p className="leading-snug font-bold wrap-anywhere">{titulo}</p>
              <p className="mt-1 text-legenda wrap-break-word text-tinta-suave">{cidadeComUf(anuncio)}</p>
            </div>
          </div>
        }
      >
        <Encerrar anuncio={{ id, tipo, titulo, estado }} opcoes={DESFECHOS_DO_TIPO[tipo]} />
      </PaginaEmDuasPartes>
    </Moldura>
  );
}
