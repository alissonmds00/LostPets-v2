import type { PaginaDaFila } from '@lost-pets/contracts';
import Link from 'next/link';
import { botao } from '@/anuncios/componentes/botao';
import { Moldura } from '@/anuncios/componentes/moldura';
import { Recado } from '@/anuncios/componentes/recado';
import { TITULO_DO_ENDERECO_INVALIDO } from '@/anuncios/componentes/tela-lista';
import { TentarDeNovo } from '@/anuncios/componentes/tentar-de-novo';
import { RAIZ } from '@/anuncios/rotas';
import { MODERACAO } from '../rotas';
import { Fila } from './fila';

export function TelaDaFila({ pagina }: { pagina: PaginaDaFila }) {
  return (
    <Moldura>
      {pagina.itens.length === 0 ? (
        <FilaVazia />
      ) : (
        <div className="margem-pagina pt-5 lg:pt-14">
          <h1 className="letra-cartaz text-titulo lg:text-titulo-grande">Anúncios para decidir</h1>
          <p className="mt-3 max-w-texto text-pretty">
            O que espera há mais tempo vem primeiro. Nenhum deles aparece para o público.
          </p>
          {/* A chave recomeça a lista quando o endereço muda de parte sem recarregar a página. */}
          <Fila key={pagina.itens[0]!.id} parteInicial={pagina} agora={new Date()} />
        </div>
      )}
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
