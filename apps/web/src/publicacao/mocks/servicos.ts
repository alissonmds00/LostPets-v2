import type { ArquivoEscolhido, FotoDoAnuncio, ServicosDaPublicacao } from '../tipos';
import { CIDADES, FOTOS_DO_REX } from './dados';

const esperar = (ms: number) => new Promise<void>((pronto) => setTimeout(pronto, ms));
export const PARA_SEMPRE = new Promise<never>(() => {});

interface FotoDeExemplo extends ArquivoEscolhido {
  foto: FotoDoAnuncio;
}

let escolhidas = 0;

/**
 * Nada aqui fala com a API nem com o aparelho: câmera e galeria entregam as fotos de exemplo, e a localização é
 * sempre a mesma, já arredondada. Uma função por montagem, para as referências não mudarem a cada renderização.
 */
export function criarServicos(outros: Partial<Pick<ServicosDaPublicacao, 'listarCidades'>> = {}): ServicosDaPublicacao {
  const servicos: ServicosDaPublicacao<FotoDeExemplo> = {
    escolherFotos: async (origem) => {
      const quantas = origem === 'camera' ? 1 : 2;
      return Array.from({ length: quantas }, () => {
        const exemplo = FOTOS_DO_REX[escolhidas++ % FOTOS_DO_REX.length]!;
        const id = `${exemplo.id}-${escolhidas}`;
        return { id, nome: `${id}.jpg`, foto: { id, url: exemplo.url } };
      });
    },
    prepararFoto: async ({ foto }) => {
      await esperar(700);
      return { foto };
    },
    localizar: async () => {
      await esperar(1200);
      return { em: 'obtida', latitude: -19.94, longitude: -43.93, margemEmMetros: 30 };
    },
    listarCidades: async (uf) => {
      await esperar(400);
      return CIDADES[uf] ?? ['Cidade de exemplo'];
    },
    enviar: async (_rascunho, aoAvancar) => {
      for (let porcentagem = 0; porcentagem <= 100; porcentagem += 5) {
        aoAvancar(porcentagem);
        await esperar(110);
      }
      await esperar(700);
      return { em: 'gravado', id: 'exemplo' };
    },
    ...outros,
  };
  return servicos as unknown as ServicosDaPublicacao;
}
