'use client';

import { useRouter } from 'next/navigation';
import { useRef, useState, type FormEvent } from 'react';
import { BotaoDeAcao } from '@/identidade/componentes/botao-de-acao';
import { BotaoDoGoogle } from '../componentes/botao-do-google';
import { Campo } from '../componentes/campo';
import { Comunicado } from '@/identidade/componentes/comunicado';
import type { TipoDeIcone } from '@/identidade/componentes/icone';
import { Moldura } from '../componentes/moldura';
import { PaginaEmDuasPartes } from '@/identidade/componentes/pagina-em-duas-partes';
import { MARINA, SENHA_QUE_FALHA } from '../dados';
import { erroDoEmail } from '../regras';
import { urlDoAnuncio, urlDosTermos, type EstadoDeEntrar } from '../rotas';
import { simularEspera } from '../simulacao';

/** O que a pessoa lê ao chegar aqui vinda do Google, de uma sessão encerrada ou de uma recusa. */
const CHEGADA: Partial<Record<EstadoDeEntrar, { tipo: TipoDeIcone; titulo: string; texto: string; tentarDeNovo?: boolean }>> = {
  cancelado: {
    tipo: 'informacao',
    titulo: 'Você cancelou o login com o Google',
    texto: 'Nada foi alterado. Você pode tentar de novo ou continuar vendo os anúncios sem entrar.',
    tentarDeNovo: true,
  },
  'google-falhou': {
    tipo: 'erro',
    titulo: 'O login com o Google não foi concluído',
    texto: 'O Google falhou ou demorou para responder. Espere alguns segundos e tente de novo.',
    tentarDeNovo: true,
  },
  'email-nao-verificado': {
    tipo: 'erro',
    titulo: 'Falta confirmar o e-mail da sua conta do Google',
    texto: 'Confirme o e-mail nas configurações da conta do Google e tente de novo, ou use outra conta.',
    tentarDeNovo: true,
  },
  'email-de-outra-conta': {
    tipo: 'erro',
    titulo: 'Use outra conta do Google',
    texto:
      'O e-mail desta já pertence a uma conta do Lost Pets, criada com outra conta do Google. Isso acontece quando um e-mail muda de dono. Por segurança, não juntamos as duas.',
  },
  'sessao-vencida': {
    tipo: 'informacao',
    titulo: 'A sua sessão terminou',
    texto: 'Entre de novo para continuar. Você volta para a página onde estava.',
  },
  saiu: { tipo: 'confirmacao', titulo: 'Você saiu deste aparelho', texto: 'Nos outros aparelhos, a sua conta continua aberta.' },
  'saiu-de-todos': {
    tipo: 'confirmacao',
    titulo: 'Você saiu de todos os aparelhos',
    texto: 'Para usar a conta de novo, entre em cada um deles.',
  },
  'conta-apagada': {
    tipo: 'confirmacao',
    titulo: 'A sua conta foi apagada',
    texto: 'Você não aceitou os termos. Os anúncios continuam abertos para consulta, sem conta.',
  },
  'recusou-versao-nova': {
    tipo: 'confirmacao',
    titulo: 'Você saiu, e a sua conta continua existindo',
    texto: 'Para usá-la de novo, entre e aceite a versão atual dos termos.',
  },
};

type Andamento = 'google' | 'senha' | null;
type Falha = 'recusada' | 'sistema' | null;

export function TelaEntrar({ estado }: { estado: EstadoDeEntrar }) {
  const router = useRouter();
  const chegada = CHEGADA[estado];
  const vazios = estado === 'campos-vazios';

  const [andamento, setAndamento] = useState<Andamento>(
    estado === 'abrindo-google' ? 'google' : estado === 'entrando' ? 'senha' : null,
  );
  const [falha, setFalha] = useState<Falha>(
    estado === 'senha-recusada' ? 'recusada' : estado === 'falha-do-sistema' ? 'sistema' : null,
  );
  const [email, setEmail] = useState(['entrando', 'senha-recusada', 'falha-do-sistema'].includes(estado) ? MARINA.email : '');
  const [senha, setSenha] = useState(['entrando', 'falha-do-sistema'].includes(estado) ? 'cadeira azul na varanda' : '');
  const [erros, setErros] = useState<{ email?: string; senha?: string }>(
    vazios ? { email: erroDoEmail(''), senha: 'Escreva a sua senha.' } : {},
  );
  const campoEmail = useRef<HTMLInputElement>(null);
  const campoSenha = useRef<HTMLInputElement>(null);

  async function entrarComGoogle() {
    setAndamento('google');
    await simularEspera();
    router.push(urlDosTermos());
  }

  async function entrarComSenha(evento: FormEvent) {
    evento.preventDefault();
    if (andamento) return;
    const novos = { email: erroDoEmail(email), senha: senha ? undefined : 'Escreva a sua senha.' };
    setErros(novos);
    setFalha(null);
    if (novos.email) return campoEmail.current?.focus();
    if (novos.senha) return campoSenha.current?.focus();

    setAndamento('senha');
    await simularEspera();
    if (senha !== SENHA_QUE_FALHA) return router.push(urlDoAnuncio('usuario'));
    setAndamento(null);
    setSenha('');
    setFalha('recusada');
    campoSenha.current?.focus();
  }

  const recusada = falha === 'recusada' ? 'senha-recusada' : undefined;

  return (
    <Moldura>
      <PaginaEmDuasPartes
        titulo="Entrar"
        introducao={<p>A sua conta é criada no primeiro login com o Google. Não há cadastro para preencher.</p>}
      >
        <div className="max-w-formulario">
          {chegada && (
            <div className="mb-6">
              <Comunicado tipo={chegada.tipo} titulo={chegada.titulo}>
                <p>{chegada.texto}</p>
              </Comunicado>
            </div>
          )}
          {chegada?.tentarDeNovo ? (
            <div className="grid">
              <BotaoDeAcao onClick={entrarComGoogle} andamento={andamento === 'google' && 'Abrindo o Google…'} bloqueado={andamento === 'senha'}>
                Tentar de novo
              </BotaoDeAcao>
            </div>
          ) : (
            <BotaoDoGoogle onClick={entrarComGoogle} andamento={andamento === 'google'} bloqueado={andamento === 'senha'} />
          )}

          <form noValidate onSubmit={entrarComSenha} aria-labelledby="com-senha" className="mt-9 space-y-5 border-t-2 border-tinta pt-6">
            <div>
              <h2 id="com-senha" className="text-titulo-cartao font-bold">
                Entrar com e-mail e senha
              </h2>
              <p className="mt-1 text-pretty text-tinta-suave">Só para quem já definiu uma senha no Perfil.</p>
            </div>
            {falha === 'recusada' && (
              <Comunicado tipo="erro" id="senha-recusada" titulo="A senha não foi aceita">
                <p>Confira o e-mail e a senha. Há um limite de tentativas: depois de vários erros, é preciso esperar alguns minutos.</p>
                <p>Você também pode entrar com o Google.</p>
              </Comunicado>
            )}
            {falha === 'sistema' && (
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
              onChange={(e) => setEmail(e.target.value)}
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
              onChange={(e) => setSenha(e.target.value)}
              erro={erros.senha}
              erroEm={recusada}
            />
            <div className="pt-1">
              <BotaoDeAcao type="submit" variante="secundario" andamento={andamento === 'senha' && 'Entrando…'} bloqueado={andamento === 'google'}>
                {falha === 'sistema' ? 'Tentar de novo' : 'Entrar com a senha'}
              </BotaoDeAcao>
            </div>
            <p className="text-pretty text-tinta-suave">Esqueceu a senha? Entre com o Google e escolha outra no Perfil.</p>
          </form>
        </div>
      </PaginaEmDuasPartes>
    </Moldura>
  );
}
