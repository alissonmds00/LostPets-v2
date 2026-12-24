/** Ocupa o lugar da chamada à API: dá tempo de ver o andamento. */
export function simularEspera(): Promise<void> {
  return new Promise((pronto) => setTimeout(pronto, 1200));
}
