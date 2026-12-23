import { Recado } from './recado';
import { TentarDeNovo } from './tentar-de-novo';

export const TITULO_DA_FALHA = 'Não foi possível carregar os anúncios agora';

/** A API falhou ou demorou (CA-14). Nada do erro chega à tela. */
export function FalhaAoCarregar({ href, nivel }: { href: string; nivel?: 'h1' | 'h2' }) {
  return (
    <Recado
      nivel={nivel}
      titulo={TITULO_DA_FALHA}
      texto="Pode ser a sua conexão ou uma falha nossa. Espere alguns segundos e tente de novo."
      acao={<TentarDeNovo href={href} />}
    />
  );
}
