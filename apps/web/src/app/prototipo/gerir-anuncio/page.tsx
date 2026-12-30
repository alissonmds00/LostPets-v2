import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { botao } from '@/anuncios/componentes/botao';
import { Recado } from '@/anuncios/componentes/recado';
import { TentarDeNovo } from '@/anuncios/componentes/tentar-de-novo';
import { AcaoDePublicar } from '@/publicacao/componentes/acao-de-publicar';
import {
  AGORA, DESFECHOS_DO_TIPO, ROTULO_DO_DESFECHO, ROTULO_DO_ESTADO, acharAnuncio, anunciosCompridos, diaDeBrasilia,
  meusAnuncios, type MeuAnuncio,
} from './dados';
import { Detalhe } from './detalhe';
import { Encerrar } from './encerrar';
import { MeusAnuncios, SemAnuncios } from './meus-anuncios';
import { Perfil } from './perfil';
import { RAIZ_DO_PROTOTIPO, irPara } from './rotas';

export const metadata: Metadata = { title: 'Protótipo: gerir anúncio' };

interface Contexto {
  todos: MeuAnuncio[];
  compridos: MeuAnuncio[];
  /** O da consulta, quando a tela veio de um toque em outra. */
  escolhido?: MeuAnuncio;
  desfecho?: string;
}

type Tela = [rotulo: string, montar: (c: Contexto) => ReactNode];

const MEUS_ANUNCIOS: Record<string, Tela> = {
  lista: ['Os cinco estados', ({ todos }) => <MeusAnuncios anuncios={todos.slice(0, 8)} />],
  vazia: ['Vazia', () => <SemAnuncios />],
  'ver-mais': ['Com “Ver mais”', ({ todos }) => <MeusAnuncios anuncios={todos} />],
  'ver-mais-carregando': ['“Ver mais” carregando', ({ todos }) => <MeusAnuncios anuncios={todos} inicio="carregando" />],
  'ver-mais-falha': ['“Ver mais” em falha', ({ todos }) => <MeusAnuncios anuncios={todos} inicio="falha" />],
  falha: [
    'Lista em falha',
    () => (
      <Aviso
        titulo="Não foi possível carregar os seus anúncios agora"
        texto="Pode ser a sua conexão ou uma falha nossa. Eles não mudaram. Espere alguns segundos e tente de novo."
        acao={<TentarDeNovo href={irPara('falha')} />}
      />
    ),
  ],
  'endereco-invalido': [
    'Endereço que não entendemos',
    () => (
      <Aviso
        titulo="Não entendemos este endereço"
        texto="O link pode ter sido copiado pela metade ou alterado. Veja os seus anúncios desde o mais recente."
        acao={<VerMeusAnuncios />}
      />
    ),
  ],
  confirmacao: [
    'Logo depois de encerrar',
    ({ todos, escolhido = todos[0]!, desfecho }) => {
      const [padrao] = DESFECHOS_DO_TIPO[escolhido.tipo][0]!;
      const valido = DESFECHOS_DO_TIPO[escolhido.tipo].find(([d]) => d === desfecho)?.[0] ?? padrao;
      const encerrado: MeuAnuncio = { ...escolhido, estado: 'encerrado', desfecho: valido, encerradoEm: AGORA };
      return (
        <MeusAnuncios
          anuncios={todos.slice(0, 8).map((a) => (a.id === encerrado.id ? encerrado : a))}
          recemEncerrado={encerrado}
        />
      );
    },
  ],
  compridos: ['Títulos e cidades compridos', ({ compridos }) => <MeusAnuncios anuncios={compridos} />],
};

const ENCERRAR: Record<string, Tela> = {
  'encerrar-perdido': ['Perdido', ({ todos }) => <Encerrar anuncio={todos[0]!} />],
  'encerrar-encontrado': ['Encontrado, em análise', ({ todos }) => <Encerrar anuncio={todos[1]!} />],
  'encerrar-doacao': ['Doação', ({ todos }) => <Encerrar anuncio={todos[2]!} />],
  'encerrar-comprido': ['Título e cidade compridos', ({ compridos }) => <Encerrar anuncio={compridos[0]!} />],
  'encerrar-sem-escolha': ['Sem escolha ao enviar', ({ todos }) => <Encerrar anuncio={todos[0]!} inicio="sem-escolha" />],
  'encerrar-gravando': ['Gravando', ({ todos }) => <Encerrar anuncio={todos[0]!} inicio="gravando" />],
  'encerrar-falha': ['Falha, com “Tentar de novo”', ({ todos }) => <Encerrar anuncio={todos[0]!} inicio="falha" />],
  'encerrar-sem-confirmacao': [
    'Falha sem confirmação',
    ({ todos }) => <Encerrar anuncio={todos[0]!} inicio="sem-confirmacao" />,
  ],
  'encerrar-ja-encerrado': [
    'Já Encerrado',
    ({ todos }) => {
      const { desfecho, encerradoEm } = todos[3]!;
      return (
        <Aviso
          titulo="Este anúncio já foi encerrado"
          texto={`O desfecho gravado é ${ROTULO_DO_DESFECHO[desfecho!]}, em ${diaDeBrasilia(encerradoEm!)}. Ele não pode ser trocado, e o anúncio não volta ao ar.`}
          acao={<VerMeusAnuncios />}
        />
      );
    },
  ],
  'encerrar-expirado': ['Expirado', () => <NaoPodeEncerrar motivo="Ele está Expirado: saiu do ar pelo prazo." />],
  'encerrar-suspenso': [
    'Suspenso',
    () => <NaoPodeEncerrar motivo="Ele está Suspenso: foi retirado do ar pela administração." />,
  ],
  'encerrar-outra-conta': [
    'De outra conta',
    () => (
      <Aviso
        titulo="Este anúncio é de outra conta"
        texto="Só quem publicou pode encerrar. Se ele é seu, entre com a conta que você usou para publicar."
        acao={<VerMeusAnuncios />}
      />
    ),
  ],
  'encerrar-nao-carregou': [
    'O anúncio não carregou',
    () => (
      <Aviso
        titulo="Não foi possível abrir o seu anúncio agora"
        texto="Pode ser a sua conexão ou uma falha nossa. Ele não mudou. Espere alguns segundos e tente de novo."
        acao={<TentarDeNovo href={irPara('encerrar-nao-carregou')} />}
      />
    ),
  ],
};

const MUDAM: Record<string, Tela> = {
  detalhe: ['Anúncio, bloco “Este anúncio é seu”', ({ todos, escolhido = todos[0]! }) => <Detalhe meu={escolhido} />],
  'detalhe-recem-publicado': ['Anúncio, logo depois de publicar', ({ todos }) => <Detalhe meu={todos[0]!} recemPublicado />],
  perfil: ['Perfil', () => <Perfil />],
  limite: [
    'Limite atingido',
    () => (
      <Aviso
        titulo="Você poderá publicar de novo em 6 de janeiro de 2027"
        texto="Cada conta publica até 5 anúncios em 30 dias, e você já usou os 5. Os que estão no ar continuam. Em Meus anúncios, você pode corrigir ou encerrar qualquer um deles, mas encerrar não abre uma vaga."
        acao={<VerMeusAnuncios />}
      />
    ),
  ],
  'editar-fora-do-ar': [
    'Editar um anúncio fora do ar',
    () => (
      <Aviso
        titulo="Este anúncio não pode mais ser alterado"
        texto={`Ele está ${ROTULO_DO_ESTADO.encerrado}. Só dá para corrigir um anúncio enquanto ele está no ar ou em análise.`}
        acao={<VerMeusAnuncios />}
      />
    ),
  ],
};

/** Destinos dos links que não são telas a aprovar. */
const APOIO: Record<string, Tela> = {
  encerrar: ['', ({ todos, escolhido = todos[0]! }) => <Encerrar anuncio={escolhido} />],
  editar: ['', () => <ForaDoPrototipo tela="editar" />],
  publicar: ['', () => <ForaDoPrototipo tela="publicar" />],
};

const TELAS = { ...MEUS_ANUNCIOS, ...ENCERRAR, ...MUDAM, ...APOIO };

type Consulta = Promise<Record<'estado' | 'anuncio' | 'desfecho', string | undefined>>;

export default async function Pagina({ searchParams }: { searchParams: Consulta }) {
  const { estado = '', anuncio = '', desfecho } = await searchParams;
  // As fotos dos exemplos, no armazenamento de desenvolvimento.
  const fotos = process.env.FOTOS_URL_BASE ?? 'http://localhost:4566/lost-pets-fotos';
  const tela = Object.hasOwn(TELAS, estado) ? TELAS[estado] : undefined;
  if (tela) {
    const contexto = {
      todos: meusAnuncios(fotos),
      compridos: anunciosCompridos(fotos),
      escolhido: acharAnuncio(fotos, anuncio),
      desfecho,
    };
    // `key`: trocar de estado pelo endereço recomeça a tela.
    return <Moldura key={`${estado}-${anuncio}`}>{tela[1](contexto)}</Moldura>;
  }
  return (
    <main className="margem-pagina py-10">
      <h1 className="letra-cartaz text-titulo lg:text-titulo-grande">Protótipo: gerir anúncio</h1>
      <div className="mt-3 max-w-texto space-y-3 text-pretty">
        <p>
          Para encerrar em 3 toques, comece em “Anúncio, bloco ‘Este anúncio é seu’”: Encerrar anúncio, o desfecho e
          Encerrar anúncio.
        </p>
        <p>Nada é gravado: ao abrir a lista de novo, o anúncio volta ao estado anterior.</p>
      </div>
      <Estados titulo="Meus anúncios" estados={MEUS_ANUNCIOS} />
      <Estados titulo="Encerrar anúncio" estados={ENCERRAR} />
      <Estados titulo="Telas que mudam" estados={MUDAM} />
    </main>
  );
}

function Estados({ titulo, estados }: { titulo: string; estados: Record<string, Tela> }) {
  return (
    <section className="mt-10 border-t-2 border-tinta pt-4">
      <h2 className="text-titulo-cartao font-bold">{titulo}</h2>
      <ul className="mt-2 gap-x-8 sm:columns-2 lg:columns-3">
        {Object.entries(estados).map(([nome, [rotulo]]) => (
          <li key={nome} className="break-inside-avoid">
            <Link href={irPara(nome)} className="inline-flex min-h-11 items-center font-bold underline underline-offset-4">
              {rotulo}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Aviso(recado: { titulo: string; texto: string; acao: ReactNode }) {
  return (
    <div className="margem-pagina">
      <Recado {...recado} />
    </div>
  );
}

function NaoPodeEncerrar({ motivo }: { motivo: string }) {
  return (
    <Aviso
      titulo="Este anúncio não pode mais ser encerrado"
      texto={`${motivo} Só dá para encerrar um anúncio enquanto ele está no ar ou em análise.`}
      acao={<VerMeusAnuncios />}
    />
  );
}

function VerMeusAnuncios() {
  return (
    <Link href={irPara('lista')} className={`${botao.principal} w-full sm:w-auto sm:min-w-52`}>
      Ver meus anúncios
    </Link>
  );
}

function ForaDoPrototipo({ tela }: { tela: string }) {
  return (
    <Aviso
      titulo={`A tela de ${tela} já existe e não muda`}
      texto="Ela ficou fora deste protótipo."
      acao={<VerMeusAnuncios />}
    />
  );
}

/** A `moldura` real pergunta pela conta à API; esta mostra sempre a de quem entrou. */
function Moldura({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <p className="bg-superficie text-legenda font-semibold">
        <span className="margem-pagina block py-2">Demonstração: os anúncios são exemplos.</span>
      </p>
      <header className="margem-pagina flex min-h-14 items-center justify-between gap-3 sm:gap-6">
        <span className="letra-cartaz inline-flex min-h-14 shrink-0 items-center text-titulo-cartao">Lost Pets</span>
        <div className="flex min-w-0 items-center gap-3 sm:gap-6">
          <AcaoDePublicar href={irPara('publicar')} />
          <Link href={irPara('perfil')} className="group flex min-h-11 min-w-11 items-center justify-end gap-2 font-bold">
            <svg aria-hidden viewBox="0 0 20 20" className="size-5 shrink-0 fill-tinta">
              <circle cx="10" cy="5.5" r="4.5" />
              <path d="M1 20c0-5 4-8 9-8s9 3 9 8z" />
            </svg>
            <span className="min-w-0 truncate underline underline-offset-4 group-hover:decoration-2 sm:max-w-60">Marina</span>
            <span className="sr-only">, abrir o Perfil</span>
          </Link>
        </div>
      </header>
      <main id="conteudo" className="flex-1 pb-20">
        {children}
      </main>
      <footer className="border-t border-linha text-legenda">
        <div className="margem-pagina flex flex-wrap items-center justify-between gap-x-6 py-4">
          <p className="text-tinta-suave">Protótipo: anúncios inventados.</p>
          <Link href={RAIZ_DO_PROTOTIPO} className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">
            Ver todos os estados
          </Link>
        </div>
      </footer>
    </div>
  );
}
