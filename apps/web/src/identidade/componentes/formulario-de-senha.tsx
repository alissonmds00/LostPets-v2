'use client';

import { emailValido } from '@lost-pets/contracts';
import { unstable_rethrow } from 'next/navigation';
import { useRef, useState, useTransition, type FormEvent } from 'react';
import { entrarComSenha } from '../acoes-de-entrada';
import { BotaoDeAcao } from './botao-de-acao';
import { Campo } from './campo';
import { Comunicado } from './comunicado';

interface Props {
  /** Para onde a pessoa volta; quem confere se é do site é a ação. */
  origem?: string;
  entrando: boolean;
  setEntrando: (entrando: boolean) => void;
  /** Outra ação da mesma tela está em curso. */
  bloqueado: boolean;
}

export function FormularioDeSenha({ origem, entrando, setEntrando, bloqueado }: Props) {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erros, setErros] = useState<{ email?: string; senha?: string }>({});
  const [falha, setFalha] = useState<'recusada' | 'falha' | null>(null);
  const [, iniciar] = useTransition();
  const campoEmail = useRef<HTMLInputElement>(null);
  const campoSenha = useRef<HTMLInputElement>(null);

  function entrar(evento: FormEvent) {
    evento.preventDefault();
    if (entrando || bloqueado) return;
    const novos = { email: erroDoEmail(email), senha: senha ? undefined : 'Escreva a sua senha.' };
    setErros(novos);
    setFalha(null);
    if (novos.email) return campoEmail.current?.focus();
    if (novos.senha) return campoSenha.current?.focus();
    setEntrando(true);
    // Na transição, o redirecionamento da ação chega a quem navega.
    iniciar(async () => {
      let resposta: 'recusada' | 'falha' = 'falha';
      try {
        resposta = await entrarComSenha(email, senha, origem);
      } catch (excecao) {
        // O que não for do Next é a conexão que caiu.
        unstable_rethrow(excecao);
      }
      setEntrando(false);
      setFalha(resposta);
      if (resposta === 'falha') return;
      setSenha('');
      campoSenha.current?.focus();
    });
  }

  const recusada = falha === 'recusada' ? 'senha-recusada' : undefined;

  return (
    // `post`: enviado antes de o JavaScript carregar, o formulário não leva a senha para a URL (CA-35).
    <form
      method="post"
      noValidate
      onSubmit={entrar}
      aria-labelledby="com-senha"
      className="mt-9 space-y-5 border-t-2 border-tinta pt-6"
    >
      <div>
        <h2 id="com-senha" className="text-titulo-cartao font-bold">
          Entrar com e-mail e senha
        </h2>
        <p className="mt-1 text-pretty text-tinta-suave">Só para quem já definiu uma senha no Perfil.</p>
      </div>
      {recusada && (
        <Comunicado tipo="erro" id={recusada} titulo="A senha não foi aceita">
          <p>
            Confira o e-mail e a senha. Há um limite de tentativas: depois de vários erros, é preciso esperar alguns
            minutos.
          </p>
          <p>Você também pode entrar com o Google.</p>
        </Comunicado>
      )}
      {falha === 'falha' && (
        <Comunicado tipo="erro" titulo="Não foi possível entrar agora">
          <p>A falha é nossa ou da conexão, e não da sua senha. Espere alguns segundos e tente de novo.</p>
        </Comunicado>
      )}
      <Campo
        ref={campoEmail}
        id="email"
        name="email"
        rotulo="E-mail"
        type="email"
        autoComplete="username"
        spellCheck={false}
        autoCapitalize="none"
        value={email}
        onChange={(evento) => setEmail(evento.target.value)}
        erro={erros.email}
        erroEm={recusada}
      />
      <Campo
        ref={campoSenha}
        id="senha"
        name="senha"
        rotulo="Senha"
        type="password"
        autoComplete="current-password"
        value={senha}
        onChange={(evento) => setSenha(evento.target.value)}
        erro={erros.senha}
        erroEm={recusada}
      />
      <div className="pt-1">
        <BotaoDeAcao type="submit" variante="secundario" andamento={entrando && 'Entrando…'} bloqueado={bloqueado}>
          {falha === 'falha' ? 'Tentar de novo' : 'Entrar com a senha'}
        </BotaoDeAcao>
      </div>
      <p className="text-pretty text-tinta-suave">Esqueceu a senha? Entre com o Google e escolha outra no Perfil.</p>
    </form>
  );
}

function erroDoEmail(email: string): string | undefined {
  if (!email.trim()) return 'Escreva o seu e-mail.';
  if (!emailValido(email)) return 'Confira o e-mail. Ele deve ser como nome@exemplo.com.';
}
