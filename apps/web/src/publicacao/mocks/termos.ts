import type { VersaoDosTermos } from '@/termos/versoes';

/** A data em que a versão nova valeria. O texto é um rascunho, sem revisão jurídica. */
export const DATA_DA_VERSAO = '2027-01-15';

export const TERMOS_DA_PUBLICACAO = {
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
} satisfies VersaoDosTermos;
