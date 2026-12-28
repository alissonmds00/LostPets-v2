/** Um endereço do CNEFE: latitude, longitude e `NV_GEO_COORD`. */
export type Endereco = [latitude: number, longitude: number, nivel: number];

/** De 1 (endereço) a 4 (face de quadra). O 5 é a localidade, e o 6, o setor censitário: longe demais do lugar. */
export const temNivelAceito = ([, , nivel]: Endereco) => nivel >= 1 && nivel <= 4;

/** Mediana de cada eixo, com 3 casas, dos endereços de nível aceito. Sem nenhum, `undefined`: fica fora da tabela. */
export function pontoDoCep(enderecos: Endereco[]): [latitude: number, longitude: number] | undefined {
  const aceitos = enderecos.filter(temNivelAceito);
  if (!aceitos.length) return undefined;
  return [mediana(aceitos.map(([latitude]) => latitude)), mediana(aceitos.map(([, longitude]) => longitude))];
}

function mediana(valores: number[]): number {
  const ordenados = Float64Array.from(valores).sort();
  const meio = ordenados.length >> 1;
  const valor = ordenados.length % 2 ? ordenados[meio]! : (ordenados[meio - 1]! + ordenados[meio]!) / 2;
  return Math.round(valor * 1000) / 1000;
}
