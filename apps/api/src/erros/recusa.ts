import {
  SENHA_MAXIMA,
  SENHA_MINIMA,
  type CodigoDeErro,
  type LimiteDeAnuncios,
  type LimiteDeContatos,
  type MotivoDaFoto,
} from '@lost-pets/contracts';
import { HttpException } from '@nestjs/common';

const RECUSAS = {
  requisicao_invalida: [400, 'Há campos para corrigir.'],
  sem_sessao: [401, 'Entre na sua conta para continuar.'],
  falta_aceite: [403, 'Aceite os termos para continuar.'],
  senha_nao_aceita: [
    401,
    'A senha não foi aceita. Confira o que foi digitado. Há um limite de tentativas: depois de vários erros, é preciso esperar alguns minutos. Você também pode entrar com o Google.',
  ],
  senha_fora_do_tamanho: [400, `A senha precisa ter de ${SENHA_MINIMA} a ${SENHA_MAXIMA} caracteres.`],
  confirmar_identidade: [403, 'Entre de novo com o Google para confirmar que é você.'],
  versao_desatualizada: [409, 'Os termos mudaram. Leia a versão atual.'],
  origem_recusada: [403, 'O pedido veio de outro site.'],
  limite_atingido: [409, 'Você chegou ao limite de anúncios.'],
  sem_confirmacao: [503, 'Não recebemos a confirmação: o pedido pode ter sido gravado. Tente de novo, que ele não se repete.'],
  foto_recusada: [400, 'Uma das fotos não foi aceita.'],
  envio_grande_demais: [413, 'As fotos passam do tamanho máximo.'],
  anuncio_de_outra_conta: [403, 'Este anúncio é de outra conta.'],
  anuncio_nao_editavel: [409, 'Este anúncio não pode mais ser alterado.'],
  anuncio_ja_encerrado: [409, 'Este anúncio já foi encerrado com outro desfecho.'],
  cep_nao_encontrado: [404, 'Não encontramos este CEP.'],
  cep_fora_da_tabela: [422, 'Este CEP não pode ser usado no anúncio.'],
  limite_de_consultas: [429, 'Muitas consultas de CEP. Aguarde alguns minutos.'],
  ponto_fora_do_brasil: [400, 'Este ponto fica fora do Brasil.'],
  anuncio_proprio: [403, 'Este anúncio é seu.'],
  limite_de_contatos: [429, 'Você chegou ao limite de pedidos de contato.'],
  anuncio_mudou: [409, 'O anúncio mudou desde que a tela abriu.'],
} as const satisfies Partial<Record<CodigoDeErro, readonly [number, string]>>;

/** Pedido entendido e recusado por uma regra: o status e o código chegam a quem chamou. */
export class Recusa extends HttpException {
  /** `status` só para a senha não aceita, que é 401 ao entrar e 403 ao trocar. */
  constructor(
    readonly codigo: keyof typeof RECUSAS,
    status: number = RECUSAS[codigo][0],
  ) {
    super(RECUSAS[codigo][1], status);
  }
}

/** Validação que falhou: diz quais campos, sem repetir o que veio neles (CA-39). */
export class CamposRecusados extends Recusa {
  constructor(readonly campos: string[]) {
    super('requisicao_invalida');
  }
}

/** A conta já publicou tudo o que podia no período: diz quando abre a próxima vaga (CA-40). */
export class LimiteAtingido extends Recusa {
  constructor(
    readonly proximaVaga: Date,
    readonly limite: LimiteDeAnuncios,
  ) {
    super('limite_atingido');
  }
}

/** A conta já pediu todos os contatos que podia: diz quando poderá pedir de novo (CA-87). */
export class LimiteDeContatosAtingido extends Recusa {
  constructor(
    readonly proximaVaga: Date,
    readonly limite: LimiteDeContatos,
  ) {
    super('limite_de_contatos');
  }
}

/** A conta já fez todas as consultas de CEP do período: diz quando poderá consultar de novo (CA-58). */
export class LimiteDeConsultasAtingido extends Recusa {
  constructor(readonly proximaConsulta: Date) {
    super('limite_de_consultas');
  }
}

/** O banco não confirmou o que já tinha sido pedido a ele: dizer que nada foi gravado pode ser falso (CA-41). */
export class SemConfirmacao extends Recusa {
  constructor(override readonly cause: unknown) {
    super('sem_confirmacao');
  }
}

/** Uma foto que não serve, com o motivo: a tela diz qual trocar (CA-44). */
export class FotoRecusada extends Recusa {
  constructor(readonly foto: { numero: number; motivo: MotivoDaFoto }) {
    super('foto_recusada');
  }
}
