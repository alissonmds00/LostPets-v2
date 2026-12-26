import { Moldura } from '@/anuncios/componentes/moldura';
import { Recado } from '@/anuncios/componentes/recado';
import { TentarDeNovo } from '@/anuncios/componentes/tentar-de-novo';
import { RAIZ } from '@/anuncios/rotas';
import { hojeEmBrasilia } from '../regras';
import { PUBLICAR } from '../rotas';
import { LimiteAtingido } from './limite-atingido';
import { Publicar } from './publicar';

export function TelaPublicar({ nomeDaConta, marca }: { nomeDaConta: string; marca: string }) {
  return (
    <Moldura semPublicar>
      <Publicar nomeDaConta={nomeDaConta} marca={marca} agora={new Date()} />
    </Moldura>
  );
}

/** `proximaVaga` é o instante que a API informa. */
export function PublicarNoLimite({ proximaVaga }: { proximaVaga: string }) {
  return (
    <Moldura semPublicar>
      <div className="margem-pagina">
        <LimiteAtingido proximaVaga={hojeEmBrasilia(new Date(proximaVaga))} lista={RAIZ} />
      </div>
    </Moldura>
  );
}

export function FormularioNaoAbriu() {
  return (
    <Moldura semPublicar>
      <div className="margem-pagina">
        <Recado
          titulo="Não foi possível abrir o formulário agora"
          texto="Pode ser a sua conexão ou uma falha nossa. Espere alguns segundos e tente de novo."
          acao={<TentarDeNovo href={PUBLICAR} />}
        />
      </div>
    </Moldura>
  );
}
