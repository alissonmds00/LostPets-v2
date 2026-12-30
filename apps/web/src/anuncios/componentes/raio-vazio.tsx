'use client';

import type { Raio, Tipo } from '@lost-pets/contracts';
import { RAIOS, ROTULO_DO_TIPO } from '../rotulos';
import { botao } from './botao';
import { useBusca } from './busca';
import { Recado } from './recado';

const LARGURA = 'w-full sm:w-auto sm:min-w-52';

interface Props {
  tipo?: Tipo;
  raio: Raio;
  /** "a até 10 km de você". */
  lugar: string;
}

/** Nenhum anúncio no raio: o próximo maior ou o Brasil todo. O raio nunca aumenta sozinho (CA-72). */
export function RaioVazio({ tipo, raio, lugar }: Props) {
  const { buscar } = useBusca();
  const maior = RAIOS.find((r) => r > raio);
  return (
    <Recado
      nivel="h2"
      titulo={`Não há anúncios${tipo ? ` de ${ROTULO_DO_TIPO[tipo]}` : ''} ${lugar}`}
      texto={
        maior
          ? `Procure mais longe${tipo ? ', troque o tipo' : ''} ou veja os anúncios do Brasil todo.`
          : 'Este é o maior raio. No Brasil todo, cada anúncio mostra a que distância está.'
      }
      acao={
        <div className="flex flex-col gap-3 sm:flex-row">
          {maior && (
            <button type="button" onClick={() => buscar({ raio: maior }, 'resumo')} className={`${botao.principal} ${LARGURA}`}>
              Procurar a até {maior} km
            </button>
          )}
          <button
            type="button"
            onClick={() => buscar({ raio: undefined }, 'resumo')}
            className={`${maior ? botao.secundario : botao.principal} ${LARGURA}`}
          >
            Ver o Brasil todo
          </button>
        </div>
      }
    />
  );
}
