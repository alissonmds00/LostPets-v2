import {
  anuncioPublicadoSchema,
  erroDaApiSchema,
  FOTO_NOVA,
  PARTE_DAS_FOTOS,
  PARTE_DOS_DADOS,
  type DadosDaEdicao,
  type DadosDaPublicacao,
  type Localizacao,
  type MotivoDaFoto,
  type Uf,
} from '@lost-pets/contracts';
import { errosDaRecusa, hojeEmBrasilia } from '../regras';
import { ENVIO, urlDoEnvioDaEdicao } from '../rotas';
import type { Enviar, Rascunho, ResultadoDoEnvio } from '../tipos';

const POR_QUE_NAO: Record<MotivoDaFoto, string> = {
  formato: 'o arquivo não é JPEG, PNG nem WebP',
  tamanho: 'ela é grande demais',
  ilegivel: 'o arquivo está incompleto',
};

/** Mais que os 60 s do servidor do web: só vale quando nem ele responde, como na troca de rede do celular. */
const ESPERA_MS = 75_000;

export const enviar: Enviar = async (rascunho, aoAvancar, chave) =>
  mandar({ metodo: 'POST', endereco: ENVIO, dados: dadosDaPublicacao(rascunho, chave) }, rascunho, aoAvancar);

/** Sem a chave do envio: repetir uma edição dá no mesmo. */
export const enviarEdicao =
  (id: string, publicadoEm: Date): Enviar =>
  async (rascunho, aoAvancar) =>
    mandar(
      { metodo: 'PUT', endereco: urlDoEnvioDaEdicao(id), dados: dadosDaEdicao(rascunho) },
      rascunho,
      aoAvancar,
      publicadoEm,
    );

interface Pedido {
  metodo: 'POST' | 'PUT';
  endereco: string;
  dados: DadosDaPublicacao | DadosDaEdicao;
}

/** Por `XMLHttpRequest`, e não `fetch`: só ele informa quanto do envio já foi. */
function mandar(
  { metodo, endereco, dados }: Pedido,
  rascunho: Rascunho,
  aoAvancar: (porcentagem: number) => void,
  /** Só na edição: o dia do anúncio. Ao publicar, vale o dia em que a resposta chega. */
  publicadoEm?: Date,
): Promise<ResultadoDoEnvio> {
  return new Promise((resolver) => {
    const pedido = new XMLHttpRequest();
    pedido.open(metodo, endereco);
    pedido.timeout = ESPERA_MS;
    pedido.upload.addEventListener('progress', ({ loaded, total }) => aoAvancar(Math.floor((loaded / total) * 100)));
    pedido.addEventListener('load', () => resolver(resultadoDe(pedido, rascunho, publicadoEm)));
    pedido.addEventListener('error', () => resolver({ em: 'sem-resposta' }));
    pedido.addEventListener('timeout', () => resolver({ em: 'sem-resposta' }));
    pedido.send(formularioDe(dados, rascunho));
  });
}

function resultadoDe({ status, responseText }: XMLHttpRequest, rascunho: Rascunho, publicadoEm?: Date): ResultadoDoEnvio {
  const corpo = lerJson(responseText);
  if (status === 201 || status === 200) {
    const gravado = anuncioPublicadoSchema.safeParse(corpo).data;
    return gravado ? { em: 'gravado', ...gravado } : { em: 'sem-resposta' };
  }
  if (status === 401) return { em: 'sessao-vencida' };
  if (status === 413) {
    return { em: 'fotos-recusadas', erro: 'As fotos, juntas, passam do tamanho que aceitamos. Remova ou troque uma delas.' };
  }
  // Só a API sabe se gravou. Sem a palavra dela, ou se nem ela sabe, não dá para dizer que nada foi gravado.
  const recusa = erroDaApiSchema.safeParse(corpo).data;
  if (!recusa || recusa.codigo === 'sem_confirmacao') return { em: 'sem-resposta' };
  // Na edição, quem está na sessão já não é quem a abriu: entrou outra conta em outra aba.
  if (recusa.codigo === 'anuncio_de_outra_conta') return { em: 'sessao-vencida' };
  if (recusa.codigo === 'anuncio_nao_editavel') return { em: 'nao-editavel' };
  if (recusa.codigo === 'falta_aceite') return { em: 'falta-aceite' };
  if (recusa.codigo === 'limite_atingido' && recusa.proximaVaga && recusa.limite) {
    return { em: 'limite', proximaVaga: hojeEmBrasilia(new Date(recusa.proximaVaga)), limite: recusa.limite };
  }
  if (recusa.codigo === 'cep_fora_da_tabela') return { em: 'cep-recusado' };
  if (status === 400) {
    const { campos = [], foto } = recusa;
    if (foto) {
      return { em: 'fotos-recusadas', erro: `A foto ${foto.numero} não foi aceita: ${POR_QUE_NAO[foto.motivo]}. Troque por outra.` };
    }
    const erros = errosDaRecusa(campos, rascunho, hojeEmBrasilia(publicadoEm ?? new Date()), publicadoEm !== undefined);
    // Sem um campo para apontar, resta dizer que não deu certo.
    if (Object.keys(erros).length > 0) return { em: 'campos-recusados', erros };
  }
  return { em: 'falha' };
}

/** `undefined` para o que não é JSON, como a página de erro de um intermediário. */
function lerJson(texto: string): unknown {
  try {
    return JSON.parse(texto);
  } catch {
    return undefined;
  }
}

function formularioDe(dados: Pedido['dados'], rascunho: Rascunho): FormData {
  const formulario = new FormData();
  formulario.append(PARTE_DOS_DADOS, JSON.stringify(dados));
  for (const { arquivo } of rascunho.fotos) if (arquivo) formulario.append(PARTE_DAS_FOTOS, arquivo);
  return formulario;
}

/** Conferir só envia o rascunho completo: o que é obrigatório está lá. O opcional em branco fica de fora. */
function camposDe(r: Rascunho) {
  return {
    especie: r.especie!,
    titulo: r.titulo!.trim(),
    descricao: r.descricao.trim(),
    nome: r.nome.trim() || undefined,
    sexo: r.sexo,
    porte: r.porte,
    cor: r.cor.trim() || undefined,
    pontoDeReferencia: r.pontoDeReferencia.trim() || undefined,
    bairro: r.bairro.trim(),
    // Com o CEP da tabela, quem diz a cidade é a API.
    ...(localizacaoDoEnvio(r)?.origem !== 'cep' && { cidade: r.cidade, uf: r.uf as Uf }),
    dataDoOcorrido: r.tipo === 'doacao' ? undefined : r.dataDoOcorrido,
    contato: { nome: r.nomeDoContato.trim(), whatsapp: r.whatsapp },
  };
}

function dadosDaPublicacao(r: Rascunho, chave: string): DadosDaPublicacao {
  const localizacao = localizacaoDoEnvio(r);
  if (!localizacao) throw new Error('Publicação sem a localização');
  return { chave, tipo: r.tipo!, ...camposDe(r), localizacao };
}

function dadosDaEdicao(r: Rascunho): DadosDaEdicao {
  return {
    ...camposDe(r),
    fotos: r.fotos.map(({ id, arquivo }) => (arquivo ? FOTO_NOVA : id)),
    localizacao: localizacaoDoEnvio(r),
  };
}

/** `undefined` quando o anúncio fica com a que já tem. */
function localizacaoDoEnvio({ localizacao }: Rascunho): Localizacao | undefined {
  if (!localizacao || localizacao.origem === 'anuncio') return undefined;
  if (!('cep' in localizacao)) return localizacao;
  // O CEP que só o ViaCEP conhece publica pela cidade dele (CA-56).
  return localizacao.origem === 'cidade' ? { origem: 'cidade' } : { origem: 'cep', cep: localizacao.cep };
}
