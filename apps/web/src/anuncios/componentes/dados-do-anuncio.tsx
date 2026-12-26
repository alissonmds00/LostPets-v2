import type { DetalheDoAnuncio } from '@lost-pets/contracts';
import { ROTULO_DA_ESPECIE, ROTULO_DO_PORTE, ROTULO_DO_SEXO } from '../rotulos';
import { tempoDecorridoComData } from '../tempo-decorrido';

type Linha = [rotulo: string, valor: string | undefined];

export const linhasDoPet = (a: DetalheDoAnuncio): Linha[] => [
  ['Nome', a.nome],
  ['Espécie', ROTULO_DA_ESPECIE[a.especie]],
  ['Sexo', a.sexo && ROTULO_DO_SEXO[a.sexo]],
  ['Porte', a.porte && ROTULO_DO_PORTE[a.porte]],
  ['Cor', a.cor],
];

const ROTULO_DA_DATA = { perdido: 'Sumiu', encontrado: 'Encontrado', doacao: 'Anunciado' } as const;

export const linhasDoLocal = (a: DetalheDoAnuncio, agora: Date): Linha[] => [
  ['Local', [a.bairro, a.cidade, a.uf].filter(Boolean).join(', ') || undefined],
  ['Ponto de referência', a.pontoDeReferencia],
  [ROTULO_DA_DATA[a.tipo], tempoDecorridoComData(a, agora)],
];

/** As características no detalhe e em Conferir: o que não foi informado não aparece. */
export function DadosDoAnuncio({ linhas }: { linhas: Linha[] }) {
  return (
    <dl className="border-t-2 border-tinta">
      {linhas.map(
        ([rotulo, valor]) =>
          valor && (
            <div key={rotulo} className="grid grid-cols-[8.5rem_minmax(0,1fr)] gap-x-4 border-b border-linha py-2.5">
              <dt className="text-tinta-suave">{rotulo}</dt>
              <dd className="font-semibold wrap-anywhere">{valor}</dd>
            </div>
          ),
      )}
    </dl>
  );
}
