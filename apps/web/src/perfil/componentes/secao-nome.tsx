'use client';

import { NOME_MAXIMO, NOME_MINIMO, tamanhoDoNome } from '@lost-pets/contracts';
import { unstable_rethrow } from 'next/navigation';
import { useRef, useState, useTransition, type FormEvent } from 'react';
import { BotaoDeAcao } from '@/identidade/componentes/botao-de-acao';
import { Campo } from '@/identidade/componentes/campo';
import { Comunicado } from '@/identidade/componentes/comunicado';
import type { FalhaDaGravacao } from '@/identidade/api';
import { alterarNome } from '../acoes-do-nome';
import { Cancelar } from './cancelar';
import { useEdicao } from './edicao';
import { Secao } from './secao';

/** Edição no lugar: o nome vira um campo, com "Salvar nome" e "Cancelar" (CA-29). */
export function SecaoDoNome({ nome }: { nome: string }) {
  const { aberta, abrir: abrirEdicao, fechar, cancelar, gravando, ocupado, setGravando, botaoDeAbrir } =
    useEdicao('nome');
  const [texto, setTexto] = useState(nome);
  const [erro, setErro] = useState<string>();
  const [falhou, setFalhou] = useState(false);
  // O nome pode ter sido gravado, mesmo que a tentativa seguinte falhe de outro jeito.
  const [semConfirmacao, setSemConfirmacao] = useState(false);
  const [alterado, setAlterado] = useState(false);
  const [, iniciar] = useTransition();
  const campo = useRef<HTMLInputElement>(null);

  function gravar(evento: FormEvent) {
    evento.preventDefault();
    if (ocupado) return;
    const problema = erroDoNome(texto);
    setErro(problema);
    setFalhou(false);
    if (problema) return campo.current?.focus();
    setGravando(true);
    // Na transição, o redirecionamento da ação chega a quem navega.
    iniciar(async () => {
      let resposta: 'gravado' | FalhaDaGravacao = 'sem-resposta';
      try {
        resposta = await alterarNome(texto.trim());
      } catch (excecao) {
        // O que não for do Next é a conexão que caiu.
        unstable_rethrow(excecao);
      }
      // Junto com a página nova, para o nome antigo não reaparecer no meio.
      iniciar(() => {
        setGravando(false);
        if (resposta !== 'gravado') {
          if (resposta === 'sem-resposta') setSemConfirmacao(true);
          return setFalhou(true);
        }
        setSemConfirmacao(false);
        setAlterado(true);
        fechar();
      });
    });
  }

  function abrir() {
    setTexto(nome);
    setErro(undefined);
    setFalhou(false);
    setAlterado(false);
    abrirEdicao();
  }

  return (
    <Secao titulo="Nome">
      {aberta ? (
        <form noValidate onSubmit={gravar} className="max-w-formulario space-y-5">
          {falhou && (
            <Comunicado
              tipo="erro"
              titulo={semConfirmacao ? 'Não recebemos a confirmação do seu nome' : 'Não foi possível salvar agora'}
            >
              <p className="wrap-break-word">
                {semConfirmacao
                  ? 'A falha é nossa ou da conexão, e pode ser que o nome novo tenha sido gravado assim mesmo.'
                  : `O seu nome continua sendo ${nome}. A falha é nossa ou da conexão.`}{' '}
                Espere alguns segundos e tente de novo.
              </p>
            </Comunicado>
          )}
          <Campo
            ref={campo}
            id="nome"
            name="nome"
            rotulo="Seu nome"
            ajuda={`De ${NOME_MINIMO} a ${NOME_MAXIMO} caracteres. O primeiro nome aparece no cabeçalho.`}
            autoComplete="name"
            autoFocus
            value={texto}
            onChange={(evento) => setTexto(evento.target.value)}
            erro={erro}
          />
          <div className="flex flex-col gap-3 sm:flex-row sm:gap-5">
            <BotaoDeAcao type="submit" andamento={gravando && 'Salvando…'} bloqueado={ocupado}>
              {falhou ? 'Tentar de novo' : 'Salvar nome'}
            </BotaoDeAcao>
            <Cancelar onClick={cancelar} bloqueado={ocupado} />
          </div>
        </form>
      ) : (
        <>
          {alterado && (
            <div className="mb-4 max-w-formulario">
              <Comunicado tipo="confirmacao" titulo="Nome alterado" focar />
            </div>
          )}
          {/* Um nome sem espaços quebra em vez de alargar a página. */}
          <p className="font-semibold wrap-break-word">{nome}</p>
          <div className="mt-4">
            <BotaoDeAcao ref={botaoDeAbrir} variante="secundario" bloqueado={ocupado} onClick={abrir}>
              Alterar nome
            </BotaoDeAcao>
          </div>
        </>
      )}
    </Secao>
  );
}

/** O texto do erro, com a regra e o tamanho atual, ou `undefined` se o nome serve. */
function erroDoNome(texto: string): string | undefined {
  const tamanho = tamanhoDoNome(texto.trim());
  if (tamanho === 0) return 'Escreva o seu nome.';
  const atual = `O nome tem ${tamanho === 1 ? '1 caractere' : `${tamanho} caracteres`}.`;
  if (tamanho < NOME_MINIMO) return `${atual} Use pelo menos ${NOME_MINIMO}.`;
  if (tamanho > NOME_MAXIMO) return `${atual} Use no máximo ${NOME_MAXIMO}.`;
}
