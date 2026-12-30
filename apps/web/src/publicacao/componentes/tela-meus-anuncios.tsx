import { Moldura } from '@/anuncios/componentes/moldura';
import { Recado } from '@/anuncios/componentes/recado';
import { TentarDeNovo } from '@/anuncios/componentes/tentar-de-novo';
import { MEUS_ANUNCIOS } from '../rotas';
import { AnuncioEncerrado } from './anuncio-encerrado';

export function TelaMeusAnuncios() {
  return (
    <Moldura>
      <div className="margem-pagina pt-5 lg:pt-14">
        <h1 className="letra-cartaz text-titulo lg:text-titulo-grande">Meus anúncios</h1>
        <AnuncioEncerrado />
      </div>
    </Moldura>
  );
}

export function MeusAnunciosNaoCarregaram() {
  return (
    <Moldura>
      <div className="margem-pagina">
        <Recado
          titulo="Não foi possível carregar os seus anúncios agora"
          texto="Pode ser a sua conexão ou uma falha nossa. Eles não mudaram. Espere alguns segundos e tente de novo."
          acao={<TentarDeNovo href={MEUS_ANUNCIOS} />}
        />
      </div>
    </Moldura>
  );
}
