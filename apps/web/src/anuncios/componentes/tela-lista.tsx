import type { PaginaDeAnuncios, Tipo } from '@lost-pets/contracts';
import Link from 'next/link';
import { RAIZ, urlDaLista } from '../rotas';
import { ROTULO_DO_TIPO } from '../rotulos';
import { botao } from './botao';
import { FalhaAoCarregar } from './falha-ao-carregar';
import { ListaDeAnuncios } from './lista-de-anuncios';
import { Moldura } from './moldura';
import { NavegacaoDaLista } from './navegacao-da-lista';
import { Recado } from './recado';

interface Props {
  pagina: PaginaDeAnuncios;
  tipo?: Tipo;
  /** O da URL, quando a tela não começa pela primeira parte. */
  cursor?: string;
}

export function TelaLista({ pagina, tipo, cursor }: Props) {
  return (
    <Moldura>
      <NavegacaoDaLista tipo={tipo}>
        {pagina.itens.length === 0 ? (
          <div className="margem-pagina">
            {tipo ? (
              <Recado
                nivel="h2"
                titulo={`Não há anúncios de ${ROTULO_DO_TIPO[tipo]} agora`}
                texto="Os outros tipos podem ter o que você procura."
                acao={<VerTodos />}
              />
            ) : (
              <Recado
                nivel="h2"
                titulo="Ainda não há anúncios"
                texto="Quando alguém anunciar um pet, ele aparece aqui, do mais recente ao mais antigo."
              />
            )}
          </div>
        ) : (
          // A chave recomeça a lista quando a navegação muda de filtro ou de parte sem recarregar a página.
          <ListaDeAnuncios
            key={`${tipo ?? 'todos'}-${cursor ?? ''}`}
            parteInicial={pagina}
            tipo={tipo}
            agora={new Date()}
          />
        )}
      </NavegacaoDaLista>
    </Moldura>
  );
}

/** A lista não veio (CA-14): o título e o filtro em uso ficam, e a nova tentativa é do mesmo endereço. */
export function TelaFalhaDaLista({ tipo, cursor }: { tipo?: Tipo; cursor?: string }) {
  return (
    <Moldura>
      <NavegacaoDaLista tipo={tipo}>
        <div className="margem-pagina">
          <FalhaAoCarregar nivel="h2" href={urlDaLista({ tipo, cursor })} />
        </div>
      </NavegacaoDaLista>
    </Moldura>
  );
}

/** Tipo ou cursor que o sistema não entende (CA-06): sem filtro nem lista, só a saída. */
export function TelaEnderecoInvalido() {
  return (
    <Moldura>
      <div className="margem-pagina">
        <Recado
          titulo="Não entendemos este endereço"
          texto="O link pode ter sido copiado pela metade ou alterado. Veja a lista completa e filtre por tipo a partir dela."
          acao={<VerTodos />}
        />
      </div>
    </Moldura>
  );
}

function VerTodos() {
  return (
    <Link href={RAIZ} className={`${botao.principal} w-full sm:w-auto`}>
      Ver todos os anúncios
    </Link>
  );
}
