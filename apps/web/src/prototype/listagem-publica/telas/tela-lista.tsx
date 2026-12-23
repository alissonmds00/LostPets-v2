import Link from 'next/link';
import { botao } from '../componentes/botao';
import { ListaDeAnuncios } from '../componentes/lista-de-anuncios';
import { Moldura } from '../componentes/moldura';
import { NavegacaoDaLista } from '../componentes/navegacao-da-lista';
import { Recado } from '../componentes/recado';
import { TentarDeNovo } from '../componentes/tentar-de-novo';
import { ehTipo, esperar, listar } from '../consulta';
import { RAIZ, lerEstado, urlDaLista, type Consulta } from '../rotas';
import { ROTULO_DO_TIPO, diaEmSaoPaulo } from '../texto';

export async function TelaLista({ consulta }: { consulta: Consulta }) {
  const estado = lerEstado(consulta);
  const demonstracao = consulta.demonstracao !== 'nao';
  const { tipo, cursor } = consulta;
  const tipoValido = tipo === undefined || ehTipo(tipo);
  const cursorValido = cursor === undefined || typeof cursor === 'string';

  await esperar(700);
  const parte = tipoValido && cursorValido ? listar(estado === 'filtrando' ? undefined : tipo, cursor) : null;

  if (!tipoValido || !parte || estado === 'endereco-invalido') {
    return (
      <Moldura demonstracao={demonstracao}>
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

  const itens = estado === 'vazio' ? [] : parte.itens;

  return (
    <Moldura demonstracao={demonstracao}>
      <NavegacaoDaLista tipo={tipo} filtrando={estado === 'filtrando'}>
        {estado === 'erro' ? (
          <div className="margem-pagina">
            <Recado
              nivel="h2"
              titulo="Não foi possível carregar os anúncios agora"
              texto="Pode ser a sua conexão ou uma falha nossa. Espere alguns segundos e tente de novo."
              acao={<TentarDeNovo href={urlDaLista({ tipo })} />}
            />
          </div>
        ) : itens.length === 0 ? (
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
          <>
            {cursor && (
              <p className="margem-pagina pb-6">
                <Link href={urlDaLista({ tipo })} className="inline-flex min-h-11 items-center font-bold underline underline-offset-4 hover:decoration-2">
                  Voltar aos anúncios mais recentes
                </Link>
              </p>
            )}
            <ListaDeAnuncios
              key={`${tipo ?? 'todos'}-${cursor ?? ''}-${estado ?? ''}`}
              parteInicial={
                estado === 'foto-falhou'
                  ? { ...parte, itens: itens.map((a, i) => (i % 2 ? a : { ...a, fotoPrincipal: { url: `${RAIZ}/foto-que-nao-existe.jpg` } })) }
                  : parte
              }
              tipo={tipo}
              hoje={diaEmSaoPaulo(new Date())}
              estado={estado}
            />
          </>
        )}
      </NavegacaoDaLista>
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
