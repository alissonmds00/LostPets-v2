import { VERSAO_ATUAL_DOS_TERMOS } from '@lost-pets/contracts';

interface VersaoDosTermos {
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
  '2026-12-31': {
    mudancas: [
      'Quem tem conta agora pode pedir o contato de um anúncio e vê na hora o nome e o número de WhatsApp. Isso vale também para os anúncios que já estão no ar.',
      'Quem anuncia vê o primeiro nome de quem pediu o contato e a data do pedido.',
      'Cada conta pede o contato de até 5 anúncios em 24 horas e de até 20 em 30 dias.',
      'Os pedidos ficam registrados, inclusive os recusados por esse limite.',
      'Corrigimos o texto sobre a localização do anúncio: ela vem do seu aparelho, com a sua permissão, do CEP ou da cidade que você informar. O CEP não fica guardado.',
    ],
    resumo: [
      { titulo: 'Para quem tem 18 anos ou mais', texto: 'Ao aceitar, você declara ter 18 anos ou mais.' },
      {
        titulo: 'O seu anúncio é público',
        texto: 'Textos, fotos, bairro e cidade aparecem para qualquer pessoa. Não escreva endereço nem telefone neles.',
      },
      {
        titulo: 'O contato não aparece no anúncio',
        texto: 'Só quem tem conta e pede vê o nome e o WhatsApp que você informou. Você vê quem pediu e quando.',
      },
      {
        titulo: 'Quem anuncia sabe que você pediu o contato',
        texto: 'O anunciante vê o seu primeiro nome e a data. Cada conta pede o contato de até 5 anúncios em 24 horas e de até 20 em 30 dias.',
      },
      {
        titulo: 'Só guardamos a localização aproximada',
        texto: 'Ela vem do seu aparelho, com a sua permissão, do CEP ou da cidade que você informar. Pelo aparelho ou pelo CEP, a precisão é de cerca de 1 km; pela cidade, vale o centro dela.',
      },
      {
        titulo: 'Registramos o uso da conta',
        texto: 'Logins, aceites, mudanças na conta, publicações, edições, encerramentos e pedidos de contato ficam registrados por pelo menos 6 meses, para apurar abusos.',
      },
      {
        titulo: 'Não conferimos quem anuncia nem quem pede o contato',
        texto: 'Desconfie de quem pede dinheiro adiantado e combine a entrega em um lugar público.',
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
        titulo: 'Como pedir um contato',
        paragrafos: [
          'Quem tem conta pode pedir o contato de um anúncio que está no ar e vê na hora o nome e o número de WhatsApp. Quem anunciou vê o primeiro nome de quem pediu e a data.',
          'Cada conta pede o contato de até 5 anúncios em 24 horas e de até 20 em 30 dias. Rever um contato já pedido não conta.',
          'Use o contato só para falar sobre o anúncio. Não o publique nem o repasse.',
          'Combine a entrega em um lugar público e não pague adiantado para receber, devolver ou adotar um pet.',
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
          'Contato: o nome e o número de WhatsApp que você escolher. Eles não aparecem no anúncio. Só quem tem conta e pede o contato, enquanto o anúncio está no ar, pode vê-los. Para cada pedido, guardamos quem pediu e quando.',
          'Fotos: são públicas. Guardamos uma cópia reduzida, sem a informação de onde e quando foram tiradas, e não guardamos o arquivo original.',
          'Localização: ela vem do seu aparelho, com a sua permissão, do CEP ou da cidade que você informar. Só guardamos o ponto aproximado: de cerca de 1 km, pelo aparelho ou pelo CEP, ou o centro da cidade. O ponto exato do aparelho é descartado, e o CEP não fica guardado. No anúncio aparecem o bairro e a cidade. Quando você publica pelo CEP, consultamos a rua e o bairro no ViaCEP, um serviço externo, que recebe só o CEP.',
        ],
      },
      {
        titulo: 'O que registramos',
        paragrafos: [
          'Registramos logins, falhas de login, aceites, recusas, mudanças de nome ou senha, saídas de todos os aparelhos, publicações, edições e encerramentos de anúncio, pedidos de contato e pedidos recusados pelo limite.',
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
  '2027-01-01': {
    mudancas: [
      'Toda foto nova é enviada à OpenAI, um serviço externo, para verificação antes de o anúncio entrar no ar. Vai só o arquivo da foto.',
      'Uma pessoa da administração pode ver as fotos e os textos e decidir se o anúncio entra no ar.',
      'Foto que pode mostrar um ferimento ou outra cena forte aparece coberta, e só a vê quem quiser.',
      'O anúncio pode ser suspenso pela administração. Ele sai do ar e não pode mais ser editado nem encerrado.',
    ],
    resumo: [
      { titulo: 'Para quem tem 18 anos ou mais', texto: 'Ao aceitar, você declara ter 18 anos ou mais.' },
      {
        titulo: 'O seu anúncio é público',
        texto: 'Textos, fotos, bairro e cidade aparecem para qualquer pessoa. Não escreva endereço nem telefone neles.',
      },
      {
        titulo: 'Conferimos as fotos antes de publicar',
        texto: 'Elas são enviadas à OpenAI, um serviço externo, e uma pessoa da administração pode vê-las. O anúncio entra no ar depois.',
      },
      {
        titulo: 'A administração pode suspender um anúncio',
        texto: 'Ele sai do ar, e a vaga usada no seu limite de anúncios não volta.',
      },
      {
        titulo: 'O contato não aparece no anúncio',
        texto: 'Só quem tem conta e pede vê o nome e o WhatsApp que você informou. Você vê quem pediu e quando.',
      },
      {
        titulo: 'Quem anuncia sabe que você pediu o contato',
        texto: 'O anunciante vê o seu primeiro nome e a data. Cada conta pede o contato de até 5 anúncios em 24 horas e de até 20 em 30 dias.',
      },
      {
        titulo: 'Só guardamos a localização aproximada',
        texto: 'Ela vem do seu aparelho, com a sua permissão, do CEP ou da cidade que você informar. Pelo aparelho ou pelo CEP, a precisão é de cerca de 1 km; pela cidade, vale o centro dela.',
      },
      {
        titulo: 'Registramos o uso da conta',
        texto: 'Logins, aceites, mudanças na conta, publicações, edições, encerramentos e pedidos de contato ficam registrados por pelo menos 6 meses, para apurar abusos.',
      },
      {
        titulo: 'Não conferimos quem anuncia nem quem pede o contato',
        texto: 'Desconfie de quem pede dinheiro adiantado e combine a entrega em um lugar público.',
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
        titulo: 'Como conferimos as fotos',
        paragrafos: [
          'Toda foto nova é conferida antes de o anúncio entrar no ar. Enviamos o arquivo dela à OpenAI, um serviço externo, que indica se há conteúdo sexual, autolesão ou violência. Não enviamos o seu nome, o seu contato, os textos nem a localização do anúncio.',
          'Foto que pode mostrar um ferimento ou outra cena forte aparece coberta, com a opção de vê-la.',
          'Quando a verificação encontra um possível problema ou demora, uma pessoa da administração vê as fotos e os textos e decide se o anúncio entra no ar ou é suspenso.',
          'O anúncio suspenso sai do ar e não pode mais ser editado nem encerrado. A vaga usada no seu limite de anúncios não volta.',
        ],
      },
      {
        titulo: 'Como pedir um contato',
        paragrafos: [
          'Quem tem conta pode pedir o contato de um anúncio que está no ar e vê na hora o nome e o número de WhatsApp. Quem anunciou vê o primeiro nome de quem pediu e a data.',
          'Cada conta pede o contato de até 5 anúncios em 24 horas e de até 20 em 30 dias. Rever um contato já pedido não conta.',
          'Use o contato só para falar sobre o anúncio. Não o publique nem o repasse.',
          'Combine a entrega em um lugar público e não pague adiantado para receber, devolver ou adotar um pet.',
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
          'Contato: o nome e o número de WhatsApp que você escolher. Eles não aparecem no anúncio. Só quem tem conta e pede o contato, enquanto o anúncio está no ar, pode vê-los. Para cada pedido, guardamos quem pediu e quando.',
          'Fotos: são públicas depois que o anúncio entra no ar. Guardamos uma cópia reduzida, sem a informação de onde e quando foram tiradas, e o resultado da verificação de cada uma. Não guardamos o arquivo original.',
          'Localização: ela vem do seu aparelho, com a sua permissão, do CEP ou da cidade que você informar. Só guardamos o ponto aproximado: de cerca de 1 km, pelo aparelho ou pelo CEP, ou o centro da cidade. O ponto exato do aparelho é descartado, e o CEP não fica guardado. No anúncio aparecem o bairro e a cidade. Quando você publica pelo CEP, consultamos a rua e o bairro no ViaCEP, um serviço externo, que recebe só o CEP.',
        ],
      },
      {
        titulo: 'O que registramos',
        paragrafos: [
          'Registramos logins, falhas de login, aceites, recusas, mudanças de nome ou senha, saídas de todos os aparelhos, publicações, edições e encerramentos de anúncio, pedidos de contato, pedidos recusados pelo limite e anúncios liberados ou suspensos pela administração.',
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
