import type { LimiteDeAnuncios } from '@lost-pets/contracts';
import Link from 'next/link';
import { botao } from '@/anuncios/componentes/botao';
import { Recado } from '@/anuncios/componentes/recado';
import { anunciosNoPeriodo, dataPorExtenso } from '../regras';

interface Props {
  proximaVaga: string;
  limite: LimiteDeAnuncios;
  lista: string;
}

/** No lugar do primeiro passo, antes de a pessoa preencher qualquer coisa (CA-40). `proximaVaga` é o dia, `AAAA-MM-DD`. */
export function LimiteAtingido({ proximaVaga, limite, lista }: Props) {
  const usados = limite.anuncios === 1 ? 'o seu' : `os ${limite.anuncios}`;
  return (
    <Recado
      titulo={`Você poderá publicar de novo em ${dataPorExtenso(proximaVaga)}`}
      texto={`Cada conta publica até ${anunciosNoPeriodo(limite)}, e você já usou ${usados}. Os que estão no ar continuam, e você pode corrigir qualquer um deles: abra o anúncio e toque em Editar anúncio.`}
      acao={
        <Link href={lista} className={`${botao.principal} w-full sm:w-auto`}>
          Ver todos os anúncios
        </Link>
      }
    />
  );
}
