import { Moldura } from '@/anuncios/componentes/moldura';
import { Recado } from '@/anuncios/componentes/recado';
import { TentarDeNovo } from '@/anuncios/componentes/tentar-de-novo';
import { PUBLICAR } from '../rotas';
import { Publicar } from './publicar';

export function TelaPublicar({ nomeDaConta }: { nomeDaConta: string }) {
  return (
    <Moldura semPublicar>
      <Publicar nomeDaConta={nomeDaConta} agora={new Date()} />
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
