import type { LimiteDeAnuncios } from '@lost-pets/contracts';
import Link from 'next/link';
import { botao } from '@/anuncios/componentes/botao';
import { Recado } from '@/anuncios/componentes/recado';
import { anunciosNoPeriodo, dataPorExtenso } from '../regras';
import { MEUS_ANUNCIOS } from '../rotas';

interface Props {
  proximaVaga: string;
  limite: LimiteDeAnuncios;
}

/** No lugar do primeiro passo, antes de a pessoa preencher qualquer coisa (CA-40). `proximaVaga` é o dia, `AAAA-MM-DD`. */
export function LimiteAtingido({ proximaVaga, limite }: Props) {
  const usados = limite.anuncios === 1 ? 'o seu' : `os ${limite.anuncios}`;
  return (
    <Recado
      titulo={`Você poderá publicar de novo em ${dataPorExtenso(proximaVaga)}`}
      texto={`Cada conta publica até ${anunciosNoPeriodo(limite)}, e você já usou ${usados}. Os que estão no ar continuam. Em Meus anúncios, você pode corrigir ou encerrar qualquer um deles, mas encerrar não abre uma vaga.`}
      acao={
        <Link href={MEUS_ANUNCIOS} className={`${botao.principal} w-full sm:w-auto`}>
          Ver meus anúncios
        </Link>
      }
    />
  );
}
