'use client';

import { SENHA_MAXIMA, SENHA_MINIMA, senhaValida, tamanhoDaSenha } from '@lost-pets/contracts';
import { unstable_rethrow } from 'next/navigation';
import { useRef, useState, useTransition, type FormEvent } from 'react';
import { BotaoDeAcao } from '@/identidade/componentes/botao-de-acao';
import { BotaoDoGoogle } from '@/identidade/componentes/botao-do-google';
import { Campo } from '@/identidade/componentes/campo';
import { Comunicado } from '@/identidade/componentes/comunicado';
import { PERFIL } from '@/identidade/rotas';
import { definirSenha, type RespostaDaDefinicao } from '../acoes-da-senha';
import { Cancelar } from './cancelar';
import { useEdicao } from './edicao';
import { Secao } from './secao';

interface Props {
  email: string;
  temSenha: boolean;
  loginRecenteComGoogle: boolean;
  /** Entra com o Google e volta ao Perfil com a definição aberta. */
  urlDoGoogle: string;
}

/** Sem login recente com o Google, pede a confirmação antes de mostrar o campo (CA-26). */
export function SecaoDaSenha({ email, temSenha, loginRecenteComGoogle, urlDoGoogle }: Props) {
  const { aberta, abrir, fechar, cancelar, gravando, setGravando, botaoDeAbrir } = useEdicao('senha');
  const [confirmar, setConfirmar] = useState(!loginRecenteComGoogle);
  // Só está aberta desde o início quem volta do Google.
  const [voltouDoGoogle, setVoltouDoGoogle] = useState(aberta);
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState<string>();
  const [falhou, setFalhou] = useState(false);
  const [definida, setDefinida] = useState(false);
  const [, iniciar] = useTransition();
  const campo = useRef<HTMLInputElement>(null);

  function gravar(evento: FormEvent) {
    evento.preventDefault();
    if (gravando) return;
    const problema = erroDaSenha(senha);
    setErro(problema);
    setFalhou(false);
    if (problema) return campo.current?.focus();
    setGravando(true);
    // Na transição, o redirecionamento da ação chega a quem navega.
    iniciar(async () => {
      let resposta: RespostaDaDefinicao = 'falha';
      try {
        resposta = await definirSenha(senha);
      } catch (excecao) {
        // O que não for do Next é a conexão que caiu.
        unstable_rethrow(excecao);
      }
      // Junto com a página nova, para "Definir senha" não reaparecer no meio.
      iniciar(() => {
        setGravando(false);
        if (resposta === 'falha') return setFalhou(true);
        limpar();
        if (resposta === 'confirmar-identidade') return setConfirmar(true);
        setDefinida(true);
        fechar();
      });
    });
  }

  /** A senha digitada não sobrevive ao formulário, e recarregar a página não o reabre. */
  function limpar() {
    setSenha('');
    setErro(undefined);
    setFalhou(false);
    setVoltouDoGoogle(false);
    window.history.replaceState(null, '', PERFIL);
  }

  if (temSenha || !aberta) {
    return (
      <Secao titulo="Senha">
        {definida && (
          <div className="mb-4 max-w-formulario">
            <Comunicado tipo="confirmacao" titulo="Senha definida" focar>
              <p>Os outros aparelhos foram desconectados. Neste, você continua na conta.</p>
            </Comunicado>
          </div>
        )}
        <p className="text-pretty">
          {temSenha
            ? 'Você pode entrar com o Google ou com o seu e-mail e a senha.'
            : 'Você entra com o Google e não tem senha. Definir uma é opcional, e serve para entrar onde você não usa o Google.'}
        </p>
        {!temSenha && (
          <div className="mt-4">
            <BotaoDeAcao
              ref={botaoDeAbrir}
              variante="secundario"
              bloqueado={gravando}
              onClick={() => {
                limpar();
                setConfirmar(!loginRecenteComGoogle);
                abrir();
              }}
            >
              Definir senha
            </BotaoDeAcao>
          </div>
        )}
      </Secao>
    );
  }

  const desistir = () => {
    limpar();
    cancelar();
  };

  if (confirmar) {
    return (
      <Secao titulo="Senha">
        <div className="max-w-formulario space-y-5">
          <Comunicado tipo="informacao" titulo="Confirme que é você" focar>
            <p>
              Para definir a senha, entre com o Google de novo. Você volta para cá e tem 10 minutos para escolher a
              senha.
            </p>
            <p>Nada foi alterado até agora.</p>
          </Comunicado>
          <BotaoDoGoogle href={urlDoGoogle} />
          <Cancelar onClick={desistir} />
        </div>
      </Secao>
    );
  }

  return (
    <Secao titulo="Senha">
      {/* `post`: enviado antes de o JavaScript carregar, o formulário não leva a senha para a URL (CA-35). */}
      <form method="post" noValidate onSubmit={gravar} className="max-w-formulario space-y-5">
        {voltouDoGoogle && (
          <Comunicado tipo="confirmacao" titulo="Confirmamos que é você">
            <p>Você tem 10 minutos para escolher a senha.</p>
          </Comunicado>
        )}
        {falhou && (
          <Comunicado tipo="erro" titulo="Não foi possível salvar agora">
            <p>
              A sua conta continua sem senha. A falha é nossa ou da conexão. Espere alguns segundos e tente de novo.
            </p>
          </Comunicado>
        )}
        {/* Diz ao gerenciador de senhas de qual conta é a senha. */}
        <input type="email" name="email" autoComplete="username" value={email} readOnly hidden />
        <Campo
          ref={campo}
          id="senha-nova"
          name="senha-nova"
          rotulo="Senha nova"
          ajuda={`De ${SENHA_MINIMA} a ${SENHA_MAXIMA} caracteres. Pode ser uma frase, com espaços.`}
          type="password"
          autoComplete="new-password"
          autoFocus
          value={senha}
          onChange={(evento) => setSenha(evento.target.value)}
          erro={erro}
        />
        <p className="text-pretty">
          Ao definir a senha, os outros aparelhos são desconectados. Neste, você continua na conta.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row sm:gap-5">
          <BotaoDeAcao type="submit" andamento={gravando && 'Salvando…'}>
            {falhou ? 'Tentar de novo' : 'Definir senha'}
          </BotaoDeAcao>
          <Cancelar onClick={desistir} bloqueado={gravando} />
        </div>
      </form>
    </Secao>
  );
}

/** O texto do erro, com o tamanho atual e o limite, ou `undefined` se a senha serve. */
function erroDaSenha(senha: string): string | undefined {
  if (senhaValida(senha)) return;
  const tamanho = tamanhoDaSenha(senha);
  if (tamanho === 0) return 'Escreva a senha nova.';
  const limite = tamanho < SENHA_MINIMA ? `pelo menos ${SENHA_MINIMA}` : `no máximo ${SENHA_MAXIMA}`;
  return `A senha tem ${tamanho === 1 ? '1 caractere' : `${tamanho} caracteres`}. Use ${limite}.`;
}
