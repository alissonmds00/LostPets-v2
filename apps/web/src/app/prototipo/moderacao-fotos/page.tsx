// Descartável: protótipo de moderacao-fotos, com dados inventados e sem backend. Sai quando a feature entrar.
import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { botao } from '@/anuncios/componentes/botao';
import { Recado } from '@/anuncios/componentes/recado';
import { TentarDeNovo } from '@/anuncios/componentes/tentar-de-novo';
import {
  ATRASADO, A_EDITAR, COMPRIDO, FILA, FILA_CURTA, MEUS_ANUNCIOS, PRINCIPAL_COBERTA, RETIDO, RETIDO_COM_OUTRAS_FOTOS,
  SEGUNDA_COBERTA, UMA_FOTO_COBERTA,
} from './dados';
import { Detalhe } from './detalhe';
import { Edicao } from './edicao';
import { Espera, Publicado } from './espera';
import { Fila } from './fila';
import { FilaVazia } from './fila-vazia';
import { Lista } from './lista';
import { MeusAnuncios } from './meus-anuncios';
import { Moldura, type Conta } from './moldura';
import { RAIZ_DO_PROTOTIPO, irPara } from './rotas';
import { SecoesDosTermos, TermosQueMudaram } from './termos';

export const metadata: Metadata = { title: 'Protótipo: moderação de fotos' };

interface Tela {
  rotulo: string;
  tela: () => ReactNode;
  /** Só do administrador: quantos anúncios o menu diz. Ausente, a contagem falhou. */
  pendencias?: number;
}

interface Grupo {
  titulo: string;
  conta: Conta;
  telas: Record<string, Tela>;
}

const publicado = MEUS_ANUNCIOS.find(({ id }) => id === PRINCIPAL_COBERTA.id)!;
const editado = MEUS_ANUNCIOS.find(({ id }) => id === A_EDITAR.id)!;

const aviso = (titulo: string, texto: string, acao: ReactNode) => (
  <div className="margem-pagina">
    <Recado titulo={titulo} texto={texto} acao={acao} />
  </div>
);

const saida = (href: string, texto: string) => (
  <Link href={href} className={`${botao.principal} w-full sm:w-auto sm:min-w-52`}>
    {texto}
  </Link>
);

const GRUPOS: Grupo[] = [
  {
    titulo: 'Espera depois de publicar',
    conta: 'anunciante',
    telas: {
      'espera-ao-vivo': { rotulo: 'Do começo ao fim: abre o anúncio em 5 segundos', tela: () => <Espera anuncio={publicado} situacao="conferindo" aoVivo /> },
      espera: { rotulo: 'Em andamento', tela: () => <Espera anuncio={publicado} situacao="conferindo" /> },
      'espera-edicao': { rotulo: 'Em andamento, depois de editar com foto nova', tela: () => <Espera anuncio={editado} situacao="conferindo" edicao /> },
      'espera-pronta': { rotulo: 'Pronta: o anúncio abre', tela: () => <Detalhe anuncio={PRINCIPAL_COBERTA} seu doAnunciante aviso={<Publicado />} /> },
      'espera-demorada': { rotulo: 'Demorada', tela: () => <Espera anuncio={publicado} situacao="demorou" /> },
      'espera-falhou': { rotulo: 'Consulta que falhou', tela: () => <Espera anuncio={publicado} situacao="falhou" /> },
    },
  },
  {
    titulo: 'Foto coberta',
    conta: 'visitante',
    telas: {
      lista: { rotulo: 'Na lista', tela: () => <Lista /> },
      'detalhe-principal-coberta': { rotulo: 'No detalhe, a principal', tela: () => <Detalhe anuncio={PRINCIPAL_COBERTA} /> },
      'detalhe-revelada': { rotulo: 'No detalhe, revelada', tela: () => <Detalhe anuncio={PRINCIPAL_COBERTA} reveladaNoInicio /> },
      'detalhe-segunda-coberta': { rotulo: 'No detalhe, a segunda de quatro', tela: () => <Detalhe anuncio={SEGUNDA_COBERTA} inicio={1} /> },
      'detalhe-unica-coberta': { rotulo: 'No detalhe, a única', tela: () => <Detalhe anuncio={UMA_FOTO_COBERTA} /> },
    },
  },
  {
    titulo: 'Fila do administrador',
    conta: 'administrador',
    telas: {
      fila: { rotulo: 'Três anúncios, para usar do começo ao fim', pendencias: 3, tela: () => <Fila itens={FILA_CURTA} /> },
      'fila-cheia': { rotulo: 'Cheia, com “Ver mais”', pendencias: 22, tela: () => <Fila itens={FILA} /> },
      'fila-carregando': { rotulo: '“Ver mais” carregando', pendencias: 22, tela: () => <Fila itens={FILA} verMais="carregando" /> },
      'fila-ver-mais-falhou': { rotulo: '“Ver mais” em falha', pendencias: 22, tela: () => <Fila itens={FILA} verMais="falhou" /> },
      'fila-vazia': { rotulo: 'Vazia', pendencias: 0, tela: () => <div className="margem-pagina"><FilaVazia /></div> },
      'fila-falhou': {
        rotulo: 'Falha ao carregar',
        tela: () => aviso(
          'Não foi possível carregar a fila agora',
          'Pode ser a sua conexão ou uma falha nossa. Nenhum anúncio mudou. Espere alguns segundos e tente de novo.',
          <TentarDeNovo href={irPara('fila-falhou')} />,
        ),
      },
      'fila-retido': { rotulo: 'Item retido, com a foto coberta', pendencias: 1, tela: () => <Fila itens={[RETIDO]} /> },
      'fila-atrasado': { rotulo: 'Item atrasado', pendencias: 1, tela: () => <Fila itens={[ATRASADO]} /> },
      'fila-comprido': { rotulo: 'Item com 5 fotos e textos longos', pendencias: 1, tela: () => <Fila itens={[COMPRIDO]} /> },
      'fila-decidindo': { rotulo: 'Decidindo', pendencias: 1, tela: () => <Fila itens={[RETIDO]} situacao={{ em: 'decidindo', decisao: 'liberar' }} /> },
      'fila-decisao-falhou': { rotulo: 'Decisão que falhou', pendencias: 1, tela: () => <Fila itens={[RETIDO]} situacao={{ em: 'falha', decisao: 'liberar' }} /> },
      'fila-suspender': { rotulo: 'Confirmação da suspensão', pendencias: 1, tela: () => <Fila itens={[RETIDO]} situacao={{ em: 'confirmando' }} /> },
      'fila-fotos-mudaram': { rotulo: 'O anúncio mudou: fotos trocadas', pendencias: 1, tela: () => <Fila itens={[RETIDO_COM_OUTRAS_FOTOS]} situacao={{ em: 'mudou' }} /> },
      'fila-saiu': {
        rotulo: 'O anúncio mudou: não espera mais decisão',
        pendencias: 2,
        tela: () => (
          <Fila
            itens={[RETIDO, ATRASADO]}
            aviso={{
              tipo: 'informacao',
              titulo: 'A sua decisão não foi gravada',
              texto: `“${COMPRIDO.titulo}” saiu da fila enquanto você analisava: já tinha sido decidido, ou o anunciante o mudou.`,
            }}
          />
        ),
      },
      'fila-liberado': {
        rotulo: 'Depois de liberar',
        pendencias: 2,
        tela: () => (
          <Fila
            itens={[RETIDO, ATRASADO]}
            aviso={{ tipo: 'confirmacao', titulo: 'Anúncio liberado', texto: `“${COMPRIDO.titulo}” está no ar, com 2 fotos cobertas.` }}
          />
        ),
      },
      'fila-suspenso': {
        rotulo: 'Depois de suspender',
        pendencias: 2,
        tela: () => (
          <Fila
            itens={[RETIDO, ATRASADO]}
            aviso={{ tipo: 'confirmacao', titulo: 'Anúncio suspenso', texto: `“${COMPRIDO.titulo}” não vai ao ar.` }}
          />
        ),
      },
      'fila-endereco-invalido': {
        rotulo: 'Endereço que não entendemos',
        pendencias: 3,
        tela: () => aviso(
          'Não entendemos este endereço',
          'O link pode ter sido copiado pela metade ou alterado. Veja a fila desde o anúncio que espera há mais tempo.',
          saida(irPara('fila'), 'Ver a fila'),
        ),
      },
    },
  },
  {
    titulo: 'Menu do administrador',
    conta: 'administrador',
    telas: {
      'menu-zero': { rotulo: 'Nenhuma pendência', pendencias: 0, tela: () => <Lista /> },
      'menu-uma': { rotulo: 'Uma', pendencias: 1, tela: () => <Lista /> },
      'menu-varias': { rotulo: 'Várias', pendencias: 22, tela: () => <Lista /> },
      'menu-sem-contagem': { rotulo: 'Contagem indisponível', tela: () => <Lista /> },
    },
  },
  {
    titulo: 'Para quem anunciou',
    conta: 'anunciante',
    telas: {
      'meus-anuncios': { rotulo: 'Meus anúncios, com Em análise e Suspenso', tela: () => <MeusAnuncios /> },
      'editar-em-analise': { rotulo: 'Editar um anúncio Em análise', tela: () => <Edicao anuncio={{ ...A_EDITAR, estado: 'em_analise' }} /> },
      'editar-ativo': { rotulo: 'Editar um anúncio no ar', tela: () => <Edicao anuncio={{ ...A_EDITAR, estado: 'ativo' }} /> },
      'editar-suspenso': {
        rotulo: 'Editar um anúncio Suspenso',
        tela: () => aviso(
          'Este anúncio não pode mais ser alterado',
          'Ele está Suspenso: foi retirado do ar pela administração. Só dá para corrigir um anúncio enquanto ele está no ar ou em análise.',
          saida(irPara('meus-anuncios'), 'Ver meus anúncios'),
        ),
      },
      'seu-aberta': { rotulo: 'O próprio anúncio, com uma foto que os outros veem coberta', tela: () => <Detalhe anuncio={PRINCIPAL_COBERTA} seu doAnunciante /> },
    },
  },
  {
    titulo: 'Termos',
    conta: 'anunciante',
    telas: {
      termos: { rotulo: 'Resumo da versão nova', tela: () => <TermosQueMudaram /> },
      'termos-texto': { rotulo: 'Seções que mudam', tela: () => <SecoesDosTermos /> },
    },
  },
];

/** Destino dos links que não são telas a aprovar. */
const FORA: Tela = {
  rotulo: '',
  tela: () => aviso('Esta tela já existe e não muda', 'Ela ficou fora deste protótipo.', saida(RAIZ_DO_PROTOTIPO, 'Ver todos os estados')),
};

const NOMES = GRUPOS.flatMap(({ telas }) => Object.keys(telas));

export default async function Pagina({ searchParams }: { searchParams: Promise<{ estado?: string }> }) {
  const { estado = '' } = await searchParams;
  const grupo = GRUPOS.find(({ telas }) => Object.hasOwn(telas, estado));
  const tela = grupo?.telas[estado] ?? (estado === 'fora' ? FORA : undefined);
  if (tela) {
    const posicao = NOMES.indexOf(estado);
    return (
      // `key`: trocar de estado pelo endereço recomeça a tela.
      <Moldura
        key={estado}
        conta={grupo?.conta ?? 'visitante'}
        pendencias={tela.pendencias}
        naFila={estado.startsWith('fila')}
        semPublicar={estado.startsWith('editar') || estado === 'termos'}
        anterior={NOMES[posicao - 1]}
        proximo={posicao >= 0 ? NOMES[posicao + 1] : undefined}
      >
        {tela.tela()}
      </Moldura>
    );
  }
  return (
    <main className="margem-pagina py-10">
      <h1 className="letra-cartaz text-titulo lg:text-titulo-grande">Protótipo: moderação de fotos</h1>
      <p className="mt-3 max-w-texto text-pretty">
        Nada é gravado. As fotos “cobertas” e “retidas” são ilustrações comuns de pets, no lugar das que seriam fortes.
      </p>
      {GRUPOS.map(({ titulo, telas }) => (
        <section key={titulo} className="mt-10 border-t-2 border-tinta pt-4">
          <h2 className="text-titulo-cartao font-bold">{titulo}</h2>
          <ul className="mt-2 gap-x-8 sm:columns-2 lg:columns-3">
            {Object.entries(telas).map(([nome, { rotulo }]) => (
              <li key={nome} className="break-inside-avoid">
                <Link href={irPara(nome)} className="inline-flex min-h-11 items-center font-bold underline underline-offset-4">
                  {rotulo}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
