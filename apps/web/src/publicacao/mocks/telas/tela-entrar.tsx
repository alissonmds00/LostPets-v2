import { AVISOS, type Aviso } from '@/identidade/avisos';
import { BotaoDoGoogle } from '@/identidade/componentes/botao-do-google';
import { Comunicado } from '@/identidade/componentes/comunicado';
import { PaginaEmDuasPartes } from '@/identidade/componentes/pagina-em-duas-partes';
import { urlDePublicar, type EstadoDeEntrar } from '../rotas';
import { Moldura } from './moldura';

const AVISO: Record<EstadoDeEntrar, Aviso> = {
  'para-publicar': {
    tipo: 'informacao',
    titulo: 'Para publicar, entre na sua conta',
    texto: 'Depois de entrar, você vai direto para o formulário.',
  },
  'sessao-vencida': AVISOS['sessao-vencida'],
};

/** Entrar com o aviso novo. O formulário de senha já aprovado ficou de fora, e o botão só avança no protótipo. */
export function TelaEntrar({ estado }: { estado: EstadoDeEntrar }) {
  return (
    <Moldura semPublicar>
      <PaginaEmDuasPartes
        titulo="Entrar"
        introducao={<p>A sua conta é criada no primeiro login com o Google. Não há cadastro para preencher.</p>}
      >
        <div className="max-w-formulario space-y-6">
          <Comunicado tipo={AVISO[estado].tipo} titulo={AVISO[estado].titulo}>
            <p>{AVISO[estado].texto}</p>
          </Comunicado>
          <BotaoDoGoogle href={urlDePublicar(estado === 'sessao-vencida' ? 'conferir-recarregada' : 'inicio')} />
        </div>
      </PaginaEmDuasPartes>
    </Moldura>
  );
}
