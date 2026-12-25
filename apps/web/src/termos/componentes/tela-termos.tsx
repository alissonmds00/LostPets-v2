import { VERSAO_ATUAL_DOS_TERMOS } from '@lost-pets/contracts';
import Link from 'next/link';
import { Moldura } from '@/anuncios/componentes/moldura';
import { Comunicado } from '@/identidade/componentes/comunicado';
import { PaginaEmDuasPartes } from '@/identidade/componentes/pagina-em-duas-partes';
import { ENTRAR, TERMOS, TEXTO_DOS_TERMOS, urlComOrigem } from '@/identidade/rotas';
import { dataPorExtenso, TERMOS_ATUAIS } from '../versoes';
import { RespostaAosTermos } from './resposta-aos-termos';
import { SeloDeRascunho } from './selo-de-rascunho';

interface Props {
  /** Aceitou uma versão anterior. */
  jaAceitouAntes: boolean;
  /** A versão mudou entre a leitura e o aceite, que foi recusado. */
  mudouNaLeitura: boolean;
  /** Endereço do site, já conferido. */
  origem: string;
}

export function TelaTermos({ jaAceitouAntes, mudouNaLeitura, origem }: Props) {
  const { mudancas, resumo } = TERMOS_ATUAIS;
  return (
    <Moldura semPublicar>
      <PaginaEmDuasPartes
        titulo={jaAceitouAntes ? 'Os termos mudaram' : 'Leia os termos para usar a conta'}
        introducao={
          <>
            <p>
              {jaAceitouAntes
                ? 'Você aceitou uma versão anterior. Para continuar usando a conta, leia e aceite a atual.'
                : 'Este é o resumo. Ver os anúncios não depende do aceite.'}
            </p>
            <p className="text-legenda text-tinta-suave">Versão de {dataPorExtenso(VERSAO_ATUAL_DOS_TERMOS)}</p>
            <SeloDeRascunho />
          </>
        }
      >
        <div className="max-w-texto">
          {mudouNaLeitura && (
            <div className="mb-7">
              <Comunicado tipo="erro" titulo="Os termos mudaram enquanto você lia" focar>
                <p>O seu aceite não foi gravado. Abaixo está o texto novo: leia e responda outra vez.</p>
              </Comunicado>
            </div>
          )}

          {mudancas && (jaAceitouAntes || mudouNaLeitura) && (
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
            href={urlComOrigem(TEXTO_DOS_TERMOS, origem)}
            className="mt-3 inline-flex min-h-11 items-center font-bold underline underline-offset-4 hover:decoration-2"
          >
            Ler o texto completo
          </Link>

          <RespostaAosTermos
            jaAceitouAntes={jaAceitouAntes}
            origem={origem}
            versao={VERSAO_ATUAL_DOS_TERMOS}
            destinos={{
              aceito: origem,
              'versao-mudou': `${urlComOrigem(TERMOS, origem)}&aviso=versao-mudou`,
              'sem-sessao': `${urlComOrigem(ENTRAR, origem)}&aviso=sessao-vencida`,
            }}
          />
        </div>
      </PaginaEmDuasPartes>
    </Moldura>
  );
}
