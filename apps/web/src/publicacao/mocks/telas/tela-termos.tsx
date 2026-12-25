import Link from 'next/link';
import { botao } from '@/anuncios/componentes/botao';
import { PaginaEmDuasPartes } from '@/identidade/componentes/pagina-em-duas-partes';
import { SeloDeRascunho } from '@/termos/componentes/selo-de-rascunho';
import { dataPorExtenso } from '@/termos/versoes';
import { MARINA_SEM_ACEITE } from '../dados';
import { TEXTO_DOS_TERMOS, urlDaLista, urlDePublicar, type EstadoDosTermos } from '../rotas';
import { DATA_DA_VERSAO, TERMOS_DA_PUBLICACAO } from '../termos';
import { Moldura } from './moldura';

/** A tela real, com o texto novo. Os estados de gravação já existem e não mudam. */
export function TelaTermos({ estado }: { estado: EstadoDosTermos }) {
  const jaAceitou = estado === 'versao-nova';
  const { mudancas, resumo } = TERMOS_DA_PUBLICACAO;
  return (
    <Moldura conta={MARINA_SEM_ACEITE} semPublicar>
      <PaginaEmDuasPartes
        titulo={jaAceitou ? 'Os termos mudaram' : 'Leia os termos para usar a conta'}
        introducao={
          <>
            <p>
              {jaAceitou
                ? 'Você aceitou uma versão anterior. Para continuar usando a conta, leia e aceite a atual.'
                : 'Este é o resumo. Ver os anúncios não depende do aceite.'}
            </p>
            <p className="text-legenda text-tinta-suave">Versão de {dataPorExtenso(DATA_DA_VERSAO)}</p>
            <SeloDeRascunho />
          </>
        }
      >
        <div className="max-w-texto">
          {jaAceitou && (
            <section aria-labelledby="mudancas" className="mb-7 bg-superficie p-5">
              <h2 id="mudancas" className="text-titulo-cartao font-bold">
                O que mudou
              </h2>
              {mudancas.map((mudanca) => (
                <p key={mudanca} className="mt-2 text-pretty">
                  {mudanca}
                </p>
              ))}
            </section>
          )}
          <h2 className="sr-only">Resumo dos termos</h2>
          <ul className="border-t-2 border-tinta">
            {resumo.map((item) => (
              <li key={item.titulo} className="border-b border-linha py-3.5">
                <h3 className="font-bold">{item.titulo}</h3>
                <p className="mt-0.5 text-pretty text-tinta-suave">{item.texto}</p>
              </li>
            ))}
          </ul>
          <Link
            href={TEXTO_DOS_TERMOS}
            className="mt-3 inline-flex min-h-11 items-center font-bold underline underline-offset-4 hover:decoration-2"
          >
            Ler o texto completo
          </Link>
          <div className="mt-6">
            <Link href={urlDePublicar()} className={`${botao.principal} w-full sm:w-auto`}>
              Aceito e tenho 18 anos ou mais
            </Link>
          </div>
          <section aria-labelledby="nao-aceito" className="mt-9 border-t border-linha pt-6">
            <h2 id="nao-aceito" className="font-bold">
              Se você não aceitar
            </h2>
            <p id="consequencia" className="mt-1 mb-4 text-pretty">
              {jaAceitou
                ? 'Você sai da conta neste aparelho, e ela continua existindo. Dá para entrar e decidir depois.'
                : 'A sua conta é apagada na hora, com o seu nome e o seu e-mail. Não dá para desfazer, mas você pode criar outra depois.'}
            </p>
            <Link href={urlDaLista()} aria-describedby="consequencia" className={`${botao.secundario} w-full sm:w-auto sm:min-w-52`}>
              Não aceito
            </Link>
          </section>
        </div>
      </PaginaEmDuasPartes>
    </Moldura>
  );
}

export function TelaTextoDosTermos() {
  return (
    <Moldura>
      <PaginaEmDuasPartes
        titulo="Termos do Lost Pets"
        introducao={
          <>
            <p className="text-legenda text-tinta-suave">Versão de {dataPorExtenso(DATA_DA_VERSAO)}</p>
            <SeloDeRascunho />
          </>
        }
      >
        <div className="max-w-texto space-y-8 border-t-2 border-tinta pt-6">
          {TERMOS_DA_PUBLICACAO.completo.map((secao) => (
            <section key={secao.titulo}>
              <h2 className="text-titulo-cartao font-bold">{secao.titulo}</h2>
              {secao.paragrafos.map((paragrafo) => (
                <p key={paragrafo} className="mt-3 text-pretty">
                  {paragrafo}
                </p>
              ))}
            </section>
          ))}
        </div>
      </PaginaEmDuasPartes>
    </Moldura>
  );
}
