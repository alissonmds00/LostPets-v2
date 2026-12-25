import Link from 'next/link';
import { botao } from '@/anuncios/componentes/botao';
import { Recado } from '@/anuncios/componentes/recado';
import { LimiteAtingido } from '../../componentes/limite-atingido';
import { proximaVaga } from '../cenarios';
import { MARINA } from '../dados';
import { urlDaLista, urlDeEditar, urlDePublicar, urlDoAnuncio } from '../rotas';
import { Moldura } from './moldura';

const principal = (href: string, texto: string) => (
  <Link href={href} className={`${botao.principal} w-full sm:w-auto sm:min-w-52`}>
    {texto}
  </Link>
);

const RECADOS = {
  'nao-abriu': {
    titulo: 'Não foi possível abrir o formulário agora',
    texto: 'Pode ser a sua conexão ou uma falha nossa. Espere alguns segundos e tente de novo.',
    acao: principal(urlDePublicar(), 'Tentar de novo'),
  },
  'edicao-nao-abriu': {
    titulo: 'Não foi possível abrir o seu anúncio agora',
    texto: 'Pode ser a sua conexão ou uma falha nossa. Ele não mudou. Espere alguns segundos e tente de novo.',
    acao: principal(urlDeEditar(), 'Tentar de novo'),
  },
  encerrado: {
    titulo: 'Este anúncio não pode mais ser alterado',
    texto: 'Ele está Encerrado. Só dá para corrigir um anúncio enquanto ele está no ar ou em análise.',
    acao: principal(urlDaLista('usuario'), 'Ver todos os anúncios'),
  },
  'outra-conta': {
    titulo: 'Este anúncio é de outra conta',
    texto: 'Só quem publicou pode editar. Se ele é seu, entre com a conta que você usou para publicar.',
    acao: principal(urlDoAnuncio('outro-usuario'), 'Ver o anúncio'),
  },
};

/** O que aparece no lugar do formulário, antes de a pessoa preencher qualquer coisa. */
export function TelaSemFormulario({ motivo, agora }: { motivo: keyof typeof RECADOS | 'limite'; agora: Date }) {
  return (
    <Moldura conta={MARINA} semPublicar>
      <div className="margem-pagina">
        {motivo === 'limite' ? (
          <LimiteAtingido proximaVaga={proximaVaga(agora)} lista={urlDaLista('usuario')} />
        ) : (
          <Recado {...RECADOS[motivo]} />
        )}
      </div>
    </Moldura>
  );
}
