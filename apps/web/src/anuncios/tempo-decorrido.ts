import type { Tipo } from '@lost-pets/contracts';

export interface DatasDoAnuncio {
  tipo: Tipo;
  dataDoOcorrido?: string;
  publicadoEm: string;
}

const formatoDoDia = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' });

/**
 * Os dias são `AAAA-MM-DD`: o do ocorrido ou, em Doação (que não o tem), o da publicação em São Paulo.
 * "Hoje" também é o de São Paulo, qualquer que seja o fuso de quem executa.
 */
function diasDoAnuncio(anuncio: DatasDoAnuncio, agora: Date) {
  return {
    dia: anuncio.dataDoOcorrido ?? formatoDoDia.format(new Date(anuncio.publicadoEm)),
    hoje: formatoDoDia.format(agora),
  };
}

function contar(dia: string, hoje: string): string {
  const dias = (Date.parse(hoje) - Date.parse(dia)) / 86_400_000;
  if (dias <= 0) return 'hoje';
  return dias === 1 ? 'há 1 dia' : `há ${dias} dias`;
}

export function tempoDecorrido(anuncio: DatasDoAnuncio, agora: Date): string {
  const { dia, hoje } = diasDoAnuncio(anuncio, agora);
  return contar(dia, hoje);
}

/** Para o detalhe: "há 2 dias (21 de dezembro)". O ano entra quando não é o corrente. */
export function tempoDecorridoComData(anuncio: DatasDoAnuncio, agora: Date): string {
  const { dia, hoje } = diasDoAnuncio(anuncio, agora);
  const data = new Intl.DateTimeFormat('pt-BR', {
    day: 'numeric',
    month: 'long',
    year: dia.slice(0, 4) === hoje.slice(0, 4) ? undefined : 'numeric',
    // O dia já está resolvido: formatá-lo em outro fuso o deslocaria.
    timeZone: 'UTC',
  }).format(new Date(dia));
  return `${contar(dia, hoje)} (${data})`;
}
