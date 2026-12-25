import type { EstadoDoFormulario } from '../componentes/formulario-de-publicacao';
import { errosDoPasso, errosDoRascunho, hojeEmBrasilia } from '../regras';
import type { Passo, Rascunho, ServicosDaPublicacao } from '../tipos';
import { FOTOS_DO_REX, diasAntes, rascunhoDeDoacao, rascunhoDoRex, rascunhoEncontrado, rascunhoLongo, rascunhoVazio } from './dados';
import type { EstadoDeEditar, EstadoDePublicar } from './rotas';
import { PARA_SEMPRE } from './servicos';

export interface Cenario {
  passo: Passo;
  inicial: Partial<EstadoDoFormulario> & Pick<EstadoDoFormulario, 'rascunho'>;
  servicos?: Partial<Pick<ServicosDaPublicacao, 'listarCidades'>>;
}

type ComFormulario = Exclude<EstadoDePublicar, 'limite' | 'nao-abriu'>;

/** O que a pessoa já teria preenchido ao chegar a cada passo, e o estado que se quer ver. */
export function cenarioDePublicar(estado: ComFormulario, agora: Date): Cenario {
  const vazio = rascunhoVazio(agora);
  const rex = rascunhoDoRex(agora);
  const ateFotos: Rascunho = { ...vazio, tipo: 'perdido' };
  const atePet: Rascunho = { ...ateFotos, fotos: rex.fotos };
  const ateLocal: Rascunho = { ...atePet, especie: 'cachorro', nome: 'Rex', sexo: 'macho', porte: 'medio', cor: rex.cor };
  const ateTextos: Rascunho = { ...rex, descricao: '', whatsapp: '' };
  const semOPonto: Rascunho = { ...rex, localizacao: undefined };

  const noPasso = (passo: Passo, rascunho: Rascunho, mais: Partial<EstadoDoFormulario> = {}, servicos?: Cenario['servicos']) => ({
    passo,
    inicial: { rascunho, ...mais },
    servicos,
  });
  const comErros = (passo: Passo, rascunho: Rascunho) =>
    noPasso(passo, rascunho, { erros: errosDoPasso(passo, errosDoRascunho(rascunho, hojeEmBrasilia(agora))) });
  const local = (localizacao: EstadoDoFormulario['localizacao']) => noPasso('local', ateLocal, { localizacao });
  const envio = (envioInicial: EstadoDoFormulario['envio'], mais: Partial<EstadoDoFormulario> = {}) =>
    noPasso('conferir', rex, { envio: envioInicial, ...mais });

  const cenarios: Record<ComFormulario, () => Cenario> = {
    inicio: () => noPasso('tipo', vazio),
    fotos: () => noPasso('fotos', ateFotos),
    'fotos-preparando': () => noPasso('fotos', { ...ateFotos, fotos: rex.fotos.slice(0, 1) }, { emPreparo: 2 }),
    'fotos-escolhidas': () => noPasso('fotos', atePet),
    'fotos-cheias': () => noPasso('fotos', { ...ateFotos, fotos: FOTOS_DO_REX }),
    'fotos-recusadas': () =>
      noPasso(
        'fotos',
        { ...ateFotos, fotos: rex.fotos.slice(0, 1) },
        {
          recusadas: [
            { arquivo: 'IMG_2041.heic', motivo: 'formato' },
            { arquivo: 'panorama_praca.png', motivo: 'tamanho' },
            { arquivo: 'WhatsApp Image 2026-12-24 at 22.14.07 (1).jpeg', motivo: 'ilegivel' },
          ],
        },
      ),
    'fotos-faltando': () => comErros('fotos', ateFotos),
    pet: () => noPasso('pet', atePet),
    'pet-invalido': () => comErros('pet', { ...atePet, nome: rascunhoLongo(agora).nome + ' da Conceição' }),
    local: () => noPasso('local', ateLocal),
    'local-perto': () => local({ em: 'perto' }),
    'local-buscando': () => local({ em: 'buscando' }),
    'local-obtido': () => noPasso('local', { ...ateLocal, localizacao: rex.localizacao }),
    'local-preenchido': () => noPasso('local', rex),
    'local-longe': () => local({ em: 'longe' }),
    'local-negada': () => local({ em: 'negada' }),
    'local-indisponivel': () => local({ em: 'indisponivel' }),
    'local-imprecisa': () => local({ em: 'imprecisa', margemEmMetros: 3400 }),
    'local-fora-do-brasil': () => local({ em: 'fora-do-brasil' }),
    'local-cidades-carregando': () =>
      noPasso('local', { ...ateLocal, localizacao: rex.localizacao, uf: 'MG' }, {}, { listarCidades: () => PARA_SEMPRE }),
    'local-cidades-falha': () => {
      let tentativas = 0;
      return noPasso(
        'local',
        { ...ateLocal, localizacao: rex.localizacao, uf: 'MG' },
        {},
        {
          // Falha nas primeiras, para a tela ser vista; em desenvolvimento, o React monta o efeito duas vezes.
          listarCidades: async () => {
            if (++tentativas <= 2) throw new Error('simulada');
            return ['Belo Horizonte', 'Betim', 'Contagem'];
          },
        },
      );
    },
    'local-invalido': () =>
      comErros('local', { ...ateLocal, localizacao: rex.localizacao, uf: 'MG', bairro: '', dataDoOcorrido: hojeEmBrasilia(diasAntes(agora, -1)) }),
    'local-doacao': () => noPasso('local', rascunhoDeDoacao(agora)),
    textos: () => noPasso('textos', ateTextos),
    'textos-invalidos': () =>
      comErros('textos', { ...ateTextos, titulo: 'Rex', descricao: 'Sumiu', nomeDoContato: '', whatsapp: '(20) 90000-0000' }),
    'textos-longos': () => noPasso('textos', rascunhoLongo(agora)),
    'textos-recarregada': () =>
      noPasso('textos', { ...rex, fotos: [], localizacao: undefined, whatsapp: '' }, { recarregada: true }),
    conferir: () => noPasso('conferir', rex),
    'conferir-encontrado': () => noPasso('conferir', rascunhoEncontrado(agora)),
    'conferir-doacao': () => noPasso('conferir', rascunhoDeDoacao(agora)),
    'conferir-longo': () => noPasso('conferir', rascunhoLongo(agora)),
    'conferir-recarregada': () => noPasso('conferir', { ...semOPonto, fotos: [], whatsapp: '' }, { recarregada: true }),
    'conferir-enviando': () => envio({ em: 'enviando', porcentagem: 45 }),
    'conferir-falha': () => envio({ em: 'falha' }),
    'conferir-sem-resposta': () => envio({ em: 'sem-resposta' }),
    'conferir-sessao-vencida': () => envio({ em: 'sessao-vencida' }),
    'conferir-limite': () => envio({ em: 'limite', proximaVaga: proximaVaga(agora) }),
    'conferir-foto-recusada': () =>
      envio({ em: 'campos-recusados' }, { erros: { fotos: 'A foto 2 não foi aceita: o arquivo está incompleto. Troque por outra.' } }),
  };
  return cenarios[estado]();
}

export const proximaVaga = (agora: Date) => hojeEmBrasilia(diasAntes(agora, -9));

type ComEdicao = Exclude<EstadoDeEditar, 'encerrado' | 'outra-conta' | 'nao-abriu'>;

export function cenarioDeEditar(estado: ComEdicao, agora: Date): Cenario {
  const publicado: Rascunho = {
    ...rascunhoDoRex(agora),
    titulo: 'Rex fugiu durante os fogos na Savassi',
    localizacao: { origem: 'anuncio' },
  };
  const envio = (envioInicial: EstadoDoFormulario['envio']): Cenario => ({
    passo: 'conferir',
    inicial: { rascunho: publicado, envio: envioInicial },
  });
  const cenarios: Record<ComEdicao, Cenario> = {
    conferir: envio({ em: 'parado' }),
    fotos: { passo: 'fotos', inicial: { rascunho: publicado } },
    local: { passo: 'local', inicial: { rascunho: publicado } },
    'local-trocando': {
      passo: 'local',
      inicial: { rascunho: { ...publicado, localizacao: undefined }, localizacao: { em: 'longe' } },
    },
    salvando: envio({ em: 'enviando', porcentagem: 100 }),
    falha: envio({ em: 'falha' }),
    'sem-resposta': envio({ em: 'sem-resposta' }),
    'saiu-do-ar': envio({ em: 'nao-editavel' }),
  };
  return cenarios[estado];
}
