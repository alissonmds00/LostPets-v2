import type { ProprioAnuncio } from '@lost-pets/contracts';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { botao } from '@/anuncios/componentes/botao';
import { Moldura } from '@/anuncios/componentes/moldura';
import { Recado } from '@/anuncios/componentes/recado';
import { TentarDeNovo } from '@/anuncios/componentes/tentar-de-novo';
import { RAIZ, urlDoAnuncio } from '@/anuncios/rotas';
import { urlDeEditar } from '../rotas';
import { Editar } from './editar';

export function TelaEditar(props: { anuncio: ProprioAnuncio; tamanhoMaximoDaFoto: number }) {
  return (
    <Moldura semPublicar>
      <Editar {...props} agora={new Date()} />
    </Moldura>
  );
}

const ROTULO_DO_ESTADO: Record<ProprioAnuncio['estado'], string> = {
  ativo: 'Ativo',
  em_analise: 'Em análise',
  encerrado: 'Encerrado',
  expirado: 'Expirado',
  suspenso: 'Suspenso',
};

export function AnuncioForaDoAr({ estado }: Pick<ProprioAnuncio, 'estado'>) {
  return (
    <SemFormulario
      titulo="Este anúncio não pode mais ser alterado"
      texto={`Ele está ${ROTULO_DO_ESTADO[estado]}. Só dá para corrigir um anúncio enquanto ele está no ar ou em análise.`}
      acao={<Principal href={RAIZ}>Ver todos os anúncios</Principal>}
    />
  );
}

export function AnuncioDeOutraConta({ id }: { id: string }) {
  return (
    <SemFormulario
      titulo="Este anúncio é de outra conta"
      texto="Só quem publicou pode editar. Se ele é seu, entre com a conta que você usou para publicar."
      acao={<Principal href={urlDoAnuncio(id)}>Ver o anúncio</Principal>}
    />
  );
}

export function EdicaoNaoAbriu({ id }: { id: string }) {
  return (
    <SemFormulario
      titulo="Não foi possível abrir o seu anúncio agora"
      texto="Pode ser a sua conexão ou uma falha nossa. Ele não mudou. Espere alguns segundos e tente de novo."
      acao={<TentarDeNovo href={urlDeEditar(id)} />}
    />
  );
}

function SemFormulario(recado: { titulo: string; texto: string; acao: ReactNode }) {
  return (
    <Moldura semPublicar>
      <div className="margem-pagina">
        <Recado {...recado} />
      </div>
    </Moldura>
  );
}

function Principal({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className={`${botao.principal} w-full sm:w-auto sm:min-w-52`}>
      {children}
    </Link>
  );
}
