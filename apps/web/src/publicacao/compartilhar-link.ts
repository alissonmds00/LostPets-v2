import type { ResultadoDoCompartilhamento } from './componentes/compartilhar';

/** Abre o menu do aparelho; sem ele, ou se ele falhar, copia o link. */
export async function compartilharLink(titulo: string, link: string): Promise<ResultadoDoCompartilhamento> {
  if (navigator.share) {
    try {
      await navigator.share({ title: titulo, url: link });
      return 'compartilhado';
    } catch (erro) {
      // Fechar o menu sem escolher não pede outra saída.
      if (erro instanceof Error && erro.name === 'AbortError') return 'compartilhado';
    }
  }
  try {
    // Fora de HTTPS e de localhost não há área de transferência, e o acesso lança.
    await navigator.clipboard.writeText(link);
    return 'copiado';
  } catch {
    return 'falhou';
  }
}
