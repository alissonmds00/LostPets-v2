import type { Tipo } from '@lost-pets/contracts';
import Link from 'next/link';
import { botao } from '@/anuncios/componentes/botao';
import { urlDoAnuncio } from '@/anuncios/rotas';
import { buscarPropriaConta } from '@/identidade/api';
import { ENTRAR, urlComOrigem } from '@/identidade/rotas';
import { buscarSeJaPediu } from '../api';
import { BlocoDoContato } from './bloco-do-contato';
import { Bloco } from './bloco';

interface Props {
  anuncio: { id: string; titulo: string; tipo: Tipo };
}

/**
 * O contato não vem na resposta pública: quem entrou o pede, e o visitante lê por que precisa entrar (CA-86). Se a
 * conta não puder ser consultada, a explicação é a de um visitante.
 */
export async function ContatoDoAnuncio({ anuncio: { id, titulo, tipo } }: Props) {
  const conta = await buscarPropriaConta();
  if (conta !== null && conta !== 'falha') {
    return <BlocoDoContato id={id} titulo={titulo} tipo={tipo} jaPediu={await buscarSeJaPediu(id)} />;
  }
  return (
    <Bloco>
      <p className="mt-2">Entre na sua conta para pedir o contato.</p>
      <p className="mt-2">Assim, o contato de quem anunciou não fica exposto a qualquer pessoa.</p>
      <Link
        href={urlComOrigem(ENTRAR, urlDoAnuncio(id))}
        className={`${botao.principal} mt-5 w-full sm:w-auto sm:min-w-52`}
      >
        Entrar
      </Link>
    </Bloco>
  );
}
