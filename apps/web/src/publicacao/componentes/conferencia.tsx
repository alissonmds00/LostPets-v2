import type { DetalheDoAnuncio } from '@lost-pets/contracts';
import type { ReactNode } from 'react';
import { DadosDoAnuncio, linhasDoLocal, linhasDoPet } from '@/anuncios/componentes/dados-do-anuncio';
import { Galeria } from '@/anuncios/componentes/galeria';
import { PalavraDoTipo } from '@/anuncios/componentes/palavra-do-tipo';
import { descricaoDaFoto } from '@/anuncios/rotulos';
import { tempoDecorrido } from '@/anuncios/tempo-decorrido';
import { Icone } from '@/identidade/componentes/icone';
import { cepDoRascunho, errosDoPasso, formatarWhatsapp, tituloDoRascunho } from '../regras';
import type { Campo, Erros, FotoRecusada, Passo, Rascunho } from '../tipos';
import { FotosRecusadas, fotosEmPreparo } from './escolha-das-fotos';
import { LINK_DE_TEXTO } from './estilos';

type Parte = Exclude<Passo, 'conferir'>;

interface Props {
  rascunho: Rascunho;
  erros: Erros;
  /** As fotos escolhidas há pouco, que ainda não estão no rascunho, e as que não entraram nele. */
  emPreparo: number;
  recusadas: FotoRecusada[];
  tamanhoMaximoDaFoto: number;
  /** Instante da publicação: agora ou, na edição, o do anúncio. */
  publicadoEm: Date;
  agora: Date;
  editando: boolean;
  /** Há um envio em curso: nada pode mudar. */
  parado: boolean;
  onAlterar: (parte: Parte) => void;
  /** Os recados do envio e o botão de publicar. */
  children: ReactNode;
}

/** O cartaz como vai ficar, com "Alterar" em cada parte, e à parte o que não é público. */
export function Conferencia(props: Props) {
  const { rascunho, erros, emPreparo, recusadas, publicadoEm, agora, editando, parado, onAlterar, children } = props;
  const anuncio = comoFicara(rascunho, publicadoEm);
  const doContato = apenas(erros, ['nomeDoContato', 'whatsapp']);
  const dosTextos = apenas(erros, ['titulo', 'descricao']);
  const doPonto = apenas(erros, ['localizacao']);
  const doPet = apenas(erros, ['especie', 'nome', 'cor']);
  const doLugar = apenas(errosDoPasso('local', erros), ['uf', 'cidade', 'bairro', 'pontoDeReferencia', 'dataDoOcorrido']);
  const alterar = (parte: Parte, texto: string) => (
    <button type="button" aria-disabled={parado || undefined} onClick={() => !parado && onAlterar(parte)} className={LINK_DE_TEXTO}>
      {texto}
    </button>
  );

  return (
    <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
      <section aria-labelledby="publico" className="min-w-0">
        <h2 id="publico" className="text-titulo-cartao font-bold">
          O que todos vão ver
        </h2>
        <div className="mt-3 border-2 border-tinta max-[22.5rem]:-mx-4">
          <PalavraDoTipo
            tipo={anuncio.tipo}
            tempo={rascunho.dataDoOcorrido || anuncio.tipo === 'doacao' ? tempoDecorrido(anuncio, agora) : undefined}
            lugar={[anuncio.bairro, anuncio.cidade].filter(Boolean).join(', ')}
          />
          <div className="border-b border-linha px-4 py-1">
            {editando ? (
              <p className="py-2.5 text-legenda text-tinta-suave">O tipo não muda depois de publicado.</p>
            ) : (
              alterar('tipo', 'Alterar o tipo')
            )}
          </div>

          {anuncio.fotos.length > 0 && (
            <div className="md:[&_section>div]:px-4">
              <Galeria key={anuncio.fotos.map(({ url }) => url).join()} fotos={anuncio.fotos} descricao={descricaoDaFoto(anuncio)} especie={anuncio.especie} />
            </div>
          )}
          <div className="border-b border-linha px-4 py-1">
            {recusadas.length > 0 && (
              <div className="pt-3">
                <FotosRecusadas recusadas={recusadas} tamanhoMaximo={props.tamanhoMaximoDaFoto} />
              </div>
            )}
            {emPreparo > 0 && <p className="pt-2.5 font-bold text-tinta-suave">{fotosEmPreparo(emPreparo)}</p>}
            {erros.fotos && emPreparo === 0 ? (
              <Pendencia erros={[erros.fotos]}>{alterar('fotos', 'Escolher fotos')}</Pendencia>
            ) : (
              alterar('fotos', 'Alterar as fotos')
            )}
          </div>

          <div className="px-4 pt-5 pb-1">
            <h3 className="letra-cartaz text-titulo wrap-anywhere">{anuncio.titulo}</h3>
            <p className="mt-3 text-pretty wrap-anywhere whitespace-pre-line">{anuncio.descricao}</p>
            {dosTextos.length > 0 && <Pendencia erros={dosTextos} />}
            <div className="mt-1">{alterar('textos', 'Alterar o título e a descrição')}</div>
          </div>

          <div className="px-4 pt-4 pb-1">
            <DadosDoAnuncio linhas={linhasDoPet(anuncio)} />
            {doPet.length > 0 && <Pendencia erros={doPet} />}
            {alterar('pet', 'Alterar os dados do pet')}
          </div>
          <div className="px-4 pt-4 pb-1">
            <DadosDoAnuncio linhas={linhasDoLocal(anuncio, agora)} />
            {doLugar.length > 0 && <Pendencia erros={doLugar} />}
            {alterar('local', anuncio.tipo === 'doacao' ? 'Alterar o local' : 'Alterar o local e a data')}
          </div>
        </div>
      </section>

      <div className="min-w-0 space-y-8 lg:sticky lg:top-6 lg:self-start">
        <section aria-labelledby="privado" className="bg-superficie p-5">
          <h2 id="privado" className="flex items-center gap-2 text-titulo-cartao font-bold">
            <Cadeado /> O que não aparece no anúncio
          </h2>
          <h3 className="mt-4 font-bold">Contato</h3>
          <p className="wrap-anywhere">
            {rascunho.nomeDoContato}
            <br />
            {rascunho.whatsapp && `WhatsApp ${formatarWhatsapp(rascunho.whatsapp)}`}
          </p>
          {doContato.length > 0 ? (
            <Pendencia erros={doContato}>{alterar('textos', 'Preencher o contato')}</Pendencia>
          ) : (
            alterar('textos', 'Alterar o contato')
          )}
          <h3 className="mt-3 font-bold">Localização aproximada</h3>
          {doPonto.length > 0 ? (
            <Pendencia erros={doPonto}>{alterar('local', 'Obter a localização')}</Pendencia>
          ) : (
            <>
              <p className="text-pretty">
                {rascunho.localizacao?.origem === 'anuncio'
                  ? 'Continua a mesma, de cerca de 1 km.'
                  : rascunho.localizacao?.origem === 'cidade'
                    ? `No centro de ${rascunho.cidade || 'cidade escolhida'}. Quem buscar perto do lugar pode não encontrar o anúncio.`
                    : cepDoRascunho(rascunho)
                      ? 'Obtida pelo CEP, de cerca de 1 km. O CEP não fica guardado.'
                      : 'Obtida perto de você, de cerca de 1 km. O ponto exato foi descartado.'}
              </p>
              {alterar('local', 'Trocar a localização')}
            </>
          )}
        </section>
        {children}
      </div>
    </div>
  );
}

/** O que falta ou está errado, no lugar em que o dado estaria. */
function Pendencia({ erros, children }: { erros: string[]; children?: ReactNode }) {
  return (
    <div data-invalido tabIndex={-1} className="py-2">
      {erros.map((erro) => (
        <p key={erro} className="flex gap-2 font-bold">
          <Icone tipo="erro" />
          <span className="min-w-0">{erro}</span>
        </p>
      ))}
      {children}
    </div>
  );
}

const apenas = (erros: Erros, campos: Campo[]): string[] =>
  campos.map((campo) => erros[campo]).filter((erro) => erro !== undefined);

/** O rascunho no formato público do anúncio, para usar as mesmas peças do detalhe. */
function comoFicara(r: Rascunho, publicadoEm: Date): DetalheDoAnuncio {
  const opcional = (texto: string) => texto.trim() || undefined;
  return {
    id: '',
    tipo: r.tipo ?? 'perdido',
    titulo: tituloDoRascunho(r).trim(),
    descricao: r.descricao.trim(),
    especie: r.especie ?? 'outro',
    fotos: r.fotos.map(({ url }) => ({ url, coberta: false })),
    bairro: r.bairro.trim(),
    cidade: r.cidade,
    uf: r.uf,
    nome: opcional(r.nome),
    sexo: r.sexo,
    porte: r.porte,
    cor: opcional(r.cor),
    pontoDeReferencia: opcional(r.pontoDeReferencia),
    dataDoOcorrido: r.tipo === 'doacao' ? undefined : r.dataDoOcorrido || undefined,
    publicadoEm: publicadoEm.toISOString(),
  };
}

function Cadeado() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-6 shrink-0">
      <path d="M7 11V7.5a5 5 0 0 1 10 0V11" className="fill-none stroke-tinta stroke-[2.4]" />
      <path d="M4 10.5h16V22H4z" className="fill-tinta" />
    </svg>
  );
}
