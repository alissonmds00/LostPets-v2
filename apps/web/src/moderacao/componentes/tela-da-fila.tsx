import type { PaginaDaFila } from '@lost-pets/contracts';
import Link from 'next/link';
import { botao } from '@/anuncios/componentes/botao';
import { Moldura } from '@/anuncios/componentes/moldura';
import { Recado } from '@/anuncios/componentes/recado';
import { TITULO_DO_ENDERECO_INVALIDO } from '@/anuncios/componentes/tela-lista';
import { MODERACAO } from '../rotas';
import { Fila } from './fila';

/** `pagina` é `undefined` se a fila não carregou. */
export function TelaDaFila({ pagina, cursor }: { pagina: PaginaDaFila | undefined; cursor?: string }) {
  return (
    <Moldura>
      <Fila pagina={pagina} cursor={cursor} agora={new Date()} />
    </Moldura>
  );
}

/** Cursor que a API não entende: sem lista, só a saída para o começo dela. */
export function EnderecoDaFilaInvalido() {
  return (
    <Moldura>
      <div className="margem-pagina">
        <Recado
          titulo={TITULO_DO_ENDERECO_INVALIDO}
          texto="O link pode ter sido copiado pela metade ou alterado. Veja a fila desde o anúncio que espera há mais tempo."
          acao={
            <Link href={MODERACAO} className={`${botao.principal} w-full sm:w-auto sm:min-w-52`}>
              Ver a fila
            </Link>
          }
        />
      </div>
    </Moldura>
  );
}
