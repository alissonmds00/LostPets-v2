import { headers } from 'next/headers';
import Link from 'next/link';
import { buscarPropriaConta } from '@/identidade/api';
import { CABECALHO_DO_CAMINHO } from '@/identidade/rotas';
import { LINK_DE_TEXTO } from '@/publicacao/componentes/estilos';
import { buscarQuantidade } from '../api';
import { MODERACAO } from '../rotas';

/** O nome da página, com a quantidade. Sem ela, quando a contagem falhou (CA-101). */
function rotulo(quantidade: number | undefined): string {
  if (quantidade === undefined) return 'Anúncios para decidir';
  if (quantidade === 0) return 'Nenhum anúncio para decidir';
  return quantidade === 1 ? '1 anúncio para decidir' : `${quantidade} anúncios para decidir`;
}

/** Só para o administrador com o aceite atual: as outras páginas nem pedem a contagem (CA-104). */
export async function MenuDoAdministrador() {
  const conta = await buscarPropriaConta();
  if (!conta || conta === 'falha' || !conta.administrador || conta.faltaAceite) return null;
  const quantidade = await buscarQuantidade();
  const naFila = (await headers()).get(CABECALHO_DO_CAMINHO)?.split('?')[0] === MODERACAO;
  return (
    // Uma linha própria: em 390 px, o cabeçalho já está cheio.
    <nav aria-label="Administração" className="mb-2 border-y border-linha">
      <div className="margem-pagina">
        <Link
          href={MODERACAO}
          aria-current={naFila ? 'page' : undefined}
          className={`${LINK_DE_TEXTO} aria-[current=page]:no-underline`}
        >
          {rotulo(quantidade)}
        </Link>
      </div>
    </nav>
  );
}
