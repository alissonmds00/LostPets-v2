import type { ArquivoEscolhido, FotoDoAnuncio, MotivoDaRecusa } from '../tipos';

export interface ArquivoDoAparelho extends ArquivoEscolhido {
  arquivo: File;
}

/** Abre a câmera ou a galeria. Quem desiste não escolhe nada. */
export function escolherFotos(origem: 'camera' | 'galeria'): Promise<ArquivoDoAparelho[]> {
  const campo = document.createElement('input');
  campo.type = 'file';
  campo.accept = 'image/*';
  if (origem === 'camera') campo.capture = 'environment';
  else campo.multiple = true;
  campo.hidden = true;
  // Fora da página, o Safari pode descartar o campo antes da resposta.
  document.body.append(campo);
  return new Promise((resolver) => {
    const responder = () => {
      campo.remove();
      resolver([...(campo.files ?? [])].map((arquivo) => ({ id: crypto.randomUUID(), nome: arquivo.name, arquivo })));
    };
    campo.addEventListener('change', responder);
    campo.addEventListener('cancel', responder);
    campo.click();
  });
}

/** Por enquanto, a foto vai como veio: quem a reduz é a API. */
export async function prepararFoto({
  id,
  arquivo,
}: ArquivoDoAparelho): Promise<{ foto: FotoDoAnuncio } | { recusa: MotivoDaRecusa }> {
  return { foto: { id, url: URL.createObjectURL(arquivo), arquivo } };
}
