import {
  anuncioPublicadoSchema,
  erroDaApiSchema,
  PARTE_DAS_FOTOS,
  PARTE_DOS_DADOS,
  type DadosDaPublicacao,
  type MotivoDaFoto,
  type Uf,
} from '@lost-pets/contracts';
import { errosDaRecusa, hojeEmBrasilia } from '../regras';
import { ENVIO } from '../rotas';
import type { Rascunho, ResultadoDoEnvio } from '../tipos';

const POR_QUE_NAO: Record<MotivoDaFoto, string> = {
  formato: 'o arquivo não é JPEG, PNG nem WebP',
  tamanho: 'ela é grande demais',
  ilegivel: 'o arquivo está incompleto',
};

/** Mais que os 60 s do servidor do web: só vale quando nem ele responde, como na troca de rede do celular. */
const ESPERA_MS = 75_000;

/** Por `XMLHttpRequest`, e não `fetch`: só ele informa quanto do envio já foi. */
export function enviar(
  rascunho: Rascunho,
  aoAvancar: (porcentagem: number) => void,
  chave: string,
): Promise<ResultadoDoEnvio> {
  return new Promise((resolver) => {
    const pedido = new XMLHttpRequest();
    pedido.open('POST', ENVIO);
    pedido.timeout = ESPERA_MS;
    pedido.upload.addEventListener('progress', ({ loaded, total }) => aoAvancar(Math.floor((loaded / total) * 100)));
    pedido.addEventListener('load', () => resolver(resultadoDe(pedido, rascunho)));
    pedido.addEventListener('error', () => resolver({ em: 'sem-resposta' }));
    pedido.addEventListener('timeout', () => resolver({ em: 'sem-resposta' }));
    pedido.send(formularioDe(rascunho, chave));
  });
}

function resultadoDe({ status, responseText }: XMLHttpRequest, rascunho: Rascunho): ResultadoDoEnvio {
  const corpo = lerJson(responseText);
  if (status === 201) {
    const publicado = anuncioPublicadoSchema.safeParse(corpo).data;
    return publicado ? { em: 'gravado', id: publicado.id } : { em: 'sem-resposta' };
  }
  if (status === 401) return { em: 'sessao-vencida' };
  if (status === 413) {
    return { em: 'fotos-recusadas', erro: 'As fotos, juntas, passam do tamanho que aceitamos. Remova ou troque uma delas.' };
  }
  // Só a API sabe se gravou. Sem a palavra dela, ou se nem ela sabe, não dá para dizer que nada foi publicado.
  const recusa = erroDaApiSchema.safeParse(corpo).data;
  if (!recusa || recusa.codigo === 'sem_confirmacao') return { em: 'sem-resposta' };
  if (recusa.codigo === 'limite_atingido' && recusa.proximaVaga) {
    return { em: 'limite', proximaVaga: hojeEmBrasilia(new Date(recusa.proximaVaga)) };
  }
  if (status === 400) {
    const { campos = [], foto } = recusa;
    if (foto) {
      return { em: 'fotos-recusadas', erro: `A foto ${foto.numero} não foi aceita: ${POR_QUE_NAO[foto.motivo]}. Troque por outra.` };
    }
    const erros = errosDaRecusa(campos, rascunho, hojeEmBrasilia(new Date()));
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

function formularioDe(rascunho: Rascunho, chave: string): FormData {
  const formulario = new FormData();
  formulario.append(PARTE_DOS_DADOS, JSON.stringify(dadosDe(rascunho, chave)));
  for (const { arquivo } of rascunho.fotos) if (arquivo) formulario.append(PARTE_DAS_FOTOS, arquivo);
  return formulario;
}

/** Conferir só envia o rascunho completo: o que é obrigatório está lá. O opcional em branco fica de fora. */
function dadosDe(r: Rascunho, chave: string): DadosDaPublicacao {
  if (r.localizacao?.origem !== 'aparelho') throw new Error('Publicação sem a localização do aparelho');
  const { latitude, longitude, margemEmMetros } = r.localizacao;
  return {
    chave,
    tipo: r.tipo!,
    especie: r.especie!,
    titulo: r.titulo!.trim(),
    descricao: r.descricao.trim(),
    nome: r.nome.trim() || undefined,
    sexo: r.sexo,
    porte: r.porte,
    cor: r.cor.trim() || undefined,
    pontoDeReferencia: r.pontoDeReferencia.trim() || undefined,
    bairro: r.bairro.trim(),
    cidade: r.cidade,
    uf: r.uf as Uf,
    dataDoOcorrido: r.tipo === 'doacao' ? undefined : r.dataDoOcorrido,
    localizacao: { latitude, longitude, margemEmMetros },
    contato: { nome: r.nomeDoContato.trim(), whatsapp: r.whatsapp },
  };
}
