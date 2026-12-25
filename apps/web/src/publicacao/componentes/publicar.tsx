'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { RAIZ, urlDoAnuncio } from '@/anuncios/rotas';
import { ENTRAR, urlComOrigem } from '@/identidade/rotas';
import { marcarRecemPublicado } from '../recem-publicado';
import { rascunhoInicial } from '../regras';
import { PUBLICAR } from '../rotas';
import { listarCidades } from '../servicos/cidades';
import { enviar } from '../servicos/envio';
import { escolherFotos, prepararFoto, type ArquivoDoAparelho } from '../servicos/fotos';
import { localizar } from '../servicos/localizacao';
import type { ServicosDaPublicacao } from '../tipos';
import { FormularioDePublicacao } from './formulario-de-publicacao';

const doAparelho: ServicosDaPublicacao<ArquivoDoAparelho> = {
  escolherFotos,
  prepararFoto,
  localizar,
  listarCidades,
  enviar,
};
// O formulário só devolve a `prepararFoto` o que recebeu de `escolherFotos`.
const SERVICOS = doAparelho as unknown as ServicosDaPublicacao;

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
        marcarRecemPublicado(id);
        router.push(urlDoAnuncio(id));
      }}
    />
  );
}
