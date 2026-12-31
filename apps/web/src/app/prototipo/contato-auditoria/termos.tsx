import Link from 'next/link';
import { BotaoDeAcao } from '@/identidade/componentes/botao-de-acao';
import { PaginaEmDuasPartes } from '@/identidade/componentes/pagina-em-duas-partes';
import { LINK_DE_TEXTO } from '@/publicacao/componentes/estilos';
import { SeloDeRascunho } from '@/termos/componentes/selo-de-rascunho';
import { dataPorExtenso } from '@/termos/versoes';
import { irPara } from './rotas';
import { DATA_DA_VERSAO_NOVA, MUDANCAS, RESUMO, SECOES_QUE_MUDAM } from './termos-novos';

/** Descartável: a montagem de `tela-termos`, para quem já aceitou a versão anterior, com os textos novos. */
export function TermosQueMudaram() {
  return (
    <PaginaEmDuasPartes
      titulo="Os termos mudaram"
      introducao={
        <>
          <p>Você aceitou uma versão anterior. Para continuar usando a conta, leia e aceite a atual.</p>
          <p className="text-legenda text-tinta-suave">Versão de {dataPorExtenso(DATA_DA_VERSAO_NOVA)}</p>
          <SeloDeRascunho />
        </>
      }
    >
      <div className="max-w-texto">
        <section aria-labelledby="mudancas" className="mb-7 bg-superficie p-5">
          <h2 id="mudancas" className="text-titulo-cartao font-bold">
            O que mudou
          </h2>
          {MUDANCAS.map((mudanca) => (
            <p key={mudanca} className="mt-2 text-pretty">
              {mudanca}
            </p>
          ))}
        </section>
        <h2 className="sr-only">Resumo dos termos</h2>
        <ul className="border-t-2 border-tinta">
          {RESUMO.map((item) => (
            <li key={item.titulo} className="border-b border-linha py-3.5">
              <h3 className="font-bold">{item.titulo}</h3>
              <p className="mt-0.5 text-pretty text-tinta-suave">{item.texto}</p>
            </li>
          ))}
        </ul>
        <Link href={irPara('termos-texto')} className={`${LINK_DE_TEXTO} mt-3`}>
          Ler o texto completo
        </Link>
        <div className="mt-6">
          <BotaoDeAcao>Aceito e tenho 18 anos ou mais</BotaoDeAcao>
        </div>
        <section aria-labelledby="nao-aceito" className="mt-9 border-t border-linha pt-6">
          <h2 id="nao-aceito" className="font-bold">
            Se você não aceitar
          </h2>
          <p id="consequencia" className="mt-1 mb-4 text-pretty">
            Você sai da conta neste aparelho, e ela continua existindo. Dá para entrar e decidir depois.
          </p>
          <BotaoDeAcao variante="secundario" aria-describedby="consequencia">
            Não aceito
          </BotaoDeAcao>
        </section>
      </div>
    </PaginaEmDuasPartes>
  );
}

/** Para a aprovação do texto: a tela real mostra todas as seções, sem as notas em legenda. */
export function SecoesDosTermos() {
  return (
    <PaginaEmDuasPartes
      titulo="Termos do Lost Pets"
      introducao={
        <>
          <p>Aqui estão só as três seções que mudam. As outras continuam como na versão de 25 de dezembro de 2026.</p>
          <SeloDeRascunho />
        </>
      }
    >
      <div className="max-w-texto space-y-8 border-t-2 border-tinta pt-6">
        {SECOES_QUE_MUDAM.map((secao) => (
          <section key={secao.titulo}>
            <h2 className="text-titulo-cartao font-bold">{secao.titulo}</h2>
            <p className="mt-1 text-legenda text-tinta-suave">{secao.oQueMuda}</p>
            {secao.paragrafos.map((paragrafo) => (
              <p key={paragrafo} className="mt-3 text-pretty">
                {paragrafo}
              </p>
            ))}
          </section>
        ))}
      </div>
    </PaginaEmDuasPartes>
  );
}
