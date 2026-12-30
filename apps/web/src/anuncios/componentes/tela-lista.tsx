import type { PaginaDeAnuncios, PontoDePartida, Raio, Tipo } from '@lost-pets/contracts';
import Link from 'next/link';
import { RAIZ, urlDaLista } from '../rotas';
import { ROTULO_DO_TIPO, rotuloDoPonto } from '../rotulos';
import { botao } from './botao';
import { FalhaAoCarregar } from './falha-ao-carregar';
import { ListaDeAnuncios } from './lista-de-anuncios';
import { Moldura } from './moldura';
import { NavegacaoDaLista } from './navegacao-da-lista';
import { RaioVazio } from './raio-vazio';
import { Recado } from './recado';

export const TITULO_DO_ENDERECO_INVALIDO = 'Não entendemos este endereço';

interface Props {
  pagina: PaginaDeAnuncios;
  tipo?: Tipo;
  /** Sem ponto de partida, é o do link, ainda sem filtrar. */
  raio?: Raio;
  ponto?: PontoDePartida;
  /** O da URL, quando a tela não começa pela primeira parte. */
  cursor?: string;
}

export function TelaLista({ pagina, tipo, raio, ponto, cursor }: Props) {
  const lugar = raio && ponto ? `a até ${raio} km de ${rotuloDoPonto(ponto)}` : 'do Brasil todo';
  // Toda troca vai ao começo da lista: a partir de um cursor, não achar nada não quer dizer que não há anúncio.
  const resultado = cursor ? undefined : `${pagina.itens.length ? 'Anúncios' : 'Nenhum anúncio'} ${lugar}`;
  return (
    <Moldura>
      <NavegacaoDaLista tipo={tipo} raio={raio} ponto={ponto} resultado={resultado}>
        {pagina.itens.length === 0 ? (
          <div className="margem-pagina">
            {cursor ? (
              // Há cursor e nada depois dele: os anúncios podem existir, só não a partir deste ponto.
              <Recado
                nivel="h2"
                titulo={tipo ? `Não há anúncios de ${ROTULO_DO_TIPO[tipo]} mais antigos` : 'Não há anúncios mais antigos'}
                texto="Não sobrou anúncio a partir deste ponto da lista. Volte ao começo para ver os que estão no ar."
                acao={<VoltarAosRecentes tipo={tipo} raio={raio} />}
              />
            ) : raio && ponto ? (
              <RaioVazio tipo={tipo} raio={raio} lugar={lugar} />
            ) : tipo ? (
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
          <>
            {cursor && (
              <p className="margem-pagina pb-6">
                <VoltarAosRecentes tipo={tipo} raio={raio} />
              </p>
            )}
            {/* A chave recomeça a lista quando a navegação muda de filtro, de ponto ou de parte sem recarregar a página. */}
            <ListaDeAnuncios
              key={[tipo, raio, ponto?.latitude, ponto?.longitude, cursor].join()}
              parteInicial={pagina}
              busca={{ tipo, raio, ponto }}
              agora={new Date()}
            />
          </>
        )}
      </NavegacaoDaLista>
    </Moldura>
  );
}

/** A lista não veio (CA-14): o título e o filtro em uso ficam, e a nova tentativa é do mesmo endereço. */
export function TelaFalhaDaLista({ tipo, raio, ponto, cursor }: Omit<Props, 'pagina'>) {
  return (
    <Moldura>
      <NavegacaoDaLista tipo={tipo} raio={raio} ponto={ponto} resultado="Não foi possível carregar os anúncios">
        <div className="margem-pagina">
          <FalhaAoCarregar nivel="h2" href={urlDaLista({ tipo, raio, cursor })} />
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
          titulo={TITULO_DO_ENDERECO_INVALIDO}
          texto="O link pode ter sido copiado pela metade ou alterado. Veja a lista completa e filtre por tipo a partir dela."
          acao={<VerTodos />}
        />
      </div>
    </Moldura>
  );
}

/** Para quem está além da primeira parte: o começo da lista, com os filtros em uso. */
function VoltarAosRecentes({ tipo, raio }: { tipo?: Tipo; raio?: Raio }) {
  return (
    <Link
      href={urlDaLista({ tipo, raio })}
      className="inline-flex min-h-11 items-center font-bold underline underline-offset-4 hover:decoration-2"
    >
      Voltar aos anúncios mais recentes
    </Link>
  );
}

function VerTodos() {
  return (
    <Link href={RAIZ} className={`${botao.principal} w-full sm:w-auto`}>
      Ver todos os anúncios
    </Link>
  );
}
