import Link from 'next/link';
import { botao } from '@/anuncios/componentes/botao';
import { Galeria } from '@/anuncios/componentes/galeria';
import { PalavraDoTipo } from '@/anuncios/componentes/palavra-do-tipo';
import { Seta } from '@/anuncios/componentes/seta';
import { ROTULO_DA_ESPECIE, ROTULO_DO_PORTE, ROTULO_DO_SEXO, descricaoDaFoto } from '@/anuncios/rotulos';
import { tempoDecorrido, tempoDecorridoComData } from '@/anuncios/tempo-decorrido';
import { Moldura } from '../componentes/moldura';
import { MARINA, MARINA_SEM_ACEITE, NOME_LONGO, anuncioDeExemplo } from '../dados';
import { RAIZ, urlDeEntrar, type ContaDoAnuncio } from '../rotas';
import type { Conta } from '../tipos';

const CONTAS: Record<ContaDoAnuncio, Conta | undefined> = {
  visitante: undefined,
  usuario: MARINA,
  'sem-aceite': MARINA_SEM_ACEITE,
  'nome-longo': NOME_LONGO,
};

/** O detalhe aprovado na `listagem-publica`. Só o cabeçalho e o bloco do contato mudam (CA-34). */
export function TelaAnuncio({ conta: qual }: { conta: ContaDoAnuncio }) {
  const conta = CONTAS[qual];
  const agora = new Date();
  const anuncio = anuncioDeExemplo(agora);
  const dados: [string, string | undefined][] = [
    ['Nome', anuncio.nome],
    ['Espécie', ROTULO_DA_ESPECIE[anuncio.especie]],
    ['Sexo', anuncio.sexo && ROTULO_DO_SEXO[anuncio.sexo]],
    ['Porte', anuncio.porte && ROTULO_DO_PORTE[anuncio.porte]],
    ['Cor', anuncio.cor],
    ['Local', `${anuncio.bairro}, ${anuncio.cidade}, ${anuncio.uf}`],
    ['Ponto de referência', anuncio.pontoDeReferencia],
    ['Sumiu', tempoDecorridoComData(anuncio, agora)],
  ];
  return (
    <Moldura conta={conta}>
      <div className="margem-pagina">
        <Link
          href={RAIZ}
          className="mb-2 inline-flex min-h-11 items-center gap-2 font-bold underline underline-offset-4 hover:decoration-2 lg:mb-4"
        >
          <Seta paraTras /> Todos os anúncios
        </Link>
      </div>
      <article className="mx-auto max-w-pagina md:px-10 lg:grid lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:gap-x-12">
        <div className="lg:col-start-2 lg:row-start-1">
          <PalavraDoTipo tipo={anuncio.tipo} tempo={tempoDecorrido(anuncio, agora)} lugar={`${anuncio.bairro}, ${anuncio.cidade}`} />
        </div>
        <div className="lg:col-start-1 lg:row-span-2 lg:row-start-1">
          <div className="lg:sticky lg:top-6">
            <Galeria fotos={anuncio.fotos} descricao={descricaoDaFoto(anuncio)} especie={anuncio.especie} />
          </div>
        </div>
        <div className="max-w-texto px-4 pt-6 md:px-0 lg:col-start-2 lg:row-start-2">
          <h1 className="letra-cartaz text-titulo">{anuncio.titulo}</h1>
          <p className="mt-4 whitespace-pre-line text-pretty">{anuncio.descricao}</p>
          <dl className="mt-8 border-t-2 border-tinta">
            {dados.map(([rotulo, valor]) => (
              <div key={rotulo} className="grid grid-cols-[8.5rem_minmax(0,1fr)] gap-x-4 border-b border-linha py-2.5">
                <dt className="text-tinta-suave">{rotulo}</dt>
                <dd className="font-semibold">{valor}</dd>
              </div>
            ))}
          </dl>
          <Contato entrou={Boolean(conta)} />
        </div>
      </article>
    </Moldura>
  );
}

function Contato({ entrou }: { entrou: boolean }) {
  return (
    <section aria-labelledby="contato" className="mt-8 bg-superficie p-5">
      <h2 id="contato" className="text-titulo-cartao font-bold">
        Contato do anunciante
      </h2>
      {entrou ? (
        <p className="mt-2">O pedido de contato ainda não está disponível. Quando estiver, ele vai aparecer aqui.</p>
      ) : (
        <>
          <p className="mt-2">Entre na sua conta para pedir o contato.</p>
          <p className="mt-2">Assim, o contato de quem anunciou não fica exposto a qualquer pessoa.</p>
          <Link href={urlDeEntrar()} className={`${botao.principal} mt-5 w-full sm:w-auto sm:min-w-52`}>
            Entrar
          </Link>
        </>
      )}
    </section>
  );
}
