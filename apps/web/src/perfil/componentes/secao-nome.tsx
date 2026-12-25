'use client';

import { NOME_MAXIMO, NOME_MINIMO, tamanhoDoNome } from '@lost-pets/contracts';
import { unstable_rethrow } from 'next/navigation';
import { useEffect, useRef, useState, useTransition, type FormEvent } from 'react';
import { BotaoDeAcao } from '@/identidade/componentes/botao-de-acao';
import { Campo } from '@/identidade/componentes/campo';
import { Comunicado } from '@/identidade/componentes/comunicado';
import { alterarNome } from '../acoes-do-nome';
import { Secao } from './secao';

/** Edição no lugar: o nome vira um campo, com "Salvar nome" e "Cancelar" (CA-29). */
export function SecaoDoNome({ nome }: { nome: string }) {
  const [aberta, setAberta] = useState(false);
  const [texto, setTexto] = useState(nome);
  const [erro, setErro] = useState<string>();
  const [gravando, setGravando] = useState(false);
  const [falhou, setFalhou] = useState(false);
  const [alterado, setAlterado] = useState(false);
  const [, iniciar] = useTransition();
  const campo = useRef<HTMLInputElement>(null);
  const botaoDeAbrir = useRef<HTMLButtonElement>(null);
  const cancelou = useRef(false);

  // Cancelada a edição, o foco volta ao botão que a abriu.
  useEffect(() => {
    if (aberta || !cancelou.current) return;
    cancelou.current = false;
    botaoDeAbrir.current?.focus();
  }, [aberta]);

  function gravar(evento: FormEvent) {
    evento.preventDefault();
    if (gravando) return;
    const problema = erroDoNome(texto);
    setErro(problema);
    setFalhou(false);
    if (problema) return campo.current?.focus();
    setGravando(true);
    // Na transição, o redirecionamento da ação chega a quem navega.
    iniciar(async () => {
      let resposta: 'gravado' | 'falha' = 'falha';
      try {
        resposta = await alterarNome(texto.trim());
      } catch (excecao) {
        // O que não for do Next é a conexão que caiu.
        unstable_rethrow(excecao);
      }
      // Junto com a página nova, para o nome antigo não reaparecer no meio.
      iniciar(() => {
        setGravando(false);
        if (resposta === 'falha') return setFalhou(true);
        setAlterado(true);
        setAberta(false);
      });
    });
  }

  function abrir() {
    setTexto(nome);
    setErro(undefined);
    setFalhou(false);
    setAlterado(false);
    setAberta(true);
  }

  function cancelar() {
    if (gravando) return;
    cancelou.current = true;
    setAberta(false);
  }

  return (
    <Secao titulo="Nome">
      {aberta ? (
        <form noValidate onSubmit={gravar} className="max-w-formulario space-y-5">
          {falhou && (
            <Comunicado tipo="erro" titulo="Não foi possível salvar agora">
              <p className="wrap-break-word">
                O seu nome continua sendo {nome}. A falha é nossa ou da conexão. Espere alguns segundos e tente de novo.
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
            <BotaoDeAcao type="submit" andamento={gravando && 'Salvando…'}>
              {falhou ? 'Tentar de novo' : 'Salvar nome'}
            </BotaoDeAcao>
            <button
              type="button"
              aria-disabled={gravando || undefined}
              onClick={cancelar}
              className="min-h-12 w-full px-2 font-bold underline underline-offset-4 hover:decoration-2 aria-disabled:cursor-default aria-disabled:text-tinta-suave aria-disabled:no-underline sm:w-auto"
            >
              Cancelar
            </button>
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
            <BotaoDeAcao ref={botaoDeAbrir} variante="secundario" onClick={abrir}>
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
