import { Moldura } from '@/anuncios/componentes/moldura';
import { Recado } from '@/anuncios/componentes/recado';
import { TentarDeNovo } from '@/anuncios/componentes/tentar-de-novo';
import { PERFIL } from '@/identidade/rotas';
import { Secao } from './secao';
import { SecaoSair } from './secao-sair';

export function TelaPerfil({ nome, email }: { nome: string; email: string }) {
  return (
    <Moldura>
      <div className="margem-pagina pt-5 lg:pt-14">
        <h1 className="letra-cartaz text-titulo lg:text-titulo-grande">Perfil</h1>
        <div className="mt-6 border-t-2 border-tinta lg:mt-10">
          <Secao titulo="Nome">
            {/* Um nome sem espaços quebra em vez de alargar a página. */}
            <p className="font-semibold wrap-break-word">{nome}</p>
          </Secao>
          <Secao titulo="E-mail">
            <p className="font-semibold wrap-break-word">{email}</p>
            <p className="mt-1 text-pretty text-tinta-suave">
              Vem da sua conta do Google e não é alterado aqui. Ele só aparece para você.
            </p>
          </Secao>
          <SecaoSair />
        </div>
      </div>
    </Moldura>
  );
}

export function PerfilNaoCarregou() {
  return (
    <Moldura>
      <div className="margem-pagina">
        <Recado
          titulo="Não foi possível abrir o Perfil agora"
          texto="Pode ser a sua conexão ou uma falha nossa. Espere alguns segundos e tente de novo."
          acao={<TentarDeNovo href={PERFIL} />}
        />
      </div>
    </Moldura>
  );
}
