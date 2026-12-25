import type { PropriaConta } from '@lost-pets/contracts';
import { Moldura } from '@/anuncios/componentes/moldura';
import { Recado } from '@/anuncios/componentes/recado';
import { TentarDeNovo } from '@/anuncios/componentes/tentar-de-novo';
import { PERFIL } from '@/identidade/rotas';
import { EdicaoDoPerfil } from './edicao';
import { Secao } from './secao';
import { SecaoDoNome } from './secao-nome';
import { SecaoDaSenha } from './secao-senha';
import { SecaoSair } from './secao-sair';

interface Props {
  conta: PropriaConta;
  urlDoGoogle: string;
  /** Já abre a definição da senha: é a volta da confirmação com o Google. */
  definirSenha: boolean;
}

export function TelaPerfil({ conta, urlDoGoogle, definirSenha }: Props) {
  const { nome, email, temSenha, loginRecenteComGoogle } = conta;
  return (
    <Moldura>
      <div className="margem-pagina pt-5 lg:pt-14">
        <h1 className="letra-cartaz text-titulo lg:text-titulo-grande">Perfil</h1>
        <div className="mt-6 border-t-2 border-tinta lg:mt-10">
          <EdicaoDoPerfil inicial={definirSenha && !temSenha ? 'senha' : null}>
            <SecaoDoNome nome={nome} />
            <Secao titulo="E-mail">
              <p className="font-semibold wrap-break-word">{email}</p>
              <p className="mt-1 text-pretty text-tinta-suave">
                Vem da sua conta do Google e não é alterado aqui. Ele só aparece para você.
              </p>
            </Secao>
            <SecaoDaSenha
              email={email}
              temSenha={temSenha}
              loginRecenteComGoogle={loginRecenteComGoogle}
              urlDoGoogle={urlDoGoogle}
            />
          </EdicaoDoPerfil>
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
