import type { ItemDaFila } from '@lost-pets/contracts';
import Link from 'next/link';
import { botao } from '@/anuncios/componentes/botao';
import { Moldura } from '@/anuncios/componentes/moldura';
import { Recado } from '@/anuncios/componentes/recado';
import { RAIZ } from '@/anuncios/rotas';
import { Fila } from './fila';

export function TelaDaFila({ itens }: { itens: ItemDaFila[] }) {
  return (
    <Moldura>
      {itens.length === 0 ? (
        <FilaVazia />
      ) : (
        <div className="margem-pagina pt-5 lg:pt-14">
          <h1 className="letra-cartaz text-titulo lg:text-titulo-grande">Anúncios para decidir</h1>
          <p className="mt-3 max-w-texto text-pretty">
            O que espera há mais tempo vem primeiro. Nenhum deles aparece para o público.
          </p>
          <Fila itens={itens} agora={new Date()} />
        </div>
      )}
    </Moldura>
  );
}

function FilaVazia() {
  return (
    <div className="margem-pagina">
      <Recado
        titulo="Nenhum anúncio espera decisão"
        texto="Um anúncio aparece aqui quando a verificação retém uma foto ou fica 10 minutos sem resultado."
        acao={
          <Link href={RAIZ} className={`${botao.principal} w-full sm:w-auto sm:min-w-52`}>
            Ver todos os anúncios
          </Link>
        }
      />
    </div>
  );
}
