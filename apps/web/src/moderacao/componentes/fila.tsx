'use client';

import type { ItemDaFila, PaginaDaFila, PedidoDeLiberacao } from '@lost-pets/contracts';
import { unstable_rethrow, useRouter } from 'next/navigation';
import { useEffect, useState, useTransition } from 'react';
import { useVerMais, VerMais } from '@/anuncios/componentes/ver-mais';
import { Comunicado } from '@/identidade/componentes/comunicado';
import { buscarParteDaFila, liberarAnuncio, suspenderAnuncio, type RespostaDaDecisao } from '../acoes';
import { MODERACAO, urlDaModeracao } from '../rotas';
import { FilaVazia } from './fila-vazia';
import { FilaNaoCarregou } from './fila-nao-carregou';
import { fotosCobertas, ItemDaFilaDoAdministrador, type Decisao } from './item-da-fila';

interface Aviso {
  tipo: 'confirmacao' | 'informacao';
  titulo: string;
  texto: string;
  /** A versão do anúncio que saiu: leva o foco a cada aviso novo. */
  chave: string;
}

/** O que diz se o anúncio ainda é o que estava na tela: para voltar à fila, ele precisa de uma foto nova. */
const versao = ({ fotos }: ItemDaFila) => fotos.map(({ id }) => id).join();

/** O que basta para achar o anúncio na fila de novo. */
const lugar = ({ id, emAnaliseDesde }: ItemDaFila) => ({ id, emAnaliseDesde });

/**
 * O aviso da última decisão vive fora da lista, que recomeça quando o endereço muda de parte. `pagina` é `undefined` se
 * não carregou: lida de novo depois de uma decisão, a falha não tira da tela o que já estava nela.
 */
export function Fila({ pagina, cursor, agora }: { pagina: PaginaDaFila | undefined; cursor?: string; agora: Date }) {
  const [aviso, setAviso] = useState<Aviso>();
  const [ultima, setUltima] = useState({ pagina, cursor });
  if (pagina && pagina !== ultima.pagina) setUltima({ pagina, cursor });
  const parteInicial = pagina ?? (ultima.cursor === cursor ? ultima.pagina : undefined);

  if (!parteInicial) return <FilaNaoCarregou href={urlDaModeracao(cursor)} aviso={comunicadoDe(aviso)} />;
  return (
    <Itens
      key={cursor}
      parteInicial={parteInicial}
      doComeco={cursor === undefined}
      agora={agora}
      aviso={aviso}
      onAvisar={setAviso}
    />
  );
}

function comunicadoDe(aviso: Aviso | undefined) {
  return (
    aviso && (
      <div key={aviso.chave} className="mt-5 max-w-texto">
        <Comunicado tipo={aviso.tipo} titulo={aviso.titulo} focar>
          <p className="wrap-anywhere">{aviso.texto}</p>
        </Comunicado>
      </div>
    )
  );
}

interface Props {
  parteInicial: PaginaDaFila;
  /** Falso se o endereço é de uma parte seguinte. */
  doComeco: boolean;
  /** O instante do servidor, para o texto servido e o do navegador saírem iguais. */
  agora: Date;
  aviso: Aviso | undefined;
  onAvisar: (aviso: Aviso) => void;
}

/** Decidido, o item sai e o seguinte abre no lugar dele. */
function Itens({ parteInicial, doComeco, agora, aviso, onAvisar }: Props) {
  const { itens, cursor, lista, ...parte } = useVerMais({
    parteInicial,
    pedir: buscarParteDaFila,
    // O item novo vem fechado, e o botão "Analisar" recebe o foco. Se for o único, vem aberto: o foco vai ao título.
    focar: (ul, { id }) =>
      ul.querySelector<HTMLElement>(`[data-item="${id}"] :is(h2[tabindex], button)`)?.focus({ preventScroll: true }),
  });
  const [escolhido, setEscolhido] = useState<string>();
  /** As versões que não valem mais: as do que saiu da fila e as anteriores do que mudou. */
  const [superadas, setSuperadas] = useState<string[]>([]);
  /** O que foi lido de novo porque mudou. */
  const [relidos, setRelidos] = useState<ItemDaFila[]>([]);
  const [semConfirmacao, setSemConfirmacao] = useState<string[]>([]);
  const [decisao, setDecisao] = useState<{ id: string; qual: Decisao; em: 'decidindo' | 'falhou' | 'mudou' }>();
  const [, iniciar] = useTransition();

  // A página lida de novo depois de uma decisão traz o que mudou e o que entrou na fila.
  const lidos = [...itens, ...relidos, ...parteInicial.itens];
  const atuais = new Map(lidos.filter((item) => !superadas.includes(versao(item))).map((item) => [item.id, item]));
  // Cada um no lugar em que apareceu primeiro.
  const naFila = [...new Set(lidos.map(({ id }) => id))].flatMap((id) => atuais.get(id) ?? []);
  // O que espera há mais tempo já vem aberto.
  const aberto = naFila.find(({ id }) => id === escolhido) ?? naFila[0];
  const decidindo = decisao?.em === 'decidindo';

  // Uma parte seguinte sem anúncios não quer dizer que a fila está vazia. Um redirecionamento do servidor perderia a
  // resposta da decisão que a esvaziou.
  const router = useRouter();
  const voltar = !aberto && !cursor && !doComeco;
  useEffect(() => {
    if (voltar) router.replace(MODERACAO);
  }, [voltar, router]);

  function decidir(
    item: ItemDaFila,
    qual: Decisao,
    pedir: () => Promise<RespostaDaDecisao>,
    confirmado: { titulo: string; texto: string },
  ) {
    setDecisao({ id: item.id, qual, em: 'decidindo' });
    // Na transição, o redirecionamento da ação chega a quem navega.
    iniciar(async () => {
      let resposta: RespostaDaDecisao = 'sem-resposta';
      try {
        resposta = await pedir();
      } catch (excecao) {
        // O que não for do Next é a conexão que caiu.
        unstable_rethrow(excecao);
      }
      iniciar(() => {
        if (resposta === 'falha') return setDecisao({ id: item.id, qual, em: 'falhou' });
        if (resposta === 'sem-resposta') {
          setDecisao(undefined);
          return setSemConfirmacao((antes) => [...antes, versao(item)]);
        }
        setSuperadas((antes) => [...antes, ...lidos.filter(({ id }) => id === item.id).map(versao)]);
        if (typeof resposta === 'object') {
          const atual = resposta;
          setRelidos((antes) => [...antes, atual]);
          return setDecisao({ id: item.id, qual, em: 'mudou' });
        }
        setDecisao(undefined);
        setEscolhido(naFila[naFila.indexOf(item) + 1]?.id);
        onAvisar(
          resposta === 'decidido'
            ? { tipo: 'confirmacao', ...confirmado, chave: versao(item) }
            : {
                tipo: 'informacao',
                titulo: 'A sua decisão não foi gravada',
                texto: `“${item.titulo}” saiu da fila enquanto você analisava: já tinha sido decidido, ou o anunciante o mudou.`,
                chave: versao(item),
              },
        );
      });
    });
  }

  function liberar(item: ItemDaFila, fotos: PedidoDeLiberacao['fotos']) {
    const cobertura = fotosCobertas(fotos.filter(({ coberta }) => coberta).length);
    decidir(item, 'liberar', () => liberarAnuncio(lugar(item), { fotos }), {
      titulo: 'Anúncio liberado',
      texto: `“${item.titulo}” está no ar, ${cobertura}.`,
    });
  }

  function suspender(item: ItemDaFila) {
    decidir(item, 'suspender', () => suspenderAnuncio(lugar(item), { fotos: item.fotos.map(({ id }) => id) }), {
      titulo: 'Anúncio suspenso',
      texto: `“${item.titulo}” não vai ao ar.`,
    });
  }

  const comunicado = comunicadoDe(aviso);

  if (!aberto && !cursor) {
    return (
      <div className="margem-pagina">
        {comunicado}
        {doComeco && <FilaVazia />}
      </div>
    );
  }

  return (
    <div className="margem-pagina pt-5 lg:pt-14">
      <h1 className="letra-cartaz text-titulo lg:text-titulo-grande">Anúncios para decidir</h1>
      <p className="mt-3 max-w-texto text-pretty">
        O que espera há mais tempo vem primeiro. Nenhum deles aparece para o público.
      </p>
      {comunicado}
      <ul ref={lista} className={`mt-6 lg:mt-10 ${aberto === naFila[0] ? '' : 'border-t-2 border-tinta'}`}>
        {naFila.map((item) => (
          // Outra versão recomeça as marcações, o que já foi visto e a confirmação.
          <li key={versao(item)} data-item={item.id}>
            <ItemDaFilaDoAdministrador
              item={item}
              agora={agora}
              aberto={item === aberto}
              onAbrir={() => setEscolhido(item.id)}
              onLiberar={(fotos) => liberar(item, fotos)}
              onSuspender={() => suspender(item)}
              onTrocar={() => setDecisao(undefined)}
              parado={decidindo}
              decidindo={decisao?.id === item.id && decidindo ? decisao.qual : undefined}
              falhou={decisao?.id === item.id && decisao.em === 'falhou' ? decisao.qual : undefined}
              mudou={decisao?.id === item.id && decisao.em === 'mudou'}
              semConfirmacao={semConfirmacao.includes(versao(item))}
            />
          </li>
        ))}
      </ul>
      <VerMais
        {...parte}
        href={cursor && urlDaModeracao(cursor)}
        tituloDaFalha="Não foi possível carregar mais anúncios agora"
        classe="mt-10"
        classeDoBotao="sm:w-auto sm:min-w-52"
      />
    </div>
  );
}
