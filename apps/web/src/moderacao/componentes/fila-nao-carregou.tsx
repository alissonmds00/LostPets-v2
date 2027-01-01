import { Recado } from '@/anuncios/componentes/recado';
import { TentarDeNovo } from '@/anuncios/componentes/tentar-de-novo';

export function FilaNaoCarregou({ href }: { href: string }) {
  return (
    <div className="margem-pagina">
      <Recado
        titulo="Não foi possível carregar a fila agora"
        texto="Pode ser a sua conexão ou uma falha nossa. Nenhum anúncio mudou. Espere alguns segundos e tente de novo."
        acao={<TentarDeNovo href={href} />}
      />
    </div>
  );
}
