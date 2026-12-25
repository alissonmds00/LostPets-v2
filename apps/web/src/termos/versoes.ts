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
  '2026-12-25': {
    mudancas: [
      'Agora você pode publicar anúncios, e passamos a guardar o que você informar neles.',
      'Contato: guardamos o nome e o número de WhatsApp de cada anúncio. Eles não aparecem no anúncio.',
      'Fotos: elas são públicas. Retiramos a informação de onde e quando foram tiradas e não guardamos o arquivo original.',
      'Localização: guardamos só a aproximada, de cerca de 1 km. O ponto exato é descartado.',
    ],
    resumo: [
      { titulo: 'Para quem tem 18 anos ou mais', texto: 'Ao aceitar, você declara ter 18 anos ou mais.' },
      {
        titulo: 'O seu anúncio é público',
        texto: 'Textos, fotos, bairro e cidade aparecem para qualquer pessoa. Não escreva endereço nem telefone neles.',
      },
      {
        titulo: 'O contato não aparece no anúncio',
        texto: 'Só quem tiver conta e pedir o contato poderá vê-lo, com registro. Esse pedido ainda não está disponível.',
      },
      {
        titulo: 'Só guardamos a localização aproximada',
        texto: 'Ela vem do seu aparelho, com a sua permissão, e tem precisão de cerca de 1 km.',
      },
      {
        titulo: 'Registramos o uso da conta',
        texto: 'Logins, aceites, mudanças na conta, publicações e edições ficam registrados por pelo menos 6 meses, para apurar abusos.',
      },
      {
        titulo: 'Não conferimos quem anuncia',
        texto: 'Os anúncios são responsabilidade de quem os escreve. Desconfie de quem pede dinheiro adiantado.',
      },
    ],
    completo: [
      {
        titulo: 'O que é o Lost Pets',
        paragrafos: [
          'O Lost Pets mostra anúncios de pets perdidos, encontrados e para doação. Consultar os anúncios não exige conta; publicar exige.',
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
        titulo: 'Como publicar',
        paragrafos: [
          'Cada conta publica até 5 anúncios em 30 dias. Você pode corrigir o seu anúncio enquanto ele estiver no ar.',
          'Use informações verdadeiras e fotos que você pode divulgar. Se o contato for de outra pessoa, publique só com a autorização dela.',
          'Não escreva endereço nem telefone no título, na descrição ou no ponto de referência: esses textos são públicos.',
          'Não use o Lost Pets para enganar, ameaçar ou assediar alguém. Desconfie de quem pede dinheiro adiantado para devolver ou entregar um pet.',
        ],
      },
      {
        titulo: 'Quais dados guardamos da conta',
        paragrafos: [
          'Guardamos o seu nome, o seu e-mail e o identificador da sua conta do Google. Se você definir uma senha, ela é guardada de forma que ninguém consiga lê-la.',
          'O seu e-mail só aparece para você, no Perfil. O nome pode ser mudado lá.',
        ],
      },
      {
        titulo: 'Quais dados guardamos do anúncio',
        paragrafos: [
          'Contato: o nome e o número de WhatsApp que você escolher. Eles não aparecem no anúncio. Só quem tiver conta e pedir o contato poderá vê-lo, e cada pedido ficará registrado. Esse pedido ainda não está disponível.',
          'Fotos: são públicas. Guardamos uma cópia reduzida, sem a informação de onde e quando foram tiradas, e não guardamos o arquivo original.',
          'Localização: com a sua permissão, o aparelho informa onde você está. Só guardamos o ponto aproximado, de cerca de 1 km; o exato é descartado. No anúncio aparecem o bairro e a cidade que você informar.',
        ],
      },
      {
        titulo: 'O que registramos',
        paragrafos: [
          'Registramos logins, falhas de login, aceites, recusas, mudanças de nome ou senha, saídas de todos os aparelhos, publicações e edições de anúncio.',
          'Esse registro não leva nome, e-mail, endereço de internet nem o conteúdo do anúncio, e fica guardado por pelo menos 6 meses.',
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
