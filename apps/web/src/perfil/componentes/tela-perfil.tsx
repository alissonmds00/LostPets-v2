import type { PropriaConta } from '@lost-pets/contracts';
import Link from 'next/link';
import { botao } from '@/anuncios/componentes/botao';
import { Moldura } from '@/anuncios/componentes/moldura';
import { Recado } from '@/anuncios/componentes/recado';
import { TentarDeNovo } from '@/anuncios/componentes/tentar-de-novo';
import { PERFIL } from '@/identidade/rotas';
import { MEUS_ANUNCIOS } from '@/publicacao/rotas';
import { EdicaoDoPerfil } from './edicao';
import { Secao } from './secao';
import { SecaoDoNome } from './secao-nome';
import { SecaoDaSenha } from './secao-senha';
import { SecaoSair } from './secao-sair';

interface Props {
  conta: PropriaConta;
  urlDoGoogle: string;
  /** Já abre a edição da senha: é a volta da confirmação com o Google. */
  abrirSenha: boolean;
}

export function TelaPerfil({ conta, urlDoGoogle, abrirSenha }: Props) {
  const { nome, email, temSenha, loginRecenteComGoogle } = conta;
  return (
    <Moldura>
      <div className="margem-pagina pt-5 lg:pt-14">
        <h1 className="letra-cartaz text-titulo lg:text-titulo-grande">Perfil</h1>
        <div className="mt-6 border-t-2 border-tinta lg:mt-10">
          <EdicaoDoPerfil inicial={abrirSenha ? 'senha' : null}>
            <Secao titulo="Meus anúncios">
              <p className="text-pretty">Veja o estado de cada um, corrija ou encerre.</p>
              <Link href={MEUS_ANUNCIOS} className={`${botao.secundario} mt-4 w-full sm:w-auto sm:min-w-52`}>
                Ver meus anúncios
              </Link>
            </Secao>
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
            <SecaoSair />
          </EdicaoDoPerfil>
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
