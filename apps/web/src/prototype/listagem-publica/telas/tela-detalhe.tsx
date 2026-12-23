import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Galeria } from '../componentes/galeria';
import { Moldura } from '../componentes/moldura';
import { PalavraDoTipo } from '../componentes/palavra-do-tipo';
import { Recado } from '../componentes/recado';
import { Seta } from '../componentes/seta';
import { TentarDeNovo } from '../componentes/tentar-de-novo';
import { esperar, obter } from '../consulta';
import { RAIZ, lerEstado, urlDoAnuncio, type Consulta } from '../rotas';
import { descricaoDaFoto, diaDeReferencia, diaEmSaoPaulo, tempoComData, tempoDecorrido } from '../texto';
import type { Anuncio } from '../tipos';

export async function TelaDetalhe({ id, consulta }: { id: string; consulta: Consulta }) {
  const estado = lerEstado(consulta);
  const demonstracao = consulta.demonstracao !== 'nao';

  await esperar(700);
  const anuncio = obter(id);
  if (!anuncio) notFound();

  if (estado === 'erro') {
    return (
      <Moldura demonstracao={demonstracao}>
        <div className="margem-pagina">
          <Voltar />
          <Recado
            titulo="Não foi possível carregar os anúncios agora"
            texto="Pode ser a sua conexão ou uma falha nossa. Espere alguns segundos e tente de novo."
            acao={<TentarDeNovo href={urlDoAnuncio(id)} />}
          />
        </div>
      </Moldura>
    );
  }

  const fotos =
    estado === 'foto-falhou'
      ? anuncio.fotos.map((f, i) => (i ? f : { url: `${RAIZ}/foto-que-nao-existe.jpg` }))
      : anuncio.fotos;

  const hoje = diaEmSaoPaulo(new Date());

  return (
    <Moldura demonstracao={demonstracao}>
      <div className="margem-pagina">
        <Voltar />
      </div>
      <article className="mx-auto max-w-pagina md:px-10 lg:grid lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:gap-x-12">
        <div className="lg:col-start-2 lg:row-start-1">
          <PalavraDoTipo
            tipo={anuncio.tipo}
            tempo={tempoDecorrido(diaDeReferencia(anuncio), hoje)}
            lugar={`${anuncio.bairro}, ${anuncio.cidade}`}
          />
        </div>
        <div className="lg:col-start-1 lg:row-span-2 lg:row-start-1">
          <div className="lg:sticky lg:top-6">
            <Galeria fotos={fotos} descricao={descricaoDaFoto(anuncio)} especie={anuncio.especie} />
          </div>
        </div>
        <div className="max-w-texto px-4 pt-6 md:px-0 lg:col-start-2 lg:row-start-2">
          <h1 className="letra-cartaz text-titulo">{anuncio.titulo}</h1>
          <div className="mt-4 space-y-4 text-pretty">
            {anuncio.descricao.split('\n\n').map((paragrafo) => (
              <p key={paragrafo}>{paragrafo}</p>
            ))}
          </div>
          <Caracteristicas anuncio={anuncio} hoje={hoje} />
          <section aria-labelledby="contato" className="mt-8 bg-superficie p-5">
            <h2 id="contato" className="text-titulo-cartao font-bold">
              Contato do anunciante
            </h2>
            <p className="mt-2">
              O contato só é mostrado a quem entra na conta, e o acesso ainda não está aberto.
            </p>
            <p className="mt-2">Assim, o telefone de quem anunciou não fica exposto a qualquer pessoa.</p>
          </section>
        </div>
      </article>
    </Moldura>
  );
}

const ROTULO_DA_DATA = { perdido: 'Sumiu', encontrado: 'Encontrado', doacao: 'Anunciado' } as const;

function Caracteristicas({ anuncio, hoje }: { anuncio: Anuncio; hoje: string }) {
  const linhas: [string, string | undefined][] = [
    ['Nome', anuncio.nome],
    ['Espécie', anuncio.especie],
    ['Sexo', anuncio.sexo],
    ['Porte', anuncio.porte],
    ['Cor', anuncio.cor],
    ['Local', `${anuncio.bairro}, ${anuncio.cidade}, ${anuncio.uf}`],
    ['Ponto de referência', anuncio.pontoDeReferencia],
    [ROTULO_DA_DATA[anuncio.tipo], tempoComData(diaDeReferencia(anuncio), hoje)],
  ];
  return (
    <dl className="mt-8 border-t-2 border-tinta">
      {linhas.map(
        ([rotulo, valor]) =>
          valor && (
            <div key={rotulo} className="grid grid-cols-[8.5rem_minmax(0,1fr)] gap-x-4 border-b border-linha py-2.5">
              <dt className="text-tinta-suave">{rotulo}</dt>
              <dd className="font-semibold">{valor}</dd>
            </div>
          ),
      )}
    </dl>
  );
}

function Voltar() {
  return (
    <Link
      href={RAIZ}
      className="mb-2 inline-flex min-h-11 items-center gap-2 font-bold underline underline-offset-4 hover:decoration-2 lg:mb-4"
    >
      <Seta paraTras /> Todos os anúncios
    </Link>
  );
}
