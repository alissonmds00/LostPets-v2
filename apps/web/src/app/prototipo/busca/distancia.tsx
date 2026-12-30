import type { Distancia } from './dados';

const milhar = new Intl.NumberFormat('pt-BR');

export function textoDaDistancia(distancia: Distancia, cidade: string): string {
  if (distancia.forma === 'cidade') return `Local aproximado: centro de ${cidade}`;
  return distancia.forma === 'perto' ? 'A menos de 2 km' : `A cerca de ${milhar.format(distancia.km)} km`;
}

/** No cartaz da lista: a distância pesa mais que o bairro; o centro da cidade, que não é distância, não. */
export function LinhaDaDistancia({ distancia, cidade }: { distancia: Distancia; cidade: string }) {
  return (
    <p className={`text-corpo wrap-anywhere ${distancia.forma === 'cidade' ? 'text-tinta-suave' : 'font-bold'}`}>
      {textoDaDistancia(distancia, cidade)}
    </p>
  );
}
