'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Recado } from '@/anuncios/componentes/recado';
import { BotaoDeAcao } from '@/identidade/componentes/botao-de-acao';
import { BotaoDoGoogle } from '../componentes/botao-do-google';
import { Campo } from '../componentes/campo';
import { Comunicado } from '@/identidade/componentes/comunicado';
import { Moldura } from '../componentes/moldura';
import { MARINA, MARINA_COM_SENHA, NOME_LONGO, SENHA_QUE_FALHA } from '../dados';
import { erroDaSenhaNova, erroDoNome } from '../regras';
import { urlDeEntrar, urlDoPerfil, type EstadoDoPerfil } from '../rotas';
import { simularEspera } from '../simulacao';
import type { Conta } from '../tipos';

/** Uma edição por vez: abrir uma fecha a outra. */
type Edicao = 'nome' | 'senha' | null;

const COM_SENHA: EstadoDoPerfil[] = [
  'com-senha',
  'senha-definida',
  'trocar-senha',
  'senha-atual-errada',
  'trocar-identidade',
  'trocar-apos-google',
  'senha-trocada',
];
const EDITANDO_NOME: EstadoDoPerfil[] = ['editar-nome', 'nome-curto', 'nome-comprido', 'nome-gravando', 'nome-falhou'];
const EDITANDO_SENHA: EstadoDoPerfil[] = [
  'definir-senha',
  'senha-curta',
  'senha-comprida',
  'senha-gravando',
  'senha-falhou',
  'definir-identidade',
  'definir-apos-google',
  'trocar-senha',
  'senha-atual-errada',
  'trocar-identidade',
  'trocar-apos-google',
];

export function TelaPerfil({ estado }: { estado: EstadoDoPerfil }) {
  const [conta, setConta] = useState<Conta>(
    estado === 'nome-longo'
      ? NOME_LONGO
      : estado === 'nome-alterado'
        ? { ...MARINA, nome: 'Marina Azevedo Lima' }
        : COM_SENHA.includes(estado)
          ? MARINA_COM_SENHA
          : MARINA,
  );
  const [edicao, setEdicao] = useState<Edicao>(
    EDITANDO_NOME.includes(estado) ? 'nome' : EDITANDO_SENHA.includes(estado) ? 'senha' : null,
  );

  if (estado === 'nao-carregou') return <PerfilNaoCarregou />;

  return (
    <Moldura conta={conta}>
      <div className="margem-pagina pt-5 lg:pt-14">
        <h1 className="letra-cartaz text-titulo lg:text-titulo-grande">Perfil</h1>
        <div className="mt-6 border-t-2 border-tinta lg:mt-10">
          <SecaoDoNome
            estado={estado}
            conta={conta}
            aberta={edicao === 'nome'}
            abrir={() => setEdicao('nome')}
            fechar={() => setEdicao(null)}
            aoGravar={(nome) => setConta({ ...conta, nome })}
          />
          <Secao titulo="E-mail">
            <p className="font-semibold">{conta.email}</p>
            <p className="mt-1 text-pretty text-tinta-suave">
              Vem da sua conta do Google e não é alterado aqui. Ele só aparece para você.
            </p>
          </Secao>
          <SecaoDaSenha
            estado={estado}
            conta={conta}
            aberta={edicao === 'senha'}
            abrir={() => setEdicao('senha')}
            fechar={() => setEdicao(null)}
            aoGravar={() => setConta({ ...conta, temSenha: true })}
          />
          <SecaoDeSaida estado={estado} />
        </div>
      </div>
    </Moldura>
  );
}

function PerfilNaoCarregou() {
  return (
    <Moldura>
      <div className="margem-pagina">
        <Recado
          titulo="Não foi possível abrir o Perfil agora"
          texto="Pode ser a sua conexão ou uma falha nossa. Espere alguns segundos e tente de novo."
          acao={<BotaoDeAcao onClick={() => window.location.assign(urlDoPerfil())}>Tentar de novo</BotaoDeAcao>}
        />
      </div>
    </Moldura>
  );
}

/** Título à esquerda e conteúdo à direita, como nos dados do anúncio. No celular, empilhados. */
function Secao({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section className="grid gap-x-16 gap-y-2 border-b border-linha py-6 lg:grid-cols-[16rem_minmax(0,1fr)] lg:py-8">
      <h2 className="text-titulo-cartao font-bold">{titulo}</h2>
      <div className="max-w-texto min-w-0">{children}</div>
    </section>
  );
}

interface PropsDaEdicao {
  estado: EstadoDoPerfil;
  conta: Conta;
  aberta: boolean;
  abrir: () => void;
  fechar: () => void;
}

/** Devolve o foco ao botão que abriu a edição quando ela é cancelada. */
function useVoltaDoFoco(aberta: boolean) {
  const botaoDeAbrir = useRef<HTMLButtonElement>(null);
  const cancelou = useRef(false);
  useEffect(() => {
    if (!aberta && cancelou.current) {
      cancelou.current = false;
      botaoDeAbrir.current?.focus();
    }
  }, [aberta]);
  return { botaoDeAbrir, cancelou };
}

const NOME_INICIAL: Partial<Record<EstadoDoPerfil, string>> = {
  'nome-curto': 'M',
  'nome-comprido': 'Marina Azevedo de Albuquerque Vasconcelos dos Santos Brandão Filha',
  'nome-gravando': 'Marina Azevedo Lima',
  'nome-falhou': 'Marina Azevedo Lima',
};

function SecaoDoNome({ estado, conta, aberta, abrir, fechar, aoGravar }: PropsDaEdicao & { aoGravar: (nome: string) => void }) {
  const [nome, setNome] = useState(NOME_INICIAL[estado] ?? conta.nome);
  const [erro, setErro] = useState(
    estado === 'nome-curto' || estado === 'nome-comprido' ? erroDoNome(NOME_INICIAL[estado] ?? '') : undefined,
  );
  const [gravando, setGravando] = useState(estado === 'nome-gravando');
  const [falhou, setFalhou] = useState(estado === 'nome-falhou');
  const [alterado, setAlterado] = useState(estado === 'nome-alterado');
  const campo = useRef<HTMLInputElement>(null);
  const { botaoDeAbrir, cancelou } = useVoltaDoFoco(aberta);

  async function gravar(evento: FormEvent) {
    evento.preventDefault();
    if (gravando) return;
    const problema = erroDoNome(nome);
    setErro(problema);
    setFalhou(false);
    if (problema) return campo.current?.focus();
    setGravando(true);
    await simularEspera();
    setGravando(false);
    setAlterado(true);
    aoGravar(nome.trim());
    fechar();
  }

  return (
    <Secao titulo="Nome">
      {aberta ? (
        <form noValidate onSubmit={gravar} className="max-w-formulario space-y-5">
          {falhou && <NaoGravou>O seu nome continua sendo {conta.nome}.</NaoGravou>}
          <Campo
            ref={campo}
            id="nome"
            name="nome"
            rotulo="Seu nome"
            ajuda="De 2 a 60 caracteres. O primeiro nome aparece no cabeçalho."
            autoComplete="name"
            autoFocus
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            erro={erro}
          />
          <Acoes
            gravar={falhou ? 'Tentar de novo' : 'Salvar nome'}
            gravando={gravando}
            cancelar={() => {
              cancelou.current = true;
              setNome(conta.nome);
              setErro(undefined);
              setFalhou(false);
              fechar();
            }}
          />
        </form>
      ) : (
        <>
          {alterado && (
            <div className="mb-4 max-w-formulario">
              <Comunicado tipo="confirmacao" titulo="Nome alterado" focar={estado !== 'nome-alterado'} />
            </div>
          )}
          <p className="font-semibold">{conta.nome}</p>
          <div className="mt-4">
            <BotaoDeAcao
              ref={botaoDeAbrir}
              variante="secundario"
              onClick={() => {
                setNome(conta.nome);
                setAlterado(false);
                abrir();
              }}
            >
              Alterar nome
            </BotaoDeAcao>
          </div>
        </>
      )}
    </Secao>
  );
}

const SENHA_INICIAL: Partial<Record<EstadoDoPerfil, string>> = {
  'senha-curta': 'guarda-roup',
  'senha-comprida': 'cadeira azul na varanda '.repeat(6).slice(0, 129),
  'senha-gravando': 'cadeira azul na varanda',
  'senha-falhou': 'cadeira azul na varanda',
  'senha-atual-errada': 'cadeira azul na varanda',
};

function SecaoDaSenha({ estado, conta, aberta, abrir, fechar, aoGravar }: PropsDaEdicao & { aoGravar: () => void }) {
  const router = useRouter();
  const voltouDoGoogle = estado === 'definir-apos-google' || estado === 'trocar-apos-google';
  const pedeAtual = conta.temSenha && !voltouDoGoogle;

  const [atual, setAtual] = useState('');
  const [nova, setNova] = useState(SENHA_INICIAL[estado] ?? '');
  const [erros, setErros] = useState<{ atual?: string; nova?: string }>(
    estado === 'senha-curta' || estado === 'senha-comprida' ? { nova: erroDaSenhaNova(SENHA_INICIAL[estado] ?? '') } : {},
  );
  const [recusada, setRecusada] = useState(estado === 'senha-atual-errada');
  const [identidade, setIdentidade] = useState(estado === 'definir-identidade' || estado === 'trocar-identidade');
  const [andamento, setAndamento] = useState<'gravar' | 'google' | null>(estado === 'senha-gravando' ? 'gravar' : null);
  const [falhou, setFalhou] = useState(estado === 'senha-falhou');
  const [gravada, setGravada] = useState<'definida' | 'trocada' | null>(
    estado === 'senha-definida' ? 'definida' : estado === 'senha-trocada' ? 'trocada' : null,
  );
  const campoAtual = useRef<HTMLInputElement>(null);
  const campoNova = useRef<HTMLInputElement>(null);
  const { botaoDeAbrir, cancelou } = useVoltaDoFoco(aberta);

  function limpar() {
    setAtual('');
    setNova('');
    setErros({});
    setRecusada(false);
    setIdentidade(false);
    setFalhou(false);
  }

  function cancelar() {
    cancelou.current = true;
    limpar();
    fechar();
  }

  async function confirmarComGoogle() {
    setAndamento('google');
    await simularEspera();
    router.push(urlDoPerfil(conta.temSenha ? 'trocar-apos-google' : 'definir-apos-google'));
  }

  async function gravar(evento: FormEvent) {
    evento.preventDefault();
    if (andamento) return;
    const novos = { atual: pedeAtual && !atual ? 'Escreva a senha atual.' : undefined, nova: erroDaSenhaNova(nova) };
    setErros(novos);
    setRecusada(false);
    setFalhou(false);
    if (novos.atual) return campoAtual.current?.focus();
    if (novos.nova) return campoNova.current?.focus();
    setAndamento('gravar');
    await simularEspera();
    setAndamento(null);
    if (pedeAtual && atual === SENHA_QUE_FALHA) {
      setAtual('');
      setRecusada(true);
      return campoAtual.current?.focus();
    }
    setGravada(conta.temSenha ? 'trocada' : 'definida');
    limpar();
    aoGravar();
    fechar();
  }

  if (!aberta) {
    return (
      <Secao titulo="Senha">
        {gravada && (
          <div className="mb-4 max-w-formulario">
            <Comunicado tipo="confirmacao" titulo={`Senha ${gravada}`} focar={estado !== 'senha-definida' && estado !== 'senha-trocada'}>
              <p>Os outros aparelhos foram desconectados. Neste, você continua na conta.</p>
            </Comunicado>
          </div>
        )}
        <p className="text-pretty">
          {conta.temSenha
            ? 'Você pode entrar com o Google ou com o seu e-mail e a senha.'
            : 'Você entra com o Google e não tem senha. Definir uma é opcional, e serve para entrar onde você não usa o Google.'}
        </p>
        <div className="mt-4">
          <BotaoDeAcao
            ref={botaoDeAbrir}
            variante="secundario"
            onClick={() => {
              setGravada(null);
              abrir();
            }}
          >
            {conta.temSenha ? 'Trocar senha' : 'Definir senha'}
          </BotaoDeAcao>
        </div>
      </Secao>
    );
  }

  if (identidade) {
    return (
      <Secao titulo="Senha">
        <div className="max-w-formulario space-y-5">
          <Comunicado tipo="informacao" titulo="Confirme que é você" focar>
            <p>
              Para {conta.temSenha ? 'trocar a senha sem a atual' : 'definir a senha'}, entre com o Google de novo. Você volta para cá e
              tem 10 minutos para escolher a senha.
            </p>
            <p>Nada foi alterado até agora.</p>
          </Comunicado>
          <BotaoDoGoogle onClick={confirmarComGoogle} andamento={andamento === 'google'} />
          <Cancelar onClick={cancelar} bloqueado={andamento === 'google'} />
        </div>
      </Secao>
    );
  }

  return (
    <Secao titulo="Senha">
      <form noValidate onSubmit={gravar} className="max-w-formulario space-y-5">
        {voltouDoGoogle && (
          <Comunicado tipo="confirmacao" titulo="Confirmamos que é você">
            <p>Você tem 10 minutos para escolher a senha{conta.temSenha && ', sem precisar da atual'}.</p>
          </Comunicado>
        )}
        {falhou && (
          <NaoGravou>{conta.temSenha ? 'A senha atual continua valendo.' : 'A sua conta continua sem senha.'}</NaoGravou>
        )}
        {/* Diz ao gerenciador de senhas de qual conta é a senha. */}
        <input type="email" name="email" autoComplete="username" value={conta.email} readOnly hidden />
        {pedeAtual && (
          <div className={recusada ? 'space-y-5' : 'space-y-3'}>
            {recusada && (
              <Comunicado tipo="erro" id="atual-recusada" titulo="A senha atual não foi aceita">
                <p>Há um limite de tentativas: depois de vários erros, é preciso esperar alguns minutos.</p>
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
              onChange={(e) => setAtual(e.target.value)}
              erro={erros.atual}
              erroEm={recusada ? 'atual-recusada' : undefined}
            />
            {recusada ? (
              <BotaoDoGoogle
                tema="claro"
                onClick={confirmarComGoogle}
                andamento={andamento === 'google'}
                bloqueado={andamento === 'gravar'}
              />
            ) : (
              <button
                type="button"
                onClick={() => setIdentidade(true)}
                className="min-h-11 font-bold underline underline-offset-4 hover:decoration-2"
              >
                Não lembro a senha atual
              </button>
            )}
          </div>
        )}
        <Campo
          ref={campoNova}
          id="senha-nova"
          name="senha-nova"
          rotulo="Senha nova"
          ajuda="De 12 a 128 caracteres. Pode ser uma frase, com espaços."
          type="password"
          autoComplete="new-password"
          autoFocus={!pedeAtual}
          value={nova}
          onChange={(e) => setNova(e.target.value)}
          erro={erros.nova}
        />
        <p className="text-pretty">
          Ao {conta.temSenha ? 'trocar' : 'definir'} a senha, os outros aparelhos são desconectados. Neste, você continua na conta.
        </p>
        <Acoes
          gravar={falhou ? 'Tentar de novo' : conta.temSenha ? 'Trocar senha' : 'Definir senha'}
          gravando={andamento === 'gravar'}
          bloqueado={andamento === 'google'}
          cancelar={cancelar}
        />
      </form>
    </Secao>
  );
}

type Saida = 'daqui' | 'de-todos';

function SecaoDeSaida({ estado }: { estado: EstadoDoPerfil }) {
  const router = useRouter();
  const [andamento, setAndamento] = useState<Saida | null>(estado === 'saindo-de-todos' ? 'de-todos' : null);
  const [falha, setFalha] = useState<Saida | null>(estado === 'saida-falhou' ? 'de-todos' : null);

  async function sair(saida: Saida) {
    setFalha(null);
    setAndamento(saida);
    await simularEspera();
    router.push(urlDeEntrar(saida === 'daqui' ? 'saiu' : 'saiu-de-todos'));
  }

  return (
    <Secao titulo="Sair da conta">
      <p>Ao sair daqui, a conta continua aberta nos outros aparelhos.</p>
      <div className="mt-4">
        <BotaoDeAcao
          variante="secundario"
          onClick={() => sair('daqui')}
          andamento={andamento === 'daqui' && 'Saindo…'}
          bloqueado={andamento === 'de-todos'}
        >
          {falha === 'daqui' ? 'Tentar de novo' : 'Sair'}
        </BotaoDeAcao>
      </div>
      <p id="saida-de-todos" className="mt-7 text-pretty">
        Perdeu um aparelho ou deixou a conta aberta em outro? Saia de todos de uma vez, inclusive deste.
      </p>
      <div className="mt-4 space-y-4">
        {falha === 'de-todos' && (
          <div className="max-w-formulario">
            <Comunicado tipo="erro" titulo="Não foi possível sair agora">
              <p>A sua conta continua aberta em todos os aparelhos. Espere alguns segundos e tente de novo.</p>
            </Comunicado>
          </div>
        )}
        <BotaoDeAcao
          variante="secundario"
          onClick={() => sair('de-todos')}
          andamento={andamento === 'de-todos' && 'Saindo de todos…'}
          bloqueado={andamento === 'daqui'}
          aria-describedby="saida-de-todos"
        >
          {falha === 'de-todos' ? 'Tentar de novo' : 'Sair de todos os aparelhos'}
        </BotaoDeAcao>
      </div>
    </Secao>
  );
}

function NaoGravou({ children }: { children: ReactNode }) {
  return (
    <Comunicado tipo="erro" titulo="Não foi possível salvar agora">
      <p>{children} A falha é nossa ou da conexão. Espere alguns segundos e tente de novo.</p>
    </Comunicado>
  );
}

function Acoes({
  gravar,
  gravando,
  bloqueado,
  cancelar,
}: {
  gravar: string;
  gravando: boolean;
  bloqueado?: boolean;
  cancelar: () => void;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:gap-5">
      <BotaoDeAcao type="submit" andamento={gravando && 'Salvando…'} bloqueado={bloqueado}>
        {gravar}
      </BotaoDeAcao>
      <Cancelar onClick={cancelar} bloqueado={gravando || bloqueado} />
    </div>
  );
}

function Cancelar({ onClick, bloqueado }: { onClick: () => void; bloqueado?: boolean }) {
  return (
    <button
      type="button"
      aria-disabled={bloqueado || undefined}
      onClick={() => {
        if (!bloqueado) onClick();
      }}
      className="min-h-12 w-full px-2 font-bold sm:w-auto underline underline-offset-4 hover:decoration-2 aria-disabled:cursor-default aria-disabled:text-tinta-suave aria-disabled:no-underline"
    >
      Cancelar
    </button>
  );
}
