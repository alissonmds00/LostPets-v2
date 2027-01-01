import type { ReactNode } from 'react';
import { Recado } from '@/anuncios/componentes/recado';
import { TentarDeNovo } from '@/anuncios/componentes/tentar-de-novo';

/** Com o aviso de uma decisão, algo mudou: a falha é só a da releitura. */
export function FilaNaoCarregou({ href, aviso }: { href: string; aviso?: ReactNode }) {
  return (
    <div className="margem-pagina">
      {aviso}
      <Recado
        titulo="Não foi possível carregar a fila agora"
        texto={`Pode ser a sua conexão ou uma falha nossa.${aviso ? '' : ' Nenhum anúncio mudou.'} Espere alguns segundos e tente de novo.`}
        acao={<TentarDeNovo href={href} />}
      />
    </div>
  );
}
