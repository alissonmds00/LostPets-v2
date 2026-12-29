'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { RAIZ, urlDoAnuncio } from '@/anuncios/rotas';
import { ENTRAR, TERMOS, urlComOrigem } from '@/identidade/rotas';
import { apagarRascunho, errosDoQueVoltou, guardarRascunho, lerRascunho, type RascunhoGuardado } from '../rascunho';
import { marcarRecemGravado } from '../recem-gravado';
import { hojeEmBrasilia, rascunhoInicial } from '../regras';
import { PUBLICAR } from '../rotas';
import { enviar } from '../servicos/envio';
import { FormularioDePublicacao } from './formulario-de-publicacao';

interface Props {
  nomeDaConta: string;
  /** De quem é o rascunho desta aba. */
  marca: string;
  agora: Date;
  tamanhoMaximoDaFoto: number;
}

/**
 * O formulário ligado ao aparelho e à API. O servidor não conhece o rascunho da aba: o formulário só é montado no
 * navegador, para não aparecer vazio e depois trocar.
 */
export function Publicar(props: Props) {
  const noNavegador = useSyncExternalStore(semAvisos, () => true, () => false);
  if (!noNavegador) {
    return (
      <p role="status" className="margem-pagina min-h-dvh py-5">
        Abrindo o formulário…
      </p>
    );
  }
  return <PublicarNoNavegador {...props} />;
}

const semAvisos = () => () => {};

/** O formulário já abriu neste documento: o que abre depois vem da navegação dentro do site. */
let jaAbriu = false;

/** A recarga desta página, e não a de outra de onde a pessoa veio navegando. */
function acabouDeRecarregar(): boolean {
  const [navegacao] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
  return !jaAbriu && navegacao?.type === 'reload' && new URL(navegacao.name).pathname === PUBLICAR;
}

function PublicarNoNavegador({ nomeDaConta, marca, agora, tamanhoMaximoDaFoto }: Props) {
  const router = useRouter();
  const [{ inicial, retomada }] = useState(() => abrir(marca, nomeDaConta, agora));
  const guardar = useCallback((rascunho: RascunhoGuardado) => guardarRascunho(marca, rascunho), [marca]);
  useEffect(() => {
    jaAbriu = true;
  }, []);
  return (
    <FormularioDePublicacao
      inicial={inicial}
      passoInicial="tipo"
      retomada={retomada}
      guardar={guardar}
      agora={agora}
      enviar={enviar}
      tamanhoMaximoDaFoto={tamanhoMaximoDaFoto}
      enderecos={{
        lista: RAIZ,
        entrar: `${urlComOrigem(ENTRAR, PUBLICAR)}&aviso=sessao-vencida`,
        termos: urlComOrigem(TERMOS, PUBLICAR),
      }}
      aoGravar={(id) => {
        apagarRascunho();
        marcarRecemGravado(id, 'publicado');
        router.push(urlDoAnuncio(id));
      }}
    />
  );
}

/** Com o rascunho desta conta, se houver; sem ele, vazio. */
function abrir(marca: string, nomeDaConta: string, agora: Date) {
  const vazio = rascunhoInicial(nomeDaConta, agora);
  const guardado = lerRascunho(marca, vazio);
  if (!guardado) return { inicial: { rascunho: vazio }, retomada: undefined };
  const { rascunho, passo, chave, semResposta, enviado, cidadeAutomatica, lugarDoCep } = guardado;
  return {
    inicial: {
      rascunho,
      lugarDoCep,
      ...(cidadeAutomatica && { cidadeAutomatica: { uf: rascunho.uf, cidade: rascunho.cidade } }),
      erros: errosDoQueVoltou(rascunho, hojeEmBrasilia(agora)),
      retomado: acabouDeRecarregar() ? ('recarga' as const) : ('volta' as const),
    },
    retomada: { passo, chave, semResposta, enviado },
  };
}
