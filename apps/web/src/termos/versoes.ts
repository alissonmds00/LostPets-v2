import { VERSAO_ATUAL_DOS_TERMOS } from '@lost-pets/contracts';

export interface VersaoDosTermos {
  /** O que mudou desde a anterior. A primeira versão não tem. */
  mudancas?: string[];
  resumo: { titulo: string; texto: string }[];
  completo: { titulo: string; paragrafos: string[] }[];
}

/** Rascunho, sem revisão jurídica. Descreve só o que o sistema faz hoje. A chave é a data da versão. */
const VERSOES = {
  '2026-12-23': {
    resumo: [
      { titulo: 'Para quem tem 18 anos ou mais', texto: 'Ao aceitar, você declara ter 18 anos ou mais.' },
      {
        titulo: 'Seu nome e e-mail vêm do Google',
        texto: 'O e-mail só aparece para você, no Perfil. O nome você pode mudar.',
      },
      {
        titulo: 'Registramos o uso da conta',
        texto: 'Logins, aceites e mudanças no nome ou na senha ficam registrados por pelo menos 6 meses, para apurar abusos.',
      },
      {
        titulo: 'Não conferimos quem anuncia',
        texto: 'O Lost Pets mostra anúncios feitos por outras pessoas. Desconfie de quem pede dinheiro adiantado.',
      },
    ],
    completo: [
      {
        titulo: 'O que é o Lost Pets',
        paragrafos: [
          'O Lost Pets mostra anúncios de pets perdidos, encontrados e para doação. Consultar os anúncios não exige conta.',
          'Os anúncios são responsabilidade de quem os escreve. Não conferimos a identidade de quem anuncia e não participamos de encontros, entregas ou doações.',
        ],
      },
      {
        titulo: 'Quem pode ter conta',
        paragrafos: [
          'Você precisa ter 18 anos ou mais. Ao aceitar estes termos, você declara que tem.',
          'A conta é criada no primeiro login com o Google. Ela é pessoal: não a empreste e não use a de outra pessoa.',
        ],
      },
      {
        titulo: 'Como usar',
        paragrafos: [
          'Use informações verdadeiras. Não use o Lost Pets para enganar, ameaçar ou assediar alguém.',
          'Desconfie de quem pede dinheiro adiantado para devolver ou entregar um pet.',
        ],
      },
      {
        titulo: 'Quais dados guardamos',
        paragrafos: [
          'Guardamos o seu nome, o seu e-mail e o identificador da sua conta do Google. Se você definir uma senha, ela é guardada de forma que ninguém consiga lê-la.',
          'O seu e-mail só aparece para você, no Perfil. O nome pode ser mudado lá.',
          'Registramos logins, falhas de login, aceites, recusas, mudanças de nome ou senha e saídas de todos os aparelhos. Esse registro não leva nome, e-mail nem endereço de internet, e fica guardado por pelo menos 6 meses.',
        ],
      },
      {
        titulo: 'Se você não aceitar',
        paragrafos: [
          'Se você nunca aceitou os termos, a conta é apagada na hora. Fica só o registro da recusa, sem o seu nome nem o seu e-mail.',
          'Se você já aceitou uma versão anterior, a sessão termina neste aparelho e a conta continua existindo. Para usá-la de novo, será preciso aceitar a versão atual.',
        ],
      },
      {
        titulo: 'Quando os termos mudarem',
        paragrafos: ['Cada versão é identificada pela data. Quando houver uma nova, pediremos outro aceite antes de você continuar usando a conta.'],
      },
    ],
  },
} satisfies Record<string, VersaoDosTermos>;

/** Versão atual do contrato sem texto aqui não passa na checagem de tipos. */
export const TERMOS_ATUAIS: VersaoDosTermos = VERSOES[VERSAO_ATUAL_DOS_TERMOS];

export function dataPorExtenso(dia: string): string {
  return new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(dia));
}
