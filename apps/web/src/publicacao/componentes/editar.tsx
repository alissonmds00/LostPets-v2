'use client';

import type { ProprioAnuncio } from '@lost-pets/contracts';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { RAIZ, urlDoAnuncio } from '@/anuncios/rotas';
import { ENTRAR, TERMOS, urlComOrigem } from '@/identidade/rotas';
import { marcarRecemGravado } from '../recem-gravado';
import { rascunhoDoAnuncio } from '../regras';
import { urlDeEditar } from '../rotas';
import { SERVICOS_DO_APARELHO } from '../servicos/do-aparelho';
import { enviarEdicao } from '../servicos/envio';
import type { ServicosDaPublicacao } from '../tipos';
import { FormularioDePublicacao } from './formulario-de-publicacao';

/** O mesmo formulário, aberto em Conferir com o anúncio como está. O contato só chega aqui para o anunciante. */
export function Editar({ anuncio, agora }: { anuncio: ProprioAnuncio; agora: Date }) {
  const router = useRouter();
  const [{ rascunho, publicadoEm, servicos }] = useState(() => {
    const publicadoEm = new Date(anuncio.publicadoEm);
    const servicos: ServicosDaPublicacao = { ...SERVICOS_DO_APARELHO, enviar: enviarEdicao(anuncio.id, publicadoEm) };
    return { rascunho: rascunhoDoAnuncio(anuncio), publicadoEm, servicos };
  });
  return (
    <FormularioDePublicacao
      inicial={{ rascunho }}
      passoInicial="conferir"
      edicao={{ publicadoEm }}
      agora={agora}
      servicos={servicos}
      enderecos={{
        lista: RAIZ,
        entrar: urlComOrigem(ENTRAR, urlDeEditar(anuncio.id)),
        termos: urlComOrigem(TERMOS, urlDeEditar(anuncio.id)),
        anuncio: urlDoAnuncio(anuncio.id),
      }}
      aoGravar={(id) => {
        marcarRecemGravado(id, 'editado');
        router.push(urlDoAnuncio(id));
        // Sem isto, "voltar" reabriria o formulário com os dados de antes, e salvar de novo desfaria a edição.
        router.refresh();
      }}
    />
  );
}
