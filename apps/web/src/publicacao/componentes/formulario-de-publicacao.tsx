'use client';

import type { CidadeSugerida, Tipo } from '@lost-pets/contracts';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useReducer, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Seta } from '@/anuncios/componentes/seta';
import { botao } from '@/anuncios/componentes/botao';
import { ROTULO_DA_ESPECIE, ROTULO_DO_PORTE, ROTULO_DO_SEXO } from '@/anuncios/rotulos';
import { BotaoDeAcao } from '@/identidade/componentes/botao-de-acao';
import { Campo } from '@/identidade/componentes/campo';
import { Comunicado } from '@/identidade/componentes/comunicado';
import { PaginaEmDuasPartes } from '@/identidade/componentes/pagina-em-duas-partes';
import { mudouDesde, resumoDoEnvio, somarEnvio } from '../envio-anterior';
import { ESTADOS_DO_BRASIL } from '../estados-do-brasil';
import {
  CAMPOS_DO_PASSO,
  MAXIMO_DE_FOTOS,
  anunciosNoPeriodo,
  cepDoRascunho,
  dataPorExtenso,
  errosDoPasso,
  errosDoRascunho,
  formatarWhatsapp,
  hojeEmBrasilia,
  oQueSePerdeAoSair,
  semOsErrosDe,
  tituloDoRascunho,
  umAnoAntes,
} from '../regras';
import { MEUS_ANUNCIOS, urlDaEspera } from '../rotas';
import type { RascunhoGuardado } from '../rascunho';
import {
  PASSOS,
  type Enviar,
  type Envio,
  type Erros,
  type FotoRecusada,
  type Passo,
  type Rascunho,
  type SituacaoDaLocalizacao,
} from '../tipos';
import { sugerirCidade } from '../servicos/cep';
import { listarCidades } from '../servicos/cidades';
import { escolherFotos, prepararFoto } from '../servicos/fotos';
import { localizar as localizarNoAparelho } from '../servicos/localizacao';
import { AreaDeTexto } from './area-de-texto';
import { AvisoSemAcesso, CepDoLugar } from './cep-do-lugar';
import { Conferencia } from './conferencia';
import { EscolhaDaCidade } from './escolha-da-cidade';
import { EscolhaDasFotos } from './escolha-das-fotos';
import { EscolhaDoTipo } from './escolha-do-tipo';
import { LINK_DE_TEXTO } from './estilos';
import { FaixaDoPasso } from './faixa-do-passo';
import { ListaSuspensa } from './lista-suspensa';
import { LocalizacaoDoAparelho } from './localizacao-do-aparelho';
import { Opcoes } from './opcoes';
import { ProgressoDoEnvio } from './progresso-do-envio';

interface EstadoDoFormulario {
  rascunho: Rascunho;
  erros: Erros;
  emPreparo: number;
  recusadas: FotoRecusada[];
  localizacao: SituacaoDaLocalizacao;
  /** Só na edição: o bairro como estava ao tocar em "Trocar a localização", para "Manter" devolvê-lo. */
  bairroAntesDaTroca?: string;
  /**
   * A cidade que não foi a pessoa quem escolheu: a sugerida pelo ponto ou, na edição, a do anúncio. Outra no rascunho é
   * escolha dela, também a que voltou depois de recarregar.
   */
  cidadeAutomatica?: CidadeSugerida;
  /** O CEP de onde vieram a cidade e o bairro se perdeu na recarga. */
  lugarDoCep?: boolean;
  envio: Envio;
  /**
   * O rascunho desta aba foi reencontrado, depois de uma recarga ou de sair da página: voltaram os textos, mas não as
   * fotos, o WhatsApp nem a localização (CA-52).
   */
  retomado?: 'recarga' | 'volta';
}

interface Props {
  inicial: Pick<EstadoDoFormulario, 'rascunho'> & Partial<Pick<EstadoDoFormulario, 'erros' | 'retomado' | 'cidadeAutomatica' | 'lugarDoCep'>>;
  passoInicial: Passo;
  /** O anúncio que está sendo editado. */
  edicao?: { publicadoEm: Date; emAnalise: boolean };
  /** O instante do servidor, para o texto servido e o do navegador saírem iguais. */
  agora: Date;
  enviar: Enviar;
  /** Em bytes, o do `.env`, o mesmo que a API cobra (RNF-13). */
  tamanhoMaximoDaFoto: number;
  /** `anuncio` só na edição. */
  enderecos: { lista: string; entrar: string; termos: string; anuncio?: string };
  aoGravar: (id: string, comFotoNova: boolean) => void;
  /** O que veio do rascunho desta aba. Só ao publicar (CA-52). */
  retomada?: Pick<RascunhoGuardado, 'passo' | 'chave' | 'semResposta' | 'enviado'>;
  /** Chamada a cada mudança do que sobrevive à recarga. Só ao publicar. */
  guardar?: (rascunho: RascunhoGuardado) => void;
}

const TITULOS: Record<Exclude<Passo, 'local'>, string> = {
  tipo: 'O que você quer anunciar?',
  fotos: 'Escolha as fotos do pet',
  pet: 'Como é o pet?',
  textos: 'Escreva o anúncio e o contato',
  conferir: 'Confira antes de publicar',
};

const TITULO_DO_LOCAL: Record<Tipo, string> = {
  perdido: 'Onde e quando o pet sumiu?',
  encontrado: 'Onde e quando você encontrou o pet?',
  doacao: 'Onde o pet está?',
};

const mesmaCidade = ({ uf, cidade }: Rascunho, outra?: CidadeSugerida) => uf === outra?.uf && cidade === outra.cidade;

const PRIMEIRO_ERRO = '[aria-invalid="true"], [data-invalido], [data-aguardando]';

interface PedidoDeFoco {
  passo: Passo;
  /** Seletor do que vai receber o foco. */
  alvo: string;
  /** O alvo toma o lugar do controle que foi usado. */
  noLugar?: boolean;
  /** O campo do primeiro erro ainda não estava na tela. */
  aguardou?: boolean;
}

/**
 * Seis passos em um só estado: ir e voltar não perde nada. O passo fica no endereço (`passo`), e assim o "voltar" do
 * navegador funciona; `de=conferir` marca que a pessoa saiu de Conferir e volta para lá. Na edição, tudo parte de
 * Conferir.
 */
export function FormularioDePublicacao(props: Props) {
  const { inicial, passoInicial, edicao, agora, enviar: mandar, enderecos, aoGravar, retomada, guardar } = props;
  const { tamanhoMaximoDaFoto } = props;
  const consulta = useSearchParams();
  const pedido = consulta.get('passo');
  const editando = edicao !== undefined;
  // O tipo não muda depois de publicado.
  const passosAbertos = PASSOS.filter((nome) => !(editando && nome === 'tipo'));
  // Quem volta de Entrar chega sem o passo no endereço: vale o do rascunho, e só até o endereço o dizer.
  const [aoAbrir, setAoAbrir] = useState(retomada?.passo);
  const passoPedido = passosAbertos.find((nome) => nome === pedido) ?? aoAbrir ?? passoInicial;

  const [estado, setEstado] = useState<EstadoDoFormulario>(() => ({
    erros: {},
    emPreparo: 0,
    recusadas: [],
    localizacao: inicial.rascunho.localizacao ? { em: 'obtida' } : { em: 'sem-resposta' },
    envio: { em: 'parado' },
    ...(edicao && { cidadeAutomatica: { uf: inicial.rascunho.uf, cidade: inicial.rascunho.cidade } }),
    ...inicial,
  }));
  const { rascunho, erros, envio } = estado;
  // Sem o tipo, só a primeira pergunta abre: depois de publicar, "voltar" chega aqui com o endereço de Conferir.
  const passo = rascunho.tipo ? passoPedido : 'tipo';
  const voltaAConferir = passo !== 'conferir' && Boolean(rascunho.tipo) && (editando || consulta.get('de') === 'conferir');
  const tipo = rascunho.tipo ?? 'perdido';
  // O de cada conferência: a aba pode ficar aberta de um dia para o outro (CA-39). Na edição, o servidor também monta a
  // tela, e vale o instante dele.
  const momento = edicao ? agora : new Date();
  const diaDaPublicacao = () => hojeEmBrasilia(edicao?.publicadoEm ?? new Date());
  /** A que já está no anúncio não tem arquivo. */
  const comFotoNova = rascunho.fotos.some(({ arquivo }) => arquivo);
  const errosDoQueEstaEscrito = () => errosDoRascunho(rascunho, diaDaPublicacao(), editando);

  const tela = useRef<HTMLDivElement>(null);
  const passoVisto = useRef(passo);
  /**
   * O que deve receber o foco assim que aparecer no passo: o primeiro erro ou o que tomou o lugar do controle usado, que
   * levou o foco junto (RNF-15).
   */
  const focoPedido = useRef<PedidoDeFoco | null>(null);
  const [, redesenhar] = useReducer((vezes: number) => vezes + 1, 0);
  const chave = useRef(retomada?.chave);
  /** O que foi nos envios com essa chave que podem ter sido gravados. */
  const enviado = useRef(retomada?.enviado);
  /** Um envio deste formulário ficou sem resposta: até a API confirmar, a tela não pode dizer que nada foi gravado. */
  const [podeEstarPublicado, setPodeEstarPublicado] = useState(retomada?.semResposta ?? false);
  const ocupado = useRef(false);
  /** Depois de gravado, nada volta para o rascunho, que já foi apagado. */
  const gravado = useRef(false);

  useEffect(() => {
    if (!aoAbrir || pedido) return;
    const nova = new URLSearchParams(consulta);
    nova.set('passo', aoAbrir);
    // No lugar da entrada atual: "voltar" continua saindo do formulário.
    window.history.replaceState(null, '', `?${nova}`);
  }, [aoAbrir, pedido, consulta]);
  useEffect(() => {
    if (pedido) setAoAbrir(undefined);
  }, [pedido]);
  // O endereço acompanha o passo que abriu no lugar do pedido: senão, escolher o tipo mostraria Conferir de passagem.
  useEffect(() => {
    if (passo === passoPedido) return;
    const nova = new URLSearchParams(consulta);
    nova.set('passo', passo);
    nova.delete('de');
    window.history.replaceState(null, '', `?${nova}`);
  }, [passo, passoPedido, consulta]);

  // O envio em curso já conta como sem resposta: a página pode ser recarregada antes de ela chegar.
  const semResposta = podeEstarPublicado || envio.em === 'enviando';
  const cidadeAutomatica = mesmaCidade(rascunho, estado.cidadeAutomatica);
  const lugarDoCep = estado.lugarDoCep || Boolean(cepDoRascunho(rascunho));
  useEffect(() => {
    if (gravado.current) return;
    guardar?.({ rascunho, passo, chave: chave.current, semResposta, enviado: enviado.current, cidadeAutomatica, lugarDoCep });
    // `envio.em`: a chave e o que foi enviado mudam com o envio, sem que o resto mude.
  }, [guardar, rascunho, passo, semResposta, cidadeAutomatica, lugarDoCep, envio.em]);

  const mudar = (parte: Partial<EstadoDoFormulario>) => setEstado((antes) => ({ ...antes, ...parte }));
  /** Corrigir um campo apaga o erro dele. */
  const escrever = (parte: Partial<Rascunho>) =>
    setEstado((antes) => ({
      ...antes,
      rascunho: { ...antes.rascunho, ...parte },
      erros: semOsErrosDe(antes.erros, Object.keys(parte)),
    }));

  // Passo novo: o título recebe o foco, para o leitor de tela dizer onde a pessoa está.
  useEffect(() => {
    if (passoVisto.current === passo) return;
    passoVisto.current = passo;
    const titulo = tela.current?.querySelector('h1');
    titulo?.setAttribute('tabindex', '-1');
    titulo?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [passo]);

  useEffect(() => {
    const pedido = focoPedido.current;
    if (pedido?.passo !== passo) return;
    const alvo = tela.current?.querySelector<HTMLElement>(pedido.alvo);
    // A lista das cidades está a caminho: quando ela chega, a tela é desenhada de novo.
    if (alvo?.matches('[data-aguardando]')) {
      pedido.aguardou = true;
      return;
    }
    // O que toma o lugar pode demorar: o resultado de uma busca só aparece no fim dela.
    if (pedido.noLugar && !alvo) return;
    focoPedido.current = null;
    // Quem foi para outro campo não é tirado dele. No lugar de um controle, só se o foco se perdeu com ele.
    const seguiu = pedido.noLugar
      ? document.activeElement !== document.body
      : pedido.aguardou && document.activeElement?.matches('input, textarea, select');
    if (seguiu) return;
    const controle = alvo?.matches('[role="radiogroup"], [role="group"]')
      ? // O primeiro à vista: no computador, o botão da câmera está escondido.
        [...alvo.querySelectorAll<HTMLElement>('input, button')].find((item) => item.offsetParent)
      : alvo;
    controle?.focus();
    // Mostra também o rótulo e o erro, que ficam acima do controle.
    (pedido.noLugar || alvo?.matches('[data-invalido]') ? alvo : alvo?.parentElement)?.scrollIntoView({ block: 'nearest' });
  });

  function focarNoErro(noPasso: Passo) {
    focoPedido.current = { passo: noPasso, alvo: PRIMEIRO_ERRO };
  }

  /** Chamada antes de sair da tela o controle que a pessoa acabou de usar. */
  function focarNoLugar(alvo: string) {
    const pedido: PedidoDeFoco = { passo, alvo, noLugar: true };
    focoPedido.current = pedido;
    // Quem toca, digita ou rola enquanto espera já está em outra coisa.
    const desistir = () => {
      if (focoPedido.current === pedido) focoPedido.current = null;
    };
    for (const gesto of ['pointerdown', 'keydown', 'wheel']) {
      window.addEventListener(gesto, desistir, { once: true, capture: true });
    }
  }

  function irPara(destino: Passo, { voltando = false, erros = {} as Erros } = {}) {
    const nova = new URLSearchParams(consulta);
    nova.set('passo', destino);
    if (passo === 'conferir' && !voltando) nova.set('de', 'conferir');
    else nova.delete('de');
    mudar({ erros, recusadas: [], envio: { em: 'parado' } });
    window.history.pushState(null, '', `?${nova}`);
  }

  const seguinte = () => (voltaAConferir ? 'conferir' : PASSOS[PASSOS.indexOf(passo) + 1]!);

  function continuar(evento: FormEvent) {
    evento.preventDefault();
    const doPasso = errosDoPasso(passo, errosDoQueEstaEscrito());
    if (Object.keys(doPasso).length > 0) {
      focarNoErro(passo);
      return mudar({ erros: doPasso });
    }
    irPara(seguinte());
  }

  async function adicionarFotos(origem: 'camera' | 'galeria') {
    const arquivos = await escolherFotos(origem);
    if (arquivos.length === 0) return;
    const vagas = MAXIMO_DE_FOTOS - rascunho.fotos.length - estado.emPreparo;
    const aceitos = arquivos.slice(0, vagas);
    // Sem vaga, os botões de adicionar saem da tela.
    if (aceitos.length === vagas) focarNoLugar('[data-foco="fotos"]');
    setEstado((antes) => ({
      ...antes,
      emPreparo: antes.emPreparo + aceitos.length,
      recusadas: arquivos.slice(vagas).map(({ nome }) => ({ arquivo: nome, motivo: 'excedente' })),
    }));
    // Uma por vez: a ordem é a da escolha, e um celular modesto não reduz cinco fotos juntas.
    for (const arquivo of aceitos) {
      const resultado = await prepararFoto(arquivo, tamanhoMaximoDaFoto).catch(() => ({ recusa: 'ilegivel' as const }));
      setEstado((antes) => ({
        ...antes,
        emPreparo: antes.emPreparo - 1,
        ...('foto' in resultado
          ? {
              rascunho: { ...antes.rascunho, fotos: [...antes.rascunho.fotos, resultado.foto] },
              erros: semOsErrosDe(antes.erros, ['fotos']),
            }
          : { recusadas: [...antes.recusadas, { arquivo: arquivo.nome, motivo: resultado.recusa }] }),
      }));
    }
  }

  async function localizar() {
    // Com o ponto obtido, quem chama é "Obter de novo", que sai da tela.
    if (estado.localizacao.em === 'obtida') focarNoLugar('#localizacao-falha');
    // Até a nova busca dar certo, não há ponto: o anterior não pode ir no envio (CA-43).
    setEstado((antes) => ({
      ...antes,
      localizacao: { em: 'buscando' },
      rascunho: { ...antes.rascunho, localizacao: undefined },
    }));
    const resultado = await localizarNoAparelho();
    // Antes de mostrar os campos, para a sugestão não passar por cima do que a pessoa escolher.
    const sugestao =
      resultado.em === 'obtida' &&
      (await sugerirCidade({ latitude: resultado.latitude, longitude: resultado.longitude }).catch(() => 'falha' as const));
    const sugerida = typeof sugestao === 'object' ? sugestao : undefined;
    const semAcesso = sugestao === 'sessao-vencida' || sugestao === 'falta-aceite' ? sugestao : undefined;
    setEstado((antes) => {
      // Durante a busca, a pessoa pode ter dito que não está perto: o ponto não vale mais.
      if (antes.localizacao.em !== 'buscando') return antes;
      if (resultado.em !== 'obtida') return { ...antes, localizacao: resultado };
      const { latitude, longitude, margemEmMetros } = resultado;
      const escolhida = antes.rascunho.cidade && !mesmaCidade(antes.rascunho, antes.cidadeAutomatica);
      return {
        ...antes,
        erros: semOsErrosDe(antes.erros, ['localizacao', 'uf', 'cidade']),
        localizacao: { em: 'obtida', sugerida, semAcesso },
        cidadeAutomatica: sugerida,
        rascunho: {
          ...antes.rascunho,
          // A escolha da pessoa fica. Sem ela nem sugestão, vazia: a automática podia ser de outro ponto.
          ...(!escolhida && { uf: sugerida?.uf ?? '', cidade: sugerida?.cidade ?? '' }),
          localizacao: { origem: 'aparelho', latitude, longitude, margemEmMetros },
        },
      };
    });
  }

  function responderSobreOLocal(perto?: boolean) {
    // Na edição, "Trocar a localização" dá lugar à pergunta.
    if (rascunho.localizacao?.origem === 'anuncio') focarNoLugar('[role="radiogroup"]');
    // "Informar o CEP do lugar" dá lugar ao campo.
    else if (!perto) focarNoLugar('#cep');
    setEstado((antes) => ({
      ...antes,
      localizacao: { em: perto === undefined ? 'sem-resposta' : perto ? 'perto' : 'longe' },
      ...(antes.rascunho.localizacao?.origem === 'anuncio' && { bairroAntesDaTroca: antes.rascunho.bairro }),
      rascunho: {
        ...antes.rascunho,
        // O lugar que veio de um CEP sai com ele, e a cidade sugerida, com o ponto.
        ...(antes.localizacao.em === 'obtida' && mesmaCidade(antes.rascunho, antes.localizacao.sugerida) && { uf: '', cidade: '' }),
        ...((cepDoRascunho(antes.rascunho) || (perto && antes.lugarDoCep)) && { uf: '', cidade: '', bairro: '' }),
        localizacao: undefined,
      },
      ...(perto && { lugarDoCep: false }),
    }));
  }

  // Em Tipo, quem avança é a escolha; em Onde e quando, a ação do momento é obter a localização.
  const podeContinuar =
    passo === 'tipo' ? Boolean(rascunho.tipo) && !voltaAConferir : passo !== 'local' || Boolean(rascunho.localizacao);

  const errosDaConferencia = { ...errosDoQueEstaEscrito(), ...erros };

  /** @param comoOutro com chave nova: o envio anterior deu certo, e a pessoa quer publicar também o que está aqui. */
  async function enviar({ comoOutro = false } = {}) {
    // A foto em preparo ainda não está no rascunho: o envio a deixaria de fora.
    if (ocupado.current || estado.emPreparo > 0) return;
    // De novo no toque: a tela pode ter sido desenhada em outro dia.
    if (Object.keys({ ...errosDoQueEstaEscrito(), ...erros }).length > 0) {
      focarNoErro(passo);
      return mudar({});
    }
    ocupado.current = true;
    if (comoOutro) {
      chave.current = enviado.current = undefined;
      setPodeEstarPublicado(false);
    }
    const podiaEstarPublicado = podeEstarPublicado && !comoOutro;
    const anterior = enviado.current;
    const completo = { ...rascunho, titulo: tituloDoRascunho(rascunho) };
    const levado = resumoDoEnvio(completo);
    enviado.current = somarEnvio(anterior, levado);
    mudar({ envio: { em: 'enviando', porcentagem: 0 } });
    chave.current ??= crypto.randomUUID();
    const resultado = await mandar(
      completo,
      (porcentagem) => mudar({ envio: { em: 'enviando', porcentagem } }),
      chave.current,
    ).catch(() => ({ em: 'sem-resposta' as const }));
    ocupado.current = false;
    // Só o envio sem resposta pode ter sido gravado sem a tela saber.
    if (resultado.em !== 'sem-resposta') enviado.current = anterior;
    if (resultado.em === 'gravado') {
      // O que mudou depois não entrou: o anúncio não é dado por publicado, e o rascunho fica.
      if (resultado.jaPublicado && anterior && mudouDesde(anterior, levado)) {
        setPodeEstarPublicado(true);
        return mudar({ envio: { em: 'ja-publicado', id: resultado.id } });
      }
      gravado.current = true;
      return aoGravar(resultado.id, comFotoNova);
    }
    if (resultado.em === 'campos-recusados') return mostrarRecusa(resultado.erros);
    if (resultado.em === 'cep-recusado') return mostrarCepRecusado();
    if (resultado.em === 'fotos-recusadas') {
      focarNoErro(passo);
      return mudar({ erros: { fotos: resultado.erro }, envio: { em: 'campos-recusados' } });
    }
    if (resultado.em === 'sem-resposta') setPodeEstarPublicado(true);
    // A falha desta tentativa não diz nada da anterior.
    mudar({ envio: resultado.em === 'falha' && podiaEstarPublicado ? { em: 'sem-resposta' } : resultado });
  }

  /** De volta à escolha do lugar, sem o que veio do CEP (CA-55). */
  function mostrarCepRecusado() {
    focoPedido.current = { passo: 'local', alvo: '#cep-recusado' };
    setEstado((antes) => ({
      ...antes,
      localizacao: { em: 'longe', cepRecusado: true },
      rascunho: { ...antes.rascunho, localizacao: undefined, uf: '', cidade: '', bairro: '' },
    }));
    irPara('local');
  }

  /** Leva ao passo do primeiro campo recusado; sem um passo para ele, fica em Conferir. */
  function mostrarRecusa(recusados: Erros) {
    const destino = passosAbertos.find((nome) => CAMPOS_DO_PASSO[nome].some((campo) => recusados[campo]));
    focarNoErro(destino ?? passo);
    const { localizacao: pontoRecusado, ...outros } = recusados;
    if (pontoRecusado) {
      // A margem já foi conferida aqui: o que a API recusa é o ponto fora do Brasil, e a tela tem uma mensagem para isso.
      setEstado((antes) => ({
        ...antes,
        localizacao: { em: 'fora-do-brasil' },
        rascunho: { ...antes.rascunho, localizacao: undefined },
      }));
    }
    if (destino) return irPara(destino, { erros: outros });
    mudar({ erros: outros, envio: { em: 'campos-recusados' } });
  }

  const conteudo: Record<Passo, () => ReactNode> = {
    tipo: () => (
      <EscolhaDoTipo
        tipo={rascunho.tipo}
        onEscolher={(novo) => {
          escrever({ tipo: novo });
          irPara(seguinte());
        }}
      />
    ),
    fotos: () => (
      <EscolhaDasFotos
        fotos={rascunho.fotos}
        emPreparo={estado.emPreparo}
        recusadas={estado.recusadas}
        tamanhoMaximo={tamanhoMaximoDaFoto}
        erro={erros.fotos}
        onAdicionar={adicionarFotos}
        onMudar={(fotos) => escrever({ fotos })}
      />
    ),
    pet: () => <PassoDoPet rascunho={rascunho} erros={erros} escrever={escrever} />,
    local: () => (
      <>
        <LocalizacaoDoAparelho
          tipo={tipo}
          situacao={estado.localizacao}
          mantida={rascunho.localizacao?.origem === 'anuncio'}
          onResponder={responderSobreOLocal}
          onLocalizar={localizar}
          erro={erros.localizacao}
          onManter={
            editando
              ? () => {
                  focarNoLugar('[data-foco="mantida"]');
                  // O CEP consultado trocou o lugar inteiro. A cidade é a do anúncio; o bairro, o de antes da troca,
                  // que a pessoa pode ter corrigido.
                  const { uf, cidade } = inicial.rascunho;
                  const bairro = estado.bairroAntesDaTroca ?? rascunho.bairro;
                  mudar({
                    localizacao: { em: 'obtida' },
                    cidadeAutomatica: { uf, cidade },
                    rascunho: { ...rascunho, uf, cidade, bairro, localizacao: { origem: 'anuncio' } },
                  });
                }
              : undefined
          }
        >
          {estado.localizacao.em === 'longe' && estado.localizacao.cepRecusado && (
            <Comunicado tipo="erro" titulo="Este CEP não pôde ser usado" id="cep-recusado">
              <p>
                Ele não está na nossa tabela, e {editando ? 'as alterações não foram salvas' : 'o anúncio não foi publicado'}.
                Informe outro CEP ou escolha a cidade.
              </p>
            </Comunicado>
          )}
          {rascunho.localizacao?.origem === 'cidade' && !cepDoRascunho(rascunho) ? (
            <div className="space-y-2">
              <p className="text-pretty">Sem o CEP, escolha o estado e a cidade logo abaixo.</p>
              <button
                type="button"
                onClick={() => {
                  focarNoLugar('#cep');
                  escrever({ localizacao: undefined });
                }}
                className={LINK_DE_TEXTO}
              >
                Informar o CEP
              </button>
            </div>
          ) : (
            <CepDoLugar
              encontrado={cepDoRascunho(rascunho)}
              editando={editando}
              enderecos={enderecos}
              onEncontrar={(resultado) => {
                const { uf, cidade, bairro } = resultado;
                escrever({ localizacao: resultado, uf, cidade, ...(bairro && { bairro }) });
                mudar({ localizacao: { em: 'longe' } });
              }}
              onTrocar={() => escrever({ localizacao: undefined, uf: '', cidade: '', bairro: '' })}
              onSemCep={() => {
                focarNoLugar('#uf');
                escrever({ localizacao: { origem: 'cidade' } });
                // Sai o aviso do CEP recusado. A cidade escolhida na lista é da pessoa.
                mudar({ localizacao: { em: 'longe' }, lugarDoCep: false });
              }}
            />
          )}
        </LocalizacaoDoAparelho>
        {estado.localizacao.em === 'obtida' && estado.localizacao.semAcesso && (
          <AvisoSemAcesso
            motivo={estado.localizacao.semAcesso}
            oQueFaltou="A cidade não foi sugerida."
            editando={editando}
            enderecos={enderecos}
          />
        )}
        {/* Sem o ponto não há como publicar: o resto só é pedido depois dele. */}
        {rascunho.localizacao && (
          <PassoDoLocal
            rascunho={rascunho}
            sugerida={estado.localizacao.em === 'obtida' ? estado.localizacao.sugerida : undefined}
            semAcesso={estado.localizacao.em === 'obtida' && Boolean(estado.localizacao.semAcesso)}
            tipo={tipo}
            editando={editando}
            erros={erros}
            escrever={escrever}
            listarCidades={listarCidades}
            onCarregarAsCidades={redesenhar}
            onTentarAsCidades={() => focarNoLugar('#cidade, #cidades-falha')}
            ultimoDia={diaDaPublicacao()}
          />
        )}
      </>
    ),
    textos: () => <PassoDosTextos rascunho={rascunho} erros={erros} escrever={escrever} />,
    conferir: () => null,
  };

  const introducao: Record<Exclude<Passo, 'conferir'>, ReactNode> = {
    tipo: <p>Toque no que descreve a situação.</p>,
    fotos: (
      <>
        <p>De 1 a {MAXIMO_DE_FOTOS} fotos. As melhores mostram o rosto, o corpo inteiro e as marcas do pet.</p>
        <p>Elas são públicas. A informação de onde foram tiradas é retirada.</p>
      </>
    ),
    pet: <p>Só a espécie é obrigatória. Deixe em branco o que você não sabe.</p>,
    local: undefined,
    textos: (
      <p>
        O título e a descrição são públicos. <strong className="font-bold">Não escreva endereço nem telefone neles.</strong>
      </p>
    ),
  };

  const faltaOQueNaoSeGuarda = rascunho.fotos.length === 0 || !rascunho.whatsapp || !rascunho.localizacao;
  const avisoDaRetomada = estado.retomado && faltaOQueNaoSeGuarda && (
    <Comunicado
      tipo="informacao"
      titulo={estado.retomado === 'recarga' ? 'A página foi recarregada' : 'Você já tinha começado este anúncio'}
    >
      <p>
        Os textos continuam aqui. As fotos, o WhatsApp e a localização não ficam guardados: informe-os de novo antes de
        publicar.
      </p>
    </Comunicado>
  );

  return (
    <div ref={tela} className="[&_h1]:outline-none">
      <div className="margem-pagina">
        {voltar()}
      </div>
      <FaixaDoPasso passo={passo} tipo={passo === 'conferir' || passo === 'tipo' ? undefined : rascunho.tipo} editando={editando} />

      {passo === 'conferir' ? (
        <div className="margem-pagina pt-5 lg:pt-10">
          <h1 className="letra-cartaz text-titulo lg:text-titulo-grande">
            {editando ? 'Confira e altere o que precisar' : TITULOS.conferir}
          </h1>
          <div className="mt-6 lg:mt-8">
            {avisoDaRetomada && <div className="mb-6 max-w-texto">{avisoDaRetomada}</div>}
            <Conferencia
              rascunho={rascunho}
              erros={errosDaConferencia}
              emPreparo={estado.emPreparo}
              recusadas={estado.recusadas}
              tamanhoMaximoDaFoto={tamanhoMaximoDaFoto}
              publicadoEm={edicao?.publicadoEm ?? momento}
              agora={momento}
              editando={editando}
              parado={envio.em === 'enviando'}
              // O que a API recusou em uma parte continua dito dentro dela.
              onAlterar={(parte) => irPara(parte, { erros: errosDoPasso(parte, erros) })}
            >
              <div className="space-y-4">
                <RecadoDoEnvio envio={envio} editando={editando} podeEstarPublicado={podeEstarPublicado} />
                {acaoDoEnvio()}
              </div>
            </Conferencia>
          </div>
        </div>
      ) : (
        <PaginaEmDuasPartes
          key={passo}
          titulo={passo === 'local' ? TITULO_DO_LOCAL[tipo] : TITULOS[passo]}
          introducao={introducao[passo]}
        >
          <form
            noValidate
            onSubmit={continuar}
            className="max-w-formulario space-y-6"
          >
            {avisoDaRetomada}
            {conteudo[passo]()}
            {podeContinuar && (
              <div className="pt-2">
                <BotaoDeAcao type="submit" andamento={passo === 'fotos' && estado.emPreparo > 0 && 'Preparando as fotos…'}>
                  {voltaAConferir ? 'Voltar a Conferir' : 'Continuar'}
                </BotaoDeAcao>
              </div>
            )}
          </form>
        </PaginaEmDuasPartes>
      )}
    </div>
  );

  // Funções, e não componentes: declarados aqui, seriam remontados a cada mudança e perderiam o foco.
  function voltar() {
    const classe = `${LINK_DE_TEXTO} mb-2 lg:mb-4`;
    if (enderecos.anuncio && editando && passo === 'conferir') {
      return (
        <Link href={enderecos.anuncio} className={classe}>
          <Seta paraTras /> Sair sem salvar
        </Link>
      );
    }
    if (passo === 'tipo' && !voltaAConferir) {
      return (
        <Link href={enderecos.lista} className={classe}>
          <Seta paraTras /> Todos os anúncios
        </Link>
      );
    }
    const anterior = voltaAConferir ? 'conferir' : PASSOS[PASSOS.indexOf(passo) - 1]!;
    return (
      <button
        type="button"
        aria-disabled={envio.em === 'enviando' || undefined}
        onClick={() => envio.em !== 'enviando' && irPara(anterior, { voltando: true })}
        className={classe}
      >
        <Seta paraTras /> {voltaAConferir ? 'Conferir' : 'Voltar'}
      </button>
    );
  }

  function acaoDoEnvio() {
    if (envio.em === 'enviando') return <ProgressoDoEnvio porcentagem={envio.porcentagem} editando={editando} />;
    if (envio.em === 'sessao-vencida' || envio.em === 'falta-aceite') {
      return (
        <Link
          href={envio.em === 'sessao-vencida' ? enderecos.entrar : enderecos.termos}
          className={`${botao.principal} w-full sm:w-auto sm:min-w-52`}
        >
          {envio.em === 'sessao-vencida' ? 'Entrar de novo' : 'Ler e aceitar os termos'}
        </Link>
      );
    }
    if (envio.em === 'limite' || envio.em === 'nao-editavel') {
      return (
        <Link href={MEUS_ANUNCIOS} className={`${botao.principal} w-full sm:w-auto sm:min-w-52`}>
          Ver meus anúncios
        </Link>
      );
    }
    if (envio.em === 'ja-publicado') {
      return (
        <div className="flex flex-col gap-3">
          <Link href={urlDaEspera(envio.id)} className={`${botao.principal} w-full sm:w-auto sm:min-w-52`}>
            Ver o anúncio publicado
          </Link>
          <BotaoDeAcao variante="secundario" onClick={() => enviar({ comoOutro: true })}>
            Publicar como outro anúncio
          </BotaoDeAcao>
        </div>
      );
    }
    const falhou = envio.em === 'falha' || envio.em === 'sem-resposta';
    return (
      <>
        {!falhou && (
          <p id="consequencia" className="text-pretty">
            {editando
              ? `${comFotoNova || edicao.emAnalise ? '' : 'As mudanças aparecem no anúncio assim que você salvar. '}A data e a posição na lista continuam as mesmas.`
              : 'O anúncio aparece na lista depois que conferirmos as fotos. Depois, você ainda pode corrigi-lo.'}
          </p>
        )}
        <BotaoDeAcao
          onClick={() => enviar()}
          andamento={estado.emPreparo > 0 && 'Preparando as fotos…'}
          aria-describedby={falhou ? undefined : 'consequencia'}
        >
          {falhou ? 'Tentar de novo' : editando ? 'Salvar alterações' : 'Publicar anúncio'}
        </BotaoDeAcao>
      </>
    );
  }
}

interface PropsDoPasso {
  rascunho: Rascunho;
  erros: Erros;
  escrever: (parte: Partial<Rascunho>) => void;
}

const pares = <T extends string>(rotulos: Record<T, string>) => Object.entries(rotulos) as [T, string][];

function PassoDoPet({ rascunho, erros, escrever }: PropsDoPasso) {
  return (
    <>
      <Opcoes
        id="especie"
        rotulo="Espécie"
        opcoes={pares(ROTULO_DA_ESPECIE)}
        valor={rascunho.especie}
        onEscolher={(especie) => escrever({ especie })}
        erro={erros.especie}
      />
      <Campo
        id="nome"
        rotulo="Nome do pet (opcional)"
        ajuda={rascunho.tipo === 'encontrado' ? 'Se estiver escrito na coleira.' : undefined}
        autoComplete="off"
        value={rascunho.nome}
        onChange={(evento) => escrever({ nome: evento.target.value })}
        erro={erros.nome}
      />
      <Campo
        id="cor"
        rotulo="Cor (opcional)"
        ajuda="Inclua as marcas que ajudam a reconhecer, como “caramelo, peito branco”."
        autoComplete="off"
        value={rascunho.cor}
        onChange={(evento) => escrever({ cor: evento.target.value })}
        erro={erros.cor}
      />
      <Opcoes
        id="sexo"
        rotulo="Sexo (opcional)"
        opcoes={[...pares(ROTULO_DO_SEXO), NAO_INFORMAR]}
        valor={rascunho.sexo ?? ''}
        onEscolher={(sexo) => escrever({ sexo: sexo || undefined })}
      />
      <Opcoes
        id="porte"
        rotulo="Porte (opcional)"
        opcoes={[...pares(ROTULO_DO_PORTE), NAO_INFORMAR]}
        valor={rascunho.porte ?? ''}
        onEscolher={(porte) => escrever({ porte: porte || undefined })}
      />
    </>
  );
}

const NAO_INFORMAR: ['', string] = ['', 'Não informar'];

const ROTULO_DA_DATA: Record<Tipo, string> = {
  perdido: 'Dia em que o pet sumiu',
  encontrado: 'Dia em que você encontrou o pet',
  doacao: '',
};

interface PropsDoLocal extends PropsDoPasso {
  /** A cidade do ponto do aparelho; ausente quando a sugestão falhou. */
  sugerida?: CidadeSugerida;
  /** A sugestão foi recusada, e o aviso disso já está na tela. */
  semAcesso: boolean;
  tipo: Tipo;
  editando: boolean;
  listarCidades: (uf: string) => Promise<string[]>;
  onCarregarAsCidades: () => void;
  onTentarAsCidades: () => void;
  ultimoDia: string;
}

function PassoDoLocal(props: PropsDoLocal) {
  const { rascunho, sugerida, semAcesso, tipo, editando, erros, escrever, listarCidades, ultimoDia } = props;
  const { onCarregarAsCidades, onTentarAsCidades } = props;
  // A cidade é a do CEP: só muda com ele.
  const peloCep = cepDoRascunho(rascunho);
  const semCep = rascunho.localizacao?.origem === 'cidade' && !peloCep;
  // Sem trocar a localização, a API ignora a cidade: a tela não a deixa mudar (CA-60).
  const mantida = rascunho.localizacao?.origem === 'anuncio';
  const escolhe = !peloCep && !mantida;
  const ehASugerida = mesmaCidade(rascunho, sugerida);
  return (
    <div className="space-y-6 border-t-2 border-tinta pt-6">
      <p className="text-pretty">
        O que você escrever daqui para baixo é público. <strong className="font-bold">Não ponha a rua nem o número.</strong>
      </p>
      {mantida && (
        <div>
          <p className="font-bold">Cidade</p>
          <p>
            {rascunho.cidade}–{rascunho.uf}
          </p>
          <p className="text-legenda text-tinta-suave">Só muda junto com a localização: use “Trocar a localização”.</p>
        </div>
      )}
      {escolhe && (
        <ListaSuspensa
          id="uf"
          rotulo="Estado"
          opcoes={ESTADOS_DO_BRASIL}
          value={rascunho.uf}
          onChange={(evento) => escrever({ uf: evento.target.value, cidade: '' })}
          erro={erros.uf}
        />
      )}
      {rascunho.localizacao?.origem === 'aparelho' && !sugerida && !semAcesso && !rascunho.cidade && (
        <p className="text-pretty text-tinta-suave">Não conseguimos sugerir a cidade. Escolha o estado e a cidade na lista.</p>
      )}
      {escolhe && rascunho.uf && (
        <div className="space-y-3">
          <EscolhaDaCidade
            uf={rascunho.uf}
            cidade={rascunho.cidade}
            onEscolher={(cidade) => escrever({ cidade })}
            listarCidades={listarCidades}
            erro={erros.cidade}
            onCarregar={onCarregarAsCidades}
            onTentarDeNovo={onTentarAsCidades}
          />
          {ehASugerida && (
            <p className="text-legenda text-tinta-suave">Sugerida pela localização obtida. Troque se não for esta.</p>
          )}
          {sugerida && rascunho.cidade && !ehASugerida && (
            <Comunicado tipo="informacao" titulo="Esta cidade não parece combinar com a localização">
              <p>
                A localização obtida fica em {sugerida.cidade}–{sugerida.uf}. Se você tem certeza da cidade, pode continuar
                assim mesmo.
              </p>
            </Comunicado>
          )}
        </div>
      )}
      {semCep && rascunho.cidade && (
        <Comunicado tipo="informacao" titulo={`O ponto do anúncio ficará no centro de ${rascunho.cidade}`}>
          <p>Sem o CEP, usamos o centro da cidade. Quem buscar perto do lugar pode não encontrar o anúncio.</p>
        </Comunicado>
      )}
      <Campo
        id="bairro"
        rotulo="Bairro"
        ajuda={peloCep?.bairro && 'Veio do CEP. Corrija se precisar.'}
        autoComplete="off"
        value={rascunho.bairro}
        onChange={(evento) => escrever({ bairro: evento.target.value })}
        erro={erros.bairro}
      />
      <Campo
        id="ponto-de-referencia"
        rotulo="Ponto de referência (opcional)"
        ajuda="Como “perto da praça” ou “atrás da rodoviária”."
        autoComplete="off"
        value={rascunho.pontoDeReferencia}
        onChange={(evento) => escrever({ pontoDeReferencia: evento.target.value })}
        erro={erros.pontoDeReferencia}
      />
      {tipo !== 'doacao' && (
        <Campo
          id="data"
          rotulo={ROTULO_DA_DATA[tipo]}
          ajuda={editando ? 'Até o dia em que o anúncio foi publicado.' : 'Já vem com hoje. Troque se foi em outro dia.'}
          type="date"
          min={umAnoAntes(ultimoDia)}
          max={ultimoDia}
          value={rascunho.dataDoOcorrido}
          onChange={(evento) => escrever({ dataDoOcorrido: evento.target.value })}
          erro={erros.dataDoOcorrido}
        />
      )}
    </div>
  );
}

const AJUDA_DA_DESCRICAO: Record<Tipo, string> = {
  perdido: 'Conte como o pet sumiu, se usa coleira e como ele reage a estranhos.',
  encontrado: 'Conte onde o pet estava, se usa coleira e como ele está agora.',
  doacao: 'Conte a idade, o temperamento, as vacinas e de que casa o pet precisa.',
};

function PassoDosTextos({ rascunho, erros, escrever }: PropsDoPasso) {
  return (
    <>
      <Campo
        id="titulo"
        rotulo="Título"
        ajuda={rascunho.titulo === undefined ? 'Esta é uma sugestão com o que você já contou. Mude como quiser.' : 'De 5 a 80 caracteres.'}
        autoComplete="off"
        value={tituloDoRascunho(rascunho)}
        onChange={(evento) => escrever({ titulo: evento.target.value })}
        erro={erros.titulo}
      />
      <AreaDeTexto
        id="descricao"
        rotulo="Descrição"
        ajuda={AJUDA_DA_DESCRICAO[rascunho.tipo ?? 'perdido']}
        value={rascunho.descricao}
        onChange={(evento) => escrever({ descricao: evento.target.value })}
        erro={erros.descricao}
      />
      <section aria-labelledby="contato" className="space-y-6 border-t-2 border-tinta pt-6">
        <div>
          <h2 id="contato" className="text-titulo-cartao font-bold">
            Contato
          </h2>
          <p className="mt-1 text-pretty">Não aparece no anúncio. Quem tem conta e pede vê na hora este nome e este número.</p>
          <p className="mt-2 text-pretty">Você verá o primeiro nome de quem pediu e a data, em Meus anúncios.</p>
        </div>
        <Campo
          id="nome-do-contato"
          rotulo="Nome de quem vai atender"
          ajuda="Pode ser o de outra pessoa, como um parente."
          autoComplete="off"
          value={rascunho.nomeDoContato}
          onChange={(evento) => escrever({ nomeDoContato: evento.target.value })}
          erro={erros.nomeDoContato}
        />
        <Campo
          id="whatsapp"
          rotulo="WhatsApp"
          ajuda="Celular ou fixo, com DDD."
          type="tel"
          autoComplete="tel-national"
          value={rascunho.whatsapp}
          onChange={(evento) => escrever({ whatsapp: evento.target.value })}
          onBlur={() => rascunho.whatsapp && escreverSemApagarOErro()}
          erro={erros.whatsapp}
        />
      </section>
    </>
  );

  /** Formatado ao sair do campo, e só se o número estiver inteiro. */
  function escreverSemApagarOErro() {
    const formatado = formatarWhatsapp(rascunho.whatsapp);
    if (formatado !== rascunho.whatsapp) escrever({ whatsapp: formatado });
  }
}

/** O que houve com o envio. A saída é o botão logo abaixo. */
function RecadoDoEnvio({
  envio,
  editando,
  podeEstarPublicado,
}: {
  envio: Envio;
  editando: boolean;
  podeEstarPublicado: boolean;
}) {
  switch (envio.em) {
    case 'falha':
      return (
        <Comunicado tipo="erro" titulo={editando ? 'As alterações não foram salvas' : 'O anúncio não foi publicado'} focar>
          <p>A falha é nossa ou da conexão. Tudo o que você preencheu continua aqui. Espere alguns segundos e tente de novo.</p>
        </Comunicado>
      );
    case 'sem-resposta':
      return (
        <Comunicado tipo="erro" titulo={editando ? 'Não recebemos a confirmação das alterações' : 'Não recebemos a confirmação do anúncio'} focar>
          <p>
            {editando
              ? 'A conexão caiu, e pode ser que elas tenham sido salvas assim mesmo. Tente de novo: o resultado é o mesmo.'
              : 'A conexão caiu, e pode ser que ele tenha sido publicado assim mesmo. Tente de novo: ele não será publicado duas vezes.'}
          </p>
        </Comunicado>
      );
    case 'sessao-vencida':
    case 'falta-aceite':
      return (
        <Comunicado tipo="informacao" titulo={envio.em === 'sessao-vencida' ? 'A sua sessão terminou' : 'Falta aceitar os termos'} focar>
          <p>
            {podeEstarPublicado
              ? `O envio anterior pode ter dado certo: confira ${editando ? 'o anúncio antes de alterar de novo' : 'na lista antes de publicar outro'}.`
              : editando
                ? 'Nada foi salvo.'
                : 'O anúncio não foi publicado.'}{' '}
            {envio.em === 'sessao-vencida'
              ? 'Entre de novo e você volta para cá.'
              : 'Aceite a versão atual e você volta para cá.'}
          </p>
          <p>{oQueSePerdeAoSair(editando)}</p>
        </Comunicado>
      );
    case 'limite':
      return (
        <Comunicado tipo="erro" titulo={`Você chegou ao limite de ${anunciosNoPeriodo(envio.limite)}`} focar>
          <p>Este não foi publicado. Você poderá publicar de novo em {dataPorExtenso(envio.proximaVaga)}.</p>
        </Comunicado>
      );
    case 'nao-editavel':
      return (
        <Comunicado tipo="erro" titulo="Este anúncio não pode mais ser alterado" focar>
          <p>Ele saiu do ar enquanto você editava{podeEstarPublicado ? '.' : ', e nada foi salvo.'}</p>
        </Comunicado>
      );
    case 'ja-publicado':
      return (
        <Comunicado tipo="informacao" titulo="O envio anterior deu certo" focar>
          <p>O anúncio já está na lista, como foi naquele envio. As mudanças que você fez depois não entraram nele.</p>
          <p>Publicar como outro anúncio cria um segundo, com o que está nesta tela.</p>
        </Comunicado>
      );
    case 'campos-recusados':
      return (
        <Comunicado tipo="erro" titulo={editando ? 'As alterações não foram salvas' : 'O anúncio não foi publicado'} focar>
          <p>Há algo para corrigir. O motivo está ao lado de cada parte.</p>
        </Comunicado>
      );
    default:
      return null;
  }
}
