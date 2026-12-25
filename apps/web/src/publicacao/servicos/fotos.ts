import { BYTES_DA_ASSINATURA, ehFormatoAceito } from '@lost-pets/contracts';
import type { ArquivoEscolhido, FotoDoAnuncio, MotivoDaRecusa } from '../tipos';

const MAIOR_LADO_EM_PIXELS = 1200;
/** O padrão da API: 3 MB. */
const TAMANHO_MAXIMO_EM_BYTES = 3 * 1024 * 1024;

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

/**
 * Uma cópia em JPEG de até 1200 px, sem os metadados, de qualquer formato que o navegador abra (HEIC, no Safari).
 * Quem decide o que vale é a API, que confere tudo de novo.
 */
export async function prepararFoto({
  id,
  arquivo,
}: ArquivoDoAparelho): Promise<{ foto: FotoDoAnuncio } | { recusa: MotivoDaRecusa }> {
  let imagem: ImageBitmap;
  try {
    // Ao contrário de `<img>`, recusa o arquivo incompleto. A orientação do metadado já vem aplicada.
    imagem = await createImageBitmap(arquivo, { imageOrientation: 'from-image' });
  } catch {
    const comeco = new Uint8Array(await arquivo.slice(0, BYTES_DA_ASSINATURA).arrayBuffer());
    return { recusa: ehFormatoAceito(comeco) ? 'ilegivel' : 'formato' };
  }
  const reduzida = await reduzir(imagem);
  if (!reduzida) return { recusa: 'ilegivel' };
  if (reduzida.size > TAMANHO_MAXIMO_EM_BYTES) return { recusa: 'tamanho' };
  return { foto: { id, url: URL.createObjectURL(reduzida), arquivo: reduzida } };
}

/** `null` se o navegador não conseguir gravar, como por falta de memória. */
function reduzir(imagem: ImageBitmap): Promise<Blob | null> {
  // Foto menor não é ampliada.
  const escala = Math.min(1, MAIOR_LADO_EM_PIXELS / Math.max(imagem.width, imagem.height));
  const tela = document.createElement('canvas');
  tela.width = Math.max(1, Math.round(imagem.width * escala));
  tela.height = Math.max(1, Math.round(imagem.height * escala));
  const pincel = tela.getContext('2d')!;
  // O JPEG não tem transparência, que sem isto ficaria preta.
  pincel.fillStyle = '#ffffff';
  pincel.fillRect(0, 0, tela.width, tela.height);
  pincel.imageSmoothingQuality = 'high';
  pincel.drawImage(imagem, 0, 0, tela.width, tela.height);
  // Aberta, uma foto de celular ocupa dezenas de megabytes: não espera o coletor.
  imagem.close();
  return new Promise((resolver) => tela.toBlob(resolver, 'image/jpeg', 0.85));
}
