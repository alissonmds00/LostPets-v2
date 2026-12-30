'use client';

import { normalizarCep } from '@lost-pets/contracts';
import Link from 'next/link';
import { Fragment, useEffect, useRef, useState } from 'react';
import { botao } from '@/anuncios/componentes/botao';
import { BotaoDeAcao } from '@/identidade/componentes/botao-de-acao';
import { Campo } from '@/identidade/componentes/campo';
import { Comunicado } from '@/identidade/componentes/comunicado';
import { mascararCep } from '../mascara-do-cep';
import { oQueSePerdeAoSair } from '../regras';
import { consultarCep } from '../servicos/cep';
import type { ResultadoDoCep, SemAcesso } from '../tipos';
import { LINK_DE_TEXTO } from './estilos';

interface Props {
  /** O que já foi entregue por `onEncontrar`: ir a outro passo e voltar não o perde. */
  encontrado?: ResultadoDoCep;
  onEncontrar: (resultado: ResultadoDoCep) => void;
  onTrocar: () => void;
  /** Quem não sabe o CEP, ou não o achou, escolhe a cidade (CA-56). */
  onSemCep: () => void;
  editando: boolean;
  /** Para onde vai quem perdeu a sessão ou não aceitou os termos atuais. */
  enderecos: { entrar: string; termos: string };
}

type Situacao = 'digitando' | 'invalido' | 'consultando' | 'nao-encontrado' | 'limite' | SemAcesso | 'falha';

/** O caminho para Entrar ou para os termos, quando a consulta é recusada. */
export function AvisoSemAcesso(props: {
  motivo: SemAcesso;
  /** A frase sobre o que deixou de ser feito. */
  oQueFaltou: string;
  editando: boolean;
  enderecos: { entrar: string; termos: string };
}) {
  const { motivo, oQueFaltou, editando, enderecos } = props;
  const semSessao = motivo === 'sessao-vencida';
  return (
    <>
      <Comunicado tipo="informacao" titulo={semSessao ? 'A sua sessão terminou' : 'Falta aceitar os termos'} focar>
        <p>
          {oQueFaltou}{' '}
          {semSessao ? 'Entre de novo e você volta para cá.' : 'Aceite a versão atual e você volta para cá.'}
        </p>
        <p>{oQueSePerdeAoSair(editando)}</p>
      </Comunicado>
      <Link
        href={semSessao ? enderecos.entrar : enderecos.termos}
        className={`${botao.principal} w-full sm:w-auto sm:min-w-52`}
      >
        {semSessao ? 'Entrar de novo' : 'Ler e aceitar os termos'}
      </Link>
    </>
  );
}

/** A consulta parte sozinha ao completar os 8 dígitos (CA-54, CA-62). */
export function CepDoLugar({ encontrado, onEncontrar, onTrocar, onSemCep, editando, enderecos }: Props) {
  const [texto, setTexto] = useState('');
  const [situacao, setSituacao] = useState<Situacao>('digitando');
  const [trocando, setTrocando] = useState(false);
  /** Só vale a resposta da última consulta, e só com o campo ainda na tela. */
  const ultima = useRef(0);
  useEffect(() => () => void ultima.current++, []);

  async function consultar(cep: string) {
    const esta = ++ultima.current;
    setSituacao('consultando');
    const resposta = await consultarCep(cep).catch(() => 'falha' as const);
    if (esta !== ultima.current) return;
    if (typeof resposta === 'string') return setSituacao(resposta);
    setTexto('');
    setSituacao('digitando');
    onEncontrar({ cep, ...resposta });
  }

  function escrever(novo: string) {
    const mascarado = mascararCep(novo);
    // Um nono dígito não muda nada.
    if (mascarado === texto) return;
    setTexto(mascarado);
    const cep = normalizarCep(mascarado);
    if (cep) return void consultar(cep);
    ultima.current++;
    setSituacao('digitando');
  }

  /** Enter: o passo ainda não tem o que continuar. */
  function confirmar() {
    const cep = normalizarCep(texto);
    if (!cep) setSituacao('invalido');
    else if (situacao !== 'consultando') void consultar(cep);
  }

  if (encontrado) {
    return (
      <div className="space-y-3">
        <Comunicado tipo="confirmacao" titulo={`Endereço do CEP ${mascararCep(encontrado.cep)}`} focar>
          <p className="wrap-anywhere">
            {(['rua', 'bairro'] as const).map(
              (parte) =>
                encontrado[parte] && (
                  <Fragment key={parte}>
                    {encontrado[parte]}
                    <span className="sr-only">, </span>
                    <br />
                  </Fragment>
                ),
            )}
            <strong className="font-bold">
              {encontrado.cidade}–{encontrado.uf}
            </strong>
          </p>
          {encontrado.rua && (
            <p className="text-tinta-suave">A rua só serve para você conferir: ela não aparece no anúncio.</p>
          )}
          {!encontrado.rua && !encontrado.bairro && (
            <p>Não temos a rua e o bairro deste CEP. Escreva o bairro logo abaixo.</p>
          )}
        </Comunicado>
        {encontrado.origem === 'cidade' && (
          <Comunicado tipo="informacao" titulo={`O ponto do anúncio ficará no centro de ${encontrado.cidade}`}>
            <p>Este CEP é mais novo que a nossa tabela. Quem buscar perto do lugar pode não encontrar o anúncio.</p>
          </Comunicado>
        )}
        <button
          type="button"
          onClick={() => {
            setTrocando(true);
            onTrocar();
          }}
          className={LINK_DE_TEXTO}
        >
          Trocar o CEP
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Campo
        id="cep"
        rotulo="CEP do lugar"
        ajuda="8 números, como 13015-100. O CEP não fica guardado."
        erro={situacao === 'invalido' ? 'O CEP tem 8 números. Confira o que falta.' : undefined}
        inputMode="numeric"
        autoComplete="postal-code"
        autoFocus={trocando}
        value={texto}
        aria-busy={situacao === 'consultando' || undefined}
        onChange={(evento) => escrever(evento.target.value)}
        onKeyDown={(evento) => {
          if (evento.key !== 'Enter') return;
          evento.preventDefault();
          confirmar();
        }}
        onBlur={() => texto && !normalizarCep(texto) && setSituacao('invalido')}
      />
      {/* Sempre na página: uma região que já nasce com texto nem sempre é lida. */}
      <span role="status" className="sr-only">
        {situacao === 'consultando' && 'Buscando o CEP…'}
      </span>
      {situacao === 'consultando' && (
        <p
          aria-hidden
          className="relative flex h-12 items-center overflow-hidden rounded-controle bg-superficie px-3 font-bold text-tinta-suave"
        >
          Buscando o CEP…
          <span className="trilho-andamento absolute inset-x-0 bottom-0 h-1" />
        </p>
      )}
      {situacao === 'nao-encontrado' && (
        <Comunicado tipo="erro" titulo="Não encontramos este CEP">
          <p>Confira os números. Se estiverem certos, escolha a cidade: o ponto do anúncio ficará no centro dela.</p>
        </Comunicado>
      )}
      {situacao === 'limite' && (
        <Comunicado tipo="erro" titulo="Você consultou muitos CEPs seguidos">
          <p>Aguarde alguns minutos e tente de novo, ou escolha a cidade.</p>
        </Comunicado>
      )}
      {(situacao === 'sessao-vencida' || situacao === 'falta-aceite') && (
        <AvisoSemAcesso
          motivo={situacao}
          oQueFaltou="O CEP não foi consultado."
          editando={editando}
          enderecos={enderecos}
        />
      )}
      {situacao === 'falha' && (
        <>
          <Comunicado tipo="erro" titulo="Não conseguimos consultar o CEP">
            <p>Pode ser a sua conexão ou uma falha nossa. O que você digitou continua aqui.</p>
          </Comunicado>
          <BotaoDeAcao variante="secundario" onClick={confirmar}>
            Tentar de novo
          </BotaoDeAcao>
        </>
      )}
      {/* Sem tirar o foco do campo: o erro do CEP incompleto empurraria o alvo antes do clique. */}
      <div onPointerDown={(evento) => evento.preventDefault()}>
        {situacao === 'nao-encontrado' || situacao === 'limite' ? (
          <BotaoDeAcao variante="secundario" onClick={onSemCep}>
            Escolher a cidade
          </BotaoDeAcao>
        ) : (
          <button type="button" onClick={onSemCep} className={LINK_DE_TEXTO}>
            Não sei o CEP
          </button>
        )}
      </div>
    </div>
  );
}
