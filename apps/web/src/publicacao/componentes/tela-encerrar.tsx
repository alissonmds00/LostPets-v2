import { DESFECHOS_DO_TIPO, type Encerramento } from '@lost-pets/contracts';
import Link from 'next/link';
import type { AnuncioAEncerrar } from '@/anuncios/api-proprio';
import { botao } from '@/anuncios/componentes/botao';
import { Moldura } from '@/anuncios/componentes/moldura';
import { Recado } from '@/anuncios/componentes/recado';
import { ROTULO_DO_DESFECHO, cidadeComUf } from '@/anuncios/rotulos';
import { diaPorExtenso } from '@/anuncios/tempo-decorrido';
import { PaginaEmDuasPartes } from '@/identidade/componentes/pagina-em-duas-partes';
import { MEUS_ANUNCIOS } from '../rotas';
import { CartazPequeno } from './cartaz-pequeno';
import { Encerrar } from './encerrar';

export function TelaEncerrar({ anuncio }: { anuncio: AnuncioAEncerrar }) {
  const { id, tipo, titulo, estado, fotos } = anuncio;
  return (
    <Moldura>
      <PaginaEmDuasPartes
        titulo="Encerrar anúncio"
        introducao={
          <div className="grid grid-cols-[7rem_minmax(0,1fr)] gap-x-4 md:grid-cols-[10rem_minmax(0,1fr)] md:gap-x-6">
            <CartazPequeno tipo={tipo} foto={fotos[0]?.url} />
            <div className="min-w-0">
              <p className="leading-snug font-bold wrap-anywhere">{titulo}</p>
              <p className="mt-1 text-legenda wrap-break-word text-tinta-suave">{cidadeComUf(anuncio)}</p>
            </div>
          </div>
        }
      >
        <Encerrar anuncio={{ id, tipo, titulo, estado }} opcoes={DESFECHOS_DO_TIPO[tipo]} />
      </PaginaEmDuasPartes>
    </Moldura>
  );
}

/** Por que o anúncio não pode mais mudar. */
export const MOTIVO: Partial<Record<AnuncioAEncerrar['estado'], string>> = {
  expirado: 'Ele está Expirado: saiu do ar pelo prazo.',
  suspenso: 'Ele está Suspenso: foi retirado do ar pela administração.',
};

/** `undefined` para o estado sem tela própria. */
export function telaDoQueNaoSeEncerra(estado: AnuncioAEncerrar['estado']) {
  const motivo = MOTIVO[estado];
  return (
    motivo && (
      <SemPergunta
        titulo="Este anúncio não pode mais ser encerrado"
        texto={`${motivo} Só dá para encerrar um anúncio enquanto ele está no ar ou em análise.`}
      />
    )
  );
}

/** O que ficou gravado, para quem repete ou chega depois (CA-82). */
export function JaEncerrado({ desfecho, encerradoEm }: Encerramento) {
  return (
    <SemPergunta
      titulo="Este anúncio já foi encerrado"
      texto={`O desfecho gravado é ${ROTULO_DO_DESFECHO[desfecho]}, em ${diaPorExtenso(encerradoEm, new Date())}. Ele não pode ser trocado, e o anúncio não volta ao ar.`}
    />
  );
}

export function EncerrarDeOutraConta() {
  return (
    <SemPergunta
      titulo="Este anúncio é de outra conta"
      texto="Só quem publicou pode encerrar. Se ele é seu, entre com a conta que você usou para publicar."
    />
  );
}

function SemPergunta(recado: { titulo: string; texto: string }) {
  return (
    <Moldura>
      <div className="margem-pagina">
        <Recado
          {...recado}
          acao={
            <Link href={MEUS_ANUNCIOS} className={`${botao.principal} w-full sm:w-auto sm:min-w-52`}>
              Ver meus anúncios
            </Link>
          }
        />
      </div>
    </Moldura>
  );
}
