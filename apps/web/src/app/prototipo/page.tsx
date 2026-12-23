import { TelaLista } from '@/prototype/listagem-publica/telas/tela-lista';

export default async function Pagina({ searchParams }: PageProps<'/prototipo'>) {
  return <TelaLista consulta={await searchParams} />;
}
