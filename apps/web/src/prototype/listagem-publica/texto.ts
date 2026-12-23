import type { ItemDaLista, Tipo } from './tipos';

export const ROTULO_DO_TIPO: Record<Tipo, string> = {
  perdido: 'Perdido',
  encontrado: 'Encontrado',
  doacao: 'Doação',
};

const FUSO = 'America/Sao_Paulo';
const formatoDia = new Intl.DateTimeFormat('en-CA', { timeZone: FUSO });

/** Dia corrente em São Paulo, `AAAA-MM-DD`. */
export function diaEmSaoPaulo(instante: Date): string {
  return formatoDia.format(instante);
}

/** Dia de referência do anúncio: o do ocorrido ou, em Doação, o da publicação. */
export function diaDeReferencia(a: Pick<ItemDaLista, 'dataDoOcorrido' | 'publicadoEm'>): string {
  return a.dataDoOcorrido ?? diaEmSaoPaulo(new Date(a.publicadoEm));
}

export function tempoDecorrido(dia: string, hoje: string): string {
  const dias = Math.round((Date.parse(hoje) - Date.parse(dia)) / 86_400_000);
  if (dias <= 0) return 'hoje';
  return dias === 1 ? 'há 1 dia' : `há ${dias} dias`;
}

/** Tempo decorrido com a data, só no detalhe: "há 2 dias (21 de dezembro)". O ano entra quando não é o corrente. */
export function tempoComData(dia: string, hoje: string): string {
  const data = new Intl.DateTimeFormat('pt-BR', {
    day: 'numeric',
    month: 'long',
    year: dia.slice(0, 4) === hoje.slice(0, 4) ? undefined : 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${dia}T00:00:00Z`));
  return `${tempoDecorrido(dia, hoje)} (${data})`;
}

export function descricaoDaFoto(
  a: Pick<ItemDaLista, 'especie' | 'tipo' | 'titulo' | 'bairro' | 'cidade'>,
): string {
  const especie = a.especie === 'Outro' ? 'Pet' : a.especie;
  return `${especie}, anúncio de ${ROTULO_DO_TIPO[a.tipo]} em ${a.bairro}, ${a.cidade}: ${a.titulo}`;
}
