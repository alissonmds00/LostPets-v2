import Link from 'next/link';
import { botao } from '../componentes/botao';
import { Moldura } from '../componentes/moldura';
import { Recado } from '../componentes/recado';
import { RAIZ } from '../rotas';

/** Mesma resposta para anúncio não Ativo, inexistente ou com id malformado (CA-08). */
export function TelaIndisponivel() {
  return (
    <Moldura>
      <div className="margem-pagina">
        <Recado
          titulo="Este anúncio não está disponível"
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
