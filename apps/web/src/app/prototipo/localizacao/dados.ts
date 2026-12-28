// Descartável: dados inventados do protótipo de endereco-por-cep. Nada aqui chama a API.

export type Origem = 'aparelho' | 'cep' | 'cidade';

/** O que a consulta de CEP devolve: sem coordenada, como no contrato da spec. */
export interface EnderecoDoCep {
  uf: string;
  cidade: string;
  /** `cidade`: o CEP só existe no ViaCEP, e o ponto fica no centro da cidade (CA-56). */
  origem: Exclude<Origem, 'aparelho'>;
  rua?: string;
  bairro?: string;
}

export type Consulta =
  | { em: 'encontrado'; endereco: EnderecoDoCep }
  | { em: 'nao-encontrado' }
  | { em: 'limite' }
  | { em: 'rede' };

/** Digite um destes no protótipo para ver cada resposta. Qualquer outro é "não encontrado". */
export const CEPS: Record<string, Consulta> = {
  '13015-100': { em: 'encontrado', endereco: { uf: 'SP', cidade: 'Campinas', origem: 'cep', rua: 'Rua Barão de Jaguara', bairro: 'Centro' } },
  '28890-000': {
    em: 'encontrado',
    endereco: {
      uf: 'RJ',
      cidade: 'Santa Maria Madalena do Alto Paraíba',
      origem: 'cep',
      rua: 'Avenida Doutor Antônio Carlos de Oliveira Figueiredo Sobrinho',
      bairro: 'Jardim Residencial Parque das Flores do Vale',
    },
  },
  '53020-140': { em: 'encontrado', endereco: { uf: 'PE', cidade: 'Olinda', origem: 'cep' } },
  '69985-000': { em: 'encontrado', endereco: { uf: 'AC', cidade: 'Cruzeiro do Sul', origem: 'cidade', rua: 'Rua Rego Barros', bairro: 'Cobal' } },
  '11111-111': { em: 'limite' },
  '22222-222': { em: 'rede' },
};

export const CIDADE_SUGERIDA = { uf: 'SP', cidade: 'Campinas' };

const CIDADES: Record<string, string[]> = {
  SP: ['Americana', 'Campinas', 'Hortolândia', 'Paulínia', 'São Paulo', 'Sumaré', 'Valinhos', 'Vinhedo'],
  RJ: ['Niterói', 'Rio de Janeiro', 'Santa Maria Madalena do Alto Paraíba', 'Teresópolis'],
  PE: ['Caruaru', 'Olinda', 'Recife'],
};

/** Mesma assinatura do serviço real, para a `EscolhaDaCidade` de verdade. */
export const listarCidades = async (uf: string) => CIDADES[uf] ?? ['Capital', 'Interior'];

/** 00000-000, com só os dígitos do que foi digitado. */
export function mascararCep(texto: string): string {
  const digitos = texto.replace(/\D/g, '').slice(0, 8);
  return digitos.length > 5 ? `${digitos.slice(0, 5)}-${digitos.slice(5)}` : digitos;
}

export const ESTADOS = {
  pergunta: 'Pergunta: nenhuma resposta',
  'aparelho-buscando': 'Aparelho: buscando',
  'aparelho-obtido': 'Aparelho: obtida, com a cidade sugerida',
  'aparelho-cidade-trocada': 'Aparelho: cidade trocada, com o aviso',
  'aparelho-sem-sugestao': 'Aparelho: sugestão que falhou',
  'aparelho-negada': 'Aparelho: permissão negada, oferecendo o CEP',
  'aparelho-indisponivel': 'Aparelho: localização indisponível',
  'aparelho-imprecisa': 'Aparelho: margem acima de 2 km',
  cep: 'CEP: vazio',
  'cep-consultando': 'CEP: consultando',
  'cep-encontrado': 'CEP: encontrado, com rua e bairro',
  'cep-longo': 'CEP: encontrado, com nomes longos',
  'cep-sem-rua': 'CEP: encontrado sem rua e bairro (ViaCEP fora)',
  'cep-so-viacep': 'CEP: só no ViaCEP, ponto no centro da cidade',
  'cep-invalido': 'CEP: formato inválido',
  'cep-nao-encontrado': 'CEP: não encontrado',
  'cep-limite': 'CEP: limite de consultas',
  'cep-rede': 'CEP: falha de rede',
  'cep-recusado': 'CEP: recusado ao publicar, de volta de Conferir',
  'sem-cep': 'Não sei o CEP: vazio',
  'sem-cep-escolhida': 'Não sei o CEP: cidade escolhida',
  'conferir-aparelho': 'Conferir: perto de você',
  'conferir-cep': 'Conferir: pelo CEP',
  'conferir-cidade': 'Conferir: no centro da cidade',
  editar: 'Edição: localização mantida',
  'editar-trocando': 'Edição: Trocar a localização',
} as const;

export type Estado = keyof typeof ESTADOS;
