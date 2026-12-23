import Link from 'next/link';
import { RAIZ } from '../rotas';
import { botao } from './botao';
import { Moldura } from './moldura';
import { Recado } from './recado';

export const TITULO_INDISPONIVEL = 'Este anúncio não está disponível';

/** Mesma resposta para anúncio não Ativo, inexistente ou com id malformado (CA-08). */
export function TelaIndisponivel() {
  return (
    <Moldura>
      <div className="margem-pagina">
        <Recado
          titulo={TITULO_INDISPONIVEL}
          texto="Ele pode ter saído do ar ou o link pode estar incompleto. Os anúncios que estão no ar continuam na lista."
          acao={
            <Link href={RAIZ} className={`${botao.principal} w-full sm:w-auto`}>
              Ver todos os anúncios
            </Link>
          }
        />
      </div>
    </Moldura>
  );
}
