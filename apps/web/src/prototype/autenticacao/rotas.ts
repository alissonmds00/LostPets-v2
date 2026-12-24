import type { Consulta } from './tipos';

export const RAIZ = '/prototipo';

export const CONTAS_DO_ANUNCIO = ['visitante', 'usuario', 'sem-aceite', 'nome-longo'] as const;
export type ContaDoAnuncio = (typeof CONTAS_DO_ANUNCIO)[number];

export const ESTADOS_DE_ENTRAR = [
  'inicial',
  'abrindo-google',
  'cancelado',
  'google-falhou',
  'email-nao-verificado',
  'email-de-outra-conta',
  'campos-vazios',
  'entrando',
  'senha-recusada',
  'falha-do-sistema',
  'sessao-vencida',
  'saiu',
  'saiu-de-todos',
  'conta-apagada',
  'recusou-versao-nova',
] as const;
export type EstadoDeEntrar = (typeof ESTADOS_DE_ENTRAR)[number];

export const ESTADOS_DOS_TERMOS = [
  'primeiro-acesso',
  'versao-nova',
  'aceitando',
  'recusando',
  'aceite-falhou',
  'recusa-falhou',
  'versao-mudou',
] as const;
export type EstadoDosTermos = (typeof ESTADOS_DOS_TERMOS)[number];

export const ESTADOS_DO_PERFIL = [
  'sem-senha',
  'com-senha',
  'nome-longo',
  'editar-nome',
  'nome-curto',
  'nome-comprido',
  'nome-gravando',
  'nome-falhou',
  'nome-alterado',
  'definir-senha',
  'senha-curta',
  'senha-comprida',
  'senha-gravando',
  'senha-falhou',
  'definir-identidade',
  'definir-apos-google',
  'senha-definida',
  'trocar-senha',
  'senha-atual-errada',
  'trocar-identidade',
  'trocar-apos-google',
  'senha-trocada',
  'saindo-de-todos',
  'saida-falhou',
  'nao-carregou',
] as const;
export type EstadoDoPerfil = (typeof ESTADOS_DO_PERFIL)[number];

/** O estado pedido em `?estado=`; se não existir, o primeiro da lista. */
export function lerDaConsulta<T extends string>(opcoes: readonly [T, ...T[]], valor: Consulta[string]): T {
  return opcoes.find((opcao) => opcao === valor) ?? opcoes[0];
}

export const urlDoAnuncio = (conta: ContaDoAnuncio = 'visitante') => `${RAIZ}/anuncio?conta=${conta}`;
export const urlDeEntrar = (estado: EstadoDeEntrar = 'inicial') => `${RAIZ}/entrar?estado=${estado}`;
export const urlDosTermos = (estado: EstadoDosTermos = 'primeiro-acesso') => `${RAIZ}/termos?estado=${estado}`;
export const urlDoTextoDosTermos = (versao: string) => `${RAIZ}/termos/texto?versao=${versao}`;
/** Para quem está no meio do aceite: o texto ganha o caminho de volta. */
export const urlDoTextoAntesDoAceite = (versao: string, estado: EstadoDosTermos) => `${urlDoTextoDosTermos(versao)}&aceite=${estado}`;
export const urlDoPerfil = (estado: EstadoDoPerfil = 'sem-senha') => `${RAIZ}/perfil?estado=${estado}`;
