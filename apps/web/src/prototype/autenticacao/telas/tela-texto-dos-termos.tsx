import Link from 'next/link';
import { Seta } from '@/anuncios/componentes/seta';
import { Moldura } from '../componentes/moldura';
import { PaginaEmDuasPartes } from '@/identidade/componentes/pagina-em-duas-partes';
import { SeloDeRascunho } from '../componentes/selo-de-rascunho';
import { dataPorExtenso } from '../regras';
import { MARINA_SEM_ACEITE } from '../dados';
import { urlDosTermos, type EstadoDosTermos } from '../rotas';
import type { VersaoDosTermos } from '../tipos';

/** Página pública: abre sem conta e não pede resposta. */
export function TelaTextoDosTermos({ termos, aceite }: { termos: VersaoDosTermos; aceite?: EstadoDosTermos }) {
  return (
    <Moldura conta={aceite && MARINA_SEM_ACEITE}>
      <PaginaEmDuasPartes
        titulo="Termos do Lost Pets"
        introducao={
          <>
            <p className="text-legenda text-tinta-suave">Versão de {dataPorExtenso(termos.data)}</p>
            <SeloDeRascunho />
            {aceite && (
              <Link
                href={urlDosTermos(aceite)}
                className="inline-flex min-h-11 items-center gap-2 font-bold underline underline-offset-4 hover:decoration-2"
              >
                <Seta paraTras /> Voltar e responder
              </Link>
            )}
          </>
        }
      >
        <div className="max-w-texto space-y-8 border-t-2 border-tinta pt-6">
          {termos.completo.map((secao) => (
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
