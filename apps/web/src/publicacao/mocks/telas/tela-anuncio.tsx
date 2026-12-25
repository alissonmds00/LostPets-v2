'use client';

import Link from 'next/link';
import { useState } from 'react';
import { botao } from '@/anuncios/componentes/botao';
import { Galeria } from '@/anuncios/componentes/galeria';
import { PalavraDoTipo } from '@/anuncios/componentes/palavra-do-tipo';
import { Seta } from '@/anuncios/componentes/seta';
import { descricaoDaFoto } from '@/anuncios/rotulos';
import { tempoDecorrido } from '@/anuncios/tempo-decorrido';
import { Comunicado } from '@/identidade/componentes/comunicado';
import { AnuncioPublicado } from '../../componentes/anuncio-publicado';
import { DadosDoAnuncio, linhasDoLocal, linhasDoPet } from '../../componentes/dados-do-anuncio';
import { LINK_DE_TEXTO } from '../../componentes/estilos';
import { SeuAnuncio } from '../../componentes/seu-anuncio';
import { MARINA, MARINA_SEM_ACEITE, NOME_LONGO, anuncioDoRascunho, diasAntes, rascunhoDoRex, rascunhoLongo, type Conta } from '../dados';
import { urlDaLista, urlDeEditar, urlDeEntrar, type EstadoDoAnuncio } from '../rotas';
import { ultimoGravado } from '../ultimo-gravado';
import { Moldura } from './moldura';

const CONTAS: Record<EstadoDoAnuncio, Conta | undefined> = {
  'recem-publicado': MARINA,
  'link-copiado': MARINA,
  'nao-copiou': MARINA,
  editado: MARINA,
  proprio: MARINA,
  longo: NOME_LONGO,
  visitante: undefined,
  'outro-usuario': MARINA,
  'sem-aceite': MARINA_SEM_ACEITE,
  'nome-longo': NOME_LONGO,
};

/** O protótipo não abre o menu do aparelho nem mexe na área de transferência. */
const COMPARTILHAMENTO = {
  link: 'http://localhost:3000/anuncios/5f0c1c1e-7a52-4a8e-9a0b-3d1f6c2b7e10',
  compartilhar: async () => 'copiado' as const,
};

/** O detalhe já aprovado. Mudam a confirmação no alto e, para o anunciante, o bloco do contato (CA-53). */
export function TelaAnuncio({ estado, agora }: { estado: EstadoDoAnuncio; agora: Date }) {
  const conta = CONTAS[estado];
  const publicado = ['recem-publicado', 'link-copiado', 'nao-copiou'].includes(estado);
  const [rascunho] = useState(
    () =>
      ((estado === 'recem-publicado' || estado === 'editado') && ultimoGravado()) ||
      (estado === 'longo' ? rascunhoLongo(agora) : { ...rascunhoDoRex(agora), titulo: 'Rex fugiu durante os fogos na Savassi' }),
  );
  const anuncio = anuncioDoRascunho(rascunho, publicado ? agora : diasAntes(agora, 1));
  const proprio = publicado || ['editado', 'proprio', 'longo'].includes(estado);

  return (
    <Moldura conta={conta}>
      <div className="margem-pagina">
        <Link href={urlDaLista(conta ? 'usuario' : 'visitante')} className={`${LINK_DE_TEXTO} mb-2 lg:mb-4`}>
          <Seta paraTras /> Todos os anúncios
        </Link>
        {publicado && (
          <div className="mb-6 lg:mb-10">
            <AnuncioPublicado
              {...COMPARTILHAMENTO}
              resultadoInicial={estado === 'link-copiado' ? 'copiado' : estado === 'nao-copiou' ? 'falhou' : undefined}
            />
          </div>
        )}
        {estado === 'editado' && (
          <div className="mb-6 max-w-texto lg:mb-10">
            <Comunicado tipo="confirmacao" titulo="Alterações salvas" focar>
              <p>É assim que o anúncio aparece agora.</p>
            </Comunicado>
          </div>
        )}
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
          <h1 className="letra-cartaz text-titulo wrap-anywhere">{anuncio.titulo}</h1>
          <p className="mt-4 text-pretty wrap-anywhere whitespace-pre-line">{anuncio.descricao}</p>
          <div className="mt-8">
            <DadosDoAnuncio linhas={[...linhasDoPet(anuncio), ...linhasDoLocal(anuncio, agora)]} />
          </div>
          {proprio ? <SeuAnuncio editar={urlDeEditar()} compartilhamento={publicado ? undefined : COMPARTILHAMENTO} /> : <Contato entrou={Boolean(conta)} />}
        </div>
      </article>
    </Moldura>
  );
}

/** O bloco das telas reais, sem mudança (CA-34). */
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
