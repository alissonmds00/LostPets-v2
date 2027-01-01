import Link from 'next/link';
import { botao } from '@/anuncios/componentes/botao';
import { Recado } from '@/anuncios/componentes/recado';
import { irPara } from './rotas';

export function FilaVazia() {
  return (
    <Recado
      titulo="Nenhum anúncio espera decisão"
      texto="Um anúncio aparece aqui quando a verificação retém uma foto ou fica 10 minutos sem resultado."
      acao={
        <Link href={irPara('lista')} className={`${botao.principal} w-full sm:w-auto sm:min-w-52`}>
          Ver todos os anúncios
        </Link>
      }
    />
  );
}
