'use client';

// Descartável: o ramo novo de "Onde e quando" com as peças reais de publicacao/ e identidade/. Os tickets levam os
// textos e a composição para os componentes de verdade.

import Link from 'next/link';
import { useState, type FormEvent, type ReactNode } from 'react';
import { Seta } from '@/anuncios/componentes/seta';
import { BotaoDeAcao } from '@/identidade/componentes/botao-de-acao';
import { Campo } from '@/identidade/componentes/campo';
import { Comunicado } from '@/identidade/componentes/comunicado';
import { PaginaEmDuasPartes } from '@/identidade/componentes/pagina-em-duas-partes';
import { EscolhaDaCidade } from '@/publicacao/componentes/escolha-da-cidade';
import { LINK_DE_TEXTO } from '@/publicacao/componentes/estilos';
import { FaixaDoPasso } from '@/publicacao/componentes/faixa-do-passo';
import { ListaSuspensa } from '@/publicacao/componentes/lista-suspensa';
import { Opcoes } from '@/publicacao/componentes/opcoes';
import { ESTADOS_DO_BRASIL } from '@/publicacao/estados-do-brasil';
import { hojeEmBrasilia, umAnoAntes } from '@/publicacao/regras';
import { CEPS, CIDADE_SUGERIDA, listarCidades, mascararCep, type Consulta, type Estado, type Origem } from './dados';

type Falha = 'negada' | 'indisponivel' | 'imprecisa';

interface Tela {
  tela: 'local' | 'conferir';
  editando: boolean;
  /** Na edição, o anúncio fica com o ponto que já tem. */
  mantida: boolean;
  caminho: 'pergunta' | 'aparelho' | 'cep' | 'sem-cep';
  aparelho: 'perto' | 'buscando' | 'obtida' | Falha;
  cep: string;
  consulta: 'vazio' | 'consultando' | 'invalido' | 'recusado' | Consulta;
  uf: string;
  cidade: string;
  bairro: string;
  /** A do CEP mais próximo do ponto do aparelho (CA-61). */
  sugerida?: string;
}

const VAZIA: Tela = {
  tela: 'local',
  editando: false,
  mantida: false,
  caminho: 'pergunta',
  aparelho: 'perto',
  cep: '',
  consulta: 'vazio',
  uf: '',
  cidade: '',
  bairro: '',
};

const obtida: Partial<Tela> = { caminho: 'aparelho', aparelho: 'obtida', ...CIDADE_SUGERIDA, sugerida: CIDADE_SUGERIDA.cidade };

function comCep(cep: string): Partial<Tela> {
  const consulta = CEPS[cep] ?? { em: 'nao-encontrado' };
  const endereco = consulta.em === 'encontrado' ? consulta.endereco : undefined;
  return { caminho: 'cep', cep, consulta, uf: endereco?.uf ?? '', cidade: endereco?.cidade ?? '', bairro: endereco?.bairro ?? '' };
}

const INICIAL: Record<Estado, Partial<Tela>> = {
  pergunta: {},
  'aparelho-buscando': { caminho: 'aparelho', aparelho: 'buscando' },
  'aparelho-obtido': obtida,
  'aparelho-cidade-trocada': { ...obtida, cidade: 'Valinhos' },
  'aparelho-sem-sugestao': { caminho: 'aparelho', aparelho: 'obtida' },
  'aparelho-negada': { caminho: 'aparelho', aparelho: 'negada' },
  'aparelho-indisponivel': { caminho: 'aparelho', aparelho: 'indisponivel' },
  'aparelho-imprecisa': { caminho: 'aparelho', aparelho: 'imprecisa' },
  cep: { caminho: 'cep' },
  'cep-consultando': { caminho: 'cep', cep: '13015-100', consulta: 'consultando' },
  'cep-encontrado': comCep('13015-100'),
  'cep-longo': comCep('28890-000'),
  'cep-sem-rua': comCep('53020-140'),
  'cep-so-viacep': comCep('69985-000'),
  'cep-invalido': { caminho: 'cep', cep: '1301', consulta: 'invalido' },
  'cep-nao-encontrado': comCep('99999-000'),
  'cep-limite': comCep('11111-111'),
  'cep-rede': comCep('22222-222'),
  'cep-recusado': { caminho: 'cep', cep: '13015-100', consulta: 'recusado' },
  'sem-cep': { caminho: 'sem-cep' },
  'sem-cep-escolhida': { caminho: 'sem-cep', uf: 'SP', cidade: 'Campinas', bairro: 'Taquaral' },
  'conferir-aparelho': { ...obtida, bairro: 'Cambuí', tela: 'conferir' },
  'conferir-cep': { ...comCep('13015-100'), tela: 'conferir' },
  'conferir-cidade': { caminho: 'sem-cep', uf: 'SP', cidade: 'Campinas', bairro: 'Taquaral', tela: 'conferir' },
  editar: { editando: true, mantida: true, uf: 'SP', cidade: 'Campinas', bairro: 'Cambuí' },
  'editar-trocando': { editando: true, uf: 'SP', cidade: 'Campinas', bairro: 'Cambuí' },
};

/** Para a `EscolhaDaCidade`, que pede sempre a mesma função. */
const nada = () => {};

const ATRASO_EM_MS = 1200;

export function Prototipo({ estado }: { estado: Estado }) {
  const [t, setT] = useState<Tela>({ ...VAZIA, ...INICIAL[estado] });
  const [voltouAoCampo, setVoltouAoCampo] = useState(false);
  const mudar = (parte: Partial<Tela>) => setT((antes) => ({ ...antes, ...parte }));

  function localizar() {
    mudar({ aparelho: 'buscando' });
    setTimeout(() => setT((antes) => (antes.aparelho === 'buscando' ? { ...antes, ...obtida } : antes)), ATRASO_EM_MS);
  }

  function consultar(cep: string) {
    mudar({ cep, consulta: 'consultando' });
    setTimeout(() => setT((antes) => (antes.cep === cep && antes.consulta === 'consultando' ? { ...antes, ...comCep(cep) } : antes)), ATRASO_EM_MS);
  }

  function escreverCep(texto: string) {
    const cep = mascararCep(texto);
    if (cep.length === 9) return consultar(cep);
    mudar({ cep, consulta: 'vazio' });
  }

  const encontrado = typeof t.consulta === 'object' && t.consulta.em === 'encontrado' ? t.consulta.endereco : undefined;
  const pronto = t.mantida || (t.caminho === 'aparelho' && t.aparelho === 'obtida') || t.caminho === 'sem-cep' || Boolean(encontrado);
  const origem: Origem = t.caminho === 'aparelho' ? 'aparelho' : encontrado?.origem ?? 'cidade';

  function continuar(evento: FormEvent) {
    evento.preventDefault();
    if (t.caminho === 'cep' && !encontrado) {
      if (t.cep.length === 9) consultar(t.cep);
      else mudar({ consulta: 'invalido' });
      return;
    }
    if (pronto) mudar({ tela: 'conferir' });
  }

  if (t.tela === 'conferir') {
    return (
      <>
        <FaixaDoPasso passo="conferir" editando={t.editando} />
        <div className="margem-pagina pt-5 lg:pt-10">
          <h1 className="letra-cartaz text-titulo lg:text-titulo-grande">Confira antes de publicar</h1>
          <p className="mt-3 max-w-texto text-pretty text-tinta-suave">
            Protótipo: o cartaz e o contato continuam como hoje. Aqui está só o que muda, a localização aproximada.
          </p>
          <section aria-labelledby="privado" className="mt-6 max-w-texto bg-superficie p-5 lg:mt-8">
            <h2 id="privado" className="flex items-center gap-2 text-titulo-cartao font-bold">
              <Cadeado /> O que não aparece no anúncio
            </h2>
            <h3 className="mt-4 font-bold">Contato</h3>
            <p>
              Marina Duarte
              <br />
              WhatsApp (19) 99876-5432
            </p>
            <h3 className="mt-3 font-bold">Localização aproximada</h3>
            <p className="text-pretty">{TEXTO_DA_ORIGEM[origem](t.cidade)}</p>
            <button type="button" onClick={() => mudar({ tela: 'local' })} className={LINK_DE_TEXTO}>
              Trocar a localização
            </button>
          </section>
          <div className="mt-8 max-w-texto space-y-4">
            <p className="text-pretty">O anúncio aparece na lista assim que você publicar. Depois, você ainda pode corrigi-lo.</p>
            <BotaoDeAcao>Publicar anúncio</BotaoDeAcao>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <FaixaDoPasso passo="local" tipo="perdido" editando={t.editando} />
      <PaginaEmDuasPartes titulo="Onde e quando o pet sumiu?">
        <form noValidate onSubmit={continuar} className="max-w-formulario space-y-6">
          {t.mantida ? (
            <div className="space-y-2">
              <p className="font-bold">Localização</p>
              <p className="text-pretty">O anúncio continua com a localização que já tem.</p>
              <button type="button" onClick={() => mudar({ mantida: false, caminho: 'pergunta' })} className={LINK_DE_TEXTO}>
                Trocar a localização
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              <Opcoes
                id="localizacao"
                rotulo="Você está perto do lugar onde o pet sumiu?"
                ajuda="Perto, o local vem do aparelho. De longe, você informa o CEP do lugar."
                empilhadas
                opcoes={[
                  ['sim', 'Sim, estou perto'],
                  ['nao', 'Não estou perto'],
                ]}
                valor={t.caminho === 'pergunta' ? undefined : t.caminho === 'aparelho' ? 'sim' : 'nao'}
                onEscolher={(resposta) =>
                  mudar(resposta === 'sim' ? { caminho: 'aparelho', aparelho: 'perto' } : { caminho: 'cep', consulta: 'vazio', cep: '' })
                }
              />
              {t.caminho === 'aparelho' && aparelho()}
              {t.caminho === 'cep' && cep()}
              {t.caminho === 'sem-cep' && (
                <div className="space-y-2">
                  <p className="text-pretty">Sem o CEP, escolha o estado e a cidade logo abaixo.</p>
                  <button type="button" onClick={() => mudar({ caminho: 'cep', consulta: 'vazio' })} className={LINK_DE_TEXTO}>
                    Informar o CEP
                  </button>
                </div>
              )}
              {t.editando && (
                <button type="button" onClick={() => mudar({ ...INICIAL.editar, caminho: 'pergunta' })} className={LINK_DE_TEXTO}>
                  Manter a localização atual
                </button>
              )}
            </div>
          )}

          {pronto && dadosPublicos()}

          {pronto && (
            <div className="pt-2">
              <BotaoDeAcao type="submit">{t.editando ? 'Voltar a Conferir' : 'Continuar'}</BotaoDeAcao>
            </div>
          )}
        </form>
      </PaginaEmDuasPartes>
    </>
  );

  // Funções, e não componentes: declarados aqui, seriam remontados a cada mudança e perderiam o foco.
  function aparelho() {
    if (t.aparelho === 'obtida') {
      return (
        <>
          <Comunicado tipo="confirmacao" titulo="Localização obtida" focar>
            <p>Só a aproximada, de cerca de 1 km. O ponto exato foi descartado.</p>
          </Comunicado>
          <button type="button" onClick={localizar} className={LINK_DE_TEXTO}>
            Obter de novo
          </button>
        </>
      );
    }
    const falha = t.aparelho === 'perto' || t.aparelho === 'buscando' ? undefined : FALHAS[t.aparelho];
    if (falha) {
      return (
        <>
          <Comunicado tipo="erro" titulo={falha.titulo}>
            {falha.texto}
          </Comunicado>
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <BotaoDeAcao onClick={() => mudar({ caminho: 'cep', consulta: 'vazio' })}>Informar o CEP do lugar</BotaoDeAcao>
            <BotaoDeAcao variante="secundario" onClick={localizar}>
              Tentar de novo
            </BotaoDeAcao>
          </div>
        </>
      );
    }
    return (
      <>
        <div className="space-y-2">
          <p className="font-bold">O que será mostrado</p>
          <ul className="list-disc space-y-1 pl-5 text-pretty">
            <li>No anúncio, aparecem o bairro, a cidade e o ponto de referência que você informar.</li>
            <li>Guardamos uma localização aproximada, de cerca de 1 km. O ponto exato não sai do seu aparelho.</li>
          </ul>
          <p className="text-pretty text-tinta-suave">Ao tocar no botão, o navegador vai pedir a sua permissão.</p>
        </div>
        <BotaoDeAcao andamento={t.aparelho === 'buscando' && 'Buscando a localização…'} onClick={localizar}>
          Usar a minha localização
        </BotaoDeAcao>
      </>
    );
  }

  function cep() {
    const consulta = t.consulta;
    if (encontrado) {
      return (
        <div className="space-y-3">
          <Comunicado tipo="confirmacao" titulo={`Endereço do CEP ${t.cep}`} focar>
            <p className="wrap-anywhere">
              {encontrado.rua && (
                <>
                  {encontrado.rua}
                  <br />
                  {encontrado.bairro}
                  <br />
                </>
              )}
              <strong className="font-bold">
                {encontrado.cidade}–{encontrado.uf}
              </strong>
            </p>
            {encontrado.rua ? (
              <p className="text-tinta-suave">A rua só serve para você conferir: ela não aparece no anúncio.</p>
            ) : (
              <p>Não conseguimos a rua e o bairro agora. Escreva o bairro logo abaixo.</p>
            )}
          </Comunicado>
          {encontrado.origem === 'cidade' && <AvisoDoCentro cidade={encontrado.cidade} motivo="Este CEP é mais novo que a nossa tabela." />}
          <button
            type="button"
            onClick={() => {
              setVoltouAoCampo(true);
              mudar({ cep: '', consulta: 'vazio', uf: '', cidade: '', bairro: '' });
            }}
            className={LINK_DE_TEXTO}
          >
            Trocar o CEP
          </button>
        </div>
      );
    }
    const falhou = typeof consulta === 'object' ? consulta.em : undefined;
    return (
      <div className="space-y-4">
        {consulta === 'recusado' && (
          <Comunicado tipo="erro" titulo="Este CEP não pôde ser usado" focar>
            <p>Ele não está na nossa tabela, e o anúncio não foi publicado. Informe outro CEP ou escolha a cidade.</p>
          </Comunicado>
        )}
        <Campo
          id="cep"
          rotulo="CEP do lugar"
          ajuda="8 números, como 13015-100. O CEP não fica guardado."
          erro={consulta === 'invalido' ? 'O CEP tem 8 números. Confira o que falta.' : undefined}
          inputMode="numeric"
          autoComplete="postal-code"
          maxLength={9}
          autoFocus={voltouAoCampo}
          value={t.cep}
          aria-busy={consulta === 'consultando' || undefined}
          onChange={(evento) => escreverCep(evento.target.value)}
          onBlur={() => t.cep.length > 0 && t.cep.length < 9 && mudar({ consulta: 'invalido' })}
        />
        {/* Sempre na página: uma região que já nasce com texto nem sempre é lida. */}
        <span role="status" className="sr-only">
          {consulta === 'consultando' ? 'Buscando o CEP…' : ''}
        </span>
        {consulta === 'consultando' && (
          <p
            aria-hidden
            className="relative flex h-12 items-center overflow-hidden rounded-controle bg-superficie px-3 font-bold text-tinta-suave"
          >
            Buscando o CEP…
            <span className="trilho-andamento absolute inset-x-0 bottom-0 h-1" />
          </p>
        )}
        {falhou === 'nao-encontrado' && (
          <Comunicado tipo="erro" titulo="Não encontramos este CEP">
            <p>Confira os números. Se estiverem certos, escolha a cidade: o ponto do anúncio ficará no centro dela.</p>
          </Comunicado>
        )}
        {falhou === 'limite' && (
          <Comunicado tipo="erro" titulo="Você consultou muitos CEPs seguidos">
            <p>Aguarde alguns minutos e tente de novo, ou escolha a cidade.</p>
          </Comunicado>
        )}
        {falhou === 'rede' && (
          <Comunicado tipo="erro" titulo="Não conseguimos consultar o CEP">
            <p>Pode ser a sua conexão ou uma falha nossa. O que você digitou continua aqui.</p>
          </Comunicado>
        )}
        {falhou === 'rede' && (
          <BotaoDeAcao variante="secundario" onClick={() => consultar(t.cep)}>
            Tentar de novo
          </BotaoDeAcao>
        )}
        {(falhou === 'nao-encontrado' || falhou === 'limite') && (
          <BotaoDeAcao variante="secundario" onClick={() => mudar({ caminho: 'sem-cep', uf: '', cidade: '' })}>
            Escolher a cidade
          </BotaoDeAcao>
        )}
        {falhou !== 'nao-encontrado' && falhou !== 'limite' && (
          <button type="button" onClick={() => mudar({ caminho: 'sem-cep', uf: '', cidade: '' })} className={LINK_DE_TEXTO}>
            Não sei o CEP
          </button>
        )}
      </div>
    );
  }

  function dadosPublicos() {
    const ultimoDia = hojeEmBrasilia(new Date());
    const escolheCidade = t.mantida || t.caminho !== 'cep';
    const trocada = t.caminho === 'aparelho' && t.sugerida && t.cidade && t.cidade !== t.sugerida;
    return (
      <div className="space-y-6 border-t-2 border-tinta pt-6">
        <p className="text-pretty">
          O que você escrever daqui para baixo é público. <strong className="font-bold">Não ponha a rua nem o número.</strong>
        </p>
        {escolheCidade && (
          <>
            <ListaSuspensa
              id="uf"
              rotulo="Estado"
              opcoes={ESTADOS_DO_BRASIL}
              value={t.uf}
              onChange={(evento) => mudar({ uf: evento.target.value, cidade: '' })}
            />
            {t.caminho === 'aparelho' && !t.sugerida && (
              <p className="text-pretty text-tinta-suave">Não conseguimos sugerir a cidade. Escolha o estado e a cidade na lista.</p>
            )}
            {t.uf && (
              <div className="space-y-3">
                <EscolhaDaCidade
                  uf={t.uf}
                  cidade={t.cidade}
                  onEscolher={(cidade) => mudar({ cidade })}
                  listarCidades={listarCidades}
                  onCarregar={nada}
                  onTentarDeNovo={nada}
                />
                {t.caminho === 'aparelho' && t.cidade && t.cidade === t.sugerida && (
                  <p className="text-legenda text-tinta-suave">Sugerida pela localização obtida. Troque se não for esta.</p>
                )}
                {trocada && (
                  <Comunicado tipo="informacao" titulo="Esta cidade não parece combinar com a localização">
                    <p>A localização obtida fica em {t.sugerida}. Se você tem certeza da cidade, pode continuar assim mesmo.</p>
                  </Comunicado>
                )}
                {t.caminho === 'sem-cep' && <AvisoDoCentro cidade={t.cidade} motivo="Sem o CEP, usamos o centro da cidade." />}
              </div>
            )}
          </>
        )}
        <Campo
          id="bairro"
          rotulo="Bairro"
          ajuda={encontrado?.bairro && t.caminho === 'cep' ? 'Veio do CEP. Corrija se precisar.' : undefined}
          autoComplete="off"
          value={t.bairro}
          onChange={(evento) => mudar({ bairro: evento.target.value })}
        />
        <Campo
          id="ponto-de-referencia"
          rotulo="Ponto de referência (opcional)"
          ajuda="Como “perto da praça” ou “atrás da rodoviária”."
          autoComplete="off"
        />
        <Campo
          id="data"
          rotulo="Dia em que o pet sumiu"
          ajuda={t.editando ? 'Até o dia em que o anúncio foi publicado.' : 'Já vem com hoje. Troque se foi em outro dia.'}
          type="date"
          min={umAnoAntes(ultimoDia)}
          max={ultimoDia}
          defaultValue={ultimoDia}
        />
      </div>
    );
  }
}

/** CA-56: quando o ponto não vem do CEP nem do aparelho, a pessoa sabe que a busca fica menos precisa. */
function AvisoDoCentro({ cidade, motivo }: { cidade: string; motivo: string }) {
  return (
    <Comunicado tipo="informacao" titulo={`O ponto do anúncio ficará no centro de ${cidade || 'cidade escolhida'}`}>
      <p>{motivo} Quem buscar perto do lugar pode não encontrar o anúncio.</p>
    </Comunicado>
  );
}

const TEXTO_DA_ORIGEM: Record<Origem, (cidade: string) => ReactNode> = {
  aparelho: () => 'Obtida perto de você, de cerca de 1 km. O ponto exato foi descartado.',
  cep: () => 'Obtida pelo CEP, de cerca de 1 km. O CEP não fica guardado.',
  cidade: (cidade) => `No centro de ${cidade}. Quem buscar perto do lugar pode não encontrar o anúncio.`,
};

const FALHAS: Record<Falha, { titulo: string; texto: ReactNode }> = {
  negada: {
    titulo: 'A localização está bloqueada',
    texto: (
      <p>
        Você pode publicar pelo CEP do lugar. Se preferir a localização, permita-a no ícone ao lado do endereço do site (no
        iPhone, em Ajustes) e tente de novo.
      </p>
    ),
  },
  indisponivel: {
    titulo: 'O aparelho não informou a localização',
    texto: <p>Use o CEP do lugar, ou ligue a localização, vá para um lugar aberto e tente de novo.</p>,
  },
  imprecisa: {
    titulo: 'A localização veio imprecisa demais',
    texto: (
      <>
        <p>A margem de erro foi de 3,4 km, e o máximo é 2 km.</p>
        <p>Use o CEP do lugar, ou ligue o Wi-Fi e a localização precisa e tente de novo.</p>
      </>
    ),
  },
};

function Cadeado() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-6 shrink-0">
      <path d="M7 11V7.5a5 5 0 0 1 10 0V11" className="fill-none stroke-tinta stroke-[2.4]" />
      <path d="M4 10.5h16V22H4z" className="fill-tinta" />
    </svg>
  );
}

/** O cabeçalho das telas reais, com uma conta inventada, e o rodapé do protótipo. */
export function MolduraDoPrototipo({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="margem-pagina flex min-h-14 items-center justify-between gap-3">
        <span className="letra-cartaz inline-flex min-h-14 items-center text-titulo-cartao">Lost Pets</span>
        <span className="flex items-center gap-2 font-bold">
          <svg aria-hidden viewBox="0 0 20 20" className="size-5 shrink-0 fill-tinta">
            <circle cx="10" cy="5.5" r="4.5" />
            <path d="M1 20c0-5 4-8 9-8s9 3 9 8z" />
          </svg>
          Marina
        </span>
      </header>
      <main id="conteudo" className="flex-1 pb-20">
        <div className="margem-pagina">
          <Link href="/prototipo/localizacao" className={`${LINK_DE_TEXTO} mb-2 lg:mb-4`}>
            <Seta paraTras /> Voltar
          </Link>
        </div>
        {children}
      </main>
      <footer className="border-t border-linha text-legenda">
        <div className="margem-pagina flex flex-wrap items-center justify-between gap-x-6 py-4">
          <p className="text-tinta-suave">Protótipo: pessoas e endereços inventados.</p>
          <Link href="/prototipo/localizacao" className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">
            Ver todos os estados
          </Link>
        </div>
      </footer>
    </div>
  );
}
