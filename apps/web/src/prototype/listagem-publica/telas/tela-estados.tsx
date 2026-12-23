import Link from 'next/link';
import { Moldura } from '../componentes/moldura';
import {
  ID_COM_QUATRO_FOTOS,
  ID_COM_TEXTO_LONGO,
  ID_COM_UMA_FOTO,
  ID_DE_DOACAO,
  ID_DE_ENCONTRADO,
} from '../dados';
import { RAIZ, urlDaLista, urlDoAnuncio } from '../rotas';

const GRUPOS: { titulo: string; links: [string, string][] }[] = [
  {
    titulo: 'Lista',
    links: [
      ['Todos os anúncios', urlDaLista()],
      ['Filtro por Doação', urlDaLista({ tipo: 'doacao' })],
      ['Vazio, com filtro', urlDaLista({ tipo: 'doacao', estado: 'vazio' })],
      ['Vazio, sem filtro', urlDaLista({ estado: 'vazio' })],
      ['Trocando de filtro', urlDaLista({ tipo: 'perdido', estado: 'filtrando' })],
      ['Carregando mais', urlDaLista({ estado: 'carregando-mais' })],
      ['Ver mais falhou', urlDaLista({ estado: 'ver-mais-falhou' })],
      ['Abrindo um anúncio', urlDaLista({ estado: 'abrindo' })],
      ['Erro ao carregar', urlDaLista({ estado: 'erro' })],
      ['Endereço inválido', `${RAIZ}?tipo=gato`],
      ['Foto que não carrega', urlDaLista({ estado: 'foto-falhou' })],
      ['Sem a faixa de demonstração', `${RAIZ}?demonstracao=nao`],
    ],
  },
  {
    titulo: 'Anúncio',
    links: [
      ['Perdido, quatro fotos', urlDoAnuncio(ID_COM_QUATRO_FOTOS)],
      ['Encontrado, duas fotos', urlDoAnuncio(ID_DE_ENCONTRADO)],
      ['Doação, uma foto', urlDoAnuncio(ID_DE_DOACAO)],
      ['Poucos dados, uma foto', urlDoAnuncio(ID_COM_UMA_FOTO)],
      ['Texto longo', urlDoAnuncio(ID_COM_TEXTO_LONGO)],
      ['Indisponível', urlDoAnuncio('nao-existe')],
      ['Erro ao carregar', urlDoAnuncio(ID_COM_QUATRO_FOTOS, 'erro')],
      ['Foto que não carrega', urlDoAnuncio(ID_COM_QUATRO_FOTOS, 'foto-falhou')],
    ],
  },
];

/** Índice do protótipo. Não faz parte do produto. */
export function TelaEstados() {
  return (
    <Moldura>
      <div className="margem-pagina pt-3 lg:pt-8">
        <h1 className="letra-cartaz text-titulo lg:text-titulo-grande">Estados das telas</h1>
        <div className="mt-8 grid gap-10 md:grid-cols-2">
          {GRUPOS.map((grupo) => (
            <section key={grupo.titulo}>
              <h2 className="text-titulo-cartao font-bold">{grupo.titulo}</h2>
              <ul className="mt-3 border-t-2 border-tinta">
                {grupo.links.map(([nome, href]) => (
                  <li key={nome} className="border-b border-linha">
                    <Link href={href} prefetch={false} className="flex min-h-12 items-center font-semibold hover:underline hover:underline-offset-4">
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
