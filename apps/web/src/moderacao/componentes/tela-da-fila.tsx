import type { PaginaDaFila } from '@lost-pets/contracts';
import Link from 'next/link';
import { botao } from '@/anuncios/componentes/botao';
import { Moldura } from '@/anuncios/componentes/moldura';
import { Recado } from '@/anuncios/componentes/recado';
import { TITULO_DO_ENDERECO_INVALIDO } from '@/anuncios/componentes/tela-lista';
import { TentarDeNovo } from '@/anuncios/componentes/tentar-de-novo';
import { MODERACAO } from '../rotas';
import { Fila } from './fila';

export function TelaDaFila({ pagina, cursor }: { pagina: PaginaDaFila; cursor?: string }) {
  return (
    <Moldura>
      {/* A chave recomeça a lista quando o endereço muda de parte sem recarregar a página. */}
      <Fila key={cursor} parteInicial={pagina} agora={new Date()} />
    </Moldura>
  );
}

export function FilaNaoCarregou({ href }: { href: string }) {
  return (
    <Moldura>
      <div className="margem-pagina">
        <Recado
          titulo="Não foi possível carregar a fila agora"
          texto="Pode ser a sua conexão ou uma falha nossa. Nenhum anúncio mudou. Espere alguns segundos e tente de novo."
          acao={<TentarDeNovo href={href} />}
        />
      </div>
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
