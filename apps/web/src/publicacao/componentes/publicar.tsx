'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { RAIZ, urlDoAnuncio } from '@/anuncios/rotas';
import { ENTRAR, urlComOrigem } from '@/identidade/rotas';
import { marcarRecemGravado } from '../recem-gravado';
import { rascunhoInicial } from '../regras';
import { PUBLICAR } from '../rotas';
import { SERVICOS_DO_APARELHO } from '../servicos/do-aparelho';
import { enviar } from '../servicos/envio';
import type { ServicosDaPublicacao } from '../tipos';
import { FormularioDePublicacao } from './formulario-de-publicacao';

const SERVICOS: ServicosDaPublicacao = { ...SERVICOS_DO_APARELHO, enviar };

/** O formulário ligado ao aparelho e à API. */
export function Publicar({ nomeDaConta, agora }: { nomeDaConta: string; agora: Date }) {
  const router = useRouter();
  const [rascunho] = useState(() => rascunhoInicial(nomeDaConta, agora));
  return (
    <FormularioDePublicacao
      inicial={{ rascunho }}
      passoInicial="tipo"
      agora={agora}
      servicos={SERVICOS}
      enderecos={{ lista: RAIZ, entrar: urlComOrigem(ENTRAR, PUBLICAR) }}
      aoGravar={(_rascunho, id) => {
        marcarRecemGravado(id, 'publicado');
        router.push(urlDoAnuncio(id));
      }}
    />
  );
}
