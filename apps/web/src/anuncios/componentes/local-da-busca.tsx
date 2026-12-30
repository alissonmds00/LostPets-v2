'use client';

import type { PontoDePartida } from '@lost-pets/contracts';
import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { BotaoDeAcao } from '@/identidade/componentes/botao-de-acao';
import { Campo } from '@/identidade/componentes/campo';
import { Comunicado } from '@/identidade/componentes/comunicado';
import { LINK_DE_TEXTO } from '@/publicacao/componentes/estilos';
import { mascararCep } from '@/publicacao/mascara-do-cep';
import { conferirPonto, consultarCepDeBusca } from '../acoes';
import { apagarPontoDePartida } from '../cookie-do-ponto';
import { urlDaLista } from '../rotas';
import { RAIOS, rotuloDoPonto } from '../rotulos';
import { BarraDeLinks } from './barra-de-links';
import { botao } from './botao';
import { useBusca } from './busca';

interface Cep {
  texto: string;
  situacao: 'digitando' | 'invalido' | 'consultando' | 'nao-encontrado' | 'falha';
}

/** Do navegador ao web. Acima da espera do web pela API, para a resposta dele chegar antes. */
const ESPERA_DA_CONFERENCIA_MS = 10_000;

const CEP_VAZIO: Cep = { texto: '', situacao: 'digitando' };

const ERRO_DO_CEP: Partial<Record<Cep['situacao'], string>> = {
  invalido: 'O CEP tem 8 números. Confira o que falta.',
  'nao-encontrado': 'Não encontramos este CEP. Confira os números ou use “Perto de mim”.',
};

interface Falha {
  titulo: string;
  texto: string;
}

/** Todas com o campo de CEP logo abaixo, que é a saída (CA-68). */
const NEGADA: Falha = {
  titulo: 'A localização está bloqueada',
  texto: 'Informe um CEP, ou permita a localização no ícone ao lado do endereço do site (no iPhone, em Ajustes).',
};
const INDISPONIVEL: Falha = {
  titulo: 'O aparelho não informou a localização',
  texto: 'Informe um CEP, ou ligue a localização e tente de novo.',
};
const SEM_CONEXAO: Falha = {
  titulo: 'Não conseguimos conferir o local',
  texto: 'Pode ser a sua conexão ou uma falha nossa. Informe um CEP, ou tente de novo.',
};
const imprecisa = (margem: string): Falha => ({
  titulo: 'A localização veio imprecisa demais',
  texto: `A margem de erro foi de ${margem}, e o máximo é 2 km. Informe um CEP, ou ligue o Wi-Fi e tente de novo.`,
});
const FORA_DO_BRASIL: Falha = {
  titulo: 'Este ponto fica fora do Brasil',
  texto: 'O Lost Pets só tem anúncios do Brasil. Informe o CEP do lugar onde quer procurar.',
};

/** Os 8 números e o hífen da máscara. O esquema do contrato traria o Zod para o navegador. */
const estaCompleto = (texto: string) => texto.length === 9;

/** De onde a busca mede e até que distância. Fica entre o filtro por tipo e os anúncios. */
export function LocalDaBusca() {
  const { atual, buscar } = useBusca();
  const { tipo, raio, ponto } = atual;
  /** Aberto, traz o campo de CEP; com ponto de partida, toma o lugar dos raios. */
  const [painel, setPainel] = useState(false);
  const [buscando, setBuscando] = useState(false);
  const [cep, setCep] = useState(CEP_VAZIO);
  /** Por que "Perto de mim" não deu certo. O ponto de partida anterior continua valendo. */
  const [falha, setFalha] = useState<Falha>();
  const bloco = useRef<HTMLDivElement>(null);
  /** Só vale a resposta do último pedido, ao aparelho ou ao CEP. */
  const pedido = useRef(0);
  // O raio pode mudar, ao voltar no histórico, enquanto a resposta não chega.
  const raioAtual = useRef(raio);
  useEffect(() => {
    raioAtual.current = raio;
  });

  function reiniciar(aberto: boolean) {
    pedido.current++;
    setBuscando(false);
    setCep(CEP_VAZIO);
    setFalha(undefined);
    setPainel(aberto);
  }

  const focar = (alvo: string) => bloco.current?.querySelector<HTMLElement>(`[data-foco="${alvo}"]`)?.focus();

  /** O controle tocado sai da tela, e o foco vai para `alvo`, que só existe depois da mudança. */
  function mostrarPainel(aberto: boolean, alvo: string) {
    flushSync(() => reiniciar(aberto));
    focar(alvo);
  }

  async function partirDe(novo: PontoDePartida, este: number) {
    // Só agora: trazem o esquema Zod, que a lista não leva para o navegador.
    const [{ gravarPontoDePartida }, { RAIO_PADRAO }] = await Promise.all([
      import('../ponto-de-partida'),
      import('@lost-pets/contracts'),
    ]);
    // Quem já saiu da página não é trazido de volta.
    if (este !== pedido.current || !bloco.current) return;
    gravarPontoDePartida(novo);
    // Quem foi para a lista enquanto esperava não perde o lugar.
    const foco = document.activeElement;
    const perdeOFoco = !foco || foco === document.body || bloco.current.contains(foco);
    reiniciar(false);
    buscar({ ponto: novo, raio: raioAtual.current ?? RAIO_PADRAO }, perdeOFoco ? 'resumo' : undefined);
  }

  async function localizar() {
    if (buscando) return;
    const este = ++pedido.current;
    setCep(CEP_VAZIO);
    setFalha(undefined);
    setBuscando(true);
    // O que lança aqui é a rede: os módulos ou a conferência do ponto não chegam.
    let motivo = SEM_CONEXAO;
    try {
      const { localizar: pedirAoAparelho, quilometros } = await import('@/publicacao/servicos/localizacao');
      const resposta = await pedirAoAparelho();
      if (resposta.em === 'obtida') {
        const { latitude, longitude } = resposta;
        // shortcut: a ação presa não é cancelada, e as seguintes esperam por ela até a troca de filtro ou a queda da
        // conexão. Se isso aparecer no uso, trocar a ação por um `fetch` com `AbortSignal`.
        const onde = await Promise.race([
          conferirPonto({ latitude, longitude }),
          new Promise<'falha'>((resolver) => setTimeout(resolver, ESPERA_DA_CONFERENCIA_MS, 'falha')),
        ]);
        if (onde === 'dentro') return await partirDe({ latitude, longitude }, este);
        if (onde === 'fora') motivo = FORA_DO_BRASIL;
      } else if (resposta.em === 'negada') motivo = NEGADA;
      else if (resposta.em === 'imprecisa') motivo = imprecisa(quilometros(resposta.margemEmMetros));
      else motivo = INDISPONIVEL;
    } catch {
      // Fica a falha de conexão.
    }
    if (este !== pedido.current) return;
    setBuscando(false);
    setPainel(true);
    setFalha(motivo);
  }

  async function consultar(texto: string) {
    const este = ++pedido.current;
    setBuscando(false);
    setFalha(undefined);
    setCep({ texto, situacao: 'consultando' });
    let situacao: Cep['situacao'] = 'falha';
    try {
      const resposta = await consultarCepDeBusca(texto);
      if (typeof resposta === 'object') return await partirDe(resposta, este);
      situacao = resposta;
    } catch {
      // Sem rede, nem a ação nem os módulos chegam: é a mesma falha.
    }
    if (este === pedido.current) setCep({ texto, situacao });
  }

  function escrever(novo: string) {
    const texto = mascararCep(novo);
    // Um nono número não muda nada.
    if (texto === cep.texto) return;
    if (estaCompleto(texto)) return void consultar(texto);
    if (cep.situacao === 'consultando') pedido.current++;
    setCep({ texto, situacao: 'digitando' });
  }

  function confirmar() {
    if (!estaCompleto(cep.texto)) setCep({ ...cep, situacao: 'invalido' });
    else if (cep.situacao !== 'consultando') void consultar(cep.texto);
  }

  function limpar() {
    apagarPontoDePartida();
    buscar({ raio: undefined, ponto: undefined }, 'perto');
  }

  const consultando = cep.situacao === 'consultando';
  const erroDoCep = ERRO_DO_CEP[cep.situacao];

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
      {ponto && (
        <div className="lg:flex lg:items-center lg:justify-between lg:gap-12">
          <div className="flex min-h-11 items-center justify-between gap-x-4 lg:justify-start lg:gap-x-6">
            <p
              id="local-da-busca"
              data-foco="resumo"
              tabIndex={-1}
              className="min-w-0 font-bold text-pretty focus:shadow-none focus:outline-none"
            >
              {raio ? `A até ${raio} km de ` : 'Brasil todo, com a distância até '}
              {rotuloDoPonto(ponto)}
            </p>
            {!painel && (
              <div className="flex shrink-0 gap-4">
                <button
                  type="button"
                  data-foco="trocar"
                  onClick={() => mostrarPainel(true, 'perto')}
                  aria-describedby="local-da-busca"
                  className={LINK_DE_TEXTO}
                >
                  Trocar
                </button>
                <button type="button" onClick={limpar} aria-describedby="local-da-busca" className={LINK_DE_TEXTO}>
                  Limpar
                </button>
              </div>
            )}
          </div>
          {!painel && (
            <div className="mt-1 lg:mt-0">
              <BarraDeLinks
                nome="Filtrar por raio"
                className="flex"
                opcoes={RAIOS.map((valor) => ({ valor, conteudo: `${valor} km` }))}
                atual={raio}
                href={(valor) => urlDaLista({ tipo, raio: valor })}
                onEscolher={(valor) => buscar({ raio: valor })}
              />
            </div>
          )}
        </div>
      )}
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
              // Sem tirar o foco do campo: o erro do CEP incompleto apareceria antes de o painel fechar.
              onPointerDown={(evento) => evento.preventDefault()}
              onClick={() => mostrarPainel(false, ponto ? 'trocar' : 'informar-cep')}
              className={LINK_DE_TEXTO}
            >
              Cancelar
            </button>
          ) : (
            <button
              type="button"
              data-foco="informar-cep"
              onClick={() => mostrarPainel(true, 'cep')}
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
              onKeyDown={(evento) => evento.key === 'Enter' && confirmar()}
              onBlur={() => cep.texto && !estaCompleto(cep.texto) && setCep({ ...cep, situacao: 'invalido' })}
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
                  // Este botão some durante a consulta.
                  focar('cep');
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

function Mira() {
  return (
    <svg aria-hidden viewBox="0 0 20 20" className="size-5 shrink-0 fill-none stroke-current stroke-[2.5] max-[22.5rem]:hidden">
      <circle cx="10" cy="10" r="5.5" />
      <path d="M10 .5v4M10 15.5v4M.5 10h4M15.5 10h4" />
    </svg>
  );
}
