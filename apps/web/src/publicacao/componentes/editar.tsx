'use client';

import type { ProprioAnuncio } from '@lost-pets/contracts';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { RAIZ, urlDoAnuncio } from '@/anuncios/rotas';
import { ENTRAR, TERMOS, urlComOrigem } from '@/identidade/rotas';
import { Comunicado } from '@/identidade/componentes/comunicado';
import { marcarRecemGravado } from '../recem-gravado';
import { rascunhoDoAnuncio } from '../regras';
import { MEUS_ANUNCIOS, urlDaEspera, urlDeEditar } from '../rotas';
import { enviarEdicao } from '../servicos/envio';
import { FormularioDePublicacao } from './formulario-de-publicacao';

/** O texto é o mesmo para qualquer foto: nada diz se uma foi retida (CA-107). */
const EM_ANALISE = {
  titulo: 'Este anúncio está Em análise',
  texto: 'Estamos conferindo as fotos, e ele ainda não aparece para ninguém. Enquanto isso, você pode corrigir os textos e trocar ou remover fotos.',
};

const NO_AR = {
  titulo: 'Foto nova tira o anúncio do ar por um tempo',
  texto: 'Ele volta quando a conferência das fotos terminar. Mudar textos ou local e remover ou reordenar fotos não o tira do ar.',
};

/** O mesmo formulário, aberto em Conferir com o anúncio como está. O contato só chega aqui para o anunciante. */
interface Props {
  anuncio: ProprioAnuncio;
  agora: Date;
  tamanhoMaximoDaFoto: number;
}

export function Editar({ anuncio, agora, tamanhoMaximoDaFoto }: Props) {
  const router = useRouter();
  const [{ rascunho, publicadoEm, enviar }] = useState(() => {
    const publicadoEm = new Date(anuncio.publicadoEm);
    return { rascunho: rascunhoDoAnuncio(anuncio), publicadoEm, enviar: enviarEdicao(anuncio.id, publicadoEm) };
  });
  // Em análise não tem página pública: a saída é "Meus anúncios", e não há detalhe para confirmar a gravação.
  const emAnalise = anuncio.estado === 'em_analise';
  const saida = emAnalise ? MEUS_ANUNCIOS : urlDoAnuncio(anuncio.id);
  const aviso = emAnalise ? EM_ANALISE : NO_AR;
  return (
    <>
      <div className="margem-pagina pt-3 pb-2">
        <div className="max-w-texto">
          <Comunicado tipo="informacao" titulo={aviso.titulo}>
            <p>{aviso.texto}</p>
          </Comunicado>
        </div>
      </div>
      <FormularioDePublicacao
        inicial={{ rascunho }}
        passoInicial="conferir"
        edicao={{ publicadoEm, emAnalise }}
        agora={agora}
        enviar={enviar}
        tamanhoMaximoDaFoto={tamanhoMaximoDaFoto}
        enderecos={{
          lista: RAIZ,
          entrar: urlComOrigem(ENTRAR, urlDeEditar(anuncio.id)),
          termos: urlComOrigem(TERMOS, urlDeEditar(anuncio.id)),
          anuncio: saida,
        }}
        aoGravar={(id, comFotoNova) => {
          // A espera também lê a marca, e o detalhe confirma quando o anúncio volta ao ar.
          if (comFotoNova || !emAnalise) marcarRecemGravado(id, 'editado');
          router.push(comFotoNova ? urlDaEspera(id) : saida);
          // Sem isto, "voltar" reabriria o formulário com os dados de antes, e salvar de novo desfaria a edição.
          router.refresh();
        }}
      />
    </>
  );
}
