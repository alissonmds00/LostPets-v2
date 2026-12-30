import type { Distancia } from '@lost-pets/contracts';
import { textoDaDistancia } from '../distancia';

interface Props {
  distancia?: Distancia;
  cidade: string;
  /** A classe da linha quando o ponto é só o centro da cidade, que não leva o negrito. */
  classeDoCentro?: string;
}

export function LinhaDaDistancia({ distancia, cidade, classeDoCentro = '' }: Props) {
  if (!distancia) return null;
  return (
    <p className={`text-corpo text-pretty wrap-anywhere ${distancia.forma === 'centro_da_cidade' ? classeDoCentro : 'font-bold'}`}>
      {textoDaDistancia(distancia, cidade)}
    </p>
  );
}
