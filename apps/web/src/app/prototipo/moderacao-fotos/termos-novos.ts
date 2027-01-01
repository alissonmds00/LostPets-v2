// O texto da versão nova, a partir da atual de `termos/versoes.ts`. Rascunho, sem revisão jurídica.
import { TERMOS_ATUAIS } from '@/termos/versoes';

/** Provisória: a definitiva é o dia da implementação do ticket. */
export const DATA_DA_VERSAO_NOVA = '2027-01-01';

export const MUDANCAS = [
  'Toda foto nova é enviada à OpenAI, um serviço externo, para verificação antes de o anúncio entrar no ar. Vai só o arquivo da foto.',
  'Uma pessoa da administração pode ver as fotos e os textos e decidir se o anúncio entra no ar.',
  'Foto que pode mostrar um ferimento ou outra cena forte aparece coberta, e só a vê quem quiser.',
  'O anúncio pode ser suspenso pela administração. Ele sai do ar e não pode mais ser editado nem encerrado.',
];

const ITENS_NOVOS = [
  {
    titulo: 'Conferimos as fotos antes de publicar',
    texto: 'Elas são enviadas à OpenAI, um serviço externo, e uma pessoa da administração pode vê-las. O anúncio entra no ar depois.',
  },
  {
    titulo: 'A administração pode suspender um anúncio',
    texto: 'Ele sai do ar, e a vaga usada no seu limite de anúncios não volta.',
  },
];

/** Os novos entram logo depois de "O seu anúncio é público". */
export const RESUMO = TERMOS_ATUAIS.resumo.toSpliced(2, 0, ...ITENS_NOVOS);

export const SECOES_QUE_MUDAM: { titulo: string; oQueMuda: string; paragrafos: string[] }[] = [
  {
    titulo: 'Como conferimos as fotos',
    oQueMuda: 'Seção nova, depois de “Como publicar”.',
    paragrafos: [
      'Toda foto nova é conferida antes de o anúncio entrar no ar. Enviamos o arquivo dela à OpenAI, um serviço externo, que indica se há conteúdo sexual, autolesão ou violência. Não enviamos o seu nome, o seu contato, os textos nem a localização do anúncio.',
      'Foto que pode mostrar um ferimento ou outra cena forte aparece coberta, com a opção de vê-la.',
      'Quando a verificação encontra um possível problema ou demora, uma pessoa da administração vê as fotos e os textos e decide se o anúncio entra no ar ou é suspenso.',
      'O anúncio suspenso sai do ar e não pode mais ser editado nem encerrado. A vaga usada no seu limite de anúncios não volta.',
    ],
  },
  {
    titulo: 'Quais dados guardamos do anúncio',
    oQueMuda: 'Muda o parágrafo das fotos. Os do contato e da localização continuam iguais.',
    paragrafos: [
      'Fotos: são públicas depois que o anúncio entra no ar. Guardamos uma cópia reduzida, sem a informação de onde e quando foram tiradas, e o resultado da verificação de cada uma. Não guardamos o arquivo original.',
    ],
  },
  {
    titulo: 'O que registramos',
    oQueMuda: 'Entram as decisões da administração no primeiro parágrafo.',
    paragrafos: [
      'Registramos logins, falhas de login, aceites, recusas, mudanças de nome ou senha, saídas de todos os aparelhos, publicações, edições e encerramentos de anúncio, pedidos de contato, pedidos recusados pelo limite e anúncios liberados ou suspensos pela administração.',
    ],
  },
];
