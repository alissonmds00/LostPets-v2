import { VERSAO_ATUAL_DOS_TERMOS } from '@lost-pets/contracts';
import Link from 'next/link';
import { Moldura } from '@/anuncios/componentes/moldura';
import { Seta } from '@/anuncios/componentes/seta';
import { PaginaEmDuasPartes } from '@/identidade/componentes/pagina-em-duas-partes';
import { dataPorExtenso, TERMOS_ATUAIS } from '../versoes';
import { SeloDeRascunho } from './selo-de-rascunho';

interface Props {
  /** Os termos, para quem tem o aceite pendente. */
  responderEm?: string;
}

/** Página pública: abre sem conta e não pede resposta. */
export function TelaTextoDosTermos({ responderEm }: Props) {
  return (
    <Moldura>
      <PaginaEmDuasPartes
        titulo="Termos do Lost Pets"
        introducao={
          <>
            <p className="text-legenda text-tinta-suave">Versão de {dataPorExtenso(VERSAO_ATUAL_DOS_TERMOS)}</p>
            <SeloDeRascunho />
            {responderEm && (
              <Link
                href={responderEm}
                className="inline-flex min-h-11 items-center gap-2 font-bold underline underline-offset-4 hover:decoration-2"
              >
                <Seta paraTras /> Voltar e responder
              </Link>
            )}
          </>
        }
      >
        <div className="max-w-texto space-y-8 border-t-2 border-tinta pt-6">
          {TERMOS_ATUAIS.completo.map((secao) => (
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
