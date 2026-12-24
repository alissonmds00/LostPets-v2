import Link from 'next/link';
import { Moldura } from '../componentes/moldura';
import { SENHA_QUE_FALHA, TERMOS, TERMOS_NOVOS } from '../dados';
import {
  urlDeEntrar,
  urlDoAnuncio,
  urlDoPerfil,
  urlDosTermos,
  urlDoTextoDosTermos,
  type ContaDoAnuncio,
  type EstadoDeEntrar,
  type EstadoDoPerfil,
  type EstadoDosTermos,
} from '../rotas';

// Registros completos: o tipo acusa o estado novo que ficar sem link.
const ANUNCIO: Record<ContaDoAnuncio, string> = {
  visitante: 'Visitante',
  usuario: 'Quem entrou',
  'sem-aceite': 'Quem entrou e não aceitou os termos',
  'nome-longo': 'Quem entrou, com nome longo',
};

const ENTRAR: Record<EstadoDeEntrar, string> = {
  inicial: 'Inicial',
  'abrindo-google': 'Carregando: abrindo o Google',
  entrando: 'Carregando: entrando com a senha',
  cancelado: 'Cancelou no Google',
  'google-falhou': 'Google falhou ou demorou',
  'email-nao-verificado': 'E-mail não verificado no Google',
  'email-de-outra-conta': 'E-mail de outra conta',
  'campos-vazios': 'Campos sem preenchimento',
  'senha-recusada': 'Senha não aceita',
  'falha-do-sistema': 'Falha do sistema',
  'sessao-vencida': 'Sessão vencida',
  saiu: 'Depois de sair',
  'saiu-de-todos': 'Depois de sair de todos os aparelhos',
  'conta-apagada': 'Depois de não aceitar, no primeiro acesso',
  'recusou-versao-nova': 'Depois de não aceitar a versão nova',
};

const OS_TERMOS: Record<EstadoDosTermos, string> = {
  'primeiro-acesso': 'Primeiro acesso',
  'versao-nova': 'Versão nova, para quem já aceitou outra',
  aceitando: 'Carregando: gravando o aceite',
  recusando: 'Carregando: apagando a conta',
  'aceite-falhou': 'Falha ao gravar o aceite',
  'recusa-falhou': 'Falha ao gravar a recusa',
  'versao-mudou': 'Versão que mudou durante a leitura',
};

const PERFIL: Record<EstadoDoPerfil, string> = {
  'sem-senha': 'Sem senha',
  'com-senha': 'Com senha',
  'nome-longo': 'Nome e e-mail longos',
  'editar-nome': 'Nome: edição',
  'nome-curto': 'Nome: curto demais',
  'nome-comprido': 'Nome: comprido demais',
  'nome-gravando': 'Nome: carregando',
  'nome-falhou': 'Nome: falha do sistema',
  'nome-alterado': 'Nome: confirmação',
  'definir-senha': 'Definir senha',
  'senha-curta': 'Definir senha: curta demais',
  'senha-comprida': 'Definir senha: comprida demais',
  'senha-gravando': 'Definir senha: carregando',
  'senha-falhou': 'Definir senha: falha do sistema',
  'definir-identidade': 'Definir senha: identidade a confirmar',
  'definir-apos-google': 'Definir senha: de volta do Google',
  'senha-definida': 'Definir senha: confirmação',
  'trocar-senha': 'Trocar senha',
  'senha-atual-errada': 'Trocar senha: atual não aceita',
  'trocar-identidade': 'Trocar senha: identidade a confirmar',
  'trocar-apos-google': 'Trocar senha: de volta do Google',
  'senha-trocada': 'Trocar senha: confirmação',
  'saindo-de-todos': 'Sair de todos: carregando',
  'saida-falhou': 'Sair de todos: falha do sistema',
  'nao-carregou': 'Perfil que não carregou',
};

function links<T extends string>(nomes: Record<T, string>, url: (estado: T) => string): [string, string][] {
  return (Object.entries(nomes) as [T, string][]).map(([estado, nome]) => [nome, url(estado)]);
}

const GRUPOS: { titulo: string; links: [string, string][] }[] = [
  { titulo: 'Cabeçalho e anúncio', links: links(ANUNCIO, urlDoAnuncio) },
  { titulo: 'Entrar', links: links(ENTRAR, urlDeEntrar) },
  {
    titulo: 'Termos',
    links: [
      ...links(OS_TERMOS, urlDosTermos),
      ['Texto completo, página pública', urlDoTextoDosTermos(TERMOS.data)],
      ['Texto completo da versão nova', urlDoTextoDosTermos(TERMOS_NOVOS.data)],
    ],
  },
  { titulo: 'Perfil', links: links(PERFIL, urlDoPerfil) },
];

/** Índice do protótipo. Não faz parte do produto. */
export function TelaIndice() {
  return (
    <Moldura>
      <div className="margem-pagina pt-5 lg:pt-14">
        <h1 className="letra-cartaz text-titulo lg:text-titulo-grande">Protótipo da autenticação</h1>
        <div className="mt-3 max-w-texto space-y-3 text-pretty">
          <p>
            Para o caminho completo, comece pelo{' '}
            <Link href={urlDoAnuncio()} className="font-bold underline underline-offset-4">
              anúncio visto por um visitante
            </Link>{' '}
            e toque em Entrar.
          </p>
          <p>
            Os formulários aceitam qualquer senha dentro da regra. Digite <strong>{SENHA_QUE_FALHA}</strong> em Entrar, ou como senha atual no
            Perfil, para ver a recusa.
          </p>
        </div>
        <div className="mt-10 gap-x-16 md:columns-2">
          {GRUPOS.map((grupo) => (
            <section key={grupo.titulo} className={`mb-10 ${grupo.titulo === 'Perfil' ? 'break-before-column' : ''}`}>
              <h2 className="text-titulo-cartao font-bold">{grupo.titulo}</h2>
              <ul className="mt-3 border-t-2 border-tinta">
                {grupo.links.map(([nome, href]) => (
                  <li key={nome} className="border-b border-linha">
                    <Link
                      href={href}
                      prefetch={false}
                      className="flex min-h-12 items-center py-2 font-semibold hover:underline hover:underline-offset-4"
                    >
                      {nome}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </Moldura>
  );
}
