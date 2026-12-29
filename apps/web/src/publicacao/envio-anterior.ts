import { normalizarWhatsapp } from '@lost-pets/contracts';
import { tituloDoRascunho } from './regras';
import type { Rascunho } from './tipos';

/**
 * O que foi em um envio que pode ter sido gravado. Se a API disser que a chave já publicou, é com isto que a tela sabe se
 * a pessoa mudou algo depois (CA-41).
 */
export interface Enviado {
  /** Vai para o rascunho da aba. Vazio quando envios diferentes ficaram sem resposta: não se sabe qual foi gravado. */
  textos: string;
  /** As fotos, o ponto ou o CEP e o WhatsApp. Não sobrevivem à recarga, e informá-los de novo não é mudança (CA-52). */
  resto?: string;
}

export function resumoDoEnvio(r: Rascunho): Enviado {
  const { localizacao: ponto } = r;
  return {
    textos: JSON.stringify([
      r.tipo,
      r.especie,
      r.sexo,
      r.porte,
      r.uf,
      r.cidade,
      r.tipo === 'doacao' ? '' : r.dataDoOcorrido,
      ...[r.nome, r.cor, r.bairro, r.pontoDeReferencia, tituloDoRascunho(r), r.descricao, r.nomeDoContato].map((texto) =>
        texto.trim(),
      ),
    ]),
    resto: JSON.stringify([
      r.fotos.map(({ id }) => id),
      // Sem a margem, que muda a cada medida do mesmo lugar.
      ponto && 'cep' in ponto ? ponto.cep : ponto?.origem === 'aparelho' && [ponto.latitude, ponto.longitude],
      normalizarWhatsapp(r.whatsapp),
    ]),
  };
}

export function mudouDesde(antes: Enviado, agora: Enviado): boolean {
  return antes.textos !== agora.textos || (antes.resto !== undefined && antes.resto !== agora.resto);
}

/** O que fica em aberto depois de mais um envio. */
export function somarEnvio(antes: Enviado | undefined, agora: Enviado): Enviado {
  if (!antes) return agora;
  return mudouDesde(antes, agora) ? { textos: '' } : { textos: antes.textos, resto: antes.resto ?? agora.resto };
}
