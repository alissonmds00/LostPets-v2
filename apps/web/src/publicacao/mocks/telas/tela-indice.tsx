import Link from 'next/link';
import {
  TEXTO_DOS_TERMOS,
  urlDaLista,
  urlDeEditar,
  urlDeEntrar,
  urlDePublicar,
  urlDoAnuncio,
  urlDosTermos,
  type EstadoDaLista,
  type EstadoDeEditar,
  type EstadoDeEntrar,
  type EstadoDePublicar,
  type EstadoDoAnuncio,
  type EstadoDosTermos,
} from '../rotas';
import { Moldura } from './moldura';

// Registros completos: o tipo acusa o estado novo que ficar sem link.
const PUBLICAR: Record<EstadoDePublicar, string> = {
  inicio: 'Tipo',
  limite: 'Limite atingido, no lugar do primeiro passo',
  'nao-abriu': 'Formulário que não abriu',
  fotos: 'Fotos: vazio',
  'fotos-preparando': 'Fotos: preparando',
  'fotos-escolhidas': 'Fotos: 3 escolhidas',
  'fotos-cheias': 'Fotos: 5, o máximo',
  'fotos-recusadas': 'Fotos: recusadas por formato, tamanho e arquivo ilegível',
  'fotos-faltando': 'Fotos: continuar sem nenhuma',
  pet: 'O pet',
  'pet-invalido': 'O pet: campos inválidos',
  local: 'Onde e quando: a pergunta',
  'local-perto': 'Onde e quando: antes de pedir a permissão',
  'local-buscando': 'Onde e quando: buscando',
  'local-obtido': 'Onde e quando: localização obtida',
  'local-preenchido': 'Onde e quando: preenchido',
  'local-longe': 'Onde e quando: longe do local',
  'local-negada': 'Onde e quando: permissão negada',
  'local-indisponivel': 'Onde e quando: localização indisponível',
  'local-imprecisa': 'Onde e quando: imprecisa, acima de 2 km',
  'local-fora-do-brasil': 'Onde e quando: fora do Brasil',
  'local-cidades-carregando': 'Onde e quando: carregando as cidades',
  'local-cidades-falha': 'Onde e quando: cidades que não carregaram',
  'local-invalido': 'Onde e quando: campos inválidos',
  'local-doacao': 'Onde e quando: Doação, sem data',
  textos: 'Título, descrição e contato',
  'textos-invalidos': 'Título, descrição e contato: campos inválidos',
  'textos-longos': 'Título, descrição e contato: textos longos',
  'textos-recarregada': 'Título, descrição e contato: página recarregada',
  conferir: 'Conferir: Perdido',
  'conferir-encontrado': 'Conferir: Encontrado',
  'conferir-doacao': 'Conferir: Doação',
  'conferir-longo': 'Conferir: dados longos',
  'conferir-recarregada': 'Conferir: página recarregada',
  'conferir-enviando': 'Conferir: enviando',
  'conferir-falha': 'Conferir: falha',
  'conferir-sem-resposta': 'Conferir: sem resposta',
  'conferir-sessao-vencida': 'Conferir: sessão vencida',
  'conferir-limite': 'Conferir: limite atingido no envio',
  'conferir-foto-recusada': 'Conferir: foto recusada no envio',
};

const EDITAR: Record<EstadoDeEditar, string> = {
  conferir: 'Abre em Conferir',
  fotos: 'Alterar as fotos',
  local: 'Alterar o local, com a localização mantida',
  'local-trocando': 'Trocar a localização estando longe',
  salvando: 'Salvando',
  falha: 'Falha',
  'sem-resposta': 'Sem resposta',
  'saiu-do-ar': 'Saiu do ar durante a edição',
  encerrado: 'Anúncio que não pode ser editado',
  'outra-conta': 'Anúncio de outra conta',
  'nao-abriu': 'Anúncio que não carregou',
};

const ANUNCIO: Record<EstadoDoAnuncio, string> = {
  'recem-publicado': 'Recém-publicado',
  'link-copiado': 'Recém-publicado: link copiado',
  'nao-copiou': 'Recém-publicado: link que não foi copiado',
  editado: 'Depois de editar',
  proprio: 'O próprio anúncio',
  longo: 'O próprio anúncio, com dados longos',
  visitante: 'Visitante',
  'outro-usuario': 'Quem entrou e não é o anunciante',
  'sem-aceite': 'Quem entrou e não aceitou os termos',
  'nome-longo': 'Quem entrou, com nome longo',
};

const LISTA: Record<EstadoDaLista, string> = { visitante: 'Visitante', usuario: 'Quem entrou' };
const ENTRAR: Record<EstadoDeEntrar, string> = {
  'para-publicar': 'Vindo de "Publicar anúncio"',
  'sessao-vencida': 'Sessão vencida no envio',
};
const OS_TERMOS: Record<EstadoDosTermos, string> = {
  'versao-nova': 'O que mudou, para quem já aceitou',
  'primeiro-acesso': 'Primeiro acesso',
};

function links<T extends string>(nomes: Record<T, string>, url: (estado: T) => string): [string, string][] {
  return (Object.entries(nomes) as [T, string][]).map(([estado, nome]) => [nome, url(estado)]);
}

const COLUNAS: { titulo: string; links: [string, string][] }[][] = [
  [{ titulo: 'Publicar', links: links(PUBLICAR, urlDePublicar) }],
  [
    { titulo: 'Editar', links: links(EDITAR, urlDeEditar) },
    { titulo: 'Anúncio', links: links(ANUNCIO, urlDoAnuncio) },
    { titulo: 'Lista e cabeçalho', links: links(LISTA, urlDaLista) },
    { titulo: 'Entrar', links: links(ENTRAR, urlDeEntrar) },
    { titulo: 'Termos', links: [...links(OS_TERMOS, urlDosTermos), ['Texto completo', TEXTO_DOS_TERMOS]] },
  ],
];

/** Índice do protótipo. Não faz parte do produto. */
export function TelaIndice() {
  return (
    <Moldura>
      <div className="margem-pagina pt-5 lg:pt-14">
        <h1 className="letra-cartaz text-titulo lg:text-titulo-grande">Protótipo da publicação de anúncio</h1>
        <div className="mt-3 max-w-texto space-y-3 text-pretty">
          <p>
            Para o caminho completo, comece pela{' '}
            <Link href={urlDaLista()} className="font-bold underline underline-offset-4">
              lista vista por um visitante
            </Link>{' '}
            e toque em Publicar anúncio.
          </p>
          <p>
            Câmera, galeria e localização são simuladas: as fotos são de exemplo, e nada é pedido ao aparelho. Minas
            Gerais tem 26 cidades de amostra. Para o WhatsApp, use um número inventado, como (31) 90000-0000.
          </p>
        </div>
        <div className="mt-10 grid items-start gap-x-16 md:grid-cols-2">
          {COLUNAS.map((grupos) => (
            <div key={grupos[0]!.titulo}>
              {grupos.map((grupo) => (
                <section key={grupo.titulo} className="mb-10">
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
          ))}
        </div>
      </div>
    </Moldura>
  );
}
