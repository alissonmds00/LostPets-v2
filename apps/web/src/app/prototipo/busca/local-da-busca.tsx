'use client';

import { normalizarCep } from '@lost-pets/contracts';
import { useEffect, useRef, useState } from 'react';
import { botao } from '@/anuncios/componentes/botao';
import { BotaoDeAcao } from '@/identidade/componentes/botao-de-acao';
import { Campo } from '@/identidade/componentes/campo';
import { Comunicado } from '@/identidade/componentes/comunicado';
import { LINK_DE_TEXTO } from '@/publicacao/componentes/estilos';
import { mascararCep } from '@/publicacao/mascara-do-cep';
import { BarraDeLinks } from './barra-de-links';
import { CEPS, RAIOS, RECIFE, type FalhaDoAparelho, type Inicio, type PontoDePartida, type Raio } from './dados';

interface Props {
  raio?: Raio;
  ponto?: PontoDePartida;
  inicio: Inicio;
  hrefDoRaio: (raio: Raio) => string;
  onRaio: (raio: Raio) => void;
  onPonto: (ponto: PontoDePartida) => void;
  onLimpar: () => void;
}

/** Os elementos que recebem o foco quando o controle tocado sai da tela. */
type Alvo = 'resumo' | 'perto' | 'cep' | 'trocar' | 'informar-cep';

const ERRO_DO_CEP = {
  invalido: 'O CEP tem 8 números. Confira o que falta.',
  'nao-encontrado': 'Não encontramos este CEP. Confira os números ou use “Perto de mim”.',
};

const ATRASO_EM_MS = 1500;

/** De onde a busca mede e até que distância. Fica entre o filtro por tipo e os anúncios. */
export function LocalDaBusca({ raio, ponto, inicio, hrefDoRaio, onRaio, onPonto, onLimpar }: Props) {
  /** Aberto, traz o campo de CEP; com o filtro ligado, toma o lugar dos raios. */
  const [painel, setPainel] = useState(inicio.painel ?? false);
  const [aparelho, setAparelho] = useState<Inicio['aparelho']>(inicio.aparelho);
  const [cep, setCep] = useState(inicio.cep ?? { texto: '', situacao: 'digitando' as const });
  const bloco = useRef<HTMLDivElement>(null);
  const alvo = useRef<Alvo>(undefined);
  /** Só vale a resposta do último pedido, ao aparelho ou ao CEP. */
  const pedido = useRef(0);

  useEffect(() => {
    const elemento = alvo.current && bloco.current?.querySelector<HTMLElement>(`[data-foco="${alvo.current}"]`);
    if (!elemento) return;
    alvo.current = undefined;
    elemento.focus();
  });
  useEffect(() => () => void pedido.current++, []);

  /** Quem já foi para a lista enquanto esperava não perde o lugar. */
  function focar(novo: Alvo) {
    const atual = document.activeElement;
    if (!atual || atual === document.body || bloco.current?.contains(atual)) alvo.current = novo;
  }

  function reiniciar(aberto: boolean) {
    pedido.current++;
    setAparelho(undefined);
    setCep({ texto: '', situacao: 'digitando' });
    setPainel(aberto);
  }

  function chegar(novo: PontoDePartida) {
    focar('resumo');
    reiniciar(false);
    onPonto(novo);
  }

  function localizar() {
    if (aparelho === 'buscando') return;
    const este = ++pedido.current;
    setCep({ texto: '', situacao: 'digitando' });
    setAparelho('buscando');
    setTimeout(() => este === pedido.current && chegar(RECIFE), ATRASO_EM_MS);
  }

  function consultar(digitos: string, texto: string) {
    const este = ++pedido.current;
    setAparelho(undefined);
    setCep({ texto, situacao: 'consultando' });
    setTimeout(() => {
      if (este !== pedido.current) return;
      const resposta = CEPS[digitos];
      if (typeof resposta === 'object') chegar(resposta);
      else setCep({ texto, situacao: resposta ?? 'nao-encontrado' });
    }, ATRASO_EM_MS);
  }

  function escrever(novo: string) {
    const texto = mascararCep(novo);
    if (texto === cep.texto) return;
    const digitos = normalizarCep(texto);
    if (digitos) return consultar(digitos, texto);
    if (cep.situacao === 'consultando') pedido.current++;
    setCep({ texto, situacao: 'digitando' });
  }

  function confirmar() {
    const digitos = normalizarCep(cep.texto);
    if (!digitos) setCep({ ...cep, situacao: 'invalido' });
    else if (cep.situacao !== 'consultando') consultar(digitos, cep.texto);
  }

  const buscando = aparelho === 'buscando';
  const falha = aparelho && aparelho !== 'buscando' ? FALHAS[aparelho] : undefined;
  const consultando = cep.situacao === 'consultando';
  const erroDoCep = cep.situacao === 'invalido' || cep.situacao === 'nao-encontrado' ? ERRO_DO_CEP[cep.situacao] : undefined;

  return (
    <div ref={bloco} className="margem-pagina pt-3 pb-4 lg:pt-6 lg:pb-8">
      <span role="status" className="sr-only">
        {buscando ? 'Obtendo a localização…' : consultando ? 'Buscando o CEP…' : erroDoCep}
      </span>

      {!ponto && raio && !painel && !buscando && (
        <div className="mb-3 max-w-texto">
          <Comunicado tipo="informacao" titulo={`Este link busca a até ${raio} km de você`}>
            <p>Falta dizer onde você está. Por ora, a lista mostra o Brasil todo.</p>
          </Comunicado>
        </div>
      )}

      <div className="lg:flex lg:items-center lg:justify-between lg:gap-12">
        {ponto && (
          <div className="flex min-h-11 items-center justify-between gap-x-4 lg:justify-start lg:gap-x-6">
            <p
              id="local-da-busca"
              data-foco="resumo"
              tabIndex={-1}
              className="min-w-0 font-bold text-pretty focus:shadow-none focus:outline-none"
            >
              {raio ? `A até ${raio} km de ` : 'Brasil todo, com a distância até '}
              {ponto.cidadeUf ?? 'você'}
            </p>
            {!painel && (
              <div className="flex shrink-0 gap-4">
                <button
                  type="button"
                  data-foco="trocar"
                  onClick={() => {
                    alvo.current = 'perto';
                    reiniciar(true);
                  }}
                  aria-describedby="local-da-busca"
                  className={LINK_DE_TEXTO}
                >
                  Trocar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    alvo.current = 'perto';
                    reiniciar(false);
                    onLimpar();
                  }}
                  aria-describedby="local-da-busca"
                  className={LINK_DE_TEXTO}
                >
                  Limpar
                </button>
              </div>
            )}
          </div>
        )}
        {ponto && !painel && (
          <div className="mt-1 lg:mt-0">
            <BarraDeLinks
              nome="Filtrar por raio"
              className="flex"
              opcoes={RAIOS.map((valor) => ({ valor, conteudo: `${valor} km` }))}
              atual={raio}
              href={hrefDoRaio}
              onEscolher={onRaio}
            />
          </div>
        )}
      </div>

      {(!ponto || painel) && (
        <div className="flex items-center gap-4 sm:gap-6">
          <button
            type="button"
            data-foco="perto"
            onClick={localizar}
            aria-disabled={buscando || undefined}
            className={`${botao.secundario} relative flex-1 overflow-hidden max-[22.5rem]:px-2 sm:min-w-64 sm:flex-none`}
          >
            {!buscando && !falha && <Mira />}
            {buscando ? 'Obtendo o local…' : falha ? 'Tentar de novo' : 'Perto de mim'}
            {buscando && <span aria-hidden className="trilho-andamento absolute inset-x-0 bottom-0 h-1" />}
          </button>
          {painel ? (
            <button
              type="button"
              // Sem tirar o foco do campo: o erro do CEP incompleto empurraria o alvo antes do clique.
              onPointerDown={(evento) => evento.preventDefault()}
              onClick={() => {
                alvo.current = ponto ? 'trocar' : 'informar-cep';
                reiniciar(false);
              }}
              className={LINK_DE_TEXTO}
            >
              Cancelar
            </button>
          ) : (
            <button
              type="button"
              data-foco="informar-cep"
              onClick={() => {
                alvo.current = 'cep';
                reiniciar(true);
              }}
              className={LINK_DE_TEXTO}
            >
              Informar um CEP
            </button>
          )}
        </div>
      )}
      {!ponto && !painel && (
        <p className="mt-2 text-legenda text-tinta-suave">Usamos só o local aproximado, sem guardá-lo no site.</p>
      )}

      {painel && (
        <div className="mt-4 grid gap-4 lg:grid-cols-[repeat(2,28rem)] lg:gap-8">
          {falha && (
            <Comunicado tipo="erro" titulo={falha.titulo}>
              <p>{falha.texto}</p>
            </Comunicado>
          )}
          <div className="max-w-formulario space-y-3">
            <Campo
              id="cep-da-busca"
              data-foco="cep"
              rotulo="CEP"
              ajuda="A busca começa no 8º número, sem guardar o CEP."
              erro={erroDoCep}
              inputMode="numeric"
              autoComplete="postal-code"
              value={cep.texto}
              aria-busy={consultando || undefined}
              onChange={(evento) => escrever(evento.target.value)}
              onKeyDown={(evento) => {
                if (evento.key !== 'Enter') return;
                evento.preventDefault();
                confirmar();
              }}
              onBlur={() => cep.texto && !normalizarCep(cep.texto) && setCep({ ...cep, situacao: 'invalido' })}
            />
            {consultando && (
              <p
                aria-hidden
                className="relative flex h-12 items-center overflow-hidden rounded-controle bg-superficie px-3 font-bold text-tinta-suave"
              >
                Buscando o CEP…
                <span className="trilho-andamento absolute inset-x-0 bottom-0 h-1" />
              </p>
            )}
          </div>
          {cep.situacao === 'falha' && (
            <div className="max-w-formulario space-y-3">
              <Comunicado tipo="erro" titulo="Não conseguimos consultar o CEP">
                <p>Pode ser a sua conexão ou uma falha nossa. O que você digitou continua aqui.</p>
              </Comunicado>
              <BotaoDeAcao
                variante="secundario"
                onClick={() => {
                  alvo.current = 'cep';
                  confirmar();
                }}
              >
                Tentar de novo
              </BotaoDeAcao>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/** Todas com o campo de CEP logo abaixo, que é a saída (CA-68). */
const FALHAS: Record<FalhaDoAparelho, { titulo: string; texto: string }> = {
  negada: {
    titulo: 'A localização está bloqueada',
    texto: 'Informe um CEP, ou permita a localização no ícone ao lado do endereço do site (no iPhone, em Ajustes).',
  },
  indisponivel: {
    titulo: 'O aparelho não informou a localização',
    texto: 'Informe um CEP, ou ligue a localização e tente de novo.',
  },
  imprecisa: {
    titulo: 'A localização veio imprecisa demais',
    texto: 'A margem de erro foi de 3,4 km, e o máximo é 2 km. Informe um CEP, ou ligue o Wi-Fi e tente de novo.',
  },
  'fora-do-brasil': {
    titulo: 'Este ponto fica fora do Brasil',
    texto: 'O Lost Pets só tem anúncios do Brasil. Informe o CEP do lugar onde quer procurar.',
  },
};

function Mira() {
  return (
    <svg aria-hidden viewBox="0 0 20 20" className="size-5 shrink-0 fill-none stroke-current stroke-[2.5] max-[22.5rem]:hidden">
      <circle cx="10" cy="10" r="5.5" />
      <path d="M10 .5v4M10 15.5v4M.5 10h4M15.5 10h4" />
    </svg>
  );
}
