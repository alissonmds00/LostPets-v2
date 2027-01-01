'use client';

import { useState, type ReactNode } from 'react';
import { useVerMais, VerMais } from '@/anuncios/componentes/ver-mais';
import { Comunicado } from '@/identidade/componentes/comunicado';
import type { ItemDaFila } from './dados';
import { FilaVazia } from './fila-vazia';
import { ItemDaFilaDoAdministrador, type Decisao, type Situacao } from './item-da-fila';
import { irPara } from './rotas';

type Aviso = { tipo: 'confirmacao' | 'informacao'; titulo: string; texto: string };

const liberado = (titulo: string, cobertura: string): Aviso => ({
  tipo: 'confirmacao', titulo: 'Anúncio liberado', texto: `“${titulo}” está no ar, ${cobertura}.`,
});
const suspenso = (titulo: string): Aviso => ({
  tipo: 'confirmacao', titulo: 'Anúncio suspenso', texto: `“${titulo}” não vai ao ar.`,
});

interface Props {
  itens: ItemDaFila[];
  /** Só no protótipo: como a tela começa. `situacao` vale para o primeiro item. */
  aviso?: Aviso;
  situacao?: Situacao;
  verMais?: 'carregando' | 'falhou';
}

const PARTE = 20;

/** A fila do administrador (CA-101). O que espera há mais tempo já vem aberto; decidido, ele sai e o seguinte abre. */
export function Fila({ itens: todos, aviso: avisoInicial, situacao, verMais }: Props) {
  const { itens, cursor, lista, ...parte } = useVerMais({
    parteInicial: { itens: todos.slice(0, PARTE), proximoCursor: todos.length > PARTE ? 'resto' : undefined },
    pedir: async () => {
      await new Promise((pronto) => setTimeout(pronto, 1200));
      return { itens: todos.slice(PARTE) };
    },
    focar: (ul, novo) => ul.querySelector<HTMLElement>(`[data-item="${novo.id}"] button`)?.focus({ preventScroll: true }),
  });
  const [decididos, setDecididos] = useState<string[]>([]);
  const [escolhido, setEscolhido] = useState<string>();
  const [aviso, setAviso] = useState(avisoInicial);
  const naFila = itens.filter(({ id }) => !decididos.includes(id));
  const aberto = naFila.find(({ id }) => id === escolhido) ?? naFila[0];

  function decidir({ id, titulo }: ItemDaFila, decisao: Decisao, cobertura: string) {
    // O seguinte abre no lugar do que saiu.
    setEscolhido(naFila[naFila.findIndex((item) => item.id === id) + 1]?.id);
    setDecididos([...decididos, id]);
    setAviso(decisao === 'liberar' ? liberado(titulo, cobertura) : suspenso(titulo));
  }

  const confirmacao: ReactNode = aviso && (
    // A chave leva o foco a cada confirmação nova.
    <div key={aviso.texto} className="mt-5 max-w-texto">
      <Comunicado tipo={aviso.tipo} titulo={aviso.titulo} focar>
        <p className="wrap-anywhere">{aviso.texto}</p>
      </Comunicado>
    </div>
  );
  if (!aberto) {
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
      <p className="mt-3 max-w-texto text-pretty">O que espera há mais tempo vem primeiro. Nenhum deles aparece para o público.</p>
      {confirmacao}
      <ul ref={lista} className={`mt-6 lg:mt-10 ${aberto === naFila[0] ? '' : 'border-t-2 border-tinta'}`}>
        {naFila.map((item, i) => (
          <li key={item.id} data-item={item.id}>
            <ItemDaFilaDoAdministrador
              item={item}
              aberto={item === aberto}
              onAbrir={() => setEscolhido(item.id)}
              onDecidir={(decisao, cobertura) => decidir(item, decisao, cobertura)}
              inicio={i === 0 && decididos.length === 0 ? situacao : undefined}
            />
          </li>
        ))}
      </ul>
      <VerMais
        {...parte}
        carregando={parte.carregando || verMais === 'carregando'}
        falhou={parte.falhou || verMais === 'falhou'}
        href={cursor && irPara('fila-cheia')}
        tituloDaFalha="Não foi possível carregar mais anúncios agora"
        classe="mt-10"
        classeDoBotao="sm:w-auto sm:min-w-52"
      />
    </div>
  );
}
