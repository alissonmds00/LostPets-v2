import Link from 'next/link';
import { botao } from '@/anuncios/componentes/botao';
import { Recado } from '@/anuncios/componentes/recado';
import { dataPorExtenso } from '../regras';

/** No lugar do primeiro passo, antes de a pessoa preencher qualquer coisa (CA-40). `proximaVaga` é o dia, `AAAA-MM-DD`. */
export function LimiteAtingido({ proximaVaga, lista }: { proximaVaga: string; lista: string }) {
  return (
    <Recado
      titulo={`Você poderá publicar de novo em ${dataPorExtenso(proximaVaga)}`}
      texto="Cada conta publica até 5 anúncios em 30 dias, e você já usou os 5. Os que estão no ar continuam, e você pode corrigir qualquer um deles: abra o anúncio e toque em Editar anúncio."
      acao={
        <Link href={lista} className={`${botao.principal} w-full sm:w-auto`}>
          Ver todos os anúncios
        </Link>
      }
    />
  );
}
