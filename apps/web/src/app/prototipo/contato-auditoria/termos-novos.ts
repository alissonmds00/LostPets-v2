// O texto da versão nova, no formato de `termos/versoes.ts`. Rascunho, sem revisão jurídica.

/** Provisória: a definitiva é o dia da implementação do ticket. */
export const DATA_DA_VERSAO_NOVA = '2026-12-31';

export const MUDANCAS = [
  'Quem tem conta agora pode pedir o contato de um anúncio e vê na hora o nome e o número de WhatsApp. Isso vale também para os anúncios que já estão no ar.',
  'Quem anuncia vê o primeiro nome de quem pediu o contato e a data do pedido.',
  'Cada conta pede o contato de até 5 anúncios em 24 horas e de até 20 em 30 dias.',
  'Os pedidos ficam registrados, inclusive os recusados por esse limite.',
  'Corrigimos o texto sobre a localização do anúncio: ela vem do seu aparelho, com a sua permissão, do CEP ou da cidade que você informar. O CEP não fica guardado.',
];

interface Item {
  titulo: string;
  texto: string;
  /** Só no protótipo: não existe ou é diferente na versão de 25 de dezembro. */
  novo?: true;
}

export const RESUMO: Item[] = [
  { titulo: 'Para quem tem 18 anos ou mais', texto: 'Ao aceitar, você declara ter 18 anos ou mais.' },
  {
    titulo: 'O seu anúncio é público',
    texto: 'Textos, fotos, bairro e cidade aparecem para qualquer pessoa. Não escreva endereço nem telefone neles.',
  },
  {
    titulo: 'O contato não aparece no anúncio',
    texto: 'Só quem tem conta e pede vê o nome e o WhatsApp que você informou. Você vê quem pediu e quando.',
    novo: true,
  },
  {
    titulo: 'Quem anuncia sabe que você pediu o contato',
    texto: 'O anunciante vê o seu primeiro nome e a data. Cada conta pede o contato de até 5 anúncios em 24 horas e de até 20 em 30 dias.',
    novo: true,
  },
  {
    titulo: 'Só guardamos a localização aproximada',
    texto: 'Ela vem do seu aparelho, com a sua permissão, do CEP ou da cidade que você informar. Pelo aparelho ou pelo CEP, a precisão é de cerca de 1 km; pela cidade, vale o centro dela.',
    novo: true,
  },
  {
    titulo: 'Registramos o uso da conta',
    texto: 'Logins, aceites, mudanças na conta, publicações, edições, encerramentos e pedidos de contato ficam registrados por pelo menos 6 meses, para apurar abusos.',
    novo: true,
  },
  {
    titulo: 'Não conferimos quem anuncia nem quem pede o contato',
    texto: 'Desconfie de quem pede dinheiro adiantado e combine a entrega em um lugar público.',
    novo: true,
  },
];

/** Só as seções do texto completo que mudam. As outras seguem iguais às da versão de 25 de dezembro. */
export const SECOES_QUE_MUDAM: { titulo: string; oQueMuda: string; paragrafos: string[] }[] = [
  {
    titulo: 'Como pedir um contato',
    oQueMuda: 'Seção nova, depois de “Como publicar”.',
    paragrafos: [
      'Quem tem conta pode pedir o contato de um anúncio que está no ar e vê na hora o nome e o número de WhatsApp. Quem anunciou vê o primeiro nome de quem pediu e a data.',
      'Cada conta pede o contato de até 5 anúncios em 24 horas e de até 20 em 30 dias. Rever um contato já pedido não conta.',
      'Use o contato só para falar sobre o anúncio. Não o publique nem o repasse.',
      'Combine a entrega em um lugar público e não pague adiantado para receber, devolver ou adotar um pet.',
    ],
  },
  {
    titulo: 'Quais dados guardamos do anúncio',
    oQueMuda: 'Mudam os parágrafos do contato e da localização. O das fotos continua igual.',
    paragrafos: [
      'Contato: o nome e o número de WhatsApp que você escolher. Eles não aparecem no anúncio. Só quem tem conta e pede o contato, enquanto o anúncio está no ar, pode vê-los. Para cada pedido, guardamos quem pediu e quando.',
      'Localização: ela vem do seu aparelho, com a sua permissão, do CEP ou da cidade que você informar. Só guardamos o ponto aproximado: de cerca de 1 km, pelo aparelho ou pelo CEP, ou o centro da cidade. O ponto exato do aparelho é descartado, e o CEP não fica guardado. No anúncio aparecem o bairro e a cidade.',
    ],
  },
  {
    titulo: 'O que registramos',
    oQueMuda: 'Entram os pedidos de contato no primeiro parágrafo.',
    paragrafos: [
      'Registramos logins, falhas de login, aceites, recusas, mudanças de nome ou senha, saídas de todos os aparelhos, publicações, edições e encerramentos de anúncio, pedidos de contato e pedidos recusados pelo limite.',
    ],
  },
];
