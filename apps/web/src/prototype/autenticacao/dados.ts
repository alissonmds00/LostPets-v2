import type { DetalheDoAnuncio } from '@lost-pets/contracts';
import rex1 from './fotos/rex-1.svg';
import rex2 from './fotos/rex-2.svg';
import type { Conta, VersaoDosTermos } from './tipos';

/** Contas e textos inventados. Nada aqui corresponde a uma pessoa real. */
export const MARINA: Conta = {
  nome: 'Marina Azevedo',
  email: 'marina.azevedo@example.com',
  temSenha: false,
  faltaAceite: false,
};

export const MARINA_COM_SENHA: Conta = { ...MARINA, temSenha: true };
export const MARINA_SEM_ACEITE: Conta = { ...MARINA, faltaAceite: true };

/** 58 caracteres, de no máximo 60, com um primeiro nome que não cabe no cabeçalho. */
export const NOME_LONGO: Conta = {
  nome: 'Maximiliana-Guilhermina Albuquerque de Vasconcelos Brandão',
  email: 'maximiliana.guilhermina.albuquerque.de.vasconcelos.brandao@correio.example.com',
  temSenha: true,
  faltaAceite: false,
};

/** Digite esta senha em qualquer formulário para ver a recusa. */
export const SENHA_QUE_FALHA = 'errada';

const DIA = 86_400_000;

export function anuncioDeExemplo(agora: Date): DetalheDoAnuncio {
  const ontem = new Date(agora.getTime() - DIA);
  return {
    id: '5f0c1c1e-7a52-4a8e-9a0b-3d1f6c2b7e10',
    tipo: 'perdido',
    titulo: 'Rex fugiu durante os fogos na Savassi',
    descricao:
      'Rex saiu pelo portão por volta das 22h, assustado com os fogos. Usa coleira azul com plaquinha. É manso, mas está com medo e pode correr se alguém tentar segurar.\n\nSe você o vir, não corra atrás. Agache, chame pelo nome e observe para que lado ele vai.',
    especie: 'cachorro',
    fotos: [rex1.src, rex2.src],
    bairro: 'Savassi',
    cidade: 'Belo Horizonte',
    uf: 'MG',
    nome: 'Rex',
    sexo: 'macho',
    porte: 'medio',
    cor: 'Caramelo, peito claro',
    pontoDeReferencia: 'Perto da praça da Savassi',
    dataDoOcorrido: new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(ontem),
    publicadoEm: ontem.toISOString(),
  };
}

/** Rascunho, sem revisão jurídica. Descreve só o que o sistema faz hoje. */
export const TERMOS: VersaoDosTermos = {
  data: '2026-12-23',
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
};

export const TERMOS_NOVOS: VersaoDosTermos = {
  data: '2027-03-15',
  mudancas: ['Passa a ser proibido cobrar para devolver um pet encontrado.'],
  resumo: [
    ...TERMOS.resumo.slice(0, 3),
    {
      titulo: 'É proibido cobrar para devolver um pet',
      texto: 'Não conferimos quem anuncia. Desconfie de quem pede dinheiro adiantado.',
    },
  ],
  completo: TERMOS.completo.map((secao) =>
    secao.titulo === 'Como usar'
      ? { ...secao, paragrafos: [...secao.paragrafos, 'É proibido cobrar para devolver um pet encontrado.'] }
      : secao,
  ),
};
