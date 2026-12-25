'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { FormularioDePublicacao } from '../../componentes/formulario-de-publicacao';
import { cenarioDeEditar, cenarioDePublicar } from '../cenarios';
import { diasAntes } from '../dados';
import { urlDaLista, urlDeEntrar, urlDoAnuncio, type EstadoDeEditar, type EstadoDePublicar } from '../rotas';
import { criarServicos } from '../servicos';
import { guardarGravado } from '../ultimo-gravado';

type Props = { agora: Date } & (
  | { modo: 'publicar'; estado: Exclude<EstadoDePublicar, 'limite' | 'nao-abriu'> }
  | { modo: 'editar'; estado: Exclude<EstadoDeEditar, 'encerrado' | 'outra-conta' | 'nao-abriu'> }
);

/** O formulário de verdade, com o estado e os serviços do cenário pedido. */
export function TelaDoFormulario({ agora, ...pedido }: Props) {
  const router = useRouter();
  const [{ passo, inicial, servicos }] = useState(() => {
    const cenario =
      pedido.modo === 'publicar' ? cenarioDePublicar(pedido.estado, agora) : cenarioDeEditar(pedido.estado, agora);
    return { ...cenario, servicos: criarServicos(cenario.servicos) };
  });
  const editando = pedido.modo === 'editar';
  return (
    <FormularioDePublicacao
      inicial={inicial}
      passoInicial={passo}
      edicao={editando ? { publicadoEm: diasAntes(agora, 1) } : undefined}
      agora={agora}
      servicos={servicos}
      enderecos={{ lista: urlDaLista('usuario'), entrar: urlDeEntrar('sessao-vencida'), anuncio: urlDoAnuncio('proprio') }}
      aoGravar={(rascunho) => {
        guardarGravado(rascunho);
        router.push(urlDoAnuncio(editando ? 'editado' : 'recem-publicado'));
      }}
    />
  );
}
