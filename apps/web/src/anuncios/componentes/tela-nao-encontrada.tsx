import Link from 'next/link';
import { RAIZ } from '../rotas';
import { botao } from './botao';
import { Moldura } from './moldura';
import { Recado } from './recado';

/** O endereço não é de página alguma do site. */
export function TelaNaoEncontrada() {
  return (
    <Moldura>
      <div className="margem-pagina">
        <Recado
          titulo="Página não encontrada"
          texto="O endereço pode ter sido digitado errado, ou a página não existe mais. Os anúncios que estão no ar continuam na lista."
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
