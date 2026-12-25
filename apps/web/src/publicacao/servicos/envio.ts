import {
  anuncioPublicadoSchema,
  PARTE_DAS_FOTOS,
  PARTE_DOS_DADOS,
  type DadosDaPublicacao,
  type Uf,
} from '@lost-pets/contracts';
import { whatsappEmE164 } from '../regras';
import { ENVIO } from '../rotas';
import type { Rascunho, ResultadoDoEnvio } from '../tipos';

/** Por `XMLHttpRequest`, e não `fetch`: só ele informa quanto do envio já foi. */
export function enviar(rascunho: Rascunho, aoAvancar: (porcentagem: number) => void): Promise<ResultadoDoEnvio> {
  return new Promise((resolver) => {
    const pedido = new XMLHttpRequest();
    pedido.open('POST', ENVIO);
    pedido.upload.addEventListener('progress', ({ loaded, total }) => aoAvancar(Math.floor((loaded / total) * 100)));
    pedido.addEventListener('load', () => resolver(resultadoDe(pedido)));
    pedido.addEventListener('error', () => resolver({ em: 'sem-resposta' }));
    pedido.send(formularioDe(rascunho));
  });
}

function resultadoDe({ status, responseText }: XMLHttpRequest): ResultadoDoEnvio {
  if (status === 201) return { em: 'gravado', id: anuncioPublicadoSchema.parse(JSON.parse(responseText)).id };
  if (status === 401) return { em: 'sessao-vencida' };
  // O web não recebeu a resposta da API: não se sabe se ela gravou.
  if (status === 504) return { em: 'sem-resposta' };
  return { em: 'falha' };
}

function formularioDe(rascunho: Rascunho): FormData {
  const formulario = new FormData();
  formulario.append(PARTE_DOS_DADOS, JSON.stringify(dadosDe(rascunho)));
  for (const { arquivo } of rascunho.fotos) if (arquivo) formulario.append(PARTE_DAS_FOTOS, arquivo);
  return formulario;
}

/** Conferir só envia o rascunho completo: o que é obrigatório está lá. O opcional em branco fica de fora. */
function dadosDe(r: Rascunho): DadosDaPublicacao {
  if (r.localizacao?.origem !== 'aparelho') throw new Error('Publicação sem a localização do aparelho');
  const { latitude, longitude, margemEmMetros } = r.localizacao;
  return {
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
    contato: { nome: r.nomeDoContato.trim(), whatsapp: whatsappEmE164(r.whatsapp) },
  };
}
