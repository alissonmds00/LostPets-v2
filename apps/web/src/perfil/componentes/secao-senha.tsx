'use client';

import { SENHA_MAXIMA, SENHA_MINIMA, senhaValida, tamanhoDaSenha } from '@lost-pets/contracts';
import { unstable_rethrow } from 'next/navigation';
import { useRef, useState, useTransition, type FormEvent } from 'react';
import { BotaoDeAcao } from '@/identidade/componentes/botao-de-acao';
import { BotaoDoGoogle } from '@/identidade/componentes/botao-do-google';
import { Campo } from '@/identidade/componentes/campo';
import { Comunicado } from '@/identidade/componentes/comunicado';
import { PERFIL } from '@/identidade/rotas';
import { definirOuTrocarSenha, type RespostaDaGravacao } from '../acoes-da-senha';
import { Cancelar } from './cancelar';
import { useAcaoDaTela, useEdicao } from './edicao';
import { Secao } from './secao';

interface Props {
  email: string;
  temSenha: boolean;
  loginRecenteComGoogle: boolean;
  /** Entra com o Google e volta ao Perfil com a edição da senha aberta. */
  urlDoGoogle: string;
}

/**
 * Definir a primeira senha ou trocar a que existe. Sem login recente com o Google, a primeira pede a confirmação antes
 * de mostrar o campo, e a troca pede a senha atual (CA-26, CA-28).
 */
export function SecaoDaSenha({ email, temSenha, loginRecenteComGoogle, urlDoGoogle }: Props) {
  const { aberta, abrir, fechar, cancelar, gravando, ocupado, setGravando, botaoDeAbrir } = useEdicao('senha');
  const { setEmCurso } = useAcaoDaTela();
  const abrindoOGoogle = (abrindo: boolean) => setEmCurso(abrindo ? 'google' : null);
  const precisaConfirmar = !temSenha && !loginRecenteComGoogle;
  const pedeAtual = temSenha && !loginRecenteComGoogle;
  const [confirmar, setConfirmar] = useState(precisaConfirmar);
  // Só está aberta desde o início quem volta do Google.
  const [voltouDoGoogle, setVoltouDoGoogle] = useState(aberta && loginRecenteComGoogle);
  const [atual, setAtual] = useState('');
  const [erroDaAtual, setErroDaAtual] = useState<string>();
  const [recusada, setRecusada] = useState(false);
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState<string>();
  const [falhou, setFalhou] = useState(false);
  // A senha pode ter sido gravada: vale até a próxima gravação confirmada, mesmo com a edição fechada.
  const [semConfirmacao, setSemConfirmacao] = useState(false);
  const [gravada, setGravada] = useState<'definida' | 'trocada'>();
  const [, iniciar] = useTransition();
  const campoAtual = useRef<HTMLInputElement>(null);
  const campo = useRef<HTMLInputElement>(null);

  function gravar(evento: FormEvent) {
    evento.preventDefault();
    if (ocupado) return;
    const problemaNaAtual = pedeAtual && !atual ? 'Escreva a senha atual.' : undefined;
    const problema = erroDaSenha(senha);
    setErroDaAtual(problemaNaAtual);
    setErro(problema);
    setRecusada(false);
    setFalhou(false);
    if (problemaNaAtual) return campoAtual.current?.focus();
    if (problema) return campo.current?.focus();
    setGravando(true);
    // Na transição, o redirecionamento da ação chega a quem navega.
    iniciar(async () => {
      let resposta: RespostaDaGravacao = 'sem-resposta';
      try {
        resposta = await definirOuTrocarSenha(senha, pedeAtual ? atual : undefined);
      } catch (excecao) {
        // O que não for do Next é a conexão que caiu.
        unstable_rethrow(excecao);
      }
      // Junto com a página nova, para o texto de antes não reaparecer no meio.
      iniciar(() => {
        setGravando(false);
        if (resposta === 'falha' || resposta === 'sem-resposta') {
          if (resposta === 'sem-resposta') setSemConfirmacao(true);
          return setFalhou(true);
        }
        if (resposta === 'atual-recusada') {
          setAtual('');
          setRecusada(true);
          return campoAtual.current?.focus();
        }
        limpar();
        if (resposta === 'confirmar-identidade') return setConfirmar(true);
        setSemConfirmacao(false);
        setGravada(temSenha ? 'trocada' : 'definida');
        fechar();
      });
    });
  }

  /** A senha digitada não sobrevive ao formulário, e recarregar a página não o reabre. */
  function limpar() {
    setSenha('');
    setAtual('');
    setErro(undefined);
    setErroDaAtual(undefined);
    setRecusada(false);
    setFalhou(false);
    setVoltouDoGoogle(false);
    window.history.replaceState(null, '', PERFIL);
  }

  if (!aberta) {
    return (
      <Secao titulo="Senha">
        {gravada && (
          <div className="mb-4 max-w-formulario">
            <Comunicado tipo="confirmacao" titulo={`Senha ${gravada}`} focar>
              <p>Os outros aparelhos foram desconectados. Neste, você continua na conta.</p>
            </Comunicado>
          </div>
        )}
        <p className="text-pretty">
          {temSenha
            ? 'Você pode entrar com o Google ou com o seu e-mail e a senha.'
            : 'Você entra com o Google e não tem senha. Definir uma é opcional, e serve para entrar onde você não usa o Google.'}
        </p>
        <div className="mt-4">
          <BotaoDeAcao
            ref={botaoDeAbrir}
            variante="secundario"
            bloqueado={ocupado}
            onClick={() => {
              limpar();
              setGravada(undefined);
              setConfirmar(precisaConfirmar);
              abrir();
            }}
          >
            {temSenha ? 'Trocar senha' : 'Definir senha'}
          </BotaoDeAcao>
        </div>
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
              Para {temSenha ? 'trocar a senha sem a atual' : 'definir a senha'}, entre com o Google de novo. Você volta
              para cá e tem 10 minutos para escolher a senha.
            </p>
            <p>
              {semConfirmacao ? 'Pode ser que a senha nova já tenha sido gravada.' : 'Nada foi alterado até agora.'}
            </p>
          </Comunicado>
          <BotaoDoGoogle href={urlDoGoogle} bloqueado={ocupado} aoMudarAndamento={abrindoOGoogle} />
          <Cancelar onClick={desistir} bloqueado={ocupado} />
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
            <p>Você tem 10 minutos para escolher a senha{temSenha && ', sem precisar da atual'}.</p>
          </Comunicado>
        )}
        {falhou && (
          <Comunicado
            tipo="erro"
            titulo={semConfirmacao ? 'Não recebemos a confirmação da sua senha' : 'Não foi possível salvar agora'}
          >
            <p>
              {semConfirmacao
                ? 'A falha é nossa ou da conexão, e pode ser que a senha nova tenha sido gravada assim mesmo.'
                : (temSenha ? 'A senha atual continua valendo.' : 'A sua conta continua sem senha.') +
                  ' A falha é nossa ou da conexão.'}{' '}
              Espere alguns segundos e tente de novo.
            </p>
          </Comunicado>
        )}
        {/* Diz ao gerenciador de senhas de qual conta é a senha. */}
        <input type="email" name="email" autoComplete="username" value={email} readOnly hidden />
        {pedeAtual && (
          <div className={recusada ? 'space-y-5' : 'space-y-3'}>
            {recusada && (
              <Comunicado tipo="erro" id="atual-recusada" titulo="A senha atual não foi aceita">
                <p>Há um limite de tentativas: depois de vários erros, é preciso esperar alguns minutos.</p>
                {semConfirmacao && (
                  <p>Se a troca anterior foi gravada, a senha atual agora é a nova que você escolheu.</p>
                )}
                <p>Se você não lembra a senha, entre com o Google e escolha outra.</p>
              </Comunicado>
            )}
            <Campo
              ref={campoAtual}
              id="senha-atual"
              name="senha-atual"
              rotulo="Senha atual"
              type="password"
              autoComplete="current-password"
              autoFocus
              value={atual}
              onChange={(evento) => setAtual(evento.target.value)}
              erro={erroDaAtual}
              erroEm={recusada ? 'atual-recusada' : undefined}
            />
            {recusada ? (
              <BotaoDoGoogle href={urlDoGoogle} tema="claro" bloqueado={ocupado} aoMudarAndamento={abrindoOGoogle} />
            ) : (
              <button
                type="button"
                aria-disabled={ocupado || undefined}
                onClick={() => {
                  if (!ocupado) setConfirmar(true);
                }}
                className="min-h-11 font-bold underline underline-offset-4 hover:decoration-2 aria-disabled:cursor-default aria-disabled:text-tinta-suave aria-disabled:no-underline"
              >
                Não lembro a senha atual
              </button>
            )}
          </div>
        )}
        <Campo
          ref={campo}
          id="senha-nova"
          name="senha-nova"
          rotulo="Senha nova"
          ajuda={`De ${SENHA_MINIMA} a ${SENHA_MAXIMA} caracteres. Pode ser uma frase, com espaços.`}
          type="password"
          autoComplete="new-password"
          autoFocus={!pedeAtual}
          value={senha}
          onChange={(evento) => setSenha(evento.target.value)}
          erro={erro}
        />
        <p id="consequencia-da-senha" className="text-pretty">
          Ao {temSenha ? 'trocar' : 'definir'} a senha, os outros aparelhos são desconectados. Neste, você continua na conta.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row sm:gap-5">
          <BotaoDeAcao
            type="submit"
            andamento={gravando && 'Salvando…'}
            bloqueado={ocupado}
            aria-describedby="consequencia-da-senha"
          >
            {falhou ? 'Tentar de novo' : temSenha ? 'Trocar senha' : 'Definir senha'}
          </BotaoDeAcao>
          <Cancelar onClick={desistir} bloqueado={ocupado} />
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
