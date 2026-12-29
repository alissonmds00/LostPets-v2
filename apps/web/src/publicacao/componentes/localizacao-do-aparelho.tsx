'use client';

import type { Tipo } from '@lost-pets/contracts';
import type { ReactNode } from 'react';
import { BotaoDeAcao } from '@/identidade/componentes/botao-de-acao';
import { Comunicado } from '@/identidade/componentes/comunicado';
import type { SituacaoDaLocalizacao } from '../tipos';
import { LINK_DE_TEXTO } from './estilos';
import { Opcoes } from './opcoes';

const PERGUNTA: Record<Tipo, string> = {
  perdido: 'Você está perto do lugar onde o pet sumiu?',
  encontrado: 'Você está perto do lugar onde encontrou o pet?',
  doacao: 'Você está perto do lugar onde o pet está?',
};

interface Props {
  tipo: Tipo;
  situacao: SituacaoDaLocalizacao;
  /** O anúncio publicado já tem um ponto, e nada foi pedido ao aparelho. */
  mantida: boolean;
  /** Sem resposta, só abre a pergunta. */
  onResponder: (perto?: boolean) => void;
  onLocalizar: () => void;
  /** Na edição: desiste da troca e fica com a que o anúncio já tem. */
  onManter?: () => void;
  /** A API recusou o ponto. */
  erro?: string;
  /** O caminho de quem não está perto: o CEP do lugar (CA-62). */
  children: ReactNode;
}

/** Pergunta, explica o que será mostrado e só então pede a permissão (CA-43). */
export function LocalizacaoDoAparelho({ tipo, situacao, mantida, onResponder, onLocalizar, onManter, erro, children }: Props) {
  if (mantida && situacao.em === 'obtida') {
    return (
      <div data-foco="mantida" tabIndex={-1} className="space-y-2">
        <p className="font-bold">Localização</p>
        <p className="text-pretty">O anúncio continua com a localização que já tem.</p>
        <button type="button" onClick={() => onResponder()} className={LINK_DE_TEXTO}>
          Trocar a localização
        </button>
      </div>
    );
  }

  const falha = FALHAS[situacao.em as keyof typeof FALHAS];
  const buscando = situacao.em === 'buscando';
  // Fora do Brasil, o CEP também não serviria.
  const ofereceOCep = falha && situacao.em !== 'fora-do-brasil';
  return (
    <div className="space-y-5">
      <Opcoes
        id="localizacao"
        erro={erro}
        rotulo={PERGUNTA[tipo]}
        ajuda="Perto, o local vem do aparelho. De longe, você informa o CEP do lugar."
        empilhadas
        opcoes={[
          ['sim', 'Sim, estou perto'],
          ['nao', 'Não estou perto'],
        ]}
        valor={situacao.em === 'sem-resposta' ? undefined : situacao.em === 'longe' ? 'nao' : 'sim'}
        onEscolher={(resposta) => onResponder(resposta === 'sim')}
      />

      {situacao.em === 'longe' && children}

      {situacao.em === 'obtida' && (
        <>
          <Comunicado tipo="confirmacao" titulo="Localização obtida" focar>
            <p>Só a aproximada, de cerca de 1 km. O ponto exato foi descartado.</p>
          </Comunicado>
          <button type="button" onClick={onLocalizar} className={LINK_DE_TEXTO}>
            Obter de novo
          </button>
        </>
      )}

      {(situacao.em === 'perto' || buscando || falha) && (
        <>
          {falha ? (
            <Comunicado tipo="erro" titulo={falha.titulo} id="localizacao-falha">
              {falha.texto(situacao)}
            </Comunicado>
          ) : (
            <div className="space-y-2">
              <p className="font-bold">O que será mostrado</p>
              <ul className="list-disc space-y-1 pl-5 text-pretty">
                <li>No anúncio, aparecem o bairro, a cidade e o ponto de referência que você informar.</li>
                <li>Guardamos uma localização aproximada, de cerca de 1 km. O ponto exato não sai do seu aparelho.</li>
              </ul>
              <p className="text-pretty text-tinta-suave">Ao tocar no botão, o navegador vai pedir a sua permissão.</p>
            </div>
          )}
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            {ofereceOCep && <BotaoDeAcao onClick={() => onResponder(false)}>Informar o CEP do lugar</BotaoDeAcao>}
            <BotaoDeAcao
              variante={ofereceOCep ? 'secundario' : 'principal'}
              andamento={buscando && 'Buscando a localização…'}
              onClick={onLocalizar}
            >
              {falha ? 'Tentar de novo' : 'Usar a minha localização'}
            </BotaoDeAcao>
          </div>
        </>
      )}

      {onManter && !buscando && (
        <button type="button" onClick={onManter} className={LINK_DE_TEXTO}>
          Manter a localização atual
        </button>
      )}
    </div>
  );
}

/** Para cima: 2.010 m não podem aparecer como os 2 km permitidos. */
const quilometros = (metros: number) => `${new Intl.NumberFormat('pt-BR').format(Math.ceil(metros / 100) / 10)} km`;

const FALHAS: Record<
  'negada' | 'indisponivel' | 'imprecisa' | 'fora-do-brasil',
  { titulo: string; texto: (situacao: SituacaoDaLocalizacao) => ReactNode }
> = {
  negada: {
    titulo: 'A localização está bloqueada',
    texto: () => (
      <p>
        Você pode publicar pelo CEP do lugar. Se preferir a localização, permita-a no ícone ao lado do endereço do site (no
        iPhone, em Ajustes) e tente de novo.
      </p>
    ),
  },
  indisponivel: {
    titulo: 'O aparelho não informou a localização',
    texto: () => <p>Use o CEP do lugar, ou ligue a localização, vá para um lugar aberto e tente de novo.</p>,
  },
  imprecisa: {
    titulo: 'A localização veio imprecisa demais',
    texto: (situacao) => (
      <>
        {situacao.em === 'imprecisa' && (
          <p>A margem de erro foi de {quilometros(situacao.margemEmMetros)}, e o máximo é 2 km.</p>
        )}
        <p>Use o CEP do lugar, ou ligue o Wi-Fi e a localização precisa e tente de novo.</p>
      </>
    ),
  },
  'fora-do-brasil': {
    titulo: 'Este ponto fica fora do Brasil',
    texto: () => (
      <p>
        O Lost Pets só publica anúncios de lugares no Brasil. Se você está no Brasil, desligue aplicativos que mudam a
        localização e tente de novo.
      </p>
    ),
  },
};
