// Descartável: protótipo de contato-auditoria, com dados inventados e sem backend. Sai quando a feature entrar.
import type { Tipo } from '@lost-pets/contracts';
import type { Metadata } from 'next';
import Link from 'next/link';
import type { ComponentProps, ReactNode } from 'react';
import { botao } from '@/anuncios/componentes/botao';
import { Recado } from '@/anuncios/componentes/recado';
import { TentarDeNovo } from '@/anuncios/componentes/tentar-de-novo';
import { AcaoDePublicar } from '@/publicacao/componentes/acao-de-publicar';
import { ContatoParaVisitante } from './bloco-do-contato';
import { ContatoSimulado } from './contato-simulado';
import {
  AGORA, ANUNCIOS, CONTAGEM, CONTATOS, CONTATO_COMPRIDO, MEUS_ANUNCIOS, PEDIDOS, PEDIDOS_COMPRIDOS, linkDoAnuncio,
} from './dados';
import { Detalhe } from './detalhe';
import { MeusAnuncios } from './meus-anuncios';
import { QuemPediu } from './quem-pediu';
import { RAIZ_DO_PROTOTIPO, irPara } from './rotas';
import { SeuAnuncio } from './seu-anuncio';
import { SecoesDosTermos, TermosQueMudaram } from './termos';
import { enderecoDaConversa, mensagemDoWhatsapp, quandoPoderaPedir } from './textos';
import { TrechoDaPublicacao } from './trecho-da-publicacao';

export const metadata: Metadata = { title: 'Protótipo: contato e auditoria' };

type Tela = [rotulo: string, montar: (tipo: Tipo) => ReactNode];
type Simulado = ComponentProps<typeof ContatoSimulado>;

const liberado = (tipo: Tipo, c = CONTATOS[tipo]) => ({ em: 'liberado', contato: c }) as const;

function contato(tipo: Tipo, props: Partial<Simulado> = {}): ReactNode {
  return (
    <Detalhe anuncio={ANUNCIOS[tipo]}>
      <ContatoSimulado tipo={tipo} resposta={liberado(tipo)} {...props} />
    </Detalhe>
  );
}

const limite = (instante: string) => ({ em: 'limite', quando: quandoPoderaPedir(instante, AGORA) }) as const;
const meu = (id: string) => MEUS_ANUNCIOS.find((anuncio) => anuncio.id === id)!;

const seu = (pedidos: number | undefined) => (
  <Detalhe anuncio={ANUNCIOS.perdido}>
    <SeuAnuncio titulo={ANUNCIOS.perdido.titulo} link={linkDoAnuncio('a1')} pedidos={pedidos} />
  </Detalhe>
);

const BLOCO: Record<string, Tela> = {
  visitante: [
    'Visitante',
    () => (
      <Detalhe anuncio={ANUNCIOS.perdido}>
        <ContatoParaVisitante hrefDeEntrar={irPara('antes-de-pedir')} />
      </Detalhe>
    ),
  ],
  'antes-de-pedir': ['Antes de pedir', () => contato('perdido')],
  pedindo: ['Pedindo', () => contato('perdido', { inicio: { em: 'pedindo' } })],
  'liberado-perdido': ['Liberado, em Perdido', () => contato('perdido', { inicio: liberado('perdido') })],
  'liberado-encontrado': ['Liberado, em Encontrado', () => contato('encontrado', { inicio: liberado('encontrado') })],
  'liberado-doacao': ['Liberado, em Doação', () => contato('doacao', { inicio: liberado('doacao') })],
  'numero-copiado': ['Número copiado', () => contato('perdido', { inicio: liberado('perdido'), copiaInicial: 'copiado' })],
  'copia-falhou': ['A cópia falhou', () => contato('perdido', { inicio: liberado('perdido'), copiaInicial: 'falhou' })],
  'ja-liberado': ['Já liberado antes', () => contato('perdido', { jaPediu: true })],
  'limite-24-horas': ['Limite de 24 horas', () => contato('perdido', { inicio: limite('2026-12-31T21:40:00Z') })],
  'limite-30-dias': ['Limite de 30 dias', () => contato('perdido', { inicio: limite('2027-01-14T13:00:00Z') })],
  falha: ['Falha, com “Tentar de novo”', () => contato('perdido', { inicio: { em: 'falha' } })],
  'fora-do-ar': ['O anúncio saiu do ar', () => contato('perdido', { inicio: { em: 'fora-do-ar' } })],
  'nome-longo': [
    'Nome de contato longo',
    () => contato('perdido', { inicio: liberado('perdido', CONTATO_COMPRIDO) }),
  ],
  mensagem: ['A mensagem do WhatsApp', (tipo) => <Mensagem tipo={tipo} />],
};

const QUEM_PEDIU: Record<string, Tela> = {
  'quem-pediu': ['Perdido, com três pedidos', () => <QuemPediu anuncio={meu('a1')} pedidos={PEDIDOS.perdido} />],
  'quem-pediu-encontrado': ['Encontrado, com um pedido', () => <QuemPediu anuncio={meu('m2')} pedidos={PEDIDOS.encontrado} />],
  'quem-pediu-ver-mais': [
    'Doação, com “Ver mais” e conta excluída',
    () => <QuemPediu anuncio={meu('m3')} pedidos={PEDIDOS.doacao} />,
  ],
  'quem-pediu-carregando': [
    '“Ver mais” carregando',
    () => <QuemPediu anuncio={meu('m3')} pedidos={PEDIDOS.doacao} inicio="carregando" />,
  ],
  'quem-pediu-ver-mais-falha': [
    '“Ver mais” em falha',
    () => <QuemPediu anuncio={meu('m3')} pedidos={PEDIDOS.doacao} inicio="falha" />,
  ],
  'quem-pediu-compridos': ['Nome longo e ano anterior', () => <QuemPediu anuncio={meu('m5')} pedidos={PEDIDOS_COMPRIDOS} />],
  'quem-pediu-vazia': ['Vazia', () => <QuemPediu anuncio={meu('a1')} pedidos={[]} />],
  'quem-pediu-vazia-fora-do-ar': ['Vazia, com o anúncio fora do ar', () => <QuemPediu anuncio={meu('m6')} pedidos={[]} />],
  'quem-pediu-falha': [
    'Falha',
    () => (
      <Aviso
        titulo="Não foi possível carregar os pedidos agora"
        texto="Pode ser a sua conexão ou uma falha nossa. Os pedidos continuam guardados. Espere alguns segundos e tente de novo."
        acao={<TentarDeNovo href={irPara('quem-pediu-falha')} />}
      />
    ),
  ],
  'quem-pediu-outra-conta': [
    'De outra conta',
    () => (
      <Aviso
        titulo="Este anúncio é de outra conta"
        texto="Só quem publicou vê quem pediu o contato. Se ele é seu, entre com a conta que você usou para publicar."
        acao={<Saida estado="meus-anuncios">Ver meus anúncios</Saida>}
      />
    ),
  ],
  'quem-pediu-endereco-invalido': [
    'Endereço que não entendemos',
    () => (
      <Aviso
        titulo="Não entendemos este endereço"
        texto="O link pode ter sido copiado pela metade ou alterado. Veja os pedidos desde o mais recente."
        acao={<Saida estado="quem-pediu">Ver quem pediu o contato</Saida>}
      />
    ),
  ],
};

const DO_ANUNCIANTE: Record<string, Tela> = {
  'seu-zero': ['“Este anúncio é seu”, sem pedidos', () => seu(0)],
  'seu-um': ['“Este anúncio é seu”, um pedido', () => seu(1)],
  'seu-varios': ['“Este anúncio é seu”, vários', () => seu(3)],
  'seu-sem-contagem': ['“Este anúncio é seu”, sem a contagem', () => seu(undefined)],
  'meus-anuncios': ['Meus anúncios, com zero, um e vários', () => <MeusAnuncios anuncios={MEUS_ANUNCIOS} contagem={CONTAGEM} />],
  'meus-anuncios-sem-contagem': ['Meus anúncios, sem a contagem', () => <MeusAnuncios anuncios={MEUS_ANUNCIOS} />],
};

const TEXTOS: Record<string, Tela> = {
  termos: ['Termos, resumo da versão nova', () => <TermosQueMudaram />],
  'termos-texto': ['Termos, seções que mudam', () => <SecoesDosTermos />],
  publicacao: ['Publicação, trecho do contato', () => <TrechoDaPublicacao />],
};

/** Destino dos links que não são telas a aprovar. */
const APOIO: Record<string, Tela> = {
  fora: [
    '',
    () => (
      <Aviso
        titulo="Esta tela já existe e não muda"
        texto="Ela ficou fora deste protótipo."
        acao={
          <Link href={RAIZ_DO_PROTOTIPO} className={`${botao.principal} w-full sm:w-auto sm:min-w-52`}>
            Ver todos os estados
          </Link>
        }
      />
    ),
  ],
};

const TELAS = { ...BLOCO, ...QUEM_PEDIU, ...DO_ANUNCIANTE, ...TEXTOS, ...APOIO };

export default async function Pagina({ searchParams }: { searchParams: Promise<{ estado?: string; tipo?: string }> }) {
  const { estado = '', tipo = '' } = await searchParams;
  const tela = Object.hasOwn(TELAS, estado) ? TELAS[estado] : undefined;
  if (tela) {
    const escolhido = Object.hasOwn(ANUNCIOS, tipo) ? (tipo as Tipo) : 'perdido';
    // `key`: trocar de estado pelo endereço recomeça a tela.
    return (
      <Moldura key={`${estado}-${tipo}`} estado={estado}>
        {tela[1](escolhido)}
      </Moldura>
    );
  }
  return (
    <main className="margem-pagina py-10">
      <h1 className="letra-cartaz text-titulo lg:text-titulo-grande">Protótipo: contato e auditoria</h1>
      <div className="mt-3 max-w-texto space-y-3 text-pretty">
        <p>
          Para ir do anúncio à conversa em 2 toques, comece em “Antes de pedir”: Ver contato e Abrir no WhatsApp. No
          protótipo, o segundo mostra a mensagem em vez de abrir o aplicativo.
        </p>
        <p>Nada é gravado, e os números têm o DDD 00, que não existe.</p>
      </div>
      <Estados titulo="Contato do anunciante, no anúncio" estados={BLOCO} />
      <Estados titulo="Quem pediu o contato" estados={QUEM_PEDIU} />
      <Estados titulo="Este anúncio é seu e Meus anúncios" estados={DO_ANUNCIANTE} />
      <Estados titulo="Termos e publicação" estados={TEXTOS} />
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

function Saida({ estado, children }: { estado: string; children: string }) {
  return (
    <Link href={irPara(estado)} className={`${botao.principal} w-full sm:w-auto sm:min-w-52`}>
      {children}
    </Link>
  );
}

/** Descartável: no lugar do WhatsApp, o que chegaria a ele. */
function Mensagem({ tipo }: { tipo: Tipo }) {
  const { id, titulo } = ANUNCIOS[tipo];
  const mensagem = mensagemDoWhatsapp(titulo, linkDoAnuncio(id));
  return (
    <div className="margem-pagina max-w-texto pt-5 lg:pt-14">
      <h1 className="letra-cartaz text-titulo lg:text-titulo-grande">Aqui o WhatsApp abre com esta mensagem</h1>
      <p className="mt-3">Ela vai pronta no campo de texto. A pessoa pode mudar o que quiser antes de enviar.</p>
      <blockquote className="mt-6 border-2 border-tinta p-5 whitespace-pre-line wrap-anywhere">{mensagem}</blockquote>
      <h2 className="mt-8 font-bold">Endereço que o botão usa</h2>
      <p className="mt-1 text-legenda wrap-anywhere text-tinta-suave">
        {enderecoDaConversa(CONTATOS[tipo].whatsapp, mensagem)}
      </p>
    </div>
  );
}

/** A `moldura` real pergunta pela conta à API; esta decide pelo estado. */
function Moldura({ estado, children }: { estado: string; children: ReactNode }) {
  const nomes = Object.keys(TELAS).filter((nome) => !(nome in APOIO));
  const posicao = nomes.indexOf(estado);
  return (
    <div className="flex min-h-dvh flex-col">
      <p className="bg-superficie text-legenda font-semibold">
        <span className="margem-pagina block py-2">Demonstração: os anúncios são exemplos.</span>
      </p>
      <header className="margem-pagina flex min-h-14 items-center justify-between gap-3 sm:gap-6">
        <span className="letra-cartaz inline-flex min-h-14 shrink-0 items-center text-titulo-cartao">Lost Pets</span>
        <div className="flex min-w-0 items-center gap-3 sm:gap-6">
          {!(estado in TEXTOS) && <AcaoDePublicar href={irPara('publicacao')} />}
          {estado === 'visitante' ? (
            <Link
              href={irPara('antes-de-pedir')}
              className="inline-flex min-h-11 shrink-0 items-center rounded-controle border-2 border-tinta px-4 font-bold hover:bg-superficie"
            >
              Entrar
            </Link>
          ) : (
            <span className="flex min-h-11 min-w-11 items-center justify-end gap-2 font-bold">
              <svg aria-hidden viewBox="0 0 20 20" className="size-5 shrink-0 fill-tinta">
                <circle cx="10" cy="5.5" r="4.5" />
                <path d="M1 20c0-5 4-8 9-8s9 3 9 8z" />
              </svg>
              <span className="min-w-0 truncate underline underline-offset-4">{estado in BLOCO ? 'Joana' : 'Marina'}</span>
            </span>
          )}
        </div>
      </header>
      <main id="conteudo" className="flex-1 pb-20">
        {children}
      </main>
      <footer className="border-t border-linha text-legenda">
        <nav aria-label="Estados do protótipo" className="margem-pagina flex flex-wrap items-center gap-x-6 py-4 font-semibold">
          <Link href={RAIZ_DO_PROTOTIPO} className="inline-flex min-h-11 items-center underline underline-offset-4">
            Ver todos os estados
          </Link>
          {posicao > 0 && (
            <Link href={irPara(nomes[posicao - 1]!)} className="inline-flex min-h-11 items-center underline underline-offset-4">
              Estado anterior
            </Link>
          )}
          {posicao >= 0 && posicao < nomes.length - 1 && (
            <Link href={irPara(nomes[posicao + 1]!)} className="inline-flex min-h-11 items-center underline underline-offset-4">
              Próximo estado
            </Link>
          )}
        </nav>
      </footer>
    </div>
  );
}
