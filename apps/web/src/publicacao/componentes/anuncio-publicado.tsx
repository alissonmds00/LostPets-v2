import { Comunicado } from '@/identidade/componentes/comunicado';
import { Compartilhar, type PropsDoCompartilhar } from './compartilhar';

/** Confirmação no alto do detalhe, logo depois de publicar (CA-53). */
export function AnuncioPublicado(props: PropsDoCompartilhar) {
  return (
    <div className="max-w-texto space-y-4">
      <Comunicado tipo="confirmacao" titulo="Anúncio publicado" focar>
        <p>Ele já está na lista. Mande o link para vizinhos e grupos do bairro: quem abrir vê o anúncio sem precisar de conta.</p>
      </Comunicado>
      <Compartilhar {...props} />
    </div>
  );
}
