'use client';

import type { ItemDaFila, PaginaDaFila, PedidoDeLiberacao } from '@lost-pets/contracts';
import { unstable_rethrow } from 'next/navigation';
import { useState, useTransition } from 'react';
import { useVerMais, VerMais } from '@/anuncios/componentes/ver-mais';
import { Comunicado } from '@/identidade/componentes/comunicado';
import { buscarParteDaFila, liberarAnuncio } from '../acoes';
import { urlDaModeracao } from '../rotas';
import { FilaVazia } from './fila-vazia';
import { fotosCobertas, ItemDaFilaDoAdministrador } from './item-da-fila';

/**
 * Decidido, o item sai e o seguinte abre no lugar dele. `agora` é o instante do servidor, para o texto servido e o do
 * navegador saírem iguais.
 */
export function Fila({ parteInicial, agora }: { parteInicial: PaginaDaFila; agora: Date }) {
  const { itens, cursor, lista, ...parte } = useVerMais({
    parteInicial,
    pedir: buscarParteDaFila,
    // O item novo vem fechado, e o botão "Analisar" recebe o foco. Se for o único, vem aberto: o foco vai ao título.
    focar: (ul, { id }) =>
      ul.querySelector<HTMLElement>(`[data-item="${id}"] :is(h2[tabindex], button)`)?.focus({ preventScroll: true }),
  });
  const [escolhido, setEscolhido] = useState<string>();
  const [decididos, setDecididos] = useState<ItemDaFila[]>([]);
  const [decisao, setDecisao] = useState<{ id: string; em: 'decidindo' | 'falhou' }>();
  const [aviso, setAviso] = useState<string>();
  const [, iniciar] = useTransition();

  // A página lida de novo depois de uma decisão traz o que mudou e o que entrou na fila.
  const atuais = [...new Map([...itens, ...parteInicial.itens].map((item) => [item.id, item])).values()];
  // O mesmo anúncio pode voltar à fila, com outro instante.
  const naFila = atuais.filter(
    (item) => !decididos.some(({ id, emAnaliseDesde }) => id === item.id && emAnaliseDesde === item.emAnaliseDesde),
  );
  // O que espera há mais tempo já vem aberto.
  const aberto = naFila.find(({ id }) => id === escolhido) ?? naFila[0];
  const decidindo = decisao?.em === 'decidindo';

  function liberar(item: ItemDaFila, fotos: PedidoDeLiberacao['fotos']) {
    setDecisao({ id: item.id, em: 'decidindo' });
    // Na transição, o redirecionamento da ação chega a quem navega.
    iniciar(async () => {
      let resposta: Awaited<ReturnType<typeof liberarAnuncio>> = 'falha';
      try {
        resposta = await liberarAnuncio(item.id, { fotos });
      } catch (excecao) {
        // O que não for do Next é a conexão que caiu.
        unstable_rethrow(excecao);
      }
      iniciar(() => {
        if (resposta === 'falha') return setDecisao({ id: item.id, em: 'falhou' });
        setDecisao(undefined);
        setEscolhido(naFila[naFila.indexOf(item) + 1]?.id);
        setDecididos((antes) => [...antes, item]);
        setAviso(`“${item.titulo}” está no ar, ${fotosCobertas(fotos.filter(({ coberta }) => coberta).length)}.`);
      });
    });
  }

  const confirmacao = aviso && (
    // A chave leva o foco a cada confirmação nova.
    <div key={decididos.length} className="mt-5 max-w-texto">
      <Comunicado tipo="confirmacao" titulo="Anúncio liberado" focar>
        <p className="wrap-anywhere">{aviso}</p>
      </Comunicado>
    </div>
  );

  if (!aberto && !cursor) {
    return (
      <div className="margem-pagina">
        {confirmacao}
        <FilaVazia />
      </div>
    );
  }

  return (
    <div className="margem-pagina pt-5 lg:pt-14">
      <h1 className="letra-cartaz text-titulo lg:text-titulo-grande">Anúncios para decidir</h1>
      <p className="mt-3 max-w-texto text-pretty">
        O que espera há mais tempo vem primeiro. Nenhum deles aparece para o público.
      </p>
      {confirmacao}
      <ul ref={lista} className={`mt-6 lg:mt-10 ${aberto === naFila[0] ? '' : 'border-t-2 border-tinta'}`}>
        {naFila.map((item) => (
          <li key={item.id} data-item={item.id}>
            <ItemDaFilaDoAdministrador
              item={item}
              agora={agora}
              aberto={item === aberto}
              onAbrir={() => setEscolhido(item.id)}
              onLiberar={(fotos) => liberar(item, fotos)}
              parado={decidindo}
              falhou={decisao?.id === item.id && !decidindo}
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
