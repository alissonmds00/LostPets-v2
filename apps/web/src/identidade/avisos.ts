import type { TipoDeIcone } from './componentes/icone';

export interface Aviso {
  tipo: TipoDeIcone;
  titulo: string;
  texto: string;
  /** A saída é repetir o login: o botão do Google passa a se chamar "Tentar de novo". */
  tentarDeNovo?: boolean;
}

/** O que a pessoa lê ao chegar em Entrar vinda do Google, de uma sessão encerrada ou de uma recusa. */
export const AVISOS = {
  cancelado: {
    tipo: 'informacao',
    titulo: 'Você cancelou o login com o Google',
    texto: 'Nada foi alterado. Você pode tentar de novo ou continuar vendo os anúncios sem entrar.',
    tentarDeNovo: true,
  },
  'google-falhou': {
    tipo: 'erro',
    titulo: 'O login com o Google não foi concluído',
    texto: 'O Google falhou ou demorou para responder. Espere alguns segundos e tente de novo.',
    tentarDeNovo: true,
  },
  'falha-do-sistema': {
    tipo: 'erro',
    titulo: 'Não foi possível entrar agora',
    texto: 'A falha é nossa ou da conexão, e não da sua senha. Espere alguns segundos e tente de novo.',
    tentarDeNovo: true,
  },
  'email-nao-verificado': {
    tipo: 'erro',
    titulo: 'Falta confirmar o e-mail da sua conta do Google',
    texto: 'Confirme o e-mail nas configurações da conta do Google e tente de novo, ou use outra conta.',
    tentarDeNovo: true,
  },
  'email-de-outra-conta': {
    tipo: 'erro',
    titulo: 'Use outra conta do Google',
    texto:
      'O e-mail desta já pertence a uma conta do Lost Pets, criada com outra conta do Google. Isso acontece quando um e-mail muda de dono. Por segurança, não juntamos as duas.',
  },
  'sessao-vencida': {
    tipo: 'informacao',
    titulo: 'A sua sessão terminou',
    texto: 'Entre de novo para continuar. Você volta para a página onde estava.',
  },
  'para-publicar': {
    tipo: 'informacao',
    titulo: 'Para publicar, entre na sua conta',
    texto: 'Depois de entrar, você vai direto para o formulário.',
  },
  saiu: { tipo: 'confirmacao', titulo: 'Você saiu deste aparelho', texto: 'Nos outros aparelhos, a sua conta continua aberta.' },
  'saiu-de-todos': {
    tipo: 'confirmacao',
    titulo: 'Você saiu de todos os aparelhos',
    texto: 'Para usar a conta de novo, entre em cada um deles.',
  },
  'conta-apagada': {
    tipo: 'confirmacao',
    titulo: 'A sua conta foi apagada',
    texto: 'Você não aceitou os termos. Os anúncios continuam abertos para consulta, sem conta.',
  },
  'recusou-versao-nova': {
    tipo: 'confirmacao',
    titulo: 'Você saiu, e a sua conta continua existindo',
    texto: 'Para usá-la de novo, entre e aceite a versão atual dos termos.',
  },
} satisfies Record<string, Aviso>;

/** A chave vem da URL: a desconhecida não mostra aviso. */
export function avisoDe(chave: string | undefined): Aviso | undefined {
  return chave && Object.hasOwn(AVISOS, chave) ? AVISOS[chave as keyof typeof AVISOS] : undefined;
}
